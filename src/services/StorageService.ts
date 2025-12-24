/**
 * StorageService: Manages persistent storage of player data using localStorage.
 *
 * Responsibilities:
 * - Provides CRUD operations for competency tables, answer history, play counts, highest mastery, player lists, and active player.
 * - Uses typed adapters for error handling, serialization, and deserialization.
 *
 * Key methods: getCompetencyTable, saveCompetencyTable, getAnswerHistory, saveAnswerHistory, getPlayCount, savePlayCount,
 * getHighestMastery, saveHighestMastery, getPlayerList, savePlayerList, getActivePlayer, setActivePlayer, removePlayerData, renamePlayerData.
 *
 * Role: Central service for data persistence in the math mastery game, ensuring player progress is saved and retrievable.
 */

import {
  CompetencyEntry,
  AnswerHistoryEntry,
} from '../utils/playerStatePersistence';

/**
 * Generic adapter for localStorage CRUD operations with proper error handling and validation
 */
class StorageAdapter<T> {
  constructor(
    private serializer: (value: T) => string,
    private deserializer: (data: string | null) => T,
    private getErrorMessage: string,
    private setErrorMessage: string,
    private removeErrorMessage: string,
    private renameErrorMessage: string,
  ) {}

  get(key: string): T {
    try {
      const data = localStorage.getItem(key);
      return this.deserializer(data);
    } catch (error) {
      console.error(this.getErrorMessage, error);
      return this.deserializer(null);
    }
  }

  set(key: string, value: T): void {
    try {
      localStorage.setItem(key, this.serializer(value));
    } catch (error) {
      console.error(this.setErrorMessage, error);
      throw new Error(
        this.setErrorMessage
          .replace('Error saving', 'Failed to save')
          .replace('Error setting', 'Failed to set'),
      );
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(this.removeErrorMessage, error);
      throw new Error(this.removeErrorMessage.replace('Error', 'Failed to'));
    }
  }

  rename(oldKey: string, newKey: string): void {
    try {
      const value = localStorage.getItem(oldKey);
      if (value !== null) {
        localStorage.setItem(newKey, value);
        localStorage.removeItem(oldKey);
      }
    } catch (error) {
      console.error(this.renameErrorMessage, error);
      throw new Error(this.renameErrorMessage.replace('Error', 'Failed to'));
    }
  }
}

export class StorageService {
  private static readonly PLAYER_LIST_KEY = 'playerList';
  private static readonly ACTIVE_PLAYER_KEY = 'activePlayer';

  // Storage adapters for different data types
  private static readonly competencyAdapter = new StorageAdapter<
    CompetencyEntry[]
  >(
    JSON.stringify,
    (data) => (data ? JSON.parse(data) : []),
    'Error getting competency table:',
    'Error saving competency table:',
    'Error removing competency table:',
    'Error renaming competency table:',
  );

  private static readonly answerHistoryAdapter = new StorageAdapter<
    AnswerHistoryEntry[]
  >(
    JSON.stringify,
    (data) => (data ? JSON.parse(data) : []),
    'Error getting answer history:',
    'Error saving answer history:',
    'Error removing answer history:',
    'Error renaming answer history:',
  );

  private static readonly playCountAdapter = new StorageAdapter<number>(
    (value) => value.toString(),
    (data) => {
      const parsed = data ? parseInt(data, 10) : 0;
      return isNaN(parsed) ? 0 : parsed;
    },
    'Error getting play count:',
    'Error saving play count:',
    'Error removing play count:',
    'Error renaming play count:',
  );

  private static readonly highestMasteryAdapter = new StorageAdapter<number>(
    (value) => value.toString(),
    (data) => {
      const parsed = data ? parseFloat(data) : 0;
      return isNaN(parsed) ? 0 : parsed;
    },
    'Error getting highest mastery:',
    'Error saving highest mastery:',
    'Error removing highest mastery:',
    'Error renaming highest mastery:',
  );

  private static readonly playerListAdapter = new StorageAdapter<string[]>(
    JSON.stringify,
    (data) => (data ? JSON.parse(data) : []),
    'Error getting player list:',
    'Error saving player list:',
    'Error removing player list:',
    'Error renaming player list:',
  );

  private static readonly activePlayerAdapter = new StorageAdapter<
    string | null
  >(
    (value) => value || '',
    (data) => data || null,
    'Error getting active player:',
    'Error setting active player:',
    'Error removing active player:',
    'Error renaming active player:',
  );

  /**
   * Gets the competency table for a specific player
   */
  static getCompetencyTable(playerName: string): CompetencyEntry[] {
    const key = `player_${playerName}_competencyTable`;
    return this.competencyAdapter.get(key);
  }

  /**
   * Saves the competency table for a specific player
   */
  static saveCompetencyTable(
    playerName: string,
    table: CompetencyEntry[],
  ): void {
    const key = `player_${playerName}_competencyTable`;
    this.competencyAdapter.set(key, table);
  }

  /**
   * Gets the answer history for a specific player
   */
  static getAnswerHistory(playerName: string): AnswerHistoryEntry[] {
    const key = `player_${playerName}_answerHistory`;
    return this.answerHistoryAdapter.get(key);
  }

  /**
   * Saves the answer history for a specific player
   */
  static saveAnswerHistory(
    playerName: string,
    history: AnswerHistoryEntry[],
  ): void {
    const key = `player_${playerName}_answerHistory`;
    this.answerHistoryAdapter.set(key, history);
  }

  /**
   * Gets the play count for a specific player
   */
  static getPlayCount(playerName: string): number {
    const key = `player_${playerName}_playCount`;
    return this.playCountAdapter.get(key);
  }

  /**
   * Saves the play count for a specific player
   */
  static savePlayCount(playerName: string, count: number): void {
    const key = `player_${playerName}_playCount`;
    this.playCountAdapter.set(key, count);
  }

  /**
   * Gets the highest mastery for a specific player
   */
  static getHighestMastery(playerName: string): number {
    const key = `player_${playerName}_highestMastery`;
    return this.highestMasteryAdapter.get(key);
  }

  /**
   * Saves the highest mastery for a specific player
   */
  static saveHighestMastery(playerName: string, mastery: number): void {
    const key = `player_${playerName}_highestMastery`;
    this.highestMasteryAdapter.set(key, mastery);
  }

  /**
   * Gets the list of all players
   */
  static getPlayerList(): string[] {
    return this.playerListAdapter.get(this.PLAYER_LIST_KEY);
  }

  /**
   * Saves the list of all players
   */
  static savePlayerList(players: string[]): void {
    this.playerListAdapter.set(this.PLAYER_LIST_KEY, players);
  }

  /**
   * Gets the active player name
   */
  static getActivePlayer(): string | null {
    return this.activePlayerAdapter.get(this.ACTIVE_PLAYER_KEY);
  }

  /**
   * Sets the active player name
   */
  static setActivePlayer(name: string): void {
    this.activePlayerAdapter.set(this.ACTIVE_PLAYER_KEY, name);
  }

  /**
   * Removes a player's data from localStorage
   */
  static removePlayerData(playerName: string): void {
    try {
      const suffixes = [
        'competencyTable',
        'answerHistory',
        'playCount',
        'highestMastery',
      ];
      suffixes.forEach((suffix) => {
        const key = `player_${playerName}_${suffix}`;
        // Use the appropriate adapter's remove method
        if (suffix === 'competencyTable') {
          this.competencyAdapter.remove(key);
        } else if (suffix === 'answerHistory') {
          this.answerHistoryAdapter.remove(key);
        } else if (suffix === 'playCount') {
          this.playCountAdapter.remove(key);
        } else if (suffix === 'highestMastery') {
          this.highestMasteryAdapter.remove(key);
        }
      });
    } catch (error) {
      console.error('Error removing player data:', error);
      throw new Error('Failed to remove player data');
    }
  }

  /**
   * Renames a player's data keys
   */
  static renamePlayerData(oldName: string, newName: string): void {
    try {
      const suffixes = [
        'competencyTable',
        'answerHistory',
        'playCount',
        'highestMastery',
      ];
      suffixes.forEach((suffix) => {
        const oldKey = `player_${oldName}_${suffix}`;
        const newKey = `player_${newName}_${suffix}`;
        // Use the appropriate adapter's rename method
        if (suffix === 'competencyTable') {
          this.competencyAdapter.rename(oldKey, newKey);
        } else if (suffix === 'answerHistory') {
          this.answerHistoryAdapter.rename(oldKey, newKey);
        } else if (suffix === 'playCount') {
          this.playCountAdapter.rename(oldKey, newKey);
        } else if (suffix === 'highestMastery') {
          this.highestMasteryAdapter.rename(oldKey, newKey);
        }
      });
    } catch (error) {
      console.error('Error renaming player data:', error);
      throw new Error('Failed to rename player data');
    }
  }
}
