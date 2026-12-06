import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../fixtures/test';

test.describe('Accessibility', () => {
  test('no serious or critical WCAG 2.1 A/AA violations', async ({ page }) => {
    // Sections fade in from opacity 0 – check the final state, not the animation.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const blocking = results.violations
      .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
      .map((v) => `${v.id} (${v.nodes.length}×): ${v.help} → ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`);

    await test.info().attach('axe-results.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });
    expect(blocking).toEqual([]);
  });

  test('page has exactly one h1 and no skipped heading levels', async ({ page, portfolio: _ }) => {
    const levels = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll((headings) =>
      headings.map((h) => Number(h.tagName[1])),
    );

    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    const skipped = levels.filter((level, i) => i > 0 && level > levels[i - 1] + 1);
    expect(skipped).toEqual([]);
  });

  test('every image has alt text', async ({ page, portfolio: _ }) => {
    await expect(page.locator('img:not([alt])')).toHaveCount(0);
  });

  test('icon-only links have an accessible name', async ({ page, portfolio: _ }) => {
    const unnamed = await page.locator('a').evaluateAll((links) =>
      links
        .filter((a) => !(a.textContent ?? '').trim() && !a.getAttribute('aria-label') && !a.querySelector('img[alt]:not([alt=""])'))
        .map((a) => a.getAttribute('href')),
    );
    expect(unnamed).toEqual([]);
  });

  test('page language is set', async ({ page, portfolio: _ }) => {
    await expect(page.locator('html')).toHaveAttribute('lang', /^[a-z]{2}/);
  });

  test('content is visible immediately when the user prefers reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');

    await expect(page.locator('#about')).toHaveCSS('opacity', '1');
  });
});
