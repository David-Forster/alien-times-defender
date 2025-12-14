import Phaser from 'phaser';
import { PUZZLE_FONT_SIZE, INPUT_FONT_SIZE, FEEDBACK_FONT_SIZE, SCREEN_CENTER_X, PUZZLE_Y, INPUT_Y, TIMER_BAR_Y, FEEDBACK_Y, TIMER_BAR_WIDTH, TIMER_BAR_HEIGHT, TIMER_BAR_COLOR, GT_X, GT_Y, PS_START_Y, PS_MOVE_SPEED, SWOOP_SPEED, LIVES_COUNT, LIFE_ICON_SIZE, LIFE_ICON_SPACING, PROGRESS_X, PROGRESS_Y, TIMER_DELAY_MS, GAME_LENGTH } from '../constants';
import { SoundManager } from './SoundManager';
import { GameMechanics } from './GameMechanics';

class BombDropper {
  scene: Phaser.Scene;
  gameMechanics: GameMechanics;
  puzzleShip: Phaser.GameObjects.Container;
  isActive: boolean = false;
  dropCount: number = 0;
  dropTimer: Phaser.Time.TimerEvent | null = null;
  pauseTimer: Phaser.Time.TimerEvent | null = null;

  constructor(scene: Phaser.Scene, gameMechanics: GameMechanics, puzzleShip: Phaser.GameObjects.Container) {
    this.scene = scene;
    this.gameMechanics = gameMechanics;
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
    console.log('BombDropper: launching', numBombs, 'bombs from position', this.puzzleShip.x, this.puzzleShip.y);
    for (let i = 0; i < numBombs; i++) {
      this.gameMechanics.launchBomb(this.puzzleShip.x, this.puzzleShip.y);
    }

    this.dropCount++;
    if (this.dropCount >= 5) {
      this.dropCount = 0;
      const pauseTime = Phaser.Math.Between(1000, 4000);
      this.pauseTimer = this.scene.time.delayedCall(pauseTime, this.dropCycle, [], this);
    } else {
      this.dropTimer = this.scene.time.delayedCall(2000, this.dropCycle, [], this);
    }
  }
}

export class UIManager {
   scene: Phaser.Scene;
   puzzleText!: Phaser.GameObjects.Text;
   inputContainer!: Phaser.GameObjects.Container;
   inputPanelSprite!: Phaser.GameObjects.Sprite;
   inputText!: Phaser.GameObjects.Text;
   feedbackText!: Phaser.GameObjects.Text;
   feedbackContainer!: Phaser.GameObjects.Container;
   feedbackAdded: boolean;
   timerBar!: Phaser.GameObjects.Rectangle;
   timerEvent!: Phaser.Time.TimerEvent;
   puzzleShip!: Phaser.GameObjects.Container;
   forceField!: Phaser.GameObjects.Graphics;
   lightningBolt!: Phaser.GameObjects.Graphics;
   gunship!: Phaser.GameObjects.Sprite;
   progressText!: Phaser.GameObjects.Text;
   lifeIcons!: Phaser.GameObjects.Sprite[];
   reserveShips!: Phaser.GameObjects.Sprite[];
   psTween!: Phaser.Tweens.Tween;
   isSwooping: boolean;
   initialDistance: number;
   movementStartTime: number;
   isTethered: boolean;
   isActivated: boolean;
   bombDropper: BombDropper | null = null;
 
   constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.lifeIcons = [];
    this.reserveShips = [];
    this.isSwooping = false;
    this.initialDistance = 0;
    this.movementStartTime = 0;
    this.isTethered = false;
    this.isActivated = false;
  }

  createAnimations() {
    this.scene.anims.create({
      key: 'explode',
      frames: this.scene.anims.generateFrameNumbers('explosion', { start: 0, end: 23 }),
      frameRate: 20,
      repeat: 0
    });

    this.scene.anims.create({
      key: 'thrust',
      frames: this.scene.anims.generateFrameNumbers('ship', { frames: [2, 7] }),
      frameRate: 20,
      repeat: -1
    });
  }

  createGunship() {
    this.gunship = this.scene.add.sprite(GT_X, GT_Y, 'ship');
    this.gunship.setScale(2);
    this.scene.physics.world.enable(this.gunship);
    (this.gunship.body as Phaser.Physics.Arcade.Body).setImmovable(true);
    (this.gunship.body as Phaser.Physics.Arcade.Body).setSize(this.gunship.displayWidth, this.gunship.displayHeight);
    this.gunship.play('thrust');
  }

  createProgress() {
    this.progressText = this.scene.add.text(PROGRESS_X, PROGRESS_Y, `1 / ${GAME_LENGTH}`, { fontSize: '24px', color: '#ffffff', fontFamily: 'Orbitron' }).setOrigin(1, 0);
  }

  createLives() {
    for (let i = 0; i < LIVES_COUNT; i++) {
      const icon = this.scene.add.sprite(50 + i * LIFE_ICON_SPACING, 550, 'ship');
      icon.setScale(1);
      this.lifeIcons.push(icon);
    }
  }

  createReserveShips() {
    for (let i = 0; i <= GAME_LENGTH - 1; i++) {
      const x = Phaser.Math.Between(100, 700);
      const y = Phaser.Math.Between(50, 100);
      const ship = this.scene.add.sprite(x, y, 'enemy', 0);
      ship.setScale(0.2);
      ship.setAlpha(0.5);
      this.scene.tweens.add({
        targets: ship,
        x: x + 20,
        duration: 2000,
        yoyo: true,
        repeat: -1
      });
      this.reserveShips.push(ship);
    }
  }

  presentPuzzle(puzzle: string, gameMechanics: GameMechanics, initialX: number = 400, initialY: number = 100, initialScale: number = 0.5, initialFontSize: string = '48px') {
    this.gunship.setVisible(true);
    this.puzzleShip = this.scene.add.container(initialX, initialY);
    const psSprite = this.scene.add.sprite(0, 0, 'enemy', 0);
    psSprite.setScale(initialScale);
    this.puzzleShip.add(psSprite);
    this.puzzleShip.setDepth(10);
    this.scene.physics.world.enable(this.puzzleShip);

    // Store puzzle for later activation
    this.puzzleText = this.scene.add.text(0, -60, puzzle, { fontSize: initialFontSize, color: '#ffffff', fontFamily: 'Orbitron' }).setOrigin(0.5);
    this.puzzleText.setVisible(false); // Hide until activated

    // Entry tweens
    this.scene.tweens.add({
      targets: this.puzzleShip,
      x: SCREEN_CENTER_X - 100,
      y: PS_START_Y,
      duration: 1000,
      ease: 'Power2'
    });
    this.scene.tweens.add({
      targets: psSprite,
      scale: 0.5,
      duration: 1000,
      onComplete: () => {
        this.initialDistance = Phaser.Math.Distance.Between(this.puzzleShip.x, this.puzzleShip.y, GT_X, GT_Y);
        this.movementStartTime = Date.now();
        this.isTethered = false;
        this.isActivated = false;
        this.scene.events.on('update', this.handlePuzzleShipMovement, this);
         // Start bomb dropping
         this.bombDropper = new BombDropper(this.scene, gameMechanics, this.puzzleShip);
         this.bombDropper.start();
      }
    });
  }

  setInputText(text: string) {
    if (!this.isActivated) return;
    this.inputText.setText(text);
    if (text.length > 0) {
      this.inputPanelSprite.setVisible(true);
      this.updateInputPanelSize();
    } else {
      this.inputPanelSprite.setVisible(false);
    }
  }

  updateInputPanelSize() {
    const textWidth = this.inputText.width;
    const baseWidth = 192; // SVG width
    const scaleX = Math.max(1, textWidth / baseWidth * 1.2); // Add some padding
    this.inputPanelSprite.setScale(scaleX, 2); // Keep height scaled to exceed font size
  }

  startTimer(callback: () => void) {
    this.timerEvent = this.scene.time.addEvent({ delay: TIMER_DELAY_MS, callback, callbackScope: this.scene });
  }

  stopTimer() {
    if (this.timerEvent) {
      this.timerEvent.remove();
      this.scene.tweens.killTweensOf(this.timerBar);
      this.timerEvent = null;
    }
  }

  updatePuzzleShipPosition(timerEvent: Phaser.Time.TimerEvent) {
    if (timerEvent.getRemaining() < TIMER_DELAY_MS * 0.5) {
      const progress = 1 - timerEvent.getRemaining() / TIMER_DELAY_MS;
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
    const baseX = SCREEN_CENTER_X + Math.sin(time * Math.PI - Math.PI / 2) * 100; // 2s period, start at left
    const baseY = PS_START_Y + Math.sin(time * (2 * Math.PI / 3)) * 25; // 3s period, start at center

    if (!tethered) {
      // Untethered: oscillate without distance constraint
      this.puzzleShip.x = baseX;
      this.puzzleShip.y = baseY;
    } else {
      // Tethered: apply maxAllowedDistance constraint
      const timeProgress = Math.min(elapsed / (TIMER_DELAY_MS / 1000), 1);
      const maxAllowedDistance = this.initialDistance * (1 - timeProgress);
      const proposedDistance = Phaser.Math.Distance.Between(baseX, baseY, this.gunship.x, this.gunship.y);

      if (proposedDistance <= maxAllowedDistance) {
        this.puzzleShip.x = baseX;
        this.puzzleShip.y = baseY;
      } else {
        // Constrain to allowed distance from current gunship position
        const angle = Phaser.Math.Angle.Between(this.gunship.x, this.gunship.y, baseX, baseY);
        this.puzzleShip.x = this.gunship.x + Math.cos(angle) * maxAllowedDistance;
        this.puzzleShip.y = this.gunship.y + Math.sin(angle) * maxAllowedDistance;
      }
    }
  }

  handlePuzzleShipMovement() {
    this.updatePuzzleShipMovement(this.isTethered);
  }

  activatePuzzleShip(soundManager: SoundManager) {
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
      ease: 'Sine.easeInOut'
    });

    // Create lightningBolt
    this.lightningBolt = this.scene.add.graphics();
    this.lightningBolt.setDepth(5);

    // Activate puzzleText
    this.puzzleShip.add(this.puzzleText);
    this.puzzleText.setVisible(true);

    // Create input UI
    this.inputContainer = this.scene.add.container(GT_X + 200, GT_Y - 120);
    this.inputPanelSprite = this.scene.add.sprite(0, 0, 'button_panel');
    this.inputPanelSprite.setScale(1, 2); // Make it taller to exceed font size
    this.inputPanelSprite.setAlpha(0.7); // Make translucent
    this.inputPanelSprite.setVisible(false); // Hide initially since no text
    this.inputContainer.add(this.inputPanelSprite);
    this.inputText = this.scene.add.text(0, 0, '', { fontSize: INPUT_FONT_SIZE, color: '#ffffff', fontFamily: 'Orbitron', stroke: '#000000', strokeThickness: 4 }).setOrigin(0.5);
    this.inputContainer.add(this.inputText);

    // Create and start timerBar countdown
    this.timerBar = this.scene.add.rectangle(SCREEN_CENTER_X, TIMER_BAR_Y, TIMER_BAR_WIDTH, TIMER_BAR_HEIGHT, TIMER_BAR_COLOR).setOrigin(0.5);
    this.timerBar.setDepth(1);
    this.scene.tweens.add({
      targets: this.timerBar,
      scaleX: 0,
      duration: TIMER_DELAY_MS,
      ease: 'Linear',
    });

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

  isMissileCollidingWithForceField(missileX: number, missileY: number): boolean {
    if (!this.puzzleShip) return false;
    const distance = Phaser.Math.Distance.Between(missileX, missileY, this.puzzleShip.x, this.puzzleShip.y);
    return distance <= 80; // forcefield radius
  }

  showFeedback(text: string, color: string, y: number = FEEDBACK_Y) {
    // Hide input panel and text
    this.inputContainer.setVisible(false);

    this.feedbackContainer = this.scene.add.container(SCREEN_CENTER_X + 150, y + 170);
    // Split text: assume format "Overheated!! Correct sequence was: X"
    const parts = text.split(' Correct sequence was: ');
    const topText = parts[0] + ' Correct sequence was:';
    const bottomText = parts[1];
    const topTextObj = this.scene.add.text(0, -30, topText, { fontSize: '16px', color: '#ff0000', fontFamily: 'Orbitron' }).setOrigin(0.5);
    const bottomTextObj = this.scene.add.text(0, 20, bottomText, { fontSize: '64px', color: '#ff6666', fontFamily: 'Orbitron' }).setOrigin(0.5);
    this.feedbackContainer.add(topTextObj);
    this.feedbackContainer.add(bottomTextObj);
    this.feedbackContainer.setDepth(15);
    this.feedbackAdded = true;

    // Blink the feedback a couple of times quickly
    this.scene.tweens.add({
      targets: this.feedbackContainer,
      alpha: 0,
      duration: 100,
      yoyo: true,
      repeat: 3,
      ease: 'Linear'
    });
  }

  showDeltaText(delta: number, x: number, y: number) {
    const isCorrect = delta < 0;
    const displayText = isCorrect ? `+${Math.abs(delta)}` : `-${delta}`;
    const color = isCorrect ? '#00ff00' : '#ff0000';
    const targetY = isCorrect ? y - 50 : y + 50;
    const deltaText = this.scene.add.text(x, y, displayText, { fontSize: '64px', color, fontFamily: 'Orbitron' }).setOrigin(0.5);
    this.scene.tweens.add({
      targets: deltaText,
      x: x + 40,
      y: targetY,
      alpha: 0,
      duration: 1000,
      onComplete: () => deltaText.destroy()
    });
  }

  updateProgress(current: number, total: number) {
    this.progressText.setText(`${current} / ${total}`);
  }

  clearUI(soundManager: SoundManager) {
    if (this.puzzleText) {
      this.puzzleText.destroy();
    }
    if (this.inputContainer) {
      this.inputContainer.destroy();
    }
    if (this.timerBar) {
      this.timerBar.destroy();
    }
    if (this.feedbackAdded) {
      this.feedbackContainer.destroy();
      this.feedbackAdded = false;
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

  destroyLifeIcon(index: number) {
    console.log('destroyLifeIcon called with index:', index, 'lifeIcons length:', this.lifeIcons.length);
    if (index >= 0 && index < this.lifeIcons.length) {
      console.log('destroying lifeIcon at index:', index);
      this.lifeIcons[index].destroy();
    } else {
      console.log('index out of bounds, not destroying');
    }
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
  updateTimerBarColor(color: string) {
    if (!this.timerBar || !this.forceField) return;
    const colorMap: { [key: string]: number } = {
      'green': 0x00ff00,
      'lime': 0x00ff00,
      'yellow': 0xffff00,
      'orange': 0xffa500,
      'red': 0xff0000
    };
    this.timerBar.setFillStyle(colorMap[color] || 0xffffff);
    this.drawForceField(colorMap[color]);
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
      }
    });

    if (this.lightningBolt) {
      this.lightningBolt.destroy();
      this.lightningBolt = null;
    }

    this.isActivated = false;
  }

  startWarning(soundManager: any) {
    if (!this.timerEvent) return;
    const remaining = this.timerEvent.getRemaining();
    if (remaining <= 0) return;
    const warningStart = 3000; // TIMER_DELAY_MS * 0.3
    const progress = remaining / warningStart;
    const interval = (0.1 + 0.9 * progress) * 1000;
    soundManager.playWarningBeat(remaining, warningStart, interval);
  }
}