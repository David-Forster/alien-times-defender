/**
 * Defines the interface for scoring management, handling score calculations, wave bonuses, and competency tracking.
 * Ensures consistent scoring logic and player progress evaluation.
 */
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
  getTimeBonuses(): number[];
  reset(): void;

  // Competency management methods
  initializeCompetencyTable(playerName: string): void;
  updateRating(puzzle: string, isCorrect: boolean, timeTaken: number): number;
  getCompetencyTable(): PuzzleEntry[];
  saveCompetencyData(playerName: string): void;
}
