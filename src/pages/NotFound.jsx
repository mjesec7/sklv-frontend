import { Link } from 'react-router-dom';
import '../styles/configurator-next.css';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { Seo } from '../lib/seo.jsx';
import { localName } from '../lib/i18n.jsx';

/*
 * A real 404 that offers the routes that do exist, and reports noindex so the
 * SSR handler can answer with a 404 status instead of a soft 200.
 */
export default function NotFound() {
  const { t, lang } = useLang();
  const to = useLocalizedPath();
  const { categories } = useSiteData();

  return (
    <main className="next-missing">
      <Seo title={`${t('nf_title')} — SKLV`} description={t('nf_sub')} lang={lang} noindex status={404} />
      <section className="next-missing-shell">
        <div className="wrap">
          <p className="next-missing-tag">SKLV / 404</p>
          <h1>{t('nf_title')}</h1>
          <p>{t('nf_sub')}</p>
          <nav className="next-missing-links">
            <Link to={to('')}>{t('nf_home')}</Link>
            <Link to={to('products')}>{t('nf_products')}</Link>
            <Link to={to('pricing')}>{t('pricing_title')}</Link>
            {categories.slice(0, 6).map(c => (
              <Link key={c.slug} to={to(`products/${c.slug}`)}>{localName(c, lang)}</Link>
            ))}
          </nav>
        </div>
      </section>
    </main>
  );
}
