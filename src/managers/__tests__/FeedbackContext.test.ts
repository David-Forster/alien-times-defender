import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FeedbackContext } from '../FeedbackContext';
import { IFeedbackStrategy } from '../../interfaces/IFeedbackStrategy';

// Mock IFeedbackStrategy
const mockStrategy: IFeedbackStrategy = {
  showFeedback: vi.fn(),
  showDeltaText: vi.fn(),
  showPuzzleScore: vi.fn(),
  showWaveComplete: vi.fn(),
  showWaveProgress: vi.fn(),
  showScoreDisplay: vi.fn(),
  showWaveTransition: vi.fn(),
};

describe('FeedbackContext', () => {
  let context: FeedbackContext;

  beforeEach(() => {
    vi.clearAllMocks();
    context = new FeedbackContext(mockStrategy);
  });

  describe('constructor', () => {
    it('should initialize with a strategy', () => {
      expect(context).toBeInstanceOf(FeedbackContext);
    });

    it('should accept null strategy but methods will throw', () => {
      const ctx = new FeedbackContext(null as any);
      expect(ctx).toBeInstanceOf(FeedbackContext);
      expect(() => ctx.showDeltaText(1, 1, 1)).toThrow();
    });

    it('should accept undefined strategy but methods will throw', () => {
      const ctx = new FeedbackContext(undefined as any);
      expect(ctx).toBeInstanceOf(FeedbackContext);
      expect(() => ctx.showPuzzleScore(1)).toThrow();
    });
  });

  describe('setStrategy', () => {
    it('should set a new strategy', () => {
      const newStrategy: IFeedbackStrategy = {
        showFeedback: vi.fn(),
        showDeltaText: vi.fn(),
        showPuzzleScore: vi.fn(),
        showWaveComplete: vi.fn(),
        showWaveProgress: vi.fn(),
        showScoreDisplay: vi.fn(),
        showWaveTransition: vi.fn(),
      };

      context.setStrategy(newStrategy);

      // Test by calling a method and checking the new strategy is used
      context.showDeltaText(10, 100, 200);
      expect(newStrategy.showDeltaText).toHaveBeenCalledWith(10, 100, 200);
      expect(mockStrategy.showDeltaText).not.toHaveBeenCalled();
    });

    it('should allow setting strategy to null', () => {
      context.setStrategy(null as any);
      // Since methods will throw, but setStrategy doesn't validate
      expect(() => context.showDeltaText(1, 1, 1)).toThrow();
    });
  });

  describe('showDeltaText', () => {
    it('should delegate to strategy.showDeltaText with positive delta', () => {
      const delta = 10;
      const x = 100;
      const y = 200;

      context.showDeltaText(delta, x, y);

      expect(mockStrategy.showDeltaText).toHaveBeenCalledWith(delta, x, y);
      expect(mockStrategy.showDeltaText).toHaveBeenCalledTimes(1);
    });

    it('should delegate to strategy.showDeltaText with negative delta', () => {
      const delta = -5;
      const x = 50;
      const y = 75;

      context.showDeltaText(delta, x, y);

      expect(mockStrategy.showDeltaText).toHaveBeenCalledWith(delta, x, y);
    });

    it('should delegate to strategy.showDeltaText with zero delta', () => {
      const delta = 0;
      const x = 0;
      const y = 0;

      context.showDeltaText(delta, x, y);

      expect(mockStrategy.showDeltaText).toHaveBeenCalledWith(delta, x, y);
    });

    it('should delegate to strategy.showDeltaText with large numbers', () => {
      const delta = 1000000;
      const x = 999999;
      const y = -500000;

      context.showDeltaText(delta, x, y);

      expect(mockStrategy.showDeltaText).toHaveBeenCalledWith(delta, x, y);
    });

    it('should propagate errors from strategy', () => {
      const error = new Error('Strategy error');
      mockStrategy.showDeltaText.mockImplementation(() => {
        throw error;
      });

      expect(() => context.showDeltaText(1, 1, 1)).toThrow(error);
    });
  });

  describe('showPuzzleScore', () => {
    it('should delegate to strategy.showPuzzleScore with positive score', () => {
      const score = 100;

      context.showPuzzleScore(score);

      expect(mockStrategy.showPuzzleScore).toHaveBeenCalledWith(
        score,
        undefined,
        undefined,
      );
      expect(mockStrategy.showPuzzleScore).toHaveBeenCalledTimes(1);
    });

    it('should delegate to strategy.showPuzzleScore with zero score', () => {
      const score = 0;

      context.showPuzzleScore(score);

      expect(mockStrategy.showPuzzleScore).toHaveBeenCalledWith(
        score,
        undefined,
        undefined,
      );
    });

    it('should delegate to strategy.showPuzzleScore with negative score', () => {
      const score = -50;

      context.showPuzzleScore(score);

      expect(mockStrategy.showPuzzleScore).toHaveBeenCalledWith(
        score,
        undefined,
        undefined,
      );
    });

    it('should delegate to strategy.showPuzzleScore with large score', () => {
      const score = 999999;

      context.showPuzzleScore(score);

      expect(mockStrategy.showPuzzleScore).toHaveBeenCalledWith(
        score,
        undefined,
        undefined,
      );
    });

    it('should propagate errors from strategy', () => {
      const error = new Error('Strategy error');
      mockStrategy.showPuzzleScore.mockImplementation(() => {
        throw error;
      });

      expect(() => context.showPuzzleScore(100)).toThrow(error);
    });
  });

  describe('integration with different strategies', () => {
    it('should work with ClassicFeedbackStrategy-like mock', () => {
      const classicMock: IFeedbackStrategy = {
        showFeedback: vi.fn(),
        showDeltaText: vi.fn(),
        showPuzzleScore: vi.fn(),
        showWaveComplete: vi.fn(),
        showWaveProgress: vi.fn(),
        showScoreDisplay: vi.fn(),
        showWaveTransition: vi.fn(),
      };

      const ctx = new FeedbackContext(classicMock);
      ctx.showDeltaText(5, 10, 20);
      ctx.showPuzzleScore(150);

      expect(classicMock.showDeltaText).toHaveBeenCalledWith(5, 10, 20);
      expect(classicMock.showPuzzleScore).toHaveBeenCalledWith(
        150,
        undefined,
        undefined,
      );
    });

    it('should work with WaveFeedbackStrategy-like mock', () => {
      const waveMock: IFeedbackStrategy = {
        showFeedback: vi.fn(),
        showDeltaText: vi.fn(),
        showPuzzleScore: vi.fn(),
        showWaveComplete: vi.fn(),
        showWaveProgress: vi.fn(),
        showScoreDisplay: vi.fn(),
        showWaveTransition: vi.fn(),
      };

      const ctx = new FeedbackContext(waveMock);
      ctx.setStrategy(waveMock);
      ctx.showDeltaText(-3, 50, 100);
      ctx.showPuzzleScore(200);

      expect(waveMock.showDeltaText).toHaveBeenCalledWith(-3, 50, 100);
      expect(waveMock.showPuzzleScore).toHaveBeenCalledWith(
        200,
        undefined,
        undefined,
      );
    });
  });
});
