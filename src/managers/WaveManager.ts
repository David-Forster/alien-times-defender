/**
 * WaveManager handles wave progression and configuration management.
 * It tracks current wave state, manages wave transitions, and provides wave-specific settings.
 * Key methods: isWaveComplete(), nextWave(), getWaveProgress(), incrementPuzzleCount().
 * Manages wave configurations including difficulty, time limits, and special rules.
 */

import { GameMode } from '../constants/game';
import { IScoringManager } from '../interfaces/IScoringManager';

export interface WaveConfiguration {
  id: string;
  name: string;
  puzzleCount: number;
  timeLimit: number; // seconds
  difficultyMultiplier: number;
  enemySpeedMultiplier: number;
  bombSpawnRate: number; // bombs per second
  specialRules?: WaveSpecialRule[];
  unlockRequirements?: WaveUnlockRequirement;
}

interface WaveSpecialRule {
  type: 'timePressure' | 'bombStorm' | 'movingTargets' | 'comboRequired';
  parameters: Record<string, any>;
}

interface WaveUnlockRequirement {
  minAccuracy: number;
  maxTimePerPuzzle: number;
  minScore: number;
}

interface WaveProgress {
  currentWave: number;
  totalWaves: number;
  puzzlesCompleted: number;
  puzzlesRequired: number;
}

export interface IWaveManager {
  currentWave: number;
  totalWaves: number;
  waveConfig: WaveConfiguration;
  puzzlesCompletedInWave: number;
  isBonusWave: boolean;
  isLifeLossDisabled: boolean;
  isWaveComplete(): boolean;
  incrementPuzzleCount(): void;
  nextWave(): boolean;
  hasMoreWaves(): boolean;
  getWaveProgress(): WaveProgress;
  reset(): void;
}

export class WaveManager implements IWaveManager {
  private waveConfigs: WaveConfiguration[];
  private currentWaveIndex: number;
  puzzlesCompletedInWave: number;
  private scoringManager: IScoringManager;
  private gameMode: GameMode;

  constructor(
    waveConfigs: WaveConfiguration[],
    scoringManager: IScoringManager,
    initialWaveIndex: number = 0,
    gameMode: GameMode = 'classic',
  ) {
    this.waveConfigs = waveConfigs;
    this.scoringManager = scoringManager;
    this.currentWaveIndex = initialWaveIndex;
    this.puzzlesCompletedInWave = 0;
    this.gameMode = gameMode;
  }

  get currentWave(): number {
    return this.currentWaveIndex + 1;
  }

  get totalWaves(): number {
    return this.waveConfigs.length;
  }

  get waveConfig(): WaveConfiguration {
    return this.waveConfigs[this.currentWaveIndex];
  }

  get isBonusWave(): boolean {
    // Bonus waves start at wave 3 and repeat every 4th wave thereafter
    return this.currentWave >= 3 && (this.currentWave - 3) % 4 === 0;
  }

  get isLifeLossDisabled(): boolean {
    return this.isBonusWave;
  }

  isWaveComplete(): boolean {
    return this.puzzlesCompletedInWave >= this.waveConfig.puzzleCount;
  }

  incrementPuzzleCount(): void {
    this.puzzlesCompletedInWave++;
  }

  nextWave(): boolean {
    if (this.currentWaveIndex < this.waveConfigs.length - 1) {
      this.currentWaveIndex++;
      this.puzzlesCompletedInWave = 0;
      return true;
    }
    return false;
  }

  hasMoreWaves(): boolean {
    return this.currentWaveIndex < this.waveConfigs.length - 1;
  }

  getWaveProgress(): WaveProgress {
    return {
      currentWave: this.currentWave,
      totalWaves: this.totalWaves,
      puzzlesCompleted: this.puzzlesCompletedInWave,
      puzzlesRequired: this.waveConfig.puzzleCount,
    };
  }

  reset(): void {
    this.currentWaveIndex = 0;
    this.puzzlesCompletedInWave = 0;
  }
}

export const SINGLE_WAVE_CONFIG: WaveConfiguration[] = [
  {
    id: 'single-wave',
    name: 'Classic Mode',
    puzzleCount: 4,
    timeLimit: 25,
    difficultyMultiplier: 1.0,
    enemySpeedMultiplier: 1.0,
    bombSpawnRate: 0.5,
  },
];

export const DEFAULT_WAVE_CONFIGS: WaveConfiguration[] = [
  {
    id: 'wave1',
    name: 'Wave 1: Getting Started',
    puzzleCount: 3,
    timeLimit: 25,
    difficultyMultiplier: 1.0,
    enemySpeedMultiplier: 1.0,
    bombSpawnRate: 0.5,
  },
  {
    id: 'wave2',
    name: 'Wave 2: Building Momentum',
    puzzleCount: 4,
    timeLimit: 20,
    difficultyMultiplier: 1.2,
    enemySpeedMultiplier: 1.1,
    bombSpawnRate: 0.7,
  },
  {
    id: 'wave3',
    name: 'Wave 3: Rising Challenge',
    puzzleCount: 6,
    timeLimit: 15,
    difficultyMultiplier: 1.4,
    enemySpeedMultiplier: 1.2,
    bombSpawnRate: 0.9,
    specialRules: [{ type: 'timePressure', parameters: { warningAt: 15 } }],
  },
  {
    id: 'wave4',
    name: 'Wave 4: Master Level',
    puzzleCount: 15,
    timeLimit: 10,
    difficultyMultiplier: 1.6,
    enemySpeedMultiplier: 1.3,
    bombSpawnRate: 1.1,
    specialRules: [
      { type: 'bombStorm', parameters: { interval: 30, duration: 5 } },
    ],
  },
  {
    id: 'wave5',
    name: 'Wave 5: Ultimate Challenge',
    puzzleCount: 20,
    timeLimit: 5,
    difficultyMultiplier: 2.0,
    enemySpeedMultiplier: 1.5,
    bombSpawnRate: 1.3,
    specialRules: [
      { type: 'movingTargets', parameters: { speed: 50 } },
      { type: 'comboRequired', parameters: { required: 3 } },
    ],
  },
];
