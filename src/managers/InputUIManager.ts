/**
 * InputUIManager manages the input UI elements for player answer entry.
 * It creates and controls the input text panel, timer bar, and warning sounds.
 * Key methods: createInputUI(), setInputText(), createTimerBar(), startTimer(), updateTimerBarColor().
 * Provides visual feedback for input state and timing during puzzles.
 */

import Phaser from 'phaser';
import {
  GT_X,
  GT_Y,
  TIMER_BAR_Y,
  TIMER_BAR_WIDTH,
  TIMER_BAR_HEIGHT,
  TIMER_BAR_COLOR,
  TIMER_DELAY_MS,
  INPUT_FONT_SIZE,
} from '../constants/game';

export class InputUIManager {
  scene: Phaser.Scene;
  inputContainer!: Phaser.GameObjects.Container;
  inputPanelSprite!: Phaser.GameObjects.Sprite;
  inputText!: Phaser.GameObjects.Text;
  timerBar!: Phaser.GameObjects.Rectangle;
  timerEvent!: Phaser.Time.TimerEvent;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  createInputUI() {
    // Create input UI
    this.inputContainer = this.scene.add.container(GT_X + 200, GT_Y - 120);
    this.inputPanelSprite = this.scene.add.sprite(0, 0, 'button_panel');
    this.inputPanelSprite.setScale(1, 2); // Make it taller to exceed font size
    this.inputPanelSprite.setAlpha(0.7); // Make translucent
    this.inputPanelSprite.setVisible(false); // Hide initially since no text
    this.inputContainer.add(this.inputPanelSprite);
    this.inputText = this.scene.add
      .text(0, 0, '', {
        fontSize: INPUT_FONT_SIZE,
        color: '#ffffff',
        fontFamily: 'Orbitron',
        stroke: '#000000',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.inputContainer.add(this.inputText);
  }

  setInputText(text: string) {
    if (!this.inputText) return;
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
    const scaleX = Math.max(1, (textWidth / baseWidth) * 1.2); // Add some padding
    this.inputPanelSprite.setScale(scaleX, 2); // Keep height scaled to exceed font size
  }

  createTimerBar(delay: number = TIMER_DELAY_MS) {
    // Create and start timerBar countdown
    this.timerBar = this.scene.add
      .rectangle(
        400,
        TIMER_BAR_Y,
        TIMER_BAR_WIDTH,
        TIMER_BAR_HEIGHT,
        TIMER_BAR_COLOR,
      )
      .setOrigin(0.5);
    this.timerBar.setDepth(1);
    this.scene.tweens.add({
      targets: this.timerBar,
      scaleX: 0,
      duration: delay,
      ease: 'Linear',
    });
  }

  startTimer(callback: () => void, delay: number = TIMER_DELAY_MS) {
    this.timerEvent = this.scene.time.addEvent({
      delay,
      callback,
      callbackScope: this.scene,
    });
  }

  stopTimer() {
    if (this.timerEvent) {
      this.timerEvent.remove();
      this.scene.tweens.killTweensOf(this.timerBar);
      this.timerEvent = null;
    }
  }

  updateTimerBarColor(color: string) {
    if (!this.timerBar) return;
    const colorMap: { [key: string]: number } = {
      green: 0x00ff00,
      lime: 0x00ff00,
      yellow: 0xffff00,
      orange: 0xffa500,
      red: 0xff0000,
    };
    this.timerBar.setFillStyle(colorMap[color] || 0xffffff);
  }

  hideInputUI() {
    if (this.inputContainer) {
      this.inputContainer.setVisible(false);
    }
  }

  clearInputUI() {
    if (this.inputContainer) {
      this.inputContainer.destroy();
      this.inputContainer = null!;
    }
    if (this.inputText) {
      this.inputText = null!;
    }
    if (this.inputPanelSprite) {
      this.inputPanelSprite = null!;
    }
    if (this.timerBar) {
      this.timerBar.destroy();
      this.timerBar = null!;
    }
  }

  startWarning(soundManager: any, delay: number = TIMER_DELAY_MS) {
    if (!this.timerEvent) return;
    const remaining = this.timerEvent.getRemaining();
    if (remaining <= 0) return;
    const warningStart = delay * 0.3;
    const progress = remaining / warningStart;
    const interval = (0.1 + 0.9 * progress) * 1000;
    soundManager.playWarningBeat(remaining, warningStart, interval);
  }
}
