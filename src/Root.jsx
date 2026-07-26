import { LangProvider } from './lib/i18n.jsx';
import { SiteDataProvider } from './lib/site-data.jsx';
import { HeadCollector } from './lib/seo.jsx';
import App from './App.jsx';

/**
 * The provider stack shared by the server and client entries, so both render
 * from identical context and hydration matches.
 * `collector` is only passed on the server, to capture <head> during render.
 */
export default function Root({ siteData, collector }) {
  return (
    <HeadCollector collector={collector}>
      <LangProvider>
        <SiteDataProvider value={siteData}>
          <App />
        </SiteDataProvider>
      </LangProvider>
    </HeadCollector>
  );
}
