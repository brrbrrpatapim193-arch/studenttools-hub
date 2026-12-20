import { buildSeoFiles } from './seo-files.mjs';

/** Emits sitemap.xml, robots.txt, ads.txt (and CNAME when configured). */
export function createSeoPlugin(settings) {
  const files = buildSeoFiles(settings);
  return {
    name: 'studenttools-seo-files',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url || '').split('?')[0];
        const base = settings.basePath;
        const name = cleanUrl.startsWith(base) ? cleanUrl.slice(base.length) : cleanUrl.replace(/^\//, '');
        if (Object.prototype.hasOwnProperty.call(files, name)) {
          const type = name.endsWith('.xml')
            ? 'application/xml; charset=utf-8'
            : name.endsWith('.txt')
              ? 'text/plain; charset=utf-8'
              : 'text/plain; charset=utf-8';
          res.statusCode = 200;
          res.setHeader('Content-Type', type);
          res.end(files[name]);
          return;
        }
        next();
      });
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}
