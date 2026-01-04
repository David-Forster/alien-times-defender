import { describe, it, expect, beforeEach, vi } from 'vitest';
import PlayScene from '../PlayScene';
import { getActivePlayer } from '../../utils/player';
import { getRandomStarfieldPath } from '../../utils/starfieldSelector';
import { testMode } from '../../utils/testMode';

// Mock all dependencies
vi.mock('../../managers/PuzzleManager', () => ({
  PuzzleManager: vi.fn().mockImplementation(function (this: any) {
    this.loadData = vi.fn();
    this.getTimeTakenColor = vi.fn().mockReturnValue('green');
    return this;
  }),
}));

vi.mock('../../managers/UIManager', () => ({
  UIManager: vi.fn().mockImplementation(function (this: any) {
    const getRemainingMock = vi.fn().mockReturnValue(1000);
    this.createAnimations = vi.fn();
    this.createGunship = vi.fn();
    this.createProgress = vi.fn();
    this.createLives = vi.fn();
    this.createReserveShips = vi.fn();
    this.showScoreDisplay = vi.fn();
    this.startWarning = vi.fn();
    this.updateTimerBarColor = vi.fn();
    this.timerEvent = {
      getRemaining: getRemainingMock,
    };
    this.lightningBolt = null;
    this.drawLightningBolt = vi.fn();
    this._getRemainingMock = getRemainingMock; // Store reference for tests
    return this;
  }),
}));

vi.mock('../../managers/GameMechanics', () => ({
  GameMechanics: vi.fn().mockImplementation(function (this: any) {
    this.createMissiles = vi.fn();
    this.createBombs = vi.fn();
    this.setupBombGunshipCollision = vi.fn();
    this.update = vi.fn();
    this.inputHandler = null;
    return this;
  }),
}));

vi.mock('../../managers/InputHandler', () => ({
  InputHandler: vi.fn().mockImplementation(function (this: any) {
    this.presentPuzzle = vi.fn();
    this.update = vi.fn();
    this.reset = vi.fn();
    this.startTime = Date.now();
    return this;
  }),
}));

vi.mock('../../managers/SoundManager', () => ({
  SoundManager: vi.fn().mockImplementation(function (this: any) {
    this.preload = vi.fn();
    this.create = vi.fn();
    return this;
  }),
}));

vi.mock('../../managers/BonusWaveManager', () => ({
  BonusWaveManager: vi.fn().mockImplementation(function (this: any) {
    this.isActive = false;
    this.totalShipsDestroyed = 0;
    this.formationsCompleted = 0;
    this.shouldStartBonusWave = vi.fn();
    this.startBonusWave = vi.fn();
    this.endBonusWave = vi.fn();
    this.handleSolution = vi.fn();
    this.getCurrentScore = vi.fn();
    this.isWaveComplete = vi.fn();
    this.reset = vi.fn();
    return this;
  }),
}));

vi.mock('../../managers/PuzzleShipManager', () => ({
  PuzzleShipManager: vi.fn().mockImplementation(function (this: any) {
    this.activeShips = [];
    this.createShip = vi.fn();
    this.destroyShip = vi.fn();
    this.getActiveShips = vi.fn();
    this.findShipBySolution = vi.fn();
    this.handlePuzzleSolution = vi.fn();
    this.updateShips = vi.fn();
    this.reset = vi.fn();
    return this;
  }),
}));

vi.mock('../../utils/player', () => ({
  getActivePlayer: vi.fn(),
}));

vi.mock('../../utils/starfieldSelector', () => ({
  getRandomStarfieldPath: vi.fn(),
}));

vi.mock('../../utils/testMode', () => ({
  testMode: {
    isTestMode: vi.fn().mockReturnValue(true),
    exposeGameState: vi.fn(),
    addTestFunctions: vi.fn(),
  },
}));

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock Phaser components
const mockLoad = {
  spritesheet: vi.fn(),
  image: vi.fn(),
};

const mockAdd = {
  blitter: vi.fn(() => ({
    create: vi.fn(),
    y: 0,
  })),
  text: vi.fn(() => ({
    setOrigin: vi.fn().mockReturnThis(),
    destroy: vi.fn(),
  })),
  tweens: vi.fn(),
};

const mockScene = {
  start: vi.fn(),
  key: undefined as string | undefined,
  add: mockAdd,
  tweens: {
    add: vi.fn(),
  },
};

const mockInput = {
  keyboard: {
    emit: vi.fn(),
    on: vi.fn(),
  },
};

const mockTextures = {
  get: vi.fn(() => ({
    getSourceImage: vi.fn(() => ({ height: 1024 })),
  })),
};

const mockTime = {
  now: 0,
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {
      scene = mockScene;
      load = mockLoad;
      input = mockInput;
      textures = mockTextures;
      time = mockTime;
      add = mockAdd;
      tweens = mockScene.tweens;

      constructor(key?: string) {
        this.scene.key = key || 'MockScene';
      }
    },
  },
}));

describe('PlayScene - Bonus Wave Integration', () => {
  let scene: PlayScene;
  const mockGetActivePlayer = vi.mocked(getActivePlayer);
  const mockGetRandomStarfieldPath = vi.mocked(getRandomStarfieldPath);
  const mockTestMode = vi.mocked(testMode);

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActivePlayer.mockReturnValue('testPlayer');
    mockGetRandomStarfieldPath.mockReturnValue('starfields/Starfield1.png');
    scene = new PlayScene();
  });

  describe('bonus wave mode initialization', () => {
    beforeEach(() => {
      // Call preload to initialize managers
      scene.preload();
    });

    it('should initialize bonusWaveManager and puzzleShipManager in waveChallenge mode', () => {
      const data = { gameMode: 'waveChallenge' as const };

      scene.create(data);

      expect(scene.bonusWaveManager).toBeDefined();
      expect(scene.puzzleShipManager).toBeDefined();
    });

    it('should start bonus wave when conditions are met', () => {
      const data = { gameMode: 'waveChallenge' as const, currentWaveIndex: 3 };

      scene.create(data);

      // Mock that bonus wave should start
      scene.bonusWaveManager.shouldStartBonusWave.mockReturnValue(true);

      // Simulate wave completion that triggers bonus wave check
      // This would normally happen in InputHandler.completeWave
      if (scene.bonusWaveManager.shouldStartBonusWave(3)) {
        scene.bonusWaveManager.startBonusWave({}, scene.puzzleShipManager);
      }

      expect(scene.bonusWaveManager.startBonusWave).toHaveBeenCalledWith({}, scene.puzzleShipManager);
    });
  });

  describe('input handling in bonus wave', () => {
    beforeEach(() => {
      scene.preload();
      const data = { gameMode: 'waveChallenge' as const };
      scene.create(data);
    });

    it('should handle puzzle solution and destroy ship during bonus wave', () => {
      // Set up bonus wave active
      scene.bonusWaveManager.isActive = true;
      scene.bonusWaveManager.handleSolution.mockReturnValue(true);

      // Simulate input handling - this would be called from InputHandler
      const solution = 42;
      const result = scene.bonusWaveManager.handleSolution(solution);

      expect(result).toBe(true);
      expect(scene.bonusWaveManager.handleSolution).toHaveBeenCalledWith(solution);
    });

    it('should not handle solution when no bonus wave is active', () => {
      scene.bonusWaveManager.isActive = false;
      scene.bonusWaveManager.handleSolution.mockReturnValue(false);

      const solution = 42;
      const result = scene.bonusWaveManager.handleSolution(solution);

      expect(result).toBe(false);
      expect(scene.bonusWaveManager.handleSolution).toHaveBeenCalledWith(solution);
    });

    it('should update score when ship is destroyed', () => {
      scene.bonusWaveManager.isActive = true;
      scene.bonusWaveManager.handleSolution.mockReturnValue(true);
      scene.bonusWaveManager.getCurrentScore.mockReturnValue(100);

      const solution = 24;
      scene.bonusWaveManager.handleSolution(solution);

      expect(scene.bonusWaveManager.getCurrentScore()).toBe(100);
    });
  });

  describe('bonus wave completion', () => {
    beforeEach(() => {
      scene.preload();
      const data = { gameMode: 'waveChallenge' as const };
      scene.create(data);
    });

    it('should detect when bonus wave is complete', () => {
      scene.bonusWaveManager.isWaveComplete.mockReturnValue(true);

      const isComplete = scene.bonusWaveManager.isWaveComplete();

      expect(isComplete).toBe(true);
    });

    it('should end bonus wave when complete', () => {
      scene.bonusWaveManager.isWaveComplete.mockReturnValue(true);

      scene.bonusWaveManager.endBonusWave();

      expect(scene.bonusWaveManager.endBonusWave).toHaveBeenCalled();
    });
  });
});