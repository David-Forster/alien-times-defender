import Phaser from 'phaser';
import { getActivePlayer } from '../utils/player';
import { GAME_LENGTH, SCREEN_CENTER_X, GameMode } from '../constants/game';
import { IUIManager } from '../interfaces/IUIManager';
import { IGameMechanics } from '../interfaces/IGameMechanics';
import { IInputHandler } from '../interfaces/IInputHandler';
import {
  SINGLE_WAVE_CONFIG,
  DEFAULT_WAVE_CONFIGS,
} from '../managers/WaveManager';
import { getRandomStarfieldPath } from '../utils/starfieldSelector';
import { testMode } from '../utils/testMode';
import { DIContainer } from '../utils/DIContainer';
import { PuzzleShipManager } from '../managers/PuzzleShipManager';

/**
 * PlayScene is the core gameplay scene where math puzzles are presented and solved.
 * It manages game mechanics, UI updates, input handling, scoring, and wave progression.
 * Key methods: create() initializes managers and game state, update() handles real-time updates like timers and warnings.
 * Transitions to SummaryScene upon game completion or WaveSummaryScene in multi-wave modes.
 */

export default class PlayScene extends Phaser.Scene {
  puzzleManager!: any; // PuzzleManager
  uiManager!: IUIManager;
  gameMechanics!: IGameMechanics;
  inputHandler!: IInputHandler;
  soundManager!: any; // SoundManager
  explosionManager!: any; // ExplosionManager
  highScoreManager!: any; // HighScoreManager
  waveManager!: any; // IWaveManager
  scoringManager!: any; // IScoringManager
  bonusWaveManager!: any; // BonusWaveManager
  puzzleShipManager!: any; // PuzzleShipManager
  stars!: Phaser.GameObjects.Blitter;
  starfieldHeight!: number;
  timerWarningPlayed: boolean;
  warningActive: boolean;
  gameMode!: GameMode;

  constructor() {
    super('PlayScene');
  }

  preload() {
    this.load.spritesheet('explosion', '/assets/explosion.png', {
      frameWidth: 64,
      frameHeight: 64,
      endFrame: 23,
    });
    this.load.spritesheet('enemy', '/assets/bsquadron-enemies.png', {
      frameWidth: 192,
      frameHeight: 160,
    });
    this.load.spritesheet('ship', '/assets/ship.png', {
      frameWidth: 16,
      frameHeight: 24,
    });
    this.load.image('bullet', '/assets/bullet7.png');
    this.load.image('bullet6', '/assets/bullet6.png');
    const path = '/' + getRandomStarfieldPath();
    this.load.image('starfield', path);
    this.load.image('button_panel', '/assets/blue_panel.svg');
    this.load.image('feedback_panel', '/assets/red_panel.svg');

    const diContainer = DIContainer.getInstance();
    this.soundManager = diContainer.getSoundManager(this);
    this.soundManager.preload();

    this.explosionManager = diContainer.getExplosionManager(this);
  }
  create(data?: {
    gameMode?: GameMode;
    currentWaveIndex?: number;
    lives?: number;
    currentScore?: number;
  }) {
    const player = getActivePlayer();
    if (!player) {
      this.scene.start('MenuScene');
      return;
    }

    // Determine wave configuration based on game mode
    // Check URL parameter for test mode
    const urlParams = new URLSearchParams(window.location.search);
    const urlGameMode = urlParams.get('gameMode') as GameMode | null;
    const gameMode = data?.gameMode || urlGameMode || 'classic';
    this.gameMode = gameMode;
    console.log('PlayScene: Starting game in mode:', gameMode, 'data:', data);

    const waveConfigs =
      gameMode === 'waveChallenge' ? DEFAULT_WAVE_CONFIGS : SINGLE_WAVE_CONFIG;

    this.stars = this.add.blitter(0, 0, 'starfield');
    this.starfieldHeight = this.textures
      .get('starfield')
      .getSourceImage().height;
    this.stars.create(0, 0);
    this.stars.create(0, -this.starfieldHeight);

    const diContainer = DIContainer.getInstance();

    this.puzzleManager = diContainer.getPuzzleManager();
    this.puzzleManager.loadData(gameMode, waveConfigs);

    // Create scoring manager first
    const scoringManager = diContainer.getScoringManager(
      data?.currentScore || 0,
    );
    // log current score
    console.log(
      'Current Score at PlayScene start:',
      scoringManager.getTotalScore(),
    );

    this.uiManager = diContainer.getUIManager(
      this,
      gameMode,
      scoringManager.getTotalScore(),
    );
    this.uiManager.createAnimations();
    this.uiManager.createGunship();
    this.uiManager.createProgress();
    this.uiManager.showScoreDisplay(scoringManager.getTotalScore());

    // Create wave manager
    const waveManager = diContainer.getWaveManager(
      waveConfigs,
      scoringManager,
      data?.currentWaveIndex || 0,
      gameMode,
    );
    if (!data?.currentWaveIndex) {
      waveManager.reset(); // Reset wave state for fresh start
    }
    this.uiManager.createReserveShips(
      gameMode === 'classic' ? GAME_LENGTH : waveManager.waveConfig.puzzleCount,
    );
    const highScoreManager = diContainer.getHighScoreManager();
    this.highScoreManager = highScoreManager;
    this.waveManager = waveManager;
    this.scoringManager = scoringManager;

    // Create bonus wave manager
    const bonusWaveManager = diContainer.getBonusWaveManager(scoringManager);
    this.bonusWaveManager = bonusWaveManager;

    // Create puzzle ship manager for bonus waves
    this.puzzleShipManager = new PuzzleShipManager(
      this,
      this.explosionManager,
    );

    // Check for bonus wave and show indication
    if (waveManager.isBonusWave) {
      this.showBonusWaveOverlay();
    }

    const onGameover = (
      deltas,
      presented,
      times,
      correctness,
      scoreBreakdown?,
      wavesCompleted?,
      totalWaves?,
      isMultiWave?,
    ) =>
      this.scene.start('SummaryScene', {
        deltas,
        presented,
        times,
        correctness,
        scoreBreakdown,
        wavesCompleted,
        totalWaves,
        isMultiWave,
      });
    this.gameMechanics = diContainer.getGameMechanics(
      this,
      this.uiManager,
      this.soundManager,
      this.explosionManager,
      onGameover,
      waveManager.waveConfig,
      scoringManager,
      undefined,
      undefined,
      waveManager,
      data?.lives,
    );
    this.uiManager.createLives(this.gameMechanics.lives);
    this.gameMechanics.createMissiles();
    this.gameMechanics.createBombs();
    this.gameMechanics.setupBombGunshipCollision();

    this.inputHandler = diContainer.getInputHandler(
      this,
      this.puzzleManager,
      this.uiManager,
      this.gameMechanics,
      this.soundManager,
      waveManager,
      scoringManager,
      highScoreManager,
    );
    this.inputHandler.reset(); // Reset input handler state for fresh start
    this.gameMechanics.inputHandler = this.inputHandler;

    this.soundManager.create();

    this.timerWarningPlayed = false;
    this.warningActive = false;

    if (testMode.isTestMode()) {
      // Expose game state and functions for testing
      testMode.exposeGameState({
        player,
        puzzleManager: this.puzzleManager,
        uiManager: this.uiManager,
        gameMechanics: this.gameMechanics,
        inputHandler: this.inputHandler,
        soundManager: this.soundManager,
        highScoreManager: this.highScoreManager,
        waveManager: this.waveManager,
        scoringManager: this.scoringManager,
        scene: this,
      });

      testMode.addTestFunctions({
        resetGame: () =>
          this.scene.start('PlayScene', { gameMode: this.gameMode }),
        simulateKey: (key: string, action: string) => {
          if (action === 'down') {
            this.input.keyboard.emit('keydown', { key });
          } else if (action === 'up') {
            this.input.keyboard.emit('keyup', { key });
          }
        },
        fastForwardTimers: (ms: number) => {
          // Advance the scene's time by ms
          this.time.now += ms;
        },
      });
    }

    this.inputHandler.presentPuzzle();
  }

  startWarning() {
    const currentDelay = this.waveManager.waveConfig.timeLimit * 1000;
    this.uiManager.startWarning(this.soundManager, currentDelay);
  }

  puzzleShipTethered() {
    return !!(
      this.uiManager &&
      this.uiManager.timerEvent &&
      this.uiManager.timerEvent.getRemaining() > 0
    );
  }

  updateTetheredUi() {
    const elapsed = (Date.now() - this.inputHandler.startTime) / 1000;
    const color = this.puzzleManager.getTimeTakenColor(elapsed);
    this.uiManager.updateTimerBarColor(color);
  }

  showWaveEntryOverlay(_waveNumber: number) {
    const text = this.add
      .text(SCREEN_CENTER_X, 300, this.waveManager.waveConfig.name, {
        fontSize: '48px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: text,
      alpha: 0,
      duration: 2500,
      ease: 'Power2',
      onComplete: () => text.destroy(),
    });
  }

  showBonusWaveOverlay() {
    const text = this.add
      .text(SCREEN_CENTER_X, 200, 'BONUS WAVE!', {
        fontSize: '64px',
        color: '#ffff00',
        stroke: '#ff0000',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: text,
      alpha: 0,
      duration: 3000,
      ease: 'Power2',
      onComplete: () => text.destroy(),
    });
  }

  update() {
    // updateTimerBarColor - puzzleShipTethered
    if (this.puzzleShipTethered) {
      this.updateTetheredUi();
    }

    if (this.uiManager.lightningBolt) {
      this.uiManager.drawLightningBolt();
    }

    const currentDelay = this.waveManager.waveConfig.timeLimit * 1000;
    const timeRunningOutThreshold =
      this.uiManager &&
      this.uiManager.timerEvent &&
      this.uiManager.timerEvent.getRemaining() < currentDelay * 0.3 &&
      !this.warningActive;
    if (timeRunningOutThreshold) {
      this.warningActive = true;
      this.startWarning();
    }

    this.stars.y += 1;
    this.stars.y %= this.starfieldHeight;

    this.gameMechanics.update();
    this.inputHandler.update();

    // Update bonus wave ships if active
    if (this.puzzleShipManager) {
      this.puzzleShipManager.updateShips(1/60); // Assuming 60 FPS
    }
  }
}
