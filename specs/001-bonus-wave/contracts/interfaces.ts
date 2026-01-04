interface IBonusWaveConfig {
  totalShips: number; // Always 20
  formationCount: number; // e.g., 5
  shipsPerFormation: number[]; // Array of ship counts per formation
  pathTypes: PathType[]; // Array of path types for each formation
  entryPoints: EntryPoint[]; // Entry points for formations
  timeOnScreen: number; // Base time in seconds
  pointsPerShip: number;
  formationBonusMultiplier: number; // e.g., 100 points per ship
  waveBonus: number; // 5000 points
}

type PathType =
  | 'single-file'
  | 'double-width'
  | 'sweeping-arc'
  | 'looping-dive';

type EntryPoint = 'top-left' | 'top-right' | 'top-center';

interface IFormation {
  id: string;
  ships: IPuzzleShip[];
  pathType: PathType;
  entryPoint: EntryPoint;
  speed: number;
}

interface IPuzzleShip {
  id: string;
  puzzle: IPuzzle;
  position: { x: number; y: number };
  path: IPath;
  isActive: boolean;
  isDestroyed: boolean;
}

interface IPath {
  points: { x: number; y: number }[];
  duration: number;
}

interface IPuzzle {
  question: string;
  solution: number;
}
