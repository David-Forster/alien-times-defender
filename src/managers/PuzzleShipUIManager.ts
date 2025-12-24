/**
 * PuzzleShipUIManager provides a UI-focused interface for managing the puzzle ship.
 * It delegates operations to PuzzleShipManager while exposing necessary properties and methods.
 * Key methods: presentPuzzle(), activatePuzzleShip(), swoopPuzzleShip(), updateTimerBarColor().
 * Serves as a facade for puzzle ship UI interactions.
 */

import Phaser from 'phaser';
import { PuzzleShipManager } from './PuzzleShipManager';
import { IGameMechanics } from '../interfaces/IGameMechanics';
import { SoundManager } from './SoundManager';

export class PuzzleShipUIManager {
  private puzzleShipManager: PuzzleShipManager;

  constructor(scene: Phaser.Scene) {
    this.puzzleShipManager = new PuzzleShipManager(scene);
  }

  get gunship() {
    return this.puzzleShipManager.gunship;
  }
  get puzzleShip() {
    return this.puzzleShipManager.puzzleShip;
  }
  get isSwooping() {
    return this.puzzleShipManager.isSwooping;
  }
  set isSwooping(value: boolean) {
    this.puzzleShipManager.isSwooping = value;
  }
  get isActivated() {
    return this.puzzleShipManager.isActivated;
  }
  get lightningBolt() {
    return this.puzzleShipManager.lightningBolt;
  }

  launchBomb(x: number, y: number) {
    this.puzzleShipManager.launchBomb(x, y);
  }

  createAnimations() {
    this.puzzleShipManager.createAnimations();
  }

  createGunship() {
    this.puzzleShipManager.createGunship();
  }

  presentPuzzle(
    puzzle: string,
    gameMechanics: IGameMechanics,
    initialX: number = 400,
    initialY: number = 100,
    initialScale: number = 0.5,
    initialFontSize: string = '48px',
  ) {
    this.puzzleShipManager.presentPuzzle(
      puzzle,
      gameMechanics,
      initialX,
      initialY,
      initialScale,
      initialFontSize,
    );
  }

  updatePuzzleShipPosition(timerEvent: Phaser.Time.TimerEvent) {
    this.puzzleShipManager.updatePuzzleShipPosition(timerEvent);
  }

  activatePuzzleShip(soundManager: SoundManager, delay?: number) {
    this.puzzleShipManager.activatePuzzleShip(soundManager, delay);
  }

  isMissileCollidingWithForceField(
    missileX: number,
    missileY: number,
  ): boolean {
    return this.puzzleShipManager.isMissileCollidingWithForceField(
      missileX,
      missileY,
    );
  }

  stopPuzzleShipTween() {
    this.puzzleShipManager.stopPuzzleShipTween();
  }

  swoopPuzzleShip(onComplete: () => void) {
    this.puzzleShipManager.swoopPuzzleShip(onComplete);
  }

  updateTimerBarColor(color: string) {
    this.puzzleShipManager.drawForceField(
      color === 'green'
        ? 0x00ff00
        : color === 'yellow'
          ? 0xffff00
          : color === 'orange'
            ? 0xffa500
            : color === 'red'
              ? 0xff0000
              : 0xffffff,
    );
  }

  drawLightningBolt() {
    this.puzzleShipManager.drawLightningBolt();
  }

  collapseForceField() {
    this.puzzleShipManager.collapseForceField();
  }

  clearPuzzleShip(soundManager: SoundManager) {
    this.puzzleShipManager.clearPuzzleShip(soundManager);
  }
}
