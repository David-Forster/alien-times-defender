import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { StorageService } from '../StorageService';
import {
  CompetencyEntry,
  AnswerHistoryEntry,
} from '../../utils/playerStatePersistence';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  key: vi.fn(),
  length: 0,
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('StorageService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset mock implementations to default (no errors)
    localStorageMock.getItem.mockReturnValue(null);
    localStorageMock.setItem.mockReturnValue(undefined);
    localStorageMock.removeItem.mockReturnValue(undefined);
  });

  afterEach(() => {
    // Reset all mocks after each test
    vi.restoreAllMocks();
  });

  describe('getCompetencyTable', () => {
    it('should return competency table from localStorage', () => {
      const playerName = 'testPlayer';
      const mockTable: CompetencyEntry[] = [
        { puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 },
        { puzzle: 'puzzle2', rating: 2.0, userRating: 2.1 },
      ];
      const key = `player_${playerName}_competencyTable`;

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockTable));

      const result = StorageService.getCompetencyTable(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(result).toEqual(mockTable);
    });

    it('should return empty array when no data exists', () => {
      const playerName = 'testPlayer';
      const key = `player_${playerName}_competencyTable`;

      localStorageMock.getItem.mockReturnValue(null);

      const result = StorageService.getCompetencyTable(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(result).toEqual([]);
    });

    it('should return empty array when localStorage throws error', () => {
      const playerName = 'testPlayer';
      const key = `player_${playerName}_competencyTable`;

      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('localStorage error');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      const result = StorageService.getCompetencyTable(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error getting competency table:',
        expect.any(Error),
      );
      expect(result).toEqual([]);

      consoleSpy.mockRestore();
    });

    it('should return empty array when stored data is corrupted JSON', () => {
      const playerName = 'testPlayer';
      const key = `player_${playerName}_competencyTable`;

      localStorageMock.getItem.mockReturnValue('invalid json');

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      const result = StorageService.getCompetencyTable(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error getting competency table:',
        expect.any(SyntaxError),
      );
      expect(result).toEqual([]);

      consoleSpy.mockRestore();
    });
  });

  describe('saveCompetencyTable', () => {
    it('should save competency table to localStorage', () => {
      const playerName = 'testPlayer';
      const mockTable: CompetencyEntry[] = [
        { puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 },
      ];
      const key = `player_${playerName}_competencyTable`;

      StorageService.saveCompetencyTable(playerName, mockTable);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        key,
        JSON.stringify(mockTable),
      );
    });

    it('should throw error when localStorage fails', () => {
      const playerName = 'testPlayer';
      const mockTable: CompetencyEntry[] = [
        { puzzle: 'puzzle1', rating: 1.5, userRating: 1.2 },
      ];

      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Quota exceeded');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      expect(() =>
        StorageService.saveCompetencyTable(playerName, mockTable),
      ).toThrow('Failed to save competency table');

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error saving competency table:',
        expect.any(Error),
      );

      consoleSpy.mockRestore();
    });
  });

  describe('getAnswerHistory', () => {
    it('should return answer history from localStorage', () => {
      const playerName = 'testPlayer';
      const mockHistory: AnswerHistoryEntry[] = [
        { puzzle: 'puzzle1', time: 2.5, correct: true },
        { puzzle: 'puzzle2', time: 3.0, correct: false },
      ];
      const key = `player_${playerName}_answerHistory`;

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockHistory));

      const result = StorageService.getAnswerHistory(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(result).toEqual(mockHistory);
    });

    it('should return empty array when no data exists', () => {
      const playerName = 'testPlayer';
      const key = `player_${playerName}_answerHistory`;

      localStorageMock.getItem.mockReturnValue(null);

      const result = StorageService.getAnswerHistory(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(result).toEqual([]);
    });

    it('should return empty array when localStorage throws error', () => {
      const playerName = 'testPlayer';
      const key = `player_${playerName}_answerHistory`;

      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('localStorage error');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      const result = StorageService.getAnswerHistory(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error getting answer history:',
        expect.any(Error),
      );
      expect(result).toEqual([]);

      consoleSpy.mockRestore();
    });
  });

  describe('saveAnswerHistory', () => {
    it('should save answer history to localStorage', () => {
      const playerName = 'testPlayer';
      const mockHistory: AnswerHistoryEntry[] = [
        { puzzle: 'puzzle1', time: 2.5, correct: true },
      ];
      const key = `player_${playerName}_answerHistory`;

      StorageService.saveAnswerHistory(playerName, mockHistory);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        key,
        JSON.stringify(mockHistory),
      );
    });

    it('should throw error when localStorage fails', () => {
      const playerName = 'testPlayer';
      const mockHistory: AnswerHistoryEntry[] = [
        { puzzle: 'puzzle1', time: 2.5, correct: true },
      ];

      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Quota exceeded');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      expect(() =>
        StorageService.saveAnswerHistory(playerName, mockHistory),
      ).toThrow('Failed to save answer history');

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error saving answer history:',
        expect.any(Error),
      );

      consoleSpy.mockRestore();
    });
  });

  describe('getPlayCount', () => {
    it('should return play count from localStorage', () => {
      const playerName = 'testPlayer';
      const playCount = 5;
      const key = `player_${playerName}_playCount`;

      localStorageMock.getItem.mockReturnValue(playCount.toString());

      const result = StorageService.getPlayCount(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(result).toBe(playCount);
    });

    it('should return 0 when no data exists', () => {
      const playerName = 'testPlayer';
      const key = `player_${playerName}_playCount`;

      localStorageMock.getItem.mockReturnValue(null);

      const result = StorageService.getPlayCount(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(result).toBe(0);
    });

    it('should return 0 when localStorage throws error', () => {
      const playerName = 'testPlayer';
      const key = `player_${playerName}_playCount`;

      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('localStorage error');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      const result = StorageService.getPlayCount(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error getting play count:',
        expect.any(Error),
      );
      expect(result).toBe(0);

      consoleSpy.mockRestore();
    });

    it('should return 0 when stored data is not a valid number', () => {
      const playerName = 'testPlayer';
      const key = `player_${playerName}_playCount`;

      localStorageMock.getItem.mockReturnValue('not-a-number');

      const result = StorageService.getPlayCount(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(result).toBe(0);
    });
  });

  describe('savePlayCount', () => {
    it('should save play count to localStorage', () => {
      const playerName = 'testPlayer';
      const playCount = 10;
      const key = `player_${playerName}_playCount`;

      StorageService.savePlayCount(playerName, playCount);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        key,
        playCount.toString(),
      );
    });

    it('should throw error when localStorage fails', () => {
      const playerName = 'testPlayer';
      const playCount = 10;

      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Quota exceeded');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      expect(() => StorageService.savePlayCount(playerName, playCount)).toThrow(
        'Failed to save play count',
      );

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error saving play count:',
        expect.any(Error),
      );

      consoleSpy.mockRestore();
    });
  });

  describe('getHighestMastery', () => {
    it('should return highest mastery from localStorage', () => {
      const playerName = 'testPlayer';
      const mastery = 85.5;
      const key = `player_${playerName}_highestMastery`;

      localStorageMock.getItem.mockReturnValue(mastery.toString());

      const result = StorageService.getHighestMastery(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(result).toBe(mastery);
    });

    it('should return 0 when no data exists', () => {
      const playerName = 'testPlayer';
      const key = `player_${playerName}_highestMastery`;

      localStorageMock.getItem.mockReturnValue(null);

      const result = StorageService.getHighestMastery(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(result).toBe(0);
    });

    it('should return 0 when localStorage throws error', () => {
      const playerName = 'testPlayer';
      const key = `player_${playerName}_highestMastery`;

      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('localStorage error');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      const result = StorageService.getHighestMastery(playerName);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error getting highest mastery:',
        expect.any(Error),
      );
      expect(result).toBe(0);

      consoleSpy.mockRestore();
    });
  });

  describe('saveHighestMastery', () => {
    it('should save highest mastery to localStorage', () => {
      const playerName = 'testPlayer';
      const mastery = 95.2;
      const key = `player_${playerName}_highestMastery`;

      StorageService.saveHighestMastery(playerName, mastery);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        key,
        mastery.toString(),
      );
    });

    it('should throw error when localStorage fails', () => {
      const playerName = 'testPlayer';
      const mastery = 95.2;

      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Quota exceeded');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      expect(() =>
        StorageService.saveHighestMastery(playerName, mastery),
      ).toThrow('Failed to save highest mastery');

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error saving highest mastery:',
        expect.any(Error),
      );

      consoleSpy.mockRestore();
    });
  });

  describe('getPlayerList', () => {
    it('should return player list from localStorage', () => {
      const mockPlayers = ['player1', 'player2', 'player3'];

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockPlayers));

      const result = StorageService.getPlayerList();

      expect(localStorageMock.getItem).toHaveBeenCalledWith('playerList');
      expect(result).toEqual(mockPlayers);
    });

    it('should return empty array when no data exists', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const result = StorageService.getPlayerList();

      expect(localStorageMock.getItem).toHaveBeenCalledWith('playerList');
      expect(result).toEqual([]);
    });

    it('should return empty array when localStorage throws error', () => {
      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('localStorage error');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      const result = StorageService.getPlayerList();

      expect(localStorageMock.getItem).toHaveBeenCalledWith('playerList');
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error getting player list:',
        expect.any(Error),
      );
      expect(result).toEqual([]);

      consoleSpy.mockRestore();
    });
  });

  describe('savePlayerList', () => {
    it('should save player list to localStorage', () => {
      const mockPlayers = ['player1', 'player2'];

      StorageService.savePlayerList(mockPlayers);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'playerList',
        JSON.stringify(mockPlayers),
      );
    });

    it('should throw error when localStorage fails', () => {
      const mockPlayers = ['player1', 'player2'];

      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Quota exceeded');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      expect(() => StorageService.savePlayerList(mockPlayers)).toThrow(
        'Failed to save player list',
      );

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error saving player list:',
        expect.any(Error),
      );

      consoleSpy.mockRestore();
    });
  });

  describe('getActivePlayer', () => {
    it('should return active player from localStorage', () => {
      const activePlayer = 'testPlayer';

      localStorageMock.getItem.mockReturnValue(activePlayer);

      const result = StorageService.getActivePlayer();

      expect(localStorageMock.getItem).toHaveBeenCalledWith('activePlayer');
      expect(result).toBe(activePlayer);
    });

    it('should return null when no active player exists', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const result = StorageService.getActivePlayer();

      expect(localStorageMock.getItem).toHaveBeenCalledWith('activePlayer');
      expect(result).toBeNull();
    });

    it('should return null when localStorage throws error', () => {
      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('localStorage error');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      const result = StorageService.getActivePlayer();

      expect(localStorageMock.getItem).toHaveBeenCalledWith('activePlayer');
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error getting active player:',
        expect.any(Error),
      );
      expect(result).toBeNull();

      consoleSpy.mockRestore();
    });
  });

  describe('setActivePlayer', () => {
    it('should set active player in localStorage', () => {
      const playerName = 'testPlayer';

      StorageService.setActivePlayer(playerName);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'activePlayer',
        playerName,
      );
    });

    it('should throw error when localStorage fails', () => {
      const playerName = 'testPlayer';

      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Quota exceeded');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      expect(() => StorageService.setActivePlayer(playerName)).toThrow(
        'Failed to set active player',
      );

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error setting active player:',
        expect.any(Error),
      );

      consoleSpy.mockRestore();
    });
  });

  describe('removePlayerData', () => {
    it('should remove all player data keys from localStorage', () => {
      const playerName = 'testPlayer';

      StorageService.removePlayerData(playerName);

      expect(localStorageMock.removeItem).toHaveBeenCalledWith(
        `player_${playerName}_competencyTable`,
      );
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(
        `player_${playerName}_answerHistory`,
      );
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(
        `player_${playerName}_playCount`,
      );
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(
        `player_${playerName}_highestMastery`,
      );
    });

    it('should throw error when localStorage fails', () => {
      const playerName = 'testPlayer';

      localStorageMock.removeItem.mockImplementation(() => {
        throw new Error('localStorage error');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      expect(() => StorageService.removePlayerData(playerName)).toThrow(
        'Failed to remove player data',
      );

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error removing player data:',
        expect.any(Error),
      );

      consoleSpy.mockRestore();
    });
  });

  describe('renamePlayerData', () => {
    it('should rename all player data keys from old name to new name', () => {
      const oldName = 'oldPlayer';
      const newName = 'newPlayer';

      // Mock existing data for old player
      localStorageMock.getItem.mockImplementation((key) => {
        if (key === `player_${oldName}_competencyTable`)
          return '[{"puzzle":"test","rating":1,"userRating":1}]';
        if (key === `player_${oldName}_answerHistory`)
          return '[{"puzzle":"test","time":1,"correct":true}]';
        if (key === `player_${oldName}_playCount`) return '5';
        if (key === `player_${oldName}_highestMastery`) return '80.5';
        return null;
      });

      StorageService.renamePlayerData(oldName, newName);

      // Verify old keys were read
      expect(localStorageMock.getItem).toHaveBeenCalledWith(
        `player_${oldName}_competencyTable`,
      );
      expect(localStorageMock.getItem).toHaveBeenCalledWith(
        `player_${oldName}_answerHistory`,
      );
      expect(localStorageMock.getItem).toHaveBeenCalledWith(
        `player_${oldName}_playCount`,
      );
      expect(localStorageMock.getItem).toHaveBeenCalledWith(
        `player_${oldName}_highestMastery`,
      );

      // Verify new keys were set with same data
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        `player_${newName}_competencyTable`,
        '[{"puzzle":"test","rating":1,"userRating":1}]',
      );
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        `player_${newName}_answerHistory`,
        '[{"puzzle":"test","time":1,"correct":true}]',
      );
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        `player_${newName}_playCount`,
        '5',
      );
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        `player_${newName}_highestMastery`,
        '80.5',
      );

      // Verify old keys were removed
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(
        `player_${oldName}_competencyTable`,
      );
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(
        `player_${oldName}_answerHistory`,
      );
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(
        `player_${oldName}_playCount`,
      );
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(
        `player_${oldName}_highestMastery`,
      );
    });

    it('should skip keys that do not exist', () => {
      const oldName = 'oldPlayer';
      const newName = 'newPlayer';

      // Mock only some data existing
      localStorageMock.getItem.mockImplementation((key) => {
        if (key === `player_${oldName}_competencyTable`)
          return '[{"puzzle":"test","rating":1,"userRating":1}]';
        return null; // Other keys don't exist
      });

      StorageService.renamePlayerData(oldName, newName);

      // Should only set and remove the existing key
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        `player_${newName}_competencyTable`,
        '[{"puzzle":"test","rating":1,"userRating":1}]',
      );
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(
        `player_${oldName}_competencyTable`,
      );

      // Should not set or remove non-existing keys
      expect(localStorageMock.setItem).not.toHaveBeenCalledWith(
        `player_${newName}_answerHistory`,
        expect.any(String),
      );
      expect(localStorageMock.removeItem).not.toHaveBeenCalledWith(
        `player_${oldName}_answerHistory`,
      );
    });

    it('should throw error when localStorage fails', () => {
      const oldName = 'oldPlayer';
      const newName = 'newPlayer';

      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('localStorage error');
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      expect(() => StorageService.renamePlayerData(oldName, newName)).toThrow(
        'Failed to rename player data',
      );

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error renaming player data:',
        expect.any(Error),
      );

      consoleSpy.mockRestore();
    });
  });

  describe('error handling - quota exceeded', () => {
    it('should handle quota exceeded error during set operations', () => {
      const quotaError = new Error('QuotaExceededError');
      localStorageMock.setItem.mockImplementation(() => {
        throw quotaError;
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      expect(() => StorageService.saveCompetencyTable('test', [])).toThrow(
        'Failed to save competency table',
      );

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error saving competency table:',
        quotaError,
      );

      consoleSpy.mockRestore();
    });
  });

  describe('error handling - browser restrictions', () => {
    it('should handle security errors (private browsing, etc.)', () => {
      const securityError = new Error('SecurityError');
      localStorageMock.getItem.mockImplementation(() => {
        throw securityError;
      });

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      const result = StorageService.getCompetencyTable('test');

      expect(result).toEqual([]);
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error getting competency table:',
        securityError,
      );

      consoleSpy.mockRestore();
    });
  });

  describe('edge cases', () => {
    it('should handle empty strings in localStorage', () => {
      localStorageMock.getItem.mockReturnValue('');

      const result = StorageService.getCompetencyTable('test');

      expect(result).toEqual([]);
    });

    it('should handle null values in JSON parsing', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify(null));

      const result = StorageService.getCompetencyTable('test');

      expect(result).toEqual(null);
    });

    it('should handle undefined values in JSON parsing', () => {
      // JSON.stringify(undefined) returns "undefined", which is invalid JSON
      localStorageMock.getItem.mockReturnValue('undefined');

      const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      const result = StorageService.getCompetencyTable('test');

      expect(result).toEqual([]);
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error getting competency table:',
        expect.any(SyntaxError),
      );

      consoleSpy.mockRestore();
    });

    it('should handle arrays with null/undefined elements', () => {
      const mixedArray = [
        { puzzle: 'puzzle1', rating: 1, userRating: 1 },
        null,
        undefined,
        { puzzle: 'puzzle2', rating: 2, userRating: 2 },
      ];

      // JSON.stringify converts undefined to null
      const serializedArray = JSON.stringify(mixedArray);
      localStorageMock.getItem.mockReturnValue(serializedArray);

      const result = StorageService.getCompetencyTable('test');

      expect(result).toEqual(JSON.parse(serializedArray)); // Should have null instead of undefined
    });

    it('should handle very large numbers for play count', () => {
      const largeNumber = Number.MAX_SAFE_INTEGER;
      localStorageMock.getItem.mockReturnValue(largeNumber.toString());

      const result = StorageService.getPlayCount('test');

      expect(result).toBe(largeNumber);
    });

    it('should handle negative numbers for play count', () => {
      localStorageMock.getItem.mockReturnValue('-5');

      const result = StorageService.getPlayCount('test');

      expect(result).toBe(-5);
    });

    it('should handle decimal numbers for highest mastery', () => {
      localStorageMock.getItem.mockReturnValue('85.6789');

      const result = StorageService.getHighestMastery('test');

      expect(result).toBe(85.6789);
    });

    it('should handle special characters in player names', () => {
      const playerName = 'test-player_123@domain.com';
      const mockTable: CompetencyEntry[] = [
        { puzzle: 'test', rating: 1, userRating: 1 },
      ];

      StorageService.saveCompetencyTable(playerName, mockTable);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        `player_${playerName}_competencyTable`,
        JSON.stringify(mockTable),
      );
    });
  });
});
