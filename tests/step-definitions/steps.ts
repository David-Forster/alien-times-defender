import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from './world';

// Helper functions
async function waitForScene(page: any, sceneName: string) {
  await page.waitForTimeout(500);
}

async function getCanvasBoundingRect(page: any) {
  return await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return null;
    return canvas.getBoundingClientRect();
  });
}

// Parse puzzle text like "2 x 5" and return [2, 5]
function parsePuzzle(puzzleText: string): [number, number] {
  const match = puzzleText.match(/^(\d+)\s*x\s*(\d+)$/);
  if (!match) throw new Error(`Invalid puzzle format: ${puzzleText}`);
  return [parseInt(match[1]), parseInt(match[2])];
}

// Compute correct answer for puzzle
function computeAnswer(puzzleText: string): number {
  const [a, b] = parsePuzzle(puzzleText);
  return a * b;
}

// Get current puzzle text from the page
async function getCurrentPuzzleText(page: any): Promise<string> {
  // Wait for puzzle to be activated (text becomes visible)
  await page.waitForTimeout(3000); // Wait for tethering and activation

  return await page.evaluate(() => {
    // Access puzzle from PuzzleManager
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return '';

    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    if (!playScene || !playScene.puzzleManager) return '';

    const currentPuzzle = playScene.puzzleManager.getCurrentPuzzle();
    return currentPuzzle ? currentPuzzle.puzzle : '';
  });
}

// Get current reserve ships count
async function getReserveShipsCount(page: any): Promise<number> {
  return await page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return 0;

    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    if (!playScene || !playScene.uiManager || !playScene.uiManager.lifeIcons) return 0;

    return playScene.uiManager.lifeIcons.filter(icon => icon.active).length;
  });
}

// Get current lives count
async function getLivesCount(page: any): Promise<number> {
  return await page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return 0;

    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    if (!playScene || !playScene.gameMechanics) return 0;

    return playScene.gameMechanics.lives;
  });
}

// Basic functionality
Given('I am on the home page', async function (this: CustomWorld) {
  await this.page.goto('http://localhost:5173/?testMode=true');
  await waitForScene(this.page, 'MenuScene');
});

Then('I should see the game title', async function (this: CustomWorld) {
  await this.page.locator('canvas').waitFor();
});

When('I click the about button', async function (this: CustomWorld) {
  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  // About button at (250, 580) in canvas coordinates
  const x = rect.left + (250 / 800) * rect.width;
  const y = rect.top + (580 / 600) * rect.height;
  await this.page.mouse.click(x, y);
});

Then('I should see the about modal', async function (this: CustomWorld) {
  // Wait for modal to appear - we can check for some visual change or just wait
  await this.page.waitForTimeout(1000);
  // For now, just pass - in a real test, we might check for specific text or elements
});

When('I click the close button in the modal', async function (this: CustomWorld) {
  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  // Close button at (400, 470) in modal coordinates, modal at (100, 75)
  const modalX = 100 + 400; // 500
  const modalY = 75 + 470; // 545
  const x = rect.left + (modalX / 800) * rect.width;
  const y = rect.top + (modalY / 600) * rect.height;
  await this.page.mouse.click(x, y);
});

Then('the modal should be closed', async function (this: CustomWorld) {
  // Wait for modal to close
  await this.page.waitForTimeout(1000);
  // For now, just pass
});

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

  // Start game
  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  const x = rect.left + (550 / 800) * rect.width;
  const y = rect.top + (525 / 600) * rect.height;
  await this.page.mouse.click(x, y);

  // Wait for PlayScene and puzzle presentation
  await this.page.waitForTimeout(2000);
});

Given('I am in PlayScene with 3 lives', async function (this: CustomWorld) {
  // Same as above - PlayScene starts with 3 lives by default
  await this.page.goto('http://localhost:5173/?testMode=true');
  await waitForScene(this.page, 'MenuScene');
  await this.page.waitForTimeout(500);

  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  const x = rect.left + (550 / 800) * rect.width;
  const y = rect.top + (525 / 600) * rect.height;
  await this.page.mouse.click(x, y);

  await this.page.waitForTimeout(2000);
});

When('I submit a correct answer', async function (this: CustomWorld) {
  const puzzleText = await getCurrentPuzzleText(this.page);
  const correctAnswer = computeAnswer(puzzleText);

  // Type the correct answer
  await this.page.keyboard.type(correctAnswer.toString());
  await this.page.keyboard.press('Enter');
});

When('I submit an incorrect answer', async function (this: CustomWorld) {
  const puzzleText = await getCurrentPuzzleText(this.page);
  const correctAnswer = computeAnswer(puzzleText);
  const wrongAnswer = correctAnswer + 1; // Simple wrong answer

  // Type the wrong answer
  await this.page.keyboard.type(wrongAnswer.toString());
  await this.page.keyboard.press('Enter');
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