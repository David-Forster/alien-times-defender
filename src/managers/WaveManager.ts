interface WaveConfiguration {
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

interface IScoringSystem {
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

interface IWaveManager {
  currentWave: number;
  totalWaves: number;
  waveConfig: WaveConfiguration;
  isWaveComplete(): boolean;
  nextWave(): boolean;
  getWaveProgress(): WaveProgress;
  reset(): void;
}

class WaveManager implements IWaveManager {
  private waveConfigs: WaveConfiguration[];
  private currentWaveIndex: number;
  private puzzlesCompletedInWave: number;
  private scoringSystem: IScoringSystem;

  constructor(waveConfigs: WaveConfiguration[], scoringSystem: IScoringSystem) {
    this.waveConfigs = waveConfigs;
    this.scoringSystem = scoringSystem;
    this.currentWaveIndex = 0;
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

  isWaveComplete(): boolean {
    return this.puzzlesCompletedInWave >= this.waveConfig.puzzleCount;
  }

  nextWave(): boolean {
    if (this.currentWaveIndex < this.waveConfigs.length - 1) {
      this.currentWaveIndex++;
      this.puzzlesCompletedInWave = 0;
      return true;
    }
    return false;
  }

  getWaveProgress(): WaveProgress {
    return {
      currentWave: this.currentWave,
      totalWaves: this.totalWaves,
      puzzlesCompleted: this.puzzlesCompletedInWave,
      puzzlesRequired: this.waveConfig.puzzleCount
    };
  }

  reset(): void {
    this.currentWaveIndex = 0;
    this.puzzlesCompletedInWave = 0;
  }
}