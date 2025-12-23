import { PuzzleEntry } from '../managers/PuzzleManager';

export interface ScoreBreakdown {
  puzzleScores: number[];
  waveBonuses: number[];
  totalScore: number;
  waveReached: number;
}

export interface IScoringManager {
  // Score calculation methods
  calculatePuzzleScore(
    correct: boolean,
    timeTaken: number,
    waveMultiplier: number,
  ): number;
  calculateWaveBonus(
    waveNumber: number,
    accuracy: number,
    timeBonus: number,
  ): number;
  getTotalScore(): number;
  getScoreBreakdown(): ScoreBreakdown;
  reset(): void;

  // Competency management methods
  initializeCompetencyTable(playerName: string): void;
  updateRating(puzzle: string, isCorrect: boolean, timeTaken: number): number;
  getCompetencyTable(): PuzzleEntry[];
  saveCompetencyData(playerName: string): void;
}
