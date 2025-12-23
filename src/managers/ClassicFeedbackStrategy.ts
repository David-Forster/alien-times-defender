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

  showPuzzleScore(score: number, x?: number, y?: number): void {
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
