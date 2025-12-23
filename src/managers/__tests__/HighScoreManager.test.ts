import { describe, it, expect, beforeEach, vi } from 'vitest';
import { HighScoreManager, HighScoreEntry } from '../HighScoreManager';

// Mock localStorage
const localStorageMock = {
  store: new Map(),
  getItem: vi.fn((key: string) => localStorageMock.store.get(key) || null),
  setItem: vi.fn((key: string, value: string) =>
    localStorageMock.store.set(key, value),
  ),
  removeItem: vi.fn((key: string) => localStorageMock.store.delete(key)),
  clear: vi.fn(() => localStorageMock.store.clear()),
  key: vi.fn(),
  length: 0,
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('HighScoreManager', () => {
  let highScoreManager: HighScoreManager;

  beforeEach(() => {
    vi.clearAllMocks();
    highScoreManager = new HighScoreManager();
    // Reset localStorage mock completely
    localStorageMock.store.clear();
    localStorageMock.setItem.mockImplementation((key: string, value: string) =>
      localStorageMock.store.set(key, value),
    );
  });

  describe('initialization', () => {
    it('should initialize with correct storage key', () => {
      expect((highScoreManager as any).storageKey).toBe(
        'mathMaster_highScores',
      );
      expect((highScoreManager as any).MAX_SCORES).toBe(10);
    });
  });

  describe('submitScore', () => {
    it('should submit score and return true for new high score', async () => {
      const entry = {
        playerName: 'Alice',
        score: 1000,
        wavesCompleted: 3,
        accuracy: 0.85,
        averageTime: 12.5,
      };

      const result = await highScoreManager.submitScore(entry);

      expect(result).toBe(true);
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'mathMaster_highScores',
        expect.stringContaining('"playerName":"Alice"'),
      );
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'mathMaster_highScores',
        expect.stringContaining('"score":1000'),
      );
    });

    it('should add date to the entry', async () => {
      const entry = {
        playerName: 'Bob',
        score: 500,
        wavesCompleted: 2,
        accuracy: 0.75,
        averageTime: 15.0,
      };

      await highScoreManager.submitScore(entry);

      const storedData = JSON.parse(localStorageMock.setItem.mock.calls[0][1]);
      expect(storedData[0]).toHaveProperty('date');
      expect(new Date(storedData[0].date)).toBeInstanceOf(Date);
    });

    it('should sort scores in descending order', async () => {
      // Submit scores in random order
      await highScoreManager.submitScore({
        playerName: 'Charlie',
        score: 500,
        wavesCompleted: 2,
        accuracy: 0.8,
        averageTime: 10.0,
      });
      await highScoreManager.submitScore({
        playerName: 'Dave',
        score: 1000,
        wavesCompleted: 3,
        accuracy: 0.9,
        averageTime: 8.0,
      });
      await highScoreManager.submitScore({
        playerName: 'Eve',
        score: 750,
        wavesCompleted: 2,
        accuracy: 0.85,
        averageTime: 12.0,
      });

      const storedData = JSON.parse(localStorageMock.setItem.mock.calls[2][1]);
      expect(storedData[0].score).toBe(1000); // Dave
      expect(storedData[1].score).toBe(750); // Eve
      expect(storedData[2].score).toBe(500); // Charlie
    });

    it('should limit to MAX_SCORES entries', async () => {
      // Submit 12 scores
      for (let i = 1; i <= 12; i++) {
        await highScoreManager.submitScore({
          playerName: `Player${i}`,
          score: i * 100,
          wavesCompleted: 1,
          accuracy: 0.8,
          averageTime: 10.0,
        });
      }

      const storedData = JSON.parse(localStorageMock.setItem.mock.calls[11][1]);
      expect(storedData).toHaveLength(10);
      // Should keep the highest 10 scores
      expect(storedData[0].score).toBe(1200);
      expect(storedData[9].score).toBe(300);
    });

    it('should return false when score is not in top 10', async () => {
      // Fill with high scores first
      for (let i = 1; i <= 10; i++) {
        await highScoreManager.submitScore({
          playerName: `TopPlayer${i}`,
          score: 1000 + i,
          wavesCompleted: 1,
          accuracy: 0.8,
          averageTime: 10.0,
        });
      }

      // Try to submit a low score
      const result = await highScoreManager.submitScore({
        playerName: 'LowPlayer',
        score: 500,
        wavesCompleted: 1,
        accuracy: 0.8,
        averageTime: 10.0,
      });

      expect(result).toBe(false);
    });
  });

  describe('getTopScores', () => {
    beforeEach(async () => {
      // Set up some test data
      localStorageMock.getItem.mockReturnValue(
        JSON.stringify([
          {
            playerName: 'Alice',
            score: 1000,
            wavesCompleted: 3,
            accuracy: 0.85,
            averageTime: 12.5,
            date: new Date('2023-01-01').toISOString(),
          },
          {
            playerName: 'Bob',
            score: 800,
            wavesCompleted: 2,
            accuracy: 0.75,
            averageTime: 15.0,
            date: new Date('2023-01-02').toISOString(),
          },
        ]),
      );
    });

    it('should return top scores with default limit', () => {
      const scores = highScoreManager.getTopScores();

      expect(scores).toHaveLength(2);
      expect(scores[0].playerName).toBe('Alice');
      expect(scores[0].score).toBe(1000);
      expect(scores[1].playerName).toBe('Bob');
      expect(scores[1].score).toBe(800);
    });

    it('should return top scores with custom limit', () => {
      const scores = highScoreManager.getTopScores(1);

      expect(scores).toHaveLength(1);
      expect(scores[0].playerName).toBe('Alice');
    });

    it('should return empty array when no scores stored', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const scores = highScoreManager.getTopScores();

      expect(scores).toEqual([]);
    });

    it('should convert date strings to Date objects', () => {
      const scores = highScoreManager.getTopScores();

      expect(scores[0].date).toBeInstanceOf(Date);
      expect(scores[0].date.getFullYear()).toBe(2023);
    });
  });

  describe('getPlayerBest', () => {
    beforeEach(() => {
      localStorageMock.getItem.mockReturnValue(
        JSON.stringify([
          {
            playerName: 'Alice',
            score: 1000,
            wavesCompleted: 3,
            accuracy: 0.85,
            averageTime: 12.5,
            date: new Date('2023-01-01').toISOString(),
          },
          {
            playerName: 'Bob',
            score: 800,
            wavesCompleted: 2,
            accuracy: 0.75,
            averageTime: 15.0,
            date: new Date('2023-01-02').toISOString(),
          },
          {
            playerName: 'Alice',
            score: 1200,
            wavesCompleted: 4,
            accuracy: 0.9,
            averageTime: 10.0,
            date: new Date('2023-01-03').toISOString(),
          },
        ]),
      );
    });

    it('should return player best score', () => {
      const best = highScoreManager.getPlayerBest('Alice');

      expect(best).toBeDefined();
      expect(best!.score).toBe(1200);
      expect(best!.wavesCompleted).toBe(4);
    });

    it('should return null when player has no scores', () => {
      const best = highScoreManager.getPlayerBest('Charlie');

      expect(best).toBeNull();
    });

    it('should return the highest score for player with multiple entries', () => {
      const best = highScoreManager.getPlayerBest('Alice');

      expect(best!.score).toBe(1200); // Not 1000
    });
  });

  describe('isNewHighScore', () => {
    it('should return true when less than MAX_SCORES exist', () => {
      localStorageMock.getItem.mockReturnValue(
        JSON.stringify([
          {
            playerName: 'Alice',
            score: 1000,
            wavesCompleted: 1,
            accuracy: 0.8,
            averageTime: 10,
            date: new Date().toISOString(),
          },
        ]),
      );

      const result = highScoreManager.isNewHighScore(500);

      expect(result).toBe(true);
    });

    it('should return true when score beats lowest in top 10', () => {
      const scores = Array.from({ length: 10 }, (_, i) => ({
        playerName: `Player${i}`,
        score: 1000 - i * 50, // Scores: 1000, 950, 900, ..., 550
        wavesCompleted: 1,
        accuracy: 0.8,
        averageTime: 10,
        date: new Date().toISOString(),
      }));
      localStorageMock.getItem.mockReturnValue(JSON.stringify(scores));

      const result = highScoreManager.isNewHighScore(600); // Beats 550

      expect(result).toBe(true);
    });

    it('should return false when score does not beat lowest in top 10', () => {
      const scores = Array.from({ length: 10 }, (_, i) => ({
        playerName: `Player${i}`,
        score: 1000 - i * 50, // Scores: 1000, 950, 900, ..., 550
        wavesCompleted: 1,
        accuracy: 0.8,
        averageTime: 10,
        date: new Date().toISOString(),
      }));
      localStorageMock.getItem.mockReturnValue(JSON.stringify(scores));

      const result = highScoreManager.isNewHighScore(500); // Does not beat 550

      expect(result).toBe(false);
    });

    it('should return true for empty leaderboard', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const result = highScoreManager.isNewHighScore(100);

      expect(result).toBe(true);
    });
  });

  describe('getStoredScores (private method)', () => {
    it('should return empty array when localStorage is empty', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const scores = (highScoreManager as any).getStoredScores();

      expect(scores).toEqual([]);
    });

    it('should parse and convert stored scores correctly', () => {
      const storedData = [
        {
          playerName: 'Alice',
          score: 1000,
          wavesCompleted: 3,
          accuracy: 0.85,
          averageTime: 12.5,
          date: new Date('2023-01-01').toISOString(),
        },
      ];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(storedData));

      const scores = (highScoreManager as any).getStoredScores();

      expect(scores).toHaveLength(1);
      expect(scores[0].playerName).toBe('Alice');
      expect(scores[0].score).toBe(1000);
      expect(scores[0].date).toBeInstanceOf(Date);
      expect(scores[0].date.getFullYear()).toBe(2023);
    });

    it('should handle invalid JSON gracefully', () => {
      localStorageMock.getItem.mockReturnValue('invalid json');

      const scores = (highScoreManager as any).getStoredScores();

      expect(scores).toEqual([]);
    });

    it('should handle missing date field', () => {
      const storedData = [
        {
          playerName: 'Alice',
          score: 1000,
          wavesCompleted: 3,
          accuracy: 0.85,
          averageTime: 12.5,
          // missing date
        },
      ];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(storedData));

      const scores = (highScoreManager as any).getStoredScores();

      expect(scores).toHaveLength(1);
      expect(scores[0].date).toBeInstanceOf(Date);
      expect(isNaN(scores[0].date.getTime())).toBe(true); // Invalid Date
    });
  });

  describe('edge cases', () => {
    it('should handle localStorage setItem errors', async () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Storage quota exceeded');
      });

      await expect(
        highScoreManager.submitScore({
          playerName: 'Test',
          score: 1000,
          wavesCompleted: 1,
          accuracy: 0.8,
          averageTime: 10,
        }),
      ).rejects.toThrow('Storage quota exceeded');
    });

    it('should handle very high scores', async () => {
      const result = await highScoreManager.submitScore({
        playerName: 'HighScorer',
        score: 999999,
        wavesCompleted: 5,
        accuracy: 1.0,
        averageTime: 1.0,
      });

      expect(result).toBe(true);
    });

    it('should handle zero scores', async () => {
      const result = await highScoreManager.submitScore({
        playerName: 'ZeroScorer',
        score: 0,
        wavesCompleted: 1,
        accuracy: 0.0,
        averageTime: 25.0,
      });

      expect(result).toBe(true);
    });

    it('should handle negative scores', async () => {
      const result = await highScoreManager.submitScore({
        playerName: 'NegativeScorer',
        score: -100,
        wavesCompleted: 1,
        accuracy: 0.5,
        averageTime: 20.0,
      });

      expect(result).toBe(true);
    });

    it('should handle duplicate player names correctly', () => {
      localStorageMock.getItem.mockReturnValue(
        JSON.stringify([
          {
            playerName: 'Duplicate',
            score: 500,
            wavesCompleted: 1,
            accuracy: 0.8,
            averageTime: 10,
            date: new Date('2023-01-01').toISOString(),
          },
          {
            playerName: 'Duplicate',
            score: 700,
            wavesCompleted: 2,
            accuracy: 0.9,
            averageTime: 8,
            date: new Date('2023-01-02').toISOString(),
          },
        ]),
      );

      const best = highScoreManager.getPlayerBest('Duplicate');
      expect(best!.score).toBe(700);
    });

    it('should handle empty player names', () => {
      localStorageMock.getItem.mockReturnValue(
        JSON.stringify([
          {
            playerName: '',
            score: 1000,
            wavesCompleted: 1,
            accuracy: 0.8,
            averageTime: 10,
            date: new Date('2023-01-01').toISOString(),
          },
        ]),
      );

      const best = highScoreManager.getPlayerBest('');
      expect(best!.score).toBe(1000);
    });
  });
});
