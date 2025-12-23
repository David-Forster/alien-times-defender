import { describe, it, expect, vi, beforeEach } from 'vitest';
import { KeyboardNavigation, FocusableElement } from '../KeyboardNavigation';

// Mock Phaser
const mockText1 = {
  setStyle: vi.fn(),
};

const mockText2 = {
  setStyle: vi.fn(),
};

const mockText3 = {
  setStyle: vi.fn(),
};

const mockKeyboard = {
  on: vi.fn(),
};

const mockInput = {
  keyboard: mockKeyboard,
};

const mockScene = {
  input: mockInput,
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
    GameObjects: {
      Text: class MockText {},
    },
  },
}));

describe('KeyboardNavigation', () => {
  let keyboardNav: KeyboardNavigation;
  let elements: FocusableElement[];
  let onSelect: vi.MockedFunction<(element: FocusableElement) => void>;

  beforeEach(() => {
    vi.clearAllMocks();
    keyboardNav = new KeyboardNavigation();
    onSelect = vi.fn();

    elements = [
      {
        obj: mockText1 as any,
        action: vi.fn(),
        originalColor: '#ffffff',
      },
      {
        obj: mockText2 as any,
        action: vi.fn(),
        originalColor: '#cccccc',
      },
      {
        obj: mockText3 as any,
        action: vi.fn(),
        originalColor: '#aaaaaa',
      },
    ];
  });

  describe('setupNavigation', () => {
    it('should highlight the first element initially', () => {
      keyboardNav.setupNavigation(mockScene as any, elements, onSelect);

      expect(mockText1.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#00aa00',
      });
      expect(mockText2.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#cccccc',
      });
      expect(mockText3.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#aaaaaa',
      });
    });

    it('should move focus forward with Tab', () => {
      keyboardNav.setupNavigation(mockScene as any, elements, onSelect);

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      keydownCallback({ key: 'Tab', preventDefault: vi.fn() } as KeyboardEvent);

      expect(mockText1.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#ffffff',
      });
      expect(mockText2.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#00aa00',
      });
      expect(mockText3.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#aaaaaa',
      });
    });

    it('should move focus backward with Shift+Tab', () => {
      keyboardNav.setupNavigation(mockScene as any, elements, onSelect);

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      keydownCallback({
        key: 'Tab',
        shiftKey: true,
        preventDefault: vi.fn(),
      } as KeyboardEvent);

      expect(mockText1.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#ffffff',
      });
      expect(mockText2.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#cccccc',
      });
      expect(mockText3.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#00aa00',
      });
    });

    it('should move focus forward with ArrowDown', () => {
      keyboardNav.setupNavigation(mockScene as any, elements, onSelect);

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      keydownCallback({ key: 'ArrowDown' } as KeyboardEvent);

      expect(mockText1.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#ffffff',
      });
      expect(mockText2.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#00aa00',
      });
      expect(mockText3.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#aaaaaa',
      });
    });

    it('should move focus backward with ArrowUp', () => {
      keyboardNav.setupNavigation(mockScene as any, elements, onSelect);

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      keydownCallback({ key: 'ArrowUp' } as KeyboardEvent);

      expect(mockText1.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#ffffff',
      });
      expect(mockText2.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#cccccc',
      });
      expect(mockText3.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#00aa00',
      });
    });

    it('should call onSelect with Enter', () => {
      keyboardNav.setupNavigation(mockScene as any, elements, onSelect);

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      keydownCallback({ key: 'Enter' } as KeyboardEvent);

      expect(onSelect).toHaveBeenCalledWith(elements[0]);
    });

    it('should prevent default on Tab', () => {
      keyboardNav.setupNavigation(mockScene as any, elements, onSelect);

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      const preventDefault = vi.fn();
      keydownCallback({ key: 'Tab', preventDefault } as KeyboardEvent);

      expect(preventDefault).toHaveBeenCalled();
    });

    it('should wrap around forward with Tab', () => {
      keyboardNav.setupNavigation(mockScene as any, elements, onSelect);

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      // Move to last
      keydownCallback({ key: 'Tab', preventDefault: vi.fn() } as KeyboardEvent);
      keydownCallback({ key: 'Tab', preventDefault: vi.fn() } as KeyboardEvent);
      // Wrap to first
      keydownCallback({ key: 'Tab', preventDefault: vi.fn() } as KeyboardEvent);

      expect(mockText1.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#00aa00',
      });
      expect(mockText2.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#cccccc',
      });
      expect(mockText3.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#aaaaaa',
      });
    });

    it('should wrap around backward with Shift+Tab', () => {
      keyboardNav.setupNavigation(mockScene as any, elements, onSelect);

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      // Move to first (already there), then backward to last
      keydownCallback({
        key: 'Tab',
        shiftKey: true,
        preventDefault: vi.fn(),
      } as KeyboardEvent);

      expect(mockText1.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#ffffff',
      });
      expect(mockText2.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#cccccc',
      });
      expect(mockText3.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#00aa00',
      });
    });

    it('should handle single element', () => {
      const singleElement = [elements[0]];
      keyboardNav.setupNavigation(mockScene as any, singleElement, onSelect);

      expect(mockText1.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#00aa00',
      });

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      keydownCallback({ key: 'Tab', preventDefault: vi.fn() } as KeyboardEvent);

      // Should stay on the same element
      expect(mockText1.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#00aa00',
      });
    });

    it('should handle empty elements array', () => {
      keyboardNav.setupNavigation(mockScene as any, [], onSelect);

      // No setStyle calls since no elements
      expect(mockText1.setStyle).not.toHaveBeenCalled();

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      keydownCallback({ key: 'Enter' } as KeyboardEvent);

      // onSelect called with undefined since no elements
      expect(onSelect).toHaveBeenCalledWith(undefined);
    });

    it('should ignore other keys', () => {
      keyboardNav.setupNavigation(mockScene as any, elements, onSelect);

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      keydownCallback({ key: 'Space' } as KeyboardEvent);

      // No change in focus
      expect(mockText1.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#00aa00',
      });
      expect(onSelect).not.toHaveBeenCalled();
    });

    it('should call onSelect with correct element after navigation', () => {
      keyboardNav.setupNavigation(mockScene as any, elements, onSelect);

      const keydownCallback = mockKeyboard.on.mock.calls[0][1];
      keydownCallback({ key: 'Tab', preventDefault: vi.fn() } as KeyboardEvent);
      keydownCallback({ key: 'Enter' } as KeyboardEvent);

      expect(onSelect).toHaveBeenCalledWith(elements[1]);
    });
  });
});
