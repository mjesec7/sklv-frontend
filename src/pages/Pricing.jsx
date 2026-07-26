import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { Seo, breadcrumbJsonLd } from '../lib/seo.jsx';
import { resolveContact } from '../lib/contact.js';

/*
 * Quote-on-request, explained. The previous single line ("pricing on request")
 * told a buyer nothing and read as evasion. This page keeps the quoting model
 * but makes it legible: why there is no price list, what moves the number, what
 * you get for free, and what we need from you.
 */
const FACTORS = [
  ['pricing_f1_t', 'pricing_f1_d'],
  ['pricing_f2_t', 'pricing_f2_d'],
  ['pricing_f3_t', 'pricing_f3_d'],
  ['pricing_f4_t', 'pricing_f4_d'],
  ['pricing_f5_t', 'pricing_f5_d']
];

export default function Pricing() {
  const { t, lang } = useLang();
  const to = useLocalizedPath();
  const { content } = useSiteData();
  const contact = resolveContact(content);

  const leadTime = content[`pricing_lead_time_${lang}`] || content.pricing_lead_time || t('pricing_speed');
  const note = content[`pricing_note_${lang}`] || content.pricing_note;

  return (
    <main>
      <Seo
        title={`${t('pricing_title')} — SKLV`}
        description={t('pricing_sub')}
        lang={lang}
        jsonLd={breadcrumbJsonLd([
          { name: t('breadcrumb_home'), path: to('') },
          { name: t('pricing_title'), path: to('pricing') }
        ])}
      />

      <section className="page-hero">
        <div className="wrap">
          <Reveal as="p" className="kicker">{t('pricing_nav')}</Reveal>
          <Reveal as="h1" className="display" delay="1">{t('pricing_title')}</Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 22, maxWidth: '58ch' }} delay="2">
            {t('pricing_sub')}
          </Reveal>
          <Reveal className="pricing-speed" delay="3"><strong>{leadTime}</strong></Reveal>
        </div>
      </section>

      <section className="section pricing-page" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal className="pricing-why">
            <h2>{t('pricing_why_title')}</h2>
            <p className="lead">{t('pricing_why')}</p>
          </Reveal>

          <Reveal as="h2" className="pricing-h2">{t('pricing_factors_title')}</Reveal>
          <div className="pricing-factors">
            {FACTORS.map(([titleKey, descKey], i) => (
              <Reveal as="article" className="pricing-factor" key={titleKey} delay={String(i % 3)}>
                <span className="pricing-factor-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{t(titleKey)}</h3>
                <p>{t(descKey)}</p>
              </Reveal>
            ))}
          </div>

          <div className="pricing-columns">
            <Reveal as="article" className="pricing-col">
              <h2>{t('pricing_get_title')}</h2>
              <ul className="pricing-list check">
                <li>{t('pricing_get_1')}</li>
                <li>{t('pricing_get_2')}</li>
                <li>{t('pricing_get_3')}</li>
                <li>{t('pricing_get_4')}</li>
              </ul>
            </Reveal>
            <Reveal as="article" className="pricing-col" delay="1">
              <h2>{t('pricing_how_title')}</h2>
              <ul className="pricing-list num">
                <li>{t('pricing_how_1')}</li>
                <li>{t('pricing_how_2')}</li>
                <li>{t('pricing_how_3')}</li>
              </ul>
              <p className="pricing-moq"><strong>{t('moq_line')}</strong> {t('moq_note')}</p>
            </Reveal>
          </div>

          {note && <Reveal as="p" className="pricing-note-text">{note}</Reveal>}

          <Reveal className="pricing-cta">
            <a className="btn tg-primary" href={contact.telegram} target="_blank" rel="noreferrer">
              {t('contact_tg_btn')} <span className="arr">→</span>
            </a>
            <Link className="btn wine" to={`${to('')}#inquiry`}>{t('pricing_cta')} <span className="arr">→</span></Link>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
