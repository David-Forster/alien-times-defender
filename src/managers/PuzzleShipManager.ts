/**
 * PuzzleShipManager handles individual puzzle ships in bonus waves.
 * Manages ship creation, puzzle display, destruction, and off-screen detection.
 * Key methods: createShip(), destroyShip(), getActiveShips(), updateShips().
 */

import Phaser from 'phaser';
import { IBonusPuzzleShip } from '../interfaces/IBonusPuzzleShip';
import { IPath } from '../interfaces/IPath';
import { ExplosionManager } from './ExplosionManager';

export interface IPuzzleShipManager {
  activeShips: IBonusPuzzleShip[];
  createShip(
    puzzle: { question: string; solution: number },
    path: IPath,
    formationId: string,
  ): IBonusPuzzleShip;
  destroyShip(shipId: string): boolean;
  getActiveShips(): IBonusPuzzleShip[];
  findShipBySolution(solution: number): IBonusPuzzleShip | null;
  handlePuzzleSolution(solution: number): boolean;
  updateShips(deltaTime: number): void;
  reset(): void;
}

export class PuzzleShipManager implements IPuzzleShipManager {
  private scene: Phaser.Scene;
  private explosionManager: ExplosionManager;
  activeShips: IBonusPuzzleShip[] = [];

  constructor(scene: Phaser.Scene, explosionManager: ExplosionManager) {
    this.scene = scene;
    this.explosionManager = explosionManager;
  }

  createShip(
    puzzle: { question: string; solution: number },
    path: IPath,
    formationId: string,
  ): IBonusPuzzleShip {
    // Create ship sprite
    const shipSprite = this.scene.add.sprite(0, 0, 'enemy');
    shipSprite.setScale(0.5);

    // Create puzzle text above the ship
    const puzzleText = this.scene.add.text(0, 0, puzzle.question, {
      fontSize: '16px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    });
    puzzleText.setOrigin(0.5);

    const ship: IBonusPuzzleShip = {
      id: `ship_${Date.now()}_${Math.random()}`,
      puzzle,
      position: { x: 0, y: 0 }, // TODO: Set initial position based on path
      path,
      isActive: true,
      isDestroyed: false,
      formationId,
      spawnTime: Date.now(),
      shipSprite,
      puzzleText,
    };

    // Position the text above the ship
    puzzleText.setPosition(ship.position.x, ship.position.y - 30);
    shipSprite.setPosition(ship.position.x, ship.position.y);

    this.activeShips.push(ship);
    return ship;
  }

  destroyShip(shipId: string): boolean {
    const ship = this.activeShips.find((s) => s.id === shipId);
    if (ship && ship.isActive && !ship.isDestroyed) {
      ship.isDestroyed = true;
      ship.isActive = false;
      ship.destroyTime = Date.now();

      // Create explosion at ship position
      if (ship.shipSprite) {
        this.explosionManager.createExplosion({
          x: ship.position.x,
          y: ship.position.y,
          type: 'medium',
        });
      }

      // Destroy display elements
      if (ship.shipSprite) {
        ship.shipSprite.destroy();
      }
      if (ship.puzzleText) {
        ship.puzzleText.destroy();
      }

      return true;
    }
    return false;
  }

  getActiveShips(): IBonusPuzzleShip[] {
    return this.activeShips.filter((s) => s.isActive && !s.isDestroyed);
  }

  findShipBySolution(solution: number): IBonusPuzzleShip | null {
    return (
      this.activeShips.find(
        (s) => s.isActive && !s.isDestroyed && s.puzzle.solution === solution,
      ) || null
    );
  }

  handlePuzzleSolution(solution: number): boolean {
    const ship = this.findShipBySolution(solution);
    if (ship) {
      return this.destroyShip(ship.id);
    }
    return false;
  }

  updateShips(_deltaTime: number): void {
    // Update ship positions along paths
    // Mark ships as inactive if off-screen
    this.activeShips.forEach((ship) => {
      if (ship.isActive && !ship.isDestroyed) {
        // TODO: Update position based on path and deltaTime
        // For now, just check if off-screen
        if (
          ship.position.y > 600 ||
          ship.position.x < -50 ||
          ship.position.x > 850
        ) {
          ship.isActive = false;
          // Destroy display elements for inactive ships
          if (ship.shipSprite) {
            ship.shipSprite.destroy();
          }
          if (ship.puzzleText) {
            ship.puzzleText.destroy();
          }
        } else {
          // Update display positions
          if (ship.shipSprite) {
            ship.shipSprite.setPosition(ship.position.x, ship.position.y);
          }
          if (ship.puzzleText) {
            ship.puzzleText.setPosition(ship.position.x, ship.position.y - 30);
          }
        }
      }
    });

    // Remove destroyed ships after some time
    this.activeShips = this.activeShips.filter(
      (s) => !s.isDestroyed || Date.now() - (s.destroyTime || 0) < 1000,
    );
  }

  reset(): void {
    // Destroy all display elements
    this.activeShips.forEach((ship) => {
      if (ship.shipSprite) {
        ship.shipSprite.destroy();
      }
      if (ship.puzzleText) {
        ship.puzzleText.destroy();
      }
    });
    this.activeShips = [];
  }
}
