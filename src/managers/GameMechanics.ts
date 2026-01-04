/**
 * GameMechanics implements the core game logic and mechanics, coordinating various managers.
 * It handles physics interactions, collision detection, life management, and wave-specific rules.
 * Key methods: fireMissile(), setupCollision(), loseLife(), update(), startWaveBombDropping().
 * Serves as the main orchestrator for gameplay, integrating UIManager, PhysicsManager, and WaveRuleManager.
 */

import Phaser from 'phaser';
import { IUIManager } from '../interfaces/IUIManager';
import { IGameMechanics } from '../interfaces/IGameMechanics';
import { IInputHandler } from '../interfaces/IInputHandler';
import { IPhysicsManager } from '../interfaces/IPhysicsManager';
import { IWaveRuleManager } from '../interfaces/IWaveRuleManager';
import { SoundManager } from './SoundManager';
import { ExplosionManager } from './ExplosionManager';
import { WaveConfiguration } from '../interfaces/IWaveTypes';
import { IScoringManager } from '../interfaces/IScoringManager';
import { GT_X, GT_Y, LIVES_COUNT } from '../constants/game';

export class GameMechanics implements IGameMechanics {
  scene: Phaser.Scene;
  uiManager: IUIManager;
  soundManager: SoundManager;
  explosionManager: ExplosionManager;
  inputHandler: IInputHandler | undefined; // To avoid circular import
  physicsManager: IPhysicsManager;
  waveRuleManager: IWaveRuleManager;
  lives: number;
  hitThisFrame: boolean = false;
  onGameOver?: (
    deltas: number[],
    presented: any[],
    times: number[],
    correctness: boolean[],
    scoreBreakdown?: any,
    wavesCompleted?: number,
    totalWaves?: number,
    isMultiWave?: boolean,
  ) => void;
  waveConfig?: WaveConfiguration;
  scoringManager?: IScoringManager;
  onWaveComplete?: (waveNumber: number, score: number) => void;
  onGameComplete?: (finalScore: number, wavesCompleted: number) => void;
  waveManager?: any;

  // Delegate properties to managers
  get missiles() {
    return this.physicsManager.missiles;
  }
  get bombs() {
    return this.physicsManager.bombs;
  }
  get lastTimeTaken() {
    return this.physicsManager.lastTimeTaken;
  }

  constructor(
    scene: Phaser.Scene,
    uiManager: IUIManager,
    soundManager: SoundManager,
    explosionManager: ExplosionManager,
    physicsManager: IPhysicsManager,
    waveRuleManager: IWaveRuleManager,
    inputHandler?: IInputHandler,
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
    scoringManager?: IScoringManager,
    onWaveComplete?: (waveNumber: number, score: number) => void,
    onGameComplete?: (finalScore: number, wavesCompleted: number) => void,
    waveManager?: any,
    initialLives?: number,
  ) {
    this.scene = scene;
    this.uiManager = uiManager;
    this.soundManager = soundManager;
    this.explosionManager = explosionManager;
    this.physicsManager = physicsManager;
    this.waveRuleManager = waveRuleManager;
    this.inputHandler = inputHandler;
    this.lives = initialLives !== undefined ? initialLives : LIVES_COUNT;
    this.onGameOver = onGameOver;
    this.waveConfig = waveConfig;
    this.scoringManager = scoringManager;
    this.onWaveComplete = onWaveComplete;
    this.onGameComplete = onGameComplete;
    this.waveManager = waveManager;
  }

  createMissiles() {
    this.physicsManager.createMissiles();
  }

  createBombs() {
    this.physicsManager.createBombs();
  }

  fireMissile(puzzleShip: Phaser.GameObjects.Container, timeTaken: number) {
    this.physicsManager.fireMissile(puzzleShip, timeTaken);
  }

  fireGunshipMissile() {
    this.physicsManager.fireGunshipMissile();
  }

  setTrajectory(bomb: any, direction: { x: number; y: number }) {
    this.physicsManager.setTrajectory(bomb, direction);
  }

  launchBomb(x: number, y: number) {
    this.physicsManager.launchBomb(x, y);
  }

  destroyPuzzleShip(
    puzzleShip: Phaser.GameObjects.Container,
    timeTaken: number,
  ) {
    this.physicsManager.destroyPuzzleShip(puzzleShip, timeTaken);
  }

  setupBombGunshipCollision() {
    this.physicsManager.setupBombGunshipCollision(
      this.onBombHitGunship.bind(this),
    );
  }

  setupCollision(
    puzzleShip: Phaser.GameObjects.Container,
    delta: number,
    onHit?: () => void,
  ) {
    this.physicsManager.setupCollision(
      puzzleShip,
      delta,
      (missile, puzzleShip) =>
        this.onMissileHit(puzzleShip, missile, delta, onHit),
      this.onGunshipCollision.bind(this),
    );
  }

  onMissileHit(
    puzzleShip: any,
    missile: any,
    delta: number,
    onHit?: () => void,
  ) {
    this.physicsManager.onMissileHit(puzzleShip, missile, delta, onHit);
  }

  onGunshipCollision(puzzleShip: any, gunship: any) {
    console.log(
      '[DEBUG] onGunshipCollision called - lives before:',
      this.lives,
    );
    this.physicsManager.onGunshipCollision(puzzleShip, gunship);
    if (!this.waveManager?.isLifeLossDisabled) {
      this.loseLife(this.uiManager);
    }
    this.handleGunshipHit();
    console.log(
      '[DEBUG] onGunshipCollision completed - lives after:',
      this.lives,
    );
  }

  onBombHit(puzzleShip: any, bomb: any) {
    this.physicsManager.onBombHit(puzzleShip, bomb);
  }

  onBombHitGunship(gunship: any, bomb: any) {
    console.log(
      '[DEBUG] onBombHitGunship called - hitThisFrame:',
      this.hitThisFrame,
      'lives before:',
      this.lives,
    );
    this.physicsManager.onBombHitGunship(gunship, bomb);
    if (!this.hitThisFrame && !this.waveManager?.isLifeLossDisabled) {
      this.loseLife(this.uiManager);
      this.hitThisFrame = true;
      console.log(
        '[DEBUG] onBombHitGunship - life lost, hitThisFrame set to true',
      );
    } else {
      console.log(
        '[DEBUG] onBombHitGunship - skipped losing life due to hitThisFrame or life loss disabled',
      );
    }
    this.handleGunshipHit();
    console.log(
      '[DEBUG] onBombHitGunship completed - lives after:',
      this.lives,
    );
  }

  private handleGunshipHit() {
    console.log('[DEBUG] handleGunshipHit called - lives:', this.lives);
    if (this.lives < 0) {
      console.log('[DEBUG] handleGunshipHit - triggering game over');
      try {
        const isMultiWave = this.waveManager && this.waveManager.totalWaves > 1;
        if (isMultiWave) {
          this.onGameOver(
            this.inputHandler?.puzzleManager?.deltas || [],
            this.inputHandler?.puzzleManager?.puzzles?.slice(
              0,
              this.inputHandler?.puzzleManager?.currentIndex || 0,
            ) || [],
            this.inputHandler?.puzzleManager?.times || [],
            this.inputHandler?.puzzleManager?.correctness || [],
            this.scoringManager?.getScoreBreakdown(),
            this.waveManager?.currentWave || 0,
            this.waveManager?.totalWaves || 1,
            true,
          );
        } else {
          this.onGameOver(
            this.inputHandler?.puzzleManager?.deltas || [],
            this.inputHandler?.puzzleManager?.puzzles?.slice(
              0,
              this.inputHandler?.puzzleManager?.currentIndex || 0,
            ) || [],
            this.inputHandler?.puzzleManager?.times || [],
            this.inputHandler?.puzzleManager?.correctness || [],
          );
        }
      } catch (error) {
        console.error('[ERROR] Failed to trigger game over:', error);
        // Fallback: just call onGameOver with empty arrays
        this.onGameOver([], [], [], []);
      }
    } else {
      console.log('[DEBUG] handleGunshipHit - respawning gunship');
      // Respawn gunship after 1 second
      this.scene.time.delayedCall(
        1000,
        () => {
          try {
            if (this.uiManager.gunship) {
              this.uiManager.gunship.setActive(true);
              this.uiManager.gunship.setVisible(true);
              this.uiManager.gunship.x = GT_X;
              this.uiManager.gunship.y = GT_Y;
              console.log('[DEBUG] handleGunshipHit - gunship respawned');
            } else {
              console.log('[DEBUG] handleGunshipHit - no gunship to respawn');
            }
          } catch (error) {
            console.error('[ERROR] Failed to respawn gunship:', error);
          }
        },
        [],
        this,
      );
    }
  }

  explodeGunship() {
    this.physicsManager.explodeGunship();
  }

  createExplosion(x: number, y: number, timeTaken: number) {
    this.physicsManager.createExplosion(x, y, timeTaken);
  }

  loseLife(uiManager: IUIManager) {
    console.log(
      '[DEBUG] loseLife called - lives before decrement:',
      this.lives,
    );
    this.lives--;
    console.log('[DEBUG] loseLife - lives after decrement:', this.lives);
    if (this.lives >= 0) {
      uiManager.destroyLifeIcon(this.lives);
      console.log(
        '[DEBUG] loseLife - destroyed life icon for index:',
        this.lives,
      );
    } else {
      console.log(
        '[DEBUG] loseLife - no life icon to destroy, lives:',
        this.lives,
      );
    }
    // Game over handling is done in InputHandler.nextPuzzle after animations complete
  }

  clearMissiles() {
    this.physicsManager.clearMissiles();
  }

  clearBombs() {
    this.physicsManager.clearBombs();
  }

  private updateSpecialRules() {
    this.waveRuleManager.updateSpecialRules();
  }

  private updateMovingTargets() {
    this.waveRuleManager.updateMovingTargets();
  }

  // Method to start wave-specific bomb dropping
  startWaveBombDropping() {
    this.waveRuleManager.startWaveBombDropping((numBombs: number) => {
      for (let i = 0; i < numBombs; i++) {
        this.launchBomb(
          this.uiManager.puzzleShip.x + Phaser.Math.Between(-20, 20),
          this.uiManager.puzzleShip.y,
        );
      }
    });
  }

  stopWaveBombDropping() {
    this.waveRuleManager.stopWaveBombDropping();
  }

  // Method to handle answer submission for combo tracking
  onAnswerSubmitted(correct: boolean) {
    this.waveRuleManager.onAnswerSubmitted(correct);
  }

  // Method to check if combo requirement is met
  isComboMet(): boolean {
    return this.waveRuleManager.isComboMet();
  }

  // Method to activate moving targets
  activateMovingTargets() {
    this.waveRuleManager.activateMovingTargets();
  }

  // Method to deactivate moving targets
  deactivateMovingTargets() {
    this.waveRuleManager.deactivateMovingTargets();
  }

  update() {
    this.hitThisFrame = false;

    try {
      // Update physics manager
      this.physicsManager.update();

      // Update wave rule manager
      this.waveRuleManager.update();

      // Handle swooping puzzleShip with wave speed multiplier
      if (
        this.uiManager.isSwooping &&
        this.uiManager.puzzleShip &&
        this.uiManager.puzzleShip.body
      ) {
        const angle = Phaser.Math.Angle.Between(
          this.uiManager.puzzleShip.x,
          this.uiManager.puzzleShip.y,
          this.uiManager.gunship.x,
          this.uiManager.gunship.y,
        );
        const baseSpeed = 200; // Adjust speed as needed
        const speedMultiplier = this.waveConfig?.enemySpeedMultiplier || 1.0;
        const speed = baseSpeed * speedMultiplier;
        (
          this.uiManager.puzzleShip.body as Phaser.Physics.Arcade.Body
        ).setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      }

      // Check for gunship missile collision with puzzleShip forcefield
      if (
        !this.uiManager.isActivated &&
        this.uiManager.puzzleShip &&
        this.missiles
      ) {
        this.missiles.getChildren().forEach((missile: any) => {
          if (
            missile.active &&
            missile.isGunshipMissile &&
            this.uiManager.isMissileCollidingWithForceField(
              missile.x,
              missile.y,
            )
          ) {
            missile.destroy();
            const delay = this.waveManager?.waveConfig.timeLimit * 1000;
            this.uiManager.activatePuzzleShip(this.soundManager, delay);
            this.inputHandler?.startTimerAfterActivation();
          }
        });
      }
    } catch (error) {
      console.error('[ERROR] Error in GameMechanics update:', error);
    }
  }
}
