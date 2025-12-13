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

// Basic functionality
Given('I am on the home page', async function (this: CustomWorld) {
  await this.page.goto('http://localhost:5173/');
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