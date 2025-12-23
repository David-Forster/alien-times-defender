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
  },
}));
vi.mock('../player', () => ({
  getActivePlayer: vi.fn(),
}));

import { StorageService } from '../../services/StorageService';
import { getActivePlayer } from '../player';
import {
  LocalStoragePlayerStatePersistence,
  playerStatePersistence,
  type PlayerState,
  type CompetencyEntry,
  type AnswerHistoryEntry,
} from '../playerStatePersistence';

describe('LocalStoragePlayerStatePersistence', () => {
  let persistence: LocalStoragePlayerStatePersistence;
  const mockPlayer = 'testPlayer';
  const mockCompetencies: CompetencyEntry[] = [
    { puzzle: 'puzzle1', rating: 100, userRating: 90 },
  ];
  const mockAnswerHistory: AnswerHistoryEntry[] = [
    { puzzle: 'puzzle1', time: 5.0, correct: true },
  ];
  const mockPlayerState: PlayerState = {
    competencies: mockCompetencies,
    answerHistory: mockAnswerHistory,
    globalState: { playCount: 10 },
    highestMastery: 85,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    persistence = new LocalStoragePlayerStatePersistence();
    // Reset localStorage mocks
    localStorageMock.getItem.mockReturnValue(null);
    localStorageMock.setItem.mockReturnValue(undefined);
    localStorageMock.removeItem.mockReturnValue(undefined);
  });

  describe('savePlayerState', () => {
    it('should save player state successfully when active player exists', () => {
      vi.mocked(getActivePlayer).mockReturnValue(mockPlayer);

      persistence.savePlayerState(mockPlayerState);

      expect(getActivePlayer).toHaveBeenCalled();
      expect(StorageService.saveCompetencyTable).toHaveBeenCalledWith(
        mockPlayer,
        mockCompetencies,
      );
      expect(StorageService.saveAnswerHistory).toHaveBeenCalledWith(
        mockPlayer,
        mockAnswerHistory,
      );
      expect(StorageService.savePlayCount).toHaveBeenCalledWith(mockPlayer, 10);
      expect(StorageService.saveHighestMastery).toHaveBeenCalledWith(
        mockPlayer,
        85,
      );
    });

    it('should throw error when no active player', () => {
      vi.mocked(getActivePlayer).mockReturnValue(null);

      expect(() => persistence.savePlayerState(mockPlayerState)).toThrow(
        'No active player',
      );
      expect(StorageService.saveCompetencyTable).not.toHaveBeenCalled();
    });
  });

  describe('loadPlayerState', () => {
    it('should load player state successfully when active player exists', () => {
      vi.mocked(getActivePlayer).mockReturnValue(mockPlayer);
      vi.mocked(StorageService.getCompetencyTable).mockReturnValue(
        mockCompetencies,
      );
      vi.mocked(StorageService.getAnswerHistory).mockReturnValue(
        mockAnswerHistory,
      );
      vi.mocked(StorageService.getPlayCount).mockReturnValue(10);
      vi.mocked(StorageService.getHighestMastery).mockReturnValue(85);

      const result = persistence.loadPlayerState();

      expect(getActivePlayer).toHaveBeenCalled();
      expect(StorageService.getCompetencyTable).toHaveBeenCalledWith(
        mockPlayer,
      );
      expect(StorageService.getAnswerHistory).toHaveBeenCalledWith(mockPlayer);
      expect(StorageService.getPlayCount).toHaveBeenCalledWith(mockPlayer);
      expect(StorageService.getHighestMastery).toHaveBeenCalledWith(mockPlayer);
      expect(result).toEqual(mockPlayerState);
    });

    it('should throw error when no active player', () => {
      vi.mocked(getActivePlayer).mockReturnValue(null);

      expect(() => persistence.loadPlayerState()).toThrow('No active player');
      expect(StorageService.getCompetencyTable).not.toHaveBeenCalled();
    });
  });

  describe('initializePlayerState', () => {
    it('should initialize and save default player state', () => {
      vi.mocked(getActivePlayer).mockReturnValue(mockPlayer);

      const result = persistence.initializePlayerState();

      expect(getActivePlayer).toHaveBeenCalled();
      expect(StorageService.saveCompetencyTable).toHaveBeenCalledWith(
        mockPlayer,
        initialTable,
      );
      expect(StorageService.saveAnswerHistory).toHaveBeenCalledWith(
        mockPlayer,
        [],
      );
      expect(StorageService.savePlayCount).toHaveBeenCalledWith(mockPlayer, 0);
      expect(StorageService.saveHighestMastery).toHaveBeenCalledWith(
        mockPlayer,
        0,
      );
      expect(result).toEqual({
        competencies: initialTable,
        answerHistory: [],
        globalState: { playCount: 0 },
        highestMastery: 0,
      });
    });

    it('should throw error when no active player', () => {
      vi.mocked(getActivePlayer).mockReturnValue(null);

      expect(() => persistence.initializePlayerState()).toThrow(
        'No active player',
      );
    });
  });

  describe('getPlayerList', () => {
    it('should return player list from StorageService', () => {
      const mockPlayers = ['player1', 'player2'];
      vi.mocked(StorageService.getPlayerList).mockReturnValue(mockPlayers);

      const result = persistence.getPlayerList();

      expect(StorageService.getPlayerList).toHaveBeenCalled();
      expect(result).toEqual(mockPlayers);
    });
  });

  describe('savePlayerList', () => {
    it('should save player list via StorageService', () => {
      const players = ['player1', 'player2'];

      persistence.savePlayerList(players);

      expect(StorageService.savePlayerList).toHaveBeenCalledWith(players);
    });
  });

  describe('setActivePlayer', () => {
    it('should set active player via StorageService', () => {
      const name = 'testPlayer';

      persistence.setActivePlayer(name);

      expect(StorageService.setActivePlayer).toHaveBeenCalledWith(name);
    });
  });

  describe('getActivePlayer', () => {
    it('should return active player from StorageService', () => {
      const active = 'activePlayer';
      vi.mocked(StorageService.getActivePlayer).mockReturnValue(active);

      const result = persistence.getActivePlayer();

      expect(StorageService.getActivePlayer).toHaveBeenCalled();
      expect(result).toBe(active);
    });

    it('should return null when no active player', () => {
      vi.mocked(StorageService.getActivePlayer).mockReturnValue(null);

      const result = persistence.getActivePlayer();

      expect(result).toBeNull();
    });
  });

  describe('initializePlayerData', () => {
    it('should initialize all data when none exists', () => {
      vi.mocked(StorageService.getCompetencyTable).mockReturnValue([]);
      vi.mocked(StorageService.getAnswerHistory).mockReturnValue([]);
      vi.mocked(StorageService.getPlayCount).mockReturnValue(0);
      vi.mocked(StorageService.getHighestMastery).mockReturnValue(0);

      persistence.initializePlayerData(mockPlayer);

      expect(StorageService.getCompetencyTable).toHaveBeenCalledWith(
        mockPlayer,
      );
      expect(StorageService.saveCompetencyTable).toHaveBeenCalledWith(
        mockPlayer,
        initialTable,
      );
      expect(StorageService.getAnswerHistory).toHaveBeenCalledWith(mockPlayer);
      expect(StorageService.saveAnswerHistory).toHaveBeenCalledWith(
        mockPlayer,
        [],
      );
      expect(StorageService.getPlayCount).toHaveBeenCalledWith(mockPlayer);
      expect(StorageService.savePlayCount).toHaveBeenCalledWith(mockPlayer, 0);
      expect(StorageService.getHighestMastery).toHaveBeenCalledWith(mockPlayer);
      expect(StorageService.saveHighestMastery).toHaveBeenCalledWith(
        mockPlayer,
        0,
      );
    });

    it('should not initialize competency table if data exists', () => {
      vi.mocked(StorageService.getCompetencyTable).mockReturnValue(
        mockCompetencies,
      );
      vi.mocked(StorageService.getAnswerHistory).mockReturnValue([]);
      vi.mocked(StorageService.getPlayCount).mockReturnValue(0);
      vi.mocked(StorageService.getHighestMastery).mockReturnValue(0);

      persistence.initializePlayerData(mockPlayer);

      expect(StorageService.saveCompetencyTable).not.toHaveBeenCalled();
      expect(StorageService.saveAnswerHistory).toHaveBeenCalledWith(
        mockPlayer,
        [],
      );
      expect(StorageService.savePlayCount).toHaveBeenCalledWith(mockPlayer, 0);
      expect(StorageService.saveHighestMastery).toHaveBeenCalledWith(
        mockPlayer,
        0,
      );
    });

    it('should not initialize answer history if data exists', () => {
      vi.mocked(StorageService.getCompetencyTable).mockReturnValue([]);
      vi.mocked(StorageService.getAnswerHistory).mockReturnValue(
        mockAnswerHistory,
      );
      vi.mocked(StorageService.getPlayCount).mockReturnValue(0);
      vi.mocked(StorageService.getHighestMastery).mockReturnValue(0);

      persistence.initializePlayerData(mockPlayer);

      expect(StorageService.saveCompetencyTable).toHaveBeenCalledWith(
        mockPlayer,
        initialTable,
      );
      expect(StorageService.saveAnswerHistory).not.toHaveBeenCalled();
      expect(StorageService.savePlayCount).toHaveBeenCalledWith(mockPlayer, 0);
      expect(StorageService.saveHighestMastery).toHaveBeenCalledWith(
        mockPlayer,
        0,
      );
    });

    it('should not initialize play count if greater than 0', () => {
      vi.mocked(StorageService.getCompetencyTable).mockReturnValue([]);
      vi.mocked(StorageService.getAnswerHistory).mockReturnValue([]);
      vi.mocked(StorageService.getPlayCount).mockReturnValue(5);
      vi.mocked(StorageService.getHighestMastery).mockReturnValue(0);

      persistence.initializePlayerData(mockPlayer);

      expect(StorageService.saveCompetencyTable).toHaveBeenCalledWith(
        mockPlayer,
        initialTable,
      );
      expect(StorageService.saveAnswerHistory).toHaveBeenCalledWith(
        mockPlayer,
        [],
      );
      expect(StorageService.savePlayCount).not.toHaveBeenCalled();
      expect(StorageService.saveHighestMastery).toHaveBeenCalledWith(
        mockPlayer,
        0,
      );
    });

    it('should not initialize highest mastery if greater than 0', () => {
      vi.mocked(StorageService.getCompetencyTable).mockReturnValue([]);
      vi.mocked(StorageService.getAnswerHistory).mockReturnValue([]);
      vi.mocked(StorageService.getPlayCount).mockReturnValue(0);
      vi.mocked(StorageService.getHighestMastery).mockReturnValue(80);

      persistence.initializePlayerData(mockPlayer);

      expect(StorageService.saveCompetencyTable).toHaveBeenCalledWith(
        mockPlayer,
        initialTable,
      );
      expect(StorageService.saveAnswerHistory).toHaveBeenCalledWith(
        mockPlayer,
        [],
      );
      expect(StorageService.savePlayCount).toHaveBeenCalledWith(mockPlayer, 0);
      expect(StorageService.saveHighestMastery).not.toHaveBeenCalled();
    });
  });

  describe('exported instance', () => {
    it('should be an instance of LocalStoragePlayerStatePersistence', () => {
      expect(playerStatePersistence).toBeInstanceOf(
        LocalStoragePlayerStatePersistence,
      );
    });
  });
});
