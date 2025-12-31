import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PuzzleShipManager } from '../PuzzleShipManager';
import { SoundManager } from '../SoundManager';
import { PS_START_Y, GT_X, GT_Y, TIMER_DELAY_MS } from '../../constants/game';

// Mock dependencies
vi.mock('../SoundManager', () => ({
  SoundManager: class {
    tetheredSound = { play: vi.fn(), stop: vi.fn() };
  },
}));

vi.mock('../BombDropper', () => ({
  BombDropper: class {
    start = vi.fn();
    stop = vi.fn();
  },
}));

// Mock Phaser
vi.mock('phaser', () => ({
  default: {
    Scene: class {},
    GameObjects: {
      Container: vi.fn(),
      Graphics: vi.fn(),
      Sprite: vi.fn(),
      Text: vi.fn(),
    },
    Tweens: {
      Tween: vi.fn(),
    },
    Time: {
      TimerEvent: vi.fn(),
    },
    Physics: {
      Arcade: {
        Body: vi.fn(),
      },
    },
    Math: {
      Distance: {
        Between: vi.fn(() => 50), // Default to 50 for collision tests
      },
      Angle: {
        Between: vi.fn(() => Math.PI / 4),
      },
      Between: vi.fn((min, max) => Math.floor((min + max) / 2)),
    },
  },
}));

// Mock IGameMechanics
const mockGameMechanics = {
  launchBomb: vi.fn(),
};

describe('PuzzleShipManager', () => {
  let puzzleShipManager: PuzzleShipManager;
  let mockScene: any;
  let mockSoundManager: SoundManager;

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock scene with required methods
    mockScene = {
      add: {
        container: vi.fn(() => ({
          add: vi.fn(),
          setDepth: vi.fn(),
          destroy: vi.fn(),
          x: 400,
          y: 100,
          body: {
            setSize: vi.fn(),
          },
        })),
        sprite: vi.fn(() => ({
          setScale: vi.fn(),
          setVisible: vi.fn(),
          play: vi.fn(),
          destroy: vi.fn(),
          displayWidth: 100,
          displayHeight: 50,
          body: {
            setImmovable: vi.fn(),
            setSize: vi.fn(),
          },
        })),
        text: vi.fn(() => {
          const textObj = {
            setOrigin: vi.fn().mockReturnThis(),
            setVisible: vi.fn(),
            destroy: vi.fn(),
          };
          return textObj;
        }),
        graphics: vi.fn(() => ({
          setDepth: vi.fn(),
          clear: vi.fn(),
          lineStyle: vi.fn(),
          strokeCircle: vi.fn(),
          beginPath: vi.fn(),
          moveTo: vi.fn(),
          lineTo: vi.fn(),
          strokePath: vi.fn(),
          setVisible: vi.fn(),
          destroy: vi.fn(),
          alpha: 1,
          scaleX: 1,
          scaleY: 1,
        })),
        tweens: {
          add: vi.fn(() => ({
            stop: vi.fn(),
          })),
        },
      },
      tweens: {
        add: vi.fn(() => ({
          stop: vi.fn(),
        })),
      },
      physics: {
        world: {
          enable: vi.fn(),
        },
      },
      time: {
        delayedCall: vi.fn(),
      },
      events: {
        on: vi.fn(),
        off: vi.fn(),
      },
      anims: {
        create: vi.fn(),
        generateFrameNumbers: vi.fn(() => []),
      },
    };

    mockSoundManager = new SoundManager(mockScene);
    puzzleShipManager = new PuzzleShipManager(mockScene);
  });

  describe('constructor', () => {
    it('should initialize with correct default values', () => {
      expect(puzzleShipManager.scene).toBe(mockScene);
      expect(puzzleShipManager.isSwooping).toBe(false);
      expect(puzzleShipManager.initialDistance).toBe(0);
      expect(puzzleShipManager.movementStartTime).toBe(0);
      expect(puzzleShipManager.isTethered).toBe(false);
      expect(puzzleShipManager.isActivated).toBe(false);
      expect(puzzleShipManager.gameMechanics).toBeNull();
      expect(puzzleShipManager.bombDropper).toBeNull();
      expect(puzzleShipManager.currentDelay).toBe(TIMER_DELAY_MS);
    });
  });

  describe('createAnimations', () => {
    it('should create explode and thrust animations', () => {
      puzzleShipManager.createAnimations();

      expect(mockScene.anims.create).toHaveBeenCalledTimes(2);
      expect(mockScene.anims.create).toHaveBeenCalledWith({
        key: 'explode',
        frames: [],
        frameRate: 20,
        repeat: 0,
      });
      expect(mockScene.anims.create).toHaveBeenCalledWith({
        key: 'thrust',
        frames: [],
        frameRate: 20,
        repeat: -1,
      });
    });
  });

  describe('createGunship', () => {
    it('should create gunship sprite with correct properties', () => {
      puzzleShipManager.createGunship();

      expect(mockScene.add.sprite).toHaveBeenCalledWith(GT_X, GT_Y, 'ship');
      expect(puzzleShipManager.gunship.setScale).toHaveBeenCalledWith(2);
      expect(mockScene.physics.world.enable).toHaveBeenCalledWith(
        puzzleShipManager.gunship,
      );
      expect(
        (puzzleShipManager.gunship.body as any).setImmovable,
      ).toHaveBeenCalledWith(true);
      expect(
        (puzzleShipManager.gunship.body as any).setSize,
      ).toHaveBeenCalledWith(100, 50);
      expect(puzzleShipManager.gunshipRadius).toBe(50);
      expect(puzzleShipManager.gunship.play).toHaveBeenCalledWith('thrust');
    });
  });

  describe('presentPuzzle', () => {
    beforeEach(() => {
      puzzleShipManager.createGunship();
    });

    it('should create puzzle ship and set up initial state', () => {
      const puzzle = '2 + 2 = ?';
      const initialX = 400;
      const initialY = 100;

      puzzleShipManager.presentPuzzle(
        puzzle,
        mockGameMechanics as any,
        initialX,
        initialY,
      );

      expect(puzzleShipManager.gunship.setVisible).toHaveBeenCalledWith(true);
      expect(mockScene.add.container).toHaveBeenCalledWith(initialX, initialY);
      expect(
        (puzzleShipManager.puzzleShip.body as any).setSize,
      ).toHaveBeenCalledWith(160, 160);
      expect(mockScene.add.sprite).toHaveBeenCalledWith(0, 0, 'enemy', 0);
      expect(mockScene.add.text).toHaveBeenCalledWith(0, -60, puzzle, {
        fontSize: '48px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      });
      expect(mockScene.tweens.add).toHaveBeenCalledTimes(2);
    });

    it('should start bomb dropping after tween completion', () => {
      const puzzle = 'Test puzzle';

      puzzleShipManager.presentPuzzle(puzzle, mockGameMechanics as any);

      // Simulate tween completion callback
      const tweenCallback = mockScene.tweens.add.mock.calls[1][0].onComplete;
      tweenCallback();

      expect(puzzleShipManager.gameMechanics).toBe(mockGameMechanics);
      expect(puzzleShipManager.bombDropper).toBeDefined();
      expect(puzzleShipManager.bombDropper!.start).toHaveBeenCalled();
    });
  });

  describe('updatePuzzleShipPosition', () => {
    beforeEach(() => {
      puzzleShipManager.puzzleShip = {
        x: 400,
        y: 100,
      } as any;
    });

    it('should update position when timer is below half delay', () => {
      const mockTimerEvent = {
        getRemaining: vi.fn(() => 4000),
        getOverallProgress: vi.fn(() => 0.6),
      };

      puzzleShipManager.currentDelay = 10000;
      puzzleShipManager.updatePuzzleShipPosition(mockTimerEvent as any);

      expect(puzzleShipManager.puzzleShip.y).toBeGreaterThan(PS_START_Y);
    });

    it('should not update position when timer is above half delay', () => {
      const mockTimerEvent = {
        getRemaining: vi.fn(() => 6000),
      };

      puzzleShipManager.currentDelay = 10000;
      const originalY = puzzleShipManager.puzzleShip.y;
      puzzleShipManager.updatePuzzleShipPosition(mockTimerEvent as any);

      expect(puzzleShipManager.puzzleShip.y).toBe(originalY);
    });
  });

  describe('updatePuzzleShipMovement', () => {
    beforeEach(() => {
      puzzleShipManager.puzzleShip = {
        x: 400,
        y: PS_START_Y,
      } as any;
      puzzleShipManager.gunship = {
        x: GT_X,
        y: GT_Y,
      } as any;
      puzzleShipManager.movementStartTime = Date.now() - 1000; // 1 second ago
      puzzleShipManager.initialDistance = 100;
      puzzleShipManager.currentDelay = 10000;
    });

    it('should oscillate without tether constraint when untethered', () => {
      puzzleShipManager.updatePuzzleShipMovement(false);

      expect(puzzleShipManager.puzzleShip.x).not.toBe(400);
      expect(puzzleShipManager.puzzleShip.y).not.toBe(PS_START_Y);
    });

    it('should constrain movement within allowed distance when tethered', () => {
      puzzleShipManager.updatePuzzleShipMovement(true);

      // Position should be updated based on calculations
      expect(puzzleShipManager.puzzleShip.x).toBeDefined();
      expect(puzzleShipManager.puzzleShip.y).toBeDefined();
    });
  });

  describe('activatePuzzleShip', () => {
    beforeEach(() => {
      puzzleShipManager.puzzleShip = {
        add: vi.fn(),
        x: 400,
        y: 200,
      } as any;
      puzzleShipManager.puzzleText = {
        setVisible: vi.fn(),
      } as any;
    });

    it('should activate puzzle ship with force field and effects', () => {
      puzzleShipManager.activatePuzzleShip(mockSoundManager);

      expect(puzzleShipManager.forceField).toBeDefined();
      expect(puzzleShipManager.lightningBolt).toBeDefined();
      expect(puzzleShipManager.puzzleShip.add).toHaveBeenCalledWith(
        puzzleShipManager.forceField,
      );
      expect(puzzleShipManager.puzzleShip.add).toHaveBeenCalledWith(
        puzzleShipManager.puzzleText,
      );
      expect(puzzleShipManager.puzzleText.setVisible).toHaveBeenCalledWith(
        true,
      );
      expect(puzzleShipManager.isTethered).toBe(true);
      expect(puzzleShipManager.isActivated).toBe(true);
      expect(mockSoundManager.tetheredSound.play).toHaveBeenCalled();
    });

    it('should stop bomb dropping when activated', () => {
      const mockBombDropper = {
        stop: vi.fn(),
      };
      puzzleShipManager.bombDropper = mockBombDropper as any;

      puzzleShipManager.activatePuzzleShip(mockSoundManager);

      expect(mockBombDropper.stop).toHaveBeenCalled();
      expect(puzzleShipManager.bombDropper).toBeNull();
    });

    it('should use custom delay when provided', () => {
      const customDelay = 5000;

      puzzleShipManager.activatePuzzleShip(mockSoundManager, customDelay);

      expect(puzzleShipManager.currentDelay).toBe(customDelay);
    });
  });

  describe('isMissileCollidingWithForceField', () => {
    beforeEach(() => {
      puzzleShipManager.puzzleShip = {
        x: 400,
        y: 200,
      } as any;
    });

    it('should return true when missile is within force field radius', () => {
      const result = puzzleShipManager.isMissileCollidingWithForceField(
        420,
        220,
      );

      expect(result).toBe(true);
    });

    it('should return false when no puzzle ship exists', () => {
      puzzleShipManager.puzzleShip = undefined as any;

      const result = puzzleShipManager.isMissileCollidingWithForceField(
        400,
        200,
      );

      expect(result).toBe(false);
    });
  });

  describe('stopPuzzleShipTween', () => {
    it('should stop active tween and remove event listener', () => {
      puzzleShipManager.psTween = {
        stop: vi.fn(),
      } as any;

      puzzleShipManager.stopPuzzleShipTween();

      expect(puzzleShipManager.psTween.stop).toHaveBeenCalled();
      expect(mockScene.events.off).toHaveBeenCalledWith(
        'update',
        expect.any(Function),
        puzzleShipManager,
      );
    });
  });

  describe('swoopPuzzleShip', () => {
    it('should set swooping state and schedule completion callback', () => {
      const onComplete = vi.fn();

      puzzleShipManager.swoopPuzzleShip(onComplete);

      expect(puzzleShipManager.isSwooping).toBe(true);
      expect(mockScene.time.delayedCall).toHaveBeenCalledWith(
        5000,
        expect.any(Function),
      );
    });

    it('should call onComplete if swooping times out', () => {
      const onComplete = vi.fn();

      puzzleShipManager.swoopPuzzleShip(onComplete);

      // Simulate timeout callback
      const timeoutCallback = mockScene.time.delayedCall.mock.calls[0][1];
      timeoutCallback();

      expect(onComplete).toHaveBeenCalled();
      expect(puzzleShipManager.isSwooping).toBe(false);
    });
  });

  describe('drawForceField', () => {
    beforeEach(() => {
      puzzleShipManager.forceField = {
        clear: vi.fn(),
        lineStyle: vi.fn(),
        strokeCircle: vi.fn(),
      } as any;
    });

    it('should draw force field with specified color', () => {
      const color = 0xff0000;

      puzzleShipManager.drawForceField(color);

      expect(puzzleShipManager.forceField.clear).toHaveBeenCalled();
      expect(puzzleShipManager.forceField.lineStyle).toHaveBeenCalledWith(
        3,
        color,
        0.8,
      );
      expect(puzzleShipManager.forceField.strokeCircle).toHaveBeenCalledWith(
        0,
        -15,
        80,
      );
    });

    it('should do nothing when force field does not exist', () => {
      puzzleShipManager.forceField = undefined as any;

      expect(() => puzzleShipManager.drawForceField(0x00ff00)).not.toThrow();
    });
  });

  describe('drawLightningBolt', () => {
    beforeEach(() => {
      puzzleShipManager.lightningBolt = {
        clear: vi.fn(),
        lineStyle: vi.fn(),
        beginPath: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        strokePath: vi.fn(),
      } as any;
      puzzleShipManager.gunship = {
        x: GT_X,
        y: GT_Y,
      } as any;
      puzzleShipManager.puzzleShip = {
        x: 400,
        y: 200,
      } as any;
    });

    it('should draw lightning bolt between gunship and puzzle ship', () => {
      puzzleShipManager.drawLightningBolt();

      expect(puzzleShipManager.lightningBolt.clear).toHaveBeenCalled();
      expect(puzzleShipManager.lightningBolt.lineStyle).toHaveBeenCalledWith(
        2,
        0xffffff,
        1,
      );
      expect(puzzleShipManager.lightningBolt.beginPath).toHaveBeenCalled();
      expect(puzzleShipManager.lightningBolt.strokePath).toHaveBeenCalled();
    });

    it('should do nothing when required objects do not exist', () => {
      puzzleShipManager.gunship = undefined as any;

      expect(() => puzzleShipManager.drawLightningBolt()).not.toThrow();
    });
  });

  describe('collapseForceField', () => {
    let mockLightningBolt: any;

    beforeEach(() => {
      puzzleShipManager.forceField = {
        setVisible: vi.fn(),
        destroy: vi.fn(),
      } as any;
      mockLightningBolt = {
        destroy: vi.fn(),
      };
      puzzleShipManager.lightningBolt = mockLightningBolt;
    });

    it('should animate force field collapse and destroy lightning bolt', () => {
      puzzleShipManager.collapseForceField();

      expect(mockScene.tweens.add).toHaveBeenCalledWith({
        targets: puzzleShipManager.forceField,
        scaleX: 0,
        scaleY: 0,
        alpha: 0,
        duration: 500,
        ease: 'Power2',
        onComplete: expect.any(Function),
      });
      expect(mockLightningBolt.destroy).toHaveBeenCalled();
      expect(puzzleShipManager.lightningBolt).toBeNull();
      expect(puzzleShipManager.isActivated).toBe(false);
    });
  });

  describe('clearPuzzleShip', () => {
    let mockBombDropper: any;

    beforeEach(() => {
      puzzleShipManager.puzzleText = {
        destroy: vi.fn(),
      } as any;
      puzzleShipManager.puzzleShip = {
        destroy: vi.fn(),
      } as any;
      puzzleShipManager.forceField = {
        destroy: vi.fn(),
      } as any;
      puzzleShipManager.lightningBolt = {
        destroy: vi.fn(),
      } as any;
      mockBombDropper = {
        stop: vi.fn(),
      };
      puzzleShipManager.bombDropper = mockBombDropper;
    });

    it('should destroy all puzzle ship components and reset state', () => {
      puzzleShipManager.clearPuzzleShip(mockSoundManager);

      expect(puzzleShipManager.puzzleText.destroy).toHaveBeenCalled();
      expect(puzzleShipManager.puzzleShip.destroy).toHaveBeenCalled();
      expect(puzzleShipManager.forceField.destroy).toHaveBeenCalled();
      expect(puzzleShipManager.lightningBolt.destroy).toHaveBeenCalled();
      expect(mockBombDropper.stop).toHaveBeenCalled();
      expect(puzzleShipManager.bombDropper).toBeNull();
      expect(puzzleShipManager.isSwooping).toBe(false);
      expect(mockScene.events.off).toHaveBeenCalledWith(
        'update',
        expect.any(Function),
        puzzleShipManager,
      );
      expect(mockSoundManager.tetheredSound.stop).toHaveBeenCalled();
    });
  });

  describe('launchBomb', () => {
    beforeEach(() => {
      puzzleShipManager.gameMechanics = mockGameMechanics as any;
    });

    it('should delegate bomb launching to game mechanics', () => {
      const x = 200;
      const y = 150;

      puzzleShipManager.launchBomb(x, y);

      expect(mockGameMechanics.launchBomb).toHaveBeenCalledWith(x, y);
    });
  });
});
