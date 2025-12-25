// Helper functions for step definitions

// Wait for scene to load
export async function waitForScene(page: any, sceneName: string) {
  // Wait for page to load
  await page.waitForSelector('body', { timeout: 5000 });
  // Wait for canvas to appear
  await page.waitForSelector('canvas', { timeout: 5000 });
  await page.waitForTimeout(500);
}

// Get canvas bounding rect
export async function getCanvasBoundingRect(page: any) {
  return await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return null;
    return canvas.getBoundingClientRect();
  });
}

// Parse puzzle text like "2 x 5" and return [2, 5]
export function parsePuzzle(puzzleText: string): [number, number] {
  const match = puzzleText.match(/^(\d+)\s*x\s*(\d+)$/);
  if (!match) throw new Error(`Invalid puzzle format: ${puzzleText}`);
  return [parseInt(match[1]), parseInt(match[2])];
}

// Compute correct answer for puzzle
export function computeAnswer(puzzleText: string): number {
  const [a, b] = parsePuzzle(puzzleText);
  return a * b;
}

// Get current puzzle text from the page
export async function getCurrentPuzzleText(page: any): Promise<string> {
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
export async function getReserveShipsCount(page: any): Promise<number> {
  return await page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return 0;

    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    if (!playScene || !playScene.uiManager || !playScene.uiManager.reserveShips) return 0;

    return playScene.uiManager.reserveShips.length;
  });
}

// Get current lives count
export async function getLivesCount(page: any): Promise<number> {
  return await page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return 0;

    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    if (!playScene || !playScene.gameMechanics) return 0;

    return playScene.gameMechanics.lives;
  });
}

// Get current wave number
export async function getCurrentWave(page: any): Promise<number> {
  return await page.evaluate(() => {
    const waveManager = (window as any).waveManager;
    if (!waveManager) return 0;

    return waveManager.currentWave;
  });
}

// Get total score
export async function getTotalScore(page: any): Promise<number> {
  return await page.evaluate(() => {
    const scoringManager = (window as any).scoringManager;
    if (!scoringManager) return 0;

    return scoringManager.getTotalScore();
  });
}

// Get wave progress
export async function getWaveProgress(page: any): Promise<{ completed: number; required: number }> {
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
export async function isWaveComplete(page: any): Promise<boolean> {
  return await page.evaluate(() => {
    const waveManager = (window as any).waveManager;
    if (!waveManager) return false;

    return waveManager.isWaveComplete();
  });
}

// Get high score leaderboard
export async function getHighScores(page: any): Promise<any[]> {
  return await page.evaluate(() => {
    const game = (window as any).game;
    if (!game || !game.scene || !game.scene.scenes) return [];

    const playScene = game.scene.scenes.find((s: any) => s.scene.key === 'PlayScene');
    if (!playScene || !playScene.highScoreManager) return [];

    return playScene.highScoreManager.getTopScores();
  });
}

// Get competency table
export async function getCompetencyTable(page: any): Promise<any[]> {
  return await page.evaluate(() => {
    const playerName = 'testPlayer'; // Default test player name
    const key = `player_${playerName}_competencyTable`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [];
  });
}

// Click button helper functions for e2e tests
// Positions are relative to 800x600 canvas

export async function clickMenuButton(page: any, buttonName: string) {
  const rect = await getCanvasBoundingRect(page);
  if (!rect) throw new Error('Canvas not found');

  let xRatio: number, yRatio: number;

  switch (buttonName) {
    case 'classicMode':
      xRatio = 300 / 800;
      yRatio = 515 / 600;
      break;
    case 'waveChallenge':
      xRatio = 500 / 800;
      yRatio = 515 / 600;
      break;
    case 'startGame':
      xRatio = 640 / 800;
      yRatio = 580 / 600;
      break;
    case 'addPlayer':
      xRatio = 150 / 800;
      yRatio = 580 / 600;
      break;
    case 'about':
      xRatio = 320 / 800;
      yRatio = 580 / 600;
      break;
    case 'manage':
      xRatio = 480 / 800;
      yRatio = 580 / 600;
      break;
    default:
      throw new Error(`Unknown menu button: ${buttonName}`);
  }

  const x = rect.left + xRatio * rect.width;
  const y = rect.top + yRatio * rect.height;
  await page.mouse.click(x, y);
}

export async function clickSummaryButton(page: any, buttonName: string) {
  const rect = await getCanvasBoundingRect(page);
  if (!rect) throw new Error('Canvas not found');

  let xRatio: number, yRatio: number;

  switch (buttonName) {
    case 'playAgain':
      xRatio = 400 / 800;
      yRatio = 420 / 600; // Approximate position
      break;
    case 'backToMenu':
      xRatio = 400 / 800;
      yRatio = 480 / 600; // Approximate position
      break;
    default:
      throw new Error(`Unknown summary button: ${buttonName}`);
  }

  const x = rect.left + xRatio * rect.width;
  const y = rect.top + yRatio * rect.height;
  await page.mouse.click(x, y);
}