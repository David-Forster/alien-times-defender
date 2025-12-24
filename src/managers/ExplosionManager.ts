/**
 * ExplosionManager handles the creation and display of explosion effects in the game.
 * It generates animated explosion sprites with varying durations and colors based on event types.
 * Key methods: createExplosion() to spawn an explosion at specified coordinates.
 * Uses game constants for timing and coloring to ensure consistent visual feedback.
 */

import Phaser from 'phaser';
import { IExplosionConfig } from '../interfaces/IExplosionConfig';
import {
  COLLISION_DURATION,
  COLLISION_COLOR,
  OVERHEAT_DURATION,
  OVERHEAT_COLOR,
  EXPLOSION_INSTANT_DURATION,
  EXPLOSION_INSTANT_COLOR,
  EXPLOSION_VERY_FAST_DURATION,
  EXPLOSION_VERY_FAST_COLOR,
  EXPLOSION_FAST_DURATION,
  EXPLOSION_FAST_COLOR,
  EXPLOSION_MEDIUM_DURATION,
  EXPLOSION_MEDIUM_COLOR,
  EXPLOSION_SLOW_DURATION,
  EXPLOSION_SLOW_COLOR,
} from '../constants/game';

export class ExplosionManager {
  scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  createExplosion(config: IExplosionConfig) {
    let duration: number, color: number;

    switch (config.type) {
      case 'collision':
        duration = COLLISION_DURATION;
        color = COLLISION_COLOR;
        break;
      case 'overheat':
        duration = OVERHEAT_DURATION;
        color = OVERHEAT_COLOR;
        break;
      case 'instant':
        duration = EXPLOSION_INSTANT_DURATION;
        color = EXPLOSION_INSTANT_COLOR;
        break;
      case 'veryFast':
        duration = EXPLOSION_VERY_FAST_DURATION;
        color = EXPLOSION_VERY_FAST_COLOR;
        break;
      case 'fast':
        duration = EXPLOSION_FAST_DURATION;
        color = EXPLOSION_FAST_COLOR;
        break;
      case 'medium':
        duration = EXPLOSION_MEDIUM_DURATION;
        color = EXPLOSION_MEDIUM_COLOR;
        break;
      case 'slow':
        duration = EXPLOSION_SLOW_DURATION;
        color = EXPLOSION_SLOW_COLOR;
        break;
      default:
        // Fallback to medium
        duration = EXPLOSION_MEDIUM_DURATION;
        color = EXPLOSION_MEDIUM_COLOR;
    }

    const explosion = this.scene.add
      .sprite(config.x, config.y, 'explosion')
      .play('explode');
    explosion.setScale(2);
    explosion.setTint(color);
    this.scene.time.delayedCall(duration, () => explosion.destroy());
  }
}
