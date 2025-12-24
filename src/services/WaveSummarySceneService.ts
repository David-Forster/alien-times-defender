/**
 * WaveSummarySceneService: Processes and renders summary data for individual waves in multi-wave games.
 *
 * Responsibilities:
 * - Calculates mastery changes, accuracy, and average response time for a single wave.
 * - Renders wave-specific UI elements including mastery progress bars, wave bonuses, and statistics.
 *
 * Key methods: processWaveSummaryData, setupWaveSummaryUI.
 *
 * Role: Provides immediate feedback on performance after each wave in multi-wave challenges.
 */

import Phaser from 'phaser';
import { calculateMastery } from '../utils/mastery';
import { getActivePlayer } from '../utils/player';
import { StorageService } from './StorageService';
import { WaveConfiguration } from '../interfaces/IWaveTypes';
import { GameMode } from '../constants/game';

export interface WaveSummaryData {
  wave: WaveConfiguration;
  deltas: number[];
  presented: Array<{ puzzle: string; rating: number; userRating: number }>;
  times: number[];
  correctness: boolean[];
  waveBonus?: number;
  currentWaveIndex?: number;
  gameMode?: GameMode;
  lives?: number;
  currentScore?: number;
}

export interface ProcessedWaveSummaryData {
  player: string;
  wave: WaveConfiguration;
  oldMastery: { masteryScore: number };
  newMastery: { masteryScore: number };
  masteryDelta: number;
  accuracy: string;
  avgTime: string;
  waveBonus?: number;
}

export class WaveSummaryDataProcessor {
  async processWaveSummaryData(
    data: WaveSummaryData,
  ): Promise<ProcessedWaveSummaryData> {
    const { wave, times, correctness, waveBonus } = data;

    const player = getActivePlayer();
    if (!player) throw new Error('No active player');

    // Load full table and history
    const table = StorageService.getCompetencyTable(player);
    const history = StorageService.getAnswerHistory(player);

    // Simulate "before" state for this wave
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

    const masteryDelta = newMastery.masteryScore - oldMastery.masteryScore;

    const accuracy = (
      (correctness.filter(Boolean).length / correctness.length) *
      100
    ).toFixed(1);
    const avgTime = (times.reduce((a, b) => a + b, 0) / times.length).toFixed(
      1,
    );

    return {
      player,
      wave,
      oldMastery,
      newMastery,
      masteryDelta,
      accuracy,
      avgTime,
      waveBonus,
    };
  }
}

export class WaveSummaryUIRenderer {
  setupWaveSummaryUI(
    scene: Phaser.Scene,
    processedData: ProcessedWaveSummaryData,
    data: WaveSummaryData,
  ): void {
    const {
      player,
      wave,
      newMastery,
      masteryDelta,
      accuracy,
      avgTime,
      waveBonus,
    } = processedData;
    const { presented, correctness } = data;

    // Title
    scene.add
      .text(400, 60, `${wave.name} Complete!`, {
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
        ? 'no change from previous wave'
        : masteryDelta > 0
          ? `up ${masteryDelta.toFixed(0)}% from previous wave`
          : `down ${Math.abs(masteryDelta).toFixed(0)}% from previous wave`;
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

    let yOffset = 250;

    // Wave Bonus (if applicable)
    if (waveBonus && waveBonus > 0) {
      scene.add
        .text(400, yOffset, `Wave Bonus: ${waveBonus.toLocaleString()}`, {
          fontSize: '24px',
          color: '#ffff00',
          fontFamily: 'Orbitron',
        })
        .setOrigin(0.5);
      yOffset += 40;
    }

    // Stats
    scene.add.text(100, yOffset, `Accuracy: ${accuracy}%`, {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'Orbitron',
    });

    scene.add.text(500, yOffset, `Average Time: ${avgTime}s`, {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'Orbitron',
    });
  }
}

// Legacy class for backward compatibility - delegates to separated classes
export class WaveSummarySceneService {
  private dataProcessor = new WaveSummaryDataProcessor();
  private uiRenderer = new WaveSummaryUIRenderer();

  async processWaveSummaryData(
    data: WaveSummaryData,
  ): Promise<ProcessedWaveSummaryData> {
    return this.dataProcessor.processWaveSummaryData(data);
  }

  setupWaveSummaryUI(
    scene: Phaser.Scene,
    processedData: ProcessedWaveSummaryData,
    data: WaveSummaryData,
  ): void {
    this.uiRenderer.setupWaveSummaryUI(scene, processedData, data);
  }
}
