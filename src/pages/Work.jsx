import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import { useLang } from '../lib/i18n.jsx';
import { useAsync, usePageMeta } from '../lib/hooks.js';
import { fetchPortfolio } from '../lib/api.js';

export default function Work({ content }) {
  const { t } = useLang();
  const { data: portfolio, loading } = useAsync(fetchPortfolio, []);
  usePageMeta(content.seo_work_title, content.seo_work_desc);

  const cases = portfolio || [];

  return (
    <main>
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
          {loading && <p className="empty-note">{t('loading')}</p>}
          <div className="case-list">
            {cases.map((p, i) => (
              <Reveal as="article" className="case" key={p.slug}>
                <div className="case-visual">
                  <img src={p.images?.[0] || '/assets/hero-bags.png'} alt={p.title} loading={i < 1 ? 'eager' : 'lazy'} width="800" height="600" />
                  <span className="case-index">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <div>
                  <h3>{p.title}</h3>
                  <p className="case-desc">{p.description}</p>
                  <dl className="case-meta">
                    <div><dt>{t('work_client')}</dt><dd>{p.client}</dd></div>
                    <div><dt>{t('work_industry')}</dt><dd>{p.industry}</dd></div>
                    <div><dt>{t('work_services')}</dt><dd>{p.services}</dd></div>
                    <div><dt>{t('work_products')}</dt><dd>{p.product_types}</dd></div>
                  </dl>
                  {p.palette?.length > 0 && (
                    <div className="palette-dots">
                      {p.palette.map(hex => <i key={hex} style={{ background: hex }} title={hex} />)}
                      <span>Palette</span>
                    </div>
                  )}
                  {p.images?.length > 1 && (
                    <div className="case-thumbs">
                      {p.images.slice(1, 5).map(src => <img key={src} src={src} alt="" loading="lazy" />)}
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal style={{ marginTop: 'clamp(48px,7vw,80px)', textAlign: 'center' }}>
            <Link to="/#inquiry" className="btn wine">{t('nav_start')} <span className="arr">→</span></Link>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
