import Phaser from 'phaser';
import { getActivePlayer } from '../utils/player';
import { getRandomStarfieldPath } from '../utils/starfieldSelector';
import {
  WaveSummaryDataProcessor,
  WaveSummaryUIRenderer,
  WaveSummaryData,
} from '../services/WaveSummarySceneService';
import { WAVE_SUMMARY_TIMEOUT_MS, GameMode } from '../constants/game';

/**
 * WaveSummaryScene displays interim results between waves in multi-wave game modes.
 * It shows wave-specific performance data and automatically transitions to the next wave.
 * Key methods: create() sets up UI and auto-transition timer, update() scrolls the starfield.
 * Acts as a bridge scene in wave challenge mode within the game's scene flow.
 */

export default class WaveSummaryScene extends Phaser.Scene {
  constructor() {
    super('WaveSummaryScene');
  }

  stars!: Phaser.GameObjects.Blitter;
  starfieldHeight!: number;
  timeoutTimer?: Phaser.Time.TimerEvent;
  currentWaveIndex?: number;
  gameMode?: GameMode;

  preload() {
    const path = '/' + getRandomStarfieldPath();
    this.load.image('starfield', path);
  }

  async create(data: WaveSummaryData) {
    this.currentWaveIndex = data.currentWaveIndex;
    this.gameMode = data.gameMode;
    const player = getActivePlayer();
    if (!player) throw new Error('No active player');

    this.stars = this.add.blitter(0, 0, 'starfield');
    this.starfieldHeight = this.textures
      .get('starfield')
      .getSourceImage().height;
    this.stars.create(0, 0);
    this.stars.create(0, -this.starfieldHeight);

    const dataProcessor = new WaveSummaryDataProcessor();
    const uiRenderer = new WaveSummaryUIRenderer();
    const processedData = await dataProcessor.processWaveSummaryData(data);
    uiRenderer.setupWaveSummaryUI(this, processedData, data);

    // log currentScore
    console.log("Current Score in Wave Summary:", data.currentScore);
    // Auto-transition to next wave after timeout
    this.timeoutTimer = this.time.delayedCall(WAVE_SUMMARY_TIMEOUT_MS, () => {
      this.scene.start('PlayScene', {
        currentWaveIndex: this.currentWaveIndex,
        gameMode: this.gameMode,
        lives: data.lives,
        currentScore: data.currentScore,
      });
    });
  }

  update() {
    this.stars.y += 1;
    this.stars.y %= this.starfieldHeight;
  }
}
