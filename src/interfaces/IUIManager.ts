import Phaser from 'phaser';
import { IGameMechanics } from './IGameMechanics';
import { SoundManager } from '../managers/SoundManager';
import { WaveProgress, WaveTransitionStats, WaveSpecialRule, WaveConfiguration, ScoreBreakdown } from './IWaveTypes';

export interface IUIManager {
  scene: Phaser.Scene;
  gunship: Phaser.GameObjects.Sprite;
  puzzleShip: Phaser.GameObjects.Container;
  isSwooping: boolean;
  isActivated: boolean;
  reserveShips: Phaser.GameObjects.Sprite[];
  timerEvent: Phaser.Time.TimerEvent | undefined;
  lightningBolt: Phaser.GameObjects.Graphics | undefined;

  launchBomb(x: number, y: number): void;
  createAnimations(): void;
  createGunship(): void;
  createProgress(): void;
  createLives(): void;
  createReserveShips(): void;
  presentPuzzle(puzzle: string, gameMechanics: IGameMechanics, initialX?: number, initialY?: number, initialScale?: number, initialFontSize?: string): void;
  setInputText(text: string): void;
  startTimer(callback: () => void): void;
  stopTimer(): void;
  updatePuzzleShipPosition(timerEvent: Phaser.Time.TimerEvent): void;
  activatePuzzleShip(soundManager: SoundManager): void;
  isMissileCollidingWithForceField(missileX: number, missileY: number): boolean;
  showFeedback(text: string, color: string, y?: number): void;
  showDeltaText(delta: number, x: number, y: number): void;
  updateProgress(current: number, total: number): void;
  clearUI(soundManager: SoundManager): void;
  destroyLifeIcon(index: number): void;
  stopPuzzleShipTween(): void;
  swoopPuzzleShip(onComplete: () => void): void;
  updateTimerBarColor(color: string): void;
  drawLightningBolt(): void;
  collapseForceField(): void;
  startWarning(soundManager: any): void;
  showPuzzleScore(score: number): void;
  showWaveComplete(waveNumber: number, bonus: number): void;
  showWaveProgress(progress: WaveProgress): void;
  showScoreDisplay(score: number): void;
  showWaveTransition(waveNumber: number, stats: WaveTransitionStats): void;
  showWaveSpecialRules(rules: WaveSpecialRule[]): void;
  updateWaveUI(config: WaveConfiguration): void;
  showScoreBreakdown(breakdown: ScoreBreakdown): void;
}