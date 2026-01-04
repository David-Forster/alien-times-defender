/**
 * Core game constants module.
 * Defines timing, UI, scoring, and gameplay parameters used across the application.
 * Key exports: GAME_LENGTH, TIME_THRESHOLDS, GameMode, etc.
 * Role: Centralizes configuration to maintain consistency and avoid magic numbers.
 */

import { TimeThreshold } from '../interfaces/ITimeThreshold';

// Game constants
export const GAME_LENGTH = 4;
export const EARLY_SESSION_THRESHOLD = 3;
export const TIMER_DELAY_MS = 25000;
export const TIMER_BAR_WIDTH = 400;
export const TIMER_BAR_HEIGHT = 5;
export const TIMER_BAR_COLOR = 0x00ff00;
export const PUZZLE_FONT_SIZE = '48px';
export const INPUT_FONT_SIZE = '128px';
export const FEEDBACK_FONT_SIZE = '24px';
export const SCREEN_CENTER_X = 400;
export const PUZZLE_Y = 200;
export const INPUT_Y = 300;
export const TIMER_BAR_Y = 570;
export const FEEDBACK_Y = 500;
export const MIN_RATING = 1;
export const MAX_RATING = 100;
export const CORRECT_FEEDBACK_DELAY_MS = 1500;
export const INCORRECT_FEEDBACK_DELAY_MS = 3000;
export const TIMEOUT_TIME = 25;

// Time-based performance thresholds (ordered by increasing time)
export const TIME_THRESHOLDS: TimeThreshold[] = [
  { maxTime: 2.0, delta: -8, color: 'green' },
  { maxTime: 3.0, delta: -6, color: 'lime' },
  { maxTime: 5.0, delta: -4, color: 'yellow' },
  { maxTime: 10.0, delta: -2, color: 'orange' },
  { maxTime: Infinity, delta: -1, color: 'red' }, // Default for times > 10.0
];

// Mastery constants
export const MASTERY_TARGET = 100;
export const MASTERY_THRESHOLD_FAST = 3.0; // seconds for "fast"
export const MASTERY_THRESHOLD_ACCURACY = 0.98; // 98% correct in recent history

// UX Improvement Constants
export const GT_X = 400; // Gun Turret X position (center)
export const GT_Y = 530; // Gun Turret Y position (bottom)
export const PS_START_Y = 100; // Puzzle Ship initial Y
export const PS_MOVE_SPEED = 50; // pixels per second for erratic movement
export const MISSILE_SPEED = 1200; // pixels per second
export const SWOOP_SPEED = 200; // pixels per second for timeout swoop
export const LIVES_COUNT = 3;
export const LIFE_ICON_SIZE = 32;
export const LIFE_ICON_SPACING = 40;
export const PROGRESS_X = 750;
export const PROGRESS_Y = 30;

// Explosion variations based on time
export const EXPLOSION_INSTANT_DURATION = 500; // ms
export const EXPLOSION_INSTANT_PARTICLES = 50;
export const EXPLOSION_INSTANT_COLOR = 0xffffff; // bright white
export const EXPLOSION_VERY_FAST_DURATION = 600;
export const EXPLOSION_VERY_FAST_PARTICLES = 40;
export const EXPLOSION_VERY_FAST_COLOR = 0xffff00; // yellow
export const EXPLOSION_FAST_DURATION = 700;
export const EXPLOSION_FAST_PARTICLES = 30;
export const EXPLOSION_FAST_COLOR = 0xffa500; // orange
export const EXPLOSION_MEDIUM_DURATION = 800;
export const EXPLOSION_MEDIUM_PARTICLES = 20;
export const EXPLOSION_MEDIUM_COLOR = 0xff4500; // red-orange
export const EXPLOSION_SLOW_DURATION = 1000;
export const EXPLOSION_SLOW_PARTICLES = 10;
export const EXPLOSION_SLOW_COLOR = 0x8b0000; // dark red

// Overheat explosion (incorrect answer)
export const OVERHEAT_DURATION = 600;
export const OVERHEAT_PARTICLES = 30;
export const OVERHEAT_COLOR = 0xff0000; // red

// Collision explosion (timeout)
export const COLLISION_DURATION = 800;
export const COLLISION_PARTICLES = 40;
export const COLLISION_COLOR = 0xff4500; // orange-red

// Scoring constants
export const BASE_SCORE = 1000;
export const TIME_BONUS_MAX = 500;
export const TIME_BONUS_FACTOR = 2; // timeTaken * 2 subtracted from TIME_BONUS_MAX
export const WAVE_BONUS_BASE = 5000; // waveNumber * WAVE_BONUS_BASE * accuracy + timeBonus

// High score constants
export const MAX_HIGH_SCORES = 10;
export const HIGH_SCORE_STORAGE_KEY = 'mathMaster_highScores';

// Wave summary constants
export const WAVE_SUMMARY_DELAY_MS = 2000; // 1 second delay before showing wave summary scene
export const WAVE_SUMMARY_TIMEOUT_MS = 5000; // 5 seconds

// Game mode definitions
export type GameMode = 'classic' | 'waveChallenge';
