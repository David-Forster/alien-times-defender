import { describe, it, expect, beforeEach, vi } from 'vitest';
import { WaveFeedbackStrategy } from '../WaveFeedbackStrategy';
import { FeedbackManager } from '../FeedbackManager';

// Mock Phaser.Scene
const mockScene = {
  add: {
    text: vi.fn(),
  },
};

// Mock text object
const mockText = {
  scene: mockScene,
  setOrigin: vi.fn().mockReturnThis(),
  setText: vi.fn().mockReturnThis(),
};

mockScene.add.text.mockReturnValue(mockText);

// Mock FeedbackManager
const mockFeedbackManager = {
  scene: mockScene,
  showFeedback: vi.fn(),
  showPuzzleScore: vi.fn(),
};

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

      expect(mockScene.add.text).not.toHaveBeenCalled();
    });

    it('should initialize with initial score', () => {
      strategy = new WaveFeedbackStrategy(mockFeedbackManager as any, 100);

      expect(mockScene.add.text).not.toHaveBeenCalled();
    });
  });

  describe('showPuzzleScore', () => {
    beforeEach(() => {
      strategy = new WaveFeedbackStrategy(mockFeedbackManager as any, 0);
    });

    it('should accumulate score and update display', () => {
      strategy.showPuzzleScore(100);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        50,
        '100',
        expect.any(Object),
      );
    });

    it('should accumulate multiple scores', () => {
      strategy.showPuzzleScore(50);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        50,
        '50',
        expect.any(Object),
      );

      strategy.showPuzzleScore(75);

      const mockText = mockScene.add.text.mock.results[0].value;
      expect(mockText.setText).toHaveBeenCalledWith('125');
    });

    it('should round score display', () => {
      strategy.showPuzzleScore(123.7);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        50,
        '124',
        expect.any(Object),
      );
    });
  });
});
