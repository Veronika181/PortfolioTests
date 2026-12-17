/**
 * Expected content of the portfolio website.
 * When the website changes on purpose, update this file – not the tests.
 */

export const owner = {
  name: 'Veronika Ondrušová',
  role: 'QA Engineer',
  email: 'veronika.obrtelova@seznam.cz',
  phone: '+420604163329',
  cvFile: 'CV-Veronika-Ondrusova.pdf',
} as const;

export const navigation = [
  { label: 'About', sectionId: 'about', heading: /About\s+Me/ },
  { label: 'Work Experience', sectionId: 'jobs', heading: /Work\s+Experience/ },
  { label: 'Skills', sectionId: 'skills', heading: /Skills/ },
  { label: 'Testing Stories', sectionId: 'stories', heading: /Testing\s+Stories/ },
  { label: 'Selected Projects', sectionId: 'projects', heading: /Selected\s+Projects/ },
  { label: 'Contact', sectionId: 'contact', heading: /Contact\s+Me/ },
] as const;

export const jobs = [
  { title: 'QA Engineer – O2 IT Services', period: /November 2024 – Present/ },
  { title: 'QA Manual Specialist – Creditas Bank', period: /December 2023 – March 2024/ },
  { title: 'GIS / Land Office Specialist – State Land Office CZ', period: /2021/ },
] as const;

export const skills = [
  'Selenium WebDriver (Java)',
  'Playwright',
  'Java',
  'Page Object Model',
  'API Testing (REST Assured, Postman)',
  'CI/CD (Jenkins)',
  'Manual Testing & Bug Reporting (JIRA)',
] as const;

export const projectCategories = ['Test Automation', 'API Testing & Tools', 'Web Development'] as const;

/** Courses listed in the Education section. */
export const education = ['Czechitas – Digital Academy: Software Testing', 'PyLadies Ostrava'] as const;

/** Testing stories: each one links to the code that proves it. */
export const testingStories = [
  { question: 'Does this website still work this morning?', repository: 'https://github.com/Veronika181/PortfolioTests' },
  { question: 'Does an instant payment of 100,000.01 EUR really get rejected?', repository: 'https://github.com/Veronika181/payment-api-tests' },
  { question: 'Do the English pages speak English to a screen reader?', repository: 'https://github.com/Veronika181/manual-testing-edalnice' },
  { question: 'Can one car pay twice for the same days?', repository: 'https://github.com/Veronika181/manual-testing-edalnice' },
  { question: 'How do you test an answer that is never the same twice?', repository: 'https://github.com/Veronika181/claude-test-assistant' },
] as const;

export const socialLinks = {
  linkedin: /linkedin\.com\/in\/veronika-ondrusova/,
  github: /github\.com\/veronika181/i,
} as const;

/** GitHub repositories the portfolio links to – checked to make sure none of them is deleted or private. */
export const linkedRepositories = [
  'AutomationTesting_OwnProject',
  'Playwright_project',
  '--Calorie-calculator-app--',
  'Weather-app',
  'PortfolioTests',
  'payment-api-tests',
  'selenium-java-edalnice',
  'claude-test-assistant',
  'rest-assured-api-tests',
  'postman-api-tests',
] as const;

export const seo = {
  titlePattern: /QA Engineer/,
  canonical: 'https://veronika181.github.io/',
  ogImage: 'https://veronika181.github.io/images/og-image.jpg',
} as const;

/** Hosts that block automated requests (return 999/403 to bots) – their links are checked by format only. */
export const botProtectedHosts = ['linkedin.com', 'postman.com', 'czechitas.cz'] as const;
