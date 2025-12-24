/**
 * Defines interfaces for wave-related types, including progress tracking, configuration, special rules, and scoring breakdowns.
 * Ensures type safety for wave system data and game progression logic.
 */
export interface WaveProgress {
  currentWave: number;
  totalWaves: number;
  puzzlesCompleted: number;
  puzzlesRequired: number;
}

export interface WaveTransitionStats {
  accuracy: number;
  timeBonus: number;
  bonus: number;
}

export interface WaveSpecialRule {
  type: 'timePressure' | 'bombStorm' | 'movingTargets' | 'comboRequired';
  parameters: Record<string, any>;
}

export interface WaveConfiguration {
  id: string;
  name: string;
  puzzleCount: number;
  timeLimit: number;
  difficultyMultiplier: number;
  enemySpeedMultiplier: number;
  bombSpawnRate: number;
  specialRules?: WaveSpecialRule[];
  unlockRequirements?: WaveUnlockRequirement;
}

export interface WaveUnlockRequirement {
  minAccuracy: number;
  maxTimePerPuzzle: number;
  minScore: number;
}

export interface ScoreBreakdown {
  puzzleScores: number[];
  waveBonuses: number[];
  totalScore: number;
  waveReached: number;
}
