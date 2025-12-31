/**
 * PuzzleShipManager handles the creation, movement, and activation of the puzzle ship.
 * It manages the ship's oscillating movement, force field activation, and visual effects.
 * Key methods: presentPuzzle(), activatePuzzleShip(), handlePuzzleShipMovement(), drawForceField().
 * Coordinates with game mechanics for bomb dropping and collision detection.
 */

import Phaser from 'phaser';
import {
  SCREEN_CENTER_X,
  PS_START_Y,
  GT_X,
  GT_Y,
  TIMER_DELAY_MS,
} from '../constants/game';
import { SoundManager } from './SoundManager';
import { IGameMechanics } from '../interfaces/IGameMechanics';
import { BombDropper } from './BombDropper';
import { testMode } from '../utils/testMode';

export class PuzzleShipManager {
  scene: Phaser.Scene;
  puzzleShip!: Phaser.GameObjects.Container;
  forceField!: Phaser.GameObjects.Graphics;
  lightningBolt!: Phaser.GameObjects.Graphics;
  gunship!: Phaser.GameObjects.Sprite;
  puzzleText!: Phaser.GameObjects.Text;
  psTween!: Phaser.Tweens.Tween;
  isSwooping: boolean;
  initialDistance: number;
  movementStartTime: number;
  isTethered: boolean;
  isActivated: boolean;
  gameMechanics: IGameMechanics | null = null;
  bombDropper: BombDropper | null = null;
  currentDelay: number = TIMER_DELAY_MS;
  forceFieldRadius: number = 80;
  gunshipRadius: number = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.isSwooping = false;
    this.initialDistance = 0;
    this.movementStartTime = 0;
    this.isTethered = false;
    this.isActivated = false;
  }

  createAnimations() {
    this.scene.anims.create({
      key: 'explode',
      frames: this.scene.anims.generateFrameNumbers('explosion', {
        start: 0,
        end: 23,
      }),
      frameRate: 20,
      repeat: 0,
    });

    this.scene.anims.create({
      key: 'thrust',
      frames: this.scene.anims.generateFrameNumbers('ship', { frames: [2, 7] }),
      frameRate: 20,
      repeat: -1,
    });
  }

  createGunship() {
    this.gunship = this.scene.add.sprite(GT_X, GT_Y, 'ship');
    this.gunship.setScale(2);
    this.scene.physics.world.enable(this.gunship);
    (this.gunship.body as Phaser.Physics.Arcade.Body).setImmovable(true);
    (this.gunship.body as Phaser.Physics.Arcade.Body).setSize(
      this.gunship.displayWidth,
      this.gunship.displayHeight,
    );
    this.gunshipRadius = this.gunship.displayWidth / 2;
    this.gunship.play('thrust');
  }

  presentPuzzle(
    puzzle: string,
    gameMechanics: IGameMechanics,
    initialX: number = 400,
    initialY: number = 100,
    initialScale: number = 0.5,
    initialFontSize: string = '48px',
  ) {
    this.gunship.setVisible(true);
    this.puzzleShip = this.scene.add.container(initialX, initialY);
    const psSprite = this.scene.add.sprite(0, 0, 'enemy', 0);
    psSprite.setScale(initialScale);
    this.puzzleShip.add(psSprite);
    this.puzzleShip.setDepth(10);
    this.scene.physics.world.enable(this.puzzleShip);
    (this.puzzleShip.body as Phaser.Physics.Arcade.Body).setSize(
      this.forceFieldRadius * 2,
      this.forceFieldRadius * 2,
    );

    // Store puzzle for later activation
    this.puzzleText = this.scene.add
      .text(0, -60, puzzle, {
        fontSize: initialFontSize,
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    this.puzzleText.setVisible(false); // Hide until activated

    // Entry tweens
    this.scene.tweens.add({
      targets: this.puzzleShip,
      x: SCREEN_CENTER_X - 100,
      y: PS_START_Y,
      duration: 1000,
      ease: 'Power2',
    });
    this.scene.tweens.add({
      targets: psSprite,
      scale: 0.5,
      duration: 1000,
      onComplete: () => {
        this.initialDistance = Phaser.Math.Distance.Between(
          this.puzzleShip.x,
          this.puzzleShip.y,
          GT_X,
          GT_Y,
        );
        this.movementStartTime = Date.now();
        this.isTethered = false;
        if (!this.isActivated) {
          this.isActivated = false;
        }
        this.scene.events.on('update', this.handlePuzzleShipMovement, this);
        // Start bomb dropping (skip in test mode to avoid interference)
        this.gameMechanics = gameMechanics;
        this.bombDropper = new BombDropper(this.scene, this, this.puzzleShip);
        if (!testMode.isTestMode()) {
          this.bombDropper.start();
        }
      },
    });
  }

  updatePuzzleShipPosition(timerEvent: Phaser.Time.TimerEvent) {
    if (timerEvent.getRemaining() < this.currentDelay * 0.5) {
      const progress = 1 - timerEvent.getRemaining() / this.currentDelay;
      const targetY = PS_START_Y + (GT_Y - PS_START_Y) * (progress - 0.5) * 2;
      if (targetY > PS_START_Y) {
        this.puzzleShip.y = Math.max(PS_START_Y, targetY);
      }
    }
  }

  updatePuzzleShipMovement(tethered: boolean = true) {
    if (!this.puzzleShip) return;

    const elapsed = (Date.now() - this.movementStartTime) / 1000;

    // Calculate oscillating base position
    const time = elapsed; // time in seconds from start
    const baseX =
      SCREEN_CENTER_X + Math.sin(time * Math.PI - Math.PI / 2) * 100; // 2s period, start at left
    const baseY = PS_START_Y + Math.sin(time * ((2 * Math.PI) / 3)) * 25; // 3s period, start at center

    if (!tethered) {
      // Untethered: oscillate without distance constraint
      this.puzzleShip.x = baseX;
      this.puzzleShip.y = baseY;
    } else {
      // Tethered: apply maxAllowedDistance constraint
      const timeProgress = Math.min(elapsed / (this.currentDelay / 1000), 1);
      const minDistance = this.forceFieldRadius + this.gunshipRadius;
      const maxAllowedDistance = Math.max(
        this.initialDistance * (1 - timeProgress),
        minDistance,
      );
      const proposedDistance = Phaser.Math.Distance.Between(
        baseX,
        baseY,
        this.gunship.x,
        this.gunship.y,
      );

      if (proposedDistance <= maxAllowedDistance) {
        this.puzzleShip.x = baseX;
        this.puzzleShip.y = baseY;
      } else {
        // Constrain to allowed distance from current gunship position
        const angle = Phaser.Math.Angle.Between(
          this.gunship.x,
          this.gunship.y,
          baseX,
          baseY,
        );
        this.puzzleShip.x =
          this.gunship.x + Math.cos(angle) * maxAllowedDistance;
        this.puzzleShip.y =
          this.gunship.y + Math.sin(angle) * maxAllowedDistance;
      }
    }
  }

  handlePuzzleShipMovement() {
    this.updatePuzzleShipMovement(this.isTethered);
  }

  activatePuzzleShip(soundManager: SoundManager, delay?: number) {
    if (delay !== undefined) {
      this.currentDelay = delay;
    }
    // Create and activate forceField
    this.forceField = this.scene.add.graphics();
    this.forceField.setDepth(5);
    this.puzzleShip.add(this.forceField);
    this.drawForceField(0x00ff00); // initial green
    // Add shimmer effect
    this.scene.tweens.add({
      targets: this.forceField,
      alpha: 0.6,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Create lightningBolt
    this.lightningBolt = this.scene.add.graphics();
    this.lightningBolt.setDepth(5);

    // Activate puzzleText
    this.puzzleShip.add(this.puzzleText);
    this.puzzleText.setVisible(true);

    // Switch to tethered movement
    this.isTethered = true;
    this.isActivated = true;

    // Stop bomb dropping
    if (this.bombDropper) {
      this.bombDropper.stop();
      this.bombDropper = null;
    }

    // Play tethered sound
    soundManager.tetheredSound.play();
  }

  isMissileCollidingWithForceField(
    missileX: number,
    missileY: number,
  ): boolean {
    if (!this.puzzleShip) return false;
    const distance = Phaser.Math.Distance.Between(
      missileX,
      missileY,
      this.puzzleShip.x,
      this.puzzleShip.y,
    );
    return distance <= 80; // forcefield radius
  }

  stopPuzzleShipTween() {
    if (this.psTween) {
      this.psTween.stop();
    }
    this.scene.events.off('update', this.handlePuzzleShipMovement, this);
  }

  swoopPuzzleShip(onComplete: () => void) {
    this.isSwooping = true;
    // Set velocity towards gunship, but actual movement in PlayScene.update
    // Fallback destruction after some time if no collision
    this.scene.time.delayedCall(5000, () => {
      if (this.isSwooping) {
        this.isSwooping = false;
        onComplete();
      }
    });
  }

  drawForceField(color: number) {
    if (!this.forceField) return;
    this.forceField.clear();
    this.forceField.lineStyle(3, color, 0.8);
    this.forceField.strokeCircle(0, -15, 80);
  }

  drawLightningBolt() {
    if (!this.lightningBolt || !this.gunship || !this.puzzleShip) return;
    this.lightningBolt.clear();

    const startX = this.gunship.x;
    const startY = this.gunship.y - 30;
    const endX = this.puzzleShip.x;
    const endY = this.puzzleShip.y + 65;

    const dx = endX - startX;
    const dy = endY - startY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) return; // Avoid division by zero

    const numIntermediates = Phaser.Math.Between(8, 12);
    const points = [{ x: startX, y: startY }];

    for (let i = 1; i <= numIntermediates; i++) {
      const t = i / (numIntermediates + 1);
      const baseX = startX + dx * t;
      const baseY = startY + dy * t;

      // Perpendicular vector normalized
      const perpX = -dy / distance;
      const perpY = dx / distance;

      const offset = Phaser.Math.Between(-10, 10);
      const offsetX = perpX * offset;
      const offsetY = perpY * offset;

      points.push({ x: baseX + offsetX, y: baseY + offsetY });
    }

    points.push({ x: endX, y: endY });

    // Draw the jagged line
    this.lightningBolt.lineStyle(2, 0xffffff, 1);
    this.lightningBolt.beginPath();
    this.lightningBolt.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      this.lightningBolt.lineTo(points[i].x, points[i].y);
    }
    this.lightningBolt.strokePath();
  }

  collapseForceField() {
    if (!this.forceField) return;
    this.scene.tweens.add({
      targets: this.forceField,
      scaleX: 0,
      scaleY: 0,
      alpha: 0,
      duration: 500,
      ease: 'Power2',
      onComplete: () => {
        this.forceField.setVisible(false);
      },
    });

    if (this.lightningBolt) {
      this.lightningBolt.destroy();
      this.lightningBolt = null;
    }

    this.isActivated = false;
  }

  clearPuzzleShip(soundManager: SoundManager) {
    if (this.puzzleText) {
      this.puzzleText.destroy();
    }
    if (this.puzzleShip) {
      this.puzzleShip.destroy();
    }
    if (this.forceField) {
      this.forceField.destroy();
    }
    if (this.lightningBolt) {
      this.lightningBolt.destroy();
    }
    this.isSwooping = false;
    this.scene.events.off('update', this.handlePuzzleShipMovement, this);

    // Stop bomb dropping
    if (this.bombDropper) {
      this.bombDropper.stop();
      this.bombDropper = null;
    }

    // Stop tethered sound
    soundManager.tetheredSound.stop();
  }

  launchBomb(x: number, y: number) {
    this.gameMechanics!.launchBomb(x, y);
  }
}
