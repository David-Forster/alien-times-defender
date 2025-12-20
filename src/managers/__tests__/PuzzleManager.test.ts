import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PuzzleManager } from '../PuzzleManager';
import { StorageService } from '../../services/StorageService';
import { getActivePlayer, initializePlayerData } from '../../utils/player';
import { initialTable, GAME_LENGTH, EARLY_SESSION_THRESHOLD, MIN_RATING, MAX_RATING, TIME_THRESHOLDS } from '../../constants';

// Mock dependencies
vi.mock('../../services/StorageService', () => ({
  StorageService: {
    getCompetencyTable: vi.fn(),
    saveCompetencyTable: vi.fn(),
    getAnswerHistory: vi.fn(),
    saveAnswerHistory: vi.fn(),
    getPlayCount: vi.fn(),
    savePlayCount: vi.fn()
  }
}));

vi.mock('../../utils/player', () => ({
  getActivePlayer: vi.fn(),
  initializePlayerData: vi.fn()
}));

describe('PuzzleManager', () => {
  let puzzleManager: PuzzleManager;

  beforeEach(() => {
    vi.clearAllMocks();
    puzzleManager = new PuzzleManager();
  });

  describe('constructor', () => {
    it('should initialize with correct default values', () => {
      expect(puzzleManager.competencyTable).toEqual([]);
      expect(puzzleManager.playCount).toBe(0);
      expect(puzzleManager.puzzles).toEqual([]);
      expect(puzzleManager.currentIndex).toBe(0);
      expect(puzzleManager.deltas).toEqual([]);
      expect(puzzleManager.times).toEqual([]);
      expect(puzzleManager.correctness).toEqual([]);
      expect(puzzleManager.answerHistory).toEqual([]);
      expect(puzzleManager.player).toBeNull();
    });
  });

  describe('loadData', () => {
    const mockPlayer = 'testPlayer';
    const mockCompetencyTable = [
      { puzzle: '2 x 2', rating: 1, userRating: 1 },
      { puzzle: '2 x 5', rating: 1, userRating: 1 },
      { puzzle: '5 x 5', rating: 1, userRating: 10 }
    ];
    const mockAnswerHistory = [
      { puzzle: '2 x 2', time: 2.5, correct: true }
    ];

    beforeEach(() => {
      vi.mocked(getActivePlayer).mockReturnValue(mockPlayer);
      vi.mocked(StorageService.getCompetencyTable).mockReturnValue(mockCompetencyTable);
      vi.mocked(StorageService.getAnswerHistory).mockReturnValue(mockAnswerHistory);
      vi.mocked(StorageService.getPlayCount).mockReturnValue(2);
    });

    it('should throw error when no active player', () => {
      vi.mocked(getActivePlayer).mockReturnValue(null);

      expect(() => puzzleManager.loadData()).toThrow('No active player');
    });

    it('should load data for early session (random selection)', () => {
      vi.mocked(StorageService.getPlayCount).mockReturnValue(EARLY_SESSION_THRESHOLD - 1);

      const result = puzzleManager.loadData();

      expect(result).toBe(true);
      expect(puzzleManager.player).toBe(mockPlayer);
      expect(puzzleManager.competencyTable).toEqual(mockCompetencyTable);
      expect(puzzleManager.answerHistory).toEqual(mockAnswerHistory);
      expect(puzzleManager.playCount).toBe(EARLY_SESSION_THRESHOLD); // Incremented
      expect(StorageService.savePlayCount).toHaveBeenCalledWith(mockPlayer, EARLY_SESSION_THRESHOLD);
      expect(puzzleManager.puzzles).toHaveLength(mockCompetencyTable.length); // Should be length of available puzzles
      expect(puzzleManager.currentIndex).toBe(0);
      expect(puzzleManager.deltas).toEqual([]);
      expect(puzzleManager.times).toEqual([]);
      expect(puzzleManager.correctness).toEqual([]);
    });

    it('should load data for adaptive session', () => {
      vi.mocked(StorageService.getPlayCount).mockReturnValue(EARLY_SESSION_THRESHOLD + 1);

      const result = puzzleManager.loadData();

      expect(result).toBe(true);
      expect(puzzleManager.puzzles).toHaveLength(mockCompetencyTable.length); // Should be length of available puzzles
      // Adaptive selection should be called
    });

    it('should initialize with default competency table when empty', () => {
      vi.mocked(StorageService.getCompetencyTable).mockReturnValue([]);

      puzzleManager.loadData();

      expect(puzzleManager.competencyTable).toEqual(initialTable);
    });
  });

  describe('selectPuzzlesAdaptive', () => {
    it('should prioritize near mastery puzzles (70% of selection)', () => {
      const competencyTable = [
        { puzzle: 'near1', rating: 1, userRating: 8 }, // near mastery
        { puzzle: 'near2', rating: 1, userRating: 12 }, // near mastery
        { puzzle: 'near3', rating: 1, userRating: 10 }, // near mastery
        { puzzle: 'near4', rating: 1, userRating: 14 }, // near mastery
        { puzzle: 'near5', rating: 1, userRating: 9 }, // near mastery
        { puzzle: 'near6', rating: 1, userRating: 11 }, // near mastery
        { puzzle: 'near7', rating: 1, userRating: 13 }, // near mastery
        { puzzle: 'near8', rating: 1, userRating: 7 }, // near mastery
        { puzzle: 'weak1', rating: 1, userRating: 35 }, // weak
        { puzzle: 'other1', rating: 1, userRating: 20 } // other
      ];

      const result = puzzleManager['selectPuzzlesAdaptive'](competencyTable, 10);

      // Should select at least 7 near mastery puzzles (70% of 10)
      const nearMasteryCount = result.filter(p => p.userRating >= 6 && p.userRating <= 15).length;
      expect(nearMasteryCount).toBeGreaterThanOrEqual(7);
    });

    it('should prioritize weak areas after near mastery (20% of selection)', () => {
      const competencyTable = [
        { puzzle: 'near1', rating: 1, userRating: 8 },
        { puzzle: 'near2', rating: 1, userRating: 12 },
        { puzzle: 'near3', rating: 1, userRating: 10 },
        { puzzle: 'near4', rating: 1, userRating: 14 },
        { puzzle: 'near5', rating: 1, userRating: 9 },
        { puzzle: 'near6', rating: 1, userRating: 11 },
        { puzzle: 'near7', rating: 1, userRating: 13 },
        { puzzle: 'near8', rating: 1, userRating: 7 },
        { puzzle: 'weak1', rating: 1, userRating: 35 },
        { puzzle: 'weak2', rating: 1, userRating: 40 },
        { puzzle: 'other1', rating: 1, userRating: 20 }
      ];

      const result = puzzleManager['selectPuzzlesAdaptive'](competencyTable, 10);

      // After 7 near mastery, should select 2 weak puzzles (20% of 10, but 90% total reached)
      const weakCount = result.filter(p => p.userRating > 30).length;
      expect(weakCount).toBeGreaterThanOrEqual(2);
    });

    it('should fill remaining slots with random selection', () => {
      const competencyTable = [
        { puzzle: 'p1', rating: 1, userRating: 8 },
        { puzzle: 'p2', rating: 1, userRating: 35 },
        { puzzle: 'p3', rating: 1, userRating: 20 },
        { puzzle: 'p4', rating: 1, userRating: 25 },
        { puzzle: 'p5', rating: 1, userRating: 15 }
      ];

      const result = puzzleManager['selectPuzzlesAdaptive'](competencyTable, 3);

      expect(result).toHaveLength(3);
      // Should contain unique puzzles
      const puzzleIds = result.map(p => p.puzzle);
      expect(new Set(puzzleIds).size).toBe(puzzleIds.length);
    });
  });

  describe('getTimeThreshold', () => {
    it('should return correct threshold for very fast times', () => {
      const threshold = puzzleManager['getTimeThreshold'](1.5);
      expect(threshold).toEqual(TIME_THRESHOLDS[0]); // maxTime: 2.0
    });

    it('should return correct threshold for fast times', () => {
      const threshold = puzzleManager['getTimeThreshold'](2.5);
      expect(threshold).toEqual(TIME_THRESHOLDS[1]); // maxTime: 3.0
    });

    it('should return correct threshold for medium times', () => {
      const threshold = puzzleManager['getTimeThreshold'](7.5);
      expect(threshold).toEqual(TIME_THRESHOLDS[3]); // maxTime: 10.0
    });

    it('should return default threshold for slow times', () => {
      const threshold = puzzleManager['getTimeThreshold'](15.0);
      expect(threshold).toEqual(TIME_THRESHOLDS[4]); // maxTime: Infinity
    });
  });

  describe('getCorrectDelta', () => {
    it('should return correct delta for very fast answers', () => {
      expect(puzzleManager.getCorrectDelta(1.5)).toBe(-8);
    });

    it('should return correct delta for fast answers', () => {
      expect(puzzleManager.getCorrectDelta(2.5)).toBe(-6);
    });

    it('should return correct delta for medium answers', () => {
      expect(puzzleManager.getCorrectDelta(7.5)).toBe(-2);
    });

    it('should return correct delta for slow answers', () => {
      expect(puzzleManager.getCorrectDelta(15.0)).toBe(-1);
    });
  });

  describe('getTimeTakenColor', () => {
    it('should return correct color for very fast answers', () => {
      expect(puzzleManager.getTimeTakenColor(1.5)).toBe('green');
    });

    it('should return correct color for fast answers', () => {
      expect(puzzleManager.getTimeTakenColor(2.5)).toBe('lime');
    });

    it('should return correct color for medium answers', () => {
      expect(puzzleManager.getTimeTakenColor(7.5)).toBe('orange');
    });

    it('should return correct color for slow answers', () => {
      expect(puzzleManager.getTimeTakenColor(15.0)).toBe('red');
    });
  });

  describe('getIncorrectDelta', () => {
    it('should return 8 for low rated puzzles', () => {
      expect(puzzleManager.getIncorrectDelta(15)).toBe(8);
    });

    it('should return 12 for high rated puzzles', () => {
      expect(puzzleManager.getIncorrectDelta(25)).toBe(12);
    });

    it('should return 8 for puzzles at boundary', () => {
      expect(puzzleManager.getIncorrectDelta(20)).toBe(8);
    });
  });

  describe('updateRating', () => {
    beforeEach(() => {
      puzzleManager.competencyTable = [
        { puzzle: '2 x 2', rating: 1, userRating: 10 },
        { puzzle: '2 x 5', rating: 1, userRating: 5 }
      ];
    });

    it('should update rating correctly for correct answers', () => {
      const delta = puzzleManager.updateRating('2 x 2', true, 2.5);

      expect(delta).toBe(-6); // Fast time delta
      expect(puzzleManager.competencyTable[0].userRating).toBe(4); // 10 + (-6)
      expect(puzzleManager.deltas).toEqual([-6]);
    });

    it('should update rating correctly for incorrect answers', () => {
      const delta = puzzleManager.updateRating('2 x 2', false, 5.0);

      expect(delta).toBe(8); // Incorrect delta for rating <= 20
      expect(puzzleManager.competencyTable[0].userRating).toBe(18); // 10 + 8
      expect(puzzleManager.deltas).toEqual([8]);
    });

    it('should enforce minimum rating boundary', () => {
      puzzleManager.competencyTable[0].userRating = 3;

      puzzleManager.updateRating('2 x 2', true, 1.5);

      expect(puzzleManager.competencyTable[0].userRating).toBe(MIN_RATING); // Should not go below 1
    });

    it('should enforce maximum rating boundary', () => {
      puzzleManager.competencyTable[0].userRating = 95;

      puzzleManager.updateRating('2 x 2', false, 5.0);

      expect(puzzleManager.competencyTable[0].userRating).toBe(MAX_RATING); // Should not go above 100
    });

    it('should throw error for non-existent puzzle', () => {
      expect(() => puzzleManager.updateRating('nonexistent', true, 2.5)).toThrow();
    });
  });

  describe('recordAnswer', () => {
    beforeEach(() => {
      puzzleManager.player = 'testPlayer';
    });

    it('should record answer correctly', () => {
      puzzleManager.recordAnswer('2 x 2', 3.5, true);

      expect(puzzleManager.times).toEqual([3.5]);
      expect(puzzleManager.correctness).toEqual([true]);
      expect(puzzleManager.answerHistory).toEqual([{ puzzle: '2 x 2', time: 3.5, correct: true }]);
    });

    it('should trim answer history to 50 items', () => {
      // Create 50 answer history entries (at limit)
      const history = Array.from({ length: 50 }, (_, i) => ({
        puzzle: `puzzle${i}`,
        time: i + 1,
        correct: i % 2 === 0
      }));
      puzzleManager.answerHistory = history;

      puzzleManager.recordAnswer('new puzzle', 5.0, false);

      expect(puzzleManager.answerHistory).toHaveLength(50);
      expect(puzzleManager.answerHistory[49]).toEqual({ puzzle: 'new puzzle', time: 5.0, correct: false });
      // First item should be removed
      expect(puzzleManager.answerHistory[0]).toEqual({ puzzle: 'puzzle1', time: 2, correct: false });
    });

    it('should save data to storage when player is set', () => {
      puzzleManager.recordAnswer('2 x 2', 3.5, true);

      expect(StorageService.saveAnswerHistory).toHaveBeenCalledWith('testPlayer', puzzleManager.answerHistory);
      expect(StorageService.saveCompetencyTable).toHaveBeenCalledWith('testPlayer', puzzleManager.competencyTable);
    });

    it('should not save data when no player is set', () => {
      puzzleManager.player = null;

      puzzleManager.recordAnswer('2 x 2', 3.5, true);

      expect(StorageService.saveAnswerHistory).not.toHaveBeenCalled();
      expect(StorageService.saveCompetencyTable).not.toHaveBeenCalled();
    });
  });

  describe('getCurrentPuzzle', () => {
    it('should return current puzzle', () => {
      puzzleManager.puzzles = [
        { puzzle: '2 x 2', rating: 1, userRating: 10 },
        { puzzle: '2 x 5', rating: 1, userRating: 5 }
      ];
      puzzleManager.currentIndex = 1;

      const current = puzzleManager.getCurrentPuzzle();

      expect(current).toEqual({ puzzle: '2 x 5', rating: 1, userRating: 5 });
    });
  });

  describe('nextPuzzle', () => {
    beforeEach(() => {
      puzzleManager.puzzles = [
        { puzzle: '2 x 2', rating: 1, userRating: 10 },
        { puzzle: '2 x 5', rating: 1, userRating: 5 }
      ];
      puzzleManager.currentIndex = 0;
    });

    it('should advance to next puzzle and return true', () => {
      const hasNext = puzzleManager.nextPuzzle();

      expect(hasNext).toBe(true);
      expect(puzzleManager.currentIndex).toBe(1);
    });

    it('should return false when at end of puzzles', () => {
      puzzleManager.currentIndex = 1; // Already at last puzzle

      const hasNext = puzzleManager.nextPuzzle();

      expect(hasNext).toBe(false);
      expect(puzzleManager.currentIndex).toBe(2); // Beyond array length
    });
  });

  describe('getProgress', () => {
    it('should return correct progress', () => {
      puzzleManager.currentIndex = 3; // 4th puzzle (0-indexed)

      const progress = puzzleManager.getProgress();

      expect(progress).toEqual({ current: 4, total: GAME_LENGTH });
    });

    it('should return progress at start', () => {
      puzzleManager.currentIndex = 0;

      const progress = puzzleManager.getProgress();

      expect(progress).toEqual({ current: 1, total: GAME_LENGTH });
    });
  });

  describe('shuffle', () => {
    it('should shuffle array randomly', () => {
      const original = [1, 2, 3, 4, 5];
      const shuffled = puzzleManager['shuffle']([...original]);

      expect(shuffled).toHaveLength(5);
      expect(shuffled.sort()).toEqual(original.sort()); // Same elements
      // Note: In rare cases this could fail if shuffle returns same order,
      // but that's statistically unlikely
    });
  });
});