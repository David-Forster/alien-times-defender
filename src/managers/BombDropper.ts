/**
 * BombDropper manages the periodic dropping of bombs during gameplay.
 * It controls the timing and frequency of bomb launches to create dynamic challenges.
 * Key methods: start() to begin dropping, stop() to halt, dropCycle() for internal cycling.
 * Integrates with UIManager to launch bombs and positions them relative to the puzzle ship.
 */

import Phaser from 'phaser';

export class BombDropper {
  scene: Phaser.Scene;
  uiManager: any; // UIManager, using 'any' to avoid circular import
  puzzleShip: Phaser.GameObjects.Container;
  isActive: boolean = false;
  dropCount: number = 0;
  dropTimer: Phaser.Time.TimerEvent | null = null;
  pauseTimer: Phaser.Time.TimerEvent | null = null;

  constructor(
    scene: Phaser.Scene,
    uiManager: any,
    puzzleShip: Phaser.GameObjects.Container,
  ) {
    this.scene = scene;
    this.uiManager = uiManager;
    this.puzzleShip = puzzleShip;
  }

  start() {
    this.isActive = true;
    this.dropCount = 0;
    this.dropCycle();
  }

  stop() {
    this.isActive = false;
    if (this.dropTimer) {
      this.dropTimer.remove();
      this.dropTimer = null;
    }
    if (this.pauseTimer) {
      this.pauseTimer.remove();
      this.pauseTimer = null;
    }
  }

  private dropCycle() {
    if (!this.isActive) return;

    const numBombs = Phaser.Math.Between(1, 3);
    for (let i = 0; i < numBombs; i++) {
      this.uiManager.launchBomb(this.puzzleShip.x, this.puzzleShip.y);
    }

    this.dropCount++;
    if (this.dropCount >= 5) {
      this.dropCount = 0;
      const pauseTime = Phaser.Math.Between(1000, 4000);
      this.pauseTimer = this.scene.time.delayedCall(
        pauseTime,
        this.dropCycle,
        [],
        this,
      );
    } else {
      this.dropTimer = this.scene.time.delayedCall(
        2000,
        this.dropCycle,
        [],
        this,
      );
    }
  }
}
