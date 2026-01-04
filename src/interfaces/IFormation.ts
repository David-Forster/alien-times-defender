/**
 * Interface for puzzle ship formation in bonus waves.
 * Represents a group of puzzle ships moving together in a specific pattern.
 */

import { IBonusPuzzleShip } from './IBonusPuzzleShip';
import { IPath } from './IPath';

export interface IFormation {
  id: string;
  ships: IBonusPuzzleShip[];
  path: IPath;
  isComplete: boolean;
  destroyedCount: number;
  totalShips: number;
  startTime: number; // timestamp when formation started
  endTime?: number; // timestamp when formation ended (all ships destroyed or left screen)
}
