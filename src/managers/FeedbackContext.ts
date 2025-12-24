/**
 * FeedbackContext provides a context for feedback strategies using the Strategy pattern.
 * It allows switching between different feedback implementations at runtime.
 * Key methods: setStrategy() to change strategy, showDeltaText(), showPuzzleScore() to delegate calls.
 * Enables flexible feedback display based on game mode or conditions.
 */

import { IFeedbackStrategy } from '../interfaces/IFeedbackStrategy';

export class FeedbackContext {
  constructor(private strategy: IFeedbackStrategy) {}

  setStrategy(strategy: IFeedbackStrategy): void {
    this.strategy = strategy;
  }

  showDeltaText(delta: number, x: number, y: number): void {
    this.strategy.showDeltaText(delta, x, y);
  }

  showPuzzleScore(score: number, x?: number, y?: number): void {
    this.strategy.showPuzzleScore(score, x, y);
  }
}
