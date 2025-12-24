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
