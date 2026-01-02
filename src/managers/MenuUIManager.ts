/**
 * MenuUIManager handles the menu scene UI, including player selection and game mode setup.
 * It manages the leaderboard display, player buttons, mode selection, and navigation.
 * Key methods: createUI(), loadAndSortPlayers(), updatePlayerButtons(), selectMode().
 * Integrates with NavigationManager for keyboard navigation and focus management.
 */

import Phaser from 'phaser';
import { getPlayerList, getActivePlayer } from '../utils/player';
import { calculateMastery } from '../utils/mastery';
import { IUIManager } from './NavigationManager';
import { GameMode } from '../constants/game';
import { HighScoreManager } from './HighScoreManager';

export interface IPlayerData {
  name: string;
  currentMastery: number;
  highestMastery: number;
  highestWaveScore: number;
  highestWaveWaves: number;
}

export class MenuUIManager implements IUIManager {
  private scene: Phaser.Scene;
  private onSetActivePlayer: (name: string) => void;
  private onStartGame: (mode: GameMode) => void;
  private onAddPlayer: () => void;
  private onShowAbout: () => void;
  private onShowManage: () => void;
  private highScoreManager: HighScoreManager;
  private focusableElements: Array<{
    obj: Phaser.GameObjects.GameObject;
    type: string;
    action: () => void;
    originalColor?: number | string;
  }> = [];
  private scrollContainer: Phaser.GameObjects.Container;
  private sortedPlayers: IPlayerData[] = [];
  private scrollOffset = 0;
  private maxVisible = 5;
  private buttonHeight = 70;
  private containerY = 145;
  private selectedMode: GameMode = 'classic';

  constructor(
    scene: Phaser.Scene,
    callbacks: {
      onSetActivePlayer: (name: string) => void;
      onStartGame: (mode: GameMode) => void;
      onAddPlayer: () => void;
      onShowAbout: () => void;
      onShowManage: () => void;
    },
  ) {
    this.scene = scene;
    this.onSetActivePlayer = callbacks.onSetActivePlayer;
    this.onStartGame = callbacks.onStartGame;
    this.onAddPlayer = callbacks.onAddPlayer;
    this.onShowAbout = callbacks.onShowAbout;
    this.onShowManage = callbacks.onShowManage;
    this.highScoreManager = new HighScoreManager();
  }

  createUI() {
    this.focusableElements = [];
    // Determine mode
    const activePlayer = getActivePlayer();
    if (activePlayer) {
      const savedMode = localStorage.getItem(`player_${activePlayer}_gameMode`);
      if (savedMode === 'waveChallenge') {
        this.selectedMode = 'waveChallenge';
      }
    }

    // Load and sort players
    this.loadAndSortPlayers(this.selectedMode);

    // Title
    this.scene.add
      .text(280, 40, 'Alien', {
        fontSize: '36px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    this.scene.add
      .text(365, 35, '×', {
        fontSize: '150px',
        color: '#ff0000',
        fontFamily: 'Kalam',
      })
      .setOrigin(0.5);
    this.scene.add
      .text(495, 40, 'Defender', {
        fontSize: '36px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);

    // Leaderboard title
    this.scene.add
      .text(400, 85, 'Leaderboard', {
        fontSize: '24px',
        color: '#ffff00',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);

    // Scroll container
    this.scrollContainer = this.scene.add
      .container(400, this.containerY)
      .setDepth(1);

    this.updatePlayerButtons();

    // Scroll to active player
    if (activePlayer) {
      const index = this.sortedPlayers.findIndex(
        (p) => p.name === activePlayer,
      );
      if (index >= 0) {
        this.scrollOffset = Math.max(
          0,
          Math.min(index - 2, this.sortedPlayers.length - this.maxVisible),
        );
        this.updatePlayerButtons();
      }
    }

    // Add button
    const addBtn = this.scene.add
      .rectangle(150, 580, 170, 20, 0x0066cc)
      .setInteractive()
      .on('pointerdown', () => this.onAddPlayer());
    this.scene.add
      .text(150, 580, '+ Add New Player', {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    this.focusableElements.push({
      obj: addBtn,
      type: 'add',
      action: () => this.onAddPlayer(),
      originalColor: 0x0066cc,
    });

    // About button
    const aboutBtn = this.scene.add
      .rectangle(320, 580, 140, 20, 0x333333)
      .setInteractive()
      .on('pointerdown', () => this.onShowAbout());
    this.scene.add
      .text(320, 580, 'About', {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    this.focusableElements.push({
      obj: aboutBtn,
      type: 'button',
      action: () => this.onShowAbout(),
      originalColor: 0x333333,
    });

    // Manage button
    const manageBtn = this.scene.add
      .rectangle(480, 580, 140, 20, 0x333333)
      .setInteractive()
      .on('pointerdown', () => this.onShowManage());
    this.scene.add
      .text(480, 580, 'Manage', {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'Orbitron',
      })
      .setOrigin(0.5);
    this.focusableElements.push({
      obj: manageBtn,
      type: 'button',
      action: () => this.onShowManage(),
      originalColor: 0x333333,
    });

    // Stats and start button if active player
    if (activePlayer) {
      const table = JSON.parse(
        localStorage.getItem(`player_${activePlayer}_competencyTable`)!,
      );
      const history = JSON.parse(
        localStorage.getItem(`player_${activePlayer}_answerHistory`) || '[]',
      );
      const mastery = calculateMastery(table, history);

      // Load saved game mode for this player
      const savedMode = localStorage.getItem(`player_${activePlayer}_gameMode`);
      if (savedMode === 'single' || savedMode === 'classic') {
        this.selectedMode = 'classic';
      } else if (savedMode === 'multi' || savedMode === 'waveChallenge') {
        this.selectedMode = 'waveChallenge';
      }

      // Reload leaderboard with the correct mode
      this.loadAndSortPlayers(this.selectedMode);

      this.scene.add
        .text(400, 405, `Player: ${activePlayer}`, {
          fontSize: '18px',
          color: '#00ffff',
          fontFamily: 'Orbitron',
        })
        .setOrigin(0.5);
      this.scene.add
        .text(400, 430, `Mastery: ${mastery.masteryScore}%`, {
          fontSize: '20px',
          color: mastery.masteryScore >= 90 ? '#00ff00' : '#ffff00',
          fontFamily: 'Orbitron',
        })
        .setOrigin(0.5);

      // Mode selection
      this.scene.add
        .text(400, 480, 'Game Mode:', {
          fontSize: '18px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        })
        .setOrigin(0.5);

      const singleWaveBtn = this.scene.add
        .text(300, 515, 'Classic Mode', {
          fontSize: '16px',
          color: '#ffffff',
          backgroundColor:
            this.selectedMode === 'classic' ? '#006600' : '#333333',
          padding: { x: 15, y: 8 },
          fontFamily: 'Orbitron',
        })
        .setOrigin(0.5)
        .setInteractive()
        .on('pointerover', () =>
          singleWaveBtn.setStyle({ backgroundColor: '#00aa00' }),
        )
        .on('pointerout', () =>
          singleWaveBtn.setStyle({
            backgroundColor:
              this.selectedMode === 'classic' ? '#006600' : '#333333',
          }),
        )
        .on('pointerdown', () => this.selectMode('classic'));

      const multiWaveBtn = this.scene.add
        .text(500, 515, 'Wave Challenge', {
          fontSize: '16px',
          color: '#ffffff',
          backgroundColor:
            this.selectedMode === 'waveChallenge' ? '#006600' : '#333333',
          padding: { x: 15, y: 8 },
          fontFamily: 'Orbitron',
        })
        .setOrigin(0.5)
        .setInteractive()
        .on('pointerover', () =>
          multiWaveBtn.setStyle({ backgroundColor: '#00aa00' }),
        )
        .on('pointerout', () =>
          multiWaveBtn.setStyle({
            backgroundColor:
              this.selectedMode === 'waveChallenge' ? '#006600' : '#333333',
          }),
        )
        .on('pointerdown', () => this.selectMode('waveChallenge'));

      this.focusableElements.push({
        obj: singleWaveBtn,
        type: 'mode',
        action: () => this.selectMode('classic'),
        originalColor: this.selectedMode === 'classic' ? '#006600' : '#333333',
      });
      this.focusableElements.push({
        obj: multiWaveBtn,
        type: 'mode',
        action: () => this.selectMode('waveChallenge'),
        originalColor:
          this.selectedMode === 'waveChallenge' ? '#006600' : '#333333',
      });

      const startBtn = this.scene.add
        .rectangle(640, 580, 140, 20, 0x006600)
        .setInteractive()
        .on('pointerover', () => startBtn.setFillStyle(0x00aa00))
        .on('pointerout', () => startBtn.setFillStyle(0x006600))
        .on('pointerdown', () => this.onStartGame(this.selectedMode));

      this.scene.add
        .text(640, 580, 'Start Game', {
          fontSize: '16px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        })
        .setOrigin(0.5);

      this.focusableElements.push({
        obj: startBtn,
        type: 'start',
        action: () => this.onStartGame(this.selectedMode),
        originalColor: 0x006600,
      });
    } else {
      this.scene.add
        .text(400, 425, 'Create or select a player to begin', {
          fontSize: '18px',
          color: '#aaaaaa',
          fontFamily: 'Orbitron',
        })
        .setOrigin(0.5);
    }
  }

  private loadAndSortPlayers(mode: GameMode = 'classic') {
    const players = getPlayerList();
    this.sortedPlayers = players
      .map((name) => {
        const competencyKey = `player_${name}_competencyTable`;
        const historyKey = `player_${name}_answerHistory`;
        const highestKey = `player_${name}_highestMastery`;

        const competencies = JSON.parse(
          localStorage.getItem(competencyKey) || '[]',
        );
        const answerHistory = JSON.parse(
          localStorage.getItem(historyKey) || '[]',
        );
        const highestMastery = parseInt(
          localStorage.getItem(highestKey) || '0',
        );

        const mastery =
          competencies.length > 0
            ? calculateMastery(competencies, answerHistory)
            : { masteryScore: 0 };

        const playerBest = this.highScoreManager.getPlayerBest(name);
        const highestWaveScore = playerBest ? playerBest.score : 0;
        const highestWaveWaves = playerBest ? playerBest.wavesCompleted : 0;

        return {
          name,
          currentMastery: mastery.masteryScore,
          highestMastery,
          highestWaveScore,
          highestWaveWaves,
        };
      })
      .sort((a, b) => {
        if (mode === 'waveChallenge') {
          return b.highestWaveScore - a.highestWaveScore;
        } else {
          return b.currentMastery - a.currentMastery;
        }
      });
  }

  private updatePlayerButtons() {
    this.scrollContainer.removeAll(true);
    this.focusableElements = this.focusableElements.filter(
      (el) => el.type !== 'player',
    );

    const activePlayer = getActivePlayer();
    const visiblePlayers = this.sortedPlayers.slice(
      this.scrollOffset,
      this.scrollOffset + this.maxVisible,
    );
    visiblePlayers.forEach((player, i) => {
      const y = i * this.buttonHeight;
      const bg = this.scene.add
        .rectangle(
          0,
          y,
          500,
          this.buttonHeight - 5,
          player.name === activePlayer ? 0x00aa00 : 0x333333,
        )
        .setInteractive()
        .on('pointerdown', () => this.onSetActivePlayer(player.name));

      this.scrollContainer.add(bg);

      this.focusableElements.push({
        obj: bg,
        type: 'player',
        action: () => this.onSetActivePlayer(player.name),
        originalColor: player.name === activePlayer ? 0x00aa00 : 0x333333,
      });

      const nameText = this.scene.add
        .text(-230, y - 8, player.name, {
          fontSize: '18px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        })
        .setOrigin(0, 0.5);
      this.scrollContainer.add(nameText);

      let primaryText: string;
      let secondaryText: string;
      if (this.selectedMode === 'waveChallenge') {
        primaryText = `Highest Score: ${player.highestWaveScore.toLocaleString()}`;
        secondaryText = `Waves: ${player.highestWaveWaves}`;
      } else {
        primaryText = `Mastery Rank: ${player.currentMastery}%`;
        secondaryText = `Highest: ${player.highestMastery}%`;
      }

      const currentText = this.scene.add
        .text(20, y - 8, primaryText, {
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#ffff00',
          fontFamily: 'Orbitron',
        })
        .setOrigin(0, 0.5);
      this.scrollContainer.add(currentText);

      const highestText = this.scene.add
        .text(20, y + 7, secondaryText, {
          fontSize: '12px',
          color: '#cccccc',
          fontFamily: 'Orbitron',
        })
        .setOrigin(0, 0.5);
      this.scrollContainer.add(highestText);

      if (player.name === activePlayer) {
        const checkText = this.scene.add
          .text(230, y - 8, '✓', {
            fontSize: '20px',
            color: '#00ff00',
            fontFamily: 'Orbitron',
          })
          .setOrigin(1, 0.5);
        this.scrollContainer.add(checkText);
      }
    });
  }

  scrollUp() {
    if (this.scrollOffset > 0) {
      this.scrollOffset--;
      this.updatePlayerButtons();
    }
  }

  scrollDown() {
    if (this.scrollOffset < this.sortedPlayers.length - this.maxVisible) {
      this.scrollOffset++;
      this.updatePlayerButtons();
    }
  }

  pageUp() {
    this.scrollOffset = Math.max(0, this.scrollOffset - this.maxVisible);
    this.updatePlayerButtons();
  }

  pageDown() {
    this.scrollOffset = Math.min(
      Math.max(0, this.sortedPlayers.length - this.maxVisible),
      this.scrollOffset + this.maxVisible,
    );
    this.updatePlayerButtons();
  }

  getFocusableElements() {
    return this.focusableElements;
  }

  getPlayerCount(): number {
    return this.sortedPlayers.slice(
      this.scrollOffset,
      this.scrollOffset + this.maxVisible,
    ).length;
  }

  getMaxVisible(): number {
    return this.maxVisible;
  }

  getScrollOffset(): number {
    return this.scrollOffset;
  }

  setScrollOffset(offset: number): void {
    this.scrollOffset = offset;
    this.updatePlayerButtons();
  }

  private selectMode(mode: GameMode) {
    this.selectedMode = mode;

    // Save the selected mode to localStorage for the active player
    const activePlayer = getActivePlayer();
    if (activePlayer) {
      localStorage.setItem(`player_${activePlayer}_gameMode`, mode);
    }

    // Update button styles by finding and updating the mode buttons
    this.focusableElements.forEach((element) => {
      if (element.type === 'mode') {
        const textObj = element.obj as Phaser.GameObjects.Text;
        const isSelected =
          (textObj.text.includes('Classic') && mode === 'classic') ||
          (textObj.text.includes('Wave') && mode === 'waveChallenge');
        textObj.setStyle({
          backgroundColor: isSelected ? '#006600' : '#333333',
        });
        element.originalColor = isSelected ? '#006600' : '#333333';
      }
    });

    // Reload leaderboard with new mode
    this.loadAndSortPlayers(mode);
    this.updatePlayerButtons();
  }

  updateButtons(): void {
    this.updatePlayerButtons();
  }
}
