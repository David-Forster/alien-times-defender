/**
 * Interface for bonus puzzle ships in bonus waves.
 * Represents a ship with a displayed puzzle that can be destroyed by solving it.
 */

import Phaser from 'phaser';
import { IPath } from './IPath';

export interface IBonusPuzzleShip {
  id: string;
  puzzle: {
    question: string;
    solution: number;
  };
  position: {
    x: number;
    y: number;
  };
  path: IPath;
  isActive: boolean; // true if on screen and can be solved
  isDestroyed: boolean;
  formationId: string;
  spawnTime: number; // timestamp when ship spawned
  destroyTime?: number; // timestamp when destroyed
  // Display elements
  shipSprite?: Phaser.GameObjects.Sprite;
  puzzleText?: Phaser.GameObjects.Text;
}
