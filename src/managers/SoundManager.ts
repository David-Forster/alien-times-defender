/**
 * SoundManager handles all audio assets and playback in the game.
 * It manages sound effects, background music, and warning beats for timing.
 * Key methods: preload(), create(), playWarningBeat().
 * Ensures proper audio initialization and user interaction for browser audio policies.
 */

import Phaser from 'phaser';

export class SoundManager {
  scene: Phaser.Scene;
  puzzlePresentationSound!: Phaser.Sound.BaseSound;
  correctAnswerSound!: Phaser.Sound.BaseSound;
  correctAnswerPostSound!: Phaser.Sound.BaseSound;
  incorrectAnswerSound!: Phaser.Sound.BaseSound;
  explosionSound!: Phaser.Sound.BaseSound;
  timerWarningSound!: Phaser.Sound.BaseSound;
  sessionEndSound!: Phaser.Sound.BaseSound;
  backgroundMusic!: Phaser.Sound.BaseSound;
  tetheredSound!: Phaser.Sound.BaseSound;
  gunshipMissileSound!: Phaser.Sound.BaseSound;
  laserSmallSound!: Phaser.Sound.BaseSound;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  preload() {
    this.scene.load.audio('puzzlePresentation', '/assets/doorOpen_000.ogg');
    this.scene.load.audio('correctAnswer', '/assets/laserRetro_000.ogg');
    this.scene.load.audio('gunshipMissile', '/assets/laserRetro_000.ogg');
    this.scene.load.audio(
      'correctAnswerPost',
      '/assets/explosionCrunch_000.ogg',
    );
    this.scene.load.audio('incorrectAnswer', '/assets/explosionCrunch_004.ogg');
    this.scene.load.audio('timerWarning', '/assets/impactMetal_003.ogg');
    this.scene.load.audio('sessionEnd', '/assets/doorClose_000.ogg');
    this.scene.load.audio('backgroundMusic', '/assets/ObservingTheStar.ogg');
    this.scene.load.audio(
      'tethered',
      '/assets/41815__noisecollector__tractorbeamlongsequence.wav',
    );
    this.scene.load.audio('laserSmall', '/assets/laserSmall_000.ogg');
  }

  create() {
    this.puzzlePresentationSound = this.scene.sound.add('puzzlePresentation', {
      volume: 0.5,
    });
    this.correctAnswerSound = this.scene.sound.add('correctAnswer', {
      volume: 0.2,
    });
    this.gunshipMissileSound = this.scene.sound.add('gunshipMissile', {
      volume: 0.2,
    });
    this.correctAnswerPostSound = this.scene.sound.add('correctAnswerPost', {
      volume: 0.5,
    });
    this.incorrectAnswerSound = this.scene.sound.add('incorrectAnswer', {
      volume: 0.5,
    });
    this.explosionSound = this.scene.sound.add('incorrectAnswer');
    this.timerWarningSound = this.scene.sound.add('timerWarning');
    this.sessionEndSound = this.scene.sound.add('sessionEnd');
    this.backgroundMusic = this.scene.sound.add('backgroundMusic');
    this.tetheredSound = this.scene.sound.add('tethered', {
      loop: true,
      volume: 0.1,
    });
    this.laserSmallSound = this.scene.sound.add('laserSmall', { volume: 0.2 });

    // Audio unlock on pointerdown
    this.scene.input.on('pointerdown', () => {
      if (this.scene.sound.locked) {
        this.scene.sound.unlock();
      }
    });

    if (!this.backgroundMusic.isPlaying) {
      this.backgroundMusic.play({ loop: true });
    }
  }

  playWarningBeat(remaining: number, warningStart: number, interval: number) {
    if (remaining <= 0) return;
    const progress = remaining / warningStart;
    const volume = 0.2 + 0.8 * (1 - progress);
    this.timerWarningSound.play({ volume });
    this.scene.time.addEvent({
      delay: interval,
      callback: () =>
        this.playWarningBeat(
          remaining - interval / 1000,
          warningStart,
          interval,
        ),
      callbackScope: this,
    });
  }
}
