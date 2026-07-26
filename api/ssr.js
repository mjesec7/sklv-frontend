/*
 * Vercel serverless entry for server-side rendering.
 *
 * vercel.json rewrites every non-static request here. Rewrites are evaluated
 * after the filesystem check, so hashed assets under /assets are still served
 * straight from dist/client without waking this function.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();

/* Read once per lambda instance, not per request. */
let template;
let renderPage;

async function boot() {
  if (!template) {
    template = fs.readFileSync(path.join(ROOT, 'dist/client/index.html'), 'utf8');
  }
  if (!renderPage) {
    /* An absolute path must be a file:// URL to import — a bare Windows path
       throws ERR_UNSUPPORTED_ESM_URL_SCHEME, which breaks `vercel dev` locally. */
    const entry = pathToFileURL(path.join(ROOT, 'dist/server/entry-server.js')).href;
    const mod = await import(entry);
    renderPage = mod.render;
  }
}

export default async function handler(req, res) {
  try {
    await boot();
    const result = await renderPage(req.url || '/');

    if (result.body !== undefined) {
      res.setHeader('Content-Type', result.contentType);
      /* Sitemap and robots are cheap to regenerate but rarely change. */
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
      res.statusCode = result.status || 200;
      return res.end(result.body);
    }

    const html = template
      .replace('<!--app-head-->', result.head || '')
      .replace('<!--app-html-->', result.html || '')
      .replace('<!--app-state-->', result.state || '')
      .replace('<html lang="en"', `<html lang="${result.lang || 'en'}"`);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    /* Serve from the edge cache while revalidating, so catalogue edits appear
       within a minute without every visitor paying for a render. */
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=600');
    res.statusCode = result.status || 200;
    return res.end(html);
  } catch (err) {
    console.error('[ssr]', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.end('Internal Server Error');
  }
}
