# 🎭 Playwright Test Suite – Portfolio Website

[![Playwright tests](https://github.com/Veronika181/PortfolioTests/actions/workflows/playwright.yml/badge.svg)](https://github.com/Veronika181/PortfolioTests/actions/workflows/playwright.yml)

![The portfolio website under test](docs/images/portfolio.png)

End-to-end test suite for my personal portfolio website:

👉 https://veronika181.github.io/

The suite checks functionality, navigation, content, links, accessibility, SEO, responsiveness and a performance budget
in **5 browser configurations** (Chrome, Firefox, Safari, Android, iPhone). It runs on every push and pull request
and **every morning against the live site**, so a broken link or a regression is caught before a recruiter sees it.

## 🧰 Tech stack

- [Playwright Test](https://playwright.dev) with **TypeScript**
- **Page Object Model** + custom Playwright **fixtures**
- **Data-driven tests** – expected content lives in one data file
- [axe-core](https://github.com/dequelabs/axe-core) for automated WCAG 2.1 A/AA checks
- **GitHub Actions** – browser matrix, daily scheduled run, HTML report as an artifact

## 📁 Project structure

```
PortfolioTests/
├─ data/
│  └─ portfolio.data.ts        # Expected content: navigation, jobs, skills, links, SEO
├─ fixtures/
│  └─ test.ts                  # Custom fixtures: opened page object, console error collector
├─ pages/
│  ├─ PortfolioPage.ts         # Page Object for the whole single-page site
│  └─ components/
│     └─ Header.ts             # Header: desktop + mobile (hamburger) navigation
├─ tests/
│  ├─ smoke.spec.ts            # @smoke – page loads, no JS errors, all sections present
│  ├─ navigation.spec.ts       # Menu links, active item, sticky header, mobile menu, skip link
│  ├─ content.spec.ts          # CV download, jobs, skills, projects, approach card, footer
│  ├─ contact.spec.ts          # E-mail / phone consistency, LinkedIn & GitHub, "Hire me" CTA
│  ├─ links.spec.ts            # Every local resource 200, anchors, rel="noopener", repos exist
│  ├─ accessibility.spec.ts    # axe-core scan, heading order, alt texts, reduced motion
│  ├─ seo.spec.ts              # Title, description, canonical, Open Graph image, manifest
│  ├─ responsive.spec.ts       # 320 px → 1920 px: no horizontal scroll, navigation reachable
│  └─ performance.spec.ts      # Load time, page weight and image size budget
├─ playwright.config.ts
└─ .github/workflows/playwright.yml
```

## 🐞 Bugs this suite found on the live site

| Area | Finding | Fix |
| --- | --- | --- |
| Accessibility | CV button had `aria-label="Download CV"` while showing *"Download My CV"* – screen readers and voice control used a different name than the visible one (WCAG 2.5.3) | Removed the mismatching label |
| Safari | Jump to **Contact** stopped short on iPhone – lazy-loaded logos without `height` expanded the page while it was scrolling | Added `width` + `height` to every image |
| Accessibility | With *reduced motion* enabled, WebKit briefly faded text in from black (contrast ≈ 1:1) because of a `transition-duration: 0.01ms` override | Transitions are now disabled with `transition: none` |
| SEO | Meta description was 176 characters – Google cuts it at about 160 | Shortened to 145 |

Earlier checks on the same site found a broken CV link (404), a JavaScript syntax error that disabled the mobile menu
and 7.6 MB of unoptimised images.

## ▶️ Running the tests

```bash
git clone https://github.com/Veronika181/PortfolioTests.git
cd PortfolioTests
npm ci
npx playwright install
```

| Command | What it does |
| --- | --- |
| `npx playwright test` | All tests in all 5 browser configurations |
| `npm run test:smoke` | Only the `@smoke` tests |
| `npm run test:chromium` | Desktop + mobile Chrome only (fastest) |
| `npm run test:headed` | Watch the tests run in a visible browser |
| `npm run test:ui` | Playwright UI mode |
| `npm run report` | Open the last HTML report |
| `npm run lint` | TypeScript type check |

Test another environment (local copy, preview deployment) with `BASE_URL`:

```bash
# macOS / Linux
BASE_URL=http://localhost:8080/ npx playwright test
# Windows PowerShell
$env:BASE_URL="http://localhost:8080/"; npx playwright test
```

## 🧭 Design decisions

- **One source of truth for content.** When the website changes on purpose, only `data/portfolio.data.ts` is updated.
- **Browser-independent checks run once.** HTTP status, SEO metadata and the performance budget run only in desktop Chromium;
  UI behaviour runs everywhere.
- **Layout-aware page objects.** `Header.navigateTo()` opens the hamburger menu automatically on viewports ≤ 768 px,
  so the same navigation tests run on desktop and mobile.
- **No fixed waits.** Only web-first assertions (`toBeVisible`, `toBeInViewport`, …) – no `waitForTimeout`.
- **Bot-protected sites** (LinkedIn, Postman) block automated requests, so their links are verified by format, not by status code.
- **Failures are easy to debug.** Traces, screenshots and videos are kept for failed tests; the axe report and resource sizes are attached to the HTML report.
