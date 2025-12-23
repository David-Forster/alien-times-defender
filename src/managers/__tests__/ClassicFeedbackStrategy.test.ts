import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ClassicFeedbackStrategy } from '../ClassicFeedbackStrategy';
import { FeedbackManager } from '../FeedbackManager';
import { WaveProgress, WaveTransitionStats } from '../../interfaces/IWaveTypes';

// Mock FeedbackManager
const mockFeedbackManager = {
  showFeedback: vi.fn(),
  showDeltaText: vi.fn(),
  showWaveComplete: vi.fn(),
  showWaveProgress: vi.fn(),
  showScoreDisplay: vi.fn(),
  showWaveTransition: vi.fn(),
};

vi.mock('../FeedbackManager', () => ({
  FeedbackManager: vi.fn().mockImplementation(() => mockFeedbackManager),
}));

describe('ClassicFeedbackStrategy', () => {
  let strategy: ClassicFeedbackStrategy;

  beforeEach(() => {
    vi.clearAllMocks();
    strategy = new ClassicFeedbackStrategy(mockFeedbackManager as any);
  });

  describe('constructor', () => {
    it('should initialize with feedbackManager', () => {
      expect(strategy).toBeInstanceOf(ClassicFeedbackStrategy);
    });
  });

  describe('showFeedback', () => {
    it('should delegate to feedbackManager.showFeedback with text and color', () => {
      const text = 'Test feedback';
      const color = '#ff0000';

      strategy.showFeedback(text, color);

      expect(mockFeedbackManager.showFeedback).toHaveBeenCalledWith(
        text,
        color,
        undefined,
      );
    });

    it('should delegate to feedbackManager.showFeedback with y parameter', () => {
      const text = 'Test feedback';
      const color = '#ff0000';
      const y = 100;

      strategy.showFeedback(text, color, y);

      expect(mockFeedbackManager.showFeedback).toHaveBeenCalledWith(
        text,
        color,
        y,
      );
    });
  });

  describe('showDeltaText', () => {
    it('should delegate to feedbackManager.showDeltaText', () => {
      const delta = 10;
      const x = 200;
      const y = 300;

      strategy.showDeltaText(delta, x, y);

      expect(mockFeedbackManager.showDeltaText).toHaveBeenCalledWith(
        delta,
        x,
        y,
      );
    });
  });

  describe('showPuzzleScore', () => {
    it('should do nothing', () => {
      const score = 100;

      strategy.showPuzzleScore(score);

      // Verify no methods were called on feedbackManager
      expect(mockFeedbackManager.showFeedback).not.toHaveBeenCalled();
      expect(mockFeedbackManager.showDeltaText).not.toHaveBeenCalled();
      expect(mockFeedbackManager.showWaveComplete).not.toHaveBeenCalled();
      expect(mockFeedbackManager.showWaveProgress).not.toHaveBeenCalled();
      expect(mockFeedbackManager.showScoreDisplay).not.toHaveBeenCalled();
      expect(mockFeedbackManager.showWaveTransition).not.toHaveBeenCalled();
    });
  });

  describe('showWaveComplete', () => {
    it('should delegate to feedbackManager.showWaveComplete', () => {
      const waveNumber = 1;
      const bonus = 50;

      strategy.showWaveComplete(waveNumber, bonus);

      expect(mockFeedbackManager.showWaveComplete).toHaveBeenCalledWith(
        waveNumber,
        bonus,
      );
    });
  });

  describe('showWaveProgress', () => {
    it('should delegate to feedbackManager.showWaveProgress', () => {
      const progress: WaveProgress = {
        currentWave: 2,
        totalWaves: 3,
        puzzlesCompleted: 5,
        puzzlesRequired: 10,
      };

      strategy.showWaveProgress(progress);

      expect(mockFeedbackManager.showWaveProgress).toHaveBeenCalledWith(
        progress,
      );
    });
  });

  describe('showScoreDisplay', () => {
    it('should delegate to feedbackManager.showScoreDisplay', () => {
      const score = 250;

      strategy.showScoreDisplay(score);

      expect(mockFeedbackManager.showScoreDisplay).toHaveBeenCalledWith(score);
    });
  });

  describe('showWaveTransition', () => {
    it('should delegate to feedbackManager.showWaveTransition', () => {
      const waveNumber = 1;
      const stats: WaveTransitionStats = {
        accuracy: 0.85,
        timeBonus: 20,
        bonus: 30,
      };

      strategy.showWaveTransition(waveNumber, stats);

      expect(mockFeedbackManager.showWaveTransition).toHaveBeenCalledWith(
        waveNumber,
        stats,
      );
    });
  });
});
