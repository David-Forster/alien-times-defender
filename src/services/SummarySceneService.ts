import Phaser from 'phaser';
import { calculateMastery } from '../utils/mastery';
import { getActivePlayer } from '../utils/player';
import { CompetencyChartRenderer } from '../utils/CompetencyChartRenderer';
import { KeyboardNavigation, FocusableElement } from '../utils/KeyboardNavigation';
import { StorageService } from './StorageService';

export interface SummaryData {
  deltas: number[];
  presented: Array<{ puzzle: string; rating: number; userRating: number }>;
  times: number[];
  correctness: boolean[];
}

export interface ProcessedSummaryData {
  player: string;
  oldMastery: { masteryScore: number };
  newMastery: { masteryScore: number };
  masteryDelta: number;
  highestMastery: number;
  accuracy: string;
  avgTime: string;
}

export class SummarySceneService {
  processSummaryData(data: SummaryData): ProcessedSummaryData {
    const { deltas, presented, times, correctness } = data;

    const player = getActivePlayer();
    if (!player) throw new Error('No active player');

    // Load full table and history
    const table = StorageService.getCompetencyTable(player);
    const history = StorageService.getAnswerHistory(player);

    // Simulate "before" state
    const oldTable = JSON.parse(JSON.stringify(table));
    data.deltas.forEach((d, i) => {
      const puzzle = data.presented[i].puzzle;
      const entry = oldTable.find((e: any) => e.puzzle === puzzle);
      if (entry) entry.userRating -= d; // reverse delta
    });

    const oldMastery = calculateMastery(oldTable, history.slice(0, -data.times.length));
    const newMastery = calculateMastery(table, history);

    // Track highest mastery
    const currentHighest = StorageService.getHighestMastery(player);
    if (newMastery.masteryScore > currentHighest) {
      StorageService.saveHighestMastery(player, newMastery.masteryScore);
    }

    const highestMastery = Math.max(currentHighest, newMastery.masteryScore);

    const masteryDelta = newMastery.masteryScore - oldMastery.masteryScore;

    const accuracy = (correctness.filter(Boolean).length / correctness.length * 100).toFixed(1);
    const avgTime = (times.reduce((a, b) => a + b, 0) / times.length).toFixed(1);

    return {
      player,
      oldMastery,
      newMastery,
      masteryDelta,
      highestMastery,
      accuracy,
      avgTime
    };
  }

  setupSummaryUI(scene: Phaser.Scene, processedData: ProcessedSummaryData, data: SummaryData): { restartButton: Phaser.GameObjects.Text; menuButton: Phaser.GameObjects.Text } {
    const { player, newMastery, masteryDelta, highestMastery, accuracy, avgTime } = processedData;
    const { presented, correctness } = data;

    // Title
    scene.add.text(400, 60, 'Session Summary', { fontSize: '32px', color: '#ffffff', fontFamily: 'Orbitron' }).setOrigin(0.5);
    scene.add.text(400, 100, `for ${player}`, { fontSize: '20px', color: '#00ffff', fontFamily: 'Orbitron' }).setOrigin(0.5);

    // Mastery Progress Bar
    const masteryY = 200;
    const masteryDeltaLabel = masteryDelta == 0 ? 'no change from previous session'
     : masteryDelta > 0 ? `up ${masteryDelta.toFixed(0)}% from previous session`
     : `down ${Math.abs(masteryDelta).toFixed(0)}% from previous session`;
    scene.add.text(400, masteryY - 40, 'Mastery Progress', { fontSize: '20px', color: '#ffffff', fontFamily: 'Orbitron' }).setOrigin(0.5);
    scene.add.rectangle(400, masteryY, 400, 20, 0x666666).setOrigin(0.5);
    scene.add.rectangle(200 + (newMastery.masteryScore / 100) * 200, masteryY, (newMastery.masteryScore / 100) * 400, 20, 0x00ffff).setOrigin(0.5);
    const percentageText = `${newMastery.masteryScore.toFixed(1)}%`;
    const textX = 200 + (newMastery.masteryScore / 100) * 400 - 10;
    scene.add.text(textX, masteryY, percentageText, { fontSize: '16px', color: '#000000', fontFamily: 'Orbitron' }).setOrigin(1, 0.5);
    scene.add.text(400, masteryY + 30, masteryDeltaLabel, {
      fontSize: '14px', color: masteryDelta == 0 ? '#ffffff' : masteryDelta > 0 ? '#00ff00' : '#ff0000', fontFamily: 'Orbitron'
    }).setOrigin(0.5);
    scene.add.rectangle(200 + (highestMastery / 100) * 400, masteryY, 2, 22, 0x0080ff).setOrigin(0.5);

    // Add label for highest mastery
    const lineX = 200 + (highestMastery / 100) * 400;
    let labelX = lineX;
    if (highestMastery > 80) labelX -= 50;
    const labelY = masteryY - 20;
    const labelText = `Highest: ${highestMastery.toFixed(1)}%`;
    const label = scene.add.text(labelX, labelY, labelText, { fontSize: '14px', color: '#0080ff', fontFamily: 'Orbitron' }).setOrigin(0.5);
    const bg = scene.add.rectangle(labelX, labelY, label.width + 10, label.height + 4, 0x000000, 0.5).setOrigin(0.5);
    bg.setDepth(label.depth - 1);

    // Competency Chart
    const renderer = new CompetencyChartRenderer();
    renderer.renderChart(scene, StorageService.getCompetencyTable(player), presented, correctness);

    // Stats
    scene.add.text(400, 380, `Accuracy: ${accuracy}%`, { fontSize: '24px', color: '#ffffff', fontFamily: 'Orbitron' });
    scene.add.text(400, 410, `Average Time: ${avgTime}s`, { fontSize: '24px', color: '#ffffff', fontFamily: 'Orbitron' });

    // Buttons
    const restartButton = scene.add.text(400, 460, 'Play Again', { fontSize: '24px', color: '#ffffff', backgroundColor: '#006600', padding: { x: 20, y: 10 }, fontFamily: 'Orbitron' })
      .setOrigin(0.5).setInteractive()
      .on('pointerover', () => restartButton.setStyle({ backgroundColor: '#00aa00' }))
      .on('pointerout', () => restartButton.setStyle({ backgroundColor: '#006600' }))
      .on('pointerdown', () => {
        scene.scene.start('PlayScene');
      });

    const menuButton = scene.add.text(400, 520, 'Back to Menu', { fontSize: '24px', color: '#ffffff', backgroundColor: '#006600', padding: { x: 20, y: 10 }, fontFamily: 'Orbitron' })
      .setOrigin(0.5).setInteractive()
      .on('pointerover', () => menuButton.setStyle({ backgroundColor: '#00aa00' }))
      .on('pointerout', () => menuButton.setStyle({ backgroundColor: '#006600' }))
      .on('pointerdown', () => {
        scene.scene.start('MenuScene');
      });

    // Keyboard Navigation
    let focusableElements: FocusableElement[] = [
      { obj: restartButton, action: () => scene.scene.start('PlayScene'), originalColor: '#006600' },
      { obj: menuButton, action: () => scene.scene.start('MenuScene'), originalColor: '#006600' }
    ];
    const keyboardNav = new KeyboardNavigation();
    keyboardNav.setupNavigation(scene, focusableElements, (element) => element.action());

    return { restartButton, menuButton };
  }
}