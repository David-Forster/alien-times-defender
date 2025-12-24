import Phaser from 'phaser';
import { getActivePlayer } from '../utils/player';
import { getRandomStarfieldPath } from '../utils/starfieldSelector';
import {
  SummaryDataProcessor,
  SummaryUIRenderer,
  SummaryData,
} from '../services/SummarySceneService';

/**
 * SummaryScene displays the final game summary after completing a game session.
 * It processes performance data and renders score breakdowns, deltas, and statistics.
 * Key methods: create() processes summary data and sets up UI, update() scrolls the starfield.
 * Serves as the post-game results screen in the scene management system.
 */

export default class SummaryScene extends Phaser.Scene {
  constructor() {
    super('SummaryScene');
  }

  stars!: Phaser.GameObjects.Blitter;
  starfieldHeight!: number;

  preload() {
    const path = '/' + getRandomStarfieldPath();
    this.load.image('starfield', path);
  }

  async create(data: SummaryData) {
    const player = getActivePlayer();
    if (!player) throw new Error('No active player');

    this.stars = this.add.blitter(0, 0, 'starfield');
    this.starfieldHeight = this.textures
      .get('starfield')
      .getSourceImage().height;
    this.stars.create(0, 0);
    this.stars.create(0, -this.starfieldHeight);

    const dataProcessor = new SummaryDataProcessor();
    const uiRenderer = new SummaryUIRenderer();
    const processedData = await dataProcessor.processSummaryData(data);
    uiRenderer.setupSummaryUI(this, processedData, data);
  }
  update() {
    this.stars.y += 1;
    this.stars.y %= this.starfieldHeight;
  }
}
