/**
---
Name: main
Main entry point for the Math Master game.

Responsibilities:
- Initializes the Phaser game instance
- Configures scenes, physics, and scaling
- Sets up test mode for development

Role:
Bootstraps the game application and manages initial setup.
---
*/

import Phaser from 'phaser';
import MenuScene from './scenes/MenuScene';
import PlayScene from './scenes/PlayScene';
import SummaryScene from './scenes/SummaryScene';
import WaveSummaryScene from './scenes/WaveSummaryScene';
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
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [
    MenuScene,
    PlayScene,
    SummaryScene,
    WaveSummaryScene,
    ManagePlayersScene,
  ],
  physics: {
    default: 'arcade',
    arcade: {
      debug: false,
    },
  },
  dom: {
    createContainer: true,
  },
};

const game = new Phaser.Game(config);
(window as any).game = game;

// Seed RNG for test mode after game creation
testMode.seedRNG();
