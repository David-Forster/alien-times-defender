import { describe, it, expect, beforeEach, vi } from 'vitest';
import { WaveManager } from '../WaveManager';
import { IScoringManager } from '../../interfaces/IScoringManager';
import { WaveConfiguration } from '../../interfaces/IWaveTypes';

// Mock IScoringManager
const mockScoringManager: IScoringManager = {
  calculatePuzzleScore: vi.fn(),
  calculateWaveBonus: vi.fn(),
  getTotalScore: vi.fn(),
  getScoreBreakdown: vi.fn(),
  reset: vi.fn(),
};

describe('WaveManager - Bonus Wave Extensions', () => {
  let waveManager: WaveManager;
  let largeWaveConfigs: WaveConfiguration[];

  beforeEach(() => {
    // Create a large config for testing higher waves
    largeWaveConfigs = Array.from({ length: 20 }, (_, i) => ({
      id: `wave${i + 1}`,
      name: `Wave ${i + 1}`,
      puzzleCount: 5,
      timeLimit: 25,
      difficultyMultiplier: 1.0,
      enemySpeedMultiplier: 1.0,
      bombSpawnRate: 0.5,
    }));
    waveManager = new WaveManager(largeWaveConfigs, mockScoringManager);
  });

  describe('isBonusWave getter', () => {
    it('should return false for wave 1', () => {
      expect(waveManager.isBonusWave).toBe(false);
    });

    it('should return false for wave 2', () => {
      waveManager.nextWave();
      expect(waveManager.isBonusWave).toBe(false);
    });

    it('should return true for wave 3', () => {
      waveManager.nextWave(); // wave 2
      waveManager.nextWave(); // wave 3
      expect(waveManager.isBonusWave).toBe(true);
    });

    it('should return false for wave 4', () => {
      waveManager.nextWave(); // wave 2
      waveManager.nextWave(); // wave 3
      waveManager.nextWave(); // wave 4
      expect(waveManager.isBonusWave).toBe(false);
    });

    it('should return true for wave 7', () => {
      // Progress to wave 7
      for (let i = 0; i < 6; i++) {
        waveManager.nextWave();
      }
      expect(waveManager.currentWave).toBe(7);
      expect(waveManager.isBonusWave).toBe(true);
    });

    it('should return true for wave 11', () => {
      // Progress to wave 11
      for (let i = 0; i < 10; i++) {
        waveManager.nextWave();
      }
      expect(waveManager.currentWave).toBe(11);
      expect(waveManager.isBonusWave).toBe(true);
    });

    it('should return false for wave 5', () => {
      // Progress to wave 5
      for (let i = 0; i < 4; i++) {
        waveManager.nextWave();
      }
      expect(waveManager.currentWave).toBe(5);
      expect(waveManager.isBonusWave).toBe(false);
    });

    it('should return false for wave 6', () => {
      // Progress to wave 6
      for (let i = 0; i < 5; i++) {
        waveManager.nextWave();
      }
      expect(waveManager.currentWave).toBe(6);
      expect(waveManager.isBonusWave).toBe(false);
    });
  });

  describe('bonus wave pattern', () => {
    it('should follow (wave - 3) % 4 === 0 pattern', () => {
      const bonusWaves = [3, 7, 11, 15, 19];
      const nonBonusWaves = [1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14];

      bonusWaves.forEach((waveNum) => {
        // Reset and progress to the wave
        waveManager.reset();
        for (let i = 1; i < waveNum; i++) {
          waveManager.nextWave();
        }
        expect(waveManager.currentWave).toBe(waveNum);
        expect(waveManager.isBonusWave).toBe(true);
        expect(waveManager.isLifeLossDisabled).toBe(true);
      });

      nonBonusWaves.forEach((waveNum) => {
        // Reset and progress to the wave
        waveManager.reset();
        for (let i = 1; i < waveNum; i++) {
          waveManager.nextWave();
        }
        expect(waveManager.currentWave).toBe(waveNum);
        expect(waveManager.isBonusWave).toBe(false);
        expect(waveManager.isLifeLossDisabled).toBe(false);
      });
    });
  });
});
