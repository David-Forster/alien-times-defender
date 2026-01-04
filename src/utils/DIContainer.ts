import Phaser from 'phaser';
import { GameMode } from '../constants/game';
import { WaveConfiguration } from '../interfaces/IWaveTypes';

// Managers
import { PuzzleManager } from '../managers/PuzzleManager';
import { UIManager } from '../managers/UIManager';
import { GameMechanics } from '../managers/GameMechanics';
import { InputHandler } from '../managers/InputHandler';
import { SoundManager } from '../managers/SoundManager';
import { ExplosionManager } from '../managers/ExplosionManager';
import { WaveManager } from '../managers/WaveManager';
import { ScoringManager } from '../managers/ScoringManager';
import { HighScoreManager } from '../managers/HighScoreManager';
import { MenuUIManager } from '../managers/MenuUIManager';
import { NavigationManager } from '../managers/NavigationManager';
import { DialogManager } from '../managers/DialogManager';
import { PhysicsManager } from '../managers/PhysicsManager';
import { WaveRuleManager } from '../managers/WaveRuleManager';
import { BonusWaveManager } from '../managers/BonusWaveManager';

// Services
import { StorageService } from '../services/StorageService';

/** DIContainer provides dependency injection for game managers and services. It manages singleton instances with lazy loading, ensuring proper initialization and avoiding circular dependencies. */

export class DIContainer {
  private static instance: DIContainer;
  private instances: Map<string, any> = new Map();

  private constructor() {}

  static getInstance(): DIContainer {
    if (!DIContainer.instance) {
      DIContainer.instance = new DIContainer();
    }
    return DIContainer.instance;
  }

  // Reset container for testing or scene changes
  reset(): void {
    this.instances.clear();
  }

  // Manager getters with lazy instantiation
  getPuzzleManager(): PuzzleManager {
    if (!this.instances.has('puzzleManager')) {
      this.instances.set('puzzleManager', new PuzzleManager());
    }
    return this.instances.get('puzzleManager');
  }

  getSoundManager(scene: Phaser.Scene): SoundManager {
    const key = `soundManager_${scene.scene.key}`;
    if (!this.instances.has(key)) {
      const soundManager = new SoundManager(scene);
      this.instances.set(key, soundManager);
    }
    return this.instances.get(key);
  }

  getExplosionManager(scene: Phaser.Scene): ExplosionManager {
    const key = `explosionManager_${scene.scene.key}`;
    if (!this.instances.has(key)) {
      const explosionManager = new ExplosionManager(scene);
      this.instances.set(key, explosionManager);
    }
    return this.instances.get(key);
  }

  getHighScoreManager(): HighScoreManager {
    if (!this.instances.has('highScoreManager')) {
      this.instances.set('highScoreManager', new HighScoreManager());
    }
    return this.instances.get('highScoreManager');
  }

  getScoringManager(initialScore: number = 0): ScoringManager {
    const key = `scoringManager_${initialScore}`;
    if (!this.instances.has(key)) {
      const scoringManager = new ScoringManager(initialScore);
      this.instances.set(key, scoringManager);
    }
    return this.instances.get(key);
  }

  getWaveManager(
    waveConfigs: WaveConfiguration[],
    scoringManager: ScoringManager,
    currentWaveIndex: number = 0,
    gameMode: GameMode,
  ): WaveManager {
    const key = `waveManager_${gameMode}_${currentWaveIndex}`;
    if (!this.instances.has(key)) {
      const waveManager = new WaveManager(
        waveConfigs,
        scoringManager,
        currentWaveIndex,
        gameMode,
      );
      this.instances.set(key, waveManager);
    }
    return this.instances.get(key);
  }

  getPhysicsManager(
    scene: Phaser.Scene,
    uiManager: any,
    soundManager: SoundManager,
    explosionManager: ExplosionManager,
  ): PhysicsManager {
    const key = `physicsManager_${scene.scene.key}`;
    if (!this.instances.has(key)) {
      const physicsManager = new PhysicsManager(
        scene,
        uiManager,
        soundManager,
        explosionManager,
      );
      this.instances.set(key, physicsManager);
    }
    return this.instances.get(key);
  }

  getWaveRuleManager(
    scene: Phaser.Scene,
    uiManager: any,
    waveConfig?: WaveConfiguration,
  ): WaveRuleManager {
    const key = `waveRuleManager_${scene.scene.key}`;
    if (!this.instances.has(key)) {
      const waveRuleManager = new WaveRuleManager(scene, uiManager, waveConfig);
      this.instances.set(key, waveRuleManager);
    }
    return this.instances.get(key);
  }

  getUIManager(
    scene: Phaser.Scene,
    gameMode: GameMode,
    initialScore: number = 0,
  ): UIManager {
    const key = `uiManager_${scene.scene.key}_${gameMode}`;
    if (!this.instances.has(key)) {
      const uiManager = new UIManager(scene, gameMode, initialScore);
      this.instances.set(key, uiManager);
    }
    return this.instances.get(key);
  }

  getGameMechanics(
    scene: Phaser.Scene,
    uiManager: any, // IUIManager
    soundManager: SoundManager,
    explosionManager: ExplosionManager,
    onGameOver?: (
      deltas: number[],
      presented: any[],
      times: number[],
      correctness: boolean[],
      scoreBreakdown?: any,
      wavesCompleted?: number,
      totalWaves?: number,
      isMultiWave?: boolean,
    ) => void,
    waveConfig?: WaveConfiguration,
    scoringManager?: ScoringManager,
    onWaveComplete?: (waveNumber: number, score: number) => void,
    onGameComplete?: (finalScore: number, wavesCompleted: number) => void,
    waveManager?: WaveManager,
    initialLives?: number,
  ): GameMechanics {
    const key = `gameMechanics_${scene.scene.key}`;
    if (!this.instances.has(key)) {
      const physicsManager = this.getPhysicsManager(
        scene,
        uiManager,
        soundManager,
        explosionManager,
      );
      const waveRuleManager = this.getWaveRuleManager(
        scene,
        uiManager,
        waveConfig,
      );
      const gameMechanics = new GameMechanics(
        scene,
        uiManager,
        soundManager,
        explosionManager,
        physicsManager,
        waveRuleManager,
        undefined, // inputHandler - will be set later to avoid circular dependency
        onGameOver,
        waveConfig,
        scoringManager,
        onWaveComplete,
        onGameComplete,
        waveManager,
        initialLives,
      );
      this.instances.set(key, gameMechanics);
    }
    return this.instances.get(key);
  }

  getInputHandler(
    scene: Phaser.Scene,
    puzzleManager: PuzzleManager,
    uiManager: any, // IUIManager
    gameMechanics: any, // IGameMechanics
    soundManager: SoundManager,
    waveManager: WaveManager,
    scoringManager: ScoringManager,
    highScoreManager: HighScoreManager,
  ): InputHandler {
    const key = `inputHandler_${scene.scene.key}`;
    if (!this.instances.has(key)) {
      const inputHandler = new InputHandler(
        scene,
        puzzleManager,
        uiManager,
        gameMechanics,
        soundManager,
        waveManager,
        scoringManager,
        highScoreManager,
      );
      this.instances.set(key, inputHandler);
    }
    return this.instances.get(key);
  }

  getMenuUIManager(
    scene: Phaser.Scene,
    callbacks: {
      onSetActivePlayer: (name: string) => void;
      onStartGame: (mode: GameMode) => void;
      onAddPlayer: () => boolean;
      onShowAbout: () => void;
      onShowManage: () => void;
    },
  ): MenuUIManager {
    const key = `menuUIManager_${scene.scene.key}`;
    if (!this.instances.has(key)) {
      const menuUIManager = new MenuUIManager(scene, callbacks);
      this.instances.set(key, menuUIManager);
    }
    return this.instances.get(key);
  }

  getNavigationManager(scene: Phaser.Scene, uiManager: any): NavigationManager {
    const key = `navigationManager_${scene.scene.key}`;
    if (!this.instances.has(key)) {
      const navigationManager = new NavigationManager(scene, uiManager);
      this.instances.set(key, navigationManager);
    }
    return this.instances.get(key);
  }

  getDialogManager(
    scene: Phaser.Scene,
    navigationManager: NavigationManager,
  ): DialogManager {
    const key = `dialogManager_${scene.scene.key}`;
    if (!this.instances.has(key)) {
      const dialogManager = new DialogManager(scene, navigationManager);
      this.instances.set(key, dialogManager);
    }
    return this.instances.get(key);
  }

  // Service getters
  getBonusWaveManager(scoringManager: ScoringManager): BonusWaveManager {
    const key = `bonusWaveManager_${scoringManager.getTotalScore()}`;
    if (!this.instances.has(key)) {
      const bonusWaveManager = new BonusWaveManager(scoringManager);
      this.instances.set(key, bonusWaveManager);
    }
    return this.instances.get(key);
  }

  // Service getters
  getStorageService(): typeof StorageService {
    return StorageService;
  }
}
