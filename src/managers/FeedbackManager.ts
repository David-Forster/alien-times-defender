/**
 * FeedbackManager handles the creation and management of feedback UI elements in the game scene.
 * It manages progress indicators, life icons, feedback messages, score displays, and wave transitions.
 * Key methods: createProgress(), createLives(), showFeedback(), showDeltaText(), showWaveComplete(), showWaveTransition().
 * Integrates with Phaser scenes to render and animate feedback elements.
 */

import Phaser from 'phaser';
import {
  FEEDBACK_Y,
  PROGRESS_X,
  PROGRESS_Y,
  LIFE_ICON_SPACING,
  GAME_LENGTH,
} from '../constants/game';
import {
  WaveProgress,
  WaveTransitionStats,
  WaveSpecialRule,
  WaveConfiguration,
  ScoreBreakdown,
} from '../interfaces/IWaveTypes';

export class FeedbackManager {
  scene: Phaser.Scene;
  feedbackText!: Phaser.GameObjects.Text;
  feedbackContainer!: Phaser.GameObjects.Container;
  feedbackAdded: boolean;
  progressText!: Phaser.GameObjects.Text;
  lifeIcons!: Phaser.GameObjects.Sprite[];
  reserveShips!: Phaser.GameObjects.Sprite[];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.lifeIcons = [];
    this.reserveShips = [];
    this.feedbackAdded = false;
  }

  createProgress() {
    this.progressText = this.scene.add
      .text(PROGRESS_X, PROGRESS_Y, `1 / ${GAME_LENGTH}`, {
        fontSize: '24px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(1, 0);
  }

  createLives(lives: number) {
    for (let i = 0; i < lives; i++) {
      const icon = this.scene.add.sprite(
        50 + i * LIFE_ICON_SPACING,
        550,
        'ship',
      );
      icon.setScale(1);
      this.lifeIcons.push(icon);
    }
  }

  createReserveShips(count: number) {
    // Clear existing reserve ships
    this.reserveShips.forEach((ship) => ship.destroy());
    this.reserveShips = [];

    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(100, 700);
      const y = Phaser.Math.Between(50, 100);
      const ship = this.scene.add.sprite(x, y, 'enemy', 0);
      ship.setScale(0.2);
      ship.setAlpha(0.5);
      this.scene.tweens.add({
        targets: ship,
        x: x + 20,
        duration: 2000,
        yoyo: true,
        repeat: -1,
      });
      this.reserveShips.push(ship);
    }
  }

  showFeedback(text: string, color: string, y: number = FEEDBACK_Y) {
    this.feedbackContainer = this.scene.add.container(400 + 150, y + 170);
    // Split text: assume format "Overheated!! Correct sequence was: X"
    const parts = text.split(' Correct sequence was: ');
    const topText = parts[0] + ' Correct sequence was:';
    const bottomText = parts[1];
    const topTextObj = this.scene.add
      .text(0, -30, topText, {
        fontSize: '16px',
        color: '#ff0000',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const bottomTextObj = this.scene.add
      .text(0, 20, bottomText, {
        fontSize: '64px',
        color: '#ff6666',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    this.feedbackContainer.add(topTextObj);
    this.feedbackContainer.add(bottomTextObj);
    this.feedbackContainer.setDepth(15);
    this.feedbackAdded = true;

    // Blink the feedback a couple of times quickly
    this.scene.tweens.add({
      targets: this.feedbackContainer,
      alpha: 0,
      duration: 100,
      yoyo: true,
      repeat: 3,
      ease: 'Linear',
    });
  }

  showDeltaText(delta: number, x: number, y: number) {
    const isCorrect = delta < 0;
    const displayText = isCorrect ? `+${Math.abs(delta)}` : `-${delta}`;
    const color = isCorrect ? '#00ff00' : '#ff0000';
    const targetY = isCorrect ? y - 50 : y + 50;
    const deltaText = this.scene.add
      .text(x, y, displayText, {
        fontSize: '64px',
        color,
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    this.scene.tweens.add({
      targets: deltaText,
      x: x + 40,
      y: targetY,
      alpha: 0,
      duration: 1000,
      onComplete: () => deltaText.destroy(),
    });
  }

  updateProgress(current: number, total: number) {
    this.progressText.setText(`${current} / ${total}`);
  }

  destroyLifeIcon(index: number) {
    if (index >= 0 && index < this.lifeIcons.length) {
      this.lifeIcons[index].destroy();
    }
  }

  clearFeedback() {
    if (this.feedbackAdded) {
      this.feedbackContainer.destroy();
      this.feedbackAdded = false;
    }
    // Note: progressText, reserveShips, and lifeIcons are not destroyed as they persist across puzzles
  }

  showPuzzleScore(score: number, x: number = 400, y: number = 300) {
    // Animate score text similar to delta text for correct answers
    const scoreText = this.scene.add
      .text(x, y, `+${score}`, {
        fontSize: '64px',
        color: '#00ff00',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    this.scene.tweens.add({
      targets: scoreText,
      x: x + 40,
      y: y - 50,
      alpha: 0,
      duration: 1000,
      onComplete: () => scoreText.destroy(),
    });
  }

  showWaveComplete(waveNumber: number, bonus: number) {
    // Simple implementation - show wave complete message
    const waveText = this.scene.add
      .text(400, 250, `Wave ${waveNumber} Complete!`, {
        fontSize: '48px',
        color: '#00ff00',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const bonusText = this.scene.add
      .text(400, 320, `Bonus: ${bonus}`, {
        fontSize: '32px',
        color: '#ffff00',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    this.scene.tweens.add({
      targets: [waveText, bonusText],
      alpha: 0,
      duration: 3000,
      delay: 1000,
      onComplete: () => {
        waveText.destroy();
        bonusText.destroy();
      },
    });
  }

  showWaveProgress(progress: WaveProgress) {
    // Update progress text to show wave progress
    if (this.progressText) {
      this.progressText.setText(
        `Wave ${progress.currentWave}/${progress.totalWaves}: ${progress.puzzlesCompleted}/${progress.puzzlesRequired}`,
      );
    }
  }

  showScoreDisplay(score: number) {
    // Display current total score
    const scoreText = this.scene.add
      .text(700, 50, `Score: ${score}`, {
        fontSize: '24px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(1, 0);
    // Keep it persistent, update when called again
    if (this.scene.data.get('scoreText')) {
      this.scene.data.get('scoreText').destroy();
    }
    this.scene.data.set('scoreText', scoreText);
  }

  showWaveTransition(waveNumber: number, stats: WaveTransitionStats) {
    // Show wave transition screen with stats
    const transitionContainer = this.scene.add.container(400, 300);
    const titleText = this.scene.add
      .text(0, -100, `Wave ${waveNumber} Complete!`, {
        fontSize: '48px',
        color: '#00ff00',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const accuracyText = this.scene.add
      .text(0, -50, `Accuracy: ${(stats.accuracy * 100).toFixed(1)}%`, {
        fontSize: '24px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const timeBonusText = this.scene.add
      .text(0, 0, `Time Bonus: ${stats.timeBonus}`, {
        fontSize: '24px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const bonusText = this.scene.add
      .text(0, 50, `Wave Bonus: ${stats.bonus}`, {
        fontSize: '24px',
        color: '#ffff00',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const continueText = this.scene.add
      .text(0, 100, 'Press SPACE to continue', {
        fontSize: '18px',
        color: '#cccccc',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);

    transitionContainer.add([
      titleText,
      accuracyText,
      timeBonusText,
      bonusText,
      continueText,
    ]);
    transitionContainer.setDepth(20);

    // Store reference for cleanup
    this.scene.data.set('waveTransition', transitionContainer);
  }

  showWaveSpecialRules(rules: WaveSpecialRule[]) {
    // Display special rules for the current wave
    const rulesContainer = this.scene.add.container(50, 100);
    rules.forEach((rule, index) => {
      const ruleText = this.scene.add.text(
        0,
        index * 30,
        `${rule.type}: ${JSON.stringify(rule.parameters)}`,
        { fontSize: '16px', color: '#ffaa00', fontFamily: 'Orbitron' },
      );
      rulesContainer.add(ruleText);
    });
    rulesContainer.setDepth(10);

    // Store reference for cleanup
    this.scene.data.set('waveRules', rulesContainer);
  }

  updateWaveUI(config: WaveConfiguration) {
    // Update UI elements based on wave configuration
    // For example, update timer bar color or show wave name
    const waveNameText = this.scene.add
      .text(400, 20, config.name, {
        fontSize: '20px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    if (this.scene.data.get('waveNameText')) {
      this.scene.data.get('waveNameText').destroy();
    }
    this.scene.data.set('waveNameText', waveNameText);
  }

  showScoreBreakdown(breakdown: ScoreBreakdown) {
    // Show detailed score breakdown
    const breakdownContainer = this.scene.add.container(400, 300);
    const titleText = this.scene.add
      .text(0, -150, 'Score Breakdown', {
        fontSize: '36px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const totalText = this.scene.add
      .text(0, -100, `Total Score: ${breakdown.totalScore}`, {
        fontSize: '28px',
        color: '#00ff00',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const wavesText = this.scene.add
      .text(0, -50, `Waves Completed: ${breakdown.waveReached}`, {
        fontSize: '24px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const puzzleTotal = breakdown.puzzleScores.reduce(
      (sum, score) => sum + score,
      0,
    );
    const puzzleText = this.scene.add
      .text(0, 0, `Puzzle Scores: ${puzzleTotal}`, {
        fontSize: '20px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const bonusTotal = breakdown.waveBonuses.reduce(
      (sum, bonus) => sum + bonus,
      0,
    );
    const bonusText = this.scene.add
      .text(0, 50, `Wave Bonuses: ${bonusTotal}`, {
        fontSize: '20px',
        color: '#ffff00',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);

    breakdownContainer.add([
      titleText,
      totalText,
      wavesText,
      puzzleText,
      bonusText,
    ]);
    breakdownContainer.setDepth(25);

    // Store reference for cleanup
    this.scene.data.set('scoreBreakdown', breakdownContainer);
  }

  showIntermission(
    waveNumber: number,
    stats: WaveTransitionStats,
    canRefillLives: boolean,
  ) {
    // Create intermission display with life refill option
    const intermissionContainer = this.scene.add.container(400, 300);
    const background = this.scene.add
      .rectangle(0, 0, 600, 400, 0x000000, 0.8)
      .setOrigin(0.5);
    const titleText = this.scene.add
      .text(0, -150, `Wave ${waveNumber} Complete!`, {
        fontSize: '48px',
        color: '#00ff00',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const accuracyText = this.scene.add
      .text(0, -100, `Accuracy: ${(stats.accuracy * 100).toFixed(1)}%`, {
        fontSize: '24px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const timeBonusText = this.scene.add
      .text(0, -60, `Time Bonus: ${stats.timeBonus}`, {
        fontSize: '24px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const bonusText = this.scene.add
      .text(0, -20, `Wave Bonus: ${stats.bonus}`, {
        fontSize: '24px',
        color: '#ffff00',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);

    intermissionContainer.add([
      background,
      titleText,
      accuracyText,
      timeBonusText,
      bonusText,
    ]);

    if (canRefillLives) {
      const refillText = this.scene.add
        .text(0, 40, 'Refill Lives? (Y/N)', {
          fontSize: '20px',
          color: '#ffaa00',
          fontFamily: 'Orbitron',
        })
        .setOrigin(0.5);
      intermissionContainer.add(refillText);
    }

    const continueText = this.scene.add
      .text(0, 80, 'Press SPACE to continue', {
        fontSize: '18px',
        color: '#cccccc',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    intermissionContainer.add(continueText);

    intermissionContainer.setDepth(20);

    // Store reference for cleanup
    this.scene.data.set('intermission', intermissionContainer);
  }

  showWaveIndicators(config: WaveConfiguration) {
    // Show wave-specific UI elements like difficulty indicators, special rules
    const indicatorsContainer = this.scene.add.container(50, 50);

    // Wave name
    const waveNameText = this.scene.add.text(0, 0, config.name, {
      fontSize: '20px',
      color: '#ffffff',
      fontFamily: 'Orbitron',
    });
    indicatorsContainer.add(waveNameText);

    // Difficulty indicator
    const difficultyText = this.scene.add.text(
      0,
      30,
      `Difficulty: ${config.difficultyMultiplier.toFixed(1)}x`,
      { fontSize: '16px', color: '#ffaa00', fontFamily: 'Orbitron' },
    );
    indicatorsContainer.add(difficultyText);

    // Special rules indicators
    if (config.specialRules && config.specialRules.length > 0) {
      config.specialRules.forEach((rule, index) => {
        const ruleText = this.scene.add.text(
          0,
          60 + index * 20,
          `${rule.type}`,
          { fontSize: '14px', color: '#ff6666', fontFamily: 'Orbitron' },
        );
        indicatorsContainer.add(ruleText);
      });
    }

    indicatorsContainer.setDepth(10);

    // Store reference for cleanup
    this.scene.data.set('waveIndicators', indicatorsContainer);
  }
}
