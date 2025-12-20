import Phaser from 'phaser';
import { IUIManager } from '../interfaces/IUIManager';
import { IGameMechanics } from '../interfaces/IGameMechanics';
import { IInputHandler } from '../interfaces/IInputHandler';
import { SoundManager } from './SoundManager';
import { GT_X, GT_Y, MISSILE_SPEED, EXPLOSION_INSTANT_DURATION, EXPLOSION_INSTANT_PARTICLES, EXPLOSION_INSTANT_COLOR, EXPLOSION_VERY_FAST_DURATION, EXPLOSION_VERY_FAST_PARTICLES, EXPLOSION_VERY_FAST_COLOR, EXPLOSION_FAST_DURATION, EXPLOSION_FAST_PARTICLES, EXPLOSION_FAST_COLOR, EXPLOSION_MEDIUM_DURATION, EXPLOSION_MEDIUM_PARTICLES, EXPLOSION_MEDIUM_COLOR, EXPLOSION_SLOW_DURATION, EXPLOSION_SLOW_PARTICLES, EXPLOSION_SLOW_COLOR, OVERHEAT_DURATION, OVERHEAT_PARTICLES, OVERHEAT_COLOR, COLLISION_DURATION, COLLISION_PARTICLES, COLLISION_COLOR, LIVES_COUNT } from '../constants';
import { testMode } from '../utils/testMode';

const BOMB_SPEED = 0.25 * MISSILE_SPEED;

export class GameMechanics implements IGameMechanics {
   scene: Phaser.Scene;
    uiManager: IUIManager;
    soundManager: SoundManager;
    inputHandler: IInputHandler | undefined; // To avoid circular import
   missiles!: Phaser.Physics.Arcade.Group;
   bombs!: Phaser.Physics.Arcade.Group;
   lives: number;
   lastTimeTaken: number;
   hitThisFrame: boolean = false;
   onGameOver?: (deltas: number[], presented: any[], times: number[], correctness: boolean[]) => void;

   constructor(scene: Phaser.Scene, uiManager: IUIManager, soundManager: SoundManager, inputHandler?: IInputHandler, onGameOver?: (deltas: number[], presented: any[], times: number[], correctness: boolean[]) => void) {
     this.scene = scene;
     this.uiManager = uiManager;
     this.soundManager = soundManager;
     this.inputHandler = inputHandler;
     this.lives = LIVES_COUNT;
     this.lastTimeTaken = 0;
     this.onGameOver = onGameOver;
   }

  createMissiles() {
    this.missiles = this.scene.physics.add.group({
      defaultKey: 'bullet',
      maxSize: 10
    });
  }

  createBombs() {
    this.bombs = this.scene.physics.add.group({
      defaultKey: 'bullet6',
      maxSize: 10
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
      const angle = Phaser.Math.Angle.Between(gunshipX, gunshipY, puzzleShip.x, puzzleShip.y);
      missile.body.velocity.x = Math.cos(angle) * MISSILE_SPEED;
      missile.body.velocity.y = Math.sin(angle) * MISSILE_SPEED;
    }
  }

  fireGunshipMissile() {
    const missile = this.missiles.get(this.uiManager.gunship.x, this.uiManager.gunship.y);
    if (missile) {
      missile.setActive(true);
      missile.setVisible(true);
      missile.body.velocity.x = 0;
      missile.body.velocity.y = -MISSILE_SPEED; // straight up
      (missile as any).isGunshipMissile = true;
    }
  }

  setTrajectory(bomb: any, direction: {x: number, y: number}) {
    bomb.body.velocity.x = direction.x * BOMB_SPEED;
    bomb.body.velocity.y = direction.y * BOMB_SPEED;
  }

  launchBomb(x: number, y: number) {
    const bomb = this.bombs.get(x, y);
    if (bomb) {
      bomb.setActive(true);
      bomb.setVisible(true);
      this.setTrajectory(bomb, {x: 0, y: 1});
      this.soundManager.laserSmallSound.play();
    }
  }

  destroyPuzzleShip(puzzleShip: Phaser.GameObjects.Container, timeTaken: number) {
    this.soundManager.tetheredSound.stop();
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
        onComplete: () => puzzleShip.destroy()
      });
    } else {
      this.createExplosion(puzzleShip.x, puzzleShip.y, timeTaken);
      puzzleShip.destroy();
    }
  }

  setupBombGunshipCollision() {
    this.scene.physics.add.overlap(this.bombs, this.uiManager.gunship, this.onBombHitGunship, null, this);
  }

  setupCollision(puzzleShip: Phaser.GameObjects.Container, delta: number) {
    const onMissileHit = (p, m) => this.onMissileHit(p, m, delta);
    this.scene.physics.add.overlap(this.missiles, puzzleShip, onMissileHit, null, this);
    this.scene.physics.add.overlap(puzzleShip, this.uiManager.gunship, this.onGunshipCollision, null, this);
  }

  onMissileHit(puzzleShip: any, missile: any, delta: number) {
    console.log('misile', missile);
    console.log('puzzleShip', puzzleShip);
    console.log('delta', delta);

    // Emit event for testing
    testMode.emit('missileHit', { puzzleShip, missile, delta, timeTaken: this.lastTimeTaken });

    missile.destroy();
    this.soundManager.explosionSound.play();
    this.destroyPuzzleShip(puzzleShip as Phaser.GameObjects.Container, this.lastTimeTaken);
    this.uiManager.showDeltaText(delta, this.uiManager.puzzleShip.x + 130, this.uiManager.puzzleShip.y);
  }

  onGunshipCollision(puzzleShip: any, gunship: any) {
    // Emit event for testing
    testMode.emit('gunshipCollision', { puzzleShip, gunship });

    this.uiManager.isSwooping = false;
    this.soundManager.explosionSound.play();
    this.destroyPuzzleShip(puzzleShip as Phaser.GameObjects.Container, -2);
    this.createExplosion(gunship.x, gunship.y, -2);
    gunship.setVisible(false);
    gunship.setActive(false);
    this.loseLife(this.uiManager);
    if (this.lives < 0) {
      this.onGameOver(this.inputHandler.puzzleManager.deltas, this.inputHandler.puzzleManager.puzzles.slice(0, this.inputHandler.puzzleManager.currentIndex), this.inputHandler.puzzleManager.times, this.inputHandler.puzzleManager.correctness);
    } else {
      // Respawn gunship after 1 second
      this.scene.time.delayedCall(1000, () => {
        if (this.uiManager.gunship) {
          this.uiManager.gunship.setVisible(true);
          this.uiManager.gunship.setActive(true);
          this.uiManager.gunship.x = GT_X;
          this.uiManager.gunship.y = GT_Y;
        }
      }, [], this);
    }
  }

  onBombHit(puzzleShip: any, bomb: any) {
    // Emit event for testing
    testMode.emit('bombHit', { puzzleShip, bomb });

    bomb.destroy();
    this.soundManager.explosionSound.play();
    this.destroyPuzzleShip(puzzleShip as Phaser.GameObjects.Container, 0);
  }

  onBombHitGunship(gunship: any, bomb: any) {
    console.log('onBombHitGunship called, bomb position:', bomb.x, bomb.y, 'hitThisFrame:', this.hitThisFrame);

    // Emit event for testing
    testMode.emit('bombHitGunship', { gunship, bomb, hitThisFrame: this.hitThisFrame });

    bomb.destroy();
    this.soundManager.explosionSound.play();
    this.createExplosion(gunship.x, gunship.y, -2);
    gunship.setVisible(false);
    gunship.setActive(false);
    if (!this.hitThisFrame) {
      this.loseLife(this.uiManager);
      this.hitThisFrame = true;
    }
    if (this.lives < 0) {
      this.onGameOver(this.inputHandler.puzzleManager.deltas, this.inputHandler.puzzleManager.puzzles.slice(0, this.inputHandler.puzzleManager.currentIndex), this.inputHandler.puzzleManager.times, this.inputHandler.puzzleManager.correctness);
    } else {
      // Respawn gunship after 1 second
      this.scene.time.delayedCall(1000, () => {
        if (this.uiManager.gunship) {
          this.uiManager.gunship.setVisible(true);
          this.uiManager.gunship.setActive(true);
          this.uiManager.gunship.x = GT_X;
          this.uiManager.gunship.y = GT_Y;
        }
      }, [], this);
    }
  }

  explodeGunship() {
    this.createExplosion(GT_X, GT_Y, -1);
    this.uiManager.gunship.setVisible(false);
  }

  createExplosion(x: number, y: number, timeTaken: number) {
    let duration: number, particles: number, color: number;
    if (timeTaken === -2) { // collision
      duration = COLLISION_DURATION;
      particles = COLLISION_PARTICLES;
      color = COLLISION_COLOR;
    } else if (timeTaken === -1) { // overheat
      duration = OVERHEAT_DURATION;
      particles = OVERHEAT_PARTICLES;
      color = OVERHEAT_COLOR;
    } else if (timeTaken <= 2) {
      duration = EXPLOSION_INSTANT_DURATION;
      particles = EXPLOSION_INSTANT_PARTICLES;
      color = EXPLOSION_INSTANT_COLOR;
    } else if (timeTaken <= 3) {
      duration = EXPLOSION_VERY_FAST_DURATION;
      particles = EXPLOSION_VERY_FAST_PARTICLES;
      color = EXPLOSION_VERY_FAST_COLOR;
    } else if (timeTaken <= 5) {
      duration = EXPLOSION_FAST_DURATION;
      particles = EXPLOSION_FAST_PARTICLES;
      color = EXPLOSION_FAST_COLOR;
    } else if (timeTaken <= 10) {
      duration = EXPLOSION_MEDIUM_DURATION;
      particles = EXPLOSION_MEDIUM_PARTICLES;
      color = EXPLOSION_MEDIUM_COLOR;
    } else {
      duration = EXPLOSION_SLOW_DURATION;
      particles = EXPLOSION_SLOW_PARTICLES;
      color = EXPLOSION_SLOW_COLOR;
    }

    const explosion = this.scene.add.sprite(x, y, 'explosion').play('explode');
    explosion.setScale(2);
    explosion.setTint(color);
    this.scene.time.delayedCall(duration, () => explosion.destroy());
  }

  loseLife(uiManager: IUIManager) {
    console.log('loseLife called, lives before:', this.lives);
    this.lives--;
    console.log('lives after decrement:', this.lives);
    if (this.lives >= 0) {
      uiManager.destroyLifeIcon(this.lives);
    }
    // Game over handling is done in InputHandler.nextPuzzle after animations complete
  }

  clearMissiles() {
    this.missiles.clear(true, true);
  }

  clearBombs() {
    this.bombs.clear(true, true);
  }

  update() {
    this.hitThisFrame = false;
    // Handle swooping puzzleShip
    if (this.uiManager.isSwooping && this.uiManager.puzzleShip && this.uiManager.puzzleShip.body) {
      const angle = Phaser.Math.Angle.Between(this.uiManager.puzzleShip.x, this.uiManager.puzzleShip.y, this.uiManager.gunship.x, this.uiManager.gunship.y);
      const speed = 200; // Adjust speed as needed
      (this.uiManager.puzzleShip.body as Phaser.Physics.Arcade.Body).setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    }

    // Check for gunship missile collision with puzzleShip forcefield
     if (!this.uiManager.isActivated && this.uiManager.puzzleShip && this.missiles) {
       this.missiles.getChildren().forEach((missile: any) => {
         if (missile.active && missile.isGunshipMissile && this.uiManager.isMissileCollidingWithForceField(missile.x, missile.y)) {
           missile.destroy();
           this.uiManager.activatePuzzleShip(this.soundManager);
           this.inputHandler.startTimerAfterActivation();
         }
       });
     }

     // Check for bombs going off-screen
     if (this.bombs) {
       this.bombs.getChildren().forEach((bomb: any) => {
         if (bomb.y > this.scene.cameras.main.height) {
           bomb.destroy();
         }
       });
     }
  }
}