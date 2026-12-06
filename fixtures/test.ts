import { test as base, expect } from '@playwright/test';
import { PortfolioPage } from '../pages/PortfolioPage';

type Fixtures = {
  /** Portfolio page object, already opened. */
  portfolio: PortfolioPage;
  /** Console and page errors collected while the test runs. */
  consoleErrors: string[];
};

export const test = base.extend<Fixtures>({
  consoleErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await use(errors);
  },

  // Depends on consoleErrors so that errors are collected from the very first page load.
  portfolio: async ({ page, consoleErrors: _ }, use) => {
    const portfolio = new PortfolioPage(page);
    await portfolio.goto();
    await use(portfolio);
  },
});

/** Runs a test only once (in the desktop Chromium project) – for checks that do not depend on the browser. */
export function onlyOnce(projectName: string): boolean {
  return projectName !== 'chromium';
}

export { expect };
