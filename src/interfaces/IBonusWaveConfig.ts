/**
 * Interface for bonus wave configuration.
 * Defines settings for bonus wave rounds in wave challenge mode.
 */

export interface IBonusWaveConfig {
  totalShips: number;
  formations: IFormationConfig[];
  scoring: IBonusWaveScoring;
  timing: IBonusWaveTiming;
}

export interface IFormationConfig {
  id: string;
  shipCount: number;
  path: string;
  entryPoint: 'topLeft' | 'topRight' | 'topCenter';
  onScreenTime: number; // seconds
}

export interface IBonusWaveScoring {
  pointsPerShip: number;
  formationBonusMultiplier: number; // multiplier for formation bonus (points per ship in formation)
  waveCompletionBonus: number;
}

export interface IBonusWaveTiming {
  formationInterval: number; // seconds between formations
}
