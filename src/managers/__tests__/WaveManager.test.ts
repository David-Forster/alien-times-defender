import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  WaveManager,
  WaveConfiguration,
  DEFAULT_WAVE_CONFIGS,
  SINGLE_WAVE_CONFIG,
} from '../WaveManager';
import { IScoringSystem } from '../ScoringSystem';

// Mock IScoringSystem
const mockScoringSystem: IScoringSystem = {
  calculatePuzzleScore: vi.fn(),
  calculateWaveBonus: vi.fn(),
  getTotalScore: vi.fn(),
  getScoreBreakdown: vi.fn(),
  reset: vi.fn(),
};

describe('WaveManager', () => {
  let waveManager: WaveManager;
  let waveConfigs: WaveConfiguration[];

  beforeEach(() => {
    vi.clearAllMocks();
    waveConfigs = [
      {
        id: 'wave1',
        name: 'Wave 1',
        puzzleCount: 5,
        timeLimit: 25,
        difficultyMultiplier: 1.0,
        enemySpeedMultiplier: 1.0,
        bombSpawnRate: 0.5,
      },
      {
        id: 'wave2',
        name: 'Wave 2',
        puzzleCount: 7,
        timeLimit: 20,
        difficultyMultiplier: 1.2,
        enemySpeedMultiplier: 1.1,
        bombSpawnRate: 0.7,
      },
    ];
  });

  describe('constructor', () => {
    it('should initialize with provided wave configs and scoring system', () => {
      waveManager = new WaveManager(waveConfigs, mockScoringSystem);

      expect(waveManager.currentWave).toBe(1);
      expect(waveManager.totalWaves).toBe(2);
      expect(waveManager.waveConfig).toBe(waveConfigs[0]);
    });

    it('should initialize with single wave config', () => {
      waveManager = new WaveManager(SINGLE_WAVE_CONFIG, mockScoringSystem);

      expect(waveManager.currentWave).toBe(1);
      expect(waveManager.totalWaves).toBe(1);
      expect(waveManager.waveConfig).toBe(SINGLE_WAVE_CONFIG[0]);
    });

    it('should handle empty wave configs array', () => {
      waveManager = new WaveManager([], mockScoringSystem);

      expect(waveManager.currentWave).toBe(1);
      expect(waveManager.totalWaves).toBe(0);
      expect(waveManager.waveConfig).toBeUndefined();
    });
  });

  describe('currentWave getter', () => {
    it('should return 1-based current wave number', () => {
      waveManager = new WaveManager(waveConfigs, mockScoringSystem);

      expect(waveManager.currentWave).toBe(1);
    });

    it('should return correct wave number after progression', () => {
      waveManager = new WaveManager(waveConfigs, mockScoringSystem);

      waveManager.nextWave();
      expect(waveManager.currentWave).toBe(2);
    });
  });

  describe('totalWaves getter', () => {
    it('should return total number of waves', () => {
      waveManager = new WaveManager(waveConfigs, mockScoringSystem);

      expect(waveManager.totalWaves).toBe(2);
    });

    it('should return 0 for empty configs', () => {
      waveManager = new WaveManager([], mockScoringSystem);

      expect(waveManager.totalWaves).toBe(0);
    });
  });

  describe('waveConfig getter', () => {
    it('should return current wave configuration', () => {
      waveManager = new WaveManager(waveConfigs, mockScoringSystem);

      expect(waveManager.waveConfig).toEqual(waveConfigs[0]);
    });

    it('should return updated config after wave progression', () => {
      waveManager = new WaveManager(waveConfigs, mockScoringSystem);

      waveManager.nextWave();
      expect(waveManager.waveConfig).toEqual(waveConfigs[1]);
    });
  });

  describe('isWaveComplete', () => {
    beforeEach(() => {
      waveManager = new WaveManager(waveConfigs, mockScoringSystem);
    });

    it('should return false when puzzles completed is less than required', () => {
      // Simulate completing 3 out of 5 puzzles
      (waveManager as any).puzzlesCompletedInWave = 3;
      expect(waveManager.isWaveComplete()).toBe(false);
    });

    it('should return true when puzzles completed equals required', () => {
      (waveManager as any).puzzlesCompletedInWave = 5;
      expect(waveManager.isWaveComplete()).toBe(true);
    });

    it('should return true when puzzles completed exceeds required', () => {
      (waveManager as any).puzzlesCompletedInWave = 7;
      expect(waveManager.isWaveComplete()).toBe(true);
    });

    it('should return true for zero puzzles required when completed is zero', () => {
      const zeroPuzzleConfig = [{ ...waveConfigs[0], puzzleCount: 0 }];
      waveManager = new WaveManager(zeroPuzzleConfig, mockScoringSystem);
      (waveManager as any).puzzlesCompletedInWave = 0;

      expect(waveManager.isWaveComplete()).toBe(true);
    });
  });

  describe('nextWave', () => {
    beforeEach(() => {
      waveManager = new WaveManager(waveConfigs, mockScoringSystem);
    });

    it('should progress to next wave and return true', () => {
      const result = waveManager.nextWave();

      expect(result).toBe(true);
      expect(waveManager.currentWave).toBe(2);
      expect((waveManager as any).puzzlesCompletedInWave).toBe(0);
    });

    it('should return false when no more waves available', () => {
      waveManager.nextWave(); // Go to wave 2
      const result = waveManager.nextWave(); // Try to go to wave 3

      expect(result).toBe(false);
      expect(waveManager.currentWave).toBe(2);
    });

    it('should not progress beyond available waves', () => {
      waveManager.nextWave(); // Go to wave 2
      waveManager.nextWave(); // Try to go to wave 3 (should fail)

      expect(waveManager.currentWave).toBe(2);
    });

    it('should reset puzzles completed when progressing', () => {
      (waveManager as any).puzzlesCompletedInWave = 5;
      waveManager.nextWave();

      expect((waveManager as any).puzzlesCompletedInWave).toBe(0);
    });
  });

  describe('getWaveProgress', () => {
    beforeEach(() => {
      waveManager = new WaveManager(waveConfigs, mockScoringSystem);
      (waveManager as any).puzzlesCompletedInWave = 3;
    });

    it('should return correct progress object', () => {
      const progress = waveManager.getWaveProgress();

      expect(progress).toEqual({
        currentWave: 1,
        totalWaves: 2,
        puzzlesCompleted: 3,
        puzzlesRequired: 5,
      });
    });

    it('should return updated progress after wave progression', () => {
      waveManager.nextWave();
      (waveManager as any).puzzlesCompletedInWave = 2;

      const progress = waveManager.getWaveProgress();

      expect(progress).toEqual({
        currentWave: 2,
        totalWaves: 2,
        puzzlesCompleted: 2,
        puzzlesRequired: 7,
      });
    });
  });

  describe('reset', () => {
    beforeEach(() => {
      waveManager = new WaveManager(waveConfigs, mockScoringSystem);
      waveManager.nextWave(); // Go to wave 2
      (waveManager as any).puzzlesCompletedInWave = 4;
    });

    it('should reset to initial state', () => {
      waveManager.reset();

      expect(waveManager.currentWave).toBe(1);
      expect((waveManager as any).puzzlesCompletedInWave).toBe(0);
      expect(waveManager.waveConfig).toEqual(waveConfigs[0]);
    });

    it('should allow progression after reset', () => {
      waveManager.reset();
      waveManager.nextWave();

      expect(waveManager.currentWave).toBe(2);
    });
  });

  describe('edge cases', () => {
    it('should handle single wave configuration', () => {
      waveManager = new WaveManager([waveConfigs[0]], mockScoringSystem);

      expect(waveManager.totalWaves).toBe(1);
      expect(waveManager.nextWave()).toBe(false);
      expect(waveManager.currentWave).toBe(1);
    });

    it('should handle wave configs with special rules', () => {
      const configWithRules: WaveConfiguration = {
        ...waveConfigs[0],
        specialRules: [{ type: 'timePressure', parameters: { warningAt: 15 } }],
      };

      waveManager = new WaveManager([configWithRules], mockScoringSystem);

      expect(waveManager.waveConfig.specialRules).toBeDefined();
      expect(waveManager.waveConfig.specialRules![0].type).toBe('timePressure');
    });

    it('should handle wave configs with unlock requirements', () => {
      const configWithUnlock: WaveConfiguration = {
        ...waveConfigs[0],
        unlockRequirements: {
          minAccuracy: 0.8,
          maxTimePerPuzzle: 20,
          minScore: 1000,
        },
      };

      waveManager = new WaveManager([configWithUnlock], mockScoringSystem);

      expect(waveManager.waveConfig.unlockRequirements).toBeDefined();
      expect(waveManager.waveConfig.unlockRequirements!.minAccuracy).toBe(0.8);
    });
  });

  describe('integration with DEFAULT_WAVE_CONFIGS', () => {
    it('should work with DEFAULT_WAVE_CONFIGS', () => {
      waveManager = new WaveManager(DEFAULT_WAVE_CONFIGS, mockScoringSystem);

      expect(waveManager.totalWaves).toBe(5);
      expect(waveManager.currentWave).toBe(1);
      expect(waveManager.waveConfig.id).toBe('wave1');
    });

    it('should progress through all default waves', () => {
      waveManager = new WaveManager(DEFAULT_WAVE_CONFIGS, mockScoringSystem);

      for (let i = 1; i < DEFAULT_WAVE_CONFIGS.length; i++) {
        expect(waveManager.nextWave()).toBe(true);
        expect(waveManager.currentWave).toBe(i + 1);
        expect(waveManager.waveConfig.id).toBe(`wave${i + 1}`);
      }

      expect(waveManager.nextWave()).toBe(false);
    });
  });
});
