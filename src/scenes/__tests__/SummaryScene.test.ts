import { describe, it, expect, beforeEach, vi } from 'vitest';
import SummaryScene from '../SummaryScene';
import { calculateMastery } from '../../utils/mastery';
import { getActivePlayer } from '../../utils/player';
import { StorageService } from '../../services/StorageService';

// Mock utils
vi.mock('../../utils/mastery', () => ({
  calculateMastery: vi.fn(),
}));

vi.mock('../../utils/player', () => ({
  getActivePlayer: vi.fn(),
}));

vi.mock('../../services/StorageService', () => ({
  StorageService: {
    getCompetencyTable: vi.fn(),
    getAnswerHistory: vi.fn(),
    getHighestMastery: vi.fn(),
    saveHighestMastery: vi.fn(),
  },
}));

// Don't mock SummarySceneService so we can test the real UI setup

vi.mock('../../utils/KeyboardNavigation', () => ({
  KeyboardNavigation: class MockKeyboardNavigation {
    setupNavigation = vi.fn();
  },
}));

const mockHighScoreManager = {
  isNewHighScore: vi.fn(),
  submitScore: vi.fn().mockResolvedValue(true),
};

vi.mock('../../managers/HighScoreManager', () => ({
  HighScoreManager: vi.fn().mockImplementation(function () {
    return mockHighScoreManager;
  }),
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

const texturesMock = {
  get: vi.fn(() => ({
    getSourceImage: vi.fn(() => ({ height: 1024 })),
  })),
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {
      add = {
        text: vi.fn(() => {
          const textObj = {
            width: 100,
            height: 20,
            depth: 0,
            setOrigin: vi.fn(() => textObj),
            setInteractive: vi.fn(() => textObj),
            on: vi.fn(() => textObj),
            setStyle: vi.fn(() => textObj),
          };
          return textObj;
        }),
        rectangle: vi.fn(() => {
          const rectObj = {
            width: 100,
            height: 20,
            depth: 0,
            setOrigin: vi.fn(() => rectObj),
            setDepth: vi.fn(() => rectObj),
          };
          return rectObj;
        }),
        graphics: vi.fn(() => graphicsMock),
        blitter: vi.fn(() => blitterMock),
      };
      scene = {
        start: vi.fn(),
      };
      input = {
        keyboard: {
          on: vi.fn(),
        },
      };
      textures = texturesMock;
    },
  },
}));

describe('SummaryScene', () => {
  let scene: SummaryScene;
  const mockCalculateMastery = vi.mocked(calculateMastery);
  const mockGetActivePlayer = vi.mocked(getActivePlayer);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const mockStorageService = vi.mocked(StorageService);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  let mockService: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActivePlayer.mockReturnValue('Test Player');
    (StorageService.getCompetencyTable as any).mockReturnValue([
      { puzzle: '1 x 2', userRating: 50, rating: 50 },
      { puzzle: '1 x 3', userRating: 60, rating: 60 },
      { puzzle: '2 x 2', userRating: 70, rating: 70 },
    ]);
    (StorageService.getAnswerHistory as any).mockReturnValue([]);
    (StorageService.getHighestMastery as any).mockReturnValue(0);
    mockCalculateMastery.mockReturnValue({
      masteryScore: 50,
      avgResponseTime: 0,
      recentAccuracy: 0,
      puzzlesAtMastery: 0,
      totalPuzzles: 0,
    });
    scene = new SummaryScene();
  });

  const testData = {
    deltas: [5, -3],
    presented: [
      { puzzle: '1 x 2', rating: 50, userRating: 50 },
      { puzzle: '1 x 3', rating: 60, userRating: 60 },
    ],
    times: [2.5, 3.0],
    correctness: [true, false],
  };

  it('should set up starfield', async () => {
    await scene.create(testData);
    expect(scene.add.blitter).toHaveBeenCalledWith(0, 0, 'starfield');
    expect(blitterMock.create).toHaveBeenCalledTimes(2);
  });

  describe('multi-wave summary display', () => {
    const multiWaveData = {
      ...testData,
      scoreBreakdown: {
        puzzleScores: [100, 150],
        waveBonuses: [200, 250],
        totalScore: 700,
        waveReached: 2,
      },
      wavesCompleted: 2,
      totalWaves: 3,
      isMultiWave: true,
    };

    it('should display wave completion statistics for multi-wave games', async () => {
      await scene.create(multiWaveData);

      // Check that wave completion text is displayed
      expect(scene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Waves Completed: 2/3',
        {
          fontSize: '24px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        },
      );
    });

    it('should display final score for multi-wave games', async () => {
      await scene.create(multiWaveData);

      expect(scene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Final Score: 700',
        {
          fontSize: '26px',
          color: '#00ffff',
          fontFamily: 'Orbitron',
        },
      );
    });

    it('should display score breakdown when wave bonuses exist', async () => {
      await scene.create(multiWaveData);

      expect(scene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Puzzle Points: 250',
        {
          fontSize: '20px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        },
      );
      expect(scene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'Wave Bonuses: 450',
        {
          fontSize: '20px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        },
      );
    });

    it('should show high score notification for new high scores', async () => {
      const highScoreData = {
        ...multiWaveData,
        highScoreSubmitted: true,
        isNewHighScore: true,
      };

      mockHighScoreManager.isNewHighScore.mockReturnValue(true);

      await scene.create(highScoreData);

      expect(scene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        '🎉 NEW HIGH SCORE! 🎉',
        {
          fontSize: '28px',
          color: '#ffff00',
          fontFamily: 'Orbitron',
          fontStyle: 'bold',
        },
      );
    });

    it('should show high score submitted notification for existing high scores', async () => {
      const highScoreData = {
        ...multiWaveData,
        highScoreSubmitted: true,
        isNewHighScore: false,
      };

      mockHighScoreManager.isNewHighScore.mockReturnValue(false);

      await scene.create(highScoreData);

      expect(scene.add.text).toHaveBeenCalledWith(
        400,
        expect.any(Number),
        'High Score Submitted!',
        {
          fontSize: '28px',
          color: '#00ff00',
          fontFamily: 'Orbitron',
          fontStyle: 'bold',
        },
      );
    });

    it('should not display wave statistics for single wave games', async () => {
      const singleWaveData = {
        ...testData,
        isMultiWave: false,
      };

      await scene.create(singleWaveData);

      // Should not call add.text with wave completion text
      const textCalls = (scene.add.text as any).mock.calls;

      const waveCompletionCalls = textCalls.filter(
        (
          [_x, _y, text]: [number, number, string], // eslint-disable-line @typescript-eslint/no-unused-vars
        ) => text.includes('Waves Completed'),
      );
      expect(waveCompletionCalls).toHaveLength(0);
    });
  });
});
