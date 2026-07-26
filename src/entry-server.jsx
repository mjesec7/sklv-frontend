import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import Root from './Root.jsx';
import { fetchSiteData } from './lib/api.js';
import { renderHead } from './lib/seo.jsx';
import { splitLocale } from './lib/routes.js';
import { buildSitemap, ROBOTS_TXT } from './lib/sitemap.js';

/*
 * Serialized state has to survive being embedded in an inline <script>:
 * a literal "</script>" would close the tag early, and U+2028/U+2029 are raw
 * line terminators in JavaScript source even though JSON permits them.
 * The pattern is built with RegExp so this file stays pure ASCII.
 */
const LINE_SEPARATORS = new RegExp('[\\u2028\\u2029]', 'g');

const serialize = data => JSON.stringify(data)
  .replace(/</g, '\\u003c')
  .replace(LINE_SEPARATORS, ch => '\\u202' + (ch.charCodeAt(0) - 0x2020).toString(16));

/**
 * Render one request.
 * Returns { html, head, lang, status, state } for the caller to splice into the
 * template, or { body, contentType } for non-HTML routes (sitemap, robots).
 */
export async function render(url) {
  const pathname = new URL(url, 'http://localhost').pathname;

  const siteData = await fetchSiteData();

  /* Machine-readable routes, generated from the same live data as the pages. */
  if (pathname === '/sitemap.xml') {
    return { body: buildSitemap(siteData), contentType: 'application/xml; charset=utf-8', status: 200 };
  }
  if (pathname === '/robots.txt') {
    return { body: ROBOTS_TXT, contentType: 'text/plain; charset=utf-8', status: 200 };
  }

  const collector = {};
  const html = renderToString(
    <StaticRouter location={url}>
      <Root siteData={siteData} collector={collector} />
    </StaticRouter>
  );

  return {
    html,
    head: renderHead(collector.head),
    lang: splitLocale(pathname).lang,
    /* Only the 404 page sets this; a thin-but-real page stays 200 with noindex. */
    status: collector.status || 200,
    state: `<script>window.__SKLV_DATA__=${serialize(siteData)}</script>`
  };
}
