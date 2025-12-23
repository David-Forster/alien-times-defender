import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { MenuUIManager } from '../MenuUIManager';
import { getActivePlayer, getPlayerList } from '../../utils/player';
import { calculateMastery } from '../../utils/mastery';

// Mock Phaser
const mockScene = {
  add: {
    text: vi.fn().mockImplementation((x, y, text) => ({
      text,
      setOrigin: vi.fn().mockReturnThis(),
      setInteractive: vi.fn().mockReturnThis(),
      on: vi.fn().mockReturnThis(),
      setStyle: vi.fn().mockReturnThis(),
    })),
    rectangle: vi.fn().mockReturnValue({
      setInteractive: vi.fn().mockReturnThis(),
      on: vi.fn().mockReturnThis(),
      setFillStyle: vi.fn().mockReturnThis(),
    }),
    container: vi.fn().mockReturnValue({
      setDepth: vi.fn().mockReturnThis(),
      add: vi.fn().mockReturnThis(),
      removeAll: vi.fn().mockReturnThis(),
    }),
  },
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
  },
}));

// Mock player utilities
vi.mock('../../utils/player', () => ({
  getActivePlayer: vi.fn(),
  getPlayerList: vi.fn(),
  addPlayer: vi.fn(),
  setActivePlayer: vi.fn(),
}));

// Mock mastery calculation
vi.mock('../../utils/mastery', () => ({
  calculateMastery: vi.fn(),
}));

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('MenuUIManager', () => {
  let uiManager: MenuUIManager;
  let mockCallbacks: any;

  beforeEach(() => {
    vi.clearAllMocks();

    // Setup default mocks
    vi.mocked(getActivePlayer).mockReturnValue('TestPlayer');
    vi.mocked(getPlayerList).mockReturnValue(['TestPlayer']);
    vi.mocked(calculateMastery).mockReturnValue({
      masteryScore: 50,
      avgResponseTime: 5.0,
      recentAccuracy: 0.8,
      puzzlesAtMastery: 10,
      totalPuzzles: 20,
    });

    // Mock localStorage data
    localStorageMock.getItem.mockImplementation((key: string) => {
      if (key === 'player_TestPlayer_competencyTable') {
        return JSON.stringify([
          { puzzle: '2 x 2', rating: 50, userRating: 50 },
        ]);
      }
      if (key === 'player_TestPlayer_answerHistory') {
        return JSON.stringify([]);
      }
      if (key === 'player_TestPlayer_gameMode') {
        return 'multi'; // Default saved mode for tests
      }
      return null;
    });

    mockCallbacks = {
      onSetActivePlayer: vi.fn(),
      onStartGame: vi.fn(),
      onAddPlayer: vi.fn(),
      onShowAbout: vi.fn(),
      onShowManage: vi.fn(),
    };

    uiManager = new MenuUIManager(mockScene as any, mockCallbacks);
  });

  afterEach(() => {
    localStorageMock.clear();
  });

  describe('mode persistence', () => {
    it('should load saved game mode from localStorage on initialization', () => {
      // Setup localStorage to return 'waveChallenge' mode
      localStorageMock.getItem.mockImplementation((key: string) => {
        if (key === 'player_TestPlayer_gameMode') {
          return 'waveChallenge';
        }
        if (key === 'player_TestPlayer_competencyTable') {
          return JSON.stringify([
            { puzzle: '2 x 2', rating: 50, userRating: 50 },
          ]);
        }
        if (key === 'player_TestPlayer_answerHistory') {
          return JSON.stringify([]);
        }
        return null;
      });

      uiManager.createUI();

      // The selectedMode should be loaded from localStorage
      expect(uiManager['selectedMode']).toBe('waveChallenge');
    });

    it('should default to classic mode when no saved mode exists', () => {
      // Setup localStorage to return null for gameMode
      localStorageMock.getItem.mockImplementation((key: string) => {
        if (key === 'player_TestPlayer_competencyTable') {
          return JSON.stringify([
            { puzzle: '2 x 2', rating: 50, userRating: 50 },
          ]);
        }
        if (key === 'player_TestPlayer_answerHistory') {
          return JSON.stringify([]);
        }
        return null;
      });

      uiManager.createUI();

      // Should default to 'classic' when no saved mode
      expect(uiManager['selectedMode']).toBe('classic');
    });

    it('should save selected mode to localStorage when mode is changed', () => {
      uiManager.createUI();

      // Change mode to 'waveChallenge'
      uiManager['selectMode']('waveChallenge');

      // Verify localStorage.setItem was called with correct key and value
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'player_TestPlayer_gameMode',
        'waveChallenge',
      );
    });

    it('should save different modes correctly', () => {
      uiManager.createUI();

      // Change to waveChallenge mode
      uiManager['selectMode']('waveChallenge');
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'player_TestPlayer_gameMode',
        'waveChallenge',
      );

      // Change to classic mode
      uiManager['selectMode']('classic');
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'player_TestPlayer_gameMode',
        'classic',
      );
    });

    it('should not save mode when no active player', () => {
      vi.mocked(getActivePlayer).mockReturnValue(null);

      uiManager.createUI();

      // Change mode - should not save since no active player
      uiManager['selectMode']('waveChallenge');

      // localStorage.setItem should not have been called for gameMode
      expect(localStorageMock.setItem).not.toHaveBeenCalledWith(
        'player_TestPlayer_gameMode',
        'waveChallenge',
      );
    });

    it('should persist mode selection across multiple instances', () => {
      // First instance saves 'waveChallenge' mode
      uiManager.createUI();
      uiManager['selectMode']('waveChallenge');

      // Create second instance - should load the saved 'waveChallenge' mode
      const uiManager2 = new MenuUIManager(mockScene as any, mockCallbacks);
      uiManager2.createUI();

      expect(uiManager2['selectedMode']).toBe('waveChallenge');
    });
  });

  describe('mode selection UI', () => {
    it('should update button styles when mode is selected', () => {
      uiManager.createUI();

      const mockTextObj = {
        text: 'Classic Mode',
        setStyle: vi.fn(),
      };

      // Mock the focusableElements to include mode buttons
      uiManager['focusableElements'] = [
        {
          obj: mockTextObj as any,
          type: 'mode',
          action: () => {},
          originalColor: '#333333',
        },
      ];

      uiManager['selectMode']('classic');

      // Should update the button style
      expect(mockTextObj.setStyle).toHaveBeenCalledWith({
        backgroundColor: '#006600',
      });
    });
  });
});
