/**
 * Defines the interface for input handling, managing user input, keyboard controls, and puzzle interactions.
 * Ensures type safety for input-related operations and game controls.
 */
import Phaser from 'phaser';
import { PuzzleManager } from '../managers/PuzzleManager';
import { IUIManager } from './IUIManager';
import { IGameMechanics } from './IGameMechanics';
import { SoundManager } from '../managers/SoundManager';
import { IWaveManager } from '../managers/WaveManager';
import { IScoringManager } from './IScoringManager';

export interface IInputHandler {
  scene: Phaser.Scene;
  puzzleManager: PuzzleManager;
  uiManager: IUIManager;
  gameMechanics: IGameMechanics;
  soundManager: SoundManager;
  waveManager: IWaveManager;
  scoringManager: IScoringManager;
  answer: string;
  startTime: number;
  keyA: Phaser.Input.Keyboard.Key;
  keyD: Phaser.Input.Keyboard.Key;

  setupInput(): void;
  removeInput(): void;
  startTimerAfterActivation(): void;
  handleKey(event: KeyboardEvent): void;
  moveGunshipLeft(): void;
  moveGunshipRight(): void;
  update(): void;
  submitAnswer(): void;
  onTimeout(): void;
  nextPuzzle(): void;
  presentPuzzle(): void;
  reset(): void;
}
