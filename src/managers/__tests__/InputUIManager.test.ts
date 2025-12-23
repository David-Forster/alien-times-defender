import { describe, it, expect, beforeEach, vi } from 'vitest';
import { InputUIManager } from '../InputUIManager';
import {
  GT_X,
  GT_Y,
  TIMER_BAR_Y,
  TIMER_BAR_WIDTH,
  TIMER_BAR_HEIGHT,
  TIMER_BAR_COLOR,
  TIMER_DELAY_MS,
  INPUT_FONT_SIZE,
} from '../../constants/game';

// Mock Phaser
const mockScene = {
  add: {
    container: vi.fn().mockReturnValue({
      add: vi.fn().mockReturnThis(),
      setVisible: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
    }),
    sprite: vi.fn().mockReturnValue({
      setScale: vi.fn().mockReturnThis(),
      setAlpha: vi.fn().mockReturnThis(),
      setVisible: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
    }),
    text: vi.fn().mockReturnValue({
      setOrigin: vi.fn().mockReturnThis(),
      setText: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
      width: 100,
    }),
    rectangle: vi.fn().mockReturnValue({
      setOrigin: vi.fn().mockReturnThis(),
      setDepth: vi.fn().mockReturnThis(),
      setFillStyle: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
    }),
  },
  tweens: {
    add: vi.fn(),
    killTweensOf: vi.fn(),
  },
  time: {
    addEvent: vi.fn().mockReturnValue({
      remove: vi.fn(),
      getRemaining: vi.fn().mockReturnValue(5000),
    }),
  },
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
  },
}));

describe('InputUIManager', () => {
  let inputUIManager: InputUIManager;

  beforeEach(() => {
    vi.clearAllMocks();
    inputUIManager = new InputUIManager(mockScene as any);
  });

  describe('constructor', () => {
    it('should initialize with scene', () => {
      expect(inputUIManager.scene).toBe(mockScene);
    });
  });

  describe('createInputUI', () => {
    it('should create input container, panel sprite, and text', () => {
      inputUIManager.createInputUI();

      expect(mockScene.add.container).toHaveBeenCalledWith(
        GT_X + 200,
        GT_Y - 120,
      );
      expect(mockScene.add.sprite).toHaveBeenCalledWith(0, 0, 'button_panel');
      expect(mockScene.add.text).toHaveBeenCalledWith(0, 0, '', {
        fontSize: INPUT_FONT_SIZE,
        color: '#ffffff',
        fontFamily: 'Orbitron',
        stroke: '#000000',
        strokeThickness: 4,
      });
      expect(inputUIManager.inputContainer.add).toHaveBeenCalledTimes(2);
    });

    it('should set sprite properties correctly', () => {
      inputUIManager.createInputUI();

      expect(inputUIManager.inputPanelSprite.setScale).toHaveBeenCalledWith(
        1,
        2,
      );
      expect(inputUIManager.inputPanelSprite.setAlpha).toHaveBeenCalledWith(
        0.7,
      );
      expect(inputUIManager.inputPanelSprite.setVisible).toHaveBeenCalledWith(
        false,
      );
    });

    it('should set text origin', () => {
      inputUIManager.createInputUI();

      expect(inputUIManager.inputText.setOrigin).toHaveBeenCalledWith(0.5);
    });
  });

  describe('setInputText', () => {
    beforeEach(() => {
      inputUIManager.createInputUI();
    });

    it('should set text and show panel when text is not empty', () => {
      const text = 'test input';

      inputUIManager.setInputText(text);

      expect(inputUIManager.inputText.setText).toHaveBeenCalledWith(text);
      expect(inputUIManager.inputPanelSprite.setVisible).toHaveBeenCalledWith(
        true,
      );
    });

    it('should hide panel when text is empty', () => {
      inputUIManager.setInputText('');

      expect(inputUIManager.inputPanelSprite.setVisible).toHaveBeenCalledWith(
        false,
      );
    });

    it('should update panel size when text is not empty', () => {
      const text = 'longer text';

      inputUIManager.setInputText(text);

      expect(inputUIManager.inputPanelSprite.setScale).toHaveBeenCalledWith(
        expect.any(Number),
        2,
      );
    });

    it('should do nothing if inputText is not initialized', () => {
      inputUIManager.inputText = null!;
      inputUIManager.setInputText('test');

      expect(inputUIManager.inputText).toBeNull();
    });
  });

  describe('updateInputPanelSize', () => {
    beforeEach(() => {
      inputUIManager.createInputUI();
    });

    it('should calculate and set scale based on text width', () => {
      inputUIManager.inputText.width = 200;

      inputUIManager.updateInputPanelSize();

      const expectedScaleX = Math.max(1, (200 / 192) * 1.2);
      expect(inputUIManager.inputPanelSprite.setScale).toHaveBeenCalledWith(
        expectedScaleX,
        2,
      );
    });

    it('should use minimum scale of 1', () => {
      inputUIManager.inputText.width = 50;

      inputUIManager.updateInputPanelSize();

      expect(inputUIManager.inputPanelSprite.setScale).toHaveBeenCalledWith(
        1,
        2,
      );
    });
  });

  describe('createTimerBar', () => {
    it('should create timer bar rectangle and add tween', () => {
      const delay = 10000;

      inputUIManager.createTimerBar(delay);

      expect(mockScene.add.rectangle).toHaveBeenCalledWith(
        400,
        TIMER_BAR_Y,
        TIMER_BAR_WIDTH,
        TIMER_BAR_HEIGHT,
        TIMER_BAR_COLOR,
      );
      expect(inputUIManager.timerBar.setOrigin).toHaveBeenCalledWith(0.5);
      expect(inputUIManager.timerBar.setDepth).toHaveBeenCalledWith(1);
      expect(mockScene.tweens.add).toHaveBeenCalledWith({
        targets: inputUIManager.timerBar,
        scaleX: 0,
        duration: delay,
        ease: 'Linear',
      });
    });

    it('should use default delay if not provided', () => {
      inputUIManager.createTimerBar();

      expect(mockScene.tweens.add).toHaveBeenCalledWith({
        targets: inputUIManager.timerBar,
        scaleX: 0,
        duration: TIMER_DELAY_MS,
        ease: 'Linear',
      });
    });
  });

  describe('startTimer', () => {
    it('should add timer event with callback and delay', () => {
      const callback = vi.fn();
      const delay = 5000;

      inputUIManager.startTimer(callback, delay);

      expect(mockScene.time.addEvent).toHaveBeenCalledWith({
        delay,
        callback,
        callbackScope: mockScene,
      });
    });

    it('should use default delay if not provided', () => {
      const callback = vi.fn();

      inputUIManager.startTimer(callback);

      expect(mockScene.time.addEvent).toHaveBeenCalledWith({
        delay: TIMER_DELAY_MS,
        callback,
        callbackScope: mockScene,
      });
    });
  });

  describe('stopTimer', () => {
    it('should remove timer event and kill tweens if timer exists', () => {
      const timerEventMock = mockScene.time.addEvent();
      inputUIManager.timerEvent = timerEventMock as any;

      inputUIManager.stopTimer();

      expect(timerEventMock.remove).toHaveBeenCalled();
      expect(mockScene.tweens.killTweensOf).toHaveBeenCalledWith(
        inputUIManager.timerBar,
      );
      expect(inputUIManager.timerEvent).toBeNull();
    });

    it('should do nothing if no timer event', () => {
      inputUIManager.timerEvent = null!;

      inputUIManager.stopTimer();

      expect(mockScene.tweens.killTweensOf).not.toHaveBeenCalled();
    });
  });

  describe('updateTimerBarColor', () => {
    beforeEach(() => {
      inputUIManager.createTimerBar();
    });

    it('should set fill style for green color', () => {
      inputUIManager.updateTimerBarColor('green');

      expect(inputUIManager.timerBar.setFillStyle).toHaveBeenCalledWith(
        0x00ff00,
      );
    });

    it('should set fill style for yellow color', () => {
      inputUIManager.updateTimerBarColor('yellow');

      expect(inputUIManager.timerBar.setFillStyle).toHaveBeenCalledWith(
        0xffff00,
      );
    });

    it('should set fill style for red color', () => {
      inputUIManager.updateTimerBarColor('red');

      expect(inputUIManager.timerBar.setFillStyle).toHaveBeenCalledWith(
        0xff0000,
      );
    });

    it('should set default white for unknown color', () => {
      inputUIManager.updateTimerBarColor('unknown');

      expect(inputUIManager.timerBar.setFillStyle).toHaveBeenCalledWith(
        0xffffff,
      );
    });

    it('should do nothing if timerBar is not initialized', () => {
      inputUIManager.timerBar = null!;

      inputUIManager.updateTimerBarColor('green');

      expect(inputUIManager.timerBar).toBeNull();
    });
  });

  describe('hideInputUI', () => {
    it('should set input container visible to false', () => {
      inputUIManager.createInputUI();

      inputUIManager.hideInputUI();

      expect(inputUIManager.inputContainer.setVisible).toHaveBeenCalledWith(
        false,
      );
    });

    it('should do nothing if inputContainer is not initialized', () => {
      inputUIManager.inputContainer = null!;

      inputUIManager.hideInputUI();

      expect(inputUIManager.inputContainer).toBeNull();
    });
  });

  describe('clearInputUI', () => {
    beforeEach(() => {
      inputUIManager.createInputUI();
      inputUIManager.createTimerBar();
    });

    it('should destroy input container and set to null', () => {
      const containerMock = inputUIManager.inputContainer;

      inputUIManager.clearInputUI();

      expect(containerMock.destroy).toHaveBeenCalled();
      expect(inputUIManager.inputContainer).toBeNull();
    });

    it('should set inputText to null', () => {
      inputUIManager.clearInputUI();

      expect(inputUIManager.inputText).toBeNull();
    });

    it('should set inputPanelSprite to null', () => {
      inputUIManager.clearInputUI();

      expect(inputUIManager.inputPanelSprite).toBeNull();
    });

    it('should destroy timerBar and set to null', () => {
      const timerBarMock = inputUIManager.timerBar;

      inputUIManager.clearInputUI();

      expect(timerBarMock.destroy).toHaveBeenCalled();
      expect(inputUIManager.timerBar).toBeNull();
    });
  });

  describe('startWarning', () => {
    const mockSoundManager = {
      playWarningBeat: vi.fn(),
    };

    beforeEach(() => {
      inputUIManager.startTimer(vi.fn());
    });

    it('should calculate and call playWarningBeat with correct parameters', () => {
      const delay = 10000;
      const remaining = 3000;
      inputUIManager.timerEvent.getRemaining.mockReturnValue(remaining);

      inputUIManager.startWarning(mockSoundManager, delay);

      const warningStart = delay * 0.3;
      const progress = remaining / warningStart;
      const interval = (0.1 + 0.9 * progress) * 1000;

      expect(mockSoundManager.playWarningBeat).toHaveBeenCalledWith(
        remaining,
        warningStart,
        interval,
      );
    });

    it('should do nothing if no timer event', () => {
      inputUIManager.timerEvent = null!;

      inputUIManager.startWarning(mockSoundManager);

      expect(mockSoundManager.playWarningBeat).not.toHaveBeenCalled();
    });

    it('should do nothing if remaining time is zero or negative', () => {
      inputUIManager.timerEvent.getRemaining.mockReturnValue(0);

      inputUIManager.startWarning(mockSoundManager);

      expect(mockSoundManager.playWarningBeat).not.toHaveBeenCalled();
    });
  });
});
