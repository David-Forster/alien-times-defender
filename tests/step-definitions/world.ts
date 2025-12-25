import { setWorldConstructor, World, BeforeAll, AfterAll, Before, After } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, chromium } from '@playwright/test';

let browser: Browser;
let context: BrowserContext;

BeforeAll(async function () {
  browser = await chromium.launch({ headless: false });
  context = await browser.newContext();
});

AfterAll(async function () {
  await browser.close();
});

export class CustomWorld extends World {
  page!: Page;

  constructor(options: any) {
    super(options);
  }
}

Before(async function (this: CustomWorld) {
  this.page = await context.newPage();
});

After(async function (this: CustomWorld) {
  await this.page.close();
});

setWorldConstructor(CustomWorld);