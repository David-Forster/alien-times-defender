import { describe, it, expect, beforeEach, vi } from 'vitest';
import { InputHandler } from '../InputHandler';
import { PuzzleManager } from '../PuzzleManager';
import { UIManager } from '../UIManager';
import { GameMechanics } from '../GameMechanics';
import { SoundManager } from '../SoundManager';
import { WaveManager } from '../WaveManager';
import { ScoringManager } from '../ScoringManager';
import { HighScoreManager } from '../HighScoreManager';
import { WAVE_SUMMARY_DELAY_MS } from '../../constants/game';

// Mock all dependencies
vi.mock('../PuzzleManager', () => ({
  PuzzleManager: vi.fn().mockImplementation(function (this: any) {
    this.getCurrentPuzzle = vi
      .fn()
      .mockReturnValue({ puzzle: '2 x 3', rating: 1, userRating: 10 });
    this.updateRating = vi.fn().mockReturnValue(5);
    this.recordAnswer = vi.fn();
    this.getTimeTakenColor = vi.fn().mockReturnValue('green');
    this.getProgress = vi.fn().mockReturnValue({ current: 3, total: 10 });
    this.nextPuzzle = vi.fn().mockReturnValue(true);
    this.puzzles = [];
    this.currentIndex = 0;
    this.deltas = [];
    this.times = [];
    this.correctness = [];
    return this;
  }),
}));

vi.mock('../UIManager', () => ({
  UIManager: vi.fn().mockImplementation(function (this: any) {
    this.setInputText = vi.fn();
    this.stopTimer = vi.fn();
    this.collapseForceField = vi.fn();
    this.updateTimerBarColor = vi.fn();
    this.stopPuzzleShipTween = vi.fn();
    this.showFeedback = vi.fn();
    this.showDeltaText = vi.fn();
    this.showPuzzleScore = vi.fn();
    this.clearUI = vi.fn();
    this.showWaveProgress = vi.fn();
    this.updateProgress = vi.fn();
    this.showWaveComplete = vi.fn();
    this.showScoreDisplay = vi.fn();
    this.presentPuzzle = vi.fn();
    this.isActivated = true;
    this.puzzleShip = { x: 400, y: 300 };
    return this;
  }),
}));

vi.mock('../GameMechanics', () => ({
  GameMechanics: vi.fn().mockImplementation(function (this: any) {
    this.fireMissile = vi.fn();
    this.setupCollision = vi.fn();
    this.explodeGunship = vi.fn();
    this.destroyPuzzleShip = vi.fn();
    this.loseLife = vi.fn();
    this.clearMissiles = vi.fn();
    this.clearBombs = vi.fn();
    this.fireGunshipMissile = vi.fn();
    return this;
  }),
}));

vi.mock('../SoundManager', () => ({
  SoundManager: vi.fn().mockImplementation(function (this: any) {
    this.correctAnswerSound = { play: vi.fn() };
    this.incorrectAnswerSound = { play: vi.fn() };
    this.sessionEndSound = { play: vi.fn() };
    this.puzzlePresentationSound = { play: vi.fn() };
    this.gunshipMissileSound = { play: vi.fn() };
    return this;
  }),
}));

vi.mock('../WaveManager', () => ({
  WaveManager: vi.fn().mockImplementation(function (this: any) {
    this.isWaveComplete = vi.fn().mockReturnValue(false);
    this.incrementPuzzleCount = vi.fn();
    this.nextWave = vi.fn().mockReturnValue(false);
    this.totalWaves = 1;
    this.currentWave = 1;
    this.getWaveProgress = vi.fn().mockReturnValue({
      currentWave: 1,
      totalWaves: 1,
      puzzlesCompleted: 1,
      puzzlesRequired: 10,
    });
    this.hasMoreWaves = vi.fn().mockReturnValue(false);
    this.waveConfig = { difficultyMultiplier: 1.0 };
    return this;
  }),
}));

vi.mock('../ScoringManager', () => ({
  ScoringManager: vi.fn().mockImplementation(function (this: any) {
    this.calculatePuzzleScore = vi.fn().mockReturnValue(1000);
    this.calculateWaveBonus = vi.fn().mockReturnValue(5000);
    this.getTotalScore = vi.fn().mockReturnValue(7000);
    this.getTimeBonuses = vi.fn().mockReturnValue([200, 300]); // mock time bonuses
    this.getScoreBreakdown = vi.fn().mockReturnValue({
      puzzleScores: [1000, 1000],
      waveBonuses: [5000],
      totalScore: 7000,
    });
    return this;
  }),
}));

vi.mock('../HighScoreManager', () => ({
  HighScoreManager: vi.fn().mockImplementation(function (this: any) {
    return this;
  }),
}));

// Mock Phaser
const mockScene = {
  input: {
    keyboard: {
      on: vi.fn(),
      off: vi.fn(),
      addKey: vi.fn(() => ({ isDown: false })),
    },
  },
  time: {
    delayedCall: vi.fn(),
  },
  scene: {
    start: vi.fn(),
  },
  add: {
    text: vi.fn(() => ({
      setOrigin: vi.fn(),
      setInteractive: vi.fn(),
      on: vi.fn(),
      setStyle: vi.fn(),
    })),
  },
  uiManager: {
    createReserveShips: vi.fn(),
  },
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
    Input: {
      Keyboard: {
        KeyCodes: {
          A: 'A',
          D: 'D',
        },
      },
    },
  },
}));

describe('InputHandler', () => {
  let inputHandler: InputHandler;
  let mockPuzzleManager: any;
  let mockUIManager: any;
  let mockGameMechanics: any;
  let mockSoundManager: any;
  let mockWaveManager: any;
  let mockScoringManager: any;
  let mockHighScoreManager: any;

  beforeEach(() => {
    vi.clearAllMocks();

    mockPuzzleManager = new (vi.mocked(PuzzleManager as any))();
    mockUIManager = new (vi.mocked(UIManager as any))();
    mockGameMechanics = new (vi.mocked(GameMechanics as any))();
    mockSoundManager = new (vi.mocked(SoundManager as any))();
    mockWaveManager = new (vi.mocked(WaveManager as any))();
    mockScoringManager = new (vi.mocked(ScoringManager as any))();
    mockHighScoreManager = new (vi.mocked(HighScoreManager as any))();

    inputHandler = new InputHandler(
      mockScene as any,
      mockPuzzleManager,
      mockUIManager,
      mockGameMechanics,
      mockSoundManager,
      mockWaveManager,
      mockScoringManager,
      mockHighScoreManager,
    );
  });

  describe('submitAnswer - Wave Transition Logic', () => {
    beforeEach(() => {
      inputHandler.startTime = Date.now() - 2000; // 2 seconds ago
      inputHandler.answer = '6';
    });

    it('should increment wave puzzle count', () => {
      inputHandler.submitAnswer();

      expect(mockWaveManager.incrementPuzzleCount).toHaveBeenCalled();
    });

    it('should not check wave completion in submitAnswer', () => {
      inputHandler.submitAnswer();

      expect(mockWaveManager.isWaveComplete).not.toHaveBeenCalled();
    });
  });

  describe('nextPuzzle - Wave Completion Logic', () => {
    beforeEach(() => {
      mockPuzzleManager.nextPuzzle = vi.fn().mockReturnValue(true);
      mockGameMechanics.lives = 3;
    });

    it('should check wave completion after animations complete', () => {
      mockWaveManager.isWaveComplete.mockReturnValue(false);

      (inputHandler as any).nextPuzzle();

      expect(mockWaveManager.isWaveComplete).toHaveBeenCalled();
    });

    it('should call completeWave() when wave is complete', () => {
      mockWaveManager.isWaveComplete.mockReturnValue(true);
      const completeWaveSpy = vi.spyOn(inputHandler as any, 'completeWave');

      (inputHandler as any).nextPuzzle();

      expect(completeWaveSpy).toHaveBeenCalled();
    });

    it('should not call completeWave() when wave is not complete', () => {
      mockWaveManager.isWaveComplete.mockReturnValue(false);
      const completeWaveSpy = vi.spyOn(inputHandler as any, 'completeWave');

      (inputHandler as any).nextPuzzle();

      expect(completeWaveSpy).not.toHaveBeenCalled();
    });

    it('should prevent multiple calls during transitions', () => {
      mockWaveManager.isWaveComplete.mockReturnValue(false);

      (inputHandler as any).isTransitioning = true;
      (inputHandler as any).nextPuzzle();

      expect(mockPuzzleManager.nextPuzzle).not.toHaveBeenCalled();
    });
  });

  describe('nextPuzzle - Game End Conditions', () => {
    beforeEach(() => {
      mockPuzzleManager.nextPuzzle = vi.fn().mockReturnValue(true);
      mockGameMechanics.lives = 3;
    });

    it('should continue game when puzzles available and lives remaining in single wave', () => {
      mockWaveManager.totalWaves = 1;
      mockWaveManager.hasMoreWaves.mockReturnValue(false);
      const presentPuzzleSpy = vi.spyOn(inputHandler as any, 'presentPuzzle');

      (inputHandler as any).nextPuzzle();

      expect(presentPuzzleSpy).toHaveBeenCalled();
    });

    it('should continue game when puzzles available and more waves available even with no lives', () => {
      mockGameMechanics.lives = 0;
      mockWaveManager.totalWaves = 3;
      mockWaveManager.hasMoreWaves.mockReturnValue(true);
      const presentPuzzleSpy = vi.spyOn(inputHandler as any, 'presentPuzzle');

      (inputHandler as any).nextPuzzle();

      expect(presentPuzzleSpy).toHaveBeenCalled();
    });

    it('should end game when no more puzzles and no more waves', () => {
      mockPuzzleManager.nextPuzzle.mockReturnValue(false);
      mockWaveManager.hasMoreWaves.mockReturnValue(false);

      (inputHandler as any).nextPuzzle();

      expect(mockScene.scene.start).toHaveBeenCalledWith(
        'SummaryScene',
        expect.any(Object),
      );
    });

    it('should show wave progress in multi-wave mode', () => {
      mockWaveManager.totalWaves = 3;
      mockWaveManager.getWaveProgress.mockReturnValue({
        currentWave: 1,
        totalWaves: 3,
        puzzlesCompleted: 2,
        puzzlesRequired: 5,
      });

      (inputHandler as any).nextPuzzle();

      expect(mockUIManager.showWaveProgress).toHaveBeenCalledWith({
        currentWave: 1,
        totalWaves: 3,
        puzzlesCompleted: 3, // incremented by 1
        puzzlesRequired: 5,
      });
    });

    it('should show total progress in single wave mode', () => {
      mockWaveManager.totalWaves = 1;
      mockPuzzleManager.getProgress = vi
        .fn()
        .mockReturnValue({ current: 3, total: 10 });

      (inputHandler as any).nextPuzzle();

      expect(mockUIManager.updateProgress).toHaveBeenCalledWith(3, 10);
    });
  });

  describe('presentPuzzle - Wave Entry Overlay', () => {
    it('should show wave entry overlay for multi-wave mode at wave start', () => {
      mockWaveManager.totalWaves = 3;
      (mockWaveManager as any).puzzlesCompletedInWave = 0;
      (mockScene as any).showWaveEntryOverlay = vi.fn();

      (inputHandler as any).presentPuzzle();

      expect((mockScene as any).showWaveEntryOverlay).toHaveBeenCalledWith(1);
    });

    it('should not show wave entry overlay in single wave mode', () => {
      mockWaveManager.totalWaves = 1;
      (mockScene as any).showWaveEntryOverlay = vi.fn();

      (inputHandler as any).presentPuzzle();

      expect((mockScene as any).showWaveEntryOverlay).not.toHaveBeenCalled();
    });

    it('should not show wave entry overlay when not at wave start', () => {
      mockWaveManager.totalWaves = 3;
      (mockWaveManager as any).puzzlesCompletedInWave = 2;
      (mockScene as any).showWaveEntryOverlay = vi.fn();

      (inputHandler as any).presentPuzzle();

      expect((mockScene as any).showWaveEntryOverlay).not.toHaveBeenCalled();
    });
  });

  describe('completeWave', () => {
    it('should calculate wave bonus and show wave complete', () => {
      mockWaveManager.currentWave = 1;
      (inputHandler as any).waveCorrectAnswers = 4;
      (inputHandler as any).waveTotalAnswers = 5;

      (inputHandler as any).completeWave();

      expect(mockScoringManager.calculateWaveBonus).toHaveBeenCalledWith(
        1,
        0.8,
        expect.any(Number),
      );
      expect(mockUIManager.showWaveComplete).toHaveBeenCalledWith(1, 5000);
    });

    it('should transition to WaveSummaryScene when there are more waves', () => {
      mockWaveManager.hasMoreWaves = vi.fn().mockReturnValue(true);
      mockWaveManager.nextWave = vi.fn().mockReturnValue(true);
      (inputHandler as any).waveAnswers = {
        deltas: [5],
        presented: [{ puzzle: '2 x 3', rating: 1, userRating: 10 }],
        times: [2.5],
        correctness: [true],
      };

      (inputHandler as any).completeWave();

      expect(mockWaveManager.hasMoreWaves).toHaveBeenCalled();
      expect(mockWaveManager.nextWave).toHaveBeenCalled();
      expect(mockScene.time.delayedCall).toHaveBeenCalledWith(
        WAVE_SUMMARY_DELAY_MS,
        expect.any(Function),
      );

      // Execute the delayed callback to verify it starts the scene
      const delayedCallArgs = mockScene.time.delayedCall.mock.calls[0];
      const callback = delayedCallArgs[1];
      callback();

      expect(mockScene.scene.start).toHaveBeenCalledWith('WaveSummaryScene', {
        wave: mockWaveManager.waveConfig,
        deltas: [5],
        presented: [{ puzzle: '2 x 3', rating: 1, userRating: 10 }],
        times: [2.5],
        correctness: [true],
        waveBonus: 5000,
        currentWaveIndex: 0,
        gameMode: undefined,
        lives: undefined,
        currentScore: 7000,
      });
    });

    it('should complete game when there are no more waves', () => {
      mockWaveManager.hasMoreWaves = vi.fn().mockReturnValue(false);
      const completeGameSpy = vi.spyOn(inputHandler as any, 'completeGame');

      (inputHandler as any).completeWave();

      expect(mockWaveManager.hasMoreWaves).toHaveBeenCalled();
      expect(completeGameSpy).toHaveBeenCalled();
    });
  });

  describe('startNextWave', () => {
    it('should reset wave counters and present puzzle', () => {
      (inputHandler as any).waveCorrectAnswers = 5;
      (inputHandler as any).waveTotalAnswers = 6;
      const presentPuzzleSpy = vi.spyOn(inputHandler as any, 'presentPuzzle');

      (inputHandler as any).startNextWave();

      expect((inputHandler as any).waveCorrectAnswers).toBe(0);
      expect((inputHandler as any).waveTotalAnswers).toBe(0);
      expect(presentPuzzleSpy).toHaveBeenCalled();
    });
  });

  describe('completeGame', () => {
    it('should start SummaryScene with multi-wave data', () => {
      mockWaveManager.totalWaves = 3;
      mockWaveManager.currentWave = 3;
      mockPuzzleManager.deltas = [5, -3];
      mockPuzzleManager.times = [2.5, 3.0];
      mockPuzzleManager.correctness = [true, false];
      mockPuzzleManager.puzzles = [
        { puzzle: '2 x 3', rating: 1, userRating: 10 },
        { puzzle: '3 x 4', rating: 1, userRating: 15 },
      ];
      mockPuzzleManager.currentIndex = 2;

      (inputHandler as any).completeGame();

      expect(mockScene.scene.start).toHaveBeenCalledWith('SummaryScene', {
        deltas: [5, -3],
        presented: [
          { puzzle: '2 x 3', rating: 1, userRating: 10 },
          { puzzle: '3 x 4', rating: 1, userRating: 15 },
        ],
        times: [2.5, 3.0],
        correctness: [true, false],
        scoreBreakdown: {
          puzzleScores: [1000, 1000],
          waveBonuses: [5000],
          totalScore: 7000,
        },
        wavesCompleted: 3,
        totalWaves: 3,
        isMultiWave: true,
      });
    });
  });

  describe('handleKey', () => {
    beforeEach(() => {
      inputHandler.answer = '';
    });

    it('should process number input when uiManager is activated', () => {
      mockUIManager.isActivated = true;
      const event = { key: '5' } as KeyboardEvent;

      inputHandler.handleKey(event);

      expect(inputHandler.answer).toBe('5');
      expect(mockUIManager.setInputText).toHaveBeenCalledWith('5');
    });

    it('should ignore number input when uiManager is not activated', () => {
      mockUIManager.isActivated = false;
      const event = { key: '5' } as KeyboardEvent;

      inputHandler.handleKey(event);

      expect(inputHandler.answer).toBe('');
      expect(mockUIManager.setInputText).not.toHaveBeenCalled();
    });

    it('should process backspace when uiManager is activated', () => {
      mockUIManager.isActivated = true;
      inputHandler.answer = '12';
      const event = { key: 'Backspace' } as KeyboardEvent;

      inputHandler.handleKey(event);

      expect(inputHandler.answer).toBe('1');
      expect(mockUIManager.setInputText).toHaveBeenCalledWith('1');
    });

    it('should ignore backspace when uiManager is not activated', () => {
      mockUIManager.isActivated = false;
      inputHandler.answer = '12';
      const event = { key: 'Backspace' } as KeyboardEvent;

      inputHandler.handleKey(event);

      expect(inputHandler.answer).toBe('12');
      expect(mockUIManager.setInputText).not.toHaveBeenCalled();
    });

    it('should process enter when uiManager is activated and answer has digits', () => {
      mockUIManager.isActivated = true;
      inputHandler.answer = '6';
      const submitAnswerSpy = vi.spyOn(inputHandler, 'submitAnswer');
      const event = { key: 'Enter' } as KeyboardEvent;

      inputHandler.handleKey(event);

      expect(submitAnswerSpy).toHaveBeenCalled();
    });

    it('should not submit answer on enter when answer is empty', () => {
      mockUIManager.isActivated = true;
      inputHandler.answer = '';
      const submitAnswerSpy = vi.spyOn(inputHandler, 'submitAnswer');
      const event = { key: 'Enter' } as KeyboardEvent;

      inputHandler.handleKey(event);

      expect(submitAnswerSpy).not.toHaveBeenCalled();
    });

    it('should ignore enter when uiManager is not activated', () => {
      mockUIManager.isActivated = false;
      inputHandler.answer = '6';
      const submitAnswerSpy = vi.spyOn(inputHandler, 'submitAnswer');
      const event = { key: 'Enter' } as KeyboardEvent;

      inputHandler.handleKey(event);

      expect(submitAnswerSpy).not.toHaveBeenCalled();
    });

    it('should process space when uiManager is not activated', () => {
      mockUIManager.isActivated = false;
      const event = { key: ' ' } as KeyboardEvent;

      inputHandler.handleKey(event);

      expect(mockGameMechanics.fireGunshipMissile).toHaveBeenCalled();
      expect(mockSoundManager.gunshipMissileSound.play).toHaveBeenCalled();
    });

    it('should process space when uiManager is activated and answer has digits', () => {
      mockUIManager.isActivated = true;
      inputHandler.answer = '6';
      const submitAnswerSpy = vi.spyOn(inputHandler, 'submitAnswer');
      const event = { key: ' ' } as KeyboardEvent;

      inputHandler.handleKey(event);

      expect(submitAnswerSpy).toHaveBeenCalled();
      expect(mockGameMechanics.fireGunshipMissile).not.toHaveBeenCalled();
      expect(mockSoundManager.gunshipMissileSound.play).not.toHaveBeenCalled();
    });

    it('should not submit answer on space when answer is empty', () => {
      mockUIManager.isActivated = true;
      inputHandler.answer = '';
      const submitAnswerSpy = vi.spyOn(inputHandler, 'submitAnswer');
      const event = { key: ' ' } as KeyboardEvent;

      inputHandler.handleKey(event);

      expect(submitAnswerSpy).not.toHaveBeenCalled();
      expect(mockGameMechanics.fireGunshipMissile).not.toHaveBeenCalled();
      expect(mockSoundManager.gunshipMissileSound.play).not.toHaveBeenCalled();
    });

    it('should ignore space when uiManager is not activated for input', () => {
      mockUIManager.isActivated = false;
      inputHandler.answer = '6';
      const submitAnswerSpy = vi.spyOn(inputHandler, 'submitAnswer');
      const event = { key: ' ' } as KeyboardEvent;

      inputHandler.handleKey(event);

      expect(submitAnswerSpy).not.toHaveBeenCalled();
      expect(mockGameMechanics.fireGunshipMissile).toHaveBeenCalled();
      expect(mockSoundManager.gunshipMissileSound.play).toHaveBeenCalled();
    });
  });
});
