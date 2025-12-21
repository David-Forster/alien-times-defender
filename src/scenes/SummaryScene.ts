import Phaser from 'phaser';
import { getActivePlayer } from '../utils/player';
import { getRandomStarfieldPath } from '../utils/starfieldSelector';
import { SummarySceneService, SummaryData } from '../services/SummarySceneService';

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
     this.starfieldHeight = this.textures.get('starfield').getSourceImage().height;
     this.stars.create(0, 0);
     this.stars.create(0, -this.starfieldHeight);

     const service = new SummarySceneService();
     const processedData = await service.processSummaryData(data);
     service.setupSummaryUI(this, processedData, data);
   }
    update() {
      this.stars.y += 1;
      this.stars.y %= this.starfieldHeight;
    }
}