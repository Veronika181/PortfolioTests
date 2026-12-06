import { test, expect, onlyOnce } from '../fixtures/test';
import { botProtectedHosts, linkedRepositories } from '../data/portfolio.data';

test.describe('Links and resources', () => {
  test('every local link and resource returns 200', async ({ portfolio, request, baseURL }) => {
    test.skip(onlyOnce(test.info().project.name), 'Server responses do not depend on the browser');

    const urls = await portfolio.localResourceUrls();
    expect(urls.length).toBeGreaterThan(10);

    for (const url of urls) {
      const response = await request.get(new URL(url, baseURL).href);
      expect.soft(response.status(), url).toBe(200);
    }
  });

  test('every in-page anchor points to an existing element', async ({ page, portfolio: _ }) => {
    const missing = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href^="#"]'), (a) => a.getAttribute('href')!)
        .filter((href) => href.length > 1 && !document.querySelector(href)),
    );
    expect(missing).toEqual([]);
  });

  test('no link points to an empty "#" placeholder', async ({ page, portfolio: _ }) => {
    // The logo is the only link allowed to use "#" (back to top).
    const placeholders = await page.locator('a[href="#"]:not(.nav__logo)').count();
    expect(placeholders).toBe(0);
  });

  test('external links open in a new tab with rel="noopener"', async ({ portfolio }) => {
    const unsafe = (await portfolio.externalLinks()).filter(
      (link) => link.target === '_blank' && !link.rel.includes('noopener'),
    );
    expect(unsafe).toEqual([]);
  });

  test('linked GitHub repositories exist and are public', async ({ portfolio, request }) => {
    test.skip(onlyOnce(test.info().project.name), 'Server responses do not depend on the browser');

    const hrefs = (await portfolio.externalLinks()).map((link) => link.href);
    for (const repository of linkedRepositories) {
      const url = `https://github.com/Veronika181/${repository}`;
      expect.soft(hrefs.some((href) => href.toLowerCase().startsWith(url.toLowerCase())), `${repository} is linked`).toBe(true);

      const response = await request.get(url);
      expect.soft(response.status(), url).toBe(200);
    }
  });

  test('external live demos respond', { tag: '@external' }, async ({ portfolio, request }) => {
    test.skip(onlyOnce(test.info().project.name), 'Server responses do not depend on the browser');

    const demos = (await portfolio.externalLinks())
      .map((link) => link.href)
      .filter((href) => !href.includes('github.com') && !botProtectedHosts.some((host) => href.includes(host)));

    for (const url of [...new Set(demos)]) {
      const response = await request.get(url, { failOnStatusCode: false, maxRedirects: 5 });
      expect.soft(response.status(), url).toBeLessThan(400);
    }
  });
});
