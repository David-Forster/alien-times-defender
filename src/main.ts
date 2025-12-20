import Phaser from 'phaser';
import MenuScene from './scenes/MenuScene';
import PlayScene from './scenes/PlayScene';
import SummaryScene from './scenes/SummaryScene';
import ManagePlayersScene from './scenes/ManagePlayersScene';
import { testMode } from './utils/testMode';

// Initialize test mode
testMode.initialize();

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [MenuScene, PlayScene, SummaryScene, ManagePlayersScene],
  physics: {
    default: 'arcade',
    arcade: {
      debug: false
    }
  },
  dom: {
    createContainer: true
  },
  seed: testMode.isTestMode() ? (window as any).testSeed || [12345] : undefined
};

const game = new Phaser.Game(config);
(window as any).game = game;