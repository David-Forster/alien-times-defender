import { describe, it, expect, vi } from 'vitest';
import Phaser from 'phaser';

// Mock Phaser.Math.RND.between
vi.mock('phaser', () => ({
  default: {
    Math: {
      RND: {
        between: vi.fn(),
      },
    },
  },
  Math: {
    RND: {
      between: vi.fn(),
    },
  },
}));

import { getRandomStarfieldPath } from '../starfieldSelector';

describe('starfieldSelector', () => {
  describe('getRandomStarfieldPath', () => {
    const expectedPaths = [
      'assets/starfields/Blue Nebula 1 - 1024x1024.png',
      'assets/starfields/Blue Nebula 2 - 1024x1024.png',
      'assets/starfields/Blue Nebula 3 - 1024x1024.png',
      'assets/starfields/Blue Nebula 4 - 1024x1024.png',
      'assets/starfields/Blue Nebula 5 - 1024x1024.png',
      'assets/starfields/Blue Nebula 6 - 1024x1024.png',
      'assets/starfields/Blue Nebula 7 - 1024x1024.png',
      'assets/starfields/Blue Nebula 8 - 1024x1024.png',
      'assets/starfields/Green Nebula 1 - 1024x1024.png',
      'assets/starfields/Green Nebula 2 - 1024x1024.png',
      'assets/starfields/Green Nebula 3 - 1024x1024.png',
      'assets/starfields/Green Nebula 4 - 1024x1024.png',
      'assets/starfields/Green Nebula 5 - 1024x1024.png',
      'assets/starfields/Green Nebula 6 - 1024x1024.png',
      'assets/starfields/Green Nebula 7 - 1024x1024.png',
      'assets/starfields/Green Nebula 8 - 1024x1024.png',
      'assets/starfields/Purple Nebula 1 - 1024x1024.png',
      'assets/starfields/Purple Nebula 2 - 1024x1024.png',
      'assets/starfields/Purple Nebula 3 - 1024x1024.png',
      'assets/starfields/Purple Nebula 4 - 1024x1024.png',
      'assets/starfields/Purple Nebula 5 - 1024x1024.png',
      'assets/starfields/Purple Nebula 6 - 1024x1024.png',
      'assets/starfields/Purple Nebula 7 - 1024x1024.png',
      'assets/starfields/Purple Nebula 8 - 1024x1024.png',
      'assets/starfields/Starfield 1 - 1024x1024.png',
      'assets/starfields/Starfield 2 - 1024x1024.png',
      'assets/starfields/Starfield 3 - 1024x1024.png',
      'assets/starfields/Starfield 4 - 1024x1024.png',
      'assets/starfields/Starfield 5 - 1024x1024.png',
      'assets/starfields/Starfield 7 - 1024x1024.png',
      'assets/starfields/Starfield 8 - 1024x1024.png',
    ];

    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should return a string', () => {
      vi.mocked(Phaser.Math.RND.between).mockReturnValue(0);

      const result = getRandomStarfieldPath();

      expect(typeof result).toBe('string');
    });

    it('should return a path that starts with assets/starfields/', () => {
      vi.mocked(Phaser.Math.RND.between).mockReturnValue(5);

      const result = getRandomStarfieldPath();

      expect(result.startsWith('assets/starfields/')).toBe(true);
    });

    it('should return the first path when random index is 0', () => {
      vi.mocked(Phaser.Math.RND.between).mockReturnValue(0);

      const result = getRandomStarfieldPath();

      expect(result).toBe(expectedPaths[0]);
      expect(Phaser.Math.RND.between).toHaveBeenCalledWith(
        0,
        expectedPaths.length - 1,
      );
    });

    it('should return the last path when random index is 30', () => {
      vi.mocked(Phaser.Math.RND.between).mockReturnValue(30);

      const result = getRandomStarfieldPath();

      expect(result).toBe(expectedPaths[30]);
      expect(Phaser.Math.RND.between).toHaveBeenCalledWith(
        0,
        expectedPaths.length - 1,
      );
    });

    it('should return a middle path when random index is 15', () => {
      vi.mocked(Phaser.Math.RND.between).mockReturnValue(15);

      const result = getRandomStarfieldPath();

      expect(result).toBe(expectedPaths[15]);
      expect(Phaser.Math.RND.between).toHaveBeenCalledWith(
        0,
        expectedPaths.length - 1,
      );
    });

    it('should return a valid path from the expected paths array', () => {
      vi.mocked(Phaser.Math.RND.between).mockReturnValue(10);

      const result = getRandomStarfieldPath();

      expect(expectedPaths).toContain(result);
    });

    it('should call Phaser.Math.RND.between with correct range', () => {
      vi.mocked(Phaser.Math.RND.between).mockReturnValue(0);

      getRandomStarfieldPath();

      expect(Phaser.Math.RND.between).toHaveBeenCalledWith(0, 30);
    });

    // Edge case: if between returns out of range, but since it's controlled, assume it doesn't
    // But to test robustness, perhaps mock to return -1 or 31, but function doesn't handle it, so maybe not necessary
  });
});
