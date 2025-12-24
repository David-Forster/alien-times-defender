/**
 * Defines the interface for high score entries, storing player performance data including score, accuracy, and completion stats.
 * Ensures consistent high score data structure across the game.
 */
export interface HighScoreEntry {
  playerName: string;
  score: number;
  wavesCompleted: number;
  accuracy: number;
  averageTime: number;
  date: Date;
}
