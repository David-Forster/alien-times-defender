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
