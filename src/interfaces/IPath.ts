/**
 * Interface for movement paths in bonus waves.
 * Defines the trajectory that puzzle ship formations follow.
 */

export interface IPath {
  id: string;
  name: string;
  type: 'sweepLeft' | 'sweepRight' | 'doubleDive' | 'longSweep';
  duration: number; // total time for path in seconds
  waypoints: IWaypoint[];
  loop: boolean; // whether path loops
}

export interface IWaypoint {
  x: number;
  y: number;
  time: number; // time to reach this waypoint from start
  easing?: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';
}
