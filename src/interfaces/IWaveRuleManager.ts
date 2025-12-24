/**
 * Defines the interface for wave rule management, enforcing special wave rules like bomb storms and moving targets.
 * Ensures type safety for wave-specific logic and dynamic game challenges.
 */
import Phaser from 'phaser';
import { IUIManager } from './IUIManager';
import { WaveConfiguration } from './IWaveTypes';

export interface IWaveRuleManager {
  scene: Phaser.Scene;
  uiManager: IUIManager;
  waveConfig?: WaveConfiguration;

  // Wave-specific state
  bombDropTimer?: Phaser.Time.TimerEvent;
  bombStormActive: boolean;
  bombStormEndTime: number;
  movingTargetsActive: boolean;
  consecutiveCorrect: number;
  comboRequiredCount: number;

  // Methods
  updateSpecialRules(): void;
  handleBombStorm(rule: any, currentTime: number): void;
  handleTimePressure(rule: any): void;
  updateMovingTargets(): void;
  startWaveBombDropping(onDropBombs: (numBombs: number) => void): void;
  stopWaveBombDropping(): void;
  onAnswerSubmitted(correct: boolean): void;
  isComboMet(): boolean;
  activateMovingTargets(): void;
  deactivateMovingTargets(): void;
  update(): void;
}
