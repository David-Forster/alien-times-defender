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
