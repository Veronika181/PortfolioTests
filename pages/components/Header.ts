import { expect, type Locator, type Page } from '@playwright/test';

/** Mobile navigation is used up to this viewport width (matches the site's CSS breakpoint). */
export const MOBILE_BREAKPOINT = 768;

export class Header {
  readonly root: Locator;
  readonly logo: Locator;
  readonly menuToggle: Locator;
  readonly menu: Locator;
  readonly skipLink: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator('#header');
    this.logo = this.root.locator('.nav__logo');
    this.menuToggle = page.getByRole('button', { name: 'Menu' });
    this.menu = page.locator('#nav-menu');
    this.skipLink = page.getByRole('link', { name: 'Skip to content' });
  }

  link(label: string): Locator {
    return this.menu.getByRole('link', { name: label, exact: true });
  }

  isMobileLayout(): boolean {
    const width = this.page.viewportSize()?.width ?? 1280;
    return width <= MOBILE_BREAKPOINT;
  }

  async openMenu(): Promise<void> {
    // Under heavy load the click can land before script.js has attached its
    // handler, so retry the click until the menu reports itself as open.
    await expect(async () => {
      if ((await this.menuToggle.getAttribute('aria-expanded')) !== 'true') {
        await this.menuToggle.click();
      }
      await expect(this.menuToggle).toHaveAttribute('aria-expanded', 'true', { timeout: 1_000 });
    }).toPass();
    await expect(this.menu).toBeVisible();
  }

  async closeMenuWithEscape(): Promise<void> {
    await this.page.keyboard.press('Escape');
    await expect(this.menuToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(this.menu).toBeHidden();
  }

  /** Clicks a navigation item – opens the hamburger menu first on mobile layouts. */
  async navigateTo(label: string): Promise<void> {
    if (this.isMobileLayout()) await this.openMenu();
    await this.link(label).click();
  }
}
