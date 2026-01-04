/**
 * Wave configuration module.
 * Defines settings for each wave in the wave challenge mode, including difficulty and rules.
 * Key exports: DEFAULT_WAVE_CONFIGS.
 * Role: Configures progressive challenges for wave-based gameplay.
 */

import { WaveConfiguration } from '../interfaces/IWaveTypes';

// Default wave configurations
export const DEFAULT_WAVE_CONFIGS: WaveConfiguration[] = [
  {
    id: 'wave1',
    name: 'Wave 1: Getting Started',
    puzzleCount: 8,
    timeLimit: 25,
    difficultyMultiplier: 1.0,
    enemySpeedMultiplier: 1.0,
    bombSpawnRate: 0.5,
  },
  {
    id: 'wave2',
    name: 'Wave 2: Building Momentum',
    puzzleCount: 10,
    timeLimit: 22,
    difficultyMultiplier: 1.2,
    enemySpeedMultiplier: 1.1,
    bombSpawnRate: 0.7,
  },
  {
    id: 'wave3',
    name: 'Wave 3: Rising Challenge',
    puzzleCount: 12,
    timeLimit: 20,
    difficultyMultiplier: 1.4,
    enemySpeedMultiplier: 1.2,
    bombSpawnRate: 0.9,
    specialRules: [{ type: 'timePressure', parameters: { warningAt: 15 } }],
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
      { type: 'bombStorm', parameters: { interval: 30, duration: 5 } },
    ],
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
      { type: 'comboRequired', parameters: { required: 3 } },
    ],
  },
];

// Bonus wave configuration
export const BONUS_WAVE_CONFIG = {
  totalShips: 20,
  formations: [
    {
      id: 'formation1',
      shipCount: 4,
      path: 'sweepLeft',
      entryPoint: 'topLeft',
      onScreenTime: 10, // seconds
    },
    {
      id: 'formation2',
      shipCount: 5,
      path: 'sweepRight',
      entryPoint: 'topRight',
      onScreenTime: 12,
    },
    {
      id: 'formation3',
      shipCount: 6,
      path: 'doubleDive',
      entryPoint: 'topCenter',
      onScreenTime: 15,
    },
    {
      id: 'formation4',
      shipCount: 5,
      path: 'longSweep',
      entryPoint: 'topLeft',
      onScreenTime: 18,
    },
  ],
  scoring: {
    pointsPerShip: 100,
    formationBonusMultiplier: 1, // 100 points per ship in formation
    waveCompletionBonus: 5000,
  },
  timing: {
    formationInterval: 2, // seconds between formations
  },
};
