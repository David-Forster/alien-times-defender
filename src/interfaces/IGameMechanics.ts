/**
 * Defines the interface for game mechanics, managing game state, collisions, and actions like firing missiles and handling hits.
 * Ensures type safety for core game logic and interactions.
 */
import Phaser from 'phaser';
import { IUIManager } from './IUIManager';
import { SoundManager } from '../managers/SoundManager';
import { ExplosionManager } from '../managers/ExplosionManager';
import { IInputHandler } from './IInputHandler';
import { WaveConfiguration } from '../managers/WaveManager';
import { IScoringManager } from './IScoringManager';

export interface IGameMechanics {
  scene: Phaser.Scene;
  uiManager: IUIManager;
  soundManager: SoundManager;
  explosionManager: ExplosionManager;
  inputHandler: IInputHandler | undefined;
  missiles: Phaser.Physics.Arcade.Group;
  bombs: Phaser.Physics.Arcade.Group;
  lives: number;
  lastTimeTaken: number;
  hitThisFrame: boolean;
  onGameOver?: (
    deltas: number[],
    presented: any[],
    times: number[],
    correctness: boolean[],
  ) => void;
  waveConfig?: WaveConfiguration;
  scoringManager?: IScoringManager;
  onWaveComplete?: (waveNumber: number, score: number) => void;
  onGameComplete?: (finalScore: number, wavesCompleted: number) => void;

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
  setupBombGunshipCollision(): void;
  setupCollision(
    puzzleShip: Phaser.GameObjects.Container,
    delta: number,
    onHit?: () => void,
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
  loseLife(uiManager: IUIManager): void;
  clearMissiles(): void;
  clearBombs(): void;
  update(): void;
}
