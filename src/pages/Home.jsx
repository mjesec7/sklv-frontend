import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import InquiryForm from '../components/InquiryForm.jsx';
import BoldHero from '../components/BoldHero.jsx';
import { useLang, localName } from '../lib/i18n.jsx';
import { useAsync, usePageMeta } from '../lib/hooks.js';
import { fetchCategories, fetchPortfolio } from '../lib/api.js';

const SERVICES = [
  { num: '01', title: 'svc1_title', items: 'svc1_items', img: '/assets/service-brand-design.jpg', contentKey: 'service_brand' },
  { num: '02', title: 'svc2_title', items: 'svc2_items', img: '/assets/service-web-tech.jpg', contentKey: 'service_web' },
  { num: '03', title: 'svc3_title', items: 'svc3_items', img: '/assets/service-packaging.jpg', contentKey: 'service_packaging' },
  { num: '04', title: 'svc4_title', items: 'svc4_items', img: '/assets/service-sourcing.jpg', contentKey: 'service_sourcing' }
];

const STEPS = [1, 2, 3, 4, 5, 6];

export default function Home({ content }) {
  const { t, lang } = useLang();
  const { data: categories } = useAsync(fetchCategories, []);
  const { data: portfolio } = useAsync(() => fetchPortfolio('?featured=1'), []);

  usePageMeta(content.seo_home_title, content.seo_home_desc);

  const cats = categories || [];
  const cases = useMemo(() => (portfolio || []).slice(0, 4), [portfolio]);
  const scrollTo = id => e => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };
  const localizedContent = key => content[`${key}_${lang}`] || (lang === 'en' ? content[key] : '');

  return (
    <main>
      <BoldHero content={content} t={t} lang={lang} scrollTo={scrollTo} />

      {/* ============ 2 · SERVICES ============ */}
      <section className="services section" id="services">
        <div className="wrap">
          <Reveal as="p" className="kicker on-dark">{t('services_kicker')}</Reveal>
          <Reveal as="h2" className="display" style={{ fontSize: 'clamp(38px,5.6vw,76px)' }} delay="1">
            {t('services_title').split('.')[0]}. <span className="it" style={{ color: 'var(--gold)' }}>{t('services_title').split('.').slice(1).join('.') || ''}</span>
          </Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 22 }} delay="2">{t('services_sub')}</Reveal>

          <div className="svc-grid">
            {SERVICES.map((s, i) => (
              <Reveal as="article" className="svc" key={s.num} delay={String(i % 2)}>
                <span className="svc-num">{s.num}</span>
                <h3>{t(s.title)}</h3>
                <ul>
                  {(content[s.contentKey] ? t(s.items) : t(s.items)).split('|').map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <img className="svc-img" src={s.img} alt="" aria-hidden="true" loading="lazy" width="1122" height="1402" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 3 · PROCESS ============ */}
      <section className="section" id="process">
        <div className="wrap">
          <div className="process-grid">
            <div className="process-side">
              <Reveal as="p" className="kicker">{t('process_kicker')}</Reveal>
              <Reveal as="h2" className="display" delay="1">{t('process_title')}</Reveal>
            </div>
            <div className="steps">
              {STEPS.map((n, i) => (
                <Reveal as="div" className="step" key={n} delay={String(i % 2)}>
                  <span className="step-num">0{n}</span>
                  <div>
                    <h3>{t(`step${n}_t`)}</h3>
                    <p>{t(`step${n}_d`)}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ============ 4 · PRODUCT CATEGORIES ============ */}
      <section className="section" id="catalogue" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal as="p" className="kicker">{t('cats_kicker')}</Reveal>
          <Reveal as="h2" className="display" style={{ fontSize: 'clamp(38px,5.6vw,76px)' }} delay="1">{t('cats_title')}</Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 20 }} delay="2">{t('cats_sub')}</Reveal>

          <div className="cat-grid">
            {cats.map((c, i) => (
              <Reveal as={Link} to={`/products?category=${c.slug}`} className="cat-card" key={c.slug} delay={String(i % 3)}>
                <figure>
                  {c.image && <img src={c.image} alt={localName(c, lang)} loading="lazy" width="400" height="400" />}
                  <figcaption>
                    {localName(c, lang)}
                    <span className="arr">→</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          <Reveal className="pricing-note">
            <p><strong>{t('cats_pricing').split('.')[0]}.</strong> {t('cats_pricing').split('.').slice(1).join('.')}</p>
            <a href="#inquiry" className="btn wine" onClick={scrollTo('inquiry')}>{t('cats_cta')} <span className="arr">→</span></a>
          </Reveal>
        </div>
      </section>

      {/* ============ 5 · FEATURED WORK ============ */}
      <section className="work section" id="work">
        <div className="wrap">
          <Reveal as="p" className="kicker">{t('work_kicker')}</Reveal>
          <Reveal as="h2" className="display" style={{ fontSize: 'clamp(36px,5.2vw,70px)', maxWidth: '18ch' }} delay="1">
            {t('work_title')}
          </Reveal>

          <div className="case-list">
            {cases.map((p, i) => (
              <Reveal as="article" className="case" key={p.slug}>
                <div className="case-visual">
                  <img src={p.images?.[0] || '/assets/hero-bags.png'} alt={p.title} loading="lazy" width="800" height="600" />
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

          <Reveal style={{ marginTop: 'clamp(40px,6vw,64px)', textAlign: 'center' }}>
            <Link to="/work" className="btn ghost">{t('work_view_all')} <span className="arr">→</span></Link>
          </Reveal>
        </div>
      </section>

      {/* ============ INQUIRY ============ */}
      <section className="inquiry section" id="inquiry">
        <div className="wrap">
          <Reveal as="p" className="kicker on-dark">{t('inq_kicker')}</Reveal>
          <Reveal as="h2" className="display" style={{ fontSize: 'clamp(38px,5.6vw,76px)', maxWidth: '16ch' }} delay="1">
            {t('inq_title')}
          </Reveal>
          <div className="inq-grid">
            <div className="inq-side">
              <p className="lead">{t('inq_sub')}</p>
              <div className="moq-chip">
                <strong>{localizedContent('moq_text') || t('moq_line')}</strong>
                {t('moq_note')}
              </div>
            </div>
            <Reveal delay="1">
              <InquiryForm categories={cats} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ CONTACT ============ */}
      <section className="section" id="contact">
        <div className="wrap">
          <Reveal as="p" className="kicker">{t('contact_kicker')}</Reveal>
          <Reveal as="h2" className="display" style={{ fontSize: 'clamp(36px,5.2vw,70px)' }} delay="1">{t('contact_title')}</Reveal>
          <div className="contact-grid">
            <div className="contact-rows">
              <a className="contact-row" href={`tel:${(content.phone || '').replace(/[^+\d]/g, '')}`}>
                <span className="k">{t('contact_phone')}</span>
                <span className="v">{content.phone || '+998 — add in admin'}</span>
              </a>
              <a className="contact-row" href={content.telegram || '#'} target="_blank" rel="noreferrer">
                <span className="k">{t('contact_tg')}</span>
                <span className="v">{(content.telegram || '').replace('https://t.me/', '@') || '@sklv'}</span>
              </a>
              <a className="contact-row" href={content.instagram || '#'} target="_blank" rel="noreferrer">
                <span className="k">{t('contact_ig')}</span>
                <span className="v">{(content.instagram || '').replace('https://instagram.com/', '@') || '@sklv'}</span>
              </a>
              <a className="contact-row" href={`mailto:${content.email || ''}`}>
                <span className="k">{t('contact_email')}</span>
                <span className="v">{content.email || 'hello@sklv.uz'}</span>
              </a>
              <div className="contact-row">
                <span className="k">{t('contact_loc')}</span>
                <span className="v">{content.location || 'Tashkent, Uzbekistan'}</span>
              </div>
            </div>
            <div className="contact-card">
              <h3>SKLV</h3>
              <p>{t('contact_sub')}</p>
              <div className="contact-ctas">
                <a className="btn wine" href={`tel:${(content.phone || '').replace(/[^+\d]/g, '')}`}>
                  {t('contact_call')}
                </a>
                <a className="btn ghost" href="#inquiry" onClick={scrollTo('inquiry')}>
                  {t('contact_send')} <span className="arr">→</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
