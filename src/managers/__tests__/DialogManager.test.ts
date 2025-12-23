import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DialogManager } from '../DialogManager';

// Mock Phaser
const mockScene = {
  scale: {
    width: 800,
    height: 600,
  },
  add: {
    rectangle: vi.fn().mockReturnValue({
      setDepth: vi.fn().mockReturnThis(),
      setInteractive: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
    }),
    graphics: vi.fn().mockReturnValue({
      setDepth: vi.fn().mockReturnThis(),
      fillStyle: vi.fn().mockReturnThis(),
      fillRect: vi.fn().mockReturnThis(),
      lineStyle: vi.fn().mockReturnThis(),
      strokeRect: vi.fn().mockReturnThis(),
      setPosition: vi.fn().mockReturnThis(),
      setInteractive: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
    }),
    text: vi.fn().mockReturnValue({
      setOrigin: vi.fn().mockReturnThis(),
      setDepth: vi.fn().mockReturnThis(),
      setInteractive: vi.fn().mockReturnThis(),
      on: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
      setStyle: vi.fn().mockReturnThis(),
    }),
    dom: vi.fn().mockReturnValue({
      setDepth: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
      node: { value: '', style: {} },
    }),
  },
};

// Mock NavigationManager
const mockNavigationManager = {
  openDialog: vi.fn(),
  closeDialog: vi.fn(),
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
    Geom: {
      Rectangle: class {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        constructor(_x: number, _y: number, _width: number, _height: number) {}
        static Contains = vi.fn();
      },
    },
  },
}));

describe('DialogManager', () => {
  let dialogManager: DialogManager;
  let onConfirm: vi.MockedFunction<(name: string) => boolean>;
  let onCancel: vi.MockedFunction<() => void>;

  beforeEach(() => {
    vi.clearAllMocks();
    onConfirm = vi.fn().mockReturnValue(true);
    onCancel = vi.fn();
    mockScene.add.dom.mockReturnValue({
      setDepth: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
      node: { value: '', style: {} },
    });
    dialogManager = new DialogManager(
      mockScene as any,
      mockNavigationManager as any,
    );
  });

  describe('constructor', () => {
    it('should initialize with scene and navigationManager', () => {
      expect(dialogManager['scene']).toBe(mockScene);
      expect(dialogManager['navigationManager']).toBe(mockNavigationManager);
      expect(dialogManager['dialogElements']).toEqual([]);
      expect(dialogManager['dialogFocusIndex']).toBe(0);
    });
  });

  describe('showAddPlayerDialog', () => {
    it('should create add player dialog elements and open dialog', () => {
      dialogManager.showAddPlayerDialog(onConfirm, onCancel);

      expect(mockScene.add.rectangle).toHaveBeenCalledWith(
        400,
        300,
        800,
        600,
        0x000000,
        0.5,
      );
      expect(mockScene.add.graphics).toHaveBeenCalled();
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        145,
        'Enter Player Name',
        expect.any(Object),
      );
      expect(mockScene.add.dom).toHaveBeenCalledWith(
        400,
        205,
        'input',
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        340,
        265,
        'OK',
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        460,
        265,
        'Cancel',
        expect.any(Object),
      );
      expect(mockNavigationManager.openDialog).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ type: 'input' }),
          expect.objectContaining({ type: 'ok' }),
          expect.objectContaining({ type: 'cancel' }),
        ]),
        expect.any(Function),
      );
    });

    it('should handle confirm with valid input', () => {
      const inputElement = {
        node: { value: 'Test Player', style: {} },
        setDepth: vi.fn().mockReturnThis(),
        destroy: vi.fn(),
      };
      mockScene.add.dom.mockReturnValue(inputElement);
      dialogManager.showAddPlayerDialog(onConfirm, onCancel);

      // Simulate confirm button click
      const confirmBtn = mockScene.add.text.mock.results[1].value;
      confirmBtn.on.mock.calls[0][1]();

      expect(onConfirm).toHaveBeenCalledWith('Test Player');
      expect(mockNavigationManager.closeDialog).toHaveBeenCalled();
    });

    it('should handle cancel', () => {
      dialogManager.showAddPlayerDialog(onConfirm, onCancel);

      // Simulate cancel button click
      const cancelBtn = mockScene.add.text.mock.results[2].value;
      cancelBtn.on.mock.calls[1][1]();

      expect(onCancel).toHaveBeenCalled();
      expect(mockNavigationManager.closeDialog).toHaveBeenCalled();
    });
  });

  describe('showAboutDialog', () => {
    it('should create about dialog elements and open dialog', () => {
      dialogManager.showAboutDialog(onCancel);

      expect(mockScene.add.rectangle).toHaveBeenCalledWith(
        400,
        300,
        800,
        600,
        0x000000,
        0.5,
      );
      expect(mockScene.add.graphics).toHaveBeenCalled();
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        120,
        'About This Game: Reducing Cognitive Load Through Mastery',
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        260,
        expect.stringContaining('Alien X Defender'),
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        380,
        expect.stringContaining('Reference:'),
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        470,
        'Close',
        expect.any(Object),
      );
      expect(mockNavigationManager.openDialog).toHaveBeenCalledWith(
        expect.arrayContaining([expect.objectContaining({ type: 'ok' })]),
        expect.any(Function),
      );
    });

    it('should handle close', () => {
      dialogManager.showAboutDialog(onCancel);

      // Simulate close button click
      const closeBtn = mockScene.add.text.mock.results[3].value;
      closeBtn.on.mock.calls.find((call) => call[0] === 'pointerdown')[1]();

      expect(onCancel).toHaveBeenCalled();
      expect(mockNavigationManager.closeDialog).toHaveBeenCalled();
    });
  });

  describe('showRenameDialog', () => {
    it('should create rename dialog with current name and open dialog', () => {
      const currentName = 'Old Name';
      dialogManager.showRenameDialog(onConfirm, onCancel, currentName);

      expect(mockScene.add.dom).toHaveBeenCalledWith(
        400,
        205,
        'input',
        expect.objectContaining({
          value: currentName,
        }),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        145,
        'Rename Player',
        expect.any(Object),
      );
      expect(mockNavigationManager.openDialog).toHaveBeenCalled();
    });
  });

  describe('showDeleteConfirmationDialog', () => {
    it('should create delete confirmation dialog and open dialog', () => {
      const playerName = 'Test Player';
      dialogManager.showDeleteConfirmationDialog(
        () => {},
        onCancel,
        playerName,
      );

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        165,
        'Delete Test Player?',
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        340,
        215,
        'Yes',
        expect.any(Object),
      );
      expect(mockScene.add.text).toHaveBeenCalledWith(
        460,
        215,
        'No',
        expect.any(Object),
      );
      expect(mockNavigationManager.openDialog).toHaveBeenCalled();
    });

    it('should handle confirm for delete', () => {
      const onDelete = vi.fn();
      dialogManager.showDeleteConfirmationDialog(onDelete, onCancel, 'Player');

      // Simulate yes button click
      const yesBtn = mockScene.add.text.mock.results[1].value;
      yesBtn.on.mock.calls.find((call) => call[0] === 'pointerdown')[1]();

      expect(onDelete).toHaveBeenCalled();
      expect(mockNavigationManager.closeDialog).toHaveBeenCalled();
    });
  });

  describe('showError', () => {
    it('should create error text', () => {
      dialogManager.showError('Test error message');

      expect(mockScene.add.text).toHaveBeenCalledWith(
        400,
        275,
        'Test error message',
        expect.objectContaining({
          color: '#ff0000',
        }),
      );
    });

    it('should destroy previous error text', () => {
      const previousError = { destroy: vi.fn() };
      dialogManager['errorText'] = previousError as any;

      dialogManager.showError('New error');

      expect(previousError.destroy).toHaveBeenCalled();
    });
  });

  describe('closeDialog', () => {
    it('should destroy all dialog elements and close navigation dialog', () => {
      // Set up mock elements
      const mockElements = {
        background: { destroy: vi.fn() },
        modal: { destroy: vi.fn() },
        input: { destroy: vi.fn() },
        confirmBtn: { destroy: vi.fn() },
        cancelBtn: { destroy: vi.fn() },
        titleText: { destroy: vi.fn() },
        errorText: { destroy: vi.fn() },
        aboutText: { destroy: vi.fn() },
        referenceText: { destroy: vi.fn() },
        closeBtn: { destroy: vi.fn() },
      };

      Object.assign(dialogManager, mockElements);

      dialogManager.closeDialog();

      Object.values(mockElements).forEach((element) => {
        expect(element.destroy).toHaveBeenCalled();
      });
      expect(dialogManager['dialogElements']).toEqual([]);
      expect(mockNavigationManager.closeDialog).toHaveBeenCalled();
    });
  });

  describe('highlightDialog', () => {
    it('should highlight focused button and style input', () => {
      const mockText = { setStyle: vi.fn() };
      const mockInput = { node: { style: {} } };
      dialogManager['dialogElements'] = [
        { obj: mockInput, type: 'input', action: () => {} },
        { obj: mockText, type: 'ok', action: () => {} },
        { obj: { setStyle: vi.fn() }, type: 'cancel', action: () => {} },
      ];
      dialogManager['dialogFocusIndex'] = 1;

      dialogManager['highlightDialog']();

      expect(mockText.setStyle).toHaveBeenCalledWith({ color: '#ffff00' });
      expect(mockInput.node.style.border).toBe('1px solid #ccc');
    });
  });
});
