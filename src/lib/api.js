import { withPackagingDefaults } from './packaging-content.js';
/*
 * On the client, requests go to a same-origin /api (proxied in dev, rewritten
 * in production) unless VITE_API_URL names a separate backend origin.
 * During SSR there is no origin to be relative to, so the server needs an
 * absolute base — SSR_API_URL / VITE_API_URL, resolved at request time.
 */
const isServer = typeof window === 'undefined';

const clean = value => String(value || '').trim().replace(/\/+$/, '').replace(/\/api$/, '');

const configuredOrigin = clean(import.meta.env.VITE_API_URL);

function serverOrigin() {
  /* process is not defined in the browser bundle; only read it on the server. */
  const env = typeof process !== 'undefined' ? process.env : {};
  return clean(env.SSR_API_URL || env.VITE_API_URL || configuredOrigin) || 'http://localhost:4000';
}

export function apiBase() {
  if (isServer) return `${serverOrigin()}/api`;
  return configuredOrigin ? `${configuredOrigin}/api` : '/api';
}

/**
 * Absolute origin for canonical URLs, og:image and the sitemap. Relative
 * og:image paths are why Telegram link previews render without an image.
 */
export const SITE_ORIGIN = clean(
  (typeof process !== 'undefined' && process.env?.SITE_ORIGIN) || import.meta.env.VITE_SITE_ORIGIN
) || 'https://sklv.uz';

export const absoluteUrl = pathOrUrl => {
  const value = String(pathOrUrl || '');
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`;
};

/**
 * Resolve an image path stored in the database.
 *
 * Only user uploads live on the backend origin. `/assets/…` are files bundled
 * with this app and must stay same-origin — prefixing them with the API host
 * points them at a domain that does not serve them.
 */
export const assetUrl = value => {
  const raw = String(value || '');
  if (!raw) return raw;
  if (/^(?:https?:|data:|blob:)/i.test(raw)) return raw;
  if (!raw.startsWith('/uploads/')) return raw;
  const origin = isServer ? serverOrigin() : configuredOrigin;
  return origin ? `${origin}${raw}` : raw;
};

async function getJSON(path, fallback) {
  try {
    /* SSR must never hang a page render on a slow backend. */
    const signal = typeof AbortSignal?.timeout === 'function' && isServer
      ? AbortSignal.timeout(6000)
      : undefined;
    const res = await fetch(apiBase() + path, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`[api] ${path} failed, using fallback:`, err.message);
    return fallback;
  }
}

export const fetchContent = () => getJSON('/content', {});
export const fetchCategories = () => getJSON('/categories', []);
export const fetchProducts = (params = '') => getJSON(`/products${params}`, []);
export const fetchPortfolio = (params = '') => getJSON(`/portfolio${params}`, []);
export const fetchReferences = () => getJSON('/references', []);

/** Everything the shell and any route may need, in one parallel batch. */
export async function fetchSiteData() {
  const [content, categories, products, portfolio, references] = await Promise.all([
    fetchContent(), fetchCategories(), fetchProducts(), fetchPortfolio(), fetchReferences()
  ]);
  return withPackagingDefaults({ content, categories, products, portfolio, references });
}

export async function submitInquiry(formData) {
  const res = await fetch(`${apiBase()}/inquiries`, { method: 'POST', body: formData });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
