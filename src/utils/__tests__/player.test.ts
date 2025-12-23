import { describe, it, expect, beforeEach, vi } from 'vitest';
import { initialTable } from '../../constants/initialData';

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

// Mock dependencies
vi.mock('../../services/StorageService', () => ({
  StorageService: {
    getPlayerList: vi.fn(),
    savePlayerList: vi.fn(),
    getCompetencyTable: vi.fn(),
    saveCompetencyTable: vi.fn(),
    getAnswerHistory: vi.fn(),
    saveAnswerHistory: vi.fn(),
    getPlayCount: vi.fn(),
    savePlayCount: vi.fn(),
    getHighestMastery: vi.fn(),
    saveHighestMastery: vi.fn(),
    getActivePlayer: vi.fn(),
    setActivePlayer: vi.fn(),
    removePlayerData: vi.fn(),
    renamePlayerData: vi.fn(),
  },
}));
vi.mock('../mastery', () => ({
  calculateMastery: vi.fn(),
}));

import { StorageService } from '../../services/StorageService';
import { calculateMastery } from '../mastery';
import {
  getPlayerList,
  savePlayerList,
  addPlayer,
  setActivePlayer,
  getActivePlayer,
  initializePlayerData,
  renamePlayer,
  deletePlayer,
  getPlayerMastery,
  getPlayerHighestMastery,
} from '../player';

describe('player utils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset localStorage mocks
    localStorageMock.getItem.mockReturnValue(null);
    localStorageMock.setItem.mockReturnValue(undefined);
    localStorageMock.removeItem.mockReturnValue(undefined);
  });

  describe('getPlayerList', () => {
    it('should return player list from StorageService', () => {
      const mockPlayers = ['player1', 'player2'];
      vi.mocked(StorageService.getPlayerList).mockReturnValue(mockPlayers);

      const result = getPlayerList();

      expect(StorageService.getPlayerList).toHaveBeenCalled();
      expect(result).toEqual(mockPlayers);
    });
  });

  describe('savePlayerList', () => {
    it('should save player list via StorageService', () => {
      const players = ['player1', 'player2'];

      savePlayerList(players);

      expect(StorageService.savePlayerList).toHaveBeenCalledWith(players);
    });
  });

  describe('addPlayer', () => {
    it('should return false for empty name', () => {
      const result = addPlayer('');

      expect(result).toBe(false);
      expect(StorageService.getPlayerList).not.toHaveBeenCalled();
    });

    it('should return false for name with only whitespace', () => {
      const result = addPlayer('   ');

      expect(result).toBe(false);
    });

    it('should return false for name longer than 20 characters', () => {
      const longName = 'a'.repeat(21);
      const result = addPlayer(longName);

      expect(result).toBe(false);
    });

    it('should return false if player already exists', () => {
      vi.mocked(StorageService.getPlayerList).mockReturnValue([
        'existingPlayer',
      ]);

      const result = addPlayer('existingPlayer');

      expect(result).toBe(false);
      expect(StorageService.savePlayerList).not.toHaveBeenCalled();
    });

    it('should add player successfully and initialize data', () => {
      vi.mocked(StorageService.getPlayerList).mockReturnValue(['existing']);
      vi.mocked(StorageService.getCompetencyTable).mockReturnValue([]);
      vi.mocked(StorageService.getAnswerHistory).mockReturnValue([]);
      vi.mocked(StorageService.getPlayCount).mockReturnValue(0);
      vi.mocked(StorageService.getHighestMastery).mockReturnValue(0);

      const result = addPlayer('newPlayer');

      expect(result).toBe(true);
      expect(StorageService.getPlayerList).toHaveBeenCalled();
      expect(StorageService.savePlayerList).toHaveBeenCalledWith([
        'existing',
        'newPlayer',
      ]);
      expect(StorageService.setActivePlayer).toHaveBeenCalledWith('newPlayer');
      expect(StorageService.saveCompetencyTable).toHaveBeenCalledWith(
        'newPlayer',
        initialTable,
      );
      expect(StorageService.saveAnswerHistory).toHaveBeenCalledWith(
        'newPlayer',
        [],
      );
      expect(StorageService.savePlayCount).toHaveBeenCalledWith('newPlayer', 0);
      expect(StorageService.saveHighestMastery).toHaveBeenCalledWith(
        'newPlayer',
        0,
      );
    });

    it('should handle name exactly 20 characters', () => {
      const name20 = 'a'.repeat(20);
      vi.mocked(StorageService.getPlayerList).mockReturnValue([]);

      const result = addPlayer(name20);

      expect(result).toBe(true);
    });
  });

  describe('setActivePlayer', () => {
    it('should set active player via StorageService', () => {
      const name = 'testPlayer';

      setActivePlayer(name);

      expect(StorageService.setActivePlayer).toHaveBeenCalledWith(name);
    });
  });

  describe('getActivePlayer', () => {
    it('should return active player from StorageService', () => {
      const active = 'activePlayer';
      vi.mocked(StorageService.getActivePlayer).mockReturnValue(active);

      const result = getActivePlayer();

      expect(StorageService.getActivePlayer).toHaveBeenCalled();
      expect(result).toBe(active);
    });

    it('should return null when no active player', () => {
      vi.mocked(StorageService.getActivePlayer).mockReturnValue(null);

      const result = getActivePlayer();

      expect(result).toBeNull();
    });
  });

  describe('initializePlayerData', () => {
    it('should initialize competency table if empty', () => {
      vi.mocked(StorageService.getCompetencyTable).mockReturnValue([]);
      vi.mocked(StorageService.getAnswerHistory).mockReturnValue([]);
      vi.mocked(StorageService.getPlayCount).mockReturnValue(0);
      vi.mocked(StorageService.getHighestMastery).mockReturnValue(0);

      initializePlayerData('newPlayer');

      expect(StorageService.saveCompetencyTable).toHaveBeenCalledWith(
        'newPlayer',
        initialTable,
      );
      expect(StorageService.saveAnswerHistory).toHaveBeenCalledWith(
        'newPlayer',
        [],
      );
      expect(StorageService.savePlayCount).toHaveBeenCalledWith('newPlayer', 0);
      expect(StorageService.saveHighestMastery).toHaveBeenCalledWith(
        'newPlayer',
        0,
      );
    });

    it('should not initialize if data already exists', () => {
      vi.mocked(StorageService.getCompetencyTable).mockReturnValue([
        { puzzle: 'test', rating: 1, userRating: 1 },
      ]);
      vi.mocked(StorageService.getAnswerHistory).mockReturnValue([
        { puzzle: 'test', time: 1, correct: true },
      ]);
      vi.mocked(StorageService.getPlayCount).mockReturnValue(5);
      vi.mocked(StorageService.getHighestMastery).mockReturnValue(80);

      initializePlayerData('existingPlayer');

      expect(StorageService.saveCompetencyTable).not.toHaveBeenCalled();
      expect(StorageService.saveAnswerHistory).not.toHaveBeenCalled();
      expect(StorageService.savePlayCount).not.toHaveBeenCalled();
      expect(StorageService.saveHighestMastery).not.toHaveBeenCalled();
    });
  });

  describe('renamePlayer', () => {
    it('should return false for empty new name', () => {
      const result = renamePlayer('old', '');

      expect(result).toBe(false);
    });

    it('should return false for new name longer than 20 characters', () => {
      const longName = 'a'.repeat(21);
      const result = renamePlayer('old', longName);

      expect(result).toBe(false);
    });

    it('should return false if old name not in list', () => {
      vi.mocked(StorageService.getPlayerList).mockReturnValue([
        'player1',
        'player2',
      ]);

      const result = renamePlayer('nonexistent', 'newName');

      expect(result).toBe(false);
      expect(StorageService.savePlayerList).not.toHaveBeenCalled();
    });

    it('should return false if new name already exists', () => {
      vi.mocked(StorageService.getPlayerList).mockReturnValue([
        'old',
        'existing',
      ]);

      const result = renamePlayer('old', 'existing');

      expect(result).toBe(false);
    });

    it('should rename player successfully', () => {
      vi.mocked(StorageService.getPlayerList).mockReturnValue(['old', 'other']);
      vi.mocked(StorageService.getActivePlayer).mockReturnValue('old');

      const result = renamePlayer('old', 'new');

      expect(result).toBe(true);
      expect(StorageService.savePlayerList).toHaveBeenCalledWith([
        'new',
        'other',
      ]);
      expect(StorageService.renamePlayerData).toHaveBeenCalledWith(
        'old',
        'new',
      );
      expect(StorageService.setActivePlayer).toHaveBeenCalledWith('new');
    });

    it('should not update active player if not renaming active', () => {
      vi.mocked(StorageService.getPlayerList).mockReturnValue(['old', 'other']);
      vi.mocked(StorageService.getActivePlayer).mockReturnValue('other');

      renamePlayer('old', 'new');

      expect(StorageService.setActivePlayer).not.toHaveBeenCalled();
    });
  });

  describe('deletePlayer', () => {
    it('should return false if player not in list', () => {
      vi.mocked(StorageService.getPlayerList).mockReturnValue(['player1']);

      const result = deletePlayer('nonexistent');

      expect(result).toBe(false);
      expect(StorageService.savePlayerList).not.toHaveBeenCalled();
    });

    it('should delete player and update active to first remaining', () => {
      vi.mocked(StorageService.getPlayerList).mockReturnValue([
        'deleteMe',
        'keep',
      ]);
      vi.mocked(StorageService.getActivePlayer).mockReturnValue('deleteMe');

      const result = deletePlayer('deleteMe');

      expect(result).toBe(true);
      expect(StorageService.savePlayerList).toHaveBeenCalledWith(['keep']);
      expect(StorageService.removePlayerData).toHaveBeenCalledWith('deleteMe');
      expect(StorageService.setActivePlayer).toHaveBeenCalledWith('keep');
    });

    it('should clear active player if no players left', () => {
      vi.mocked(StorageService.getPlayerList).mockReturnValue(['onlyPlayer']);
      vi.mocked(StorageService.getActivePlayer).mockReturnValue('onlyPlayer');

      const result = deletePlayer('onlyPlayer');

      expect(result).toBe(true);
      expect(StorageService.savePlayerList).toHaveBeenCalledWith([]);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('activePlayer');
    });

    it('should not update active if deleting non-active player', () => {
      vi.mocked(StorageService.getPlayerList).mockReturnValue([
        'delete',
        'active',
      ]);
      vi.mocked(StorageService.getActivePlayer).mockReturnValue('active');

      deletePlayer('delete');

      expect(StorageService.setActivePlayer).not.toHaveBeenCalled();
    });
  });

  describe('getPlayerMastery', () => {
    it('should calculate and return mastery', () => {
      const competencies = [{ puzzle: 'test', rating: 1, userRating: 1 }];
      const history = [{ puzzle: 'test', time: 1, correct: true }];
      const masteryResult = {
        masteryScore: 85,
        totalPuzzles: 1,
        puzzlesAtMastery: 1,
        avgResponseTime: 1,
        recentAccuracy: 1,
      };

      vi.mocked(StorageService.getCompetencyTable).mockReturnValue(
        competencies,
      );
      vi.mocked(StorageService.getAnswerHistory).mockReturnValue(history);
      vi.mocked(calculateMastery).mockReturnValue(masteryResult);

      const result = getPlayerMastery('player');

      expect(StorageService.getCompetencyTable).toHaveBeenCalledWith('player');
      expect(StorageService.getAnswerHistory).toHaveBeenCalledWith('player');
      expect(calculateMastery).toHaveBeenCalledWith(competencies, history);
      expect(result).toBe(masteryResult);
    });
  });

  describe('getPlayerHighestMastery', () => {
    it('should return highest mastery from StorageService', () => {
      const mastery = 95.5;
      vi.mocked(StorageService.getHighestMastery).mockReturnValue(mastery);

      const result = getPlayerHighestMastery('player');

      expect(StorageService.getHighestMastery).toHaveBeenCalledWith('player');
      expect(result).toBe(mastery);
    });
  });
});
