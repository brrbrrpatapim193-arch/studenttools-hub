import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { resolveSettings, toClientConfig } from './scripts/site-settings.mjs';
import { createSeoPlugin } from './scripts/seo-plugin.mjs';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ command }) => {
  const settings = resolveSettings({ dev: command === 'serve', warn: command === 'build' });

  return {
    base: settings.basePath,
    root: rootDir,
    publicDir: 'public',
    define: {
      __SITE_CONFIG__: JSON.stringify(toClientConfig(settings)),
    },
    plugins: [createSeoPlugin(settings)],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      target: 'es2020',
      cssCodeSplit: true,
      sourcemap: false,
      rollupOptions: {
        input: {
          home: path.resolve(rootDir, 'index.html'),
          gpa: path.resolve(rootDir, 'gpa-calculator/index.html'),
          finalGrade: path.resolve(rootDir, 'final-grade-calculator/index.html'),
          apa: path.resolve(rootDir, 'apa-citation-generator/index.html'),
          wordCounter: path.resolve(rootDir, 'word-counter/index.html'),
          studySchedule: path.resolve(rootDir, 'study-schedule-generator/index.html'),
          guides: path.resolve(rootDir, 'guides/index.html'),
          guideGpa: path.resolve(rootDir, 'guides/how-to-calculate-gpa/index.html'),
          guideFinal: path.resolve(rootDir, 'guides/how-to-calculate-final-grade/index.html'),
          guideApa: path.resolve(rootDir, 'guides/apa-citation-basics/index.html'),
          guideEssay: path.resolve(rootDir, 'guides/how-long-is-a-500-word-essay/index.html'),
          guideSchedule: path.resolve(rootDir, 'guides/weekly-study-schedule/index.html'),
          about: path.resolve(rootDir, 'about/index.html'),
          contact: path.resolve(rootDir, 'contact/index.html'),
          privacy: path.resolve(rootDir, 'privacy-policy/index.html'),
          terms: path.resolve(rootDir, 'terms/index.html'),
          notFound: path.resolve(rootDir, '404.html'),
        },
      },
    },
    server: {
      port: 5173,
      strictPort: false,
    },
    preview: {
      port: 4173,
      strictPort: false,
    },
  };
});
