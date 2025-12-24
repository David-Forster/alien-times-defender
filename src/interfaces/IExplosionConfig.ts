/**
 * Defines the interface for explosion configuration, specifying position, type, and optional speed.
 * Ensures type safety for explosion parameters in the game system.
 */
export interface IExplosionConfig {
  x: number;
  y: number;
  type:
    | 'collision'
    | 'overheat'
    | 'instant'
    | 'veryFast'
    | 'fast'
    | 'medium'
    | 'slow';
  speed?: number; // Optional speed parameter for future use
}
