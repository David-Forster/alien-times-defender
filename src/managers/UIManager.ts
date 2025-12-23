import Phaser from 'phaser';
import { SoundManager } from './SoundManager';
import { GameMechanics } from './GameMechanics';
import { PuzzleShipManager } from './PuzzleShipManager';
import { InputUIManager } from './InputUIManager';
import { FeedbackManager } from './FeedbackManager';
import { FeedbackContext } from './FeedbackContext';
import { ClassicFeedbackStrategy } from './ClassicFeedbackStrategy';
import { WaveFeedbackStrategy } from './WaveFeedbackStrategy';
import { IUIManager } from '../interfaces/IUIManager';
import { IGameMechanics } from '../interfaces/IGameMechanics';
import { WaveProgress, WaveTransitionStats, WaveSpecialRule, WaveConfiguration, ScoreBreakdown } from '../interfaces/IWaveTypes';
import { GameMode } from '../constants';

export class UIManager implements IUIManager {
  scene: Phaser.Scene;
  puzzleShipManager: PuzzleShipManager;
  inputUIManager: InputUIManager;
  feedbackManager: FeedbackManager;
  feedbackContext: FeedbackContext;

  constructor(scene: Phaser.Scene, gameMode: GameMode, initialScore: number = 0) {
    this.scene = scene;
    this.puzzleShipManager = new PuzzleShipManager(scene);
    this.inputUIManager = new InputUIManager(scene);
    this.feedbackManager = new FeedbackManager(scene);

    const strategy = gameMode === 'classic'
      ? new ClassicFeedbackStrategy(this.feedbackManager)
      : new WaveFeedbackStrategy(this.feedbackManager, initialScore);
    this.feedbackContext = new FeedbackContext(strategy);
  }

  get gunship() { return this.puzzleShipManager.gunship; }
  get puzzleShip() { return this.puzzleShipManager.puzzleShip; }
  get isSwooping() { return this.puzzleShipManager.isSwooping; }
  set isSwooping(value: boolean) { this.puzzleShipManager.isSwooping = value; }
  get isActivated() { return this.puzzleShipManager.isActivated; }
  get reserveShips() { return this.feedbackManager.reserveShips; }
  get timerEvent() { return this.inputUIManager.timerEvent; }
  get lightningBolt() { return this.puzzleShipManager.lightningBolt; }

  // Delegated methods
  launchBomb(x: number, y: number) {
    this.puzzleShipManager.launchBomb(x, y);
  }

  createAnimations() {
    this.puzzleShipManager.createAnimations();
  }

  createGunship() {
    this.puzzleShipManager.createGunship();
  }

  createProgress() {
    this.feedbackManager.createProgress();
  }

  createLives(lives: number) {
    this.feedbackManager.createLives(lives);
  }

  createReserveShips(count: number) {
    this.feedbackManager.createReserveShips(count);
  }

  presentPuzzle(puzzle: string, gameMechanics: IGameMechanics, initialX: number = 400, initialY: number = 100, initialScale: number = 0.5, initialFontSize: string = '48px') {
    this.puzzleShipManager.presentPuzzle(puzzle, gameMechanics, initialX, initialY, initialScale, initialFontSize);
  }

  setInputText(text: string) {
    this.inputUIManager.setInputText(text);
  }

  startTimer(callback: () => void, delay?: number) {
    this.inputUIManager.startTimer(callback, delay);
  }

  stopTimer() {
    this.inputUIManager.stopTimer();
  }

  updatePuzzleShipPosition(timerEvent: Phaser.Time.TimerEvent) {
    this.puzzleShipManager.updatePuzzleShipPosition(timerEvent);
  }

  activatePuzzleShip(soundManager: SoundManager, delay?: number) {
    this.puzzleShipManager.activatePuzzleShip(soundManager, delay);
    this.inputUIManager.createInputUI();
    this.inputUIManager.createTimerBar(delay);
  }

  isMissileCollidingWithForceField(missileX: number, missileY: number): boolean {
    return this.puzzleShipManager.isMissileCollidingWithForceField(missileX, missileY);
  }

  showFeedback(text: string, color: string, y: number = 0) {
    this.inputUIManager.hideInputUI();
    this.feedbackManager.showFeedback(text, color, y);
  }

  showDeltaText(delta: number, x: number, y: number) {
    this.feedbackContext.showDeltaText(delta, x, y);
  }

  updateProgress(current: number, total: number) {
    this.feedbackManager.updateProgress(current, total);
  }

  clearUI(soundManager: SoundManager) {
    this.puzzleShipManager.clearPuzzleShip(soundManager);
    this.inputUIManager.clearInputUI();
    this.feedbackManager.clearFeedback();
  }

  destroyLifeIcon(index: number) {
    this.feedbackManager.destroyLifeIcon(index);
  }

  stopPuzzleShipTween() {
    this.puzzleShipManager.stopPuzzleShipTween();
  }

  swoopPuzzleShip(onComplete: () => void) {
    this.puzzleShipManager.swoopPuzzleShip(onComplete);
  }

  updateTimerBarColor(color: string) {
    this.inputUIManager.updateTimerBarColor(color);
    this.puzzleShipManager.drawForceField(color === 'green' ? 0x00ff00 : color === 'yellow' ? 0xffff00 : color === 'orange' ? 0xffa500 : color === 'red' ? 0xff0000 : 0xffffff);
  }

  drawLightningBolt() {
    this.puzzleShipManager.drawLightningBolt();
  }

  collapseForceField() {
    this.puzzleShipManager.collapseForceField();
  }

  startWarning(soundManager: any, delay?: number) {
    this.inputUIManager.startWarning(soundManager, delay);
  }

  showPuzzleScore(score: number) {
    this.feedbackContext.showPuzzleScore(score);
  }

  showWaveComplete(waveNumber: number, bonus: number) {
    this.feedbackManager.showWaveComplete(waveNumber, bonus);
  }

  showWaveProgress(progress: WaveProgress) {
    this.feedbackManager.showWaveProgress(progress);
  }

  showScoreDisplay(score: number) {
    this.feedbackManager.showScoreDisplay(score);
  }

  showWaveTransition(waveNumber: number, stats: WaveTransitionStats) {
    this.feedbackManager.showWaveTransition(waveNumber, stats);
  }

  showWaveSpecialRules(rules: WaveSpecialRule[]) {
    this.feedbackManager.showWaveSpecialRules(rules);
  }

  updateWaveUI(config: WaveConfiguration) {
    this.feedbackManager.updateWaveUI(config);
  }

  showScoreBreakdown(breakdown: ScoreBreakdown) {
    this.feedbackManager.showScoreBreakdown(breakdown);
  }

  showIntermission(waveNumber: number, stats: WaveTransitionStats, canRefillLives: boolean) {
    this.feedbackManager.showIntermission(waveNumber, stats, canRefillLives);
  }

  showWaveIndicators(config: WaveConfiguration) {
    this.feedbackManager.showWaveIndicators(config);
  }
}