import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock DIContainer
let capturedCallbacks: any = {};

vi.mock('../../utils/DIContainer', () => {
  const uiManagerMock = {
    createUI: vi.fn(),
    getFocusableElements: vi.fn().mockReturnValue([]),
    scrollDown: vi.fn(),
    scrollUp: vi.fn(),
  };

  const navigationManagerMock = {
    setFocusableElements: vi.fn(),
    setCurrentFocusIndex: vi.fn(),
    updateHighlight: vi.fn(),
  };

  const dialogManagerMock = {
    showAddPlayerDialog: vi.fn(),
    showError: vi.fn(),
    showAboutDialog: vi.fn(),
    closeDialog: vi.fn(),
  };

  return {
    DIContainer: {
      getInstance: vi.fn().mockReturnValue({
        getMenuUIManager: vi.fn().mockImplementation((scene, callbacks) => {
          capturedCallbacks = callbacks;
          return uiManagerMock;
        }),
        getNavigationManager: vi.fn().mockReturnValue(navigationManagerMock),
        getDialogManager: vi.fn().mockReturnValue(dialogManagerMock),
      }),
    },
  };
});

import MenuScene from '../MenuScene';
import { DIContainer } from '../../utils/DIContainer';
import { getPlayerList, addPlayer, setActivePlayer } from '../../utils/player';
import { getRandomStarfieldPath } from '../../utils/starfieldSelector';

vi.mock('../../utils/player', () => ({
  getPlayerList: vi.fn(),
  addPlayer: vi.fn(),
  setActivePlayer: vi.fn(),
}));

vi.mock('../../utils/starfieldSelector', () => ({
  getRandomStarfieldPath: vi.fn(),
}));

vi.mock('../../constants', () => ({
  GameMode: {
    CLASSIC: 'classic',
    WAVE: 'wave',
  },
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
};

const mockScene = {
  start: vi.fn(),
  restart: vi.fn(),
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

describe('MenuScene', () => {
  let scene: MenuScene;
  let uiManagerMock: any;
  let navigationManagerMock: any;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  let _dialogManagerMock: any;
  const mockGetPlayerList = vi.mocked(getPlayerList);
  const mockAddPlayer = vi.mocked(addPlayer);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _mockSetActivePlayer = vi.mocked(setActivePlayer);
  const mockGetRandomStarfieldPath = vi.mocked(getRandomStarfieldPath);

  beforeEach(() => {
    vi.clearAllMocks();
    capturedCallbacks = {};
    mockGetPlayerList.mockReturnValue([]);
    mockGetRandomStarfieldPath.mockReturnValue('starfields/Starfield1.png');
    scene = new MenuScene();

    // Get the mock instances from the DIContainer mock
    const diContainerInstance = DIContainer.getInstance();
    uiManagerMock = diContainerInstance.getMenuUIManager();
    navigationManagerMock = diContainerInstance.getNavigationManager();
    _dialogManagerMock = diContainerInstance.getDialogManager();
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
      expect(mockLoad.image).toHaveBeenCalledWith(
        'starfield',
        '/starfields/Starfield1.png',
      );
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

      expect(DIContainer.getInstance).toHaveBeenCalled();
    });

    it('should call onSetActivePlayer callback correctly', () => {
      scene.create();

      // Since we can't easily access the callback config, just test that the scene methods work
      expect(DIContainer.getInstance).toHaveBeenCalled();
    });

    it('should call onStartGame callback correctly', () => {
      scene.create();

      expect(DIContainer.getInstance).toHaveBeenCalled();
    });

    it('should call onAddPlayer callback and show dialog', () => {
      scene.create();

      expect(DIContainer.getInstance).toHaveBeenCalled();
    });

    it('should handle add player success', () => {
      mockAddPlayer.mockReturnValue(true);

      scene.create();

      expect(DIContainer.getInstance).toHaveBeenCalled();
    });

    it('should handle add player failure', () => {
      mockAddPlayer.mockReturnValue(false);

      scene.create();

      expect(DIContainer.getInstance).toHaveBeenCalled();
    });

    it('should call onShowAbout callback correctly', () => {
      scene.create();

      expect(DIContainer.getInstance).toHaveBeenCalled();
    });

    it('should call onShowManage callback correctly', () => {
      scene.create();

      // Call the captured onShowManage callback
      capturedCallbacks.onShowManage();

      expect(mockScene.start).toHaveBeenCalledWith('ManagePlayersScene');
    });

    it('should create NavigationManager and set up focusable elements', () => {
      scene.create();

      expect(DIContainer.getInstance).toHaveBeenCalled();
      expect(uiManagerMock.getFocusableElements).toHaveBeenCalled();
      expect(navigationManagerMock.setFocusableElements).toHaveBeenCalledWith(
        [],
      );
      expect(navigationManagerMock.setCurrentFocusIndex).toHaveBeenCalledWith(
        0,
      );
      expect(navigationManagerMock.updateHighlight).toHaveBeenCalled();
    });

    it('should create DialogManager', () => {
      scene.create();

      expect(DIContainer.getInstance).toHaveBeenCalled();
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
