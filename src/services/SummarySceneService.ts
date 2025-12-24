/**
 * SummarySceneService: Processes and renders summary data for game sessions.
 *
 * Responsibilities:
 * - Calculates mastery changes, accuracy, and average response time from session data.
 * - Renders UI elements including mastery progress bars, competency charts, statistics, and navigation buttons.
 * - Supports both classic single-session and multi-wave game modes, including high score submission.
 *
 * Key methods: processSummaryData, setupSummaryUI.
 *
 * Role: Provides comprehensive feedback on player performance and progress after game sessions.
 */

import Phaser from 'phaser';
import { calculateMastery } from '../utils/mastery';
import { getActivePlayer } from '../utils/player';
import { CompetencyChartRenderer } from '../utils/CompetencyChartRenderer';
import {
  KeyboardNavigation,
  FocusableElement,
} from '../utils/KeyboardNavigation';
import { StorageService } from './StorageService';
import { HighScoreManager } from '../managers/HighScoreManager';

import { ScoreBreakdown } from '../interfaces/IWaveTypes';

export interface SummaryData {
  deltas: number[];
  presented: Array<{ puzzle: string; rating: number; userRating: number }>;
  times: number[];
  correctness: boolean[];
  // Multi-wave additions
  scoreBreakdown?: ScoreBreakdown;
  wavesCompleted?: number;
  totalWaves?: number;
  isMultiWave?: boolean;
}

export interface ProcessedSummaryData {
  player: string;
  oldMastery: { masteryScore: number };
  newMastery: { masteryScore: number };
  masteryDelta: number;
  highestMastery: number;
  accuracy: string;
  avgTime: string;
  // Multi-wave additions
  scoreBreakdown?: ScoreBreakdown;
  wavesCompleted?: number;
  totalWaves?: number;
  isMultiWave?: boolean;
  highScoreSubmitted?: boolean;
  isNewHighScore?: boolean;
}

export class SummaryDataProcessor {
  async processSummaryData(data: SummaryData): Promise<ProcessedSummaryData> {
    const {
      times,
      correctness,
      scoreBreakdown,
      wavesCompleted,
      totalWaves,
      isMultiWave,
    } = data;

    const player = getActivePlayer();
    if (!player) throw new Error('No active player');

    // Load full table and history
    const table = StorageService.getCompetencyTable(player);
    const history = StorageService.getAnswerHistory(player);

    // Simulate "before" state
    const oldTable = JSON.parse(JSON.stringify(table));
    data.deltas.forEach((d, i) => {
      if (i < data.presented.length) {
        const puzzle = data.presented[i].puzzle;
        const entry = oldTable.find((e: any) => e.puzzle === puzzle);
        if (entry) entry.userRating -= d; // reverse delta
      }
    });

    const oldMastery = calculateMastery(
      oldTable,
      history.slice(0, -data.times.length),
    );
    const newMastery = calculateMastery(table, history);

    // Track highest mastery
    const currentHighest = StorageService.getHighestMastery(player);
    if (newMastery.masteryScore > currentHighest) {
      StorageService.saveHighestMastery(player, newMastery.masteryScore);
    }

    const highestMastery = Math.max(currentHighest, newMastery.masteryScore);

    const masteryDelta = newMastery.masteryScore - oldMastery.masteryScore;

    const accuracy = (
      (correctness.filter(Boolean).length / correctness.length) *
      100
    ).toFixed(1);
    const avgTime = (times.reduce((a, b) => a + b, 0) / times.length).toFixed(
      1,
    );

    // Handle high score submission for multi-wave games
    let highScoreSubmitted = false;
    let isNewHighScore = false;
    if (isMultiWave && scoreBreakdown && wavesCompleted !== undefined) {
      const highScoreManager = new HighScoreManager();
      const accuracyNum = parseFloat(accuracy);
      const avgTimeNum = parseFloat(avgTime);

      isNewHighScore = highScoreManager.isNewHighScore(
        scoreBreakdown.totalScore,
      );
      highScoreSubmitted = await highScoreManager.submitScore({
        playerName: player,
        score: scoreBreakdown.totalScore,
        wavesCompleted,
        accuracy: accuracyNum,
        averageTime: avgTimeNum,
      });
    }

    return {
      player,
      oldMastery,
      newMastery,
      masteryDelta,
      highestMastery,
      accuracy,
      avgTime,
      scoreBreakdown,
      wavesCompleted,
      totalWaves,
      isMultiWave,
      highScoreSubmitted,
      isNewHighScore,
    };
  }
}

export class SummaryUIRenderer {
  setupSummaryUI(
    scene: Phaser.Scene,
    processedData: ProcessedSummaryData,
    data: SummaryData,
  ): {
    restartButton: Phaser.GameObjects.Text;
    menuButton: Phaser.GameObjects.Text;
  } {
    const {
      player,
      newMastery,
      masteryDelta,
      highestMastery,
      accuracy,
      avgTime,
      scoreBreakdown,
      wavesCompleted,
      totalWaves,
      isMultiWave,
      highScoreSubmitted,
      isNewHighScore,
    } = processedData;
    const { presented, correctness } = data;

    // Title
    scene.add
      .text(400, 60, 'Session Summary', {
        fontSize: '32px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    scene.add
      .text(400, 100, `for ${player}`, {
        fontSize: '20px',
        color: '#00ffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);

    // Mastery Progress Bar
    const masteryY = 200;
    const masteryDeltaLabel =
      masteryDelta == 0
        ? 'no change from previous session'
        : masteryDelta > 0
          ? `up ${masteryDelta.toFixed(0)}% from previous session`
          : `down ${Math.abs(masteryDelta).toFixed(0)}% from previous session`;
    scene.add
      .text(400, masteryY - 40, 'Mastery Progress', {
        fontSize: '20px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    scene.add.rectangle(400, masteryY, 400, 20, 0x666666).setOrigin(0.5);
    scene.add
      .rectangle(
        200 + (newMastery.masteryScore / 100) * 200,
        masteryY,
        (newMastery.masteryScore / 100) * 400,
        20,
        0x00ffff,
      )
      .setOrigin(0.5);
    const percentageText = `${newMastery.masteryScore.toFixed(1)}%`;
    const textX = 200 + (newMastery.masteryScore / 100) * 400 - 10;
    scene.add
      .text(textX, masteryY, percentageText, {
        fontSize: '16px',
        color: '#000000',
        fontFamily: 'Orbitron',
      })
      .setOrigin(1, 0.5);
    scene.add
      .text(400, masteryY + 30, masteryDeltaLabel, {
        fontSize: '14px',
        color:
          masteryDelta == 0
            ? '#ffffff'
            : masteryDelta > 0
              ? '#00ff00'
              : '#ff0000',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    scene.add
      .rectangle(200 + (highestMastery / 100) * 400, masteryY, 2, 22, 0x0080ff)
      .setOrigin(0.5);

    // Add label for highest mastery
    const lineX = 200 + (highestMastery / 100) * 400;
    let labelX = lineX;
    if (highestMastery > 80) labelX -= 50;
    const labelY = masteryY - 20;
    const labelText = `Highest: ${highestMastery.toFixed(1)}%`;
    const label = scene.add
      .text(labelX, labelY, labelText, {
        fontSize: '14px',
        color: '#0080ff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    const bg = scene.add
      .rectangle(
        labelX,
        labelY,
        label.width + 10,
        label.height + 4,
        0x000000,
        0.5,
      )
      .setOrigin(0.5);
    bg.setDepth(label.depth - 1);

    // Competency Chart
    const renderer = new CompetencyChartRenderer();
    renderer.renderChart(
      scene,
      StorageService.getCompetencyTable(player),
      presented,
      correctness,
    );

    let yOffset = 380;

    // High Score Notification (if applicable)
    if (isMultiWave && highScoreSubmitted) {
      const highScoreText = isNewHighScore
        ? '🎉 NEW HIGH SCORE! 🎉'
        : 'High Score Submitted!';
      scene.add
        .text(400, yOffset, highScoreText, {
          fontSize: '28px',
          color: isNewHighScore ? '#ffff00' : '#00ff00',
          fontFamily: 'Orbitron',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      yOffset += 40;
    }

    // Wave Statistics (if multi-wave)
    if (
      isMultiWave &&
      scoreBreakdown &&
      wavesCompleted !== undefined &&
      totalWaves !== undefined
    ) {
      scene.add
        .text(
          400,
          yOffset,
          `Waves Completed: ${wavesCompleted}/${totalWaves}`,
          {
            fontSize: '24px',
            color: '#ffffff',
            fontFamily: 'Orbitron',
          },
        )
        .setOrigin(0.5);
      yOffset += 30;

      scene.add
        .text(
          400,
          yOffset,
          `Final Score: ${scoreBreakdown.totalScore.toLocaleString()}`,
          {
            fontSize: '26px',
            color: '#00ffff',
            fontFamily: 'Orbitron',
          },
        )
        .setOrigin(0.5);
      yOffset += 35;

      // Show breakdown if there are wave bonuses
      if (scoreBreakdown.waveBonuses.length > 0) {
        const totalPuzzleScore = scoreBreakdown.puzzleScores.reduce(
          (sum, score) => sum + score,
          0,
        );
        const totalWaveBonus = scoreBreakdown.waveBonuses.reduce(
          (sum, bonus) => sum + bonus,
          0,
        );
        scene.add
          .text(
            400,
            yOffset,
            `Puzzle Points: ${totalPuzzleScore.toLocaleString()}`,
            {
              fontSize: '20px',
              color: '#ffffff',
              fontFamily: 'Orbitron',
            },
          )
          .setOrigin(0.5);
        yOffset += 25;
        scene.add
          .text(
            400,
            yOffset,
            `Wave Bonuses: ${totalWaveBonus.toLocaleString()}`,
            {
              fontSize: '20px',
              color: '#ffffff',
              fontFamily: 'Orbitron',
            },
          )
          .setOrigin(0.5);
        yOffset += 35;
      }
    }

    // Stats
    scene.add.text(400, yOffset, `Accuracy: ${accuracy}%`, {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'Orbitron',
    });
    yOffset += 30;
    scene.add.text(400, yOffset, `Average Time: ${avgTime}s`, {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'Orbitron',
    });
    yOffset += 40;

    // Buttons
    const gameMode = data.isMultiWave === true ? 'waveChallenge' : 'classic';
    console.log(
      'SummarySceneService: Restarting in mode:',
      gameMode,
      'isMultiWave:',
      data.isMultiWave,
    );
    const restartGame = () => scene.scene.start('PlayScene', { gameMode });
    const restartButton = scene.add
      .text(400, yOffset, 'Play Again', {
        fontSize: '24px',
        color: '#ffffff',
        backgroundColor: '#006600',
        padding: { x: 20, y: 10 },
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5)
      .setInteractive()
      .on('pointerover', () =>
        restartButton.setStyle({ backgroundColor: '#00aa00' }),
      )
      .on('pointerout', () =>
        restartButton.setStyle({ backgroundColor: '#006600' }),
      )
      .on('pointerdown', restartGame);

    const menuButton = scene.add
      .text(400, yOffset + 60, 'Back to Menu', {
        fontSize: '24px',
        color: '#ffffff',
        backgroundColor: '#006600',
        padding: { x: 20, y: 10 },
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5)
      .setInteractive()
      .on('pointerover', () =>
        menuButton.setStyle({ backgroundColor: '#00aa00' }),
      )
      .on('pointerout', () =>
        menuButton.setStyle({ backgroundColor: '#006600' }),
      )
      .on('pointerdown', () => {
        scene.scene.start('MenuScene');
      });

    // Keyboard Navigation
    let focusableElements: FocusableElement[] = [
      { obj: restartButton, action: restartGame, originalColor: '#006600' },
      {
        obj: menuButton,
        action: () => scene.scene.start('MenuScene'),
        originalColor: '#006600',
      },
    ];
    const keyboardNav = new KeyboardNavigation();
    keyboardNav.setupNavigation(scene, focusableElements, (element) =>
      element.action(),
    );

    return { restartButton, menuButton };
  }
}

// Legacy class for backward compatibility - delegates to separated classes
export class SummarySceneService {
  private dataProcessor = new SummaryDataProcessor();
  private uiRenderer = new SummaryUIRenderer();

  async processSummaryData(data: SummaryData): Promise<ProcessedSummaryData> {
    return this.dataProcessor.processSummaryData(data);
  }

  setupSummaryUI(
    scene: Phaser.Scene,
    processedData: ProcessedSummaryData,
    data: SummaryData,
  ): {
    restartButton: Phaser.GameObjects.Text;
    menuButton: Phaser.GameObjects.Text;
  } {
    return this.uiRenderer.setupSummaryUI(scene, processedData, data);
  }
}
