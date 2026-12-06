import { test, expect, onlyOnce } from '../fixtures/test';
import { PortfolioPage } from '../pages/PortfolioPage';

const viewports = [
  { name: 'small phone', width: 320, height: 640 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'full HD', width: 1920, height: 1080 },
];

test.describe('Responsive layout', () => {
  test.beforeEach(() => {
    test.skip(onlyOnce(test.info().project.name), 'Viewport checks run once, in desktop Chromium');
  });

  for (const viewport of viewports) {
    test(`${viewport.name} (${viewport.width}px): no horizontal scroll, navigation reachable`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      const portfolio = new PortfolioPage(page);
      await portfolio.goto();

      expect(await portfolio.horizontalOverflow()).toBeLessThanOrEqual(0);
      await expect(portfolio.profileImage).toBeVisible();

      if (portfolio.header.isMobileLayout()) {
        await expect(portfolio.header.menuToggle).toBeVisible();
      } else {
        await expect(portfolio.header.menuToggle).toBeHidden();
        await expect(portfolio.header.link('Contact')).toBeVisible();
      }
    });
  }
});
