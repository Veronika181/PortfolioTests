import { test, expect, onlyOnce } from '../fixtures/test';
import { seo } from '../data/portfolio.data';

test.describe('SEO and sharing', () => {
  test.beforeEach(() => {
    test.skip(onlyOnce(test.info().project.name), 'Metadata does not depend on the browser');
  });

  test('has a meaningful title and description', async ({ page, portfolio: _ }) => {
    await expect(page).toHaveTitle(seo.titlePattern);

    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length ?? 0).toBeGreaterThanOrEqual(70);
    expect(description?.length ?? 0).toBeLessThanOrEqual(170);
  });

  test('canonical URL points to the live site', async ({ page, portfolio: _ }) => {
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', seo.canonical);
  });

  test('social preview image is absolute, 1200×630 and reachable', async ({ page, request, portfolio: _ }) => {
    const meta = (property: string) => page.locator(`meta[property="${property}"]`);

    await expect(meta('og:title')).toHaveAttribute('content', /.+/);
    await expect(meta('og:description')).toHaveAttribute('content', /.+/);
    await expect(meta('og:image')).toHaveAttribute('content', seo.ogImage);
    await expect(meta('og:image:width')).toHaveAttribute('content', '1200');
    await expect(meta('og:image:height')).toHaveAttribute('content', '630');

    const image = await request.get(seo.ogImage);
    expect(image.status()).toBe(200);
    expect(image.headers()['content-type']).toMatch(/^image\//);
  });

  test('web app manifest is valid and its icons exist', async ({ page, request, baseURL, portfolio: _ }) => {
    const href = await page.locator('link[rel="manifest"]').getAttribute('href');
    const manifestUrl = new URL(href!, baseURL);

    const response = await request.get(manifestUrl.href);
    expect(response.status()).toBe(200);
    const manifest = await response.json();

    expect(manifest.name).toBeTruthy();
    expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
    for (const icon of manifest.icons) {
      const iconResponse = await request.get(new URL(icon.src, manifestUrl).href);
      expect.soft(iconResponse.status(), icon.src).toBe(200);
    }
  });
});
