# StudentTools Hub

A complete, production-ready static website offering five free, private, browser-based academic tools for students:

1. **GPA Calculator** — semester and cumulative GPA with credit weighting, plus/minus grading, custom scales, pass/fail exclusions, and local save/load.
2. **Final Grade Calculator** — required final exam score, passing threshold comparison, weighted assignment categories, and points-based courses.
3. **APA Citation Generator** — APA 7th edition references and in-text citations for websites, books, journal articles, online news, magazines, and book chapters, with an editable, sortable, printable bibliography.
4. **Word Counter** — live word, character, sentence, and paragraph counts, reading and speaking time estimates, a word goal tracker, text cleanup, and an optional local draft.
5. **Study Schedule Generator** — a deadline-aware study timetable with subject colors, daily and weekly views, session editing, completion tracking, printing, and `.ics` calendar export.

Everything runs in the browser. There is no backend, database, user account, paid API, or API key required for any core feature. The site builds to static HTML, CSS, and JavaScript ready for GitHub Pages, including repositories hosted under a subdirectory such as `https://username.github.io/studenttools-hub/`.

---

## Quick start

Requirements: **Node.js 20.19+** (Node 22 LTS recommended) and npm.

```bash
npm install
npm run dev       # start the Vite development server
npm test          # run the automated test suite (Vitest)
npm run build     # generate static HTML pages and build to dist/
npm run preview   # preview the production build locally
npm run verify    # verify the production output in dist/
npm run test:e2e  # optional headless-browser smoke test of the production build
npm run check     # tests + production build + output verification
```

The development server prints a local URL (by default `http://localhost:5173/`). Every route works as a real page, for example `/gpa-calculator/`, `/apa-citation-generator/`, and `/guides/`.

> **Note on the Rollup override:** `package.json` maps `rollup` to `@rollup/wasm-node` so builds and tests also work on managed machines whose security policy blocks native `.node` binaries. The WebAssembly build is functionally equivalent and works on GitHub Actions without extra setup.

---

## Project structure

```text
.
├── site.config.js                  # Central owner configuration (URLs, contact, AdSense, analytics)
├── vite.config.js                  # Vite multi-page build + client config injection
├── vitest.config.js
├── index.html, gpa-calculator/, …  # Real static HTML pages generated from src/pages (do not hand-edit)
├── public/
│   ├── assets/                     # favicon.svg, apple-touch-icon.png, favicon-32.png, og-cover.png
│   └── .nojekyll
├── scripts/
│   ├── generate-pages.mjs          # Static page generator (runs before dev, test, and build)
│   ├── site-settings.mjs           # Resolves site.config.js + environment overrides
│   ├── seo-files.mjs               # sitemap.xml, robots.txt, ads.txt, CNAME builders
│   ├── seo-plugin.mjs              # Emits SEO files in dev and production
│   ├── verify-build.mjs            # Post-build verification of dist/
│   ├── e2e-smoke.mjs               # Optional Playwright browser smoke test
│   └── lib/layout.mjs              # Head/SEO, header, footer, ad slot, cards, FAQ helpers
├── src/
│   ├── content/                    # Tool metadata and the five original guides
│   ├── pages/                      # Page templates/content for every route
│   ├── tools/
│   │   ├── gpa-calculator/         # logic.js (pure) + ui.js (DOM)
│   │   ├── final-grade-calculator/
│   │   ├── apa-citation-generator/ # logic.js, examples.js, ui.js
│   │   ├── word-counter/
│   │   └── study-schedule-generator/
│   ├── components/                 # Header navigation, theme, ads/consent, tool search
│   ├── entries/                    # Per-page JavaScript entry points (code-split by Vite)
│   ├── utilities/                  # Icons, storage, clipboard, print, DOM helpers
│   └── styles/                     # Design tokens, layout, components, homepage, tools, pages, print
├── tests/                          # Vitest tests (logic, UI/jsdom, site/build configuration)
├── .github/workflows/deploy.yml    # GitHub Pages deployment workflow
├── CREDITS.md
└── README.md
```

### How the static pages work

`scripts/generate-pages.mjs` renders 17 real HTML pages from `src/pages/**` and `scripts/lib/layout.mjs`:

- `/`
- `/gpa-calculator/`, `/final-grade-calculator/`, `/apa-citation-generator/`, `/word-counter/`, `/study-schedule-generator/`
- `/guides/` plus five in-depth guides under `/guides/<slug>/`
- `/about/`, `/contact/`, `/privacy-policy/`, `/terms/`
- `404.html`

Each page includes unique title/meta description, canonical URL, Open Graph and Twitter metadata, JSON-LD structured data, breadcrumb navigation, header/footer, and original educational content. Vite then processes the generated HTML files as a multi-page app, hashes and minifies assets, code-splits tool JavaScript so each page loads only what it needs, and copies `public/` into `dist/`.

Generated HTML files at the project root are build inputs created by the generator. **Edit the templates in `src/pages/**` or `scripts/lib/layout.mjs`, not the generated HTML.**

---

## Owner configuration

All owner settings live in [`site.config.js`](site.config.js). Owner-specific values are intentionally blank so nothing fake is published by default.

| Setting | Purpose | Example |
| --- | --- | --- |
| `siteName` | Brand name used across pages, metadata, and footer | `StudentTools Hub` |
| `productionUrl` | Public **origin** of the deployed site (no path) | `https://tools.example.com` or `https://username.github.io` |
| `basePath` | Path the site is served from | `/` for a custom domain or user site; `/studenttools-hub/` for a project site |
| `contactEmail` | Monitored email shown as a working `mailto:` link on the Contact page | `hello@example.com` |
| `customDomain` | Optional custom domain; when set, the build emits a `CNAME` file | `tools.example.com` |
| `adsense.enabled` | Master switch for Google AdSense (default `false`) | `true` |
| `adsense.publisherId` | AdSense publisher ID | `ca-pub-1234567890123456` |
| `adsense.siteVerification` | Value for the separate `google-adsense-account` verification meta tag | `ca-pub-1234567890123456` |
| `adsense.requireConsent` | Gate AdSense/analytics behind the consent banner (default `true`) | `true` |
| `adsense.slots` | Map of placement keys to AdSense ad unit slot IDs | `'home-top': '1112223334'` |
| `adsense.pageEligibility` | Page-level ad eligibility by page type | `legal: false` |
| `analytics.enabled` | Optional Google Analytics 4 switch (default `false`) | `false` |
| `analytics.measurementId` | GA4 measurement ID | `G-XXXXXXXXXX` |

### Environment variable overrides

For CI, GitHub Actions repository variables, or one-off local builds, these environment variables override non-empty values from `site.config.js`:

| Variable | Overrides |
| --- | --- |
| `SITE_NAME` | `siteName` |
| `SITE_URL` | `productionUrl` (origin only; any path is stripped) |
| `BASE_PATH` | `basePath` (normalized to start and end with `/`) |
| `CONTACT_EMAIL` | `contactEmail` |
| `CUSTOM_DOMAIN` | `customDomain` |
| `ADSENSE_ENABLED` | `adsense.enabled` (`true` / `false`) |
| `ADSENSE_PUBLISHER_ID` | `adsense.publisherId` (`pub-…` is normalized to `ca-pub-…`) |
| `ADSENSE_SITE_VERIFICATION` | `adsense.siteVerification` |
| `ADSENSE_SLOT_<KEY>` | A slot in `adsense.slots`; uppercase key with `-` replaced by `_`, e.g. `ADSENSE_SLOT_HOME_TOP` → `home-top` |
| `ANALYTICS_ENABLED` | `analytics.enabled` (`true` / `false`) |
| `ANALYTICS_MEASUREMENT_ID` | `analytics.measurementId` |

Empty environment values never erase values set in `site.config.js`.

If `productionUrl` / `SITE_URL` is left blank, production builds use the reserved placeholder origin `https://studenttools-hub.example` for canonical URLs, `sitemap.xml`, and `robots.txt`, and print a warning. **Set your real origin before publishing** so search engines see the correct canonical URLs.

### Local storage keys

Tools never save automatically. These keys are written only after an explicit user action:

| Key | Tool / feature | Written when |
| --- | --- | --- |
| `studenttools-hub:theme` | Light/dark preference | Theme toggle clicked |
| `studenttools-hub:gpa-calculator:v1` | GPA Calculator | “Save calculation” clicked |
| `studenttools-hub:apa-bibliography:v1` | APA bibliography | “Save locally” clicked |
| `studenttools-hub:word-counter:draft:v1` | Word Counter draft | “Save draft” clicked |
| `studenttools-hub:study-schedule:v1` | Study schedule | “Save locally” clicked |
| `studenttools-hub:consent` | Optional ads/analytics consent | Consent banner answered (only when ads or analytics is enabled) |

Saved data is stored in the visitor's browser and can be removed with the matching clear/delete button or by clearing browser site data.

---

## GitHub Pages deployment

### 1. Create the GitHub repository

Create a new repository, for example `studenttools-hub`, and push this project to the `main` branch.

### 2. Install dependencies

```bash
npm install
```

### 3. Run the development website

```bash
npm run dev
```

### 4. Run tests

```bash
npm test
```

### 5. Build the production website

```bash
npm run build
npm run verify
```

The production output is written to `dist/`. It contains all HTML pages, hashed CSS/JS assets, images, `sitemap.xml`, `robots.txt`, `ads.txt`, `.nojekyll`, and `404.html`.

### 6. Enable GitHub Pages and publish

1. Push the repository to GitHub.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` runs on every push to `main` (or manually via **Actions → Deploy to GitHub Pages → Run workflow**).
4. The workflow installs dependencies with `npm ci`, runs `npm test`, builds with `npm run build`, verifies with `npm run verify`, uploads `dist/`, and deploys it with `actions/deploy-pages`.

### 7. Configure the repository base path

The workflow resolves `SITE_URL` and `BASE_PATH` automatically:

- **Project site** (`https://username.github.io/studenttools-hub/`): base path becomes `/studenttools-hub/` and site URL becomes `https://username.github.io`.
- **User/organization site** (repository named `username.github.io`): base path becomes `/` and site URL becomes `https://username.github.io`.
- **Custom domain**: set the repository variable `CUSTOM_DOMAIN` (or set both `SITE_URL` and `BASE_PATH=/`). The workflow uses `/` as the base path and `https://<CUSTOM_DOMAIN>` as the site URL, and the build emits `CNAME`.

To override manually, add repository variables under **Settings → Secrets and variables → Actions → Variables**:

| Variable | Example |
| --- | --- |
| `SITE_URL` | `https://username.github.io` |
| `BASE_PATH` | `/studenttools-hub/` |
| `CUSTOM_DOMAIN` | `tools.example.com` |
| `CONTACT_EMAIL` | `hello@example.com` |
| `ADSENSE_ENABLED` | `true` |
| `ADSENSE_PUBLISHER_ID` | `ca-pub-1234567890123456` |
| `ADSENSE_SITE_VERIFICATION` | `ca-pub-1234567890123456` |
| `ANALYTICS_ENABLED` | `false` |
| `ANALYTICS_MEASUREMENT_ID` | `G-XXXXXXXXXX` |

Or edit `site.config.js` directly. If you build locally for a project site, use:

```powershell
# PowerShell
$env:SITE_URL="https://username.github.io"; $env:BASE_PATH="/studenttools-hub/"; npm run build; npm run verify
```

```bash
# bash
SITE_URL=https://username.github.io BASE_PATH=/studenttools-hub/ npm run build
SITE_URL=https://username.github.io BASE_PATH=/studenttools-hub/ npm run verify
```

To preview a subdirectory build locally, start preview with the same `BASE_PATH` so Vite serves assets under the matching path:

```powershell
$env:BASE_PATH="/studenttools-hub/"; npm run preview
# open http://localhost:4173/studenttools-hub/
```

### 8. Connect a custom domain

1. Set `customDomain` in `site.config.js` (or the `CUSTOM_DOMAIN` repository variable) and ensure `basePath` is `/` (or set `BASE_PATH=/`).
2. In **Settings → Pages → Custom domain**, enter the same domain and save. GitHub Pages creates/uses the `CNAME` file emitted by the build.
3. Configure DNS with your domain provider: add the `A`/`AAAA` records for an apex domain or a `CNAME` record for `www`, following GitHub's current custom domain documentation.
4. Enable **Enforce HTTPS** once DNS has propagated.
5. Re-run the workflow and confirm canonical URLs use `https://your-domain.com/...`.

### 9. Configure AdSense

1. Apply for and obtain approval for your own AdSense account directly with Google. **No AdSense approval is promised or implied by this template.**
2. Add your site and verify ownership. You can set `adsense.siteVerification` to the `google-adsense-account` value Google provides; the build outputs the official `<meta name="google-adsense-account" content="…">` tag separately from the ad code. When advertising is enabled with a publisher ID, production builds also place the official AdSense script tag (`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=…" crossorigin="anonymous"></script>`) in the `<head>` of eligible pages, which is what AdSense's site verification looks for.
3. Choose how ads are placed:
   - **Auto ads (simplest):** leave `adsense.slots` empty. The AdSense script tag in the head of eligible pages lets AdSense place ads automatically.
   - **Manual placements:** create ad units in AdSense and copy their slot IDs into `adsense.slots` (or `ADSENSE_SLOT_*` variables). Each configured slot is filled after consent. Advertising stays disabled until `adsense.enabled` is `true` **and** a publisher ID is present.
4. Configure consent and privacy requirements before going live:
   - The AdSense script tag is part of the page head when advertising is enabled, so it loads with the page like Google's standard snippet. Manual ad slots and analytics still wait for the visitor to choose **Allow** on the built-in consent banner (when `requireConsent` is `true`). Visitors can revisit their choice via **Ad consent settings** in the footer.
   - For visitors in the EEA, UK, and Switzerland, Google requires a **Google-certified consent management platform (CMP)**. Configure Google's consent message in AdSense under **Privacy & messaging** and ensure your CMP is active. The built-in banner is a first-party gate and is not a replacement for a certified CMP where one is required.
   - Review Google's current AdSense policies, Google Publisher Policies, and site behavior requirements yourself; policies change over time.
   - Configure child- and teen-directed treatment and any required protections in AdSense. This site is intended for college and university students and is not directed to children under 13.
5. **`ads.txt`:** the build emits `dist/ads.txt` with `google.com, pub-XXXXXXXX, DIRECT, f08c47fec0942fa0` when a publisher ID is configured. `ads.txt` must be reachable at your **domain root**:
   - Custom domain or user site (`https://username.github.io`): `dist/ads.txt` is already at the domain root.
   - Project site (`https://username.github.io/studenttools-hub/`): create a repository named `username.github.io` (or use your custom domain) and publish the same `ads.txt` at `https://username.github.io/ads.txt`. `https://username.github.io/studenttools-hub/ads.txt` alone is not the domain root.
6. Confirm ad placements are clearly labeled **Advertisement**, are separated from tool buttons, inputs, editors, and navigation, and are hidden when no slot ID is configured. The site's ad eligibility rules never place ads on legal, contact, or 404 pages.

**Ad placement keys** (all blank by default):

| Page | Placement keys | Layout |
| --- | --- | --- |
| Homepage | `home-top`, `home-middle`, `home-bottom` | Responsive leaderboard between content sections |
| GPA Calculator | `gpa-inline`, `gpa-example`, `gpa-sidebar` | In-article, after worked example, desktop sidebar |
| Final Grade Calculator | `final-inline`, `final-example`, `final-sidebar` | In-article, after worked example, desktop sidebar |
| APA Citation Generator | `apa-inline`, `apa-example`, `apa-sidebar` | In-article, after worked examples, desktop sidebar |
| Word Counter | `word-inline`, `word-example`, `word-sidebar` | In-article, after the essay-length section, desktop sidebar |
| Study Schedule Generator | `study-inline`, `study-example`, `study-sidebar` | In-article, after sample plan, desktop sidebar |
| Guides hub | `guides-index` | Between guide groups |
| Individual guides | `guide-inline`, `guide-sidebar`, `guide-bottom` | Between sections, desktop sidebar, below article |

In development (`npm run dev`), subtle labeled placeholders show planned slots and the AdSense script is never emitted. In production, if advertising is disabled, no ad containers and no AdSense script are emitted at all. If advertising is enabled, eligible pages carry the official AdSense script tag in the `<head>` (for site verification and Auto ads), and configured manual slots are revealed after consent. In production, page-level eligibility in `adsense.pageEligibility` is enforced in both the generator and the client loader; legal, contact, about, and 404 pages never load the AdSense script.

### 10. Request site review

After the site is deployed with your real domain, contact email, privacy policy details, and consent setup in place, use your AdSense account's **Sites** page to request review. Before requesting review:

- Replace the placeholder `productionUrl` / `SITE_URL` and verify canonical URLs and `sitemap.xml` use your real domain.
- Confirm the Contact page shows a working email address and update the Privacy Policy and Terms owner checklists.
- Publish `ads.txt` at the domain root.
- Enable a Google-certified CMP for EEA/UK/Swiss traffic if applicable and test the consent banner.
- Review the site on mobile and desktop to confirm ads, if enabled, are labeled and clearly separated from tools.

---

## Optional analytics

Analytics is disabled by default. To enable Google Analytics 4:

1. Set `analytics.enabled: true` and `analytics.measurementId: 'G-XXXXXXXXXX'` in `site.config.js` (or the matching environment variables).
2. Confirm whether you need consent for your audience. When `analytics.requireConsent` is `true` (default), the GA4 script loads only after the visitor accepts the consent banner.
3. Update `src/pages/privacy-policy/index.js` if your setup differs, then rebuild.
4. No custom analytics events send tool inputs, essays, grades, citations, schedules, or names. Do not add such events.

---

## Testing and verification

### Automated tests (`npm test`)

`npm test` regenerates the static pages and runs Vitest:

- `tests/gpa.test.js` — single/multiple courses, credit weighting, the 3.43 example, custom scales, cumulative GPA, invalid inputs, excluded and zero-credit courses.
- `tests/final-grade.test.js` — achievable/impossible/secured targets, zero/full exam weight, invalid inputs, pass threshold, weighted categories and weight validation, points-based grades.
- `tests/apa.test.js` — documented book, website, journal, news, magazine, and chapter examples; author rules (two authors, et al., 21+ authors); organization authors; missing author/date; sentence case; DOI/URL normalization; editions; validation; HTML escaping; bibliography sorting and text/HTML output.
- `tests/word-counter.test.js` — empty text, multiple spaces, punctuation, numbers, Unicode, emoji, sentences, paragraphs, reading/speaking time, goal progress, whitespace cleanup.
- `tests/study-schedule.test.js` — sample student, spread sessions, breaks, no overlaps, deadline constraints, urgent priority, difficulty weighting, limited capacity and unscheduled reporting, validation, local date/DST arithmetic, manual session edit validation, weekly grouping, progress, ICS export and line folding.
- `tests/ui.test.js` (jsdom) — dropdown and mobile navigation, theme persistence, development ad placeholders, all five tool interfaces, explicit local storage save/load/delete flows.
- `tests/site.test.js` — central config defaults and overrides, subdirectory URL generation, sitemap/robots/ads.txt/CNAME, ad eligibility and placeholder behavior, contact email behavior, 404 handling, generated HTML uniqueness, H1 count, breadcrumbs, tool containers, and broken internal link detection.

### Production build verification (`npm run verify`)

`scripts/verify-build.mjs` checks the built `dist/` output for required files, canonical/OG/Twitter metadata, valid JSON-LD, base-path correctness, broken internal links, ad placement rules, sitemap/robots/ads.txt consistency, and print sections. Run it after building for a subdirectory:

```bash
SITE_URL=https://example.github.io BASE_PATH=/studenttools-hub/ npm run build
SITE_URL=https://example.github.io BASE_PATH=/studenttools-hub/ npm run verify
```

### Browser smoke test (`npm run test:e2e`)

`scripts/e2e-smoke.mjs` starts `vite preview`, launches an installed Chrome/Chromium/Edge through `playwright-core`, and drives every tool, local storage, downloads, mobile navigation, and theme toggle. Set `CHROME_PATH` if the browser is in a non-standard location. If no supported browser is installed, the script prints a skip message and exits successfully.

### Notes for test environments

- On Node 26, the experimental built-in `localStorage` global can make Vitest's jsdom environment report `window.localStorage` as undefined. `tests/setup.js` provides an in-memory `Storage` fallback only when that happens; on Node 22 the real jsdom storage is used.
- `npm run build` requires the generated HTML inputs; the build script always runs the page generator first.

---

## Extending the site

### Add or edit a guide

1. Add an entry to `src/content/guides.js` with metadata, takeaways, sections, FAQs, and a `toolId`.
2. Add its path to `GUIDE_ROUTES` and `SITE_ROUTES` in `scripts/site-routes.mjs`.
3. Add the guide HTML path to `rollupOptions.input` in `vite.config.js` (or derive it automatically).
4. Run `npm test`, `npm run build`, and `npm run verify`.

### Add a new tool

1. Create `src/tools/<tool-name>/logic.js` (pure functions) and `ui.js` (DOM interface).
2. Add a metadata entry in `src/content/tools.js`.
3. Add a page module in `src/pages/<tool-name>/index.js` with hero, workspace container, original educational content, FAQ, related tools, and `WebApplication` schema.
4. Add an entry file in `src/entries/` that calls `initShell()` and your tool initializer.
5. Register the page in `scripts/generate-pages.mjs`, add its route to `scripts/site-routes.mjs`, and add the HTML input to `vite.config.js`.
6. Add logic/UI tests and run the full check.

The shared design system lives in `src/styles/` (`tokens.css`, `base.css`, `components.css`, `layout.css`, `home.css`, `tools.css`, `pages.css`, `print.css`).

---

## Accessibility, privacy, and performance notes

- Semantic landmarks, one H1 per page, skip link, labeled forms, visible focus rings, `aria-live` status/error regions, accessible progress bars, native `<details>` FAQs, and native `<dialog>` session editor.
- Visual GPA summaries and progress gauges are paired with text and table alternatives.
- Every tool works with a keyboard. Dropdowns support click, `Escape`, `ArrowDown`/`ArrowUp`, and `Tab`; tabs support arrow keys, `Home`, and `End`.
- No external fonts, frameworks, trackers, or images are required for the tools. Icons are original inline SVG; the OG cover and app icons are local PNGs.
- Tool JavaScript is code-split by Vite and loaded only on the page that needs it. CSS and JS are minified and hashed.
- `prefers-reduced-motion` reduces transitions.

---

## Important limitations

- **GPA and final grade results are estimates.** Grading scales, rounding, repeat policies, dropped scores, and weighting vary by institution. Confirm important decisions with your registrar or instructor.
- **APA citations must be checked.** The generator formats only the details entered. It does not search for, look up, or verify sources and never invents missing authors, dates, titles, DOIs, or URLs. Compare every citation with the original source and official APA Style guidance.
- **Word counts can differ between applications** because tools treat hyphenated words, symbols, numbers, and other edge cases differently.
- **Study schedules are planning aids**, not guarantees. Calendar apps may import `.ics` files differently; check events after importing.
- **Not affiliated** with the American Psychological Association, GitHub, Google, or any college or university.
- **Legal templates:** the Privacy Policy and Terms of Use include owner checklists. Complete and review them (preferably with qualified professional advice) before publishing.

---

## Credits and licence

See [`CREDITS.md`](CREDITS.md) for third-party development dependencies and asset provenance. All site copy, guides, icons, and illustrations are original to this project unless noted. Add your own project licence before distributing the source publicly.
