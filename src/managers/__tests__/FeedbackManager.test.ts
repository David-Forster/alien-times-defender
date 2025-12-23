import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FeedbackManager } from '../FeedbackManager';
import {
  WaveProgress,
  WaveTransitionStats,
  WaveSpecialRule,
  WaveConfiguration,
  ScoreBreakdown,
} from '../../interfaces/IWaveTypes';

// Mock Phaser
const mockScene = {
  add: {
    text: vi.fn().mockReturnValue({
      setOrigin: vi.fn().mockReturnThis(),
      setText: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
      setDepth: vi.fn().mockReturnThis(),
      setAlpha: vi.fn().mockReturnThis(),
      setScale: vi.fn().mockReturnThis(),
    }),
    sprite: vi.fn().mockReturnValue({
      setScale: vi.fn().mockReturnThis(),
      setAlpha: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
    }),
    container: vi.fn().mockReturnValue({
      add: vi.fn().mockReturnThis(),
      setDepth: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
    }),
    rectangle: vi.fn().mockReturnValue({
      setOrigin: vi.fn().mockReturnThis(),
    }),
  },
  tweens: {
    add: vi.fn(),
  },
  data: {
    get: vi.fn(),
    set: vi.fn(),
  },
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
    Math: {
      Between: vi.fn().mockReturnValue(100),
    },
  },
}));

describe('FeedbackManager', () => {
  let feedbackManager: FeedbackManager;

  beforeEach(() => {
    vi.clearAllMocks();
    feedbackManager = new FeedbackManager(mockScene as any);
  });

  describe('constructor', () => {
    it('should initialize with scene and empty arrays', () => {
      expect(feedbackManager.scene).toBe(mockScene);
      expect(feedbackManager.lifeIcons).toEqual([]);
      expect(feedbackManager.reserveShips).toEqual([]);
      expect(feedbackManager.feedbackAdded).toBe(false);
    });
  });

  describe('createProgress', () => {
    it('should create progress text', () => {
      feedbackManager.createProgress();

      expect(mockScene.add.text).toHaveBeenCalledWith(750, 30, '1 / 4', {
        fontSize: '24px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      });
      expect(feedbackManager.progressText.setOrigin).toHaveBeenCalledWith(1, 0);
    });
  });

  describe('createLives', () => {
    it('should create life icons', () => {
      const lives = 3;
      feedbackManager.createLives(lives);

      expect(mockScene.add.sprite).toHaveBeenCalledTimes(lives);
      for (let i = 0; i < lives; i++) {
        expect(mockScene.add.sprite).toHaveBeenNthCalledWith(
          i + 1,
          50 + i * 40,
          550,
          'ship',
        );
      }
      expect(feedbackManager.lifeIcons).toHaveLength(lives);
    });
  });

  describe('createReserveShips', () => {
    it('should clear existing reserve ships and create new ones', () => {
      const existingShip = { destroy: vi.fn() };
      feedbackManager.reserveShips = [existingShip as any];

      const count = 2;
      feedbackManager.createReserveShips(count);

      expect(existingShip.destroy).toHaveBeenCalled();
      expect(mockScene.add.sprite).toHaveBeenCalledTimes(count);
      expect(mockScene.tweens.add).toHaveBeenCalledTimes(count);
      expect(feedbackManager.reserveShips).toHaveLength(count);
    });
  });

  describe('showFeedback', () => {
    it('should create feedback container with text and animation', () => {
      const text = 'Overheated!! Correct sequence was: ABC';
      const color = '#ff0000';

      feedbackManager.showFeedback(text, color);

      expect(mockScene.add.container).toHaveBeenCalledWith(550, 670);
      expect(mockScene.add.text).toHaveBeenCalledTimes(2);
      expect(mockScene.tweens.add).toHaveBeenCalledWith({
        targets: expect.any(Object),
        alpha: 0,
        duration: 100,
        yoyo: true,
        repeat: 3,
        ease: 'Linear',
      });
      expect(feedbackManager.feedbackAdded).toBe(true);
    });
  });

  describe('showDeltaText', () => {
    it('should show positive delta text with animation', () => {
      const delta = -10;
      const x = 400;
      const y = 300;

      feedbackManager.showDeltaText(delta, x, y);

      expect(mockScene.add.text).toHaveBeenCalledWith(x, y, '+10', {
        fontSize: '64px',
        color: '#00ff00',
        fontFamily: 'Orbitron',
      });
      expect(mockScene.tweens.add).toHaveBeenCalledWith({
        targets: expect.any(Object),
        x: x + 40,
        y: y - 50,
        alpha: 0,
        duration: 1000,
        onComplete: expect.any(Function),
      });
    });

    it('should show negative delta text with animation', () => {
      const delta = 5;
      const x = 400;
      const y = 300;

      feedbackManager.showDeltaText(delta, x, y);

      expect(mockScene.add.text).toHaveBeenCalledWith(x, y, '-5', {
        fontSize: '64px',
        color: '#ff0000',
        fontFamily: 'Orbitron',
      });
      expect(mockScene.tweens.add).toHaveBeenCalledWith({
        targets: expect.any(Object),
        x: x + 40,
        y: y + 50,
        alpha: 0,
        duration: 1000,
        onComplete: expect.any(Function),
      });
    });
  });

  describe('updateProgress', () => {
    it('should update progress text', () => {
      feedbackManager.progressText = mockScene.add.text() as any;

      feedbackManager.updateProgress(5, 10);

      expect(feedbackManager.progressText.setText).toHaveBeenCalledWith(
        '5 / 10',
      );
    });
  });

  describe('destroyLifeIcon', () => {
    it('should destroy life icon at valid index', () => {
      const mockIcon = { destroy: vi.fn() };
      feedbackManager.lifeIcons = [mockIcon as any];

      feedbackManager.destroyLifeIcon(0);

      expect(mockIcon.destroy).toHaveBeenCalled();
    });

    it('should not destroy life icon at invalid index', () => {
      const mockIcon = { destroy: vi.fn() };
      feedbackManager.lifeIcons = [mockIcon as any];

      feedbackManager.destroyLifeIcon(1);

      expect(mockIcon.destroy).not.toHaveBeenCalled();
    });
  });

  describe('clearFeedback', () => {
    it('should destroy feedback container if added', () => {
      const mockContainer = { destroy: vi.fn() };
      feedbackManager.feedbackContainer = mockContainer as any;
      feedbackManager.feedbackAdded = true;

      feedbackManager.clearFeedback();

      expect(mockContainer.destroy).toHaveBeenCalled();
      expect(feedbackManager.feedbackAdded).toBe(false);
    });

    it('should not destroy if not added', () => {
      feedbackManager.feedbackAdded = false;

      feedbackManager.clearFeedback();

      expect(feedbackManager.feedbackAdded).toBe(false);
    });
  });

  describe('showPuzzleScore', () => {
    it('should show puzzle score with animation', () => {
      const score = 100;

      feedbackManager.showPuzzleScore(score);

      expect(mockScene.add.text).toHaveBeenCalledWith(400, 300, '+100', {
        fontSize: '64px',
        color: '#00ff00',
        fontFamily: 'Orbitron',
      });
      expect(mockScene.tweens.add).toHaveBeenCalledWith({
        targets: expect.any(Object),
        x: 440,
        y: 250,
        alpha: 0,
        duration: 1000,
        onComplete: expect.any(Function),
      });
    });
  });

  describe('showWaveComplete', () => {
    it('should show wave complete message with animation', () => {
      const waveNumber = 1;
      const bonus = 50;

      feedbackManager.showWaveComplete(waveNumber, bonus);

      expect(mockScene.add.text).toHaveBeenCalledTimes(2);
      expect(mockScene.tweens.add).toHaveBeenCalledWith({
        targets: expect.any(Array),
        alpha: 0,
        duration: 3000,
        delay: 1000,
        onComplete: expect.any(Function),
      });
    });
  });

  describe('showWaveProgress', () => {
    it('should update progress text for wave progress', () => {
      const progress: WaveProgress = {
        currentWave: 2,
        totalWaves: 3,
        puzzlesCompleted: 5,
        puzzlesRequired: 10,
      };
      feedbackManager.progressText = mockScene.add.text() as any;

      feedbackManager.showWaveProgress(progress);

      expect(feedbackManager.progressText.setText).toHaveBeenCalledWith(
        'Wave 2/3: 5/10',
      );
    });
  });

  describe('showScoreDisplay', () => {
    it('should show current score persistently', () => {
      const score = 250;

      feedbackManager.showScoreDisplay(score);

      expect(mockScene.add.text).toHaveBeenCalledWith(700, 50, 'Score: 250', {
        fontSize: '24px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      });
      expect(mockScene.data.set).toHaveBeenCalledWith(
        'scoreText',
        expect.any(Object),
      );
    });

    it('should destroy previous score text', () => {
      const previousText = { destroy: vi.fn() };
      mockScene.data.get.mockReturnValue(previousText);
      const score = 300;

      feedbackManager.showScoreDisplay(score);

      expect(previousText.destroy).toHaveBeenCalled();
    });
  });

  describe('showWaveTransition', () => {
    it('should show wave transition with stats', () => {
      const waveNumber = 1;
      const stats: WaveTransitionStats = {
        accuracy: 0.85,
        timeBonus: 20,
        bonus: 30,
      };

      feedbackManager.showWaveTransition(waveNumber, stats);

      expect(mockScene.add.container).toHaveBeenCalledWith(400, 300);
      expect(mockScene.add.text).toHaveBeenCalledTimes(5);
      expect(mockScene.data.set).toHaveBeenCalledWith(
        'waveTransition',
        expect.any(Object),
      );
    });
  });

  describe('showWaveSpecialRules', () => {
    it('should show special rules', () => {
      const rules: WaveSpecialRule[] = [
        { type: 'timeLimit', parameters: { limit: 30 } },
        { type: 'noHints', parameters: {} },
      ];

      feedbackManager.showWaveSpecialRules(rules);

      expect(mockScene.add.container).toHaveBeenCalledWith(50, 100);
      expect(mockScene.add.text).toHaveBeenCalledTimes(rules.length);
      expect(mockScene.data.set).toHaveBeenCalledWith(
        'waveRules',
        expect.any(Object),
      );
    });
  });

  describe('updateWaveUI', () => {
    it('should update wave name text', () => {
      const config: WaveConfiguration = {
        name: 'Test Wave',
        difficultyMultiplier: 1.5,
        puzzlesRequired: 10,
        specialRules: [],
      };

      feedbackManager.updateWaveUI(config);

      expect(mockScene.add.text).toHaveBeenCalledWith(400, 20, 'Test Wave', {
        fontSize: '20px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      });
      expect(mockScene.data.set).toHaveBeenCalledWith(
        'waveNameText',
        expect.any(Object),
      );
    });

    it('should destroy previous wave name text', () => {
      const previousText = { destroy: vi.fn() };
      mockScene.data.get.mockReturnValue(previousText);
      const config: WaveConfiguration = {
        name: 'New Wave',
        difficultyMultiplier: 1.0,
        puzzlesRequired: 5,
        specialRules: [],
      };

      feedbackManager.updateWaveUI(config);

      expect(previousText.destroy).toHaveBeenCalled();
    });
  });

  describe('showScoreBreakdown', () => {
    it('should show score breakdown', () => {
      const breakdown: ScoreBreakdown = {
        totalScore: 500,
        waveReached: 3,
        puzzleScores: [100, 120, 80],
        waveBonuses: [50, 60, 70],
      };

      feedbackManager.showScoreBreakdown(breakdown);

      expect(mockScene.add.container).toHaveBeenCalledWith(400, 300);
      expect(mockScene.add.text).toHaveBeenCalledTimes(5);
      expect(mockScene.data.set).toHaveBeenCalledWith(
        'scoreBreakdown',
        expect.any(Object),
      );
    });
  });

  describe('showIntermission', () => {
    it('should show intermission with refill option', () => {
      const waveNumber = 2;
      const stats: WaveTransitionStats = {
        accuracy: 0.9,
        timeBonus: 25,
        bonus: 40,
      };
      const canRefillLives = true;

      feedbackManager.showIntermission(waveNumber, stats, canRefillLives);

      expect(mockScene.add.container).toHaveBeenCalledWith(400, 300);
      expect(mockScene.add.rectangle).toHaveBeenCalledWith(
        0,
        0,
        600,
        400,
        0x000000,
        0.8,
      );
      expect(mockScene.add.text).toHaveBeenCalledTimes(6); // title, accuracy, timeBonus, bonus, refill, continue
      expect(mockScene.data.set).toHaveBeenCalledWith(
        'intermission',
        expect.any(Object),
      );
    });

    it('should show intermission without refill option', () => {
      const waveNumber = 2;
      const stats: WaveTransitionStats = {
        accuracy: 0.9,
        timeBonus: 25,
        bonus: 40,
      };
      const canRefillLives = false;

      feedbackManager.showIntermission(waveNumber, stats, canRefillLives);

      expect(mockScene.add.text).toHaveBeenCalledTimes(5); // no refill text
    });
  });

  describe('showWaveIndicators', () => {
    it('should show wave indicators', () => {
      const config: WaveConfiguration = {
        name: 'Indicator Wave',
        difficultyMultiplier: 2.0,
        puzzlesRequired: 8,
        specialRules: [
          { type: 'speedUp', parameters: { factor: 1.5 } },
          { type: 'extraLives', parameters: { count: 2 } },
        ],
      };

      feedbackManager.showWaveIndicators(config);

      expect(mockScene.add.container).toHaveBeenCalledWith(50, 50);
      expect(mockScene.add.text).toHaveBeenCalledTimes(4); // name, difficulty, 2 rules
      expect(mockScene.data.set).toHaveBeenCalledWith(
        'waveIndicators',
        expect.any(Object),
      );
    });
  });
});
