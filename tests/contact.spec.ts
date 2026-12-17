import { test, expect } from '../fixtures/test';
import { owner, socialLinks } from '../data/portfolio.data';

test.describe('Contact', () => {
  test('all e-mail links use one address', async ({ page, portfolio: _ }) => {
    const addresses = await page
      .locator('a[href^="mailto:"]')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')!.replace('mailto:', '').split('?')[0]));

    expect(addresses.length).toBeGreaterThan(0);
    expect(new Set(addresses)).toEqual(new Set([owner.email]));
  });

  test('"Send Email" prefills a subject', async ({ portfolio }) => {
    const sendEmail = portfolio.contactSection.getByRole('link', { name: 'Send Email' });
    const href = await sendEmail.getAttribute('href');

    expect(href).toMatch(new RegExp(`^mailto:${owner.email}\\?`));
    expect(new URL(href!).searchParams.get('subject')).toBeTruthy();
  });

  test('hero offers e-mail next to the social icons', async ({ portfolio }) => {
    await expect(portfolio.socialIcons.filter({ has: portfolio.socialIcons.page().getByAltText('Email icon') })).toHaveAttribute('href', `mailto:${owner.email}`);
  });

  test('"Copy" puts the e-mail address on the clipboard', async ({ page, portfolio, browserName }) => {
    if (browserName === 'chromium') await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    const copy = portfolio.contactSection.getByRole('button', { name: 'Copy email address' });

    await copy.click();

    // Where the clipboard is blocked, the page selects the address and tells the user to press Ctrl+C.
    await expect(page.getByRole('status')).toHaveText(/copied|Ctrl\+C/);
    if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(owner.email);
  });

  test('phone links dial the same number', async ({ page, portfolio: _ }) => {
    const numbers = await page.locator('a[href^="tel:"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')));

    expect(numbers.length).toBeGreaterThan(0);
    expect(new Set(numbers)).toEqual(new Set([`tel:${owner.phone}`]));
  });

  test('LinkedIn and GitHub profiles are linked', async ({ portfolio }) => {
    await expect(portfolio.socialIcons.filter({ has: portfolio.socialIcons.page().getByAltText('LinkedIn logo') })).toHaveAttribute('href', socialLinks.linkedin);
    await expect(portfolio.socialIcons.filter({ has: portfolio.socialIcons.page().getByAltText('GitHub logo') })).toHaveAttribute('href', socialLinks.github);
    await expect(portfolio.contactSection.getByRole('link', { name: 'Message on LinkedIn' })).toHaveAttribute('href', socialLinks.linkedin);
  });

  test('"Hire Me for QA" scrolls to the contact section', async ({ page, portfolio }) => {
    await portfolio.hireMeButton.click();

    await expect(page).toHaveURL(/#contact$/);
    await expect(portfolio.sectionTitle('contact')).toBeInViewport();
  });
});
