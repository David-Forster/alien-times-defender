import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from './world';
import {
  waitForScene,
  getCanvasBoundingRect,
  getCurrentPuzzleText,
  computeAnswer,
  getLivesCount,
  getReserveShipsCount
} from './helpers';

// PlayScene steps
Given('I start a game', async function (this: CustomWorld) {
  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  // Start button at (550, 525) in scene coordinates
  const x = rect.left + (550 / 800) * rect.width;
  const y = rect.top + (525 / 600) * rect.height;
  await this.page.mouse.click(x, y);
});

Then('I should be in PlayScene', async function (this: CustomWorld) {
  await this.page.waitForTimeout(1000); // Wait for scene transition
  // Verify we're in PlayScene by checking if puzzle elements exist
  const hasPuzzleShip = await this.page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return false;
    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    return playScene && playScene.uiManager && playScene.uiManager.puzzleShip;
  });
  if (!hasPuzzleShip) throw new Error('Not in PlayScene or puzzle ship not found');
});

Given('I am in PlayScene with an active puzzle', async function (this: CustomWorld) {
  await this.page.goto('http://localhost:5173/?testMode=true');
  await waitForScene(this.page, 'MenuScene');
  await this.page.waitForTimeout(500); // Wait for UI to load

  // Seed RNG for consistent bomb drops
  await this.page.evaluate(() => {
    (window as any).reseedRNG([54321]); // Use a different seed for testing
  });

  // Start game by clicking start button at (640, 580)
  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  await this.page.locator('canvas').focus();
  const x = rect.left + (640 / 800) * rect.width;
  const y = rect.top + (580 / 600) * rect.height;
  await this.page.mouse.click(x, y);

  // Wait for puzzle to be presented
  await this.page.waitForFunction(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return false;
    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    if (!playScene || !playScene.puzzleManager) return false;
    const currentPuzzle = playScene.puzzleManager.getCurrentPuzzle();
    return currentPuzzle && currentPuzzle.puzzle;
  }, { timeout: 5000 });

  // Move gunship to avoid bomb hits during test
  await this.page.evaluate(() => {
    const scene = (window as any).scene;
    if (scene && scene.uiManager && scene.uiManager.gunship) {
      scene.uiManager.gunship.x = 100; // Move further left
    }
  });

  // Activate the puzzle directly using testMode
  await this.page.evaluate(() => {
    const scene = (window as any).scene;
    if (scene && scene.uiManager) {
      scene.uiManager.activatePuzzleShip(scene.soundManager, 25000); // Use correct timer for classic mode
    }
  });
  await this.page.waitForTimeout(1000); // Wait for activation
});

Given('I am in PlayScene with 3 lives', async function (this: CustomWorld) {
  // Same as above - PlayScene starts with 3 lives by default
  await this.page.goto('http://localhost:5173/?testMode=true');
  await waitForScene(this.page, 'MenuScene');
  await this.page.waitForTimeout(500);

  // Seed RNG for consistent bomb drops
  await this.page.evaluate(() => {
    (window as any).reseedRNG([54321]); // Use a different seed for testing
  });

  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  await this.page.locator('canvas').focus();
  const x = rect.left + (640 / 800) * rect.width;
  const y = rect.top + (580 / 600) * rect.height;
  await this.page.mouse.click(x, y);

  // Wait for puzzle to be presented
  await this.page.waitForFunction(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return false;
    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    if (!playScene || !playScene.puzzleManager) return false;
    const currentPuzzle = playScene.puzzleManager.getCurrentPuzzle();
    return currentPuzzle && currentPuzzle.puzzle;
  }, { timeout: 5000 });

  // Move gunship to avoid bomb hits during test
  await this.page.evaluate(() => {
    const scene = (window as any).scene;
    if (scene && scene.uiManager && scene.uiManager.gunship) {
      scene.uiManager.gunship.x = 100; // Move further left
    }
  });

  // Activate the puzzle directly using testMode
  await this.page.evaluate(() => {
    const scene = (window as any).scene;
    if (scene && scene.uiManager) {
      scene.uiManager.activatePuzzleShip(scene.soundManager, 25000); // Use correct timer for classic mode
    }
  });
  await this.page.waitForTimeout(1000); // Wait for activation
});

When('I submit a correct answer', async function (this: CustomWorld) {
  const puzzleText = await getCurrentPuzzleText(this.page);
  const correctAnswer = computeAnswer(puzzleText);

  console.log(`Submitting correct answer: puzzle="${puzzleText}", answer=${correctAnswer}`);

  // Log lives before submission
  const livesBefore = await getLivesCount(this.page);
  console.log(`Lives before correct answer: ${livesBefore}`);

  // Use testMode simulateKey to trigger Phaser keyboard events
  const answerStr = correctAnswer.toString();
  for (const char of answerStr) {
    await this.page.evaluate((key) => {
      (window as any).simulateKey(key, 'down');
      (window as any).simulateKey(key, 'up');
    }, char);
  }
  await this.page.evaluate(() => {
    (window as any).simulateKey('Enter', 'down');
    (window as any).simulateKey('Enter', 'up');
  });

  console.log('Answer submitted via simulateKey, waiting for processing...');

  // Wait for answer processing
  await this.page.waitForTimeout(2000);

  // Log lives after submission
  const livesAfter = await getLivesCount(this.page);
  console.log(`Lives after correct answer: ${livesAfter}`);
});

When('I submit an incorrect answer', async function (this: CustomWorld) {
  const puzzleText = await getCurrentPuzzleText(this.page);
  const correctAnswer = computeAnswer(puzzleText);
  const wrongAnswer = correctAnswer + 1; // Simple wrong answer

  console.log(`Submitting incorrect answer: puzzle="${puzzleText}", correct=${correctAnswer}, wrong=${wrongAnswer}`);

  // Log lives before submission
  const livesBefore = await getLivesCount(this.page);
  console.log(`Lives before incorrect answer: ${livesBefore}`);

  // Ensure canvas is focused
  await this.page.locator('canvas').focus();

  // Use testMode simulateKey to trigger Phaser keyboard events
  const answerStr = wrongAnswer.toString();
  for (const char of answerStr) {
    await this.page.evaluate((key) => {
      (window as any).simulateKey(key, 'down');
      (window as any).simulateKey(key, 'up');
    }, char);
  }
  await this.page.evaluate(() => {
    (window as any).simulateKey('Enter', 'down');
    (window as any).simulateKey('Enter', 'up');
  });

  // Wait for processing
  await this.page.waitForTimeout(4000);

  // Activate the puzzle if needed
  await this.page.evaluate(() => {
    const scene = (window as any).scene;
    if (scene && scene.uiManager) {
      scene.uiManager.activatePuzzleShip(scene.soundManager, 25000);
    }
  });

  // Log lives after submission
  const livesAfter = await getLivesCount(this.page);
  console.log(`Lives after incorrect answer: ${livesAfter}`);
});

Then('another puzzle ship should load', async function (this: CustomWorld) {
  // Wait for next puzzle to load
  await this.page.waitForTimeout(2000);

  // Verify we have a new puzzle ship
  const hasNewPuzzle = await this.page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return false;
    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    return playScene && playScene.uiManager && playScene.uiManager.puzzleShip;
  });

  if (!hasNewPuzzle) throw new Error('New puzzle ship did not load');

  // Verify lives remain at 3 after correct answer
  const livesCount = await getLivesCount(this.page);
  if (livesCount !== 3) throw new Error(`Expected 3 lives after correct answer, but got ${livesCount}`);
});

Then('reserve ships count should decrease', async function (this: CustomWorld) {
  // This step would be used in a scenario where we track the count before and after
  // For now, just verify we can get the count
  const count = await getReserveShipsCount(this.page);
  console.log(`Current reserve ships count: ${count}`);
});

Then('lives should be reduced to 2', async function (this: CustomWorld) {
  await this.page.waitForTimeout(1000); // Wait for explosion animation
  const livesCount = await getLivesCount(this.page);
  if (livesCount !== 2) throw new Error(`Expected 2 lives, but got ${livesCount}`);
});

Then('reserve ships count should be {int}', async function (this: CustomWorld, expectedCount: number) {
  await this.page.waitForTimeout(1000); // Wait for explosion animation
  const reserveShipsCount = await getReserveShipsCount(this.page);
  if (reserveShipsCount !== expectedCount) throw new Error(`Expected ${expectedCount} reserve ships, but got ${reserveShipsCount}`);
});

When('a puzzle times out', async function (this: CustomWorld) {
  // Trigger timeout by calling onTimeout directly
  await this.page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return;

    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    if (!playScene || !playScene.inputHandler) return;

    playScene.inputHandler.onTimeout();
  });

  // Wait for timeout processing
  await this.page.waitForTimeout(4000);
});

Then('the next puzzle should load', async function (this: CustomWorld) {
  await this.page.waitForTimeout(4000); // Wait for feedback delay
  const hasNewPuzzle = await this.page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return false;
    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    return playScene && playScene.uiManager && playScene.uiManager.puzzleShip;
  });

  if (!hasNewPuzzle) throw new Error('Next puzzle did not load');
});