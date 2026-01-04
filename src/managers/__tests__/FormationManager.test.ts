import { describe, it, expect, beforeEach } from 'vitest';
import { FormationManager } from '../FormationManager';
import { IFormationConfig } from '../../interfaces/IBonusWaveConfig';
import { IPath } from '../../interfaces/IPath';

describe('FormationManager', () => {
  let formationManager: FormationManager;
  let mockConfig: IFormationConfig;
  let mockPath: IPath;

  beforeEach(() => {
    formationManager = new FormationManager();
    mockConfig = {
      id: 'test-formation',
      shipCount: 4,
      path: 'sweepLeft',
      entryPoint: 'topLeft',
      onScreenTime: 10,
    };
    mockPath = {
      id: 'test-path',
      name: 'Test Path',
      type: 'sweepLeft',
      duration: 10,
      waypoints: [],
      loop: false,
    };
  });

  describe('constructor', () => {
    it('should initialize with empty formations', () => {
      expect(formationManager.activeFormations).toEqual([]);
    });
  });

  describe('spawnFormation', () => {
    it('should create and return a new formation', () => {
      const formation = formationManager.spawnFormation(mockConfig, mockPath);

      expect(formation.id).toBe('test-formation');
      expect(formation.ships).toHaveLength(4);
      expect(formation.path).toBe(mockPath);
      expect(formation.isComplete).toBe(false);
      expect(formation.destroyedCount).toBe(0);
      expect(formation.totalShips).toBe(4);
      expect(formation.startTime).toBeDefined();
    });

    it('should add formation to active formations', () => {
      formationManager.spawnFormation(mockConfig, mockPath);

      expect(formationManager.activeFormations).toHaveLength(1);
      expect(formationManager.activeFormations[0].id).toBe('test-formation');
    });
  });

  describe('updateFormations', () => {
    it('should remove completed formations', () => {
      const formation = formationManager.spawnFormation(mockConfig, mockPath);
      formation.isComplete = true;

      formationManager.updateFormations(1);

      expect(formationManager.activeFormations).toHaveLength(0);
    });

    it('should keep incomplete formations', () => {
      formationManager.spawnFormation(mockConfig, mockPath);

      formationManager.updateFormations(1);

      expect(formationManager.activeFormations).toHaveLength(1);
    });
  });

  describe('getActiveFormations', () => {
    it('should return all active formations', () => {
      formationManager.spawnFormation(mockConfig, mockPath);
      const formations = formationManager.getActiveFormations();

      expect(formations).toHaveLength(1);
      expect(formations[0].id).toBe('test-formation');
    });

    it('should not return completed formations', () => {
      const formation = formationManager.spawnFormation(mockConfig, mockPath);
      formation.isComplete = true;

      const formations = formationManager.getActiveFormations();

      expect(formations).toHaveLength(0);
    });
  });

  describe('markShipDestroyed', () => {
    it('should increment destroyed count for matching formation', () => {
      const formation = formationManager.spawnFormation(mockConfig, mockPath);
      formation.ships = [{ id: 'ship1' } as any];

      formationManager.markShipDestroyed('ship1');

      expect(formation.destroyedCount).toBe(1);
    });

    it('should mark formation complete when all ships destroyed', () => {
      const formation = formationManager.spawnFormation(mockConfig, mockPath);
      formation.ships = [
        { id: 'ship1' } as any,
        { id: 'ship2' } as any,
        { id: 'ship3' } as any,
        { id: 'ship4' } as any,
      ];
      formation.totalShips = 4;

      formationManager.markShipDestroyed('ship1');
      formationManager.markShipDestroyed('ship2');
      formationManager.markShipDestroyed('ship3');
      formationManager.markShipDestroyed('ship4');

      expect(formation.destroyedCount).toBe(4);
      expect(formation.isComplete).toBe(true);
      expect(formation.endTime).toBeDefined();
    });

    it('should do nothing for non-existent ship', () => {
      formationManager.spawnFormation(mockConfig, mockPath);

      formationManager.markShipDestroyed('nonexistent');

      expect(formationManager.activeFormations[0].destroyedCount).toBe(0);
    });
  });

  describe('isFormationFullyCompleted', () => {
    it('should return true when all ships in formation are destroyed', () => {
      const formation = formationManager.spawnFormation(mockConfig, mockPath);
      formation.ships = [
        { id: 'ship1' } as any,
        { id: 'ship2' } as any,
        { id: 'ship3' } as any,
        { id: 'ship4' } as any,
      ];
      formation.totalShips = 4;

      formationManager.markShipDestroyed('ship1');
      formationManager.markShipDestroyed('ship2');
      formationManager.markShipDestroyed('ship3');
      formationManager.markShipDestroyed('ship4');

      expect(formationManager.isFormationFullyCompleted(formation.id)).toBe(
        true,
      );
    });

    it('should return false when formation is not complete', () => {
      const formation = formationManager.spawnFormation(mockConfig, mockPath);

      expect(formationManager.isFormationFullyCompleted(formation.id)).toBe(
        false,
      );
    });

    it('should return false when formation timed out with ships remaining', () => {
      const formation = formationManager.spawnFormation(mockConfig, mockPath);
      formation.ships = [{ id: 'ship1' } as any, { id: 'ship2' } as any];
      formation.totalShips = 4;
      formation.isComplete = true; // Simulate timeout completion
      formation.destroyedCount = 2;

      expect(formationManager.isFormationFullyCompleted(formation.id)).toBe(
        false,
      );
    });
  });

  describe('reset', () => {
    it('should clear all formations', () => {
      formationManager.spawnFormation(mockConfig, mockPath);
      formationManager.spawnFormation(
        { ...mockConfig, id: 'formation2' },
        mockPath,
      );

      formationManager.reset();

      expect(formationManager.activeFormations).toEqual([]);
    });
  });
});
