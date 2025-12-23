import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock all dependencies
(globalThis as any).uiManagerMock = {
  createUI: vi.fn(),
  getFocusableElements: vi.fn().mockReturnValue([]),
  scrollDown: vi.fn(),
  scrollUp: vi.fn()
};

(globalThis as any).navigationManagerMock = {
  setFocusableElements: vi.fn(),
  setCurrentFocusIndex: vi.fn(),
  updateHighlight: vi.fn()
};

(globalThis as any).dialogManagerMock = {
  showAddPlayerDialog: vi.fn(),
  showError: vi.fn(),
  showAboutDialog: vi.fn(),
  closeDialog: vi.fn()
};

vi.mock('../../managers/MenuUIManager', () => ({
  MenuUIManager: vi.fn().mockImplementation(function(this: any) {
    this.createUI = (globalThis as any).uiManagerMock.createUI;
    this.getFocusableElements = (globalThis as any).uiManagerMock.getFocusableElements;
    this.scrollDown = (globalThis as any).uiManagerMock.scrollDown;
    this.scrollUp = (globalThis as any).uiManagerMock.scrollUp;
    return this;
  })
}));

vi.mock('../../managers/NavigationManager', () => ({
  NavigationManager: vi.fn().mockImplementation(function(this: any) {
    this.setFocusableElements = (globalThis as any).navigationManagerMock.setFocusableElements;
    this.setCurrentFocusIndex = (globalThis as any).navigationManagerMock.setCurrentFocusIndex;
    this.updateHighlight = (globalThis as any).navigationManagerMock.updateHighlight;
    return this;
  })
}));

vi.mock('../../managers/DialogManager', () => ({
  DialogManager: vi.fn().mockImplementation(function(this: any) {
    this.showAddPlayerDialog = (globalThis as any).dialogManagerMock.showAddPlayerDialog;
    this.showError = (globalThis as any).dialogManagerMock.showError;
    this.showAboutDialog = (globalThis as any).dialogManagerMock.showAboutDialog;
    this.closeDialog = (globalThis as any).dialogManagerMock.closeDialog;
    return this;
  })
}));

import MenuScene from '../MenuScene';
import { MenuUIManager } from '../../managers/MenuUIManager';
import { NavigationManager } from '../../managers/NavigationManager';
import { DialogManager } from '../../managers/DialogManager';
import { getPlayerList, addPlayer, setActivePlayer } from '../../utils/player';
import { getRandomStarfieldPath } from '../../utils/starfieldSelector';
import { GameMode } from '../../constants';

vi.mock('../../utils/player', () => ({
  getPlayerList: vi.fn(),
  addPlayer: vi.fn(),
  setActivePlayer: vi.fn()
}));

vi.mock('../../utils/starfieldSelector', () => ({
  getRandomStarfieldPath: vi.fn()
}));

vi.mock('../../constants', () => ({
  GameMode: {
    CLASSIC: 'classic',
    WAVE: 'wave'
  }
}));

// Mock Phaser components
const mockLoad = {
  image: vi.fn()
};

const mockAdd = {
  blitter: vi.fn(() => ({
    create: vi.fn(),
    y: 0
  }))
};

const mockScene = {
  start: vi.fn(),
  restart: vi.fn()
};

const mockInput = {
  on: vi.fn()
};

const mockTextures = {
  get: vi.fn(() => ({
    getSourceImage: vi.fn(() => ({ height: 1024 }))
  }))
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
    }
  }
}));

describe('MenuScene', () => {
  let scene: MenuScene;
  const uiManagerMock = (globalThis as any).uiManagerMock;
  const navigationManagerMock = (globalThis as any).navigationManagerMock;
  const dialogManagerMock = (globalThis as any).dialogManagerMock;
  const mockGetPlayerList = vi.mocked(getPlayerList);
  const mockAddPlayer = vi.mocked(addPlayer);
  const mockSetActivePlayer = vi.mocked(setActivePlayer);
  const mockGetRandomStarfieldPath = vi.mocked(getRandomStarfieldPath);

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetPlayerList.mockReturnValue([]);
    mockGetRandomStarfieldPath.mockReturnValue('starfields/Starfield1.png');
    scene = new MenuScene();
    // Assign mocks to scene for testing
    scene.uiManager = uiManagerMock as any;
    scene.navigationManager = navigationManagerMock as any;
  });

  describe('constructor', () => {
    it('should initialize with correct scene key', () => {
      expect(scene.scene.key).toBe('MenuScene');
    });
  });

  describe('preload', () => {
    it('should load starfield image with random path', () => {
      scene.preload();

      expect(mockGetRandomStarfieldPath).toHaveBeenCalled();
      expect(mockLoad.image).toHaveBeenCalledWith('starfield', '/starfields/Starfield1.png');
    });
  });

  describe('create', () => {
    it('should add default player if no players exist', () => {
      mockGetPlayerList.mockReturnValue([]);

      scene.create();

      expect(mockAddPlayer).toHaveBeenCalledWith('Player 1');
    });

    it('should not add default player if players exist', () => {
      mockGetPlayerList.mockReturnValue(['Existing Player']);

      scene.create();

      expect(mockAddPlayer).not.toHaveBeenCalled();
    });

    it('should initialize starfield correctly', () => {
      scene.create();

      expect(mockAdd.blitter).toHaveBeenCalledWith(0, 0, 'starfield');
      expect(scene.stars.create).toHaveBeenCalledWith(0, 0);
      expect(scene.stars.create).toHaveBeenCalledWith(0, -1024);
      expect(scene.starfieldHeight).toBe(1024);
    });

    it('should create MenuUIManager with correct callbacks', () => {
      scene.create();

      expect(MenuUIManager).toHaveBeenCalledWith(scene, {
        onSetActivePlayer: expect.any(Function),
        onStartGame: expect.any(Function),
        onAddPlayer: expect.any(Function),
        onShowAbout: expect.any(Function),
        onShowManage: expect.any(Function)
      });
    });

    it('should call onSetActivePlayer callback correctly', () => {
      scene.create();

      const uiManagerConfig = (MenuUIManager as any).mock.calls[0][1];
      uiManagerConfig.onSetActivePlayer('Test Player');

      expect(mockSetActivePlayer).toHaveBeenCalledWith('Test Player');
      expect(mockScene.restart).toHaveBeenCalled();
    });

    it('should call onStartGame callback correctly', () => {
      scene.create();

      const uiManagerConfig = (MenuUIManager as any).mock.calls[0][1];
      uiManagerConfig.onStartGame(GameMode.CLASSIC);

      expect(mockScene.start).toHaveBeenCalledWith('PlayScene', { gameMode: GameMode.CLASSIC });
    });

    it('should call onAddPlayer callback and show dialog', () => {
      scene.create();

      const uiManagerConfig = (MenuUIManager as any).mock.calls[0][1];
      uiManagerConfig.onAddPlayer();

      expect(dialogManagerMock.showAddPlayerDialog).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function)
      );
    });

    it('should handle add player success', () => {
      mockAddPlayer.mockReturnValue(true);

      scene.create();

      const uiManagerConfig = (MenuUIManager as any).mock.calls[0][1];
      uiManagerConfig.onAddPlayer();

      const addPlayerCallback = dialogManagerMock.showAddPlayerDialog.mock.calls[0][0];
      const result = addPlayerCallback('New Player');

      expect(mockAddPlayer).toHaveBeenCalledWith('New Player');
      expect(mockScene.restart).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should handle add player failure', () => {
      mockAddPlayer.mockReturnValue(false);

      scene.create();

      const uiManagerConfig = (MenuUIManager as any).mock.calls[0][1];
      uiManagerConfig.onAddPlayer();

      const addPlayerCallback = dialogManagerMock.showAddPlayerDialog.mock.calls[0][0];
      const result = addPlayerCallback('Invalid Player');

      expect(mockAddPlayer).toHaveBeenCalledWith('Invalid Player');
      expect(dialogManagerMock.showError).toHaveBeenCalledWith('Invalid name: empty, too long, or duplicate');
      expect(result).toBe(false);
    });

    it('should call onShowAbout callback correctly', () => {
      scene.create();

      const uiManagerConfig = (MenuUIManager as any).mock.calls[0][1];
      uiManagerConfig.onShowAbout();

      expect(dialogManagerMock.showAboutDialog).toHaveBeenCalledWith(expect.any(Function));
    });

    it('should call onShowManage callback correctly', () => {
      scene.create();

      const uiManagerConfig = (MenuUIManager as any).mock.calls[0][1];
      uiManagerConfig.onShowManage();

      expect(mockScene.start).toHaveBeenCalledWith('ManagePlayersScene');
    });

    it('should create NavigationManager and set up focusable elements', () => {
      scene.create();

      expect(NavigationManager).toHaveBeenCalledWith(scene, expect.any(Object));
      expect(uiManagerMock.getFocusableElements).toHaveBeenCalled();
      expect(navigationManagerMock.setFocusableElements).toHaveBeenCalledWith([]);
      expect(navigationManagerMock.setCurrentFocusIndex).toHaveBeenCalledWith(0);
      expect(navigationManagerMock.updateHighlight).toHaveBeenCalled();
    });

    it('should create DialogManager', () => {
      scene.create();

      expect(DialogManager).toHaveBeenCalledWith(scene, navigationManagerMock);
    });

    it('should set up wheel input event', () => {
      scene.create();

      expect(mockInput.on).toHaveBeenCalledWith('wheel', expect.any(Function));
    });

    it('should handle wheel scroll down', () => {
      scene.create();

      const wheelCallback = mockInput.on.mock.calls[0][1];
      wheelCallback(null, null, null, 1); // deltaY > 0

      expect(uiManagerMock.scrollDown).toHaveBeenCalled();
    });

    it('should handle wheel scroll up', () => {
      scene.create();

      const wheelCallback = mockInput.on.mock.calls[0][1];
      wheelCallback(null, null, null, -1); // deltaY < 0

      expect(uiManagerMock.scrollUp).toHaveBeenCalled();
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
      scene.stars.y = 1023; // One pixel before height

      scene.update();

      expect(scene.stars.y).toBe(0);
    });
  });
});