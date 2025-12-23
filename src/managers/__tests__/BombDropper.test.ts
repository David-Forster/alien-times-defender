import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock Phaser before importing BombDropper
vi.mock('phaser', () => ({
  default: {
    Math: {
      Between: vi.fn(),
    },
    Scene: class MockScene {},
    GameObjects: {
      Container: vi.fn(),
      Sprite: vi.fn(),
      Rectangle: vi.fn(),
      Graphics: vi.fn(),
    },
    Physics: {
      Arcade: {
        Sprite: vi.fn(),
      },
    },
    Animations: {
      AnimationManager: vi.fn(),
    },
    Time: {
      TimerEvent: vi.fn(),
    },
    Renderer: {
      WebGL: {
        WebGLRenderer: vi.fn(),
      },
    },
  },
}));

// Mock HTMLCanvasElement
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: vi.fn(() => ({
    fillStyle: '',
    fillRect: vi.fn(),
    clearRect: vi.fn(),
    getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(4) })),
    putImageData: vi.fn(),
    createImageData: vi.fn(() => new ImageData(1, 1)),
    setTransform: vi.fn(),
    drawImage: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    stroke: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    measureText: vi.fn(() => ({ width: 0 })),
    transform: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
  })),
  writable: true,
});

import { BombDropper } from '../BombDropper';

// Mock Phaser
const mockDelayedCall = vi.fn().mockReturnValue({
  remove: vi.fn(),
});

const mockScene = {
  time: {
    delayedCall: mockDelayedCall,
  },
};

const mockUIManager = {
  launchBomb: vi.fn(),
};

const mockPuzzleShip = {
  x: 100,
  y: 200,
};

describe('BombDropper', () => {
  let bombDropper: BombDropper;

  beforeEach(() => {
    vi.clearAllMocks();
    bombDropper = new BombDropper(
      mockScene as any,
      mockUIManager,
      mockPuzzleShip as any,
    );
  });

  describe('constructor', () => {
    it('should initialize with scene, uiManager, puzzleShip and default values', () => {
      expect(bombDropper.scene).toBe(mockScene);
      expect(bombDropper.uiManager).toBe(mockUIManager);
      expect(bombDropper.puzzleShip).toBe(mockPuzzleShip);
      expect(bombDropper.isActive).toBe(false);
      expect(bombDropper.dropCount).toBe(0);
      expect(bombDropper.dropTimer).toBe(null);
      expect(bombDropper.pauseTimer).toBe(null);
    });
  });

  describe('start', () => {
    it('should set isActive to true, reset dropCount, and call dropCycle', () => {
      const dropCycleSpy = vi.spyOn(bombDropper as any, 'dropCycle');

      bombDropper.start();

      expect(bombDropper.isActive).toBe(true);
      expect(bombDropper.dropCount).toBe(1); // dropCycle increments it
      expect(dropCycleSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('stop', () => {
    it('should set isActive to false and remove timers', () => {
      bombDropper.isActive = true;
      const dropTimerMock = { remove: vi.fn() };
      const pauseTimerMock = { remove: vi.fn() };
      bombDropper.dropTimer = dropTimerMock as any;
      bombDropper.pauseTimer = pauseTimerMock as any;

      bombDropper.stop();

      expect(bombDropper.isActive).toBe(false);
      expect(dropTimerMock.remove).toHaveBeenCalled();
      expect(pauseTimerMock.remove).toHaveBeenCalled();
      expect(bombDropper.dropTimer).toBe(null);
      expect(bombDropper.pauseTimer).toBe(null);
    });

    it('should handle null timers gracefully', () => {
      bombDropper.isActive = true;
      bombDropper.dropTimer = null;
      bombDropper.pauseTimer = null;

      bombDropper.stop();

      expect(bombDropper.isActive).toBe(false);
    });
  });
});
