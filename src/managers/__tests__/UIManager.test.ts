import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UIManager } from '../UIManager';
import { ClassicFeedbackStrategy } from '../ClassicFeedbackStrategy';
import { WaveFeedbackStrategy } from '../WaveFeedbackStrategy';
import { FeedbackUIManager } from '../FeedbackUIManager';

// Mock Phaser
const mockScene = {
  add: {
    text: vi.fn(),
    rectangle: vi.fn(),
    graphics: vi.fn(),
    blitter: vi.fn(),
  },
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
  },
}));

// Mock sub-managers
vi.mock('../PuzzleShipUIManager', () => ({
  PuzzleShipUIManager: vi.fn().mockImplementation(function (this: any) {
    this.launchBomb = vi.fn();
    this.createAnimations = vi.fn();
    this.createGunship = vi.fn();
    this.presentPuzzle = vi.fn();
    this.updatePuzzleShipPosition = vi.fn();
    this.activatePuzzleShip = vi.fn();
    this.isMissileCollidingWithForceField = vi.fn();
    this.stopPuzzleShipTween = vi.fn();
    this.swoopPuzzleShip = vi.fn();
    this.updateTimerBarColor = vi.fn();
    this.drawLightningBolt = vi.fn();
    this.collapseForceField = vi.fn();
    this.clearPuzzleShip = vi.fn();

    // Mock getters
    let isSwoopingValue = false;
    Object.defineProperty(this, 'gunship', { get: () => ({ x: 400, y: 500 }) });
    Object.defineProperty(this, 'puzzleShip', {
      get: () => ({ x: 400, y: 300 }),
    });
    Object.defineProperty(this, 'isSwooping', {
      get: () => isSwoopingValue,
      set: (value) => {
        isSwoopingValue = value;
      },
    });
    Object.defineProperty(this, 'isActivated', { get: () => true });
    Object.defineProperty(this, 'lightningBolt', { get: () => null });
  }),
}));

vi.mock('../InputUIManager', () => ({
  InputUIManager: vi.fn().mockImplementation(function (this: any) {
    this.createInputUI = vi.fn();
    this.createTimerBar = vi.fn();
    this.setInputText = vi.fn();
    this.startTimer = vi.fn();
    this.stopTimer = vi.fn();
    this.hideInputUI = vi.fn();
    this.clearInputUI = vi.fn();
    this.showFeedback = vi.fn();
    this.updateTimerBarColor = vi.fn();
    this.startWarning = vi.fn();
    Object.defineProperty(this, 'timerEvent', {
      get: () => ({ getRemaining: vi.fn(() => 1000) }),
    });
  }),
}));

vi.mock('../ClassicFeedbackStrategy', () => ({
  ClassicFeedbackStrategy: vi.fn(),
}));

vi.mock('../WaveFeedbackStrategy', () => ({
  WaveFeedbackStrategy: vi.fn(),
}));

vi.mock('../FeedbackUIManager', () => ({
  FeedbackUIManager: vi.fn().mockImplementation(function (this: any) {
    this.createProgress = vi.fn();
    this.createLives = vi.fn();
    this.createReserveShips = vi.fn();
    this.showFeedback = vi.fn();
    this.showDeltaText = vi.fn();
    this.updateProgress = vi.fn();
    this.clearFeedback = vi.fn();
    this.destroyLifeIcon = vi.fn();
    this.showPuzzleScore = vi.fn();
    this.showWaveComplete = vi.fn();
    this.showWaveProgress = vi.fn();
    this.showScoreDisplay = vi.fn();
    this.showWaveTransition = vi.fn();
    this.showWaveSpecialRules = vi.fn();
    this.updateWaveUI = vi.fn();
    this.showScoreBreakdown = vi.fn();
    this.showIntermission = vi.fn();
    this.showWaveIndicators = vi.fn();

    Object.defineProperty(this, 'reserveShips', { get: () => [] });
  }),
}));

describe('UIManager', () => {
  let uiManager: UIManager;

  beforeEach(() => {
    vi.clearAllMocks();
    uiManager = new UIManager(mockScene as any, 'classic', 0);
  });

  describe('constructor', () => {
    it('should create FeedbackUIManager for classic mode', () => {
      vi.clearAllMocks();
      new UIManager(mockScene as any, 'classic', 0);

      expect(FeedbackUIManager).toHaveBeenCalledWith(mockScene, 'classic', 0);
    });

    it('should create FeedbackUIManager for waveChallenge mode with initialScore', () => {
      vi.clearAllMocks();
      new UIManager(mockScene as any, 'waveChallenge', 100);

      expect(FeedbackUIManager).toHaveBeenCalledWith(
        mockScene,
        'waveChallenge',
        100,
      );
    });

    it('should handle different initial scores', () => {
      vi.clearAllMocks();
      new UIManager(mockScene as any, 'waveChallenge', 500);

      expect(FeedbackUIManager).toHaveBeenCalledWith(
        mockScene,
        'waveChallenge',
        500,
      );
    });
  });

  describe('delegation to sub-managers', () => {
    it('should delegate createAnimations to puzzleShipUIManager', () => {
      uiManager.createAnimations();

      expect(
        uiManager['puzzleShipUIManager'].createAnimations,
      ).toHaveBeenCalled();
    });

    it('should delegate createGunship to puzzleShipUIManager', () => {
      uiManager.createGunship();

      expect(uiManager['puzzleShipUIManager'].createGunship).toHaveBeenCalled();
    });

    it('should delegate createProgress to feedbackUIManager', () => {
      uiManager.createProgress();

      expect(uiManager['feedbackUIManager'].createProgress).toHaveBeenCalled();
    });

    it('should delegate showWaveProgress to feedbackUIManager', () => {
      const progress = {
        currentWave: 1,
        totalWaves: 3,
        puzzlesCompleted: 5,
        puzzlesRequired: 10,
      };

      uiManager.showWaveProgress(progress);

      expect(
        uiManager['feedbackUIManager'].showWaveProgress,
      ).toHaveBeenCalledWith(progress);
    });
  });

  describe('progress display', () => {
    it('should delegate updateProgress to feedbackUIManager', () => {
      uiManager.updateProgress(5, 10);

      expect(
        uiManager['feedbackUIManager'].updateProgress,
      ).toHaveBeenCalledWith(5, 10);
    });

    it('should show wave-specific progress in multi-wave mode', () => {
      const waveProgress = {
        currentWave: 2,
        totalWaves: 3,
        puzzlesCompleted: 7,
        puzzlesRequired: 8,
      };

      uiManager.showWaveProgress(waveProgress);

      expect(
        uiManager['feedbackUIManager'].showWaveProgress,
      ).toHaveBeenCalledWith(waveProgress);
    });
  });

  describe('getters', () => {
    it('should return gunship from puzzleShipManager', () => {
      const gunship = uiManager.gunship;

      expect(gunship).toEqual({ x: 400, y: 500 });
    });

    it('should return puzzleShip from puzzleShipManager', () => {
      const puzzleShip = uiManager.puzzleShip;

      expect(puzzleShip).toEqual({ x: 400, y: 300 });
    });

    it('should return isActivated from puzzleShipManager', () => {
      const isActivated = uiManager.isActivated;

      expect(isActivated).toBe(true);
    });

    it('should return reserveShips from feedbackUIManager', () => {
      const reserveShips = uiManager.reserveShips;

      expect(reserveShips).toEqual([]);
    });

    it('should return timerEvent from inputUIManager', () => {
      const timerEvent = uiManager.timerEvent;

      expect(timerEvent.getRemaining).toBeDefined();
    });
  });

  describe('setters', () => {
    it('should set isSwooping on puzzleShipUIManager', () => {
      uiManager.isSwooping = true;

      expect(uiManager['puzzleShipUIManager'].isSwooping).toBe(true);
    });
  });

  describe('additional getters', () => {
    it('should return isSwooping from puzzleShipManager', () => {
      const isSwooping = uiManager.isSwooping;

      expect(isSwooping).toBe(false); // default value in mock
    });

    it('should return lightningBolt from puzzleShipManager', () => {
      const lightningBolt = uiManager.lightningBolt;

      expect(lightningBolt).toBe(null); // mocked value
    });
  });

  describe('additional delegation tests', () => {
    it('should delegate launchBomb to puzzleShipUIManager', () => {
      uiManager.launchBomb(100, 200);

      expect(uiManager['puzzleShipUIManager'].launchBomb).toHaveBeenCalledWith(
        100,
        200,
      );
    });

    it('should delegate createLives to feedbackUIManager', () => {
      uiManager.createLives(3);

      expect(uiManager['feedbackUIManager'].createLives).toHaveBeenCalledWith(
        3,
      );
    });

    it('should delegate createReserveShips to feedbackUIManager', () => {
      uiManager.createReserveShips(5);

      expect(
        uiManager['feedbackUIManager'].createReserveShips,
      ).toHaveBeenCalledWith(5);
    });

    it('should delegate presentPuzzle to puzzleShipUIManager', () => {
      const mockGameMechanics = {} as any;
      uiManager.presentPuzzle('test', mockGameMechanics, 400, 100, 0.5, '48px');

      expect(
        uiManager['puzzleShipUIManager'].presentPuzzle,
      ).toHaveBeenCalledWith('test', mockGameMechanics, 400, 100, 0.5, '48px');
    });

    it('should delegate setInputText to inputUIManager', () => {
      uiManager.setInputText('hello');

      expect(uiManager['inputUIManager'].setInputText).toHaveBeenCalledWith(
        'hello',
      );
    });

    it('should delegate startTimer to inputUIManager', () => {
      const callback = vi.fn();
      uiManager.startTimer(callback, 1000);

      expect(uiManager['inputUIManager'].startTimer).toHaveBeenCalledWith(
        callback,
        1000,
      );
    });

    it('should delegate stopTimer to inputUIManager', () => {
      uiManager.stopTimer();

      expect(uiManager['inputUIManager'].stopTimer).toHaveBeenCalled();
    });

    it('should delegate updatePuzzleShipPosition to puzzleShipUIManager', () => {
      const mockTimerEvent = {} as any;
      uiManager.updatePuzzleShipPosition(mockTimerEvent);

      expect(
        uiManager['puzzleShipUIManager'].updatePuzzleShipPosition,
      ).toHaveBeenCalledWith(mockTimerEvent);
    });

    it('should delegate activatePuzzleShip to puzzleShipUIManager and inputUIManager', () => {
      const mockSoundManager = {} as any;
      uiManager.activatePuzzleShip(mockSoundManager, 500);

      expect(
        uiManager['puzzleShipUIManager'].activatePuzzleShip,
      ).toHaveBeenCalledWith(mockSoundManager, 500);
      expect(uiManager['inputUIManager'].createInputUI).toHaveBeenCalled();
      expect(uiManager['inputUIManager'].createTimerBar).toHaveBeenCalledWith(
        500,
      );
    });

    it('should delegate isMissileCollidingWithForceField to puzzleShipUIManager', () => {
      const result = uiManager.isMissileCollidingWithForceField(150, 250);

      expect(
        uiManager['puzzleShipUIManager'].isMissileCollidingWithForceField,
      ).toHaveBeenCalledWith(150, 250);
    });

    it('should delegate showFeedback to inputUIManager and feedbackUIManager', () => {
      uiManager.showFeedback('test', 'red', 100);

      expect(uiManager['inputUIManager'].hideInputUI).toHaveBeenCalled();
      expect(uiManager['feedbackUIManager'].showFeedback).toHaveBeenCalledWith(
        'test',
        'red',
        100,
      );
    });

    it('should delegate showDeltaText to feedbackUIManager', () => {
      uiManager.showDeltaText(50, 200, 300);

      expect(uiManager['feedbackUIManager'].showDeltaText).toHaveBeenCalledWith(
        50,
        200,
        300,
      );
    });

    it('should delegate clearUI to sub-managers', () => {
      const mockSoundManager = {} as any;
      uiManager.clearUI(mockSoundManager);

      expect(
        uiManager['puzzleShipUIManager'].clearPuzzleShip,
      ).toHaveBeenCalledWith(mockSoundManager);
      expect(uiManager['inputUIManager'].clearInputUI).toHaveBeenCalled();
      expect(uiManager['feedbackUIManager'].clearFeedback).toHaveBeenCalled();
    });

    it('should delegate destroyLifeIcon to feedbackUIManager', () => {
      uiManager.destroyLifeIcon(2);

      expect(
        uiManager['feedbackUIManager'].destroyLifeIcon,
      ).toHaveBeenCalledWith(2);
    });

    it('should delegate stopPuzzleShipTween to puzzleShipUIManager', () => {
      uiManager.stopPuzzleShipTween();

      expect(
        uiManager['puzzleShipUIManager'].stopPuzzleShipTween,
      ).toHaveBeenCalled();
    });

    it('should delegate swoopPuzzleShip to puzzleShipUIManager', () => {
      const onComplete = vi.fn();
      uiManager.swoopPuzzleShip(onComplete);

      expect(
        uiManager['puzzleShipUIManager'].swoopPuzzleShip,
      ).toHaveBeenCalledWith(onComplete);
    });

    it('should delegate updateTimerBarColor to inputUIManager and puzzleShipUIManager', () => {
      uiManager.updateTimerBarColor('green');

      expect(
        uiManager['inputUIManager'].updateTimerBarColor,
      ).toHaveBeenCalledWith('green');
      expect(
        uiManager['puzzleShipUIManager'].updateTimerBarColor,
      ).toHaveBeenCalledWith('green');
    });

    it('should delegate drawLightningBolt to puzzleShipUIManager', () => {
      uiManager.drawLightningBolt();

      expect(
        uiManager['puzzleShipUIManager'].drawLightningBolt,
      ).toHaveBeenCalled();
    });

    it('should delegate collapseForceField to puzzleShipUIManager', () => {
      uiManager.collapseForceField();

      expect(
        uiManager['puzzleShipUIManager'].collapseForceField,
      ).toHaveBeenCalled();
    });

    it('should delegate startWarning to inputUIManager', () => {
      const mockSoundManager = {} as any;
      uiManager.startWarning(mockSoundManager, 2000);

      expect(uiManager['inputUIManager'].startWarning).toHaveBeenCalledWith(
        mockSoundManager,
        2000,
      );
    });

    it('should delegate showPuzzleScore to feedbackUIManager', () => {
      uiManager.showPuzzleScore(1000);

      expect(
        uiManager['feedbackUIManager'].showPuzzleScore,
      ).toHaveBeenCalledWith(1000, undefined, undefined);
    });

    it('should delegate showWaveComplete to feedbackUIManager', () => {
      uiManager.showWaveComplete(1, 500);

      expect(
        uiManager['feedbackUIManager'].showWaveComplete,
      ).toHaveBeenCalledWith(1, 500);
    });

    it('should delegate showScoreDisplay to feedbackUIManager', () => {
      uiManager.showScoreDisplay(2000);

      expect(
        uiManager['feedbackUIManager'].showScoreDisplay,
      ).toHaveBeenCalledWith(2000);
    });

    it('should delegate showWaveTransition to feedbackUIManager', () => {
      const mockStats = {} as any;
      uiManager.showWaveTransition(2, mockStats);

      expect(
        uiManager['feedbackUIManager'].showWaveTransition,
      ).toHaveBeenCalledWith(2, mockStats);
    });

    it('should delegate showWaveSpecialRules to feedbackUIManager', () => {
      const mockRules = [] as any;
      uiManager.showWaveSpecialRules(mockRules);

      expect(
        uiManager['feedbackUIManager'].showWaveSpecialRules,
      ).toHaveBeenCalledWith(mockRules);
    });

    it('should delegate updateWaveUI to feedbackUIManager', () => {
      const mockConfig = {} as any;
      uiManager.updateWaveUI(mockConfig);

      expect(uiManager['feedbackUIManager'].updateWaveUI).toHaveBeenCalledWith(
        mockConfig,
      );
    });

    it('should delegate showScoreBreakdown to feedbackUIManager', () => {
      const mockBreakdown = {} as any;
      uiManager.showScoreBreakdown(mockBreakdown);

      expect(
        uiManager['feedbackUIManager'].showScoreBreakdown,
      ).toHaveBeenCalledWith(mockBreakdown);
    });

    it('should delegate showIntermission to feedbackUIManager', () => {
      const mockStats = {} as any;
      uiManager.showIntermission(3, mockStats, true);

      expect(
        uiManager['feedbackUIManager'].showIntermission,
      ).toHaveBeenCalledWith(3, mockStats, true);
    });

    it('should delegate showWaveIndicators to feedbackUIManager', () => {
      const mockConfig = {} as any;
      uiManager.showWaveIndicators(mockConfig);

      expect(
        uiManager['feedbackUIManager'].showWaveIndicators,
      ).toHaveBeenCalledWith(mockConfig);
    });
  });
});
