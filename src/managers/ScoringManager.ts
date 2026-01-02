/**
 * ScoringManager handles score calculation, competency tracking, and player progress.
 * It computes puzzle scores, wave bonuses, and updates competency ratings based on performance.
 * Key methods: calculatePuzzleScore(), calculateWaveBonus(), updateRating(), getScoreBreakdown().
 * Manages persistent storage of competency data and scoring history.
 */

import { IScoringManager, ScoreBreakdown } from '../interfaces/IScoringManager';
import { PuzzleEntry } from './PuzzleManager';
import {
  BASE_SCORE,
  TIME_BONUS_MAX,
  TIME_BONUS_FACTOR,
  WAVE_BONUS_BASE,
  MIN_RATING,
  MAX_RATING,
  TIME_THRESHOLDS,
} from '../constants/game';
import { TimeThreshold } from '../interfaces/ITimeThreshold';
import { StorageService } from '../services/StorageService';
import { initialTable } from '../constants/initialData';

export class ScoringManager implements IScoringManager {
  private puzzleScores: number[] = [];
  private timeBonuses: number[] = [];
  private waveBonuses: number[] = [];
  private currentScore: number;
  private competencyTable: PuzzleEntry[] = [];
  private currentPlayer: string | null = null;

  constructor(initialScore: number = 0) {
    this.currentScore = initialScore;
  }

  // Score calculation methods from ScoringSystem
  calculatePuzzleScore(
    correct: boolean,
    timeTaken: number,
    waveMultiplier: number,
  ): number {
    if (!correct) return 0;

    const timeBonus = Math.max(
      0,
      TIME_BONUS_MAX - Math.floor(timeTaken * TIME_BONUS_FACTOR),
    );
    const score = Math.round((BASE_SCORE + timeBonus) * waveMultiplier);

    this.puzzleScores.push(score);
    this.timeBonuses.push(timeBonus);
    this.currentScore += score;

    return score;
  }

  calculateWaveBonus(
    waveNumber: number,
    accuracy: number,
    timeBonus: number,
  ): number {
    const baseBonus = waveNumber * WAVE_BONUS_BASE;
    const bonus = Math.round(baseBonus * accuracy + timeBonus);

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
      waveReached: 0, // To be set by WaveManager
    };
  }

  getTimeBonuses(): number[] {
    return [...this.timeBonuses];
  }

  reset(): void {
    this.puzzleScores = [];
    this.timeBonuses = [];
    this.waveBonuses = [];
    this.currentScore = 0;
  }

  // Competency management methods from PuzzleManager
  initializeCompetencyTable(playerName: string): void {
    this.currentPlayer = playerName;
    this.competencyTable = StorageService.getCompetencyTable(playerName);
    if (this.competencyTable.length === 0) {
      this.competencyTable = [...initialTable];
    }
  }

  private getTimeThreshold(timeTaken: number): TimeThreshold {
    return (
      TIME_THRESHOLDS.find((threshold) => timeTaken <= threshold.maxTime) ||
      TIME_THRESHOLDS[TIME_THRESHOLDS.length - 1]
    );
  }

  private getCorrectDelta(timeTaken: number): number {
    return this.getTimeThreshold(timeTaken).delta;
  }

  private getIncorrectDelta(currentRating: number): number {
    return currentRating <= 20 ? 8 : 12;
  }

  updateRating(puzzle: string, isCorrect: boolean, timeTaken: number): number {
    const entry = this.competencyTable.find((e) => e.puzzle === puzzle)!;
    const delta = isCorrect
      ? this.getCorrectDelta(timeTaken)
      : this.getIncorrectDelta(entry.userRating);
    entry.userRating = Math.min(
      MAX_RATING,
      Math.max(MIN_RATING, entry.userRating + delta),
    );
    return delta;
  }

  getCompetencyTable(): PuzzleEntry[] {
    return [...this.competencyTable];
  }

  saveCompetencyData(playerName: string): void {
    if (this.competencyTable.length > 0) {
      StorageService.saveCompetencyTable(playerName, this.competencyTable);
    }
  }

  // Additional utility methods
  getTimeTakenColor(timeTaken: number): string {
    return this.getTimeThreshold(timeTaken).color;
  }
}
