import { describe, it, expect, beforeEach, vi } from 'vitest';
import { WaveFeedbackStrategy } from '../WaveFeedbackStrategy';
import { FeedbackManager } from '../FeedbackManager';

// Mock Phaser.Scene
const mockScene = {
  add: {
    text: vi.fn().mockReturnValue({
      setOrigin: vi.fn().mockReturnThis(),
      setText: vi.fn().mockReturnThis()
    })
  }
};

// Mock FeedbackManager
const mockFeedbackManager = {
  scene: mockScene,
  showFeedback: vi.fn()
};

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('WaveFeedbackStrategy', () => {
  let strategy: WaveFeedbackStrategy;

  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
    localStorageMock.setItem.mockReturnValue(undefined);
  });

  describe('constructor', () => {
    it('should initialize with score 0', () => {
      strategy = new WaveFeedbackStrategy(mockFeedbackManager as any, 0);

      expect(mockScene.add.text).toHaveBeenCalledWith(400, 50, '0', expect.any(Object));
    });

    it('should initialize with initial score', () => {
      strategy = new WaveFeedbackStrategy(mockFeedbackManager as any, 100);

      expect(mockScene.add.text).toHaveBeenCalledWith(400, 50, '100', expect.any(Object));
    });
  });

  describe('showPuzzleScore', () => {
    beforeEach(() => {
      strategy = new WaveFeedbackStrategy(mockFeedbackManager as any, 0);
    });

    it('should accumulate score and update display', () => {
      const mockText = { setText: vi.fn() };
      (strategy as any).scoreText = mockText;

      strategy.showPuzzleScore(100);

      expect(mockText.setText).toHaveBeenCalledWith('100');
    });

    it('should accumulate multiple scores', () => {
      const mockText = { setText: vi.fn() };
      (strategy as any).scoreText = mockText;

      strategy.showPuzzleScore(50);
      strategy.showPuzzleScore(75);

      expect(mockText.setText).toHaveBeenCalledWith('125');
    });

    it('should round score display', () => {
      const mockText = { setText: vi.fn() };
      (strategy as any).scoreText = mockText;

      strategy.showPuzzleScore(123.7);

      expect(mockText.setText).toHaveBeenCalledWith('124');
    });
  });
});