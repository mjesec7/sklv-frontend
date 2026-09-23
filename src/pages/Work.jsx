import { DesignServices } from '../components/BusinessSections.jsx';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { Seo } from '../lib/seo.jsx';
import { resolveContact } from '../lib/contact.js';
import { assetUrl } from '../lib/api.js';

export default function Work() {
  const { t, lang } = useLang();
  const to = useLocalizedPath();
  const { content, portfolio } = useSiteData();

  const cases = portfolio.filter(p => p.visible !== 0);
  const contact = resolveContact(content);

  return (
    <main>
      <Seo
        title={content[`seo_work_title_${lang}`] || content.seo_work_title || t('work_page_title')}
        description={content[`seo_work_desc_${lang}`] || content.seo_work_desc || t('work_page_sub')}
        image={cases[0]?.images?.[0] || '/assets/cafe-togo.webp'}
        lang={lang}
        /* An empty portfolio should not be indexed as a thin page; it starts
           being indexed the moment there is a case study on it. */
        noindex={cases.length === 0}
      />

      <section className="page-hero">
        <div className="wrap">
          <Reveal as="p" className="kicker">{t('work_kicker')}</Reveal>
          <Reveal as="h1" className="display" delay="1">
            {t('work_page_title').split(' ')[0]} <span className="it wine">{t('work_page_title').split(' ').slice(1).join(' ')}</span>
          </Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 22 }} delay="2">{t('work_page_sub')}</Reveal>
        </div>
      </section>

      <section className="work" style={{ padding: 'clamp(40px,6vw,80px) 0 clamp(72px,10vw,140px)' }}>
        <div className="wrap">
          {cases.length === 0 ? (
            /* Honest about the gap rather than pretending, and still gives the
               visitor a next step. Replaced automatically once case studies are
               published from the admin panel. */
            <Reveal className="work-empty">
              <h2>{t('work_empty_title')}</h2>
              <p>{t('work_empty_body')}</p>
              <div className="work-empty-actions">
                <a className="btn tg-primary" href={contact.telegram} target="_blank" rel="noreferrer">
                  {t('work_empty_cta')} <span className="arr">→</span>
                </a>
                <Link className="btn ghost" to={to('products')}>{t('nav_products')} <span className="arr">→</span></Link>
              </div>
            </Reveal>
          ) : (
            <div className="case-list">
              {cases.map((p, i) => (
                <Reveal as="article" className="case" key={p.slug}>
                  <div className="case-visual">
                    <img
                      src={assetUrl(p.images?.[0] || '/assets/hero-bags.webp')}
                      alt={p.title}
                      loading={i < 1 ? 'eager' : 'lazy'}
                      width="800" height="600"
                    />
                    <span className="case-index">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div>
                    <h2>{p.title}</h2>
                    <p className="case-desc">{p.description}</p>
                    <dl className="case-meta">
                      {p.client && <div><dt>{t('work_client')}</dt><dd>{p.client}</dd></div>}
                      {p.industry && <div><dt>{t('work_industry')}</dt><dd>{p.industry}</dd></div>}
                      {p.services && <div><dt>{t('work_services')}</dt><dd>{p.services}</dd></div>}
                      {p.product_types && <div><dt>{t('work_products')}</dt><dd>{p.product_types}</dd></div>}
                    </dl>
                    {p.palette?.length > 0 && (
                      <div className="palette-dots">
                        {p.palette.map(hex => <i key={hex} style={{ background: hex }} title={hex} />)}
                        <span>Palette</span>
                      </div>
                    )}
                    {p.images?.length > 1 && (
                      <div className="case-thumbs">
                        {p.images.slice(1, 5).map(src => <img key={src} src={assetUrl(src)} alt="" loading="lazy" />)}
                      </div>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          )}

          {cases.length > 0 && (
            <Reveal style={{ marginTop: 'clamp(48px,7vw,80px)', textAlign: 'center' }}>
              <Link to={`${to('')}#inquiry`} className="btn wine">{t('nav_start')} <span className="arr">→</span></Link>
            </Reveal>
          )}
        </div>
      </section>
      <DesignServices />
    </main>
  );
}
