/**
 * StudentTools Hub — central site configuration.
 *
 * Owner-specific values are intentionally left blank. Fill them in before
 * publishing, or provide the matching environment variables in CI.
 * See README.md ("Owner configuration") for full instructions.
 */
const config = {
  // Brand
  siteName: 'StudentTools Hub',
  siteTagline: 'Free Student Tools for Better Grades and Faster Studying',
  siteDescription:
    'Free browser-based tools for students: GPA calculator, final grade calculator, APA 7 citation generator, word counter, and study schedule generator. No sign-up, no uploads.',

  // Public site origin only (no trailing path), e.g. "https://tools.example.com".
  // Leave blank to build with a reserved placeholder origin for local testing.
  productionUrl: '',

  // GitHub Pages base path. Use "/" for a custom domain or user site, or
  // "/your-repository-name/" for a GitHub project site.
  basePath: '/',

  // Contact email shown on the Contact page. Leave blank until you have one.
  contactEmail: '',

  // Optional custom domain. When set, the build emits a CNAME file.
  // Custom domains are served from the root, so also set basePath to "/".
  customDomain: '',

  // Google AdSense. Disabled by default. Only official AdSense code is used.
  adsense: {
    enabled: false,
    publisherId: '', // e.g. "ca-pub-1234567890123456"
    // Optional site-verification meta value (google-adsense-account), e.g. "ca-pub-...".
    siteVerification: '',
    // When true, the AdSense script loads only after the visitor accepts ads.
    // Sites serving EEA/UK/Swiss visitors should also use a Google-certified CMP
    // (configured in AdSense under Privacy & messaging).
    requireConsent: true,
    // Placement -> AdSense ad unit slot ID. Leave blank to disable a placement.
    slots: {
      'home-top': '',
      'home-middle': '',
      'home-bottom': '',
      'gpa-inline': '',
      'gpa-example': '',
      'gpa-sidebar': '',
      'final-inline': '',
      'final-example': '',
      'final-sidebar': '',
      'apa-inline': '',
      'apa-example': '',
      'apa-sidebar': '',
      'word-inline': '',
      'word-example': '',
      'word-sidebar': '',
      'study-inline': '',
      'study-example': '',
      'study-sidebar': '',
      'guides-index': '',
      'guide-inline': '',
      'guide-sidebar': '',
      'guide-bottom': '',
    },
    // Page-level ad eligibility. Legal and utility pages never carry ads.
    pageEligibility: {
      home: true,
      tool: true,
      guide: true,
      'guides-index': true,
      about: false,
      contact: false,
      legal: false,
      'not-found': false,
    },
  },

  // Optional analytics. Disabled by default. When enabled, only a Google
  // Analytics 4 measurement ID is supported, and no student-entered content is
  // ever sent. Update the privacy policy before turning this on.
  analytics: {
    enabled: false,
    measurementId: '', // e.g. "G-XXXXXXXXXX"
    requireConsent: true,
  },
};

export default config;
