/*
 * Local SSR dev/preview server.
 *
 *   npm run dev      → Vite middleware mode, HMR + SSR on every request
 *   npm run serve    → serves the production build the same way Vercel does
 *
 * Production on Vercel is driven per-request by api/ssr.js instead; both paths
 * share src/entry-server.jsx so behaviour cannot drift between them.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
/* --prod keeps the flag shell-agnostic; `NODE_ENV=x cmd` is not valid on Windows. */
const isProd = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');
const port = Number(process.env.PORT || 5173);
const apiTarget = process.env.SSR_API_URL || 'http://localhost:4000';

const MIME = {
  '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml'
};

/** Forward /api and /uploads to the backend so one origin serves everything. */
function proxy(req, res) {
  const target = new URL(req.url, apiTarget);
  const upstream = http.request(
    { hostname: target.hostname, port: target.port || 80, path: target.pathname + target.search, method: req.method, headers: { ...req.headers, host: target.host } },
    up => { res.writeHead(up.statusCode || 502, up.headers); up.pipe(res); }
  );
  upstream.on('error', err => {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: `Backend unreachable: ${err.message}` }));
  });
  req.pipe(upstream);
}

async function createServer() {
  let vite;
  let template;
  let render;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    vite = await createViteServer({ server: { middlewareMode: true }, appType: 'custom' });
  } else {
    template = fs.readFileSync(path.join(__dirname, 'dist/client/index.html'), 'utf8');
    ({ render } = await import('./dist/server/entry-server.js'));
  }

  const server = http.createServer(async (req, res) => {
    const url = req.url || '/';
    const portal = /^\/digital\/(client|owner)\/?$/.exec(url.split('?')[0]);
    if (portal) {
      const folder = isProd ? 'dist/client' : 'public';
      const file = path.join(__dirname, folder, 'digital', portal[1], 'index.html');
      if (fs.existsSync(file)) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        return fs.createReadStream(file).pipe(res);
      }
    }

    if (url.startsWith('/api') || url.startsWith('/uploads')) return proxy(req, res);

    /* Static assets in production; Vite handles them in dev. */
    if (isProd) {
      const filePath = path.join(__dirname, 'dist/client', url.split('?')[0]);
      if (filePath.startsWith(path.join(__dirname, 'dist/client')) &&
          fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        res.writeHead(200, {
          'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream',
          'Cache-Control': url.includes('/assets/') ? 'public,max-age=31536000,immutable' : 'public,max-age=3600'
        });
        return fs.createReadStream(filePath).pipe(res);
      }
    }

    try {
      let pageTemplate = template;
      let renderPage = render;

      if (!isProd) {
        await new Promise((resolve, reject) =>
          vite.middlewares(req, res, err => (err ? reject(err) : resolve())));
        if (res.writableEnded) return;
        pageTemplate = await vite.transformIndexHtml(
          url, fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'));
        ({ render: renderPage } = await vite.ssrLoadModule('/src/entry-server.jsx'));
      }

      const result = await renderPage(url);

      /* sitemap.xml / robots.txt come back as plain bodies. */
      if (result.body !== undefined) {
        res.writeHead(result.status || 200, { 'Content-Type': result.contentType });
        return res.end(result.body);
      }

      const html = pageTemplate
        .replace('<!--app-head-->', result.head || '')
        .replace('<!--app-html-->', result.html || '')
        .replace('<!--app-state-->', result.state || '')
        .replace('<html lang="en"', `<html lang="${result.lang || 'en'}"`);

      res.writeHead(result.status || 200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (err) {
      vite?.ssrFixStacktrace?.(err);
      console.error('[ssr]', err);
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end(isProd ? 'Internal Server Error' : String(err.stack || err));
    }
  });

  server.listen(port, () => {
    console.log(`SKLV site (SSR${isProd ? ', production build' : ', dev'}) → http://localhost:${port}`);
    console.log(`API proxied to ${apiTarget}`);
  });
}

createServer();
