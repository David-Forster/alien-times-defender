import { describe, it, expect, beforeEach, vi } from 'vitest';
import Phaser from 'phaser';
import {
  NavigationManager,
  IFocusableElement,
  IUIManager,
} from '../NavigationManager';

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
    GameObjects: {
      Rectangle: class MockRectangle {},
      Text: class MockText {},
      DOMElement: class MockDOMElement {},
    },
  },
}));

// Mock Phaser
const mockScene = {
  input: {
    keyboard: {
      on: vi.fn(),
    },
  },
};

const mockUIManager: IUIManager = {
  scrollUp: vi.fn(),
  scrollDown: vi.fn(),
  pageUp: vi.fn(),
  pageDown: vi.fn(),
  getPlayerCount: vi.fn().mockReturnValue(5),
  getMaxVisible: vi.fn().mockReturnValue(3),
  getScrollOffset: vi.fn().mockReturnValue(0),
  setScrollOffset: vi.fn(),
  updateButtons: vi.fn(),
};

// Mock Phaser GameObjects
const mockRectangle = Object.assign(
  Object.create(Phaser.GameObjects.Rectangle.prototype),
  {
    setFillStyle: vi.fn().mockReturnThis(),
  },
);

const mockText = Object.assign(
  Object.create(Phaser.GameObjects.Text.prototype),
  {
    setStyle: vi.fn().mockReturnThis(),
  },
);

const mockDOMElement = Object.assign(
  Object.create(Phaser.GameObjects.DOMElement.prototype),
  {
    node: {
      focus: vi.fn(),
      style: {},
    } as any,
  },
);

describe('NavigationManager', () => {
  let navigationManager: NavigationManager;
  let mockFocusableElements: IFocusableElement[];

  beforeEach(() => {
    vi.clearAllMocks();
    mockFocusableElements = [
      {
        obj: mockRectangle as any,
        type: 'button',
        action: vi.fn(),
        originalColor: 0xffffff,
      },
      {
        obj: mockText as any,
        type: 'start',
        action: vi.fn(),
        originalColor: '#ffffff',
      },
      {
        obj: mockRectangle as any,
        type: 'add',
        action: vi.fn(),
        originalColor: 0xffffff,
      },
    ];
    navigationManager = new NavigationManager(mockScene as any, mockUIManager);
  });

  describe('constructor', () => {
    it('should initialize with scene and uiManager', () => {
      expect(navigationManager['scene']).toBe(mockScene);
      expect(navigationManager['uiManager']).toBe(mockUIManager);
      expect(navigationManager['focusableElements']).toEqual([]);
      expect(navigationManager['currentFocusIndex']).toBe(0);
      expect(navigationManager['dialogOpen']).toBe(false);
    });

    it('should setup key map', () => {
      const keyMap = navigationManager['keyMap'];
      expect(keyMap.get('Tab')).toBeDefined();
      expect(keyMap.get('ArrowDown')).toBeDefined();
      expect(keyMap.get('ArrowUp')).toBeDefined();
      expect(keyMap.get('PageUp')).toBeDefined();
      expect(keyMap.get('PageDown')).toBeDefined();
      expect(keyMap.get('ArrowLeft')).toBeDefined();
      expect(keyMap.get('ArrowRight')).toBeDefined();
      expect(keyMap.get('Enter')).toBeDefined();
      expect(keyMap.get('Escape')).toBeDefined();
    });

    it('should add keyboard event listener', () => {
      expect(mockScene.input.keyboard.on).toHaveBeenCalledWith(
        'keydown',
        expect.any(Function),
      );
    });
  });

  describe('handleKeyDown', () => {
    beforeEach(() => {
      navigationManager.setFocusableElements(mockFocusableElements);
    });

    it('should handle Tab key', () => {
      const event = { key: 'Tab', preventDefault: vi.fn() } as any;
      navigationManager['handleKeyDown'](event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(navigationManager['currentFocusIndex']).toBe(1);
    });

    it('should handle ArrowDown key', () => {
      const event = { key: 'ArrowDown', preventDefault: vi.fn() } as any;
      navigationManager['handleKeyDown'](event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(navigationManager['currentFocusIndex']).toBe(1);
    });

    it('should handle ArrowUp key', () => {
      navigationManager.setCurrentFocusIndex(1);
      const event = { key: 'ArrowUp', preventDefault: vi.fn() } as any;
      navigationManager['handleKeyDown'](event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(navigationManager['currentFocusIndex']).toBe(0);
    });

    it('should handle PageUp key', () => {
      const event = { key: 'PageUp', preventDefault: vi.fn() } as any;
      navigationManager['handleKeyDown'](event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(mockUIManager.pageUp).toHaveBeenCalled();
    });

    it('should handle PageDown key', () => {
      const event = { key: 'PageDown', preventDefault: vi.fn() } as any;
      navigationManager['handleKeyDown'](event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(mockUIManager.pageDown).toHaveBeenCalled();
    });

    it('should handle ArrowLeft key', () => {
      navigationManager.setCurrentFocusIndex(1); // start button
      const event = { key: 'ArrowLeft', preventDefault: vi.fn() } as any;
      navigationManager['handleKeyDown'](event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(navigationManager['currentFocusIndex']).toBe(2); // add button
    });

    it('should handle ArrowRight key', () => {
      navigationManager.setCurrentFocusIndex(1); // start button
      const event = { key: 'ArrowRight', preventDefault: vi.fn() } as any;
      navigationManager['handleKeyDown'](event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(navigationManager['currentFocusIndex']).toBe(2); // add button
    });

    it('should handle Enter key', () => {
      const event = { key: 'Enter', preventDefault: vi.fn() } as any;
      navigationManager['handleKeyDown'](event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(mockFocusableElements[0].action).toHaveBeenCalled();
    });

    it('should handle Escape key', () => {
      const event = { key: 'Escape', preventDefault: vi.fn() } as any;
      navigationManager['handleKeyDown'](event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should not prevent default for unmapped keys', () => {
      const event = { key: 'A', preventDefault: vi.fn() } as any;
      navigationManager['handleKeyDown'](event);

      expect(event.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe('handleTab', () => {
    beforeEach(() => {
      navigationManager.setFocusableElements(mockFocusableElements);
    });

    it('should move focus forward', () => {
      navigationManager['handleTab'](false);
      expect(navigationManager['currentFocusIndex']).toBe(1);
    });

    it('should move focus backward with shift', () => {
      navigationManager.setCurrentFocusIndex(1);
      navigationManager['handleTab'](true);
      expect(navigationManager['currentFocusIndex']).toBe(0);
    });

    it('should wrap around forward', () => {
      navigationManager.setCurrentFocusIndex(2);
      navigationManager['handleTab'](false);
      expect(navigationManager['currentFocusIndex']).toBe(0);
    });

    it('should wrap around backward', () => {
      navigationManager['handleTab'](true);
      expect(navigationManager['currentFocusIndex']).toBe(2);
    });
  });

  describe('handleArrowDown', () => {
    beforeEach(() => {
      navigationManager.setFocusableElements(mockFocusableElements);
    });

    it('should move focus down', () => {
      navigationManager['handleArrowDown']();
      expect(navigationManager['currentFocusIndex']).toBe(1);
    });

    it('should scroll down when at last element and more items available', () => {
      mockUIManager.getPlayerCount.mockReturnValue(5);
      mockUIManager.getMaxVisible.mockReturnValue(3);
      mockUIManager.getScrollOffset.mockReturnValue(0);
      navigationManager.setCurrentFocusIndex(4); // Last element index

      navigationManager['handleArrowDown']();

      expect(mockUIManager.scrollDown).toHaveBeenCalled();
    });

    it('should not move beyond last element', () => {
      navigationManager.setCurrentFocusIndex(2);
      navigationManager['handleArrowDown']();
      expect(navigationManager['currentFocusIndex']).toBe(2);
    });
  });

  describe('handleArrowUp', () => {
    beforeEach(() => {
      navigationManager.setFocusableElements(mockFocusableElements);
    });

    it('should move focus up', () => {
      navigationManager.setCurrentFocusIndex(1);
      navigationManager['handleArrowUp']();
      expect(navigationManager['currentFocusIndex']).toBe(0);
    });

    it('should scroll up when at first element and scrolled', () => {
      mockUIManager.getScrollOffset.mockReturnValue(2);
      navigationManager['handleArrowUp']();

      expect(mockUIManager.scrollUp).toHaveBeenCalled();
    });

    it('should not move before first element', () => {
      navigationManager['handleArrowUp']();
      expect(navigationManager['currentFocusIndex']).toBe(0);
    });
  });

  describe('handlePageUp', () => {
    it('should call uiManager.pageUp', () => {
      navigationManager.setFocusableElements(mockFocusableElements);
      navigationManager['handlePageUp']();

      expect(mockUIManager.pageUp).toHaveBeenCalled();
      expect(navigationManager['currentFocusIndex']).toBe(0);
    });
  });

  describe('handlePageDown', () => {
    it('should call uiManager.pageDown', () => {
      navigationManager.setFocusableElements(mockFocusableElements);
      navigationManager['handlePageDown']();

      expect(mockUIManager.pageDown).toHaveBeenCalled();
      expect(navigationManager['currentFocusIndex']).toBe(0);
    });
  });

  describe('handleArrowLeft', () => {
    beforeEach(() => {
      navigationManager.setFocusableElements(mockFocusableElements);
    });

    it('should switch from add to start', () => {
      navigationManager.setCurrentFocusIndex(2); // add
      navigationManager['handleArrowLeft']();
      expect(navigationManager['currentFocusIndex']).toBe(1); // start
    });

    it('should switch from start to add', () => {
      navigationManager.setCurrentFocusIndex(1); // start
      navigationManager['handleArrowLeft']();
      expect(navigationManager['currentFocusIndex']).toBe(2); // add
    });
  });

  describe('handleEnter', () => {
    it('should execute focused element action', () => {
      navigationManager.setFocusableElements(mockFocusableElements);
      navigationManager['handleEnter']();

      expect(mockFocusableElements[0].action).toHaveBeenCalled();
    });
  });

  describe('handleEscape', () => {
    it('should close dialog', () => {
      const closeSpy = vi.spyOn(navigationManager, 'closeDialog');
      navigationManager['handleEscape']();

      expect(closeSpy).toHaveBeenCalled();
    });
  });

  describe('highlightMain', () => {
    it('should highlight rectangle elements', () => {
      navigationManager.setFocusableElements(mockFocusableElements);
      navigationManager['highlightMain']();

      expect(mockRectangle.setFillStyle).toHaveBeenCalledWith(0x666666);
    });

    it('should highlight text elements', () => {
      navigationManager.setFocusableElements(mockFocusableElements);
      navigationManager.setCurrentFocusIndex(1); // start button
      navigationManager['highlightMain']();

      expect(mockText.setStyle).toHaveBeenCalledWith({
        backgroundColor: 0x00aa00,
      });
    });
  });

  describe('addFocusableElement', () => {
    it('should add element to focusableElements', () => {
      const element: IFocusableElement = {
        obj: mockRectangle as any,
        type: 'button',
        action: vi.fn(),
      };

      navigationManager.addFocusableElement(element);

      expect(navigationManager['focusableElements']).toContain(element);
    });
  });

  describe('setFocusableElements', () => {
    it('should set focusableElements array', () => {
      const elements: IFocusableElement[] = [mockFocusableElements[0]];
      navigationManager.setFocusableElements(elements);

      expect(navigationManager['focusableElements']).toBe(elements);
    });
  });

  describe('setCurrentFocusIndex', () => {
    it('should set current focus index and highlight', () => {
      navigationManager.setFocusableElements(mockFocusableElements);
      const highlightSpy = vi.spyOn(navigationManager as any, 'highlightMain');

      navigationManager.setCurrentFocusIndex(1);

      expect(navigationManager['currentFocusIndex']).toBe(1);
      expect(highlightSpy).toHaveBeenCalled();
    });
  });

  describe('openDialog', () => {
    const mockDialogElements: IFocusableElement[] = [
      {
        obj: mockDOMElement as any,
        type: 'input',
        action: vi.fn(),
      },
      {
        obj: mockText as any,
        type: 'ok',
        action: vi.fn(),
      },
    ];

    it('should open dialog and set elements', () => {
      const onClose = vi.fn();
      navigationManager.openDialog(mockDialogElements, onClose);

      expect(navigationManager['dialogOpen']).toBe(true);
      expect(navigationManager['dialogElements']).toBe(mockDialogElements);
      expect(navigationManager['onDialogClose']).toBe(onClose);
      expect(navigationManager['dialogFocusIndex']).toBe(0);
    });

    it('should focus input element if first element is input', () => {
      navigationManager.openDialog(mockDialogElements, vi.fn());

      expect(mockDOMElement.node.focus).toHaveBeenCalled();
    });
  });

  describe('closeDialog', () => {
    it('should close dialog and call onClose', () => {
      const onClose = vi.fn();
      navigationManager['dialogOpen'] = true;
      navigationManager['onDialogClose'] = onClose;

      navigationManager.closeDialog();

      expect(navigationManager['dialogOpen']).toBe(false);
      expect(navigationManager['dialogElements']).toEqual([]);
      expect(onClose).toHaveBeenCalled();
    });
  });

  describe('handleDialogKey', () => {
    const mockDialogElements: IFocusableElement[] = [
      {
        obj: mockDOMElement as any,
        type: 'input',
        action: vi.fn(),
      },
      {
        obj: mockText as any,
        type: 'ok',
        action: vi.fn(),
      },
      {
        obj: mockText as any,
        type: 'cancel',
        action: vi.fn(),
      },
    ];

    beforeEach(() => {
      navigationManager['dialogOpen'] = true;
      navigationManager['dialogElements'] = mockDialogElements;
    });

    it('should handle Tab in dialog', () => {
      const event = {
        key: 'Tab',
        shiftKey: false,
        preventDefault: vi.fn(),
      } as any;
      navigationManager['handleDialogKey'](event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(navigationManager['dialogFocusIndex']).toBe(1);
    });

    it('should handle Shift+Tab in dialog', () => {
      navigationManager['dialogFocusIndex'] = 1;
      const event = {
        key: 'Tab',
        shiftKey: true,
        preventDefault: vi.fn(),
      } as any;
      navigationManager['handleDialogKey'](event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(navigationManager['dialogFocusIndex']).toBe(0);
    });

    it('should handle ArrowDown in dialog', () => {
      const event = { key: 'ArrowDown', preventDefault: vi.fn() } as any;
      navigationManager['handleDialogKey'](event);

      expect(navigationManager['dialogFocusIndex']).toBe(1);
    });

    it('should handle ArrowUp in dialog', () => {
      navigationManager['dialogFocusIndex'] = 1;
      const event = { key: 'ArrowUp', preventDefault: vi.fn() } as any;
      navigationManager['handleDialogKey'](event);

      expect(navigationManager['dialogFocusIndex']).toBe(0);
      expect(mockDOMElement.node.focus).toHaveBeenCalled();
    });

    it('should handle Enter on non-input element', () => {
      navigationManager['dialogFocusIndex'] = 1; // ok button
      const event = { key: 'Enter', preventDefault: vi.fn() } as any;
      navigationManager['handleDialogKey'](event);

      expect(mockDialogElements[1].action).toHaveBeenCalled();
    });

    it('should not handle Enter on input element', () => {
      const event = { key: 'Enter', preventDefault: vi.fn() } as any;
      navigationManager['handleDialogKey'](event);

      expect(mockDialogElements[0].action).not.toHaveBeenCalled();
    });

    it('should handle Escape in dialog', () => {
      const closeSpy = vi.spyOn(navigationManager, 'closeDialog');
      const event = { key: 'Escape', preventDefault: vi.fn() } as any;
      navigationManager['handleDialogKey'](event);

      expect(closeSpy).toHaveBeenCalled();
    });
  });

  describe('highlightDialog', () => {
    const mockDialogElements: IFocusableElement[] = [
      {
        obj: mockDOMElement as any,
        type: 'input',
        action: vi.fn(),
      },
      {
        obj: mockText as any,
        type: 'ok',
        action: vi.fn(),
      },
      {
        obj: mockText as any,
        type: 'cancel',
        action: vi.fn(),
      },
    ];

    beforeEach(() => {
      navigationManager['dialogElements'] = mockDialogElements;
    });

    it('should highlight ok button when focused', () => {
      navigationManager['dialogFocusIndex'] = 1;
      navigationManager['highlightDialog']();

      expect(mockText.setStyle).toHaveBeenCalledWith({ color: '#ffff00' });
    });

    it('should highlight cancel button when not focused', () => {
      navigationManager['dialogFocusIndex'] = 1;
      navigationManager['highlightDialog']();

      expect(mockText.setStyle).toHaveBeenCalledWith({ color: '#ff0000' });
    });

    it('should style input border when focused', () => {
      navigationManager['dialogFocusIndex'] = 0;
      navigationManager['highlightDialog']();

      expect((mockDOMElement.node as any).style.border).toBe(
        '2px solid yellow',
      );
    });

    it('should style input border when not focused', () => {
      navigationManager['dialogFocusIndex'] = 1;
      navigationManager['highlightDialog']();

      expect((mockDOMElement.node as any).style.border).toBe('1px solid #ccc');
    });
  });

  describe('updateHighlight', () => {
    it('should highlight dialog when dialog is open', () => {
      navigationManager['dialogOpen'] = true;
      const highlightSpy = vi.spyOn(
        navigationManager as any,
        'highlightDialog',
      );

      navigationManager.updateHighlight();

      expect(highlightSpy).toHaveBeenCalled();
    });

    it('should highlight main when dialog is closed', () => {
      navigationManager['dialogOpen'] = false;
      const highlightSpy = vi.spyOn(navigationManager as any, 'highlightMain');

      navigationManager.updateHighlight();

      expect(highlightSpy).toHaveBeenCalled();
    });
  });
});
