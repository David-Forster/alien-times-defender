import { describe, it, expect, beforeEach, vi } from 'vitest';
import WaveSummaryScene from '../WaveSummaryScene';
import { getActivePlayer } from '../../utils/player';
import { getRandomStarfieldPath } from '../../utils/starfieldSelector';
import { WaveSummarySceneService, WaveSummaryData } from '../../services/WaveSummarySceneService';
import { WAVE_SUMMARY_TIMEOUT_MS } from '../../constants';

// Mock utils
vi.mock('../../utils/player', () => ({
  getActivePlayer: vi.fn()
}));

vi.mock('../../utils/starfieldSelector', () => ({
  getRandomStarfieldPath: vi.fn()
}));

vi.mock('../../services/WaveSummarySceneService', () => {
  class MockService {
  }

  (MockService.prototype as any).processWaveSummaryData = vi.fn();
  (MockService.prototype as any).setupWaveSummaryUI = vi.fn();

  return {
    WaveSummarySceneService: MockService,
    __MockService: MockService
  };
});

import * as WaveSummarySceneServiceModule from '../../services/WaveSummarySceneService';
const MockService = (WaveSummarySceneServiceModule as any).__MockService;

vi.mock('../../constants', () => ({
  WAVE_SUMMARY_TIMEOUT_MS: 10000
}));

// Mock Phaser
const blitterMock = {
  create: vi.fn(),
  y: 0
};

const texturesMock = {
  get: vi.fn(() => ({
    getSourceImage: vi.fn(() => ({ height: 1024 }))
  }))
};

const timeMock = {
  delayedCall: vi.fn(() => ({ destroy: vi.fn() }))
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {
      load = {
        image: vi.fn()
      };
      add = {
        blitter: vi.fn(() => blitterMock)
      };
      textures = texturesMock;
      time = timeMock;
      scene = {
        start: vi.fn()
      };
    }
  }
}));

describe('WaveSummaryScene', () => {
  let scene: WaveSummaryScene;
  const mockGetActivePlayer = vi.mocked(getActivePlayer);
  const mockGetRandomStarfieldPath = vi.mocked(getRandomStarfieldPath);
  const mockWaveSummarySceneService = vi.mocked(WaveSummarySceneService);

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActivePlayer.mockReturnValue('Test Player');
    mockGetRandomStarfieldPath.mockReturnValue('starfields/Blue Nebula 1 - 1024x1024.png');
    MockService.prototype.processWaveSummaryData.mockResolvedValue({
      player: 'Test Player',
      wave: mockWaveConfig,
      oldMastery: { masteryScore: 45.0 },
      newMastery: { masteryScore: 52.5 },
      masteryDelta: 7.5,
      accuracy: '50.0',
      avgTime: '2.8'
    });
    scene = new WaveSummaryScene();
  });

  const mockWaveConfig = {
    id: 'wave1',
    name: 'Wave 1',
    puzzleCount: 5,
    timeLimit: 25,
    difficultyMultiplier: 1.0,
    enemySpeedMultiplier: 1.0,
    bombSpawnRate: 0.5
  };

  const mockData: WaveSummaryData = {
    wave: mockWaveConfig,
    deltas: [5, -3],
    presented: [
      { puzzle: '2 x 3', rating: 50, userRating: 45 },
      { puzzle: '3 x 4', rating: 60, userRating: 63 }
    ],
    times: [2.5, 3.1],
    correctness: [true, false],
    currentScore: 2500
  };

  describe('preload', () => {
    it('should load starfield image with random path', () => {
      scene.preload();

      expect(mockGetRandomStarfieldPath).toHaveBeenCalled();
      expect(scene.load.image).toHaveBeenCalledWith('starfield', '/starfields/Blue Nebula 1 - 1024x1024.png');
    });
  });

  describe('create', () => {
    beforeEach(() => {
      vi.clearAllMocks();
      MockService.prototype.processWaveSummaryData.mockResolvedValue({
        player: 'Test Player',
        wave: mockWaveConfig,
        oldMastery: { masteryScore: 45.0 },
        newMastery: { masteryScore: 52.5 },
        masteryDelta: 7.5,
        accuracy: '50.0',
        avgTime: '2.8'
      });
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

      expect(MockService.prototype.processWaveSummaryData).toHaveBeenCalledWith(mockData);
    });

    it('should setup wave summary UI', async () => {
      const processedData = {
        player: 'Test Player',
        wave: mockWaveConfig,
        oldMastery: { masteryScore: 45.0 },
        newMastery: { masteryScore: 52.5 },
        masteryDelta: 7.5,
        accuracy: '50.0',
        avgTime: '2.8'
      };
      MockService.prototype.processWaveSummaryData.mockResolvedValue(processedData);

      await scene.create(mockData);

      expect(MockService.prototype.setupWaveSummaryUI).toHaveBeenCalledWith(scene, processedData, mockData);
    });

    it('should set up auto-transition timeout', async () => {
      await scene.create(mockData);

      expect(scene.time.delayedCall).toHaveBeenCalledWith(WAVE_SUMMARY_TIMEOUT_MS, expect.any(Function));
    });

    it('should transition to PlayScene after timeout', async () => {
      await scene.create(mockData);

      expect(timeMock.delayedCall).toHaveBeenCalledWith(WAVE_SUMMARY_TIMEOUT_MS, expect.any(Function));
      const calls = timeMock.delayedCall.mock.calls;
      expect(calls.length).toBe(1);
      // @ts-ignore
      const timeoutCallback = calls[0][1] as unknown as Function;
      timeoutCallback();

      expect(scene.scene.start).toHaveBeenCalledWith('PlayScene', { currentWaveIndex: undefined, gameMode: undefined, currentScore: 2500 });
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
      MockService.prototype.processWaveSummaryData.mockRejectedValue(new Error('Processing failed'));

      await expect(scene.create(mockData)).rejects.toThrow('Processing failed');
    });
  });
});