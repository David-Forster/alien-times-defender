import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  SummarySceneService,
  SummaryData,
  ProcessedSummaryData,
} from '../SummarySceneService';
import { calculateMastery } from '../../utils/mastery';
import { getActivePlayer } from '../../utils/player';
import { CompetencyChartRenderer } from '../../utils/CompetencyChartRenderer';
import { KeyboardNavigation } from '../../utils/KeyboardNavigation';
import { StorageService } from '../StorageService';
import { HighScoreManager } from '../../managers/HighScoreManager';

// Mock dependencies
vi.mock('../../utils/mastery');
vi.mock('../../utils/player');
vi.mock('../../utils/CompetencyChartRenderer');
vi.mock('../../utils/KeyboardNavigation');
vi.mock('../StorageService');
vi.mock('../../managers/HighScoreManager');

describe('SummarySceneService', () => {
  let service: SummarySceneService;
  let mockScene: any;
  let mockCalculateMastery: any;
  let mockGetActivePlayer: any;
  let mockStorageService: any;
  let mockCompetencyChartRenderer: any;
  let mockKeyboardNavigation: any;
  let mockHighScoreManager: any;

  beforeEach(() => {
    vi.clearAllMocks();

    // Setup mocks
    mockCalculateMastery = vi.mocked(calculateMastery);
    mockGetActivePlayer = vi.mocked(getActivePlayer);
    mockStorageService = vi.mocked(StorageService);
    mockCompetencyChartRenderer = vi.mocked(CompetencyChartRenderer);
    mockKeyboardNavigation = vi.mocked(KeyboardNavigation);
    mockHighScoreManager = vi.mocked(HighScoreManager);

    // Default mock implementations
    mockGetActivePlayer.mockReturnValue('testPlayer');
    mockCalculateMastery.mockReturnValue({ masteryScore: 75.0 });
    mockStorageService.getCompetencyTable.mockReturnValue([
      { puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 },
      { puzzle: 'puzzle2', rating: 2.0, userRating: 2.1 },
    ]);
    mockStorageService.getAnswerHistory.mockReturnValue([
      { puzzle: 'puzzle1', time: 2.5, correct: true },
      { puzzle: 'puzzle2', time: 3.0, correct: false },
    ]);
    mockStorageService.getHighestMastery.mockReturnValue(70.0);
    mockStorageService.saveHighestMastery.mockImplementation(() => {});

    // Mock Phaser scene
    mockScene = {
      add: {
        text: vi.fn().mockReturnValue({
          setOrigin: vi.fn().mockReturnThis(),
          setInteractive: vi.fn().mockReturnThis(),
          on: vi.fn().mockReturnThis(),
          setStyle: vi.fn().mockReturnThis(),
          setDepth: vi.fn().mockReturnThis(),
          width: 100,
          height: 20,
        }),
        rectangle: vi.fn().mockReturnValue({
          setOrigin: vi.fn().mockReturnThis(),
          setDepth: vi.fn().mockReturnThis(),
        }),
      },
      scene: {
        start: vi.fn(),
      },
    };

    // Mock CompetencyChartRenderer
    const mockRendererInstance = {
      renderChart: vi.fn(),
    };
    mockCompetencyChartRenderer.mockImplementation(function () {
      return mockRendererInstance;
    });

    // Mock KeyboardNavigation
    const mockNavInstance = {
      setupNavigation: vi.fn(),
    };
    mockKeyboardNavigation.mockImplementation(function () {
      return mockNavInstance;
    });

    // Mock HighScoreManager
    const mockHSMInstance = {
      isNewHighScore: vi.fn().mockReturnValue(true),
      submitScore: vi.fn().mockResolvedValue(true),
    };
    mockHighScoreManager.mockImplementation(function () {
      return mockHSMInstance;
    });

    service = new SummarySceneService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('processSummaryData', () => {
    it('should process summary data correctly for single-wave game', async () => {
      const data: SummaryData = {
        deltas: [0.1, -0.2],
        presented: [
          { puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 },
          { puzzle: 'puzzle2', rating: 2.0, userRating: 2.1 },
        ],
        times: [2.5, 3.0],
        correctness: [true, false],
      };

      const result = await service.processSummaryData(data);

      expect(mockGetActivePlayer).toHaveBeenCalled();
      expect(mockStorageService.getCompetencyTable).toHaveBeenCalledWith(
        'testPlayer',
      );
      expect(mockStorageService.getAnswerHistory).toHaveBeenCalledWith(
        'testPlayer',
      );
      expect(mockCalculateMastery).toHaveBeenCalledTimes(2);
      expect(mockStorageService.getHighestMastery).toHaveBeenCalledWith(
        'testPlayer',
      );
      expect(mockStorageService.saveHighestMastery).toHaveBeenCalledWith(
        'testPlayer',
        75.0,
      );

      expect(result).toEqual({
        player: 'testPlayer',
        oldMastery: { masteryScore: 75.0 },
        newMastery: { masteryScore: 75.0 },
        masteryDelta: 0,
        highestMastery: 75.0,
        accuracy: '50.0',
        avgTime: '2.8',
        highScoreSubmitted: false,
        isNewHighScore: false,
      });
    });

    it('should process summary data correctly for multi-wave game', async () => {
      const data: SummaryData = {
        deltas: [0.1],
        presented: [{ puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 }],
        times: [2.5],
        correctness: [true],
        scoreBreakdown: {
          totalScore: 1000,
          puzzleScores: [500, 400],
          waveBonuses: [50, 50],
          waveReached: 2,
        },
        wavesCompleted: 2,
        totalWaves: 3,
        isMultiWave: true,
      };

      const result = await service.processSummaryData(data);

      expect(result.isMultiWave).toBe(true);
      expect(result.scoreBreakdown).toEqual(data.scoreBreakdown);
      expect(result.wavesCompleted).toBe(2);
      expect(result.totalWaves).toBe(3);
      expect(result.highScoreSubmitted).toBe(true);
      expect(result.isNewHighScore).toBe(true);
    });

    it('should update highest mastery when new mastery is higher', async () => {
      mockCalculateMastery.mockReturnValue({ masteryScore: 80.0 });
      mockStorageService.getHighestMastery.mockReturnValue(70.0);

      const data: SummaryData = {
        deltas: [0.1],
        presented: [{ puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 }],
        times: [2.5],
        correctness: [true],
      };

      await service.processSummaryData(data);

      expect(mockStorageService.saveHighestMastery).toHaveBeenCalledWith(
        'testPlayer',
        80.0,
      );
    });

    it('should not update highest mastery when new mastery is lower', async () => {
      mockCalculateMastery.mockReturnValue({ masteryScore: 60.0 });
      mockStorageService.getHighestMastery.mockReturnValue(70.0);

      const data: SummaryData = {
        deltas: [0.1],
        presented: [{ puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 }],
        times: [2.5],
        correctness: [true],
      };

      await service.processSummaryData(data);

      expect(mockStorageService.saveHighestMastery).not.toHaveBeenCalled();
    });

    it('should throw error when no active player', async () => {
      mockGetActivePlayer.mockReturnValue(null);

      const data: SummaryData = {
        deltas: [],
        presented: [],
        times: [],
        correctness: [],
      };

      await expect(service.processSummaryData(data)).rejects.toThrow(
        'No active player',
      );
    });

    it('should handle empty data arrays', async () => {
      const data: SummaryData = {
        deltas: [],
        presented: [],
        times: [],
        correctness: [],
      };

      const result = await service.processSummaryData(data);

      expect(result.accuracy).toBe('NaN');
      expect(result.avgTime).toBe('NaN');
    });

    it('should handle single puzzle data', async () => {
      const data: SummaryData = {
        deltas: [0.1],
        presented: [{ puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 }],
        times: [2.5],
        correctness: [true],
      };

      const result = await service.processSummaryData(data);

      expect(result.accuracy).toBe('100.0');
      expect(result.avgTime).toBe('2.5');
    });

    it('should handle all incorrect answers', async () => {
      const data: SummaryData = {
        deltas: [0.1, 0.2],
        presented: [
          { puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 },
          { puzzle: 'puzzle2', rating: 2.0, userRating: 2.1 },
        ],
        times: [2.5, 3.0],
        correctness: [false, false],
      };

      const result = await service.processSummaryData(data);

      expect(result.accuracy).toBe('0.0');
    });

    it('should handle mastery delta calculation', async () => {
      mockCalculateMastery
        .mockReturnValueOnce({ masteryScore: 70.0 }) // old mastery
        .mockReturnValueOnce({ masteryScore: 75.0 }); // new mastery

      const data: SummaryData = {
        deltas: [0.1],
        presented: [{ puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 }],
        times: [2.5],
        correctness: [true],
      };

      const result = await service.processSummaryData(data);

      expect(result.masteryDelta).toBe(5.0);
    });

    it('should handle negative mastery delta', async () => {
      mockCalculateMastery
        .mockReturnValueOnce({ masteryScore: 80.0 }) // old mastery
        .mockReturnValueOnce({ masteryScore: 75.0 }); // new mastery

      const data: SummaryData = {
        deltas: [0.1],
        presented: [{ puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 }],
        times: [2.5],
        correctness: [true],
      };

      const result = await service.processSummaryData(data);

      expect(result.masteryDelta).toBe(-5.0);
    });

    it('should handle high score submission failure', async () => {
      const mockHSMInstance = {
        isNewHighScore: vi.fn().mockReturnValue(false),
        submitScore: vi.fn().mockResolvedValue(false),
      };
      mockHighScoreManager.mockImplementation(function () {
        return mockHSMInstance;
      });

      const data: SummaryData = {
        deltas: [0.1],
        presented: [{ puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 }],
        times: [2.5],
        correctness: [true],
        scoreBreakdown: {
          totalScore: 1000,
          puzzleScores: [1000],
          waveBonuses: [],
          waveReached: 1,
        },
        wavesCompleted: 1,
        totalWaves: 1,
        isMultiWave: true,
      };

      const result = await service.processSummaryData(data);

      expect(result.highScoreSubmitted).toBe(false);
      expect(result.isNewHighScore).toBe(false);
    });
  });

  describe('setupSummaryUI', () => {
    let processedData: ProcessedSummaryData;
    let data: SummaryData;

    beforeEach(() => {
      processedData = {
        player: 'testPlayer',
        oldMastery: { masteryScore: 70.0 },
        newMastery: { masteryScore: 75.0 },
        masteryDelta: 5.0,
        highestMastery: 75.0,
        accuracy: '100.0',
        avgTime: '2.5',
        scoreBreakdown: {
          totalScore: 1000,
          puzzleScores: [500, 400],
          waveBonuses: [50, 50],
          waveReached: 2,
        },
        wavesCompleted: 2,
        totalWaves: 3,
        isMultiWave: true,
        highScoreSubmitted: true,
        isNewHighScore: true,
      };

      data = {
        deltas: [0.1],
        presented: [{ puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 }],
        times: [2.5],
        correctness: [true],
        scoreBreakdown: processedData.scoreBreakdown,
        wavesCompleted: 2,
        totalWaves: 3,
        isMultiWave: true,
      };
    });

    it('should setup UI elements correctly', () => {
      const result = service.setupSummaryUI(mockScene, processedData, data);

      // Check title and player name
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        60,
        'Session Summary',
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        100,
        'for testPlayer',
        expect.any(Object),
      );

      // Check mastery progress bar
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        160,
        'Mastery Progress',
        expect.any(Object),
      );
      expect(mockScene.add.rectangle).toHaveBeenCalledWith(
        400,
        200,
        400,
        20,
        0x666666,
      );

      // Check competency chart rendering
      expect(mockCompetencyChartRenderer).toHaveBeenCalledWith();
      const rendererInstance =
        mockCompetencyChartRenderer.mock.results[0].value;
      expect(rendererInstance.renderChart).toHaveBeenCalledWith(
        mockScene,
        mockStorageService.getCompetencyTable(),
        data.presented,
        data.correctness,
      );

      // Check buttons
      expect(result.restartButton).toBeDefined();
      expect(result.menuButton).toBeDefined();

      // Check keyboard navigation
      expect(mockKeyboardNavigation).toHaveBeenCalledWith();
      const navInstance = mockKeyboardNavigation.mock.results[0].value;
      expect(navInstance.setupNavigation).toHaveBeenCalled();
    });

    it('should display high score notification for new high score', () => {
      service.setupSummaryUI(mockScene, processedData, data);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        '🎉 NEW HIGH SCORE! 🎉',
        expect.any(Object),
      );
    });

    it('should display high score notification for submitted score', () => {
      processedData.isNewHighScore = false;
      service.setupSummaryUI(mockScene, processedData, data);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'High Score Submitted!',
        expect.any(Object),
      );
    });

    it('should display wave statistics for multi-wave', () => {
      service.setupSummaryUI(mockScene, processedData, data);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Waves Completed: 2/3',
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Final Score: 1,000',
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Puzzle Points: 900',
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Wave Bonuses: 100',
        expect.any(Object),
      );
    });

    it('should display accuracy and average time', () => {
      service.setupSummaryUI(mockScene, processedData, data);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Accuracy: 100.0%',
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Average Time: 2.5s',
        expect.any(Object),
      );
    });

    it('should handle mastery delta display - positive', () => {
      processedData.masteryDelta = 5.0;
      service.setupSummaryUI(mockScene, processedData, data);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        230,
        'up 5% from previous session',
        expect.objectContaining({ color: '#00ff00' }),
      );
    });

    it('should handle mastery delta display - negative', () => {
      processedData.masteryDelta = -3.0;
      service.setupSummaryUI(mockScene, processedData, data);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        230,
        'down 3% from previous session',
        expect.objectContaining({ color: '#ff0000' }),
      );
    });

    it('should handle mastery delta display - no change', () => {
      processedData.masteryDelta = 0;
      service.setupSummaryUI(mockScene, processedData, data);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        230,
        'no change from previous session',
        expect.objectContaining({ color: '#ffffff' }),
      );
    });

    it('should handle highest mastery label positioning', () => {
      processedData.highestMastery = 85.0;
      service.setupSummaryUI(mockScene, processedData, data);

      // Should position label to the left when highest > 80
      expect(mockScene.add.text).toHaveBeenCalledWith(
        expect.any(Number),
        180,
        'Highest: 85.0%',
        expect.any(Object),
      );
    });

    it('should setup button interactivity correctly', () => {
      service.setupSummaryUI(mockScene, processedData, data);

      // Verify restart button setup
      const restartButtonCalls = mockScene.add.text.mock.calls.filter(
        (call) => call[2] === 'Play Again',
      );
      expect(restartButtonCalls.length).toBe(1);

      // Verify menu button setup
      const menuButtonCalls = mockScene.add.text.mock.calls.filter(
        (call) => call[2] === 'Back to Menu',
      );
      expect(menuButtonCalls.length).toBe(1);
    });

    it('should handle single-wave game without high score', () => {
      processedData.isMultiWave = false;
      processedData.highScoreSubmitted = false;
      data.isMultiWave = false;

      service.setupSummaryUI(mockScene, processedData, data);

      // Should not display high score or wave stats
      const textCalls = mockScene.add.text.mock.calls.map((call) => call[2]);
      expect(textCalls).not.toContain('🎉 NEW HIGH SCORE! 🎉');
      expect(textCalls).not.toContain('Waves Completed:');
    });

    it('should handle multi-wave without wave bonuses', () => {
      processedData.scoreBreakdown = {
        totalScore: 1000,
        puzzleScores: [1000],
        waveBonuses: [],
        waveReached: 1,
      };

      service.setupSummaryUI(mockScene, processedData, data);

      // Should not display wave bonuses breakdown
      const textCalls = mockScene.add.text.mock.calls.map((call) => call[2]);
      expect(textCalls).not.toContain('Wave Bonuses:');
    });
  });
});
