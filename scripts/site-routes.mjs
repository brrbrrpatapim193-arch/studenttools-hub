/** Every indexable route on the site (404 is intentionally excluded). */
export const SITE_ROUTES = [
  { path: '/', key: 'home', priority: '1.0', changefreq: 'weekly' },
  { path: '/gpa-calculator/', key: 'gpa', priority: '0.9', changefreq: 'monthly' },
  { path: '/final-grade-calculator/', key: 'final-grade', priority: '0.9', changefreq: 'monthly' },
  { path: '/apa-citation-generator/', key: 'apa', priority: '0.9', changefreq: 'monthly' },
  { path: '/word-counter/', key: 'word-counter', priority: '0.9', changefreq: 'monthly' },
  { path: '/study-schedule-generator/', key: 'study-schedule', priority: '0.9', changefreq: 'monthly' },
  { path: '/guides/', key: 'guides', priority: '0.8', changefreq: 'weekly' },
  { path: '/guides/how-to-calculate-gpa/', key: 'guide-gpa', priority: '0.7', changefreq: 'monthly' },
  { path: '/guides/how-to-calculate-final-grade/', key: 'guide-final', priority: '0.7', changefreq: 'monthly' },
  { path: '/guides/apa-citation-basics/', key: 'guide-apa', priority: '0.7', changefreq: 'monthly' },
  { path: '/guides/how-long-is-a-500-word-essay/', key: 'guide-essay', priority: '0.7', changefreq: 'monthly' },
  { path: '/guides/weekly-study-schedule/', key: 'guide-schedule', priority: '0.7', changefreq: 'monthly' },
  { path: '/about/', key: 'about', priority: '0.5', changefreq: 'yearly' },
  { path: '/contact/', key: 'contact', priority: '0.5', changefreq: 'yearly' },
  { path: '/privacy-policy/', key: 'privacy-policy', priority: '0.3', changefreq: 'yearly' },
  { path: '/terms/', key: 'terms', priority: '0.3', changefreq: 'yearly' },
];

export const GUIDE_ROUTES = [
  '/guides/how-to-calculate-gpa/',
  '/guides/how-to-calculate-final-grade/',
  '/guides/apa-citation-basics/',
  '/guides/how-long-is-a-500-word-essay/',
  '/guides/weekly-study-schedule/',
];
