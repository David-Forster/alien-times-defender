import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  WaveSummarySceneService,
  WaveSummaryData,
  ProcessedWaveSummaryData,
} from '../WaveSummarySceneService';
import { calculateMastery } from '../../utils/mastery';
import { getActivePlayer } from '../../utils/player';
import { StorageService } from '../StorageService';
import { WaveConfiguration } from '../../interfaces/IWaveTypes';

// Mock utils
vi.mock('../../utils/mastery', () => ({
  calculateMastery: vi.fn(),
}));

vi.mock('../../utils/player', () => ({
  getActivePlayer: vi.fn(),
}));

vi.mock('../StorageService', () => ({
  StorageService: {
    getCompetencyTable: vi.fn(),
    getAnswerHistory: vi.fn(),
  },
}));

const renderChartSpy = vi.fn();

vi.mock('../../utils/CompetencyChartRenderer', () => ({
  CompetencyChartRenderer: class {
    renderChart = renderChartSpy;
  },
}));

// Mock Phaser
const graphicsMock = {
  lineStyle: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  strokePath: vi.fn(),
  fillStyle: vi.fn(),
  fillCircle: vi.fn(),
};

const blitterMock = {
  create: vi.fn(),
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {
      add = {
        text: vi.fn(() => ({
          setOrigin: vi.fn(() => ({ width: 100, height: 20, depth: 0 })),
          setInteractive: vi.fn(),
          on: vi.fn(),
          setStyle: vi.fn(),
        })),
        rectangle: vi.fn(() => ({
          setOrigin: vi.fn(() => ({ width: 100, height: 20, depth: 0 })),
          setDepth: vi.fn(),
        })),
        graphics: vi.fn(() => graphicsMock),
        blitter: vi.fn(() => blitterMock),
      };
      scene = {
        start: vi.fn(),
      };
    },
  },
}));

describe('WaveSummarySceneService', () => {
  let service: WaveSummarySceneService;
  const mockCalculateMastery = vi.mocked(calculateMastery);
  const mockGetActivePlayer = vi.mocked(getActivePlayer);
  const mockStorageService = vi.mocked(StorageService);

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActivePlayer.mockReturnValue('Test Player');
    service = new WaveSummarySceneService();
  });

  const mockWaveConfig: WaveConfiguration = {
    id: 'wave1',
    name: 'Wave 1',
    puzzleCount: 5,
    timeLimit: 25,
    difficultyMultiplier: 1.0,
    enemySpeedMultiplier: 1.0,
    bombSpawnRate: 0.5,
  };

  const mockData: WaveSummaryData = {
    wave: mockWaveConfig,
    deltas: [5, -3, 2],
    presented: [
      { puzzle: '2 x 3', rating: 50, userRating: 45 },
      { puzzle: '3 x 4', rating: 60, userRating: 63 },
      { puzzle: '4 x 5', rating: 70, userRating: 68 },
    ],
    times: [2.5, 3.1, 4.2],
    correctness: [true, true, false],
  };

  describe('processWaveSummaryData', () => {
    beforeEach(() => {
      mockStorageService.getCompetencyTable.mockReturnValue([
        { puzzle: '2 x 3', userRating: 50, rating: 50 },
        { puzzle: '3 x 4', userRating: 60, rating: 60 },
        { puzzle: '4 x 5', userRating: 70, rating: 70 },
      ]);
      mockStorageService.getAnswerHistory.mockReturnValue([
        { puzzle: '1 x 2', time: 2.0, correct: true },
        { puzzle: '1 x 3', time: 2.5, correct: true },
      ]);
      mockCalculateMastery
        .mockReturnValueOnce({
          masteryScore: 45.0,
          avgResponseTime: 2.0,
          recentAccuracy: 0.8,
          puzzlesAtMastery: 5,
          totalPuzzles: 10,
        }) // old mastery
        .mockReturnValueOnce({
          masteryScore: 52.5,
          avgResponseTime: 1.8,
          recentAccuracy: 0.9,
          puzzlesAtMastery: 6,
          totalPuzzles: 10,
        }); // new mastery
    });

    it('should throw error when no active player', async () => {
      mockGetActivePlayer.mockReturnValueOnce(null as any);

      await expect(service.processWaveSummaryData(mockData)).rejects.toThrow(
        'No active player',
      );
    });

    it('should calculate mastery delta correctly', async () => {
      const result = await service.processWaveSummaryData(mockData);

      expect(result.masteryDelta).toBe(7.5); // 52.5 - 45.0
    });

    it('should calculate accuracy correctly', async () => {
      const result = await service.processWaveSummaryData(mockData);

      expect(result.accuracy).toBe('66.7'); // 2 out of 3 correct
    });

    it('should calculate average time correctly', async () => {
      const result = await service.processWaveSummaryData(mockData);

      expect(result.avgTime).toBe('3.3'); // (2.5 + 3.1 + 4.2) / 3
    });

    it('should return processed data with correct structure', async () => {
      const result = await service.processWaveSummaryData(mockData);

      expect(result).toEqual({
        player: 'Test Player',
        wave: mockWaveConfig,
        oldMastery: {
          masteryScore: 45.0,
          avgResponseTime: 2.0,
          recentAccuracy: 0.8,
          puzzlesAtMastery: 5,
          totalPuzzles: 10,
        },
        newMastery: {
          masteryScore: 52.5,
          avgResponseTime: 1.8,
          recentAccuracy: 0.9,
          puzzlesAtMastery: 6,
          totalPuzzles: 10,
        },
        masteryDelta: 7.5,
        accuracy: '66.7',
        avgTime: '3.3',
        waveBonus: undefined,
      });
    });

    it('should include wave bonus when provided', async () => {
      const dataWithBonus = { ...mockData, waveBonus: 500 };

      const result = await service.processWaveSummaryData(dataWithBonus);

      expect(result.waveBonus).toBe(500);
    });

    it('should simulate old table state by reversing deltas', async () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const _result = await service.processWaveSummaryData(mockData);

      // Verify calculateMastery was called with simulated old table
      expect(mockCalculateMastery).toHaveBeenNthCalledWith(
        1,
        [
          { puzzle: '2 x 3', userRating: 45, rating: 50 }, // 50 - 5 = 45
          { puzzle: '3 x 4', userRating: 63, rating: 60 }, // 60 - (-3) = 63
          { puzzle: '4 x 5', userRating: 68, rating: 70 }, // 70 - 2 = 68
        ],
        [], // history.slice(0, -3) since times.length = 3, so removes last 3 entries
      );
    });

    it('should handle empty deltas array', async () => {
      const dataWithEmptyDeltas = { ...mockData, deltas: [] };

      const result = await service.processWaveSummaryData(dataWithEmptyDeltas);

      expect(result.masteryDelta).toBe(7.5);
    });

    it('should handle all correct answers', async () => {
      const allCorrectData = {
        ...mockData,
        correctness: [true, true, true],
      };

      const result = await service.processWaveSummaryData(allCorrectData);

      expect(result.accuracy).toBe('100.0');
    });

    it('should handle all incorrect answers', async () => {
      const allIncorrectData = {
        ...mockData,
        correctness: [false, false, false],
      };

      const result = await service.processWaveSummaryData(allIncorrectData);

      expect(result.accuracy).toBe('0.0');
    });
  });

  describe('setupWaveSummaryUI', () => {
    let mockScene: any;

    beforeEach(() => {
      vi.clearAllMocks();
      mockScene = {
        add: {
          text: vi.fn(() => ({ setOrigin: vi.fn() })),
          rectangle: vi.fn(() => ({ setOrigin: vi.fn() })),
        },
      };
    });

    const processedData: ProcessedWaveSummaryData = {
      player: 'Test Player',
      wave: mockWaveConfig,
      oldMastery: { masteryScore: 45.0 },
      newMastery: { masteryScore: 52.5 },
      masteryDelta: 7.5,
      accuracy: '66.7',
      avgTime: '3.3',
    };

    it('should display wave complete title', () => {
      service.setupWaveSummaryUI(mockScene, processedData, mockData);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        60,
        'Wave 1 Complete!',
        {
          fontSize: '32px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        },
      );
    });

    it('should display player name', () => {
      service.setupWaveSummaryUI(mockScene, processedData, mockData);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        100,
        'for Test Player',
        {
          fontSize: '20px',
          color: '#00ffff',
          fontFamily: 'Orbitron',
        },
      );
    });

    it('should display mastery progress bar', () => {
      service.setupWaveSummaryUI(mockScene, processedData, mockData);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        200 - 40,
        'Mastery Progress',
        {
          fontSize: '20px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        },
      );
      expect(mockScene.add.rectangle).toHaveBeenCalledWith(
        400,
        200,
        400,
        20,
        0x666666,
      );
      expect(mockScene.add.rectangle).toHaveBeenCalledWith(
        200 + 105,
        200,
        210,
        20,
        0x00ffff,
      ); // 52.5% progress
    });

    it('should display mastery percentage text', () => {
      service.setupWaveSummaryUI(mockScene, processedData, mockData);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        200 + 210 - 10,
        200,
        '52.5%',
        {
          fontSize: '16px',
          color: '#000000',
          fontFamily: 'Orbitron',
        },
      );
    });

    it('should display positive mastery delta in green', () => {
      service.setupWaveSummaryUI(mockScene, processedData, mockData);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        200 + 30,
        'up 8% from previous wave',
        {
          fontSize: '14px',
          color: '#00ff00',
          fontFamily: 'Orbitron',
        },
      );
    });

    it('should display negative mastery delta in red', () => {
      const negativeDeltaData = { ...processedData, masteryDelta: -5.2 };

      service.setupWaveSummaryUI(mockScene, negativeDeltaData, mockData);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        200 + 30,
        'down 5% from previous wave',
        {
          fontSize: '14px',
          color: '#ff0000',
          fontFamily: 'Orbitron',
        },
      );
    });

    it('should display no change mastery delta in white', () => {
      const noChangeData = { ...processedData, masteryDelta: 0 };

      service.setupWaveSummaryUI(mockScene, noChangeData, mockData);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        200 + 30,
        'no change from previous wave',
        {
          fontSize: '14px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        },
      );
    });

    it('should render competency chart', () => {
      service.setupWaveSummaryUI(mockScene, processedData, mockData);

      // Verify that renderChart was called with correct arguments
      expect(renderChartSpy).toHaveBeenCalledWith(
        mockScene,
        expect.any(Array), // competency table
        mockData.presented,
        mockData.correctness,
      );
    });

    it('should display accuracy and average time', () => {
      service.setupWaveSummaryUI(mockScene, processedData, mockData);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Accuracy: 66.7%',
        {
          fontSize: '24px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        },
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Average Time: 3.3s',
        {
          fontSize: '24px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        },
      );
    });

    it('should display wave bonus when present', () => {
      const dataWithBonus = { ...processedData, waveBonus: 750 };

      service.setupWaveSummaryUI(mockScene, dataWithBonus, mockData);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Wave Bonus: 750',
        {
          fontSize: '24px',
          color: '#ffff00',
          fontFamily: 'Orbitron',
        },
      );
    });

    it('should not display wave bonus when not present', () => {
      service.setupWaveSummaryUI(mockScene, processedData, mockData);

      const textCalls = mockScene.add.text.mock.calls;

      const bonusCalls = textCalls.filter(
        (
          [_x, _y, text]: [number, number, string], // eslint-disable-line @typescript-eslint/no-unused-vars
        ) => text.includes('Wave Bonus'),
      );
      expect(bonusCalls).toHaveLength(0);
    });
  });
});
