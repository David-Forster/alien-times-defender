import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BonusWaveManager } from '../BonusWaveManager';
import { IScoringManager } from '../../interfaces/IScoringManager';
import { BONUS_WAVE_CONFIG } from '../../constants/waveConfigs';

// Mock IScoringManager
const mockScoringManager: IScoringManager = {
  calculatePuzzleScore: vi.fn().mockReturnValue(100),
  calculateWaveBonus: vi.fn(),
  getTotalScore: vi.fn(),
  getScoreBreakdown: vi.fn(),
  reset: vi.fn(),
  getTimeBonuses: vi.fn(),
  initializeCompetencyTable: vi.fn(),
  updateRating: vi.fn(),
  getCompetencyTable: vi.fn(),
  saveCompetencyData: vi.fn(),
};

// Mock IPuzzleShipManager
const mockPuzzleShipManager = {
  activeShips: [],
  createShip: vi.fn(),
  destroyShip: vi.fn(),
  getActiveShips: vi.fn(),
  findShipBySolution: vi.fn(),
  handlePuzzleSolution: vi.fn(),
  updateShips: vi.fn(),
  reset: vi.fn(),
} as any;

describe('BonusWaveManager', () => {
  let bonusWaveManager: BonusWaveManager;

  beforeEach(() => {
    vi.clearAllMocks();
    bonusWaveManager = new BonusWaveManager(mockScoringManager);
  });

  describe('constructor', () => {
    it('should initialize with scoring manager', () => {
      expect(bonusWaveManager.isActive).toBe(false);
      expect(bonusWaveManager.totalShipsDestroyed).toBe(0);
      expect(bonusWaveManager.formationsCompleted).toBe(0);
    });
  });

  describe('isActive getter', () => {
    it('should return false when no bonus wave is active', () => {
      expect(bonusWaveManager.isActive).toBe(false);
    });

    it('should return true when bonus wave is started', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      expect(bonusWaveManager.isActive).toBe(true);
    });
  });

  describe('startBonusWave', () => {
    it('should start bonus wave with config', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );

      expect(bonusWaveManager.isActive).toBe(true);
      expect(bonusWaveManager.totalShipsDestroyed).toBe(0);
      expect(bonusWaveManager.formationsCompleted).toBe(0);
    });

    it('should reset state when starting new wave', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      // Simulate some progress
      (bonusWaveManager as any).shipsDestroyed = 5;
      (bonusWaveManager as any).formationsCompletedCount = 2;

      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );

      expect(bonusWaveManager.totalShipsDestroyed).toBe(0);
      expect(bonusWaveManager.formationsCompleted).toBe(0);
    });
  });

  describe('endBonusWave', () => {
    it('should end active bonus wave', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      expect(bonusWaveManager.isActive).toBe(true);

      bonusWaveManager.endBonusWave();
      expect(bonusWaveManager.isActive).toBe(false);
    });

    it('should do nothing if no wave is active', () => {
      expect(bonusWaveManager.isActive).toBe(false);
      bonusWaveManager.endBonusWave();
      expect(bonusWaveManager.isActive).toBe(false);
    });

    it('should award wave completion bonus when all ships are destroyed', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      // Simulate destroying all 20 ships
      (bonusWaveManager as any).shipsDestroyed = 20;
      const initialScore = bonusWaveManager.getCurrentScore();

      bonusWaveManager.endBonusWave();

      expect(bonusWaveManager.getCurrentScore()).toBe(initialScore + 5000);
    });

    it('should not award wave completion bonus when not all ships are destroyed', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      // Simulate destroying only 19 ships
      (bonusWaveManager as any).shipsDestroyed = 19;
      const initialScore = bonusWaveManager.getCurrentScore();

      bonusWaveManager.endBonusWave();

      expect(bonusWaveManager.getCurrentScore()).toBe(initialScore);
    });
  });

  describe('handleSolution', () => {
    it('should return false when no bonus wave is active', () => {
      const result = bonusWaveManager.handleSolution(42);
      expect(result).toBe(false);
    });

    it('should return false when bonus wave is active but solution not found', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      mockPuzzleShipManager.handlePuzzleSolution.mockReturnValue(false);
      const result = bonusWaveManager.handleSolution(999);
      expect(result).toBe(false);
    });

    it('should destroy ship and update score when solution is correct', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      mockPuzzleShipManager.handlePuzzleSolution.mockReturnValue(true);

      const result = bonusWaveManager.handleSolution(42);

      expect(result).toBe(true);
      expect(mockPuzzleShipManager.handlePuzzleSolution).toHaveBeenCalledWith(
        42,
      );
      expect(bonusWaveManager.totalShipsDestroyed).toBe(1);
      expect(bonusWaveManager.getCurrentScore()).toBe(100);
    });
  });

  describe('getCurrentScore', () => {
    it('should return 0 for inactive wave', () => {
      expect(bonusWaveManager.getCurrentScore()).toBe(0);
    });

    it('should return current score for active wave', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      (bonusWaveManager as any).score = 150;
      expect(bonusWaveManager.getCurrentScore()).toBe(150);
    });
  });

  describe('isWaveComplete', () => {
    it('should return false for inactive wave', () => {
      expect(bonusWaveManager.isWaveComplete()).toBe(false);
    });

    it('should return false when ships destroyed is less than total', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      (bonusWaveManager as any).shipsDestroyed = 15;
      expect(bonusWaveManager.isWaveComplete()).toBe(false);
    });

    it('should return true when all ships are destroyed', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      (bonusWaveManager as any).shipsDestroyed = 20;
      expect(bonusWaveManager.isWaveComplete()).toBe(true);
    });
  });

  describe('shouldStartBonusWave', () => {
    it('should return false for wave 1', () => {
      expect(bonusWaveManager.shouldStartBonusWave(1)).toBe(false);
    });

    it('should return false for wave 2', () => {
      expect(bonusWaveManager.shouldStartBonusWave(2)).toBe(false);
    });

    it('should return true for wave 3', () => {
      expect(bonusWaveManager.shouldStartBonusWave(3)).toBe(true);
    });

    it('should return false for wave 4', () => {
      expect(bonusWaveManager.shouldStartBonusWave(4)).toBe(false);
    });

    it('should return true for wave 7', () => {
      expect(bonusWaveManager.shouldStartBonusWave(7)).toBe(true);
    });

    it('should return true for wave 11', () => {
      expect(bonusWaveManager.shouldStartBonusWave(11)).toBe(true);
    });
  });

  describe('onFormationCompleted', () => {
    it('should award formation bonus when formation is fully completed', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      const initialScore = bonusWaveManager.getCurrentScore();

      bonusWaveManager.onFormationCompleted(true);

      expect(bonusWaveManager.getCurrentScore()).toBeGreaterThan(initialScore);
      expect(bonusWaveManager.formationsCompleted).toBe(1);
    });

    it('should not award bonus when formation is not fully completed', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      const initialScore = bonusWaveManager.getCurrentScore();

      bonusWaveManager.onFormationCompleted(false);

      expect(bonusWaveManager.getCurrentScore()).toBe(initialScore);
      expect(bonusWaveManager.formationsCompleted).toBe(0);
    });
  });

  describe('reset', () => {
    it('should reset all state', () => {
      bonusWaveManager.startBonusWave(
        BONUS_WAVE_CONFIG as any,
        mockPuzzleShipManager,
      );
      (bonusWaveManager as any).shipsDestroyed = 10;
      (bonusWaveManager as any).formationsCompletedCount = 3;
      (bonusWaveManager as any).score = 500;

      bonusWaveManager.reset();

      expect(bonusWaveManager.isActive).toBe(false);
      expect(bonusWaveManager.totalShipsDestroyed).toBe(0);
      expect(bonusWaveManager.formationsCompleted).toBe(0);
      expect(bonusWaveManager.getCurrentScore()).toBe(0);
    });
  });
});
