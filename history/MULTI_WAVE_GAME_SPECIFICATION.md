# Multi-Wave Game Architecture Specification

## Overview

This specification outlines the refactoring of the current single-wave math mastery game to support multiple waves with progressive difficulty, point scoring, and high score tracking while maintaining backward compatibility.

## System Separation: Competency vs High Score

The multi-wave architecture introduces two distinct scoring systems that serve different purposes and operate independently:

### Competency System (Learning Focus)
- **Purpose**: Educational progression tracking for multiplication table mastery
- **Mechanism**: Adaptive difficulty adjustment based on answer accuracy and response time
- **Data Storage**: Player-specific competency table in localStorage (keys: `player_{name}_competencyTable`, `player_{name}_answerHistory`, `player_{name}_playCount`)
- **Impact**: Directly affects puzzle selection and difficulty scaling for personalized learning
- **Persistence**: Survives across game sessions and wave modes

### High Score System (Gamification Focus)
- **Purpose**: Motivational competition and replayability through achievement-based scoring
- **Mechanism**: Point accumulation with bonuses for speed, accuracy, wave progression, and special conditions
- **Data Storage**: Global high score leaderboard in localStorage (key: `mathMaster_highScores`)
- **Impact**: Purely cosmetic - does not affect learning progression or puzzle difficulty
- **Persistence**: Session-based scores with optional leaderboard submission

### Key Independence Principles
- **No Interference**: Competency ratings never affect high score calculations, and vice versa
- **Separate Managers**: `PuzzleManager` handles competency; `ScoringSystem` + `HighScoreManager` handle points
- **Parallel Operation**: Both systems run simultaneously without data sharing or dependencies
- **Optional Participation**: Players can engage with either system independently or both together

## Current Architecture Analysis

### Single-Wave Game Loop
- **Session Structure**: Single session of 10 puzzles (GAME_LENGTH = 10)
- **Puzzle Selection**:
  - Sessions 1-3: Random selection from competency table
  - Later sessions: Adaptive selection (70% near-mastery, 20% weak areas, 10% random)
- **Game Flow**:
  - 3 lives system
  - 25-second timer per puzzle
  - Correct: Fire missile, gain rating points
  - Incorrect/Timeout: Lose life, puzzle ship swoops
- **End Conditions**: Complete 10 puzzles OR lose all lives
- **Scoring**: Competency-based rating system only

### Key Managers
- **PuzzleManager**: Puzzle selection, competency tracking, rating updates
- **GameMechanics**: Physics, collisions, explosions, lives management
- **InputHandler**: User input, answer submission, puzzle progression
- **UIManager**: UI elements, timers, visual feedback

## Multi-Wave Architecture Design

### Core Concepts

#### Waves
- Replace single session with multiple sequential waves
- Each wave has configurable parameters and increasing difficulty
- Wave progression unlocks next wave upon completion

#### Wave Configuration System
- Extensible configuration objects defining wave behavior
- Support for different wave types and difficulty scaling
- JSON-based configuration for easy modification

#### Progressive Difficulty
- Time limits decrease per wave
- Puzzle complexity increases
- Enemy behaviors become more aggressive
- Lives may increase or special abilities unlock

#### Point Scoring System
- Traditional points with wave multipliers
- Bonus points for speed, accuracy, combos
- Wave completion bonuses

#### High Score Tracking
- Persistent high score storage per player
- Score breakdown (points, waves completed, time)
- Leaderboard functionality

### New Components

#### 1. WaveManager (`src/managers/WaveManager.ts`)

```typescript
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
```

#### 2. WaveConfiguration System

```typescript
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
```

#### 3. Scoring System (`src/managers/ScoringSystem.ts`)

```typescript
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

class ScoringSystem implements IScoringSystem {
  private puzzleScores: number[] = [];
  private waveBonuses: number[] = [];
  private currentScore: number = 0;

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
```

#### 4. High Score Manager (`src/managers/HighScoreManager.ts`)

```typescript
interface HighScoreEntry {
  playerName: string;
  score: number;
  wavesCompleted: number;
  accuracy: number;
  averageTime: number;
  date: Date;
}

interface IHighScoreManager {
  submitScore(entry: Omit<HighScoreEntry, 'date'>): Promise<boolean>;
  getTopScores(limit?: number): HighScoreEntry[];
  getPlayerBest(playerName: string): HighScoreEntry | null;
  isNewHighScore(score: number): boolean;
}

class HighScoreManager implements IHighScoreManager {
  private readonly MAX_SCORES = 10;
  private storageKey = 'mathMaster_highScores';

  async submitScore(entry: Omit<HighScoreEntry, 'date'>): Promise<boolean> {
    const scores = this.getStoredScores();
    const newEntry: HighScoreEntry = { ...entry, date: new Date() };

    scores.push(newEntry);
    scores.sort((a, b) => b.score - a.score);

    if (scores.length > this.MAX_SCORES) {
      scores.splice(this.MAX_SCORES);
    }

    localStorage.setItem(this.storageKey, JSON.stringify(scores));
    return scores.includes(newEntry);
  }

  getTopScores(limit: number = this.MAX_SCORES): HighScoreEntry[] {
    return this.getStoredScores().slice(0, limit);
  }

  getPlayerBest(playerName: string): HighScoreEntry | null {
    const scores = this.getStoredScores();
    const playerScores = scores.filter(s => s.playerName === playerName);
    return playerScores.length > 0 ? playerScores[0] : null;
  }

  isNewHighScore(score: number): boolean {
    const scores = this.getStoredScores();
    if (scores.length < this.MAX_SCORES) return true;
    return score > scores[scores.length - 1].score;
  }

  private getStoredScores(): HighScoreEntry[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return [];

      const parsed = JSON.parse(stored);
      return parsed.map((entry: any) => ({
        ...entry,
        date: new Date(entry.date)
      }));
    } catch {
      return [];
    }
  }
}
```

### Modified Components

#### 1. Updated GameMechanics Interface

```typescript
interface IGameMechanics {
  // ... existing methods ...
  waveConfig: WaveConfiguration;
  scoringSystem: IScoringSystem;
  onWaveComplete?: (waveNumber: number, score: number) => void;
  onGameComplete?: (finalScore: number, wavesCompleted: number) => void;
}
```

#### 2. Enhanced PuzzleManager

```typescript
class PuzzleManager {
  // ... existing methods ...

  // New method for wave-based puzzle selection
  selectPuzzlesForWave(waveConfig: WaveConfiguration): PuzzleEntry[] {
    const { difficultyMultiplier } = waveConfig;
    const targetDifficulty = this.calculateAverageRating() * difficultyMultiplier;

    // Select puzzles appropriate for wave difficulty
    return this.selectPuzzlesByDifficulty(targetDifficulty, waveConfig.puzzleCount);
  }

  private selectPuzzlesByDifficulty(targetDifficulty: number, count: number): PuzzleEntry[] {
    // Implementation for difficulty-based selection
    const candidates = this.competencyTable.filter(p =>
      Math.abs(p.userRating - targetDifficulty) < 20
    );

    return this.shuffle(candidates).slice(0, count);
  }
}
```

#### 3. Updated InputHandler

```typescript
class InputHandler implements IInputHandler {
  // ... existing methods ...

  private waveManager: IWaveManager;
  private scoringSystem: IScoringSystem;

  submitAnswer() {
    // ... existing logic ...

    const waveMultiplier = this.waveManager.waveConfig.difficultyMultiplier;
    const puzzleScore = this.scoringSystem.calculatePuzzleScore(
      isCorrect,
      timeTaken,
      waveMultiplier
    );

    // Update UI with score
    this.uiManager.showPuzzleScore(puzzleScore);

    // Check wave completion
    if (this.puzzleManager.nextPuzzle()) {
      this.presentPuzzle();
    } else {
      this.completeWave();
    }
  }

  private completeWave() {
    const waveNumber = this.waveManager.currentWave;
    const waveBonus = this.scoringSystem.calculateWaveBonus(
      waveNumber,
      this.calculateWaveAccuracy(),
      this.calculateTimeBonus()
    );

    this.uiManager.showWaveComplete(waveNumber, waveBonus);

    if (this.waveManager.nextWave()) {
      this.startNextWave();
    } else {
      this.completeGame();
    }
  }
}
```

### Default Wave Configurations

```typescript
const DEFAULT_WAVE_CONFIGS: WaveConfiguration[] = [
  {
    id: 'wave1',
    name: 'Wave 1: Getting Started',
    puzzleCount: 8,
    timeLimit: 25,
    difficultyMultiplier: 1.0,
    enemySpeedMultiplier: 1.0,
    bombSpawnRate: 0.5
  },
  {
    id: 'wave2',
    name: 'Wave 2: Building Momentum',
    puzzleCount: 10,
    timeLimit: 22,
    difficultyMultiplier: 1.2,
    enemySpeedMultiplier: 1.1,
    bombSpawnRate: 0.7
  },
  {
    id: 'wave3',
    name: 'Wave 3: Rising Challenge',
    puzzleCount: 12,
    timeLimit: 20,
    difficultyMultiplier: 1.4,
    enemySpeedMultiplier: 1.2,
    bombSpawnRate: 0.9,
    specialRules: [{ type: 'timePressure', parameters: { warningAt: 15 } }]
  },
  {
    id: 'wave4',
    name: 'Wave 4: Master Level',
    puzzleCount: 15,
    timeLimit: 18,
    difficultyMultiplier: 1.6,
    enemySpeedMultiplier: 1.3,
    bombSpawnRate: 1.1,
    specialRules: [
      { type: 'bombStorm', parameters: { interval: 30, duration: 5 } }
    ]
  },
  {
    id: 'wave5',
    name: 'Wave 5: Ultimate Challenge',
    puzzleCount: 20,
    timeLimit: 16,
    difficultyMultiplier: 2.0,
    enemySpeedMultiplier: 1.5,
    bombSpawnRate: 1.3,
    specialRules: [
      { type: 'movingTargets', parameters: { speed: 50 } },
      { type: 'comboRequired', parameters: { required: 3 } }
    ]
  }
];
```

### Integration Points

#### Data Flow Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   PlayScene     │────│   WaveManager    │────│ ScoringSystem   │
│                 │    │                  │    │                 │
│ - Initializes   │    │ - Wave state     │    │ - Point calc    │
│ - Coordinates   │    │ - Progression    │    │ - Bonuses       │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  InputHandler   │────│  PuzzleManager   │────│ HighScoreMgr    │
│                 │    │                  │    │                 │
│ - Answer proc   │    │ - Puzzle select  │    │ - Persistence   │
│ - Wave trans    │    │ - Competency     │    │ - Leaderboard   │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│ GameMechanics   │────│   UIManager      │────│  SummaryScene   │
│                 │    │                  │    │                 │
│ - Physics       │    │ - UI updates     │    │ - Final scores  │
│ - Collisions    │    │ - Wave display   │    │ - High scores   │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

#### Key Integration Changes

1. **PlayScene.create()**: Initialize WaveManager, ScoringSystem, HighScoreManager
2. **InputHandler**: Integrate wave completion logic and scoring
3. **GameMechanics**: Wave-aware enemy behaviors and special rules
4. **UIManager**: Add wave progress, score display, wave transition screens
5. **SummaryScene**: Enhanced with high score submission and wave statistics

### End Game Conditions

#### Victory Conditions
- Complete all waves in the configuration
- Maintain at least 1 life through final wave
- Automatic high score submission

#### Defeat Conditions
- Lose all lives before completing current wave
- Timeout on final wave without completion
- Score saved but marked as incomplete

#### Wave Transition
- Brief intermission screen showing wave stats
- Life refill option (configurable per wave)
- Continue/cancel prompt

### Backward Compatibility

- Single-wave mode remains default for existing players
- Wave system is opt-in via configuration
- All existing interfaces extended, not replaced
- **Competency system operates independently** - existing learning mechanics unchanged
- **High score system is additive** - does not replace or modify competency tracking
- Both systems coexist without interference or data dependencies

### Extension Points

#### Custom Wave Types
- Implement `IWaveBehavior` for special wave mechanics
- Configuration-driven behavior activation
- Easy addition of new wave types

#### Scoring Modifiers
- Time-based multipliers
- Accuracy bonuses
- Combo systems
- Achievement-based scoring

#### UI Customization
- Wave-specific backgrounds
- Dynamic difficulty indicators
- Progress visualizations
- Achievement notifications

This specification provides a solid foundation for implementing multiple waves while maintaining the game's core mechanics and allowing for extensive future customization.