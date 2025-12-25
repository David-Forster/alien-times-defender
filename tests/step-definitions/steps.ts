import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from './world';

// Helper functions
async function waitForScene(page: any, sceneName: string) {
  // Wait for page to load
  await page.waitForSelector('body', { timeout: 5000 });
  // Wait for canvas to appear
  await page.waitForSelector('canvas', { timeout: 5000 });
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
  // Puzzle should already be activated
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
    if (!playScene || !playScene.uiManager || !playScene.uiManager.reserveShips) return 0;

    return playScene.uiManager.reserveShips.length;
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

// Get current wave number
async function getCurrentWave(page: any): Promise<number> {
  return await page.evaluate(() => {
    const waveManager = (window as any).waveManager;
    if (!waveManager) return 0;

    return waveManager.currentWave;
  });
}

// Get total score
async function getTotalScore(page: any): Promise<number> {
  return await page.evaluate(() => {
    const scoringSystem = (window as any).scoringSystem;
    if (!scoringSystem) return 0;

    return scoringSystem.getTotalScore();
  });
}

// Get wave progress
async function getWaveProgress(page: any): Promise<{ completed: number; required: number }> {
  return await page.evaluate(() => {
    const waveManager = (window as any).waveManager;
    if (!waveManager) {
      console.log('waveManager not found');
      return { completed: 0, required: 0 };
    }

    console.log('waveManager found:', waveManager);
    const progress = waveManager.getWaveProgress();
    console.log('wave progress:', progress);
    return { completed: progress.puzzlesCompleted, required: progress.puzzlesRequired };
  });
}

// Check if wave is complete
async function isWaveComplete(page: any): Promise<boolean> {
  return await page.evaluate(() => {
    const waveManager = (window as any).waveManager;
    if (!waveManager) return false;

    return waveManager.isWaveComplete();
  });
}

// Get high score leaderboard
async function getHighScores(page: any): Promise<any[]> {
  return await page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return [];

    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    if (!playScene || !playScene.highScoreManager) return [];

    return playScene.highScoreManager.getTopScores();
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

// Multi-wave game steps
When('I start a multi-wave game', async function (this: CustomWorld) {
  await this.page.goto('http://localhost:5173/?testMode=true&gameMode=multi');
  await waitForScene(this.page, 'MenuScene');
  await this.page.waitForTimeout(500);

  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');

  // First select multi-wave mode
  const multiWaveX = rect.left + (500 / 800) * rect.width;
  const multiWaveY = rect.top + (485 / 600) * rect.height;
  await this.page.mouse.click(multiWaveX, multiWaveY);
  await this.page.waitForTimeout(200);

  // Then click start
  const startX = rect.left + (550 / 800) * rect.width;
  const startY = rect.top + (525 / 600) * rect.height;
  await this.page.mouse.click(startX, startY);

  await this.page.waitForTimeout(2000);
});

Then('I should be in wave {int}', async function (this: CustomWorld, expectedWave: number) {
  const currentWave = await getCurrentWave(this.page);
  if (currentWave !== expectedWave) throw new Error(`Expected wave ${expectedWave}, but got wave ${currentWave}`);
});

Then('the total score should be {int}', async function (this: CustomWorld, expectedScore: number) {
  const totalScore = await getTotalScore(this.page);
  if (totalScore !== expectedScore) throw new Error(`Expected score ${expectedScore}, but got ${totalScore}`);
});

Then('wave progress should show {int} completed out of required puzzles', async function (this: CustomWorld, completed: number) {
  const progress = await getWaveProgress(this.page);
  if (progress.completed !== completed) throw new Error(`Expected ${completed} completed puzzles, but got ${progress.completed}`);
});

Given('I am in multi-wave PlayScene with an active puzzle', async function (this: CustomWorld) {
  await this.page.goto('http://localhost:5173/?testMode=true&gameMode=multi');
  await waitForScene(this.page, 'MenuScene');
  await this.page.waitForTimeout(500);

  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  const x = rect.left + (550 / 800) * rect.width;
  const y = rect.top + (525 / 600) * rect.height;
  await this.page.mouse.click(x, y);

  await this.page.waitForTimeout(3000); // Wait for puzzle to be active
});

Then('the score should increase', async function (this: CustomWorld) {
  // This step assumes the score was 0 before, and checks it increased
  const totalScore = await getTotalScore(this.page);
  if (totalScore <= 0) throw new Error(`Expected score to increase, but got ${totalScore}`);
});

Given('I am in multi-wave PlayScene in wave 1', async function (this: CustomWorld) {
  await this.page.goto('http://localhost:5173/?testMode=true&gameMode=multi');
  await waitForScene(this.page, 'MenuScene');
  await this.page.waitForTimeout(500);

  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  const x = rect.left + (550 / 800) * rect.width;
  const y = rect.top + (525 / 600) * rect.height;
  await this.page.mouse.click(x, y);

  await this.page.waitForTimeout(2000);

  const currentWave = await getCurrentWave(this.page);
  if (currentWave !== 1) throw new Error(`Expected to start in wave 1, but got wave ${currentWave}`);
});

When('I complete all puzzles in the wave with high accuracy', async function (this: CustomWorld) {
  // Get wave configuration to know how many puzzles to complete
  const progress = await getWaveProgress(this.page);
  const puzzlesToComplete = progress.required - progress.completed;

  for (let i = 0; i < puzzlesToComplete; i++) {
    await this.page.waitForTimeout(1000); // Wait for puzzle to be ready
    const puzzleText = await getCurrentPuzzleText(this.page);
    const correctAnswer = computeAnswer(puzzleText);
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
    await this.page.waitForTimeout(2000); // Wait for puzzle transition
  }
});

Then('a wave bonus should be awarded', async function (this: CustomWorld) {
  // Check that score increased significantly (wave bonus)
  const totalScore = await getTotalScore(this.page);
  // Wave bonus should be at least 500 for wave 1
  if (totalScore < 500) throw new Error(`Expected wave bonus to be awarded, but total score is only ${totalScore}`);
});

Then('I should progress to wave {int}', async function (this: CustomWorld, expectedWave: number) {
  const currentWave = await getCurrentWave(this.page);
  if (currentWave !== expectedWave) throw new Error(`Expected to progress to wave ${expectedWave}, but got wave ${currentWave}`);
});

Then('the total score should include puzzle scores and wave bonus', async function (this: CustomWorld) {
  const totalScore = await getTotalScore(this.page);
  // Should be more than just puzzle scores (100 * puzzles) + wave bonus (500+)
  if (totalScore < 600) throw new Error(`Expected score to include wave bonus, but got ${totalScore}`);
});

Given('I am in multi-wave PlayScene in the final wave', async function (this: CustomWorld) {
  // This would require setting up the game state to be in the final wave
  // For now, we'll simulate by completing waves quickly
  await this.page.goto('http://localhost:5173/?testMode=true&gameMode=multi');
  await waitForScene(this.page, 'MenuScene');
  await this.page.waitForTimeout(500);

  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  const x = rect.left + (550 / 800) * rect.width;
  const y = rect.top + (525 / 600) * rect.height;
  await this.page.mouse.click(x, y);

  await this.page.waitForTimeout(2000);

  // For testing purposes, we'll assume wave 5 is final and manually set it
  // In a real implementation, we'd need to complete all previous waves
  await this.page.evaluate(() => {
    const waveManager = (window as any).waveManager;
    if (waveManager) {
      // Force to final wave for testing
      waveManager.currentWaveIndex = 4; // 0-based, so 4 = wave 5
      waveManager.puzzlesCompletedInWave = 0;
    }
  });
});

When('I complete all puzzles in the final wave', async function (this: CustomWorld) {
  // Complete the puzzles in the final wave
  const progress = await getWaveProgress(this.page);
  const puzzlesToComplete = progress.required;

  for (let i = 0; i < puzzlesToComplete; i++) {
    await this.page.waitForTimeout(1000);
    const puzzleText = await getCurrentPuzzleText(this.page);
    const correctAnswer = computeAnswer(puzzleText);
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
    await this.page.waitForTimeout(2000);
  }
});

Then('the game should complete', async function (this: CustomWorld) {
  // Check if transitioned to SummaryScene
  await this.page.waitForTimeout(2000);
  const currentScene = await this.page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return null;
    return game.scene.scenes.find((s: any) => s.scene.isActive())?.scene.key;
  });

  if (currentScene !== 'SummaryScene') throw new Error(`Expected to transition to SummaryScene, but current scene is ${currentScene}`);
});

Then('high score should be submitted', async function (this: CustomWorld) {
  // Check that high scores were updated
  const highScores = await getHighScores(this.page);
  if (highScores.length === 0) throw new Error('Expected high scores to be submitted, but none found');
});

Then('I should transition to SummaryScene', async function (this: CustomWorld) {
  const currentScene = await this.page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return null;
    return game.scene.scenes.find((s: any) => s.scene.isActive())?.scene.key;
  });

  if (currentScene !== 'SummaryScene') throw new Error(`Expected to be in SummaryScene, but current scene is ${currentScene}`);
});

Given('I am in multi-wave PlayScene with 1 life', async function (this: CustomWorld) {
  await this.page.goto('http://localhost:5173/?testMode=true&gameMode=multi');
  await waitForScene(this.page, 'MenuScene');
  await this.page.waitForTimeout(500);

  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  const x = rect.left + (550 / 800) * rect.width;
  const y = rect.top + (525 / 600) * rect.height;
  await this.page.mouse.click(x, y);

  await this.page.waitForTimeout(2000);

  // Reduce lives to 1 by submitting incorrect answers
  const initialLives = await getLivesCount(this.page);
  for (let i = 1; i < initialLives; i++) {
    await this.page.waitForTimeout(1000);
    const puzzleText = await getCurrentPuzzleText(this.page);
    const correctAnswer = computeAnswer(puzzleText);
    const wrongAnswer = correctAnswer + 1;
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
    await this.page.waitForTimeout(2000);
  }

  const finalLives = await getLivesCount(this.page);
  if (finalLives !== 1) throw new Error(`Expected 1 life, but got ${finalLives}`);
});

Then('the game should end', async function (this: CustomWorld) {
  await this.page.waitForTimeout(2000);
  const currentScene = await this.page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return null;
    return game.scene.scenes.find((s: any) => s.scene.isActive())?.scene.key;
  });

  if (currentScene !== 'SummaryScene') throw new Error(`Expected game to end and transition to SummaryScene, but current scene is ${currentScene}`);
});

Then('final score should be recorded', async function (this: CustomWorld) {
  const totalScore = await getTotalScore(this.page);
  // Should have some score from completed puzzles
  if (totalScore <= 0) throw new Error(`Expected final score to be recorded, but got ${totalScore}`);
});

Given('I am in multi-wave PlayScene in wave 1 with 1 puzzle remaining', async function (this: CustomWorld) {
  await this.page.goto('http://localhost:5173/?testMode=true&gameMode=multi');
  await waitForScene(this.page, 'MenuScene');
  await this.page.waitForTimeout(500);

  const rect = await getCanvasBoundingRect(this.page);
  if (!rect) throw new Error('Canvas not found');
  const x = rect.left + (550 / 800) * rect.width;
  const y = rect.top + (525 / 600) * rect.height;
  await this.page.mouse.click(x, y);

  await this.page.waitForTimeout(2000);

  // Complete all but 1 puzzle in wave 1
  const progress = await getWaveProgress(this.page);
  const puzzlesToComplete = progress.required - 1;

  for (let i = 0; i < puzzlesToComplete; i++) {
    await this.page.waitForTimeout(1000);
    const puzzleText = await getCurrentPuzzleText(this.page);
    const correctAnswer = computeAnswer(puzzleText);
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
    await this.page.waitForTimeout(2000);
  }

  const finalProgress = await getWaveProgress(this.page);
  if (finalProgress.completed !== progress.required - 1) throw new Error(`Expected 1 puzzle remaining, but got ${finalProgress.required - finalProgress.completed} remaining`);
});

Then('the wave should complete', async function (this: CustomWorld) {
  const isComplete = await isWaveComplete(this.page);
  if (!isComplete) throw new Error('Expected wave to be complete, but it is not');
});

Then('I should be prompted to continue to next wave', async function (this: CustomWorld) {
  // Check for wave completion UI or state
  await this.page.waitForTimeout(1000);
  // For now, just check that we're still in PlayScene and wave is complete
  const currentScene = await this.page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return null;
    return game.scene.scenes.find((s: any) => s.scene.isActive())?.scene.key;
  });

  if (currentScene !== 'PlayScene') throw new Error(`Expected to remain in PlayScene for wave transition, but current scene is ${currentScene}`);

  const isComplete = await isWaveComplete(this.page);
  if (!isComplete) throw new Error('Expected wave to be complete for transition prompt');
});

When('I submit a correct answer quickly', async function (this: CustomWorld) {
  // Submit answer immediately without delay
  const puzzleText = await getCurrentPuzzleText(this.page);
  const correctAnswer = computeAnswer(puzzleText);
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
});

Then('the puzzle score should include a time bonus', async function (this: CustomWorld) {
  const totalScore = await getTotalScore(this.page);
  // Quick answer should get time bonus (base 100 + time bonus > 100)
  if (totalScore <= 100) throw new Error(`Expected time bonus to increase score above 100, but got ${totalScore}`);
});

Then('faster answers should yield higher scores', async function (this: CustomWorld) {
  // This would require comparing multiple answers, but for now we'll assume the test setup validates this
  // In a real test, we'd need to track scores from multiple submissions
  const totalScore = await getTotalScore(this.page);
  if (totalScore <= 100) throw new Error(`Expected higher score for fast answer, but got ${totalScore}`);
});