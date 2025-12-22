import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UIManager } from '../UIManager';

// Mock Phaser
const mockScene = {
  add: {
    text: vi.fn(),
    rectangle: vi.fn(),
    graphics: vi.fn(),
    blitter: vi.fn()
  }
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {}
  }
}));

// Mock sub-managers
vi.mock('../PuzzleShipManager', () => ({
  PuzzleShipManager: vi.fn().mockImplementation(function(this: any) {
    this.createAnimations = vi.fn();
    this.createGunship = vi.fn();
    this.createProgress = vi.fn();
    this.createLives = vi.fn();
    this.createReserveShips = vi.fn();
    this.presentPuzzle = vi.fn();
    this.setInputText = vi.fn();
    this.startTimer = vi.fn();
    this.stopTimer = vi.fn();
    this.updatePuzzleShipPosition = vi.fn();
    this.activatePuzzleShip = vi.fn();
    this.isMissileCollidingWithForceField = vi.fn();
    this.showFeedback = vi.fn();
    this.showDeltaText = vi.fn();
    this.updateProgress = vi.fn();
    this.clearUI = vi.fn();
    this.destroyLifeIcon = vi.fn();
    this.stopPuzzleShipTween = vi.fn();
    this.swoopPuzzleShip = vi.fn();
    this.updateTimerBarColor = vi.fn();
    this.drawLightningBolt = vi.fn();
    this.collapseForceField = vi.fn();
    this.startWarning = vi.fn();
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

    // Mock getters
    let isSwoopingValue = false;
    Object.defineProperty(this, 'gunship', { get: () => ({ x: 400, y: 500 }) });
    Object.defineProperty(this, 'puzzleShip', { get: () => ({ x: 400, y: 300 }) });
    Object.defineProperty(this, 'isSwooping', {
      get: () => isSwoopingValue,
      set: (value) => { isSwoopingValue = value; }
    });
    Object.defineProperty(this, 'isActivated', { get: () => true });
    Object.defineProperty(this, 'reserveShips', { get: () => [] });
    Object.defineProperty(this, 'timerEvent', { get: () => ({ getRemaining: vi.fn(() => 1000) }), set: vi.fn() });
    Object.defineProperty(this, 'lightningBolt', { get: () => null });
  })
}));

vi.mock('../InputUIManager', () => ({
  InputUIManager: vi.fn().mockImplementation(function(this: any) {
    this.createInputUI = vi.fn();
    this.createTimerBar = vi.fn();
    this.setInputText = vi.fn();
    this.startTimer = vi.fn();
    this.stopTimer = vi.fn();
    this.hideInputUI = vi.fn();
    this.showFeedback = vi.fn();
    this.updateTimerBarColor = vi.fn();
    this.startWarning = vi.fn();
    Object.defineProperty(this, 'timerEvent', { get: () => ({ getRemaining: vi.fn(() => 1000) }) });
  })
}));

vi.mock('../FeedbackManager', () => ({
  FeedbackManager: vi.fn().mockImplementation(function(this: any) {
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
  })
}));

describe('UIManager', () => {
  let uiManager: UIManager;

  beforeEach(() => {
    vi.clearAllMocks();
    uiManager = new UIManager(mockScene as any, 'classic', 0);
  });

  describe('delegation to sub-managers', () => {
    it('should delegate createAnimations to puzzleShipManager', () => {
      uiManager.createAnimations();

      expect(uiManager['puzzleShipManager'].createAnimations).toHaveBeenCalled();
    });

    it('should delegate createGunship to puzzleShipManager', () => {
      uiManager.createGunship();

      expect(uiManager['puzzleShipManager'].createGunship).toHaveBeenCalled();
    });

    it('should delegate createProgress to feedbackManager', () => {
      uiManager.createProgress();

      expect(uiManager['feedbackManager'].createProgress).toHaveBeenCalled();
    });

    it('should delegate showWaveProgress to feedbackManager', () => {
      const progress = { currentWave: 1, totalWaves: 3, puzzlesCompleted: 5, puzzlesRequired: 10 };

      uiManager.showWaveProgress(progress);

      expect(uiManager['feedbackManager'].showWaveProgress).toHaveBeenCalledWith(progress);
    });
  });

  describe('progress display', () => {
    it('should delegate updateProgress to feedbackManager', () => {
      uiManager.updateProgress(5, 10);

      expect(uiManager['feedbackManager'].updateProgress).toHaveBeenCalledWith(5, 10);
    });

    it('should show wave-specific progress in multi-wave mode', () => {
      const waveProgress = { currentWave: 2, totalWaves: 3, puzzlesCompleted: 7, puzzlesRequired: 8 };

      uiManager.showWaveProgress(waveProgress);

      expect(uiManager['feedbackManager'].showWaveProgress).toHaveBeenCalledWith(waveProgress);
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

    it('should return reserveShips from feedbackManager', () => {
      const reserveShips = uiManager.reserveShips;

      expect(reserveShips).toEqual([]);
    });

    it('should return timerEvent from inputUIManager', () => {
      const timerEvent = uiManager.timerEvent;

      expect(timerEvent.getRemaining).toBeDefined();
    });
  });

  describe('setters', () => {
    it('should set isSwooping on puzzleShipManager', () => {
      uiManager.isSwooping = true;

      expect(uiManager['puzzleShipManager'].isSwooping).toBe(true);
    });
  });
});
