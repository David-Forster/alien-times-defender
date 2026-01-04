import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PuzzleShipManager } from '../PuzzleShipManager';
import { IPath } from '../../interfaces/IPath';

describe('PuzzleShipManager', () => {
  let puzzleShipManager: PuzzleShipManager;
  let mockPath: IPath;
  let mockScene: any;
  let mockExplosionManager: any;

  beforeEach(() => {
    mockScene = {
      add: {
        sprite: vi.fn(() => ({
          setScale: vi.fn(),
          setPosition: vi.fn(),
          destroy: vi.fn(),
        })),
        text: vi.fn(() => ({
          setOrigin: vi.fn(),
          setPosition: vi.fn(),
          destroy: vi.fn(),
        })),
      },
    };
    mockExplosionManager = {
      createExplosion: vi.fn(),
    };
    puzzleShipManager = new PuzzleShipManager(mockScene, mockExplosionManager);
    mockPath = {
      id: 'test-path',
      name: 'Test Path',
      type: 'sweepLeft',
      duration: 10,
      waypoints: [],
      loop: false,
    };
  });

  describe('constructor', () => {
    it('should initialize with empty ships', () => {
      expect(puzzleShipManager.activeShips).toEqual([]);
    });
  });

  describe('createShip', () => {
    it('should create and return a new ship', () => {
      const puzzle = { question: '2+2', solution: 4 };
      const ship = puzzleShipManager.createShip(puzzle, mockPath, 'formation1');

      expect(ship.id).toMatch(/^ship_\d+_/);
      expect(ship.puzzle).toBe(puzzle);
      expect(ship.path).toBe(mockPath);
      expect(ship.isActive).toBe(true);
      expect(ship.isDestroyed).toBe(false);
      expect(ship.formationId).toBe('formation1');
      expect(ship.spawnTime).toBeDefined();
    });

    it('should add ship to active ships', () => {
      const puzzle = { question: '3*3', solution: 9 };
      puzzleShipManager.createShip(puzzle, mockPath, 'formation1');

      expect(puzzleShipManager.activeShips).toHaveLength(1);
      expect(puzzleShipManager.activeShips[0].puzzle.solution).toBe(9);
    });
  });

  describe('destroyShip', () => {
    it('should destroy active ship and return true', () => {
      const ship = puzzleShipManager.createShip(
        { question: '5+5', solution: 10 },
        mockPath,
        'formation1',
      );

      const result = puzzleShipManager.destroyShip(ship.id);

      expect(result).toBe(true);
      expect(ship.isDestroyed).toBe(true);
      expect(ship.isActive).toBe(false);
      expect(ship.destroyTime).toBeDefined();
    });

    it('should return false for non-existent ship', () => {
      const result = puzzleShipManager.destroyShip('nonexistent');
      expect(result).toBe(false);
    });

    it('should return false for already destroyed ship', () => {
      const ship = puzzleShipManager.createShip(
        { question: '1+1', solution: 2 },
        mockPath,
        'formation1',
      );
      ship.isDestroyed = true;

      const result = puzzleShipManager.destroyShip(ship.id);
      expect(result).toBe(false);
    });
  });

  describe('getActiveShips', () => {
    it('should return only active and not destroyed ships', () => {
      const ship1 = puzzleShipManager.createShip(
        { question: '2*3', solution: 6 },
        mockPath,
        'formation1',
      );
      const ship2 = puzzleShipManager.createShip(
        { question: '4*4', solution: 16 },
        mockPath,
        'formation1',
      );
      ship1.isDestroyed = true;

      const activeShips = puzzleShipManager.getActiveShips();

      expect(activeShips).toHaveLength(1);
      expect(activeShips[0].id).toBe(ship2.id);
    });

    it('should return empty array when no active ships', () => {
      expect(puzzleShipManager.getActiveShips()).toEqual([]);
    });
  });

  describe('findShipBySolution', () => {
    it('should return ship with matching solution', () => {
      const ship = puzzleShipManager.createShip(
        { question: '7*7', solution: 49 },
        mockPath,
        'formation1',
      );

      const found = puzzleShipManager.findShipBySolution(49);

      expect(found).toBe(ship);
    });

    it('should return null for non-matching solution', () => {
      puzzleShipManager.createShip(
        { question: '6*6', solution: 36 },
        mockPath,
        'formation1',
      );

      const found = puzzleShipManager.findShipBySolution(25);

      expect(found).toBeNull();
    });

    it('should return null for destroyed ship', () => {
      const ship = puzzleShipManager.createShip(
        { question: '8*8', solution: 64 },
        mockPath,
        'formation1',
      );
      ship.isDestroyed = true;

      const found = puzzleShipManager.findShipBySolution(64);

      expect(found).toBeNull();
    });

    it('should return null for inactive ship', () => {
      const ship = puzzleShipManager.createShip(
        { question: '9*9', solution: 81 },
        mockPath,
        'formation1',
      );
      ship.isActive = false;

      const found = puzzleShipManager.findShipBySolution(81);

      expect(found).toBeNull();
    });
  });

  describe('updateShips', () => {
    it('should remove destroyed ships after delay', () => {
      const ship = puzzleShipManager.createShip(
        { question: '10*10', solution: 100 },
        mockPath,
        'formation1',
      );
      ship.isDestroyed = true;
      ship.destroyTime = Date.now() - 2000; // 2 seconds ago

      puzzleShipManager.updateShips(1);

      expect(puzzleShipManager.activeShips).toHaveLength(0);
    });

    it('should keep recently destroyed ships', () => {
      const ship = puzzleShipManager.createShip(
        { question: '11*11', solution: 121 },
        mockPath,
        'formation1',
      );
      ship.isDestroyed = true;
      ship.destroyTime = Date.now() - 500; // 0.5 seconds ago

      puzzleShipManager.updateShips(1);

      expect(puzzleShipManager.activeShips).toHaveLength(1);
    });
  });

  describe('handlePuzzleSolution', () => {
    it('should destroy ship with matching solution and return true', () => {
      const ship = puzzleShipManager.createShip(
        { question: '2+2', solution: 4 },
        mockPath,
        'formation1',
      );

      const result = puzzleShipManager.handlePuzzleSolution(4);

      expect(result).toBe(true);
      expect(ship.isDestroyed).toBe(true);
      expect(ship.isActive).toBe(false);
    });

    it('should return false when no ship has matching solution', () => {
      puzzleShipManager.createShip(
        { question: '3+3', solution: 6 },
        mockPath,
        'formation1',
      );

      const result = puzzleShipManager.handlePuzzleSolution(10);

      expect(result).toBe(false);
    });

    it('should return false when matching ship is already destroyed', () => {
      const ship = puzzleShipManager.createShip(
        { question: '5+5', solution: 10 },
        mockPath,
        'formation1',
      );
      ship.isDestroyed = true;

      const result = puzzleShipManager.handlePuzzleSolution(10);

      expect(result).toBe(false);
    });

    it('should return false when matching ship is inactive', () => {
      const ship = puzzleShipManager.createShip(
        { question: '6+6', solution: 12 },
        mockPath,
        'formation1',
      );
      ship.isActive = false;

      const result = puzzleShipManager.handlePuzzleSolution(12);

      expect(result).toBe(false);
    });
  });

  describe('reset', () => {
    it('should clear all ships', () => {
      puzzleShipManager.createShip(
        { question: '12*12', solution: 144 },
        mockPath,
        'formation1',
      );
      puzzleShipManager.createShip(
        { question: '13*13', solution: 169 },
        mockPath,
        'formation1',
      );

      puzzleShipManager.reset();

      expect(puzzleShipManager.activeShips).toEqual([]);
    });
  });
});
