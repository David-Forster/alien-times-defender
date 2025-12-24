/**
 * PhysicsManager handles physics interactions and game object behaviors.
 * It manages missiles, bombs, collisions, and explosion effects.
 * Key methods: createMissiles(), fireMissile(), setupCollision(), onMissileHit(), update().
 * Integrates with Phaser physics system for game mechanics.
 */

import Phaser from 'phaser';
import { IUIManager } from '../interfaces/IUIManager';
import { IPhysicsManager } from '../interfaces/IPhysicsManager';
import { SoundManager } from './SoundManager';
import { ExplosionManager } from './ExplosionManager';
import { GT_X, GT_Y, MISSILE_SPEED } from '../constants/game';
import { testMode } from '../utils/testMode';

const BOMB_SPEED = 0.25 * MISSILE_SPEED;

export class PhysicsManager implements IPhysicsManager {
  scene: Phaser.Scene;
  uiManager: IUIManager;
  soundManager: SoundManager;
  explosionManager: ExplosionManager;
  missiles!: Phaser.Physics.Arcade.Group;
  bombs!: Phaser.Physics.Arcade.Group;
  lastTimeTaken: number;

  constructor(
    scene: Phaser.Scene,
    uiManager: IUIManager,
    soundManager: SoundManager,
    explosionManager: ExplosionManager,
  ) {
    this.scene = scene;
    this.uiManager = uiManager;
    this.soundManager = soundManager;
    this.explosionManager = explosionManager;
    this.lastTimeTaken = 0;
  }

  createMissiles() {
    this.missiles = this.scene.physics.add.group({
      defaultKey: 'bullet',
      maxSize: 10,
    });
  }

  createBombs() {
    this.bombs = this.scene.physics.add.group({
      defaultKey: 'bullet6',
      maxSize: 10,
    });
  }

  fireMissile(puzzleShip: Phaser.GameObjects.Container, timeTaken: number) {
    this.lastTimeTaken = timeTaken;
    const gunshipX = this.uiManager.gunship.x;
    const gunshipY = this.uiManager.gunship.y;
    const missile = this.missiles.get(gunshipX, gunshipY);
    if (missile) {
      missile.setActive(true);
      missile.setVisible(true);
      const angle = Phaser.Math.Angle.Between(
        gunshipX,
        gunshipY,
        puzzleShip.x,
        puzzleShip.y,
      );
      missile.body.velocity.x = Math.cos(angle) * MISSILE_SPEED;
      missile.body.velocity.y = Math.sin(angle) * MISSILE_SPEED;
    }
  }

  fireGunshipMissile() {
    // Check if any gunship missile is currently in-flight
    if (
      this.missiles
        .getChildren()
        .some((m: any) => m.active && m.isGunshipMissile)
    ) {
      return;
    }

    const missile = this.missiles.get(
      this.uiManager.gunship.x,
      this.uiManager.gunship.y,
    );
    if (missile) {
      missile.setActive(true);
      missile.setVisible(true);
      missile.body.velocity.x = 0;
      missile.body.velocity.y = -MISSILE_SPEED; // straight up
      (missile as any).isGunshipMissile = true;
    }
  }

  setTrajectory(bomb: any, direction: { x: number; y: number }) {
    bomb.body.velocity.x = direction.x * BOMB_SPEED;
    bomb.body.velocity.y = direction.y * BOMB_SPEED;
  }

  launchBomb(x: number, y: number) {
    const bomb = this.bombs.get(x, y);
    if (bomb) {
      bomb.setActive(true);
      bomb.setVisible(true);
      this.setTrajectory(bomb, { x: 0, y: 1 });
      this.soundManager.laserSmallSound.play();
    }
  }

  destroyPuzzleShip(
    puzzleShip: Phaser.GameObjects.Container,
    timeTaken: number,
  ) {
    this.soundManager.tetheredSound.stop();
    this.uiManager.collapseForceField();
    if (timeTaken > 10) {
      // Hits wing/edge; PS spins off-screen out of control
      this.scene.physics.world.disable(puzzleShip);
      this.scene.tweens.add({
        targets: puzzleShip,
        rotation: Phaser.Math.DegToRad(360 * 5), // spin 5 full rotations
        x: -100, // move off-screen left
        y: -100, // move off-screen top
        alpha: 0, // fade out
        duration: 2000,
        ease: 'Linear',
        onComplete: () => puzzleShip.destroy(),
      });
    } else {
      this.explosionManager.createExplosion({
        x: puzzleShip.x - 60,
        y: puzzleShip.y - 70,
        type: this.getExplosionType(timeTaken),
      });
      puzzleShip.destroy();
    }
  }

  setupBombGunshipCollision(
    onBombHitGunship: (gunship: any, bomb: any) => void,
  ) {
    this.scene.physics.add.overlap(
      this.bombs,
      this.uiManager.gunship,
      onBombHitGunship,
      null,
      this,
    );
  }

  setupCollision(
    puzzleShip: Phaser.GameObjects.Container,
    delta: number,
    onMissileHit: (missile: any, puzzleShip: any) => void,
    onGunshipCollision: (puzzleShip: any, gunship: any) => void,
  ) {
    this.scene.physics.add.overlap(
      this.missiles,
      puzzleShip,
      onMissileHit,
      null,
      this,
    );
    this.scene.physics.add.overlap(
      puzzleShip,
      this.uiManager.gunship,
      onGunshipCollision,
      null,
      this,
    );
  }

  onMissileHit(
    puzzleShip: any,
    missile: any,
    delta: number,
    onHit?: () => void,
  ) {
    if (testMode.isTestMode()) {
      // Emit event for testing
      testMode.emit('missileHit', {
        puzzleShip,
        missile,
        delta,
        timeTaken: this.lastTimeTaken,
      });
    }

    missile.destroy();
    this.soundManager.explosionSound.play();
    this.destroyPuzzleShip(
      puzzleShip as Phaser.GameObjects.Container,
      this.lastTimeTaken,
    );
    this.uiManager.showDeltaText(
      delta,
      this.uiManager.puzzleShip.x + 130,
      this.uiManager.puzzleShip.y,
    );
    if (onHit) onHit();
  }

  onGunshipCollision(puzzleShip: any, gunship: any) {
    if (testMode.isTestMode()) {
      // Emit event for testing
      testMode.emit('gunshipCollision', { puzzleShip, gunship });
    }

    this.uiManager.isSwooping = false;
    this.soundManager.explosionSound.play();
    this.destroyPuzzleShip(puzzleShip as Phaser.GameObjects.Container, -2);
    this.explosionManager.createExplosion({
      x: gunship.x,
      y: gunship.y,
      type: 'collision',
    });
    gunship.setVisible(false);
    gunship.setActive(false);
    // Note: loseLife is handled by GameMechanics orchestrator
  }

  onBombHit(puzzleShip: any, bomb: any) {
    if (testMode.isTestMode()) {
      // Emit event for testing
      testMode.emit('bombHit', { puzzleShip, bomb });
    }

    bomb.destroy();
    this.soundManager.explosionSound.play();
    this.destroyPuzzleShip(puzzleShip as Phaser.GameObjects.Container, 0);
  }

  onBombHitGunship(gunship: any, bomb: any) {
    if (testMode.isTestMode()) {
      // Emit event for testing
      testMode.emit('bombHitGunship', { gunship, bomb });
    }

    bomb.destroy();
    this.soundManager.explosionSound.play();
    this.explosionManager.createExplosion({
      x: gunship.x,
      y: gunship.y,
      type: 'collision',
    });
    gunship.setVisible(false);
    gunship.setActive(false);
    // Note: loseLife and respawn logic handled by GameMechanics orchestrator
  }

  explodeGunship() {
    this.explosionManager.createExplosion({
      x: GT_X,
      y: GT_Y,
      type: 'overheat',
    });
    this.uiManager.gunship.setVisible(false);
    this.uiManager.gunship.setActive(false);
  }

  createExplosion(x: number, y: number, timeTaken: number) {
    this.explosionManager.createExplosion({
      x,
      y,
      type: this.getExplosionType(timeTaken),
    });
  }

  private getExplosionType(
    timeTaken: number,
  ):
    | 'collision'
    | 'overheat'
    | 'instant'
    | 'veryFast'
    | 'fast'
    | 'medium'
    | 'slow' {
    if (timeTaken === -2) return 'collision';
    if (timeTaken === -1) return 'overheat';
    if (timeTaken <= 2) return 'instant';
    if (timeTaken <= 3) return 'veryFast';
    if (timeTaken <= 5) return 'fast';
    if (timeTaken <= 10) return 'medium';
    return 'slow';
  }

  clearMissiles() {
    this.missiles.clear(true, true);
  }

  clearBombs() {
    this.bombs.clear(true, true);
  }

  update() {
    // Check for bombs going off-screen
    if (this.bombs) {
      this.bombs.getChildren().forEach((bomb: any) => {
        if (bomb.y > this.scene.cameras.main.height) {
          bomb.destroy();
        }
      });
    }

    // Deactivate gunship missiles that have gone off screen
    if (this.missiles) {
      this.missiles.getChildren().forEach((missile: any) => {
        if (missile.active && missile.isGunshipMissile && missile.y < -50) {
          missile.setActive(false);
          missile.setVisible(false);
        }
      });
    }
  }
}
