/**
 * ClassicFeedbackStrategy implements feedback display for classic game mode.
 * It handles showing feedback messages, score deltas, and wave progress while hiding puzzle scores.
 * Key methods: showFeedback(), showDeltaText(), showWaveComplete(), showWaveProgress().
 * Uses FeedbackManager to render feedback elements in the game scene.
 */

import { IFeedbackStrategy } from '../interfaces/IFeedbackStrategy';
import { FeedbackManager } from './FeedbackManager';
import { WaveProgress, WaveTransitionStats } from '../interfaces/IWaveTypes';

export class ClassicFeedbackStrategy implements IFeedbackStrategy {
  constructor(private feedbackManager: FeedbackManager) {}

  showFeedback(text: string, color: string, y?: number): void {
    this.feedbackManager.showFeedback(text, color, y);
  }

  showDeltaText(delta: number, x: number, y: number): void {
    this.feedbackManager.showDeltaText(delta, x, y);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  showPuzzleScore(_score: number, _x?: number, _y?: number): void {
    // Do nothing - hide puzzle score
  }

  showWaveComplete(waveNumber: number, bonus: number): void {
    this.feedbackManager.showWaveComplete(waveNumber, bonus);
  }

  showWaveProgress(progress: WaveProgress): void {
    this.feedbackManager.showWaveProgress(progress);
  }

  showScoreDisplay(score: number): void {
    this.feedbackManager.showScoreDisplay(score);
  }

  showWaveTransition(waveNumber: number, stats: WaveTransitionStats): void {
    this.feedbackManager.showWaveTransition(waveNumber, stats);
  }
}
