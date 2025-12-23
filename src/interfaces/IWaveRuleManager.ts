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
