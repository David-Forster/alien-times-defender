import { describe, it, expect, beforeEach, vi } from 'vitest';
import SummaryScene from '../SummaryScene';
import { calculateMastery } from '../../utils/mastery';
import { getActivePlayer } from '../../utils/player';
import { StorageService } from '../../services/StorageService';
import { SummarySceneService } from '../../services/SummarySceneService';

// Mock utils
vi.mock('../../utils/mastery', () => ({
  calculateMastery: vi.fn()
}));

vi.mock('../../utils/player', () => ({
  getActivePlayer: vi.fn()
}));

vi.mock('../../services/StorageService', () => ({
  StorageService: {
    getCompetencyTable: vi.fn(),
    getAnswerHistory: vi.fn(),
    getHighestMastery: vi.fn(),
    saveHighestMastery: vi.fn()
  }
}));

vi.mock('../../services/SummarySceneService', () => ({
  SummarySceneService: class {
    processSummaryData = vi.fn();
    setupSummaryUI = vi.fn();
  }
}));

vi.mock('../../utils/KeyboardNavigation', () => ({
  KeyboardNavigation: class MockKeyboardNavigation {
    setupNavigation = vi.fn();
  }
}));


// Mock Phaser
const graphicsMock = {
  lineStyle: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  strokePath: vi.fn(),
  fillStyle: vi.fn(),
  fillCircle: vi.fn()
};

const blitterMock = {
  create: vi.fn()
};

const texturesMock = {
  get: vi.fn(() => ({
    getSourceImage: vi.fn(() => ({ height: 1024 }))
  }))
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {
      add = {
        text: vi.fn(() => {
          const textObj = {
            width: 100,
            height: 20,
            depth: 0,
            setOrigin: vi.fn(() => textObj),
            setInteractive: vi.fn(() => textObj),
            on: vi.fn(() => textObj),
            setStyle: vi.fn(() => textObj)
          };
          return textObj;
        }),
        rectangle: vi.fn(() => {
          const rectObj = {
            width: 100,
            height: 20,
            depth: 0,
            setOrigin: vi.fn(() => rectObj),
            setDepth: vi.fn(() => rectObj)
          };
          return rectObj;
        }),
        graphics: vi.fn(() => graphicsMock),
        blitter: vi.fn(() => blitterMock)
      };
      scene = {
        start: vi.fn()
      };
      input = {
        keyboard: {
          on: vi.fn()
        }
      };
      textures = texturesMock;
    }
  }
}));


describe('SummaryScene', () => {
  let scene: SummaryScene;
  const mockCalculateMastery = vi.mocked(calculateMastery);
  const mockGetActivePlayer = vi.mocked(getActivePlayer);
  const mockStorageService = vi.mocked(StorageService);
  let mockService: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActivePlayer.mockReturnValue('Test Player');
    (StorageService.getCompetencyTable as any).mockReturnValue([
      { puzzle: '1 x 2', userRating: 50, rating: 50 },
      { puzzle: '1 x 3', userRating: 60, rating: 60 },
      { puzzle: '2 x 2', userRating: 70, rating: 70 }
    ]);
    (StorageService.getAnswerHistory as any).mockReturnValue([]);
    (StorageService.getHighestMastery as any).mockReturnValue(0);
    mockCalculateMastery.mockReturnValue({ masteryScore: 50, avgResponseTime: 0, recentAccuracy: 0, puzzlesAtMastery: 0, totalPuzzles: 0 });
    scene = new SummaryScene();
  });

  const testData = {
    deltas: [5, -3],
    presented: [
      { puzzle: '1 x 2', rating: 50, userRating: 50 },
      { puzzle: '1 x 3', rating: 60, userRating: 60 }
    ],
    times: [2.5, 3.0],
    correctness: [true, false]
  };

  it('should set up starfield', () => {
    scene.create(testData);
    expect(scene.add.blitter).toHaveBeenCalledWith(0, 0, 'starfield');
    expect(blitterMock.create).toHaveBeenCalledTimes(2);
  });
});