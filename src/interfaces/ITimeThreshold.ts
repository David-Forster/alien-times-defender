/**
 * Defines the interface for time thresholds, specifying time limits, rating adjustments, and visual indicators.
 * Ensures type safety for time-based scoring and UI feedback.
 */
export interface TimeThreshold {
  maxTime: number; // Maximum time in seconds for this threshold
  delta: number; // Rating delta for correct answers
  color: string; // Timer bar color
}
