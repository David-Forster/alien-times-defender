import Phaser from 'phaser';
import { getActivePlayer } from '../utils/player';
import { getRandomStarfieldPath } from '../utils/starfieldSelector';
import { WaveSummarySceneService, WaveSummaryData } from '../services/WaveSummarySceneService';
import { WAVE_SUMMARY_TIMEOUT_MS, GameMode } from '../constants';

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
      this.starfieldHeight = this.textures.get('starfield').getSourceImage().height;
      this.stars.create(0, 0);
      this.stars.create(0, -this.starfieldHeight);

      const service = new WaveSummarySceneService();
      const processedData = await service.processWaveSummaryData(data);
      service.setupWaveSummaryUI(this, processedData, data);

      // Auto-transition to next wave after timeout
      this.timeoutTimer = this.time.delayedCall(WAVE_SUMMARY_TIMEOUT_MS, () => {
        this.scene.start('PlayScene', { currentWaveIndex: this.currentWaveIndex, gameMode: this.gameMode, lives: data.lives, currentScore: data.currentScore });
      });
    }

    update() {
      this.stars.y += 1;
      this.stars.y %= this.starfieldHeight;
    }
}