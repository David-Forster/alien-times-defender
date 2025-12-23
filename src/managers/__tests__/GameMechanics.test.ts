import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameMechanics } from '../GameMechanics';
import { SoundManager } from '../SoundManager';
import { LIVES_COUNT, MISSILE_SPEED, GT_X, GT_Y, EXPLOSION_INSTANT_DURATION, EXPLOSION_INSTANT_PARTICLES, EXPLOSION_INSTANT_COLOR, EXPLOSION_SLOW_DURATION, EXPLOSION_SLOW_PARTICLES, EXPLOSION_SLOW_COLOR, COLLISION_DURATION, COLLISION_PARTICLES, COLLISION_COLOR, OVERHEAT_DURATION, OVERHEAT_PARTICLES, OVERHEAT_COLOR } from '../../constants';
import Phaser from 'phaser';

// Mock dependencies
vi.mock('../SoundManager', () => ({
  SoundManager: class {
    explosionSound = { play: vi.fn() };
    laserSmallSound = { play: vi.fn() };
    tetheredSound = { stop: vi.fn() };
  }
}));

// Mock Phaser
vi.mock('phaser', () => ({
  default: {
    Scene: class {},
    Math: {
      Angle: {
        Between: vi.fn(() => Math.PI / 4)
      },
      DegToRad: vi.fn((deg) => deg * Math.PI / 180)
    }
  }
}));

// Mock IUIManager
const mockUIManager = {
  gunship: {
    x: GT_X,
    y: GT_Y,
    setVisible: vi.fn(),
    setActive: vi.fn()
  },
  puzzleShip: {
    x: 200,
    y: 150,
    destroy: vi.fn(),
    body: { velocity: { x: 0, y: 0 } }
  },
  isSwooping: false,
  isActivated: false,
  destroyLifeIcon: vi.fn(),
  showDeltaText: vi.fn(),
  activatePuzzleShip: vi.fn(),
  isMissileCollidingWithForceField: vi.fn(() => false),
  collapseForceField: vi.fn()
};

// Mock IInputHandler
const mockInputHandler = {
  puzzleManager: {
    deltas: [5, -3],
    puzzles: [{}, {}],
    times: [2.5, 3.0],
    correctness: [true, false],
    currentIndex: 2
  },
  startTimerAfterActivation: vi.fn()
};

describe('GameMechanics', () => {
  let gameMechanics: GameMechanics;
  let mockScene: any;
  let mockSoundManager: SoundManager;
  let mockOnGameOver: any;

  beforeEach(() => {
    vi.clearAllMocks();

    // Create mock missile/bomb groups
    const mockMissileGroup = {
      get: vi.fn(() => ({
        setActive: vi.fn(),
        setVisible: vi.fn(),
        body: { velocity: { x: 0, y: 0 } },
        destroy: vi.fn(),
        active: true,
        isGunshipMissile: false
      })),
      clear: vi.fn(),
      getChildren: vi.fn(() => [])
    };

    const mockBombGroup = {
      get: vi.fn(() => ({
        setActive: vi.fn(),
        setVisible: vi.fn(),
        body: { velocity: { x: 0, y: 0 } },
        destroy: vi.fn(),
        active: true
      })),
      clear: vi.fn(),
      getChildren: vi.fn(() => [])
    };

    // Create mock scene with required properties
    mockScene = {
      physics: {
        add: {
          group: vi.fn()
            .mockReturnValueOnce(mockMissileGroup) // First call returns missile group
            .mockReturnValueOnce(mockBombGroup), // Second call returns bomb group
          overlap: vi.fn()
        },
        world: {
          disable: vi.fn()
        }
      },
      add: {
        sprite: vi.fn(() => ({
          play: vi.fn(() => ({
            setScale: vi.fn(),
            setTint: vi.fn(),
            destroy: vi.fn()
          })),
          setScale: vi.fn(),
          setTint: vi.fn(),
          destroy: vi.fn()
        })),
        tweens: {
          add: vi.fn()
        }
      },
      tweens: {
        add: vi.fn()
      },
      time: {
        delayedCall: vi.fn()
      },
      cameras: {
        main: { height: 600 }
      }
    };

    mockSoundManager = new SoundManager(mockScene);
    mockOnGameOver = vi.fn();

    const mockWaveManager = { waveConfig: { timeLimit: 25 } };
    gameMechanics = new GameMechanics(
      mockScene,
      mockUIManager as any,
      mockSoundManager,
      mockInputHandler as any,
      mockOnGameOver,
      undefined, // waveConfig
      undefined, // scoringSystem
      undefined, // onWaveComplete
      undefined, // onGameComplete
      mockWaveManager as any
    );
  });

  describe('initialization', () => {
    it('should initialize with correct default values', () => {
      expect(gameMechanics.lives).toBe(LIVES_COUNT);
      expect(gameMechanics.lastTimeTaken).toBe(0);
      expect(gameMechanics.hitThisFrame).toBe(false);
    });

    it('should initialize with provided onGameOver callback', () => {
      expect(gameMechanics.onGameOver).toBe(mockOnGameOver);
    });
  });

  describe('createMissiles', () => {
    it('should create missile group with correct configuration', () => {
      gameMechanics.createMissiles();

      expect(mockScene.physics.add.group).toHaveBeenCalledWith({
        defaultKey: 'bullet',
        maxSize: 10
      });
      expect(gameMechanics.missiles).toBeDefined();
    });
  });

  describe('createBombs', () => {
    it('should create bomb group with correct configuration', () => {
      gameMechanics.createBombs();

      expect(mockScene.physics.add.group).toHaveBeenCalledWith({
        defaultKey: 'bullet6',
        maxSize: 10
      });
      expect(gameMechanics.bombs).toBeDefined();
    });
  });

  describe('fireMissile', () => {
    beforeEach(() => {
      gameMechanics.createMissiles();
    });

    it('should fire missile towards puzzle ship', () => {
      const mockPuzzleShip = { x: 300, y: 200 };
      const timeTaken = 2.5;

      gameMechanics.fireMissile(mockPuzzleShip as any, timeTaken);

      expect(gameMechanics.lastTimeTaken).toBe(timeTaken);
      // Verify missile group get method was called
      expect(gameMechanics.missiles.get).toHaveBeenCalledWith(GT_X, GT_Y);
    });

    it('should calculate correct angle and velocity for missile', () => {
      const mockPuzzleShip = { x: 500, y: 400 };
      const timeTaken = 1.5;

      gameMechanics.fireMissile(mockPuzzleShip as any, timeTaken);

      // Verify Phaser.Math.Angle.Between was called with correct coordinates
      expect(Phaser.Math.Angle.Between).toHaveBeenCalledWith(GT_X, GT_Y, mockPuzzleShip.x, mockPuzzleShip.y);
    });
  });

  describe('fireGunshipMissile', () => {
    beforeEach(() => {
      gameMechanics.createMissiles();
    });

    it('should fire missile straight up from gunship', () => {
      gameMechanics.fireGunshipMissile();

      expect(gameMechanics.missiles.get).toHaveBeenCalledWith(GT_X, GT_Y);
      // The missile should have isGunshipMissile flag set
    });

    it('should fire missile when no gunship missile is in-flight', () => {
      // getChildren returns empty array by default, so no missile in-flight
      gameMechanics.fireGunshipMissile();

      expect(gameMechanics.missiles.get).toHaveBeenCalledWith(GT_X, GT_Y);
    });

    it('should not fire additional missile when one is already in-flight', () => {
      // First, fire a missile
      gameMechanics.fireGunshipMissile();
      expect(gameMechanics.missiles.get).toHaveBeenCalledTimes(1);

      // Now mock that there's an active gunship missile
      vi.mocked(gameMechanics.missiles.getChildren).mockReturnValue([
        { active: true, isGunshipMissile: true, x: 200, y: 300, destroy: vi.fn() } as any
      ]);

      // Try to fire again - should not fire
      gameMechanics.fireGunshipMissile();

      // get should still have been called only once
      expect(gameMechanics.missiles.get).toHaveBeenCalledTimes(1);
    });

    it('should fire missile after previous one is destroyed', () => {
      // First, fire a missile
      gameMechanics.fireGunshipMissile();
      expect(gameMechanics.missiles.get).toHaveBeenCalledTimes(1);

      // Now mock that the previous gunship missile has been destroyed (inactive and invisible)
      vi.mocked(gameMechanics.missiles.getChildren).mockReturnValue([
        { active: false, visible: false, isGunshipMissile: true, x: 200, y: 300, destroy: vi.fn() } as any
      ]);

      // Fire again - should fire a new missile
      gameMechanics.fireGunshipMissile();

      // get should have been called twice
      expect(gameMechanics.missiles.get).toHaveBeenCalledTimes(2);
    });
  });

  describe('launchBomb', () => {
    beforeEach(() => {
      gameMechanics.createBombs();
    });

    it('should launch bomb downward', () => {
      const x = 200, y = 100;

      gameMechanics.launchBomb(x, y);

      expect(mockSoundManager.laserSmallSound.play).toHaveBeenCalled();
    });
  });

  describe('destroyPuzzleShip', () => {
    it('should create explosion for fast destruction', () => {
      const mockPuzzleShip = { x: 200, y: 150, destroy: vi.fn() };
      const timeTaken = 2.5; // Fast time

      gameMechanics.destroyPuzzleShip(mockPuzzleShip as any, timeTaken);

      expect(mockSoundManager.tetheredSound.stop).toHaveBeenCalled();
      expect(mockPuzzleShip.destroy).toHaveBeenCalled();
      expect(mockScene.add.sprite).toHaveBeenCalled();
    });

    it('should spin off puzzle ship for slow destruction', () => {
      const mockPuzzleShip = { x: 200, y: 150, destroy: vi.fn() };
      const timeTaken = 15; // Slow time

      gameMechanics.destroyPuzzleShip(mockPuzzleShip as any, timeTaken);

      expect(mockScene.physics.world.disable).toHaveBeenCalledWith(mockPuzzleShip);
      expect(mockScene.tweens.add).toHaveBeenCalled();
    });
  });

  describe('onMissileHit', () => {
    it('should handle missile hit correctly', () => {
      const mockMissile = { destroy: vi.fn() };
      const delta = 5;

      gameMechanics.onMissileHit(mockUIManager.puzzleShip, mockMissile, delta);

      expect(mockMissile.destroy).toHaveBeenCalled();
      expect(mockSoundManager.explosionSound.play).toHaveBeenCalled();
      expect(mockUIManager.showDeltaText).toHaveBeenCalledWith(delta, mockUIManager.puzzleShip.x + 130, mockUIManager.puzzleShip.y);
    });
  });

  describe('onGunshipCollision', () => {
    it('should handle gunship collision and lose life', () => {
      gameMechanics.onGunshipCollision(mockUIManager.puzzleShip, mockUIManager.gunship);

      expect(mockUIManager.isSwooping).toBe(false);
      expect(mockSoundManager.explosionSound.play).toHaveBeenCalled();
      expect(mockUIManager.gunship.setVisible).toHaveBeenCalledWith(false);
      expect(mockUIManager.gunship.setActive).toHaveBeenCalledWith(false);
      expect(mockUIManager.destroyLifeIcon).toHaveBeenCalledWith(LIVES_COUNT - 1);
    });

    it('should trigger game over when lives reach zero', () => {
      // Set lives to 0 so it becomes -1 after collision
      gameMechanics.lives = 0;

      gameMechanics.onGunshipCollision(mockUIManager.puzzleShip, mockUIManager.gunship);

      expect(mockOnGameOver).toHaveBeenCalledWith(
        mockInputHandler.puzzleManager.deltas,
        mockInputHandler.puzzleManager.puzzles.slice(0, mockInputHandler.puzzleManager.currentIndex),
        mockInputHandler.puzzleManager.times,
        mockInputHandler.puzzleManager.correctness
      );
    });
  });

  describe('onBombHit', () => {
    it('should handle bomb hit on puzzle ship', () => {
      const mockBomb = { destroy: vi.fn() };

      gameMechanics.onBombHit(mockUIManager.puzzleShip, mockBomb);

      expect(mockBomb.destroy).toHaveBeenCalled();
      expect(mockSoundManager.explosionSound.play).toHaveBeenCalled();
    });
  });

  describe('onBombHitGunship', () => {
    it('should handle bomb hit on gunship and lose life', () => {
      const mockBomb = { x: 300, y: 400, destroy: vi.fn() };

      gameMechanics.onBombHitGunship(mockUIManager.gunship, mockBomb);

      expect(mockBomb.destroy).toHaveBeenCalled();
      expect(mockSoundManager.explosionSound.play).toHaveBeenCalled();
      expect(mockUIManager.gunship.setVisible).toHaveBeenCalledWith(false);
      expect(mockUIManager.gunship.setActive).toHaveBeenCalledWith(false);
      expect(mockUIManager.destroyLifeIcon).toHaveBeenCalledWith(LIVES_COUNT - 1);
    });

    it('should prevent multiple life losses in same frame', () => {
      gameMechanics.hitThisFrame = true;
      const mockBomb = { x: 300, y: 400, destroy: vi.fn() };

      gameMechanics.onBombHitGunship(mockUIManager.gunship, mockBomb);

      expect(mockUIManager.destroyLifeIcon).not.toHaveBeenCalled();
    });
  });

  describe('loseLife', () => {
    it('should decrement lives and destroy life icon', () => {
      const initialLives = gameMechanics.lives;

      gameMechanics.loseLife(mockUIManager as any);

      expect(gameMechanics.lives).toBe(initialLives - 1);
      expect(mockUIManager.destroyLifeIcon).toHaveBeenCalledWith(initialLives - 1);
    });

    it('should not destroy life icon when lives go below 0', () => {
      gameMechanics.lives = 0;

      gameMechanics.loseLife(mockUIManager as any);

      expect(gameMechanics.lives).toBe(-1);
      expect(mockUIManager.destroyLifeIcon).not.toHaveBeenCalled();
    });
  });

  describe('createExplosion', () => {
    it('should create instant explosion for very fast times', () => {
      const x = 200, y = 150, timeTaken = 1.5;

      gameMechanics.createExplosion(x, y, timeTaken);

      expect(mockScene.add.sprite).toHaveBeenCalledWith(x, y, 'explosion');
      expect(mockScene.time.delayedCall).toHaveBeenCalledWith(EXPLOSION_INSTANT_DURATION, expect.any(Function));
    });

    it('should create slow explosion for slow times', () => {
      const x = 200, y = 150, timeTaken = 15;

      gameMechanics.createExplosion(x, y, timeTaken);

      expect(mockScene.add.sprite).toHaveBeenCalledWith(x, y, 'explosion');
      expect(mockScene.time.delayedCall).toHaveBeenCalledWith(EXPLOSION_SLOW_DURATION, expect.any(Function));
    });

    it('should create collision explosion for timeTaken -2', () => {
      const x = 200, y = 150, timeTaken = -2;

      gameMechanics.createExplosion(x, y, timeTaken);

      expect(mockScene.add.sprite).toHaveBeenCalledWith(x, y, 'explosion');
      expect(mockScene.time.delayedCall).toHaveBeenCalledWith(COLLISION_DURATION, expect.any(Function));
    });

    it('should create overheat explosion for timeTaken -1', () => {
      const x = 200, y = 150, timeTaken = -1;

      gameMechanics.createExplosion(x, y, timeTaken);

      expect(mockScene.add.sprite).toHaveBeenCalledWith(x, y, 'explosion');
      expect(mockScene.time.delayedCall).toHaveBeenCalledWith(OVERHEAT_DURATION, expect.any(Function));
    });
  });

  describe('clearMissiles and clearBombs', () => {
    beforeEach(() => {
      gameMechanics.createMissiles();
      gameMechanics.createBombs();
    });

    it('should clear all missiles', () => {
      gameMechanics.clearMissiles();

      expect(gameMechanics.missiles.clear).toHaveBeenCalledWith(true, true);
    });

    it('should clear all bombs', () => {
      gameMechanics.clearBombs();

      expect(gameMechanics.bombs.clear).toHaveBeenCalledWith(true, true);
    });
  });

  describe('update', () => {
    beforeEach(() => {
      gameMechanics.createMissiles();
      gameMechanics.createBombs();
    });

    it('should reset hitThisFrame flag', () => {
      gameMechanics.hitThisFrame = true;

      gameMechanics.update();

      expect(gameMechanics.hitThisFrame).toBe(false);
    });

    it('should handle swooping puzzle ship movement', () => {
      mockUIManager.isSwooping = true;
      (mockUIManager.puzzleShip as any).body = { velocity: { x: 0, y: 0 }, setVelocity: vi.fn() };

      gameMechanics.update();

      // Should set velocity towards gunship
      expect((mockUIManager.puzzleShip as any).body.setVelocity).toHaveBeenCalled();
    });

    it('should handle gunship missile collision with force field', () => {
      mockUIManager.isActivated = false;
      mockUIManager.isMissileCollidingWithForceField = vi.fn(() => true);
      const mockMissile = { active: true, isGunshipMissile: true, x: 200, y: 300, destroy: vi.fn() };

      vi.mocked(gameMechanics.missiles.getChildren).mockReturnValue([mockMissile as any]);

      gameMechanics.update();

      expect(mockMissile.destroy).toHaveBeenCalled();
      expect(mockUIManager.activatePuzzleShip).toHaveBeenCalledWith(mockSoundManager, 25000);
      expect(mockInputHandler.startTimerAfterActivation).toHaveBeenCalled();
    });

    it('should destroy bombs that go off-screen', () => {
      const mockBomb = { y: 650, destroy: vi.fn() }; // Below screen height (600)

      vi.mocked(gameMechanics.bombs.getChildren).mockReturnValue([mockBomb as any]);

      gameMechanics.update();

      expect(mockBomb.destroy).toHaveBeenCalled();
    });
  });

  describe('setupCollision', () => {
    it('should set up physics overlaps for collision detection', () => {
      const mockPuzzleShip = { x: 200, y: 150 };

      gameMechanics.setupCollision(mockPuzzleShip as any, 5);

      expect(mockScene.physics.add.overlap).toHaveBeenCalledTimes(2);
    });
  });

  describe('setupBombGunshipCollision', () => {
    it('should set up bomb-gunship collision detection', () => {
      gameMechanics.setupBombGunshipCollision();

      expect(mockScene.physics.add.overlap).toHaveBeenCalledWith(
        gameMechanics.bombs,
        mockUIManager.gunship,
        expect.any(Function),
        null,
        gameMechanics
      );
    });
  });

  describe('explodeGunship', () => {
    it('should create overheat explosion at gunship position', () => {
      gameMechanics.explodeGunship();

      expect(mockScene.add.sprite).toHaveBeenCalledWith(GT_X, GT_Y, 'explosion');
    });
  });
});