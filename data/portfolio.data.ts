/**
 * Expected content of the portfolio website.
 * When the website changes on purpose, update this file – not the tests.
 */

export const owner = {
  name: 'Veronika Ondrušová',
  role: 'QA Automation Engineer',
  email: 'veronika.obrtelova@seznam.cz',
  phone: '+420604163329',
  cvFile: 'CV-Veronika-Ondrusova.pdf',
} as const;

export const navigation = [
  { label: 'About', sectionId: 'about', heading: /About\s+Me/ },
  { label: 'Work Experience', sectionId: 'jobs', heading: /Work\s+Experience/ },
  { label: 'Skills', sectionId: 'skills', heading: /Skills/ },
  { label: 'Selected Projects', sectionId: 'projects', heading: /Selected\s+Projects/ },
  { label: 'Contact', sectionId: 'contact', heading: /Contact\s+Me/ },
] as const;

export const jobs = [
  { title: 'QA Automation Engineer – O2 IT Services', period: /November 2024 – Present/ },
  { title: 'QA Manual Specialist – Creditas Bank', period: /December 2023 – March 2024/ },
  { title: 'Clerk – State Land Office CZ', period: /2021/ },
] as const;

export const skills = [
  'Selenium WebDriver (Java)',
  'Playwright',
  'Java',
  'Page Object Model',
  'API Testing (Postman)',
  'CI/CD (Jenkins, GitHub Actions)',
] as const;

export const projectCategories = ['Test Automation', 'Web Development', 'APIs & Tools', 'Courses & Education'] as const;

export const socialLinks = {
  linkedin: /linkedin\.com\/in\/veronika-obrtelov/,
  github: /github\.com\/veronika181/i,
} as const;

/** GitHub repositories the portfolio links to – checked to make sure none of them is deleted or private. */
export const linkedRepositories = [
  'AutomationTesting_OwnProject',
  'Playwright_project',
  '--Calorie-calculator-app--',
  'Weather-app',
  'Veronika_portfolio_website.github.io',
  'Postman-Challenge',
  'API-Postman',
] as const;

export const seo = {
  titlePattern: /QA Automation Engineer/,
  canonical: 'https://veronika181.github.io/Veronika_portfolio_website.github.io/',
  ogImage: 'https://veronika181.github.io/Veronika_portfolio_website.github.io/images/og-image.jpg',
} as const;

/** Hosts that block automated requests (return 999/403 to bots) – their links are checked by format only. */
export const botProtectedHosts = ['linkedin.com', 'postman.com', 'czechitas.cz'] as const;
