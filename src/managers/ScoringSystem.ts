export interface IScoringSystem {
  calculatePuzzleScore(correct: boolean, timeTaken: number, waveMultiplier: number): number;
  calculateWaveBonus(waveNumber: number, accuracy: number, timeBonus: number): number;
  getTotalScore(): number;
  getScoreBreakdown(): ScoreBreakdown;
  reset(): void;
}

interface ScoreBreakdown {
  puzzleScores: number[];
  waveBonuses: number[];
  totalScore: number;
  waveReached: number;
}

export class ScoringSystem implements IScoringSystem {
  private puzzleScores: number[] = [];
  private waveBonuses: number[] = [];
  private currentScore: number;

  constructor(initialScore: number = 0) {
    this.currentScore = initialScore;
  }

  calculatePuzzleScore(correct: boolean, timeTaken: number, waveMultiplier: number): number {
    if (!correct) return 0;

    const baseScore = 100;
    const timeBonus = Math.max(0, 50 - Math.floor(timeTaken * 2));
    const score = (baseScore + timeBonus) * waveMultiplier;

    this.puzzleScores.push(score);
    this.currentScore += score;

    return score;
  }

  calculateWaveBonus(waveNumber: number, accuracy: number, timeBonus: number): number {
    const baseBonus = waveNumber * 500;
    const accuracyMultiplier = accuracy;
    const bonus = Math.floor(baseBonus * accuracyMultiplier + timeBonus);

    this.waveBonuses.push(bonus);
    this.currentScore += bonus;

    return bonus;
  }

  getTotalScore(): number {
    return this.currentScore;
  }

  getScoreBreakdown(): ScoreBreakdown {
    return {
      puzzleScores: [...this.puzzleScores],
      waveBonuses: [...this.waveBonuses],
      totalScore: this.currentScore,
      waveReached: 0 // To be set by WaveManager
    };
  }

  reset(): void {
    this.puzzleScores = [];
    this.waveBonuses = [];
    this.currentScore = 0;
  }
}