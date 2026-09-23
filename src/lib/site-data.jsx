import { withPackagingDefaults } from './packaging-content.js';
import { createContext, useContext } from 'react';

/*
 * Data is fetched once — on the server during SSR, and read from the
 * serialized payload during hydration — so pages render fully formed in the
 * HTML instead of flashing empty and filling in from useEffect.
 */
const EMPTY = { content: {}, categories: [], products: [], portfolio: [], references: [] };

const SiteDataContext = createContext(EMPTY);

export function SiteDataProvider({ value, children }) {
  return <SiteDataContext.Provider value={withPackagingDefaults(value)}>{children}</SiteDataContext.Provider>;
}

export const useSiteData = () => useContext(SiteDataContext);

/** Comma- or newline-separated content value → trimmed array. */
export const contentList = value => String(value || '')
  .split(/[\n,]/)
  .map(s => s.trim())
  .filter(Boolean);
