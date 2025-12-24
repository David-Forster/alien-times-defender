import Phaser from 'phaser';
import { getPlayerList, addPlayer, setActivePlayer } from '../utils/player';
import { getRandomStarfieldPath } from '../utils/starfieldSelector';
import { GameMode } from '../constants/game';
import { DIContainer } from '../utils/DIContainer';

/**
 * MenuScene serves as the main menu for the game, allowing player selection,
 * game mode choice, and access to player management.
 * Key methods: create() sets up the UI using MenuUIManager, update() scrolls the starfield.
 * Transitions to PlayScene for gameplay or ManagePlayersScene for player management.
 */

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  stars!: Phaser.GameObjects.Blitter;
  starfieldHeight!: number;

  preload() {
    const path = '/' + getRandomStarfieldPath();
    this.load.image('starfield', path);
  }

  create() {
    if (getPlayerList().length === 0) {
      // Auto-create default player on first launch
      addPlayer('Player 1');
    }

    this.stars = this.add.blitter(0, 0, 'starfield');
    this.starfieldHeight = this.textures
      .get('starfield')
      .getSourceImage().height;
    this.stars.create(0, 0);
    this.stars.create(0, -this.starfieldHeight);

    const diContainer = DIContainer.getInstance();

    let dialogManager: any; // DialogManager

    const uiManager = diContainer.getMenuUIManager(this, {
      onSetActivePlayer: (name: string) => {
        setActivePlayer(name);
        this.scene.restart();
      },
      onStartGame: (mode: GameMode) =>
        this.scene.start('PlayScene', { gameMode: mode }),
      onAddPlayer: () =>
        dialogManager.showAddPlayerDialog(
          (name: string) => {
            if (addPlayer(name)) {
              this.scene.restart();
              return true;
            } else {
              dialogManager.showError(
                'Invalid name: empty, too long, or duplicate',
              );
              return false;
            }
          },
          () => dialogManager.closeDialog(),
        ),
      onShowAbout: () =>
        dialogManager.showAboutDialog(() => dialogManager.closeDialog()),
      onShowManage: () => this.scene.start('ManagePlayersScene'),
    });

    uiManager.createUI();

    const navigationManager = diContainer.getNavigationManager(this, uiManager);
    navigationManager.setFocusableElements(uiManager.getFocusableElements());
    navigationManager.setCurrentFocusIndex(0);
    navigationManager.updateHighlight();

    dialogManager = diContainer.getDialogManager(this, navigationManager);

    this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
      if (deltaY > 0) uiManager.scrollDown();
      else uiManager.scrollUp();
    });
  }
  update() {
    this.stars.y += 1;
    this.stars.y %= this.starfieldHeight;
  }
}
