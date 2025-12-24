// src/utils/player.ts
/** Player management utilities handle CRUD operations for player profiles. Manages player lists, active player state, and initialization of player data in localStorage. */

import { initialTable } from '../constants/initialData';
import { calculateMastery } from './mastery';
import { StorageService } from '../services/StorageService';

export type Player = {
  name: string;
};

export const getPlayerList = (): string[] => {
  return StorageService.getPlayerList();
};

export const savePlayerList = (players: string[]) => {
  StorageService.savePlayerList(players);
};

export const addPlayer = (name: string): boolean => {
  if (!name.trim() || name.length > 20) return false;
  const players = getPlayerList();
  if (players.includes(name)) return false;
  players.push(name);
  savePlayerList(players);
  setActivePlayer(name);
  initializePlayerData(name);
  return true;
};

export const setActivePlayer = (name: string) => {
  StorageService.setActivePlayer(name);
};

export const getActivePlayer = (): string | null => {
  return StorageService.getActivePlayer();
};

export const initializePlayerData = (name: string) => {
  // Initialize with defaults if not exist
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
};

export const renamePlayer = (oldName: string, newName: string): boolean => {
  if (!newName.trim() || newName.length > 20) return false;
  const players = getPlayerList();
  if (players.includes(newName)) return false;
  const index = players.indexOf(oldName);
  if (index === -1) return false;
  players[index] = newName;
  savePlayerList(players);

  // Update localStorage keys
  StorageService.renamePlayerData(oldName, newName);

  // Handle active player
  const active = getActivePlayer();
  if (active === oldName) {
    setActivePlayer(newName);
  }

  return true;
};

export const deletePlayer = (name: string): boolean => {
  const players = getPlayerList();
  const index = players.indexOf(name);
  if (index === -1) return false;
  players.splice(index, 1);
  savePlayerList(players);

  // Delete localStorage data
  StorageService.removePlayerData(name);

  // Handle active player
  const active = getActivePlayer();
  if (active === name) {
    if (players.length > 0) {
      setActivePlayer(players[0]);
    } else {
      localStorage.removeItem('activePlayer');
    }
  }

  return true;
};

export const getPlayerMastery = (name: string) => {
  const competencies = StorageService.getCompetencyTable(name);
  const history = StorageService.getAnswerHistory(name);
  return calculateMastery(competencies, history);
};

export const getPlayerHighestMastery = (name: string): number => {
  return StorageService.getHighestMastery(name);
};
