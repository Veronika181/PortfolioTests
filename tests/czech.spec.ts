import AxeBuilder from '@axe-core/playwright';
import { test, expect, onlyOnce } from '../fixtures/test';
import { czech, owner } from '../data/portfolio.data';
import { PortfolioPage } from '../pages/PortfolioPage';

test.describe('Czech version', () => {
  test('language switch leads to Czech and back', async ({ page, portfolio: _ }) => {
    await page.getByRole('link', { name: 'CZ, Czech version' }).click();
    await expect(page).toHaveURL(/\/cs\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'cs');

    await page.getByRole('link', { name: 'EN, anglická verze' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('shows Czech sections, jobs and the Czech CV first', async ({ page, consoleErrors }) => {
    await page.goto(czech.path);
    const portfolio = new PortfolioPage(page);

    await expect(portfolio.heading).toHaveText(owner.role);
    for (const [id, title] of Object.entries(czech.sections)) {
      await expect.soft(portfolio.sectionTitle(id)).toHaveText(title);
    }
    await expect(portfolio.jobItems.getByRole('heading', { level: 3 })).toHaveText([...czech.jobs]);
    await expect(portfolio.downloadCvButton).toHaveAttribute('href', `../${czech.cvFile}`);
    expect(consoleErrors).toEqual([]);
  });

  test('copy button answers in Czech', async ({ page, browserName }) => {
    if (browserName === 'chromium') await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(czech.path);

    await page.getByRole('button', { name: 'Kopírovat e-mailovou adresu' }).click();
    await expect(page.getByRole('status')).toHaveText(/zkopírovaná|Ctrl\+C/);
  });

  test('links to the same external pages as the English version', async ({ page, portfolio }) => {
    const english = (await portfolio.externalLinks()).map((link) => link.href);
    await page.goto(czech.path);

    expect((await portfolio.externalLinks()).map((link) => link.href)).toEqual(english);
  });

  test('every local link and resource returns 200', async ({ page, request }) => {
    test.skip(onlyOnce(test.info().project.name), 'Server responses do not depend on the browser');
    await page.goto(czech.path);

    const urls = await new PortfolioPage(page).localResourceUrls();
    expect(urls.length).toBeGreaterThan(10);
    for (const url of urls) {
      const response = await request.get(new URL(url, page.url()).href);
      expect.soft(response.status(), url).toBe(200);
    }
  });

  test('both versions point search engines to each other', async ({ page }) => {
    test.skip(onlyOnce(test.info().project.name), 'Metadata does not depend on the browser');
    for (const path of ['./', czech.path]) {
      await page.goto(path);
      await expect.soft(page.locator('link[rel="alternate"][hreflang="cs"]')).toHaveAttribute('href', czech.canonical);
      await expect.soft(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', 'https://veronika181.github.io/');
    }
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', czech.canonical);
  });

  for (const width of [320, 375, 768, 800, 1024, 1440]) {
    test(`no horizontal scroll at ${width}px`, async ({ page }) => {
      test.skip(onlyOnce(test.info().project.name), 'Viewport checks run once, in desktop Chromium');
      await page.setViewportSize({ width, height: 800 });
      await page.goto(czech.path);
      expect(await new PortfolioPage(page).horizontalOverflow()).toBeLessThanOrEqual(0);
    });
  }

  test('no serious or critical accessibility violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(czech.path);

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
  });
});
