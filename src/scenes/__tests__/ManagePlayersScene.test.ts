import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock DIContainer
vi.mock('../../utils/DIContainer', () => {
  const navigationManagerMock = {
    setFocusableElements: vi.fn(),
    setCurrentFocusIndex: vi.fn(),
  };

  const dialogManagerMock = {
    showRenameDialog: vi.fn(),
    showDeleteConfirmationDialog: vi.fn(),
    showError: vi.fn(),
    closeDialog: vi.fn(),
  };

  return {
    DIContainer: {
      getInstance: vi.fn().mockReturnValue({
        getNavigationManager: vi.fn().mockReturnValue(navigationManagerMock),
        getDialogManager: vi.fn().mockReturnValue(dialogManagerMock),
      }),
    },
  };
});

import ManagePlayersScene from '../ManagePlayersScene';
import {
  getPlayerList,
  renamePlayer,
  deletePlayer,
  getPlayerMastery,
  getPlayerHighestMastery,
} from '../../utils/player';
import { getRandomStarfieldPath } from '../../utils/starfieldSelector';
import { DIContainer } from '../../utils/DIContainer';

vi.mock('../../utils/player', () => ({
  getPlayerList: vi.fn(),
  renamePlayer: vi.fn(),
  deletePlayer: vi.fn(),
  getPlayerMastery: vi.fn(),
  getPlayerHighestMastery: vi.fn(),
}));

vi.mock('../../utils/starfieldSelector', () => ({
  getRandomStarfieldPath: vi.fn(),
}));

// Mock Phaser components
const mockLoad = {
  image: vi.fn(),
};

const mockAdd = {
  blitter: vi.fn(() => ({
    create: vi.fn(),
    y: 0,
  })),
  text: vi.fn(() => ({
    setOrigin: vi.fn().mockReturnThis(),
    setInteractive: vi.fn().mockReturnThis(),
    on: vi.fn().mockReturnThis(),
  })),
  rectangle: vi.fn(() => ({
    setInteractive: vi.fn().mockReturnThis(),
    on: vi.fn().mockReturnThis(),
  })),
  container: vi.fn(() => ({
    setDepth: vi.fn().mockReturnThis(),
    add: vi.fn().mockReturnThis(),
    removeAll: vi.fn().mockReturnThis(),
  })),
};

const mockScene = {
  start: vi.fn(),
};

const mockInput = {
  on: vi.fn(),
};

const mockTextures = {
  get: vi.fn(() => ({
    getSourceImage: vi.fn(() => ({ height: 1024 })),
  })),
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {
      scene = mockScene;
      load = mockLoad;
      input = mockInput;
      textures = mockTextures;
      add = mockAdd;

      constructor(key?: string) {
        this.scene.key = key || 'MockScene';
      }
    },
  },
}));

describe('ManagePlayersScene', () => {
  let scene: ManagePlayersScene;
  let navigationManagerMock: any;
  let dialogManagerMock: any;
  const mockGetPlayerList = vi.mocked(getPlayerList);
  const mockRenamePlayer = vi.mocked(renamePlayer);
  const mockDeletePlayer = vi.mocked(deletePlayer);
  const mockGetPlayerMastery = vi.mocked(getPlayerMastery);
  const mockGetPlayerHighestMastery = vi.mocked(getPlayerHighestMastery);
  const mockGetRandomStarfieldPath = vi.mocked(getRandomStarfieldPath);

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetPlayerList.mockReturnValue(['Alice', 'Bob']);
    mockGetPlayerMastery.mockReturnValue({ masteryScore: 50 });
    mockGetPlayerHighestMastery.mockReturnValue(75);
    mockGetRandomStarfieldPath.mockReturnValue('starfields/Starfield1.png');
    scene = new ManagePlayersScene();

    // Get the mock instances from the DIContainer mock
    const diContainerInstance = DIContainer.getInstance();
    navigationManagerMock = diContainerInstance.getNavigationManager();
    dialogManagerMock = diContainerInstance.getDialogManager();
  });

  describe('constructor', () => {
    it('should initialize with correct scene key', () => {
      expect(scene.scene.key).toBe('ManagePlayersScene');
    });
  });

  describe('preload', () => {
    it('should load starfield image with random path', () => {
      scene.preload();

      expect(mockGetRandomStarfieldPath).toHaveBeenCalled();
      expect(mockLoad.image).toHaveBeenCalledWith(
        'starfield',
        '/starfields/Starfield1.png',
      );
    });
  });

  describe('create', () => {
    beforeEach(() => {
      scene.create();
    });

    it('should initialize starfield correctly', () => {
      expect(mockAdd.blitter).toHaveBeenCalledWith(0, 0, 'starfield');
      expect(scene.stars.create).toHaveBeenCalledWith(0, 0);
      expect(scene.stars.create).toHaveBeenCalledWith(0, -1024);
      expect(scene.starfieldHeight).toBe(1024);
    });

    it('should add title text', () => {
      expect(mockAdd.text).toHaveBeenCalledWith(
        400,
        40,
        'Manage Players',
        expect.objectContaining({
          fontSize: '36px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        }),
      );
    });

    it('should load and sort players', () => {
      expect(mockGetPlayerList).toHaveBeenCalled();
      expect(mockGetPlayerMastery).toHaveBeenCalledWith('Alice');
      expect(mockGetPlayerMastery).toHaveBeenCalledWith('Bob');
      expect(mockGetPlayerHighestMastery).toHaveBeenCalledWith('Alice');
      expect(mockGetPlayerHighestMastery).toHaveBeenCalledWith('Bob');
      expect(scene.sortedPlayers).toEqual([
        { name: 'Alice', currentMastery: 50, highestMastery: 75 },
        { name: 'Bob', currentMastery: 50, highestMastery: 75 },
      ]);
    });

    it('should create scroll container', () => {
      expect(mockAdd.container).toHaveBeenCalledWith(400, 145);
    });

    it('should create back button', () => {
      expect(mockAdd.rectangle).toHaveBeenCalledWith(
        250,
        580,
        120,
        20,
        0x333333,
      );
      expect(mockAdd.text).toHaveBeenCalledWith(
        250,
        580,
        'Back',
        expect.objectContaining({
          fontSize: '16px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        }),
      );
    });

    it('should create NavigationManager and set up focusable elements', () => {
      expect(DIContainer.getInstance).toHaveBeenCalled();
      expect(navigationManagerMock.setFocusableElements).toHaveBeenCalled();
      expect(navigationManagerMock.setCurrentFocusIndex).toHaveBeenCalledWith(
        0,
      );
    });

    it('should create DialogManager', () => {
      expect(DIContainer.getInstance).toHaveBeenCalled();
    });

    it('should set up wheel input event', () => {
      expect(mockInput.on).toHaveBeenCalledWith('wheel', expect.any(Function));
    });
  });

  describe('update', () => {
    beforeEach(() => {
      scene.create();
      scene.stars = { y: 0 } as any;
      scene.starfieldHeight = 1024;
    });

    it('should scroll starfield', () => {
      scene.update();

      expect(scene.stars.y).toBe(1);
    });

    it('should wrap starfield when reaching height', () => {
      scene.stars.y = 1023;

      scene.update();

      expect(scene.stars.y).toBe(0);
    });
  });

  describe('loadAndSortPlayers', () => {
    it('should load and sort players alphabetically', () => {
      mockGetPlayerList.mockReturnValue(['Charlie', 'Alice', 'Bob']);

      scene.loadAndSortPlayers();

      expect(scene.sortedPlayers).toEqual([
        { name: 'Alice', currentMastery: 50, highestMastery: 75 },
        { name: 'Bob', currentMastery: 50, highestMastery: 75 },
        { name: 'Charlie', currentMastery: 50, highestMastery: 75 },
      ]);
    });
  });

  describe('updatePlayerButtons', () => {
    beforeEach(() => {
      scene.sortedPlayers = [
        { name: 'Alice', currentMastery: 50, highestMastery: 75 },
        { name: 'Bob', currentMastery: 60, highestMastery: 80 },
      ];
      scene.scrollContainer = { removeAll: vi.fn(), add: vi.fn() } as any;
      scene.focusableElements = [{ type: 'back' }];
    });

    it('should clear existing player buttons and add new ones', () => {
      scene.updatePlayerButtons();

      expect(scene.scrollContainer.removeAll).toHaveBeenCalledWith(true);
      expect(mockAdd.rectangle).toHaveBeenCalledWith(0, 0, 500, 65, 0x333333);
      expect(mockAdd.text).toHaveBeenCalledWith(
        -230,
        -8,
        'Alice',
        expect.any(Object),
      );
      expect(mockAdd.text).toHaveBeenCalledWith(
        130,
        0,
        'Rename',
        expect.any(Object),
      );
      expect(mockAdd.text).toHaveBeenCalledWith(
        210,
        0,
        'Delete',
        expect.any(Object),
      );
    });

    it('should handle scrolling offset', () => {
      scene.scrollOffset = 1;
      scene.updatePlayerButtons();

      expect(mockAdd.rectangle).toHaveBeenCalledWith(0, 0, 500, 65, 0x333333);
      expect(mockAdd.text).toHaveBeenCalledWith(
        -230,
        -8,
        'Bob',
        expect.any(Object),
      );
    });
  });

  describe('handleRename', () => {
    beforeEach(() => {
      scene.create();
    });

    it('should show rename dialog', () => {
      scene.handleRename('Alice');

      expect(dialogManagerMock.showRenameDialog).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'Alice',
      );
    });

    it('should handle successful rename', () => {
      mockRenamePlayer.mockReturnValue(true);
      scene.handleRename('Alice');

      const renameCallback =
        dialogManagerMock.showRenameDialog.mock.calls[0][0];
      const result = renameCallback('NewAlice');

      expect(mockRenamePlayer).toHaveBeenCalledWith('Alice', 'NewAlice');
      expect(mockGetPlayerList).toHaveBeenCalledTimes(2); // Initial load + reload
      expect(result).toBe(true);
    });

    it('should handle failed rename', () => {
      mockRenamePlayer.mockReturnValue(false);
      scene.handleRename('Alice');

      const renameCallback =
        dialogManagerMock.showRenameDialog.mock.calls[0][0];
      const result = renameCallback('Invalid');

      expect(mockRenamePlayer).toHaveBeenCalledWith('Alice', 'Invalid');
      expect(dialogManagerMock.showError).toHaveBeenCalledWith(
        'Invalid name: empty, too long, or duplicate',
      );
      expect(result).toBe(false);
    });
  });

  describe('handleDelete', () => {
    beforeEach(() => {
      scene.create();
    });

    it('should show delete confirmation dialog', () => {
      scene.handleDelete('Alice');

      expect(
        dialogManagerMock.showDeleteConfirmationDialog,
      ).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'Alice',
      );
    });

    it('should handle delete confirmation', () => {
      scene.handleDelete('Alice');

      const deleteCallback =
        dialogManagerMock.showDeleteConfirmationDialog.mock.calls[0][0];
      deleteCallback();

      expect(mockDeletePlayer).toHaveBeenCalledWith('Alice');
      expect(mockGetPlayerList).toHaveBeenCalledTimes(2); // Initial load + reload
      expect(dialogManagerMock.closeDialog).toHaveBeenCalled();
    });
  });

  describe('scrolling methods', () => {
    beforeEach(() => {
      scene.sortedPlayers = Array(10).fill({
        name: 'Player',
        currentMastery: 0,
        highestMastery: 0,
      });
      scene.updatePlayerButtons = vi.fn();
    });

    describe('scrollUp', () => {
      it('should decrease scroll offset when possible', () => {
        scene.scrollOffset = 2;
        scene.scrollUp();

        expect(scene.scrollOffset).toBe(1);
        expect(scene.updatePlayerButtons).toHaveBeenCalled();
      });

      it('should not scroll up when at top', () => {
        scene.scrollOffset = 0;
        scene.scrollUp();

        expect(scene.scrollOffset).toBe(0);
        expect(scene.updatePlayerButtons).not.toHaveBeenCalled();
      });
    });

    describe('scrollDown', () => {
      it('should increase scroll offset when possible', () => {
        scene.scrollOffset = 2;
        scene.scrollDown();

        expect(scene.scrollOffset).toBe(3);
        expect(scene.updatePlayerButtons).toHaveBeenCalled();
      });

      it('should not scroll down when at bottom', () => {
        scene.scrollOffset = 4; // 10 - 6 = 4
        scene.scrollDown();

        expect(scene.scrollOffset).toBe(4);
        expect(scene.updatePlayerButtons).not.toHaveBeenCalled();
      });
    });

    describe('pageUp', () => {
      it('should decrease scroll offset by maxVisible', () => {
        scene.scrollOffset = 8;
        scene.pageUp();

        expect(scene.scrollOffset).toBe(2);
        expect(scene.updatePlayerButtons).toHaveBeenCalled();
      });

      it('should not go below 0', () => {
        scene.scrollOffset = 3;
        scene.pageUp();

        expect(scene.scrollOffset).toBe(0);
      });
    });

    describe('pageDown', () => {
      it('should increase scroll offset by maxVisible, capped at maximum', () => {
        scene.scrollOffset = 0;
        scene.pageDown();

        expect(scene.scrollOffset).toBe(4);
        expect(scene.updatePlayerButtons).toHaveBeenCalled();
      });

      it('should not go beyond maximum', () => {
        scene.scrollOffset = 4;
        scene.pageDown();

        expect(scene.scrollOffset).toBe(4);
      });
    });
  });

  describe('getters and setters', () => {
    beforeEach(() => {
      scene.sortedPlayers = Array(8).fill({
        name: 'Player',
        currentMastery: 0,
        highestMastery: 0,
      });
    });

    it('getPlayerCount should return visible player count', () => {
      expect(scene.getPlayerCount()).toBe(6);
      scene.scrollOffset = 3;
      expect(scene.getPlayerCount()).toBe(5);
    });

    it('getMaxVisible should return maxVisible', () => {
      expect(scene.getMaxVisible()).toBe(6);
    });

    it('getScrollOffset should return scrollOffset', () => {
      scene.scrollOffset = 5;
      expect(scene.getScrollOffset()).toBe(5);
    });

    it('setScrollOffset should update scrollOffset and buttons', () => {
      scene.updatePlayerButtons = vi.fn();
      scene.setScrollOffset(3);

      expect(scene.scrollOffset).toBe(3);
      expect(scene.updatePlayerButtons).toHaveBeenCalled();
    });

    it('updateButtons should call updatePlayerButtons', () => {
      scene.updatePlayerButtons = vi.fn();
      scene.updateButtons();

      expect(scene.updatePlayerButtons).toHaveBeenCalled();
    });
  });
});
