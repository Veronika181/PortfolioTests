import { test, expect } from '../fixtures/test';
import { jobs, owner, projectCategories, skills, testingStories, education } from '../data/portfolio.data';

test.describe('Content', () => {
  test('CV downloads as a PDF', async ({ page, portfolio, browserName, isMobile }) => {
    test.skip(isMobile || browserName === 'webkit', 'Download events are reliable only in desktop Chromium and Firefox');

    const downloadPromise = page.waitForEvent('download');
    await portfolio.downloadCvButton.click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe(owner.cvFile);
  });

  test('work experience lists every job in reverse chronological order', async ({ portfolio }) => {
    await expect(portfolio.jobItems).toHaveCount(jobs.length);

    for (const [index, job] of jobs.entries()) {
      const item = portfolio.jobItems.nth(index);
      await expect.soft(item.getByRole('heading')).toHaveText(job.title);
      await expect.soft(item).toContainText(job.period);
    }
  });

  test('every job shows its company logo', async ({ portfolio }) => {
    const logos = portfolio.jobItems.locator('img');
    await expect(logos).toHaveCount(jobs.length);
    for (const logo of await logos.all()) {
      await logo.scrollIntoViewIfNeeded();
      await expect(logo).toHaveJSProperty('complete', true);
      expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    }
  });

  test('skills section lists the core automation skills', async ({ portfolio }) => {
    for (const skill of skills) {
      await expect.soft(portfolio.skillsSection.getByText(skill, { exact: true })).toBeVisible();
    }
  });

  test('projects are grouped into categories and each has a code or demo link', async ({ portfolio }) => {
    for (const category of projectCategories) {
      await expect.soft(portfolio.projectCategory(category), category).toBeVisible();
    }

    const count = await portfolio.projectItems.count();
    expect(count).toBeGreaterThanOrEqual(8);
    for (let i = 0; i < count; i++) {
      const item = portfolio.projectItems.nth(i);
      await expect.soft(item.getByRole('heading', { level: 4 })).not.toBeEmpty();
      await expect.soft(item.getByRole('link').first()).toHaveAttribute('href', /^https:\/\//);
    }
  });

  test('every testing story links to the code that proves it', async ({ portfolio }) => {
    await expect(portfolio.stories).toHaveCount(testingStories.length);
    for (const story of testingStories) {
      const card = portfolio.story(story.question);
      await expect.soft(card, story.question).toBeVisible();
      await expect.soft(card.locator(`a[href^="${story.repository}"]`).first()).toBeVisible();
    }
  });

  test('education lists the testing and programming courses', async ({ portfolio }) => {
    await expect(portfolio.educationItems).toHaveCount(education.length);
    for (const course of education) {
      await expect.soft(portfolio.educationItems.getByRole('heading', { name: course, exact: true })).toBeVisible();
    }
  });

  test('links that open a new tab say so to screen readers', async ({ page, portfolio }) => {
    const links = page.locator('#projects a[target="_blank"], #stories a[target="_blank"]');
    expect(await links.count()).toBeGreaterThan(0);
    for (const label of await links.evaluateAll((els) => els.map((el) => el.getAttribute('aria-label') ?? ''))) {
      expect.soft(label).toMatch(/ – .+ \(opens in a new tab\)$/);
    }
  });

  test('footer shows the copyright for the current year', async ({ portfolio }) => {
    const year = new Date().getFullYear();
    await expect(portfolio.footer).toContainText(`© ${year} ${owner.name}`);
  });
});
