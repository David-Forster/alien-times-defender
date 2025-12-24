/**
 * PuzzleManager handles puzzle selection and competency tracking.
 * It manages adaptive puzzle selection, rating updates, and answer recording.
 * Key methods: loadData(), selectPuzzlesAdaptive(), updateRating(), recordAnswer(), getCurrentPuzzle().
 * Uses player data to provide personalized difficulty and progress tracking.
 */

import { initialTable } from '../constants/initialData';
import {
  GAME_LENGTH,
  EARLY_SESSION_THRESHOLD,
  MIN_RATING,
  MAX_RATING,
  TIME_THRESHOLDS,
  GameMode,
} from '../constants/game';
import { TimeThreshold } from '../interfaces/ITimeThreshold';
import { getActivePlayer } from '../utils/player';
import { StorageService } from '../services/StorageService';
import { WaveConfiguration } from './WaveManager';

export type PuzzleEntry = {
  puzzle: string;
  rating: number;
  userRating: number;
};

export class PuzzleManager {
  competencyTable: PuzzleEntry[];
  playCount: number;
  puzzles: PuzzleEntry[];
  currentIndex: number;
  deltas: number[];
  times: number[];
  correctness: boolean[];
  answerHistory: { puzzle: string; time: number; correct: boolean }[];
  player: string | null = null;

  constructor() {
    this.competencyTable = [];
    this.playCount = 0;
    this.puzzles = [];
    this.currentIndex = 0;
    this.deltas = [];
    this.times = [];
    this.correctness = [];
    this.answerHistory = [];
  }

  loadData(gameMode: GameMode = 'classic', waveConfigs?: WaveConfiguration[]) {
    const player = getActivePlayer();
    if (!player) throw new Error('No active player');
    this.player = player;

    this.competencyTable = StorageService.getCompetencyTable(player);
    if (this.competencyTable.length === 0) {
      this.competencyTable = [...initialTable];
    }
    this.answerHistory = StorageService.getAnswerHistory(player);
    this.playCount = StorageService.getPlayCount(player);
    this.playCount++;
    StorageService.savePlayCount(player, this.playCount);

    this.puzzles = [];

    // Calculate total puzzles based on game mode
    const totalPuzzles =
      gameMode === 'waveChallenge' && waveConfigs
        ? waveConfigs.reduce((sum, config) => sum + config.puzzleCount, 0)
        : GAME_LENGTH;

    if (this.playCount <= EARLY_SESSION_THRESHOLD) {
      this.puzzles = this.shuffle([...this.competencyTable]).slice(
        0,
        totalPuzzles,
      );
    } else {
      this.puzzles = this.selectPuzzlesAdaptive(
        this.competencyTable,
        totalPuzzles,
      );
    }

    this.deltas = [];
    this.times = [];
    this.correctness = [];
    this.currentIndex = 0;

    return true;
  }

  private pulloutRandomItem(candidates: PuzzleEntry[]) {
    const idx = Math.floor(Math.random() * candidates.length);
    return candidates.splice(idx, 1)[0];
  }

  private selectPuzzlesAdaptive(
    competencyTable: PuzzleEntry[],
    gameLength: number,
  ): PuzzleEntry[] {
    const candidates = [...competencyTable];
    const selected: PuzzleEntry[] = [];

    const nearMastery = candidates
      .filter((p) => p.userRating >= 6 && p.userRating <= 15)
      .sort((a, b) => a.userRating - b.userRating);

    const weak = candidates
      .filter((p) => p.userRating > 30)
      .sort((a, b) => b.userRating - a.userRating);

    while (selected.length < gameLength) {
      if (selected.length < gameLength * 0.7 && nearMastery.length > 0) {
        selected.push(this.pulloutRandomItem(nearMastery));
        continue;
      }

      if (selected.length < gameLength * 0.9 && weak.length > 0) {
        selected.push(this.pulloutRandomItem(weak));
        continue;
      }

      const remaining = candidates.filter((c) => !selected.includes(c));
      if (remaining.length === 0) {
        break;
      }

      selected.push(this.pulloutRandomItem(remaining));
    }

    return selected;
  }

  private getTimeThreshold(timeTaken: number): TimeThreshold {
    return (
      TIME_THRESHOLDS.find((threshold) => timeTaken <= threshold.maxTime) ||
      TIME_THRESHOLDS[TIME_THRESHOLDS.length - 1]
    );
  }

  getCorrectDelta(timeTaken: number): number {
    return this.getTimeThreshold(timeTaken).delta;
  }

  getTimeTakenColor(timeTaken: number): string {
    return this.getTimeThreshold(timeTaken).color;
  }

  getIncorrectDelta(currentRating: number): number {
    return currentRating <= 20 ? 8 : 12;
  }

  updateRating(puzzle: string, isCorrect: boolean, timeTaken: number) {
    const entry = this.competencyTable.find((e) => e.puzzle === puzzle)!;
    const oldRating = entry.userRating;
    const delta = isCorrect
      ? this.getCorrectDelta(timeTaken)
      : this.getIncorrectDelta(entry.userRating);
    entry.userRating = Math.min(
      MAX_RATING,
      Math.max(MIN_RATING, entry.userRating + delta),
    );
    this.deltas.push(entry.userRating - oldRating);
    return delta;
  }

  recordAnswer(puzzle: string, time: number, correct: boolean) {
    this.times.push(time);
    this.correctness.push(correct);
    this.answerHistory.push({ puzzle, time, correct });
    if (this.answerHistory.length > 50) this.answerHistory.shift();
    if (this.player) {
      StorageService.saveAnswerHistory(this.player, this.answerHistory);
      StorageService.saveCompetencyTable(this.player, this.competencyTable);
    }
  }

  getCurrentPuzzle(): PuzzleEntry {
    return this.puzzles[this.currentIndex];
  }

  nextPuzzle(): boolean {
    this.currentIndex++;
    return this.currentIndex < this.puzzles.length;
  }

  getProgress(): { current: number; total: number } {
    return { current: this.currentIndex + 1, total: GAME_LENGTH };
  }

  private calculateAverageRating(): number {
    if (this.competencyTable.length === 0) return 0;
    const sum = this.competencyTable.reduce(
      (acc, entry) => acc + entry.userRating,
      0,
    );
    return sum / this.competencyTable.length;
  }

  selectPuzzlesForWave(waveConfig: WaveConfiguration): PuzzleEntry[] {
    const { difficultyMultiplier } = waveConfig;
    const targetDifficulty =
      this.calculateAverageRating() * difficultyMultiplier;

    // Select puzzles appropriate for wave difficulty
    return this.selectPuzzlesByDifficulty(
      targetDifficulty,
      waveConfig.puzzleCount,
    );
  }

  private selectPuzzlesByDifficulty(
    targetDifficulty: number,
    count: number,
  ): PuzzleEntry[] {
    // Implementation for difficulty-based selection
    const candidates = this.competencyTable.filter(
      (p) => Math.abs(p.userRating - targetDifficulty) < 20,
    );

    return this.shuffle(candidates).slice(0, count);
  }

  private shuffle(array: any[]): any[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
}
