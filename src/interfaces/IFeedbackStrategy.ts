import { WaveProgress, WaveTransitionStats } from './IWaveTypes';

export interface IFeedbackStrategy {
  showFeedback(text: string, color: string, y?: number): void;
  showDeltaText(delta: number, x: number, y: number): void;
  showPuzzleScore(score: number, x?: number, y?: number): void;
  showWaveComplete(waveNumber: number, bonus: number): void;
  showWaveProgress(progress: WaveProgress): void;
  showScoreDisplay(score: number): void;
  showWaveTransition(waveNumber: number, stats: WaveTransitionStats): void;
}
