import { IFeedbackStrategy } from '../interfaces/IFeedbackStrategy';
import { FeedbackManager } from './FeedbackManager';
import { WaveProgress, WaveTransitionStats } from '../interfaces/IWaveTypes';

export class WaveFeedbackStrategy implements IFeedbackStrategy {
  constructor(private feedbackManager: FeedbackManager) {}

  showFeedback(text: string, color: string, y?: number): void {
    this.feedbackManager.showFeedback(text, color, y);
  }

  showDeltaText(delta: number, x: number, y: number): void {
    // Do nothing - hide delta text
  }

  showPuzzleScore(score: number): void {
    const roundedScore = Math.round(score);
    const displayText = roundedScore > 0 ? `+${roundedScore}` : `${roundedScore}`;
    const color = roundedScore > 0 ? '#00ff00' : '#ff0000';
    const targetY = roundedScore > 0 ? 300 - 50 : 300 + 50;
    const scoreText = this.feedbackManager.scene.add.text(400, 300, displayText, { fontSize: '64px', color, fontFamily: 'Orbitron' }).setOrigin(0.5);
    this.feedbackManager.scene.tweens.add({
      targets: scoreText,
      x: 400 + 40,
      y: targetY,
      alpha: 0,
      duration: 1000,
      onComplete: () => scoreText.destroy()
    });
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