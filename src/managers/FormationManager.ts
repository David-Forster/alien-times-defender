/**
 * FormationManager handles puzzle ship formations in bonus waves.
 * Manages formation spawning, tracking, and completion detection.
 * Key methods: spawnFormation(), updateFormations(), getActiveFormations().
 */

import { IFormation } from '../interfaces/IFormation';
import { IBonusPuzzleShip } from '../interfaces/IBonusPuzzleShip';
import { IPath } from '../interfaces/IPath';
import { IFormationConfig } from '../interfaces/IBonusWaveConfig';

export interface IFormationManager {
  activeFormations: IFormation[];
  spawnFormation(config: IFormationConfig, path: IPath): IFormation;
  updateFormations(deltaTime: number): void;
  getActiveFormations(): IFormation[];
  markShipDestroyed(shipId: string): void;
  isFormationFullyCompleted(formationId: string): boolean;
  reset(): void;
}

export class FormationManager implements IFormationManager {
  activeFormations: IFormation[] = [];

  spawnFormation(config: IFormationConfig, path: IPath): IFormation {
    const ships: IBonusPuzzleShip[] = [];
    const startTime = Date.now();

    // Generate ships based on config
    for (let i = 0; i < config.shipCount; i++) {
      const ship: IBonusPuzzleShip = {
        id: `${config.id}_ship_${i}`,
        puzzle: {
          question: `${i + 1} x ${i + 1}`, // Simple placeholder puzzle
          solution: (i + 1) * (i + 1),
        },
        position: { x: 0, y: 0 }, // Initial position, will be updated by path
        path,
        isActive: true,
        isDestroyed: false,
        formationId: config.id,
        spawnTime: startTime,
      };
      ships.push(ship);
    }

    const formation: IFormation = {
      id: config.id,
      ships,
      path,
      isComplete: false,
      destroyedCount: 0,
      totalShips: config.shipCount,
      startTime,
    };

    this.activeFormations.push(formation);
    return formation;
  }

  updateFormations(_deltaTime: number): void {
    // TODO: Update ship positions, check for off-screen ships
    // Remove completed formations
    this.activeFormations = this.activeFormations.filter((f) => !f.isComplete);
  }

  getActiveFormations(): IFormation[] {
    return this.activeFormations.filter((f) => !f.isComplete);
  }

  markShipDestroyed(shipId: string): void {
    for (const formation of this.activeFormations) {
      const ship = formation.ships.find((s) => s.id === shipId);
      if (ship) {
        ship.isDestroyed = true;
        formation.destroyedCount++;

        // Check if formation is complete
        if (formation.destroyedCount >= formation.totalShips) {
          formation.isComplete = true;
          formation.endTime = Date.now();
        }
        break;
      }
    }
  }

  isFormationFullyCompleted(formationId: string): boolean {
    const formation = this.activeFormations.find((f) => f.id === formationId);
    return formation
      ? formation.isComplete &&
          formation.destroyedCount === formation.totalShips
      : false;
  }

  reset(): void {
    this.activeFormations = [];
  }
}
