/**
 * UIManager coordinates all UI components and provides a unified interface for game interactions.
 * It manages puzzle ship display, input handling, feedback systems, and delegates to specialized sub-managers.
 * Key methods: presentPuzzle(), showFeedback(), updateProgress(), activatePuzzleShip().
 * Serves as the main UI orchestrator, integrating PuzzleShipUIManager, InputUIManager, and FeedbackUIManager.
 */

import Phaser from 'phaser';
import { SoundManager } from './SoundManager';
import { PuzzleShipUIManager } from './PuzzleShipUIManager';
import { InputUIManager } from './InputUIManager';
import { FeedbackUIManager } from './FeedbackUIManager';
import { IUIManager } from '../interfaces/IUIManager';
import { IGameMechanics } from '../interfaces/IGameMechanics';
import {
  WaveProgress,
  WaveTransitionStats,
  WaveSpecialRule,
  WaveConfiguration,
  ScoreBreakdown,
} from '../interfaces/IWaveTypes';
import { GameMode } from '../constants/game';

export class UIManager implements IUIManager {
  scene: Phaser.Scene;
  puzzleShipUIManager: PuzzleShipUIManager;
  inputUIManager: InputUIManager;
  feedbackUIManager: FeedbackUIManager;

  constructor(
    scene: Phaser.Scene,
    gameMode: GameMode,
    initialScore: number = 0,
  ) {
    this.scene = scene;
    // TODO: Pass explosionManager when available
    this.puzzleShipUIManager = new PuzzleShipUIManager(scene, null as any);
    this.inputUIManager = new InputUIManager(scene);
    this.feedbackUIManager = new FeedbackUIManager(
      scene,
      gameMode,
      initialScore,
    );
  }

  get gunship() {
    return this.puzzleShipUIManager.gunship;
  }
  get puzzleShip() {
    return this.puzzleShipUIManager.puzzleShip;
  }
  get isSwooping() {
    return this.puzzleShipUIManager.isSwooping;
  }
  set isSwooping(value: boolean) {
    this.puzzleShipUIManager.isSwooping = value;
  }
  get isActivated() {
    return this.puzzleShipUIManager.isActivated;
  }
  get reserveShips() {
    return this.feedbackUIManager.reserveShips;
  }
  get timerEvent() {
    return this.inputUIManager.timerEvent;
  }
  get lightningBolt() {
    return this.puzzleShipUIManager.lightningBolt;
  }

  // Delegated methods
  launchBomb(x: number, y: number) {
    this.puzzleShipUIManager.launchBomb(x, y);
  }

  createAnimations() {
    this.puzzleShipUIManager.createAnimations();
  }

  createGunship() {
    this.puzzleShipUIManager.createGunship();
  }

  createProgress() {
    this.feedbackUIManager.createProgress();
  }

  createLives(lives: number) {
    this.feedbackUIManager.createLives(lives);
  }

  createReserveShips(count: number) {
    this.feedbackUIManager.createReserveShips(count);
  }

  presentPuzzle(
    puzzle: string,
    gameMechanics: IGameMechanics,
    initialX: number = 400,
    initialY: number = 100,
    initialScale: number = 0.5,
    initialFontSize: string = '48px',
  ) {
    this.puzzleShipUIManager.presentPuzzle(
      puzzle,
      gameMechanics,
      initialX,
      initialY,
      initialScale,
      initialFontSize,
    );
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
    this.puzzleShipUIManager.updatePuzzleShipPosition(timerEvent);
  }

  activatePuzzleShip(soundManager: SoundManager, delay?: number) {
    this.puzzleShipUIManager.activatePuzzleShip(soundManager, delay);
    this.inputUIManager.createInputUI();
    this.inputUIManager.createTimerBar(delay);
  }

  isMissileCollidingWithForceField(
    missileX: number,
    missileY: number,
  ): boolean {
    return this.puzzleShipUIManager.isMissileCollidingWithForceField(
      missileX,
      missileY,
    );
  }

  showFeedback(text: string, color: string, y: number = 0) {
    this.inputUIManager.hideInputUI();
    this.feedbackUIManager.showFeedback(text, color, y);
  }

  showDeltaText(delta: number, x: number, y: number) {
    this.feedbackUIManager.showDeltaText(delta, x, y);
  }

  updateProgress(current: number, total: number) {
    this.feedbackUIManager.updateProgress(current, total);
  }

  clearUI(soundManager: SoundManager) {
    this.puzzleShipUIManager.clearPuzzleShip(soundManager);
    this.inputUIManager.clearInputUI();
    this.feedbackUIManager.clearFeedback();
  }

  destroyLifeIcon(index: number) {
    this.feedbackUIManager.destroyLifeIcon(index);
  }

  stopPuzzleShipTween() {
    this.puzzleShipUIManager.stopPuzzleShipTween();
  }

  swoopPuzzleShip(onComplete: () => void) {
    this.puzzleShipUIManager.swoopPuzzleShip(onComplete);
  }

  updateTimerBarColor(color: string) {
    this.inputUIManager.updateTimerBarColor(color);
    this.puzzleShipUIManager.updateTimerBarColor(color);
  }

  drawLightningBolt() {
    this.puzzleShipUIManager.drawLightningBolt();
  }

  collapseForceField() {
    this.puzzleShipUIManager.collapseForceField();
  }

  startWarning(soundManager: any, delay?: number) {
    this.inputUIManager.startWarning(soundManager, delay);
  }

  showPuzzleScore(score: number, x?: number, y?: number) {
    this.feedbackUIManager.showPuzzleScore(score, x, y);
  }

  showWaveComplete(waveNumber: number, bonus: number) {
    this.feedbackUIManager.showWaveComplete(waveNumber, bonus);
  }

  showWaveProgress(progress: WaveProgress) {
    this.feedbackUIManager.showWaveProgress(progress);
  }

  showScoreDisplay(score: number) {
    this.feedbackUIManager.showScoreDisplay(score);
  }

  showWaveTransition(waveNumber: number, stats: WaveTransitionStats) {
    this.feedbackUIManager.showWaveTransition(waveNumber, stats);
  }

  showWaveSpecialRules(rules: WaveSpecialRule[]) {
    this.feedbackUIManager.showWaveSpecialRules(rules);
  }

  updateWaveUI(config: WaveConfiguration) {
    this.feedbackUIManager.updateWaveUI(config);
  }

  showScoreBreakdown(breakdown: ScoreBreakdown) {
    this.feedbackUIManager.showScoreBreakdown(breakdown);
  }

  showIntermission(
    waveNumber: number,
    stats: WaveTransitionStats,
    canRefillLives: boolean,
  ) {
    this.feedbackUIManager.showIntermission(waveNumber, stats, canRefillLives);
  }

  showWaveIndicators(config: WaveConfiguration) {
    this.feedbackUIManager.showWaveIndicators(config);
  }
}
