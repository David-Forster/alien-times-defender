import { describe, it, expect, beforeEach } from 'vitest';
import { ScoringSystem } from '../ScoringSystem';

describe('ScoringSystem', () => {
  let scoringSystem: ScoringSystem;

  beforeEach(() => {
    scoringSystem = new ScoringSystem();
  });

  describe('initialization', () => {
    it('should initialize with empty arrays and zero score', () => {
      expect(scoringSystem.getTotalScore()).toBe(0);
      const breakdown = scoringSystem.getScoreBreakdown();
      expect(breakdown.puzzleScores).toEqual([]);
      expect(breakdown.waveBonuses).toEqual([]);
      expect(breakdown.totalScore).toBe(0);
      expect(breakdown.waveReached).toBe(0);
    });
  });

  describe('calculatePuzzleScore', () => {
    it('should return 0 for incorrect answers', () => {
      const score = scoringSystem.calculatePuzzleScore(false, 5.0, 1.0);

      expect(score).toBe(0);
      expect(scoringSystem.getTotalScore()).toBe(0);
    });

    it('should calculate correct score for correct answers', () => {
      const score = scoringSystem.calculatePuzzleScore(true, 5.0, 1.0);

      // Base score 100 + time bonus (50 - floor(5.0 * 2)) = 100 + (50 - 10) = 140
      expect(score).toBe(140);
      expect(scoringSystem.getTotalScore()).toBe(140);
    });

    it('should apply wave multiplier correctly', () => {
      const score = scoringSystem.calculatePuzzleScore(true, 5.0, 1.5);

      // (100 + 40) * 1.5 = 210
      expect(score).toBe(210);
      expect(scoringSystem.getTotalScore()).toBe(210);
    });

    it('should give maximum time bonus for very fast times', () => {
      const score = scoringSystem.calculatePuzzleScore(true, 0.1, 1.0);

      // 100 + 50 = 150 (time bonus = max(0, 50 - floor(0.1 * 2)) = 50)
      expect(score).toBe(150);
    });

    it('should give minimum time bonus for slow times', () => {
      const score = scoringSystem.calculatePuzzleScore(true, 30.0, 1.0);

      // 100 + 0 = 100 (time bonus = max(0, 50 - floor(30.0 * 2)) = 0)
      expect(score).toBe(100);
    });

    it('should handle negative time values', () => {
      const score = scoringSystem.calculatePuzzleScore(true, -1.0, 1.0);

      // 100 + 52 = 152 (time bonus = max(0, 50 - floor(-1.0 * 2)) = max(0, 50 - floor(-2)) = 52)
      expect(score).toBe(152);
    });

    it('should accumulate multiple puzzle scores', () => {
      scoringSystem.calculatePuzzleScore(true, 5.0, 1.0); // 140
      scoringSystem.calculatePuzzleScore(true, 10.0, 1.0); // 100 + (50 - 20) = 130
      scoringSystem.calculatePuzzleScore(false, 5.0, 1.0); // 0

      expect(scoringSystem.getTotalScore()).toBe(270);
    });

    it('should handle zero wave multiplier', () => {
      const score = scoringSystem.calculatePuzzleScore(true, 5.0, 0);

      expect(score).toBe(0);
      expect(scoringSystem.getTotalScore()).toBe(0);
    });

    it('should handle negative wave multiplier', () => {
      const score = scoringSystem.calculatePuzzleScore(true, 5.0, -1.0);

      expect(score).toBe(-140);
      expect(scoringSystem.getTotalScore()).toBe(-140);
    });
  });

  describe('calculateWaveBonus', () => {
    it('should calculate wave bonus correctly', () => {
      const bonus = scoringSystem.calculateWaveBonus(1, 0.8, 100);

      // floor(1 * 500 * 0.8 + 100) = floor(400 + 100) = 500
      expect(bonus).toBe(500);
      expect(scoringSystem.getTotalScore()).toBe(500);
    });

    it('should scale bonus with wave number', () => {
      const bonus = scoringSystem.calculateWaveBonus(3, 1.0, 0);

      // floor(3 * 500 * 1.0 + 0) = 1500
      expect(bonus).toBe(1500);
    });

    it('should apply accuracy multiplier', () => {
      const bonus = scoringSystem.calculateWaveBonus(1, 0.5, 0);

      // floor(1 * 500 * 0.5 + 0) = 250
      expect(bonus).toBe(250);
    });

    it('should add time bonus', () => {
      const bonus = scoringSystem.calculateWaveBonus(1, 1.0, 250);

      // floor(1 * 500 * 1.0 + 250) = 750
      expect(bonus).toBe(750);
    });

    it('should handle zero accuracy', () => {
      const bonus = scoringSystem.calculateWaveBonus(2, 0, 0);

      expect(bonus).toBe(0);
    });

    it('should handle negative accuracy', () => {
      const bonus = scoringSystem.calculateWaveBonus(1, -0.5, 0);

      // floor(1 * 500 * (-0.5) + 0) = floor(-250) = -250
      expect(bonus).toBe(-250);
    });

    it('should handle negative time bonus', () => {
      const bonus = scoringSystem.calculateWaveBonus(1, 1.0, -100);

      // floor(1 * 500 * 1.0 + (-100)) = 400
      expect(bonus).toBe(400);
    });

    it('should accumulate wave bonuses', () => {
      scoringSystem.calculateWaveBonus(1, 1.0, 0); // 500
      scoringSystem.calculateWaveBonus(2, 0.8, 50); // floor(1000 * 0.8 + 50) = 850

      expect(scoringSystem.getTotalScore()).toBe(1350);
    });
  });

  describe('getTotalScore', () => {
    it('should return sum of all puzzle scores and wave bonuses', () => {
      scoringSystem.calculatePuzzleScore(true, 5.0, 1.0); // 140
      scoringSystem.calculateWaveBonus(1, 1.0, 0); // 500
      scoringSystem.calculatePuzzleScore(true, 10.0, 1.0); // 130
      scoringSystem.calculateWaveBonus(2, 0.9, 25); // floor(1000 * 0.9 + 25) = 925

      expect(scoringSystem.getTotalScore()).toBe(140 + 500 + 130 + 925);
    });

    it('should return 0 when no scores recorded', () => {
      expect(scoringSystem.getTotalScore()).toBe(0);
    });
  });

  describe('getScoreBreakdown', () => {
    it('should return correct breakdown object', () => {
      scoringSystem.calculatePuzzleScore(true, 5.0, 1.0); // 140
      scoringSystem.calculateWaveBonus(1, 1.0, 0); // 500
      scoringSystem.calculatePuzzleScore(true, 10.0, 1.0); // 130

      const breakdown = scoringSystem.getScoreBreakdown();

      expect(breakdown.puzzleScores).toEqual([140, 130]);
      expect(breakdown.waveBonuses).toEqual([500]);
      expect(breakdown.totalScore).toBe(770);
      expect(breakdown.waveReached).toBe(0); // Not set by ScoringSystem
    });

    it('should return empty arrays for no scores', () => {
      const breakdown = scoringSystem.getScoreBreakdown();

      expect(breakdown.puzzleScores).toEqual([]);
      expect(breakdown.waveBonuses).toEqual([]);
      expect(breakdown.totalScore).toBe(0);
      expect(breakdown.waveReached).toBe(0);
    });

    it('should return copies of internal arrays', () => {
      scoringSystem.calculatePuzzleScore(true, 5.0, 1.0);
      const breakdown1 = scoringSystem.getScoreBreakdown();
      const breakdown2 = scoringSystem.getScoreBreakdown();

      expect(breakdown1.puzzleScores).not.toBe(breakdown2.puzzleScores);
      expect(breakdown1.puzzleScores).toEqual(breakdown2.puzzleScores);
    });
  });

  describe('reset', () => {
    it('should clear all scores and reset to initial state', () => {
      scoringSystem.calculatePuzzleScore(true, 5.0, 1.0);
      scoringSystem.calculateWaveBonus(1, 1.0, 0);
      scoringSystem.calculatePuzzleScore(true, 10.0, 1.0);

      expect(scoringSystem.getTotalScore()).toBeGreaterThan(0);

      scoringSystem.reset();

      expect(scoringSystem.getTotalScore()).toBe(0);
      const breakdown = scoringSystem.getScoreBreakdown();
      expect(breakdown.puzzleScores).toEqual([]);
      expect(breakdown.waveBonuses).toEqual([]);
      expect(breakdown.totalScore).toBe(0);
    });

    it('should allow new scores after reset', () => {
      scoringSystem.calculatePuzzleScore(true, 5.0, 1.0);
      scoringSystem.reset();
      scoringSystem.calculatePuzzleScore(true, 10.0, 1.0);

      expect(scoringSystem.getTotalScore()).toBe(130);
    });
  });

  describe('edge cases', () => {
    it('should handle very large wave numbers', () => {
      const bonus = scoringSystem.calculateWaveBonus(100, 1.0, 0);

      expect(bonus).toBe(50000);
    });

    it('should handle fractional accuracy values', () => {
      const bonus = scoringSystem.calculateWaveBonus(1, 0.123, 0);

      // floor(500 * 0.123) = floor(61.5) = 61
      expect(bonus).toBe(61);
    });

    it('should handle very small time values for puzzle scores', () => {
      const score = scoringSystem.calculatePuzzleScore(true, 0.01, 1.0);

      expect(score).toBe(150); // 100 + 50
    });

    it('should handle very large time values for puzzle scores', () => {
      const score = scoringSystem.calculatePuzzleScore(true, 1000, 1.0);

      expect(score).toBe(100); // 100 + 0
    });

    it('should handle floating point wave multipliers', () => {
      const score = scoringSystem.calculatePuzzleScore(true, 5.0, 1.234);

      // (100 + 40) * 1.234 = 140 * 1.234 = 172.76
      expect(score).toBe(172.76);
    });
  });
});