# Credits and third-party notices

StudentTools Hub is built with original code, copy, illustrations, and SVG icons. This file records third-party materials and development tools used to create or run the project.

## Runtime website

- **No third-party JavaScript libraries, CSS frameworks, web fonts, analytics, or ad scripts are required for the core tools.** All five tools are implemented with browser APIs and original code.
- **Icons and logo:** original SVG artwork in `src/utilities/icons.js` and `public/assets/favicon.svg`. No third-party icon pack is bundled.
- **Images:** `public/assets/og-cover.png`, `public/assets/apple-touch-icon.png`, and `public/assets/favicon-32.png` are original graphics generated locally from the project's brand shapes. The raster images use Windows system fonts (Segoe UI) for text rendering; no font files are redistributed or downloaded by the website.
- **Educational content:** all guides, explanations, worked examples, and FAQs are original text written for this project. Examples in the APA Citation Generator and tests follow published APA 7th edition reference examples from APA Style (https://apastyle.apa.org/style-grammar-guidelines/references/examples) and Purdue OWL's APA 7 reference list guides (https://owl.purdue.edu/owl/research_and_citation/apa_style/apa_formatting_and_style_guide/). StudentTools Hub is not affiliated with or endorsed by the American Psychological Association or Purdue University. Students should always check generated citations against the original sources and their instructor's requirements.
- **Google AdSense (optional):** when the site owner enables advertising and configures a publisher ID, the site loads the official Google AdSense script from `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js` and renders official `<ins class="adsbygoogle">` units. Use of AdSense is subject to Google's terms and policies. Advertising is disabled by default.
- **Google Analytics 4 (optional):** when the owner enables analytics and configures a measurement ID, the site loads `https://www.googletagmanager.com/gtag/js` and configures GA4. Analytics is disabled by default.
- **Hosting:** the project is designed for GitHub Pages. GitHub's terms and privacy statement apply to hosting.

## Development dependencies (not shipped to visitors)

The following packages are used only for development, testing, or building. See `package-lock.json` and each package's `LICENSE` file for full licence text.

| Package | Purpose | Licence |
| --- | --- | --- |
| [Vite](https://vite.dev/) | Development server and production bundling | MIT |
| [Vitest](https://vitest.dev/) | Unit, UI, and configuration tests | MIT |
| [jsdom](https://github.com/jsdom/jsdom) | Browser-like DOM for UI tests | MIT |
| [playwright-core](https://playwright.github.io/playwright-core/) | Optional headless-browser smoke testing using an installed Chrome/Chromium/Edge | Apache-2.0 |
| [Rollup](https://rollupjs.org/) via `@rollup/wasm-node` | Bundler used by Vite/Vitest; WebAssembly build chosen for compatibility with policy-restricted environments | MIT |
| [esbuild](https://esbuild.github.io/) | Fast transpilation used by Vite | MIT |

## Reference links used in content

- APA Style reference examples — https://apastyle.apa.org/style-grammar-guidelines/references/examples
- Purdue OWL APA 7 reference guides — https://owl.purdue.edu/owl/research_and_citation/apa_style/apa_formatting_and_style_guide/
- GitHub General Privacy Statement — https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement
- Google Advertising Policies — https://policies.google.com/technologies/ads
- Google Ads Settings — https://adssettings.google.com/

## Licence of this project

No project licence has been chosen yet. Before publishing the source publicly, add a `LICENSE` file appropriate for your goals. Third-party names and trademarks belong to their respective owners.
