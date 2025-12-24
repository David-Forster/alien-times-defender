/**
 * Defines the interface for physics management, handling game physics, collisions, and projectile movements.
 * Ensures type safety for physics interactions and game object behaviors.
 */
import Phaser from 'phaser';
import { IUIManager } from './IUIManager';
import { SoundManager } from '../managers/SoundManager';
import { ExplosionManager } from '../managers/ExplosionManager';

export interface IPhysicsManager {
  scene: Phaser.Scene;
  uiManager: IUIManager;
  soundManager: SoundManager;
  explosionManager: ExplosionManager;
  missiles: Phaser.Physics.Arcade.Group;
  bombs: Phaser.Physics.Arcade.Group;
  lastTimeTaken: number;

  createMissiles(): void;
  createBombs(): void;
  fireMissile(
    puzzleShip: Phaser.GameObjects.Container,
    timeTaken: number,
  ): void;
  fireGunshipMissile(): void;
  setTrajectory(bomb: any, direction: { x: number; y: number }): void;
  launchBomb(x: number, y: number): void;
  destroyPuzzleShip(
    puzzleShip: Phaser.GameObjects.Container,
    timeTaken: number,
  ): void;
  setupBombGunshipCollision(
    onBombHitGunship: (gunship: any, bomb: any) => void,
  ): void;
  setupCollision(
    puzzleShip: Phaser.GameObjects.Container,
    delta: number,
    onMissileHit: (missile: any, puzzleShip: any) => void,
    onGunshipCollision: (puzzleShip: any, gunship: any) => void,
  ): void;
  onMissileHit(
    puzzleShip: any,
    missile: any,
    delta: number,
    onHit?: () => void,
  ): void;
  onGunshipCollision(puzzleShip: any, gunship: any): void;
  onBombHit(puzzleShip: any, bomb: any): void;
  onBombHitGunship(gunship: any, bomb: any): void;
  explodeGunship(): void;
  createExplosion(x: number, y: number, timeTaken: number): void;
  clearMissiles(): void;
  clearBombs(): void;
  update(): void;
}
