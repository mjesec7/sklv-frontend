import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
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
    <main>
      <Seo title={`${t('nf_title')} — SKLV`} description={t('nf_sub')} lang={lang} noindex status={404} />
      <section className="page-hero not-found">
        <div className="wrap">
          <Reveal as="p" className="kicker">404</Reveal>
          <Reveal as="h1" className="display" delay="1">{t('nf_title')}</Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 20 }} delay="2">{t('nf_sub')}</Reveal>
          <Reveal className="nf-links" delay="3">
            <Link to={to('')}>{t('nf_home')}</Link>
            <Link to={to('products')}>{t('nf_products')}</Link>
            <Link to={to('pricing')}>{t('pricing_title')}</Link>
            {categories.slice(0, 6).map(c => (
              <Link key={c.slug} to={to(`products/${c.slug}`)}>{localName(c, lang)}</Link>
            ))}
          </Reveal>
        </div>
      </section>
    </main>
  );
}
