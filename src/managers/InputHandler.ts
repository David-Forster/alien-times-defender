/**
 * InputHandler manages user input processing and game flow coordination.
 * It handles keyboard input, answer submission, timeouts, and transitions between puzzles and waves.
 * Key methods: handleKey(), submitAnswer(), onTimeout(), nextPuzzle(), presentPuzzle().
 * Acts as the main controller for player interactions and game state progression.
 */

import Phaser from 'phaser';
import {
  TIMEOUT_TIME,
  INPUT_Y,
  INCORRECT_FEEDBACK_DELAY_MS,
  WAVE_SUMMARY_DELAY_MS,
} from '../constants/game';
import { PuzzleManager } from './PuzzleManager';
import { IUIManager } from '../interfaces/IUIManager';
import { IGameMechanics } from '../interfaces/IGameMechanics';
import { IInputHandler } from '../interfaces/IInputHandler';
import { SoundManager } from './SoundManager';
import { IWaveManager } from './WaveManager';
import { IScoringManager } from '../interfaces/IScoringManager';
import { IHighScoreManager } from './HighScoreManager';
import { SummaryData } from '../services/SummarySceneService';
import { WaveSummaryData } from '../services/WaveSummarySceneService';

export class InputHandler implements IInputHandler {
  scene: Phaser.Scene;
  puzzleManager: PuzzleManager;
  uiManager: IUIManager;
  gameMechanics: IGameMechanics;
  soundManager: SoundManager;
  waveManager: IWaveManager;
  scoringManager: IScoringManager;
  highScoreManager: IHighScoreManager;
  answer: string;
  startTime: number;
  keyA: Phaser.Input.Keyboard.Key;
  keyD: Phaser.Input.Keyboard.Key;
  private waveCorrectAnswers: number;
  private waveTotalAnswers: number;
  private waveAnswers: {
    deltas: number[];
    presented: Array<{ puzzle: string; rating: number; userRating: number }>;
    times: number[];
    correctness: boolean[];
  };
  private isTransitioning: boolean = false;

  constructor(
    scene: Phaser.Scene,
    puzzleManager: PuzzleManager,
    uiManager: IUIManager,
    gameMechanics: IGameMechanics,
    soundManager: SoundManager,
    waveManager: IWaveManager,
    scoringManager: IScoringManager,
    highScoreManager: IHighScoreManager,
  ) {
    this.scene = scene;
    this.puzzleManager = puzzleManager;
    this.uiManager = uiManager;
    this.gameMechanics = gameMechanics;
    this.soundManager = soundManager;
    this.waveManager = waveManager;
    this.scoringManager = scoringManager;
    this.highScoreManager = highScoreManager;
    this.reset();
  }

  reset() {
    this.answer = '';
    this.startTime = 0;
    this.waveCorrectAnswers = 0;
    this.waveTotalAnswers = 0;
    this.waveAnswers = {
      deltas: [],
      presented: [],
      times: [],
      correctness: [],
    };
    this.isTransitioning = false;
  }

  setupInput() {
    this.scene.input.keyboard.on('keydown', this.handleKey, this);
    this.keyA = this.scene.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.A,
    );
    this.keyD = this.scene.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.D,
    );
  }

  removeInput() {
    this.scene.input.keyboard.off('keydown', this.handleKey, this);
  }

  startTimerAfterActivation() {
    const delay = this.waveManager.waveConfig.timeLimit * 1000;
    this.uiManager.startTimer(() => this.onTimeout(), delay);
  }

  handleKey(event: KeyboardEvent) {
    // Check if bonus wave is active - intercept input for puzzle solutions
    if ((this.scene as any).bonusWaveManager?.isActive) {
      if (event.key >= '0' && event.key <= '9') {
        const solution = parseInt(event.key);
        if (solution >= 0 && solution <= 9) {
          (this.scene as any).bonusWaveManager.handleSolution(solution);
        }
      }
      return; // Don't process normal input during bonus wave
    }

    if (this.uiManager.isActivated) {
      if (event.key >= '0' && event.key <= '9') {
        this.answer += event.key;
        this.uiManager.setInputText(this.answer);
      } else if (event.key === 'Backspace') {
        this.answer = this.answer.slice(0, -1);
        this.uiManager.setInputText(this.answer);
      } else if (event.key === 'Enter' || event.key === ' ') {
        if (this.answer.length > 0) {
          this.submitAnswer();
        }
      }
    } else if (event.key === ' ') {
      this.gameMechanics.fireGunshipMissile();
      this.soundManager.gunshipMissileSound.play();
    }
  }

  moveGunshipLeft() {
    if (this.uiManager.gunship) {
      this.uiManager.gunship.x -= 5;
      this.uiManager.gunship.x = Phaser.Math.Clamp(
        this.uiManager.gunship.x,
        0,
        800,
      );
    }
  }

  moveGunshipRight() {
    if (this.uiManager.gunship) {
      this.uiManager.gunship.x += 5;
      this.uiManager.gunship.x = Phaser.Math.Clamp(
        this.uiManager.gunship.x,
        0,
        800,
      );
    }
  }

  update() {
    if (this.keyA.isDown) {
      this.moveGunshipLeft();
    }
    if (this.keyD.isDown) {
      this.moveGunshipRight();
    }
  }

  submitAnswer() {
    this.removeInput();
    this.uiManager.setInputText(''); // Clear input text immediately
    this.uiManager.stopTimer();
    this.uiManager.collapseForceField();
    const timeTaken = (Date.now() - this.startTime) / 1000;
    this.uiManager.updateTimerBarColor(
      this.puzzleManager.getTimeTakenColor(timeTaken),
    );
    const puzzle = this.puzzleManager.getCurrentPuzzle();
    const [a, b] = puzzle.puzzle.split(' x ').map(Number);
    const correct = a * b;
    const userAnswer = parseInt(this.answer) || 0;
    const isCorrect = userAnswer === correct;
    const delta = this.puzzleManager.updateRating(
      puzzle.puzzle,
      isCorrect,
      timeTaken,
    );
    this.puzzleManager.recordAnswer(puzzle.puzzle, timeTaken, isCorrect);

    // Track wave-specific data
    this.waveAnswers.deltas.push(delta);
    this.waveAnswers.presented.push(puzzle);
    this.waveAnswers.times.push(timeTaken);
    this.waveAnswers.correctness.push(isCorrect);

    this.waveTotalAnswers++;

    this.uiManager.stopPuzzleShipTween();

    if (isCorrect) {
      this.soundManager.correctAnswerSound.play();
      this.gameMechanics.fireMissile(this.uiManager.puzzleShip, timeTaken);
      this.gameMechanics.setupCollision(
        this.uiManager.puzzleShip,
        delta,
        () => {
          this.uiManager.showPuzzleScore(
            puzzleScore,
            this.uiManager.puzzleShip.x + 130,
            this.uiManager.puzzleShip.y,
          );
          this.nextPuzzle();
        },
      );
    } else {
      this.soundManager.incorrectAnswerSound.play();
      this.gameMechanics.explodeGunship();
      this.gameMechanics.destroyPuzzleShip(
        this.uiManager.puzzleShip,
        timeTaken,
      );
      this.gameMechanics.loseLife(this.uiManager);
      this.uiManager.showFeedback(
        `Overheated!! Correct sequence was: ${correct}`,
        '#ffffff',
        INPUT_Y,
      );
      this.uiManager.showDeltaText(
        delta,
        this.uiManager.puzzleShip.x + 130,
        this.uiManager.puzzleShip.y,
      );
      this.scene.time.delayedCall(
        INCORRECT_FEEDBACK_DELAY_MS,
        this.nextPuzzle,
        [],
        this,
      );
    }

    const waveMultiplier = this.waveManager.waveConfig.difficultyMultiplier;
    const puzzleScore = this.scoringManager.calculatePuzzleScore(
      isCorrect,
      timeTaken,
      waveMultiplier,
    );

    // Increment wave puzzle count
    this.waveManager.incrementPuzzleCount();
  }

  onTimeout() {
    this.removeInput();
    this.uiManager.stopTimer();
    this.uiManager.collapseForceField();
    const timeTaken = TIMEOUT_TIME;
    this.uiManager.updateTimerBarColor(
      this.puzzleManager.getTimeTakenColor(timeTaken),
    );
    const isCorrect = false;
    const puzzle = this.puzzleManager.getCurrentPuzzle();
    const delta = this.puzzleManager.updateRating(
      puzzle.puzzle,
      isCorrect,
      timeTaken,
    );
    this.puzzleManager.recordAnswer(puzzle.puzzle, timeTaken, isCorrect);

    // Track wave-specific data
    this.waveAnswers.deltas.push(delta);
    this.waveAnswers.presented.push(puzzle);
    this.waveAnswers.times.push(timeTaken);
    this.waveAnswers.correctness.push(isCorrect);

    this.waveTotalAnswers++;
    if (isCorrect) this.waveCorrectAnswers++;

    this.uiManager.stopPuzzleShipTween();

    this.gameMechanics.setupCollision(this.uiManager.puzzleShip, delta);

    this.uiManager.swoopPuzzleShip(() => {
      this.gameMechanics.createExplosion(
        this.uiManager.puzzleShip.x,
        this.uiManager.puzzleShip.y,
        -2,
      );
      this.uiManager.puzzleShip.destroy();
      this.soundManager.tetheredSound.stop();
      this.gameMechanics.loseLife(this.uiManager);
    });

    const [a, b] = puzzle.puzzle.split(' x ').map(Number);
    const correct = a * b;
    this.uiManager.showFeedback(
      `Overheated!! Correct sequence was: ${correct}`,
      '#ffffff',
      INPUT_Y,
    );

    this.uiManager.showDeltaText(
      delta,
      this.uiManager.puzzleShip.x + 100,
      this.uiManager.puzzleShip.y,
    );

    this.soundManager.incorrectAnswerSound.play();

    this.scene.time.delayedCall(
      INCORRECT_FEEDBACK_DELAY_MS,
      this.nextPuzzle,
      [],
      this,
    );
  }

  nextPuzzle() {
    // Prevent multiple calls during transitions
    if (this.isTransitioning) {
      return;
    }
    this.isTransitioning = true;

    this.uiManager.clearUI(this.soundManager);
    this.gameMechanics.clearMissiles();
    this.gameMechanics.clearBombs();
    const hasNext = this.puzzleManager.nextPuzzle();

    // Show wave-specific progress in wave challenge mode
    if (this.waveManager.totalWaves > 1) {
      const waveProgress = this.waveManager.getWaveProgress();
      // Update puzzlesCompleted to reflect current puzzle (since we just completed one)
      const updatedProgress = {
        ...waveProgress,
        puzzlesCompleted: waveProgress.puzzlesCompleted + 1,
      };
      this.uiManager.showWaveProgress(updatedProgress);
    } else {
      const progress = this.puzzleManager.getProgress();
      this.uiManager.updateProgress(progress.current, progress.total);
    }

    // Update score display after puzzle completion
    this.uiManager.showScoreDisplay(this.scoringManager.getTotalScore());

    // Check for wave completion after animations complete
    if (this.waveManager.isWaveComplete()) {
      this.completeWave();
      this.isTransitioning = false;
      return;
    }

    // Check if game should continue: more puzzles available AND (lives remaining OR more waves available)
    const moreWavesAvailable = this.waveManager.hasMoreWaves();

    if (hasNext && (this.gameMechanics.lives >= 0 || moreWavesAvailable)) {
      this.presentPuzzle();
    } else {
      this.soundManager.sessionEndSound.play();
      const isMultiWave = this.waveManager.totalWaves > 1;
      const data: SummaryData = {
        deltas: this.puzzleManager.deltas,
        presented: this.puzzleManager.puzzles.slice(
          0,
          this.puzzleManager.currentIndex,
        ),
        times: this.puzzleManager.times,
        correctness: this.puzzleManager.correctness,
      };
      if (isMultiWave) {
        data.scoreBreakdown = this.scoringManager.getScoreBreakdown();
        data.wavesCompleted = this.waveManager.currentWave;
        data.totalWaves = this.waveManager.totalWaves;
        data.isMultiWave = true;
      }
      this.scene.scene.start('SummaryScene', data);
    }

    this.isTransitioning = false;
  }

  presentPuzzle() {
    // Show wave entry overlay for multi mode at start of each wave
    if (
      this.waveManager.totalWaves > 1 &&
      this.waveManager.puzzlesCompletedInWave === 0
    ) {
      (this.scene as any).showWaveEntryOverlay(this.waveManager.currentWave);
    }

    const puzzle = this.puzzleManager.getCurrentPuzzle();
    let initialX = 400;
    let initialY = 100;
    let initialScale = 0.5;
    const initialFontSize = '36px';
    if (this.uiManager.reserveShips && this.uiManager.reserveShips.length > 0) {
      const randomIndex = Phaser.Math.Between(
        0,
        this.uiManager.reserveShips.length - 1,
      );
      const ship = this.uiManager.reserveShips.splice(randomIndex, 1)[0];
      initialX = ship.x;
      initialY = ship.y;
      initialScale = 0.2;
      ship.destroy();
    }
    this.uiManager.presentPuzzle(
      puzzle.puzzle,
      this.gameMechanics,
      initialX,
      initialY,
      initialScale,
      initialFontSize,
    );
    this.answer = '';
    this.startTime = Date.now();
    this.setupInput();

    // Play puzzle presentation sound
    this.soundManager.puzzlePresentationSound.play();
    (this.scene as any).timerWarningPlayed = false;
  }

  private completeWave() {
    const waveNumber = this.waveManager.currentWave;
    const completedWaveConfig = this.waveManager.waveConfig; // Capture before advancing
    const waveBonus = this.scoringManager.calculateWaveBonus(
      waveNumber,
      this.calculateWaveAccuracy(),
      this.calculateTimeBonus(this.waveTotalAnswers),
    );

    this.uiManager.showWaveComplete(waveNumber, waveBonus);

    // Update score display after wave bonus
    this.uiManager.showScoreDisplay(this.scoringManager.getTotalScore());

    // Check if there are more waves
    if (this.waveManager.hasMoreWaves()) {
      // Advance to next wave
      this.waveManager.nextWave();

      // log currentScore
      console.log(
        'Current Score before Wave Summary:',
        this.scoringManager.getTotalScore(),
      );
      // Transition to WaveSummaryScene with wave data
      const waveSummaryData: WaveSummaryData = {
        wave: completedWaveConfig,
        deltas: this.waveAnswers.deltas,
        presented: this.waveAnswers.presented,
        times: this.waveAnswers.times,
        correctness: this.waveAnswers.correctness,
        waveBonus: waveBonus,
        currentWaveIndex: this.waveManager.currentWave - 1, // 0-based index
        gameMode: (this.waveManager as any).gameMode,
        lives: this.gameMechanics.lives,
        currentScore: this.scoringManager.getTotalScore(),
      };

      this.scene.time.delayedCall(WAVE_SUMMARY_DELAY_MS, () => {
        this.scene.scene.start('WaveSummaryScene', waveSummaryData);
      });
    } else {
      // No more waves, go to final summary
      this.completeGame();
    }
  }

  private calculateWaveAccuracy(): number {
    return this.waveTotalAnswers > 0
      ? this.waveCorrectAnswers / this.waveTotalAnswers
      : 0;
  }

  private calculateTimeBonus(puzzleCount: number): number {
    // Sum of time bonuses for the current wave's puzzles
    const timeBonuses = this.scoringManager.getTimeBonuses();
    const waveTimeBonuses = timeBonuses.slice(-puzzleCount);
    return waveTimeBonuses.reduce((sum, bonus) => sum + bonus, 0);
  }

  private startNextWave() {
    // Reset wave counters
    this.waveCorrectAnswers = 0;
    this.waveTotalAnswers = 0;
    // Recreate reserve ships for the new wave
    (this.scene as any).uiManager.createReserveShips(
      this.waveManager.waveConfig.puzzleCount,
    );
    // Implementation for starting next wave
    this.presentPuzzle();
  }

  private completeGame() {
    // Implementation for completing the game
    this.soundManager.sessionEndSound.play();
    const isMultiWave = this.waveManager.totalWaves > 1;
    const data: SummaryData = {
      deltas: this.puzzleManager.deltas,
      presented: this.puzzleManager.puzzles.slice(
        0,
        this.puzzleManager.currentIndex,
      ),
      times: this.puzzleManager.times,
      correctness: this.puzzleManager.correctness,
    };
    if (isMultiWave) {
      data.scoreBreakdown = this.scoringManager.getScoreBreakdown();
      data.wavesCompleted = this.waveManager.currentWave;
      data.totalWaves = this.waveManager.totalWaves;
      data.isMultiWave = true;
    }
    this.scene.scene.start('SummaryScene', data);
  }
}
