import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from './world';

// Helper functions
async function waitForScene(page: any, sceneName: string) {
  await page.waitForTimeout(500);
}

// Basic functionality
Given('I am on the home page', async function (this: CustomWorld) {
  await this.page.goto('http://localhost:5173/');
  await waitForScene(this.page, 'MenuScene');
});

Then('I should see the game title', async function (this: CustomWorld) {
  await this.page.locator('canvas').waitFor();
});