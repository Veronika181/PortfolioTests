import { expect, type Locator, type Page } from '@playwright/test';
import { Header } from './components/Header';

/**
 * Page Object for the single-page portfolio.
 * Sections are exposed as locators; behaviour that spans sections lives in methods.
 */
export class PortfolioPage {
  readonly header: Header;

  readonly main: Locator;
  readonly heading: Locator;
  readonly heroText: Locator;
  readonly profileImage: Locator;
  readonly hireMeButton: Locator;
  readonly downloadCvButton: Locator;
  readonly socialIcons: Locator;

  readonly aboutSection: Locator;
  readonly approach: Locator;
  readonly stories: Locator;
  readonly educationItems: Locator;
  readonly jobsSection: Locator;
  readonly jobItems: Locator;
  readonly skillsSection: Locator;
  readonly projectsSection: Locator;
  readonly projectItems: Locator;
  readonly contactSection: Locator;
  readonly footer: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);

    this.main = page.locator('#main');
    this.heading = page.getByRole('heading', { level: 1 });
    this.heroText = page.locator('#homeText');
    this.profileImage = page.locator('.home__image');
    this.hireMeButton = page.getByRole('link', { name: 'Hire Me for QA' });
    this.downloadCvButton = page.locator('.home__actions a[download]');
    this.socialIcons = page.locator('.social-icons a');

    this.aboutSection = page.locator('#about');
    this.approach = page.locator('#approach');
    this.stories = page.locator('#stories .story');
    this.educationItems = page.locator('#education .education__item');
    this.jobsSection = page.locator('#jobs');
    this.jobItems = this.jobsSection.locator('.jobs__item');
    this.skillsSection = page.locator('#skills');
    this.projectsSection = page.locator('#projects');
    this.projectItems = this.projectsSection.locator('.projects__item');
    this.contactSection = page.locator('#contact');
    this.footer = page.locator('footer');
  }

  async goto(): Promise<void> {
    await this.page.goto('./');
    await expect(this.heading).toBeVisible();
  }

  section(id: string): Locator {
    return this.page.locator(`section#${id}`);
  }

  sectionTitle(id: string): Locator {
    return this.section(id).locator('.section__title');
  }

  story(question: string): Locator {
    return this.stories.filter({ has: this.page.getByRole('heading', { name: question, exact: true }) });
  }

  projectCategory(name: string): Locator {
    return this.projectsSection
      .locator('.projects__category')
      .filter({ has: this.page.getByRole('heading', { name, exact: true }) });
  }

  /** Every URL the page loads from its own origin (links, images, stylesheets, scripts, manifest). */
  async localResourceUrls(): Promise<string[]> {
    return this.page.evaluate(() => {
      const values = [
        ...Array.from(document.querySelectorAll('a[href]'), (el) => el.getAttribute('href')),
        ...Array.from(document.querySelectorAll('img[src], script[src]'), (el) => el.getAttribute('src')),
        ...Array.from(document.querySelectorAll('link[href]'), (el) => el.getAttribute('href')),
      ];
      return [...new Set(values)]
        .filter((v): v is string => !!v)
        .filter((v) => !/^(https?:|mailto:|tel:|#|\/\/)/.test(v));
    });
  }

  async externalLinks(): Promise<{ href: string; rel: string; target: string }[]> {
    return this.page.locator('a[href^="http"]').evaluateAll((links) =>
      links.map((a) => ({
        href: (a as HTMLAnchorElement).href,
        rel: a.getAttribute('rel') ?? '',
        target: a.getAttribute('target') ?? '',
      })),
    );
  }

  async horizontalOverflow(): Promise<number> {
    return this.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  }
}
