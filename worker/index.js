import { render } from '../dist/server/entry-server.js';

const STATIC_PATH_RE = /\.(?:js|mjs|css|png|jpe?g|webp|avif|svg|ico|woff2?|txt|xml|map)$/i;

const cleanOrigin = value => String(value || '').trim().replace(/\/+$/, '');

function backendOrigin(env) {
  return cleanOrigin(env.SSR_API_URL || env.API_ORIGIN || env.VITE_API_URL);
}

async function proxyToBackend(request, env) {
  const origin = backendOrigin(env);
  if (!origin) {
    return new Response(
      JSON.stringify({ error: 'Backend origin is not configured. Set SSR_API_URL or API_ORIGIN in Cloudflare Worker variables.' }),
      { status: 503, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }

  const incoming = new URL(request.url);
  const target = new URL(incoming.pathname + incoming.search, origin);
  const proxied = new Request(target, request);
  return fetch(proxied);
}

async function indexTemplate(request, env) {
  const url = new URL('/index.html', request.url);
  const response = await env.ASSETS.fetch(new Request(url, { method: 'GET', headers: request.headers }));
  if (!response.ok) throw new Error('Built index.html is unavailable from the ASSETS binding.');
  return response.text();
}

function isStaticAsset(pathname) {
  return pathname.startsWith('/assets/') || STATIC_PATH_RE.test(pathname);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    // Serve the isolated browser demo before falling through to React SSR.
    if (/^\/digital\/(client|owner)\/?$/.test(pathname)) {
      return env.ASSETS.fetch(request);
    }

    if (pathname.startsWith('/api/') || pathname === '/api' || pathname.startsWith('/uploads/')) {
      return proxyToBackend(request, env);
    }

    if (isStaticAsset(pathname) && pathname !== '/robots.txt' && pathname !== '/sitemap.xml') {
      return env.ASSETS.fetch(request);
    }

    try {
      const result = await render(url.pathname + url.search);

      if (result.body !== undefined) {
        return new Response(result.body, {
          status: result.status || 200,
          headers: {
            'Content-Type': result.contentType || 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
          }
        });
      }

      const template = await indexTemplate(request, env);
      const html = template
        .replace('<!--app-head-->', result.head || '')
        .replace('<!--app-html-->', result.html || '')
        .replace('<!--app-state-->', result.state || '')
        .replace('<html lang="en"', `<html lang="${result.lang || 'en'}"`);

      return new Response(html, {
        status: result.status || 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=600',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'X-Frame-Options': 'SAMEORIGIN'
        }
      });
    } catch (error) {
      console.error('[cloudflare-ssr]', error);
      try {
        return await env.ASSETS.fetch(new Request(new URL('/index.html', request.url), { method: 'GET' }));
      } catch {
        return new Response('Internal Server Error', { status: 500 });
      }
    }
  }
};
