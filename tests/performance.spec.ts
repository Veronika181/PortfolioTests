import { test, expect, onlyOnce } from '../fixtures/test';

/**
 * Lightweight performance budget – catches regressions such as a 3 MB image
 * being committed again. Thresholds are generous to stay stable on CI runners.
 */
const budget = {
  domContentLoadedMs: 3_000,
  loadMs: 6_000,
  totalTransferKb: 1_500,
  largestImageKb: 300,
};

test.describe('Performance budget', () => {
  test.beforeEach(() => {
    test.skip(onlyOnce(test.info().project.name), 'Measured once, in desktop Chromium');
  });

  test('page loads within the time budget', async ({ page }) => {
    await page.goto('./', { waitUntil: 'load' });

    const timing = await page.evaluate(() => {
      const [nav] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
      return { domContentLoaded: nav.domContentLoadedEventEnd, load: nav.loadEventEnd };
    });
    await test.info().attach('timing.json', { body: JSON.stringify(timing, null, 2), contentType: 'application/json' });

    expect(timing.domContentLoaded).toBeLessThan(budget.domContentLoadedMs);
    expect(timing.load).toBeLessThan(budget.loadMs);
  });

  test('page weight and image sizes stay within budget', async ({ page }) => {
    await page.goto('./', { waitUntil: 'load' });
    // Lazy-loaded images are fetched only when scrolled into view.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    });
    await page.waitForLoadState('networkidle');

    const resources = await page.evaluate(() =>
      (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).map((r) => ({
        name: r.name,
        type: r.initiatorType,
        kb: Math.round((r.encodedBodySize || r.transferSize) / 1024),
      })),
    );
    await test.info().attach('resources.json', { body: JSON.stringify(resources, null, 2), contentType: 'application/json' });

    const totalKb = resources.reduce((sum, r) => sum + r.kb, 0);
    expect(totalKb, 'total page weight (kB)').toBeLessThan(budget.totalTransferKb);

    const heavyImages = resources.filter((r) => r.type === 'img' && r.kb > budget.largestImageKb);
    expect(heavyImages, `images over ${budget.largestImageKb} kB`).toEqual([]);
  });
});
