import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SoundManager } from '../SoundManager';

// Mock Phaser Sound BaseSound
const mockSound = {
  play: vi.fn(),
  isPlaying: false,
  volume: 1,
  loop: false,
};

// Mock Phaser Scene
const mockScene = {
  load: {
    audio: vi.fn(),
  },
  sound: {
    add: vi.fn().mockReturnValue(mockSound),
    locked: true,
    unlock: vi.fn(),
  },
  input: {
    on: vi.fn(),
  },
  time: {
    addEvent: vi.fn(),
  },
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
  },
}));

describe('SoundManager', () => {
  let soundManager: SoundManager;

  beforeEach(() => {
    vi.clearAllMocks();
    soundManager = new SoundManager(mockScene as any);
  });

  describe('constructor', () => {
    it('should initialize with scene', () => {
      expect(soundManager.scene).toBe(mockScene);
    });
  });

  describe('preload', () => {
    it('should load all audio files', () => {
      soundManager.preload();

      expect(mockScene.load.audio).toHaveBeenCalledWith(
        'puzzlePresentation',
        '/assets/doorOpen_000.ogg',
      );
      expect(mockScene.load.audio).toHaveBeenCalledWith(
        'correctAnswer',
        '/assets/laserRetro_000.ogg',
      );
      expect(mockScene.load.audio).toHaveBeenCalledWith(
        'gunshipMissile',
        '/assets/laserRetro_000.ogg',
      );
      expect(mockScene.load.audio).toHaveBeenCalledWith(
        'correctAnswerPost',
        '/assets/explosionCrunch_000.ogg',
      );
      expect(mockScene.load.audio).toHaveBeenCalledWith(
        'incorrectAnswer',
        '/assets/explosionCrunch_004.ogg',
      );
      expect(mockScene.load.audio).toHaveBeenCalledWith(
        'timerWarning',
        '/assets/impactMetal_003.ogg',
      );
      expect(mockScene.load.audio).toHaveBeenCalledWith(
        'sessionEnd',
        '/assets/doorClose_000.ogg',
      );
      expect(mockScene.load.audio).toHaveBeenCalledWith(
        'backgroundMusic',
        '/assets/ObservingTheStar.ogg',
      );
      expect(mockScene.load.audio).toHaveBeenCalledWith(
        'tethered',
        '/assets/41815__noisecollector__tractorbeamlongsequence.wav',
      );
      expect(mockScene.load.audio).toHaveBeenCalledWith(
        'laserSmall',
        '/assets/laserSmall_000.ogg',
      );
    });
  });

  describe('create', () => {
    beforeEach(() => {
      soundManager.preload();
    });

    it('should add all sounds with correct volumes', () => {
      soundManager.create();

      expect(mockScene.sound.add).toHaveBeenCalledWith('puzzlePresentation', {
        volume: 0.5,
      });
      expect(mockScene.sound.add).toHaveBeenCalledWith('correctAnswer', {
        volume: 0.2,
      });
      expect(mockScene.sound.add).toHaveBeenCalledWith('gunshipMissile', {
        volume: 0.2,
      });
      expect(mockScene.sound.add).toHaveBeenCalledWith('correctAnswerPost', {
        volume: 0.5,
      });
      expect(mockScene.sound.add).toHaveBeenCalledWith('incorrectAnswer', {
        volume: 0.5,
      });
      expect(mockScene.sound.add).toHaveBeenCalledWith('incorrectAnswer'); // explosionSound
      expect(mockScene.sound.add).toHaveBeenCalledWith('timerWarning');
      expect(mockScene.sound.add).toHaveBeenCalledWith('sessionEnd');
      expect(mockScene.sound.add).toHaveBeenCalledWith('backgroundMusic');
      expect(mockScene.sound.add).toHaveBeenCalledWith('tethered', {
        loop: true,
        volume: 0.1,
      });
      expect(mockScene.sound.add).toHaveBeenCalledWith('laserSmall', {
        volume: 0.2,
      });
    });

    it('should set up pointerdown event to unlock audio when locked', () => {
      soundManager.create();

      expect(mockScene.input.on).toHaveBeenCalledWith(
        'pointerdown',
        expect.any(Function),
      );

      // Simulate pointerdown
      const callback = mockScene.input.on.mock.calls[0][1];
      callback();

      expect(mockScene.sound.unlock).toHaveBeenCalled();
    });

    it('should not unlock audio if not locked', () => {
      mockScene.sound.locked = false;
      soundManager.create();

      const callback = mockScene.input.on.mock.calls[0][1];
      callback();

      expect(mockScene.sound.unlock).not.toHaveBeenCalled();
    });

    it('should play background music if not already playing', () => {
      soundManager.create();

      expect(soundManager.backgroundMusic.play).toHaveBeenCalledWith({
        loop: true,
      });
    });

    it('should not play background music if already playing', () => {
      mockSound.isPlaying = true;
      soundManager.create();

      expect(soundManager.backgroundMusic.play).not.toHaveBeenCalled();
    });
  });

  describe('playWarningBeat', () => {
    beforeEach(() => {
      soundManager.create();
    });

    it('should not play sound if remaining time is zero or negative', () => {
      soundManager.playWarningBeat(0, 10, 1000);
      soundManager.playWarningBeat(-1, 10, 1000);

      expect(soundManager.timerWarningSound.play).not.toHaveBeenCalled();
      expect(mockScene.time.addEvent).not.toHaveBeenCalled();
    });

    it('should play warning sound with calculated volume and schedule next beat', () => {
      const remaining = 5;
      const warningStart = 10;
      const interval = 1000;

      soundManager.playWarningBeat(remaining, warningStart, interval);

      const expectedVolume = 0.2 + 0.8 * (1 - remaining / warningStart); // 0.2 + 0.8 * (1 - 0.5) = 0.6
      expect(soundManager.timerWarningSound.play).toHaveBeenCalledWith({
        volume: expectedVolume,
      });

      expect(mockScene.time.addEvent).toHaveBeenCalledWith({
        delay: interval,
        callback: expect.any(Function),
        callbackScope: soundManager,
      });

      // Test recursive call
      const callback = mockScene.time.addEvent.mock.calls[0][0].callback;
      callback();

      expect(soundManager.timerWarningSound.play).toHaveBeenCalledTimes(2);
    });

    it('should calculate volume correctly at different progress levels', () => {
      soundManager.playWarningBeat(10, 10, 1000); // progress = 1, volume = 0.2 + 0.8 * 0 = 0.2
      expect(soundManager.timerWarningSound.play).toHaveBeenCalledWith({
        volume: 0.2,
      });

      vi.clearAllMocks();
      soundManager.playWarningBeat(1, 10, 1000); // progress = 0.1, volume = 0.2 + 0.8 * 0.9 = 0.92
      expect(soundManager.timerWarningSound.play).toHaveBeenCalledWith({
        volume: expect.closeTo(0.92, 5),
      });
    });
  });
});
