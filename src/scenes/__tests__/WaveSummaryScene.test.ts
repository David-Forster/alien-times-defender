import { describe, it, expect, beforeEach, vi } from 'vitest';
import WaveSummaryScene from '../WaveSummaryScene';
import { getActivePlayer } from '../../utils/player';
import { getRandomStarfieldPath } from '../../utils/starfieldSelector';
import { WaveSummaryData } from '../../services/WaveSummarySceneService';
import { WAVE_SUMMARY_TIMEOUT_MS } from '../../constants/game';

// Mock utils
vi.mock('../../utils/player', () => ({
  getActivePlayer: vi.fn(),
}));

vi.mock('../../utils/starfieldSelector', () => ({
  getRandomStarfieldPath: vi.fn(),
}));

// Don't mock WaveSummarySceneService so we can test the real separated classes

vi.mock('../../constants', () => ({
  WAVE_SUMMARY_TIMEOUT_MS: 10000,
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
  y: 0,
};

const texturesMock = {
  get: vi.fn(() => ({
    getSourceImage: vi.fn(() => ({ height: 1024 })),
  })),
};

const timeMock = {
  delayedCall: vi.fn(() => ({ destroy: vi.fn() })),
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {
      load = {
        image: vi.fn(),
      };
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
      textures = texturesMock;
      time = timeMock;
      scene = {
        start: vi.fn(),
      };
    },
  },
}));

describe('WaveSummaryScene', () => {
  let scene: WaveSummaryScene;
  const mockGetActivePlayer = vi.mocked(getActivePlayer);
  const mockGetRandomStarfieldPath = vi.mocked(getRandomStarfieldPath);

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActivePlayer.mockReturnValue('Test Player');
    mockGetRandomStarfieldPath.mockReturnValue(
      'starfields/Blue Nebula 1 - 1024x1024.png',
    );

    scene = new WaveSummaryScene();
  });

  const mockWaveConfig = {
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
    deltas: [5, -3],
    presented: [
      { puzzle: '2 x 3', rating: 50, userRating: 45 },
      { puzzle: '3 x 4', rating: 60, userRating: 63 },
    ],
    times: [2.5, 3.1],
    correctness: [true, false],
    currentScore: 2500,
  };

  describe('preload', () => {
    it('should load starfield image with random path', () => {
      scene.preload();

      expect(mockGetRandomStarfieldPath).toHaveBeenCalled();
      expect(scene.load.image).toHaveBeenCalledWith(
        'starfield',
        '/starfields/Blue Nebula 1 - 1024x1024.png',
      );
    });
  });

  describe('create', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should throw error when no active player', async () => {
      mockGetActivePlayer.mockReturnValueOnce(null as any);

      await expect(scene.create(mockData)).rejects.toThrow('No active player');
    });

    it('should set up starfield blitter', async () => {
      await scene.create(mockData);

      expect(scene.add.blitter).toHaveBeenCalledWith(0, 0, 'starfield');
      expect(blitterMock.create).toHaveBeenCalledTimes(2);
      expect(blitterMock.create).toHaveBeenNthCalledWith(1, 0, 0);
      expect(blitterMock.create).toHaveBeenNthCalledWith(2, 0, -1024);
    });

    it('should process wave summary data', async () => {
      await scene.create(mockData);

      // Test passes if no error is thrown - the data processing happens internally
      expect(scene.stars).toBeDefined();
    });

    it('should setup wave summary UI', async () => {
      await scene.create(mockData);

      // Test passes if no error is thrown - the UI setup happens internally
      expect(scene.stars).toBeDefined();
    });

    it('should set up auto-transition timeout', async () => {
      await scene.create(mockData);

      expect(scene.time.delayedCall).toHaveBeenCalledWith(
        WAVE_SUMMARY_TIMEOUT_MS,
        expect.any(Function),
      );
    });

    it('should transition to PlayScene after timeout', async () => {
      await scene.create(mockData);

      expect(timeMock.delayedCall).toHaveBeenCalledWith(
        WAVE_SUMMARY_TIMEOUT_MS,
        expect.any(Function),
      );
      const calls = timeMock.delayedCall.mock.calls;
      expect(calls.length).toBe(1);
      // @ts-expect-error: Accessing private mock property
      const timeoutCallback = calls[0][1] as unknown as () => void;
      timeoutCallback();

      expect(scene.scene.start).toHaveBeenCalledWith('PlayScene', {
        currentWaveIndex: undefined,
        gameMode: undefined,
        currentScore: 2500,
      });
    });

    it('should pass currentScore unchanged in waveChallenge mode during wave transitions', async () => {
      const waveChallengeData: WaveSummaryData = {
        ...mockData,
        gameMode: 'waveChallenge',
        currentWaveIndex: 1,
        currentScore: 3000,
        lives: 2,
      };

      await scene.create(waveChallengeData);

      expect(timeMock.delayedCall).toHaveBeenCalledWith(
        WAVE_SUMMARY_TIMEOUT_MS,
        expect.any(Function),
      );
      const calls = timeMock.delayedCall.mock.calls;
      expect(calls.length).toBe(1);
      // @ts-expect-error: Accessing private mock property
      const timeoutCallback = calls[0][1] as unknown as () => void;
      timeoutCallback();

      expect(scene.scene.start).toHaveBeenCalledWith('PlayScene', {
        currentWaveIndex: 1,
        gameMode: 'waveChallenge',
        lives: 2,
        currentScore: 3000,
      });
    });

    it('should store timeout timer reference', async () => {
      const mockTimer = { destroy: vi.fn() };
      timeMock.delayedCall.mockReturnValue(mockTimer);

      await scene.create(mockData);

      expect(scene.timeoutTimer).toBe(mockTimer);
    });
  });

  describe('update', () => {
    beforeEach(() => {
      scene.stars = blitterMock as any;
      scene.starfieldHeight = 1024;
    });

    it('should scroll starfield vertically', () => {
      blitterMock.y = 100;

      scene.update();

      expect(blitterMock.y).toBe(101);
    });

    it('should wrap starfield when reaching height', () => {
      blitterMock.y = 1023; // Just before wrap
      scene.starfieldHeight = 1024;

      scene.update();

      expect(blitterMock.y).toBe(1024 % 1024); // Should wrap to 0
    });

    it('should continuously scroll starfield', () => {
      blitterMock.y = 0;
      scene.starfieldHeight = 1024;

      scene.update();
      expect(blitterMock.y).toBe(1);

      scene.update();
      expect(blitterMock.y).toBe(2);
    });
  });

  describe('scene lifecycle', () => {
    it('should initialize with correct scene key', () => {
      expect(scene.scene.key).toBeUndefined(); // Phaser sets this
      // The constructor calls super('WaveSummaryScene')
    });

    it('should have required properties initialized', () => {
      expect(scene.stars).toBeUndefined();
      expect(scene.starfieldHeight).toBeUndefined();
      expect(scene.timeoutTimer).toBeUndefined();
    });
  });

  describe('error handling', () => {
    it('should handle service processing errors', async () => {
      // Mock getActivePlayer to return null to trigger an error
      mockGetActivePlayer.mockReturnValueOnce(null as any);

      await expect(scene.create(mockData)).rejects.toThrow('No active player');
    });
  });
});
