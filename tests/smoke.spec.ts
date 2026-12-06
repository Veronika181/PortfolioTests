import { test, expect } from '../fixtures/test';
import { navigation, owner, seo } from '../data/portfolio.data';

test.describe('Smoke', { tag: '@smoke' }, () => {
  test('page loads with the correct title and main heading', async ({ page, portfolio }) => {
    await expect(page).toHaveTitle(seo.titlePattern);
    await expect(portfolio.heading).toHaveText(owner.role);
    await expect(portfolio.header.logo).toHaveText(owner.name);
  });

  test('page loads without JavaScript or console errors', async ({ portfolio, consoleErrors }) => {
    await expect(portfolio.footer).toBeAttached();
    expect(consoleErrors).toEqual([]);
  });

  test('all main sections are present', async ({ portfolio }) => {
    for (const { sectionId, heading } of navigation) {
      await expect.soft(portfolio.sectionTitle(sectionId), `section #${sectionId}`).toHaveText(heading);
    }
  });

  test('hero shows the profile photo and call-to-action buttons', async ({ portfolio }) => {
    await expect(portfolio.profileImage).toBeVisible();
    await expect(portfolio.profileImage).toHaveAttribute('alt', owner.name);
    await expect(portfolio.hireMeButton).toBeVisible();
    await expect(portfolio.downloadCvButton).toBeVisible();
  });
});
