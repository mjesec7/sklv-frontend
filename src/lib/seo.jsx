import { createContext, useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { LANGS, DEFAULT_LANG, pathForLang } from './routes.js';
import { SITE_ORIGIN, absoluteUrl } from './api.js';

/*
 * One SEO component that works in both directions:
 *   · during SSR it records the tags on a collector the server reads back and
 *     writes into <head>, so crawlers and Telegram see them in the response;
 *   · in the browser it syncs the same tags into the live document on
 *     client-side navigation.
 */
const HeadContext = createContext(null);

export function HeadCollector({ collector, children }) {
  return <HeadContext.Provider value={collector}>{children}</HeadContext.Provider>;
}

/* A purpose-built 1200x630 JPEG. The site itself serves WebP, but link-preview
   scrapers are the one place WebP support is still uneven, and social cards
   want a landscape crop rather than a square product shot. */
const OG_FALLBACK = '/assets/og-default.jpg';

/* "/ru" and "/ru/" must not produce two canonicals for the same page. */
const normalizePath = p => {
  const value = String(p || '/');
  return value.length > 1 ? value.replace(/\/+$/, '') || '/' : '/';
};

function buildHead({ title, description, image, type = 'website', pathname, lang, noindex, jsonLd }) {
  const canonicalPath = normalizePath(pathname);
  const canonical = absoluteUrl(canonicalPath);
  /* Absolute, always — a relative og:image is why Telegram previews came
     through without an image. */
  const ogImage = absoluteUrl(image || OG_FALLBACK);

  const alternates = LANGS.map(l => ({
    lang: l,
    href: absoluteUrl(pathForLang(canonicalPath, l))
  }));

  const meta = [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: ogImage },
    { property: 'og:image:alt', content: title },
    { property: 'og:url', content: canonical },
    { property: 'og:type', content: type },
    { property: 'og:site_name', content: 'SKLV' },
    { property: 'og:locale', content: { en: 'en_US', ru: 'ru_RU', uz: 'uz_UZ' }[lang] || 'en_US' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: ogImage }
  ].filter(m => m.content);

  if (noindex) meta.push({ name: 'robots', content: 'noindex,follow' });

  const link = [
    { rel: 'canonical', href: canonical },
    ...alternates.map(a => ({ rel: 'alternate', hreflang: a.lang, href: a.href })),
    /* x-default points at the unprefixed English page for unmatched locales. */
    { rel: 'alternate', hreflang: 'x-default', href: absoluteUrl(pathForLang(canonicalPath, DEFAULT_LANG)) }
  ];

  return { title, lang, meta, link, jsonLd: jsonLd ? [].concat(jsonLd) : [] };
}

const escapeAttr = value => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* Marks tags this module owns, so the server's set and the client's set are
   the same set and hydration replaces rather than duplicates. */
const MANAGED = 'data-sklv-head';

/**
 * Serialize a collected head into the HTML string the server injects.
 *
 * Every tag carries the same marker the client cleanup looks for. Without it,
 * hydration would append a second canonical, a second set of hreflang links and
 * a second JSON-LD block rather than replacing the server's — and two
 * conflicting canonicals make search engines discard the signal altogether.
 */
export function renderHead(head) {
  if (!head) return '';
  const parts = [];
  if (head.title) parts.push(`<title>${escapeAttr(head.title)}</title>`);
  for (const m of head.meta || []) {
    const key = m.name ? `name="${escapeAttr(m.name)}"` : `property="${escapeAttr(m.property)}"`;
    parts.push(`<meta ${key} content="${escapeAttr(m.content)}" ${MANAGED} />`);
  }
  for (const l of head.link || []) {
    const attrs = Object.entries(l).map(([k, v]) => `${k}="${escapeAttr(v)}"`).join(' ');
    parts.push(`<link ${attrs} ${MANAGED} />`);
  }
  for (const block of head.jsonLd || []) {
    /* </script> inside JSON would end the tag early. */
    const json = JSON.stringify(block).replace(/</g, '\\u003c');
    parts.push(`<script type="application/ld+json" ${MANAGED}>${json}</script>`);
  }
  return parts.join('\n    ');
}

/* ---------- client-side head syncing ---------- */

function syncDocumentHead(head) {
  if (head.title) document.title = head.title;
  document.documentElement.lang = head.lang;

  document.head.querySelectorAll(`[${MANAGED}]`).forEach(el => el.remove());

  const add = (tag, attrs) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.setAttribute(MANAGED, '');
    document.head.appendChild(el);
  };

  for (const m of head.meta || []) {
    /* The static description in index.html is not marked managed; replace it so
       there is never more than one. */
    const selector = m.name ? `meta[name="${m.name}"]` : `meta[property="${m.property}"]`;
    document.head.querySelector(selector)?.remove();
    add('meta', m.name ? { name: m.name, content: m.content } : { property: m.property, content: m.content });
  }
  for (const l of head.link || []) add('link', l);
  for (const block of head.jsonLd || []) {
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.textContent = JSON.stringify(block);
    el.setAttribute(MANAGED, '');
    document.head.appendChild(el);
  }
}

/**
 * Declare the page's head. Render it anywhere inside a route component.
 * `path` defaults to the current location, so canonical/hreflang stay correct.
 */
export function Seo({ title, description, image, type, noindex, status, jsonLd, lang, path }) {
  const location = useLocation();
  const collector = useContext(HeadContext);
  const pathname = path || location.pathname;
  const head = buildHead({ title, description, image, type, pathname, lang, noindex, jsonLd });

  /* Server: record during render — effects never run there.
     `status` is separate from `noindex`: a genuinely missing URL should answer
     404, but a real page that is merely thin (an empty portfolio) stays 200. */
  if (collector) {
    collector.head = head;
    if (status) collector.status = status;
  }

  const serialized = JSON.stringify(head);
  useEffect(() => { syncDocumentHead(JSON.parse(serialized)); }, [serialized]);

  return null;
}

/** Organization JSON-LD, emitted once from the home page. */
export function organizationJsonLd({ content, references }) {
  const sameAs = [content.telegram, content.instagram].filter(Boolean);
  const node = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'SKLV',
    url: SITE_ORIGIN,
    logo: absoluteUrl('/favicon.png'),
    description: content.seo_home_desc || undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Tashkent',
      addressCountry: 'UZ',
      streetAddress: content.company_address || undefined
    },
    areaServed: 'UZ',
    sameAs: sameAs.length ? sameAs : undefined
  };
  if (content.phone) {
    node.contactPoint = [{
      '@type': 'ContactPoint',
      telephone: content.phone,
      contactType: 'sales',
      availableLanguage: ['ru', 'uz', 'en']
    }];
  }
  if (content.company_legal_name) node.legalName = content.company_legal_name;
  if (content.company_tax_id) node.taxID = content.company_tax_id;
  if (references?.length) {
    node.knowsAbout = references.map(r => r.products).filter(Boolean).slice(0, 8);
  }
  return node;
}

/** Breadcrumbs help category pages surface as their own result. */
export function breadcrumbJsonLd(trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path)
    }))
  };
}

/** A category page listing its products reads as a product list to crawlers. */
export function itemListJsonLd(name, products, pathFor) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 30).map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.name,
      url: absoluteUrl(pathFor(p))
    }))
  };
}
