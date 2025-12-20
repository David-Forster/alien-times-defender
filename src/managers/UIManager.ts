import Phaser from 'phaser';
import { SoundManager } from './SoundManager';
import { GameMechanics } from './GameMechanics';
import { PuzzleShipManager } from './PuzzleShipManager';
import { InputUIManager } from './InputUIManager';
import { FeedbackManager } from './FeedbackManager';

export class UIManager {
  scene: Phaser.Scene;
  puzzleShipManager: PuzzleShipManager;
  inputUIManager: InputUIManager;
  feedbackManager: FeedbackManager;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.puzzleShipManager = new PuzzleShipManager(scene);
    this.inputUIManager = new InputUIManager(scene);
    this.feedbackManager = new FeedbackManager(scene);
  }

  // Delegated methods
  launchBomb(x: number, y: number) {
    this.puzzleShipManager.launchBomb(x, y);
  }

  createAnimations() {
    this.puzzleShipManager.createAnimations();
  }

  createGunship() {
    this.puzzleShipManager.createGunship();
  }

  createProgress() {
    this.feedbackManager.createProgress();
  }

  createLives() {
    this.feedbackManager.createLives();
  }

  createReserveShips() {
    this.feedbackManager.createReserveShips();
  }

  presentPuzzle(puzzle: string, gameMechanics: GameMechanics, initialX: number = 400, initialY: number = 100, initialScale: number = 0.5, initialFontSize: string = '48px') {
    this.puzzleShipManager.presentPuzzle(puzzle, gameMechanics, initialX, initialY, initialScale, initialFontSize);
  }

  setInputText(text: string) {
    this.inputUIManager.setInputText(text);
  }

  startTimer(callback: () => void) {
    this.inputUIManager.startTimer(callback);
  }

  stopTimer() {
    this.inputUIManager.stopTimer();
  }

  updatePuzzleShipPosition(timerEvent: Phaser.Time.TimerEvent) {
    this.puzzleShipManager.updatePuzzleShipPosition(timerEvent);
  }

  activatePuzzleShip(soundManager: SoundManager) {
    this.puzzleShipManager.activatePuzzleShip(soundManager);
    this.inputUIManager.createInputUI();
    this.inputUIManager.createTimerBar();
  }

  isMissileCollidingWithForceField(missileX: number, missileY: number): boolean {
    return this.puzzleShipManager.isMissileCollidingWithForceField(missileX, missileY);
  }

  showFeedback(text: string, color: string, y: number = 0) {
    this.inputUIManager.hideInputUI();
    this.feedbackManager.showFeedback(text, color, y);
  }

  showDeltaText(delta: number, x: number, y: number) {
    this.feedbackManager.showDeltaText(delta, x, y);
  }

  updateProgress(current: number, total: number) {
    this.feedbackManager.updateProgress(current, total);
  }

  clearUI(soundManager: SoundManager) {
    this.puzzleShipManager.clearPuzzleShip(soundManager);
    this.inputUIManager.clearInputUI();
    this.feedbackManager.clearFeedback();
  }

  destroyLifeIcon(index: number) {
    this.feedbackManager.destroyLifeIcon(index);
  }

  stopPuzzleShipTween() {
    this.puzzleShipManager.stopPuzzleShipTween();
  }

  swoopPuzzleShip(onComplete: () => void) {
    this.puzzleShipManager.swoopPuzzleShip(onComplete);
  }

  updateTimerBarColor(color: string) {
    this.inputUIManager.updateTimerBarColor(color);
    this.puzzleShipManager.drawForceField(color === 'green' ? 0x00ff00 : color === 'yellow' ? 0xffff00 : color === 'orange' ? 0xffa500 : color === 'red' ? 0xff0000 : 0xffffff);
  }

  drawLightningBolt() {
    this.puzzleShipManager.drawLightningBolt();
  }

  collapseForceField() {
    this.puzzleShipManager.collapseForceField();
  }

  startWarning(soundManager: any) {
    this.inputUIManager.startWarning(soundManager);
  }
}