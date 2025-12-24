/**
 * HighScoreManager handles the storage and retrieval of high scores using localStorage.
 * It manages score submission, ranking, and retrieval for leaderboard functionality.
 * Key methods: submitScore(), getTopScores(), getPlayerBest(), isNewHighScore().
 * Provides persistent score tracking across game sessions.
 */

export interface HighScoreEntry {
  playerName: string;
  score: number;
  wavesCompleted: number;
  accuracy: number;
  averageTime: number;
  date: Date;
}

export interface IHighScoreManager {
  submitScore(entry: Omit<HighScoreEntry, 'date'>): Promise<boolean>;
  getTopScores(limit?: number): HighScoreEntry[];
  getPlayerBest(playerName: string): HighScoreEntry | null;
  isNewHighScore(score: number): boolean;
}

export class HighScoreManager implements IHighScoreManager {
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
    const playerScores = scores.filter((s) => s.playerName === playerName);
    if (playerScores.length === 0) return null;
    return playerScores.sort((a, b) => b.score - a.score)[0];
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
        date: new Date(entry.date),
      }));
    } catch {
      return [];
    }
  }
}
