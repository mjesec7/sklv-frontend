import { LANGS, DEFAULT_LANG, localizedPath } from './routes.js';
import { SITE_ORIGIN, absoluteUrl } from './api.js';

/*
 * Generated from live data, so a category added in the admin panel appears in
 * the sitemap without a redeploy. Each page is listed once per language with
 * reciprocal xhtml:link alternates — the machine-readable half of hreflang.
 */

const STATIC_PATHS = [
  { path: '', priority: '1.0', changefreq: 'weekly' },
  { path: 'products', priority: '0.9', changefreq: 'weekly' },
  { path: 'configurator', priority: '0.9', changefreq: 'monthly' },
  { path: 'work', priority: '0.8', changefreq: 'monthly' },
  { path: 'pricing', priority: '0.7', changefreq: 'monthly' },
  { path: 'services/web', priority: '0.5', changefreq: 'monthly' }
];

const xmlEscape = value => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&apos;');

function urlEntry({ path, priority, changefreq, lastmod }) {
  return LANGS.map(lang => {
    const loc = absoluteUrl(localizedPath(path, lang));
    const alternates = [
      ...LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${xmlEscape(absoluteUrl(localizedPath(path, l)))}" />`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(absoluteUrl(localizedPath(path, DEFAULT_LANG)))}" />`
    ].join('\n');
    return [
      '  <url>',
      `    <loc>${xmlEscape(loc)}</loc>`,
      alternates,
      lastmod ? `    <lastmod>${xmlEscape(String(lastmod).slice(0, 10))}</lastmod>` : '',
      changefreq ? `    <changefreq>${changefreq}</changefreq>` : '',
      priority ? `    <priority>${priority}</priority>` : '',
      '  </url>'
    ].filter(Boolean).join('\n');
  }).join('\n');
}

export function buildSitemap({ categories = [], portfolio = [] } = {}) {
  const entries = [...STATIC_PATHS];

  /* Category landing pages: the URLs that can actually rank for
     "стаканы с логотипом Ташкент" and friends. */
  for (const c of categories) {
    if (c.visible === 0) continue;
    entries.push({ path: `products/${c.slug}`, priority: '0.8', changefreq: 'weekly' });
  }

  const lastmod = portfolio.reduce((latest, p) => (p.updated_at > latest ? p.updated_at : latest), '');
  if (portfolio.length) {
    const work = entries.find(e => e.path === 'work');
    if (work) work.lastmod = lastmod;
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    entries.map(urlEntry).join('\n'),
    '</urlset>',
    ''
  ].join('\n');
}

export const ROBOTS_TXT = `User-agent: *
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
