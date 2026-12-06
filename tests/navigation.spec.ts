import { test, expect } from '../fixtures/test';
import { navigation } from '../data/portfolio.data';

test.describe('Navigation', () => {
  for (const { label, sectionId } of navigation) {
    test(`"${label}" scrolls to the #${sectionId} section`, async ({ page, portfolio }) => {
      await portfolio.header.navigateTo(label);

      await expect(page).toHaveURL(new RegExp(`#${sectionId}$`));
      await expect(portfolio.sectionTitle(sectionId)).toBeInViewport();
    });
  }

  test('fixed header stays visible after scrolling', async ({ page, portfolio }) => {
    await portfolio.contactSection.scrollIntoViewIfNeeded();
    await expect(portfolio.header.root).toBeInViewport();
    await expect(portfolio.header.root).toHaveClass(/scroll-header/);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(80);
  });

  test('active menu item follows the section on screen', async ({ portfolio }) => {
    test.skip(portfolio.header.isMobileLayout(), 'Menu items are hidden on mobile layouts');

    await portfolio.section('skills').scrollIntoViewIfNeeded();
    await portfolio.section('skills').evaluate((el) => window.scrollTo(0, (el as HTMLElement).offsetTop));
    await expect(portfolio.header.link('Skills')).toHaveClass(/active-link/);
    await expect(portfolio.header.link('About')).not.toHaveClass(/active-link/);
  });

  test('skip link is the first focusable element and jumps to main content', async ({ page, portfolio, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari does not focus links with Tab by default');
    test.skip(portfolio.header.isMobileLayout(), 'Keyboard navigation is a desktop scenario');

    await page.keyboard.press('Tab');
    await expect(portfolio.header.skipLink).toBeFocused();
    await expect(portfolio.header.skipLink).toBeInViewport();

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });
});

test.describe('Mobile menu', () => {
  test.beforeEach(({ portfolio }) => {
    test.skip(!portfolio.header.isMobileLayout(), 'Hamburger menu exists only on mobile layouts');
  });

  test('is closed by default', async ({ portfolio }) => {
    await expect(portfolio.header.menuToggle).toBeVisible();
    await expect(portfolio.header.menuToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(portfolio.header.menu).toBeHidden();
  });

  test('opens and closes with the toggle button', async ({ portfolio }) => {
    await portfolio.header.openMenu();
    for (const { label } of navigation) {
      await expect(portfolio.header.link(label)).toBeVisible();
    }

    await portfolio.header.menuToggle.click();
    await expect(portfolio.header.menu).toBeHidden();
    await expect(portfolio.header.menuToggle).toHaveAttribute('aria-expanded', 'false');
  });

  test('closes with the Escape key', async ({ portfolio }) => {
    await portfolio.header.openMenu();
    await portfolio.header.closeMenuWithEscape();
  });

  test('closes after choosing a menu item', async ({ portfolio }) => {
    await portfolio.header.navigateTo('Contact');

    await expect(portfolio.header.menu).toBeHidden();
    await expect(portfolio.header.menuToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(portfolio.sectionTitle('contact')).toBeInViewport();
  });
});
