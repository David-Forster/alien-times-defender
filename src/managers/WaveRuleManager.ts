/**
 * WaveRuleManager implements special rules and mechanics for wave-based gameplay.
 * It handles bomb storms, moving targets, combo requirements, and other wave modifiers.
 * Key methods: updateSpecialRules(), startWaveBombDropping(), onAnswerSubmitted(), isComboMet().
 * Manages dynamic gameplay elements that vary by wave configuration.
 */

import Phaser from 'phaser';
import { IUIManager } from '../interfaces/IUIManager';
import { IWaveRuleManager } from '../interfaces/IWaveRuleManager';
import { WaveConfiguration } from '../interfaces/IWaveTypes';

export class WaveRuleManager implements IWaveRuleManager {
  scene: Phaser.Scene;
  uiManager: IUIManager;
  waveConfig?: WaveConfiguration;

  // Wave-specific state
  bombDropTimer?: Phaser.Time.TimerEvent;
  bombStormActive: boolean = false;
  bombStormEndTime: number = 0;
  movingTargetsActive: boolean = false;
  consecutiveCorrect: number = 0;
  comboRequiredCount: number = 0;

  constructor(
    scene: Phaser.Scene,
    uiManager: IUIManager,
    waveConfig?: WaveConfiguration,
  ) {
    this.scene = scene;
    this.uiManager = uiManager;
    this.waveConfig = waveConfig;
  }

  updateSpecialRules() {
    if (!this.waveConfig?.specialRules) return;

    const currentTime = this.scene.time.now;

    // Handle special rules
    for (const rule of this.waveConfig.specialRules) {
      switch (rule.type) {
        case 'bombStorm':
          this.handleBombStorm(rule, currentTime);
          break;
        case 'timePressure':
          this.handleTimePressure(rule);
          break;
        case 'movingTargets':
          // Moving targets handled in update()
          break;
        case 'comboRequired':
          // Combo logic handled in onAnswerSubmitted
          break;
      }
    }
  }

  handleBombStorm(rule: any, currentTime: number) {
    const { interval, duration } = rule.parameters;
    if (currentTime % (interval * 1000) < 100) {
      // Check every interval seconds
      this.bombStormActive = true;
      this.bombStormEndTime = currentTime + duration * 1000;
    }

    if (this.bombStormActive && currentTime > this.bombStormEndTime) {
      this.bombStormActive = false;
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  handleTimePressure(rule: any) {
    // Time pressure warning logic - placeholder for future UI integration
    // The warningAt parameter indicates when to show pressure warnings
    // const { warningAt } = rule.parameters;
    // This would integrate with the timer system to show warnings
    // For now, this is a placeholder
  }

  updateMovingTargets() {
    if (!this.waveConfig?.specialRules) return;

    const movingRule = this.waveConfig.specialRules.find(
      (r) => r.type === 'movingTargets',
    );
    if (!movingRule) return;

    const { speed } = movingRule.parameters;
    // Simple horizontal movement for moving targets
    const puzzleShip = this.uiManager.puzzleShip;
    if (puzzleShip) {
      puzzleShip.x += speed * 0.01; // Adjust movement speed
      // Keep within bounds
      if (puzzleShip.x > this.scene.cameras.main.width - 50) {
        puzzleShip.x = this.scene.cameras.main.width - 50;
      } else if (puzzleShip.x < 50) {
        puzzleShip.x = 50;
      }
    }
  }

  // Method to start wave-specific bomb dropping
  startWaveBombDropping(onDropBombs: (numBombs: number) => void) {
    if (!this.waveConfig) return;

    this.stopWaveBombDropping(); // Clear any existing timer

    const baseInterval = 2000; // 2 seconds base
    const rateMultiplier = this.waveConfig.bombSpawnRate || 1.0;
    const interval = baseInterval / rateMultiplier;

    this.bombDropTimer = this.scene.time.addEvent({
      delay: interval,
      callback: () => this.dropBombs(onDropBombs),
      callbackScope: this,
      loop: true,
    });
  }

  stopWaveBombDropping() {
    if (this.bombDropTimer) {
      this.bombDropTimer.remove();
      this.bombDropTimer = null;
    }
  }

  dropBombs(onDropBombs: (numBombs: number) => void) {
    if (!this.uiManager.puzzleShip) return;

    let numBombs = Phaser.Math.Between(1, 3);
    const currentRate = this.bombStormActive ? 2.0 : 1.0; // Double rate during storm
    numBombs = Math.floor(numBombs * currentRate);

    onDropBombs(numBombs);
  }

  // Method to handle answer submission for combo tracking
  onAnswerSubmitted(correct: boolean) {
    if (correct) {
      this.consecutiveCorrect++;
    } else {
      this.consecutiveCorrect = 0;
    }

    // Check combo required
    if (this.waveConfig?.specialRules) {
      const comboRule = this.waveConfig.specialRules.find(
        (r) => r.type === 'comboRequired',
      );
      if (comboRule) {
        this.comboRequiredCount = comboRule.parameters.required;
        // Logic for combo requirement would be handled in InputHandler
      }
    }
  }

  // Method to check if combo requirement is met
  isComboMet(): boolean {
    if (!this.waveConfig?.specialRules) return true;

    const comboRule = this.waveConfig.specialRules.find(
      (r) => r.type === 'comboRequired',
    );
    if (!comboRule) return true;

    return this.consecutiveCorrect >= comboRule.parameters.required;
  }

  // Method to activate moving targets
  activateMovingTargets() {
    this.movingTargetsActive = true;
  }

  // Method to deactivate moving targets
  deactivateMovingTargets() {
    this.movingTargetsActive = false;
  }

  update() {
    // Handle wave-specific special rules
    this.updateSpecialRules();

    // Handle moving targets special rule
    if (
      this.movingTargetsActive &&
      this.uiManager.puzzleShip &&
      this.uiManager.puzzleShip.body
    ) {
      this.updateMovingTargets();
    }
  }
}
