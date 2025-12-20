import { CompetencyEntry, AnswerHistoryEntry } from '../utils/playerStatePersistence';

export class StorageService {
  private static readonly PLAYER_LIST_KEY = 'playerList';
  private static readonly ACTIVE_PLAYER_KEY = 'activePlayer';

  /**
   * Gets the competency table for a specific player
   */
  static getCompetencyTable(playerName: string): CompetencyEntry[] {
    try {
      const key = `player_${playerName}_competencyTable`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting competency table:', error);
      return [];
    }
  }

  /**
   * Saves the competency table for a specific player
   */
  static saveCompetencyTable(playerName: string, table: CompetencyEntry[]): void {
    try {
      const key = `player_${playerName}_competencyTable`;
      localStorage.setItem(key, JSON.stringify(table));
    } catch (error) {
      console.error('Error saving competency table:', error);
      throw new Error('Failed to save competency table');
    }
  }

  /**
   * Gets the answer history for a specific player
   */
  static getAnswerHistory(playerName: string): AnswerHistoryEntry[] {
    try {
      const key = `player_${playerName}_answerHistory`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting answer history:', error);
      return [];
    }
  }

  /**
   * Saves the answer history for a specific player
   */
  static saveAnswerHistory(playerName: string, history: AnswerHistoryEntry[]): void {
    try {
      const key = `player_${playerName}_answerHistory`;
      localStorage.setItem(key, JSON.stringify(history));
    } catch (error) {
      console.error('Error saving answer history:', error);
      throw new Error('Failed to save answer history');
    }
  }

  /**
   * Gets the play count for a specific player
   */
  static getPlayCount(playerName: string): number {
    try {
      const key = `player_${playerName}_playCount`;
      const data = localStorage.getItem(key);
      const parsed = data ? parseInt(data, 10) : 0;
      return isNaN(parsed) ? 0 : parsed;
    } catch (error) {
      console.error('Error getting play count:', error);
      return 0;
    }
  }

  /**
   * Saves the play count for a specific player
   */
  static savePlayCount(playerName: string, count: number): void {
    try {
      const key = `player_${playerName}_playCount`;
      localStorage.setItem(key, count.toString());
    } catch (error) {
      console.error('Error saving play count:', error);
      throw new Error('Failed to save play count');
    }
  }

  /**
   * Gets the highest mastery for a specific player
   */
  static getHighestMastery(playerName: string): number {
    try {
      const key = `player_${playerName}_highestMastery`;
      const data = localStorage.getItem(key);
      const parsed = data ? parseFloat(data) : 0;
      return isNaN(parsed) ? 0 : parsed;
    } catch (error) {
      console.error('Error getting highest mastery:', error);
      return 0;
    }
  }

  /**
   * Saves the highest mastery for a specific player
   */
  static saveHighestMastery(playerName: string, mastery: number): void {
    try {
      const key = `player_${playerName}_highestMastery`;
      localStorage.setItem(key, mastery.toString());
    } catch (error) {
      console.error('Error saving highest mastery:', error);
      throw new Error('Failed to save highest mastery');
    }
  }

  /**
   * Gets the list of all players
   */
  static getPlayerList(): string[] {
    try {
      const data = localStorage.getItem(this.PLAYER_LIST_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting player list:', error);
      return [];
    }
  }

  /**
   * Saves the list of all players
   */
  static savePlayerList(players: string[]): void {
    try {
      localStorage.setItem(this.PLAYER_LIST_KEY, JSON.stringify(players));
    } catch (error) {
      console.error('Error saving player list:', error);
      throw new Error('Failed to save player list');
    }
  }

  /**
   * Gets the active player name
   */
  static getActivePlayer(): string | null {
    try {
      return localStorage.getItem(this.ACTIVE_PLAYER_KEY);
    } catch (error) {
      console.error('Error getting active player:', error);
      return null;
    }
  }

  /**
   * Sets the active player name
   */
  static setActivePlayer(name: string): void {
    try {
      localStorage.setItem(this.ACTIVE_PLAYER_KEY, name);
    } catch (error) {
      console.error('Error setting active player:', error);
      throw new Error('Failed to set active player');
    }
  }

  /**
   * Removes a player's data from localStorage
   */
  static removePlayerData(playerName: string): void {
    try {
      const keys = [
        `player_${playerName}_competencyTable`,
        `player_${playerName}_answerHistory`,
        `player_${playerName}_playCount`,
        `player_${playerName}_highestMastery`
      ];
      keys.forEach(key => localStorage.removeItem(key));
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
      const suffixes = ['competencyTable', 'answerHistory', 'playCount', 'highestMastery'];
      suffixes.forEach(suffix => {
        const oldKey = `player_${oldName}_${suffix}`;
        const newKey = `player_${newName}_${suffix}`;
        const value = localStorage.getItem(oldKey);
        if (value) {
          localStorage.setItem(newKey, value);
          localStorage.removeItem(oldKey);
        }
      });
    } catch (error) {
      console.error('Error renaming player data:', error);
      throw new Error('Failed to rename player data');
    }
  }
}