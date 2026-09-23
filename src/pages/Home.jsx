import { BusinessIntro, Industries, StartingPrices, OrderFAQ, DesignServices } from '../components/BusinessSections.jsx';
import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import InquiryForm from '../components/InquiryForm.jsx';
import BoldHero from '../components/BoldHero.jsx';
import Trust from '../components/Trust.jsx';
import ContactChoice from '../components/ContactChoice.jsx';
import { useLang, localName, useLocalizedPath } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { Seo, organizationJsonLd } from '../lib/seo.jsx';
import { resolveContact } from '../lib/contact.js';
import { assetUrl } from '../lib/api.js';

/*
 * Service order is deliberate. A café owner buying cups should see packaging
 * first and never wonder whether it is a side project: packaging, then the
 * design that makes it, then the production discipline behind it. Web/tech has
 * its own page and is referenced, not competed with, here.
 */
const SERVICES = [
  { num: '01', title: 'svc_packaging_title', items: 'svc_packaging_items', img: '/assets/service-packaging.webp', contentKey: 'service_packaging' },
  { num: '02', title: 'svc_brand_title', items: 'svc_brand_items', img: '/assets/service-brand-design.webp', contentKey: 'service_brand' },
  /* Sourcing sold as vetting, sampling, colour proofs and QC — the value —
     rather than as geography, which only advertises the wait. */
  { num: '03', title: 'svc_production_title', items: 'svc_production_items', img: '/assets/service-sourcing.webp', contentKey: 'service_sourcing' }
];

const STEPS = [1, 2, 3, 4, 5, 6];

export default function Home() {
  const { t, lang } = useLang();
  const to = useLocalizedPath();
  const { content, categories, references } = useSiteData();
  const formRef = useRef(null);

  const contact = useMemo(() => resolveContact(content), [content]);
  const scrollTo = id => e => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };
  const localizedContent = key => content[`${key}_${lang}`] || (lang === 'en' ? content[key] : '');

  /* The form is always rendered — it is only three fields now, and gating it
     behind a click would cost the server-rendered markup and no-JS submits.
     "Prefer a form?" just moves focus to it. */
  const revealForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    formRef.current?.querySelector('input')?.focus({ preventScroll: true });
  };

  return (
    <main>
      <Seo
        title={localizedContent('seo_home_title') || content.seo_home_title || t('services_title')}
        description={localizedContent('seo_home_desc') || content.seo_home_desc}
        image="/assets/og-default.jpg"
        lang={lang}
        jsonLd={organizationJsonLd({ content, references })}
      />

      <BoldHero content={content} t={t} lang={lang} scrollTo={scrollTo} />

      <BusinessIntro />
      <Industries />

      {/* ============ SERVICES — packaging leads ============ */}
      <section className="services section" id="services">
        <div className="wrap">
          <Reveal as="p" className="kicker on-dark">{t('services_kicker')}</Reveal>
          <Reveal as="h2" className="display" style={{ fontSize: 'clamp(38px,5.6vw,76px)' }} delay="1">
            {t('services_title').split('.')[0]}. <span className="it" style={{ color: 'var(--gold)' }}>{t('services_title').split('.').slice(1).join('.') || ''}</span>
          </Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 22 }} delay="2">{t('services_sub')}</Reveal>

          <div className="svc-grid svc-grid-3">
            {SERVICES.map((s, i) => (
              <Reveal as="article" className="svc" key={s.num} delay={String(i % 2)}>
                <span className="svc-num">{s.num}</span>
                <h3>{t(s.title)}</h3>
                <ul>
                  {t(s.items).split('|').map(item => <li key={item}>{item}</li>)}
                </ul>
                <img className="svc-img" src={s.img} alt="" aria-hidden="true" loading="lazy" width="1122" height="1402" />
              </Reveal>
            ))}
          </div>

          {/* Web/tech: acknowledged, subordinated, linked out. */}
          <Reveal className="svc-aside" delay="2">
            <div>
              <h3>{t('svc_web_title')}</h3>
              <p>{t('svc_web_note')}</p>
            </div>
            <Link to={to('services/web')} className="btn ghost-light">
              {t('svc_web_more')} <span className="arr">→</span>
            </Link>
          </Reveal>
        </div>
      </section>

      <DesignServices />

      {/* ============ PROCESS ============ */}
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

      {/* ============ TRUST ============ */}
      <Trust />

      {/* ============ PRODUCT CATEGORIES ============ */}
      <section className="section" id="catalogue" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal as="p" className="kicker">{t('cats_kicker')}</Reveal>
          <Reveal as="h2" className="display" style={{ fontSize: 'clamp(38px,5.6vw,76px)' }} delay="1">{t('cats_title')}</Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 20 }} delay="2">{t('cats_sub')}</Reveal>

          <div className="cat-grid">
            {categories.map((c, i) => (
              /* Category landing pages, not query strings — each is its own
                 indexable URL for searches like "коробки для выпечки". */
              <Reveal as={Link} to={to(`products/${c.slug}`)} className="cat-card" key={c.slug} delay={String(i % 3)}>
                <figure>
                  {c.image && <img src={assetUrl(c.image)} alt={localName(c, lang)} loading="lazy" width="400" height="400" />}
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
            <div className="pricing-note-actions">
              <Link to={to('pricing')} className="btn ghost">{t('pricing_title')} <span className="arr">→</span></Link>
              <a href="#inquiry" className="btn wine" onClick={scrollTo('inquiry')}>{t('cats_cta')} <span className="arr">→</span></a>
            </div>
          </Reveal>
        </div>
      </section>

      <StartingPrices />
      <OrderFAQ />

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
              <div className="direct-contact">
                <p>{t('contact_direct')}</p>
                <a href={contact.phoneHref}>
                  <span>{t('contact_phone')}</span>
                  <strong>{contact.phone}</strong>
                </a>
                <a href={contact.telegram} target="_blank" rel="noreferrer">
                  <span>{t('contact_tg')}</span>
                  <strong>{contact.telegramLabel}</strong>
                </a>
                <a href={contact.instagram} target="_blank" rel="noreferrer">
                  <span>{t('contact_ig')}</span>
                  <strong>{contact.instagramLabel}</strong>
                </a>
              </div>
            </div>

            <Reveal delay="1">
              {/* Telegram first; the form is the second path, not the only one. */}
              <ContactChoice contact={contact} onFormRequest={revealForm} />
              <div ref={formRef} className="form-slot">
                <InquiryForm />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}
