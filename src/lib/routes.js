/*
 * Locale-prefixed routing. English is served unprefixed at the root; Russian
 * and Uzbek live under /ru and /uz. This is what makes hreflang meaningful —
 * each language needs its own crawlable URL, and in Tashkent the Russian
 * queries ("стаканы с логотипом", "крафт пакеты с печатью") are the ones that
 * matter most commercially.
 */
export const LANGS = ['en', 'ru', 'uz'];
export const DEFAULT_LANG = 'en';

/** Route ids, used for cross-language URL building and the sitemap. */
export const ROUTES = {
  home: '',
  products: 'products',
  category: 'products/:category',
  work: 'work',
  webServices: 'services/web',
  pricing: 'pricing',
  configurator: 'configurator'
};

/** Prefix a language-agnostic path with the locale segment. */
export function localizedPath(path = '', lang = DEFAULT_LANG) {
  const clean = String(path).replace(/^\/+|\/+$/g, '');
  const prefix = lang === DEFAULT_LANG ? '' : `/${lang}`;
  return clean ? `${prefix}/${clean}` : (prefix || '/');
}

/** Split a pathname into its locale and the remaining language-agnostic path. */
export function splitLocale(pathname = '/') {
  const segments = String(pathname).replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  if (segments.length && LANGS.includes(segments[0]) && segments[0] !== DEFAULT_LANG) {
    return { lang: segments[0], path: segments.slice(1).join('/') };
  }
  return { lang: DEFAULT_LANG, path: segments.join('/') };
}

/** Same page, other language — used by the language switcher and hreflang tags. */
export const pathForLang = (pathname, lang) => localizedPath(splitLocale(pathname).path, lang);

/**
 * Every route pattern React Router should match, once per language.
 * `key` identifies the page; `path` is the router pattern.
 */
export function routePatterns(routePath) {
  return LANGS.map(lang => ({ lang, path: localizedPath(routePath, lang) }));
}
