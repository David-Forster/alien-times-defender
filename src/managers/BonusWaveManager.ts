/**
 * BonusWaveManager handles bonus wave rounds in wave challenge mode.
 * Manages bonus wave state, scoring, and coordination with formation and puzzle ship managers.
 * Key methods: startBonusWave(), endBonusWave(), handleSolution(), getScore().
 */

import { IBonusWaveConfig } from '../interfaces/IBonusWaveConfig';
import { IScoringManager } from '../interfaces/IScoringManager';
import { IPuzzleShipManager } from './PuzzleShipManager';

export interface IBonusWaveManager {
  isActive: boolean;
  totalShipsDestroyed: number;
  formationsCompleted: number;
  shouldStartBonusWave(currentWave: number): boolean;
  startBonusWave(
    config: IBonusWaveConfig,
    puzzleShipManager: IPuzzleShipManager,
  ): void;
  endBonusWave(): void;
  handleSolution(solution: number): boolean;
  getCurrentScore(): number;
  isWaveComplete(): boolean;
  onFormationCompleted(isFullyCompleted: boolean, shipCount?: number): void;
  reset(): void;
}

export class BonusWaveManager implements IBonusWaveManager {
  private config: IBonusWaveConfig | null = null;
  private startTime: number = 0;
  private endTime: number = 0;
  private score: number = 0;
  private shipsDestroyed: number = 0;
  private formationsCompletedCount: number = 0;
  private scoringManager: IScoringManager;
  private puzzleShipManager: IPuzzleShipManager | null = null;

  constructor(scoringManager: IScoringManager) {
    this.scoringManager = scoringManager;
  }

  get isActive(): boolean {
    return this.config !== null;
  }

  get totalShipsDestroyed(): number {
    return this.shipsDestroyed;
  }

  get formationsCompleted(): number {
    return this.formationsCompletedCount;
  }

  shouldStartBonusWave(currentWave: number): boolean {
    // Bonus waves start at wave 3 and repeat every 4th wave thereafter
    return currentWave >= 3 && (currentWave - 3) % 4 === 0;
  }

  startBonusWave(
    config: IBonusWaveConfig,
    puzzleShipManager: IPuzzleShipManager,
  ): void {
    this.config = config;
    this.puzzleShipManager = puzzleShipManager;
    this.startTime = Date.now();
    this.score = 0;
    this.shipsDestroyed = 0;
    this.formationsCompletedCount = 0;
    // TODO: Initialize formation spawning logic
  }

  endBonusWave(): void {
    this.endTime = Date.now();
    // Award wave completion bonus if all ships were destroyed
    if (this.config && this.shipsDestroyed >= this.config.totalShips) {
      this.score += this.config.scoring.waveCompletionBonus;
    }
    this.config = null;
  }

  handleSolution(solution: number): boolean {
    if (!this.isActive || !this.puzzleShipManager) return false;

    const destroyed = this.puzzleShipManager.handlePuzzleSolution(solution);
    if (destroyed) {
      this.shipsDestroyed++;
      // Calculate score based on time since wave start
      const timeTaken = (Date.now() - this.startTime) / 1000;
      const shipScore = this.scoringManager.calculatePuzzleScore(
        true,
        timeTaken,
        1,
      ); // Use base multiplier for bonus ships
      this.score += shipScore;
    }
    return destroyed;
  }

  getCurrentScore(): number {
    return this.score;
  }

  isWaveComplete(): boolean {
    return (
      this.isActive && this.shipsDestroyed >= (this.config?.totalShips || 0)
    );
  }

  onFormationCompleted(isFullyCompleted: boolean, shipCount: number = 4): void {
    if (!this.isActive || !this.config) return;

    if (isFullyCompleted) {
      // Calculate formation bonus: formationBonusMultiplier * pointsPerShip * shipCount
      const formationBonus =
        this.config.scoring.formationBonusMultiplier *
        this.config.scoring.pointsPerShip *
        shipCount;
      this.score += formationBonus;
      this.formationsCompletedCount++;
    }
  }

  reset(): void {
    this.config = null;
    this.puzzleShipManager = null;
    this.startTime = 0;
    this.endTime = 0;
    this.score = 0;
    this.shipsDestroyed = 0;
    this.formationsCompletedCount = 0;
  }
}
