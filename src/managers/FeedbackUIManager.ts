/**
 * FeedbackUIManager provides a unified interface for managing feedback UI elements using the Strategy pattern.
 * It delegates feedback operations to FeedbackManager while allowing different strategies for game modes.
 * Key methods: showFeedback(), showDeltaText(), showPuzzleScore(), showWaveComplete(), showWaveProgress().
 * Enables flexible feedback display based on classic or wave game modes.
 */

import Phaser from 'phaser';
import { FeedbackManager } from './FeedbackManager';
import { FeedbackContext } from './FeedbackContext';
import { ClassicFeedbackStrategy } from './ClassicFeedbackStrategy';
import { WaveFeedbackStrategy } from './WaveFeedbackStrategy';
import {
  WaveProgress,
  WaveTransitionStats,
  WaveSpecialRule,
  WaveConfiguration,
  ScoreBreakdown,
} from '../interfaces/IWaveTypes';
import { GameMode } from '../constants/game';

export class FeedbackUIManager {
  private feedbackManager: FeedbackManager;
  private feedbackContext: FeedbackContext;

  constructor(
    scene: Phaser.Scene,
    gameMode: GameMode,
    initialScore: number = 0,
  ) {
    this.feedbackManager = new FeedbackManager(scene);

    const strategy =
      gameMode === 'classic'
        ? new ClassicFeedbackStrategy(this.feedbackManager)
        : new WaveFeedbackStrategy(this.feedbackManager, initialScore);
    this.feedbackContext = new FeedbackContext(strategy);
  }

  get reserveShips() {
    return this.feedbackManager.reserveShips;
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

  showFeedback(text: string, color: string, y: number = 0) {
    this.feedbackManager.showFeedback(text, color, y);
  }

  showDeltaText(delta: number, x: number, y: number) {
    this.feedbackContext.showDeltaText(delta, x, y);
  }

  updateProgress(current: number, total: number) {
    this.feedbackManager.updateProgress(current, total);
  }

  clearFeedback() {
    this.feedbackManager.clearFeedback();
  }

  destroyLifeIcon(index: number) {
    this.feedbackManager.destroyLifeIcon(index);
  }

  showPuzzleScore(score: number, x?: number, y?: number) {
    this.feedbackContext.showPuzzleScore(score, x, y);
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

  showIntermission(
    waveNumber: number,
    stats: WaveTransitionStats,
    canRefillLives: boolean,
  ) {
    this.feedbackManager.showIntermission(waveNumber, stats, canRefillLives);
  }

  showWaveIndicators(config: WaveConfiguration) {
    this.feedbackManager.showWaveIndicators(config);
  }
}
