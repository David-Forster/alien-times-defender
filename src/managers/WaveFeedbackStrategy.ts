/**
 * WaveFeedbackStrategy implements feedback display for wave challenge mode.
 * It manages cumulative scoring, hides individual delta text, and shows wave progress.
 * Key methods: showPuzzleScore(), showWaveComplete(), showWaveProgress().
 * Uses FeedbackManager to render wave-specific feedback elements.
 */

import { IFeedbackStrategy } from '../interfaces/IFeedbackStrategy';
import { FeedbackManager } from './FeedbackManager';
import { WaveProgress, WaveTransitionStats } from '../interfaces/IWaveTypes';

export class WaveFeedbackStrategy implements IFeedbackStrategy {
  private cumulativeScore: number = 0;
  private scoreText!: Phaser.GameObjects.Text;

  constructor(
    private feedbackManager: FeedbackManager,
    initialScore: number = 0,
  ) {
    this.cumulativeScore = initialScore;
    // Delay creation until first use to ensure scene is ready
  }

  private createScoreDisplay(): void {
    const displayScore = Math.round(this.cumulativeScore);
    this.scoreText = this.feedbackManager.scene.add
      .text(400, 50, displayScore.toString(), {
        fontSize: '32px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
  }

  showFeedback(text: string, color: string, y?: number): void {
    this.feedbackManager.showFeedback(text, color, y);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  showDeltaText(_delta: number, _x: number, _y: number): void {
    // Do nothing - hide delta text
  }

  showPuzzleScore(score: number, x?: number, y?: number): void {
    this.cumulativeScore += score;
    const displayScore = Math.round(this.cumulativeScore);
    if (!this.scoreText || !this.scoreText.scene) {
      this.createScoreDisplay();
    } else {
      this.scoreText.setText(displayScore.toString());
    }
    // Show the individual puzzle score animation
    this.feedbackManager.showPuzzleScore(score, x, y);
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
