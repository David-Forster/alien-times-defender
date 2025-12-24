import { initialTable } from '../constants/initialData';
import { getActivePlayer } from './player';
import { StorageService } from '../services/StorageService';

/** PlayerStatePersistence manages saving and loading player game state. Provides interface for competency tables, answer history, and global stats using localStorage. */

export type CompetencyEntry = {
  puzzle: string;
  rating: number;
  userRating: number;
};

export type AnswerHistoryEntry = {
  puzzle: string;
  time: number;
  correct: boolean;
};

export type GlobalState = {
  playCount: number;
};

export type PlayerState = {
  competencies: CompetencyEntry[];
  answerHistory: AnswerHistoryEntry[];
  globalState: GlobalState;
  highestMastery: number;
};

export interface PlayerStatePersistence {
  savePlayerState(state: PlayerState): void;
  loadPlayerState(): PlayerState;
  initializePlayerState(): PlayerState;
  getPlayerList(): string[];
  savePlayerList(players: string[]): void;
  setActivePlayer(name: string): void;
  getActivePlayer(): string | null;
  initializePlayerData(name: string): void;
}

export class LocalStoragePlayerStatePersistence implements PlayerStatePersistence {
  savePlayerState(state: PlayerState): void {
    const player = getActivePlayer();
    if (!player) throw new Error('No active player');

    StorageService.saveCompetencyTable(player, state.competencies);
    StorageService.saveAnswerHistory(player, state.answerHistory);
    StorageService.savePlayCount(player, state.globalState.playCount);
    StorageService.saveHighestMastery(player, state.highestMastery);
  }

  loadPlayerState(): PlayerState {
    const player = getActivePlayer();
    if (!player) throw new Error('No active player');

    const competencies = StorageService.getCompetencyTable(player);
    const answerHistory = StorageService.getAnswerHistory(player);
    const playCount = StorageService.getPlayCount(player);
    const highestMastery = StorageService.getHighestMastery(player);

    return {
      competencies,
      answerHistory,
      globalState: { playCount },
      highestMastery,
    };
  }

  initializePlayerState(): PlayerState {
    const state: PlayerState = {
      competencies: initialTable,
      answerHistory: [],
      globalState: { playCount: 0 },
      highestMastery: 0,
    };

    this.savePlayerState(state);
    return state;
  }

  getPlayerList(): string[] {
    return StorageService.getPlayerList();
  }

  savePlayerList(players: string[]): void {
    StorageService.savePlayerList(players);
  }

  setActivePlayer(name: string): void {
    StorageService.setActivePlayer(name);
  }

  getActivePlayer(): string | null {
    return StorageService.getActivePlayer();
  }

  initializePlayerData(name: string): void {
    if (StorageService.getCompetencyTable(name).length === 0) {
      StorageService.saveCompetencyTable(name, initialTable);
    }
    if (StorageService.getAnswerHistory(name).length === 0) {
      StorageService.saveAnswerHistory(name, []);
    }
    if (StorageService.getPlayCount(name) === 0) {
      StorageService.savePlayCount(name, 0);
    }
    if (StorageService.getHighestMastery(name) === 0) {
      StorageService.saveHighestMastery(name, 0);
    }
  }
}

export const playerStatePersistence = new LocalStoragePlayerStatePersistence();
