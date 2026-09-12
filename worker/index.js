/*
 * Cloudflare Workers entry for the SKLV public site.
 *
 * Static files are served from dist/client through the ASSETS binding.
 * HTML routes keep the existing server-side rendering from
 * dist/server/entry-server.js, so moving away from Vercel does not sacrifice SEO.
 * /api and /uploads stay same-origin for the browser and are proxied to the
 * current API origin while the backend is migrated separately.
 */
import { render } from '../dist/server/entry-server.js';

const SPECIAL_DYNAMIC_FILES = new Set(['/robots.txt', '/sitemap.xml']);

function cleanOrigin(value) {
  return String(value || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/, '');
}

function apiOrigin() {
  return cleanOrigin(process.env.SSR_API_URL || process.env.VITE_API_URL);
}

function secure(response) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

async function proxyBackend(request) {
  const base = apiOrigin();
  if (!base) {
    return Response.json(
      { error: 'Backend origin is not configured on this Cloudflare Worker.' },
      { status: 503 }
    );
  }

  const incoming = new URL(request.url);
  const target = new URL(incoming.pathname + incoming.search, base + '/');
  const headers = new Headers(request.headers);
  headers.delete('host');

  return fetch(new Request(target, {
    method: request.method,
    headers,
    body: request.body,
    redirect: 'manual'
  }));
}

function looksLikeStaticAsset(pathname) {
  if (pathname.startsWith('/assets/')) return true;
  if (SPECIAL_DYNAMIC_FILES.has(pathname)) return false;
  return /\/[^/]+\.[A-Za-z0-9]{1,12}$/.test(pathname);
}

async function renderHtml(request, env) {
  const url = new URL(request.url);
  const result = await render(url.pathname + url.search);

  if (result.body !== undefined) {
    return secure(new Response(request.method === 'HEAD' ? null : result.body, {
      status: result.status || 200,
      headers: {
        'Content-Type': result.contentType,
        'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
      }
    }));
  }

  const shellUrl = new URL('/index.html', request.url);
  const shellResponse = await env.ASSETS.fetch(new Request(shellUrl));
  if (!shellResponse.ok) {
    throw new Error(`Unable to load built index.html (HTTP ${shellResponse.status})`);
  }

  const template = await shellResponse.text();
  const html = template
    .replace('<!--app-head-->', result.head || '')
    .replace('<!--app-html-->', result.html || '')
    .replace('<!--app-state-->', result.state || '')
    .replace('<html lang="en"', `<html lang="${result.lang || 'en'}"`);

  return secure(new Response(request.method === 'HEAD' ? null : html, {
    status: result.status || 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=600'
    }
  }));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api') || url.pathname.startsWith('/uploads')) {
      return secure(await proxyBackend(request));
    }

    if (looksLikeStaticAsset(url.pathname)) {
      const asset = await env.ASSETS.fetch(request);
      if (asset.status !== 404) return secure(asset);
    }

    try {
      return await renderHtml(request, env);
    } catch (error) {
      console.error('[cloudflare-ssr]', error);
      return secure(new Response('Internal Server Error', {
        status: 500,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      }));
    }
  }
};
