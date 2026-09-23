import { StartingPrices, OrderFAQ } from '../components/BusinessSections.jsx';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { Seo, breadcrumbJsonLd } from '../lib/seo.jsx';
import { resolveContact } from '../lib/contact.js';

const FACTORS = [
  ['pricing_f1_t', 'pricing_f1_d'],
  ['pricing_f2_t', 'pricing_f2_d'],
  ['pricing_f3_t', 'pricing_f3_d'],
  ['pricing_f4_t', 'pricing_f4_d'],
  ['pricing_f5_t', 'pricing_f5_d']
];

const liveText = {
  en: { title: 'Live prices', sub: 'Current published prices from SKLV. Custom print, specifications and large orders are quoted separately.', updated: 'Updated' },
  ru: { title: 'Актуальные цены', sub: 'Текущие опубликованные цены SKLV. Печать, индивидуальные характеристики и крупные заказы рассчитываются отдельно.', updated: 'Обновлено' },
  uz: { title: 'Amaldagi narxlar', sub: 'SKLV tomonidan e’lon qilingan amaldagi narxlar. Bosma, individual xususiyatlar va yirik buyurtmalar alohida hisoblanadi.', updated: 'Yangilangan' }
};

export default function Pricing() {
  const { t, lang } = useLang();
  const to = useLocalizedPath();
  const { content } = useSiteData();
  const contact = resolveContact(content);
  const [livePrices, setLivePrices] = useState([]);

  const leadTime = content[`pricing_lead_time_${lang}`] || content.pricing_lead_time || t('pricing_speed');
  const note = content[`pricing_note_${lang}`] || content.pricing_note;
  const live = liveText[lang] || liveText.en;

  useEffect(() => {
    let alive = true;
    fetch('/api/pricing')
      .then(r => r.ok ? r.json() : [])
      .then(rows => { if (alive && Array.isArray(rows)) setLivePrices(rows); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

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

      <StartingPrices />

      <section className="section pricing-page" style={{ paddingTop: 0 }}>
        <div className="wrap">
          {livePrices.length > 0 && (
            <Reveal className="pricing-live" style={{ marginBottom: 48 }}>
              <div style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: 20, marginBottom: 18 }}>
                <div>
                  <h2 style={{ marginBottom: 8 }}>{live.title}</h2>
                  <p className="lead" style={{ margin: 0, maxWidth: '68ch' }}>{live.sub}</p>
                </div>
              </div>
              <div style={{ overflowX: 'auto', borderTop: '1px solid currentColor', borderBottom: '1px solid currentColor' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 620 }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '14px 10px' }}>{lang === 'ru' ? 'Продукт' : lang === 'uz' ? 'Mahsulot' : 'Product'}</th>
                      <th style={{ textAlign: 'left', padding: '14px 10px' }}>{lang === 'ru' ? 'Размер' : lang === 'uz' ? 'O‘lcham' : 'Size'}</th>
                      <th style={{ textAlign: 'right', padding: '14px 10px' }}>{lang === 'ru' ? 'Цена' : lang === 'uz' ? 'Narx' : 'Price'}</th>
                      <th style={{ textAlign: 'right', padding: '14px 10px' }}>{live.updated}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {livePrices.map(row => {
                      const name = lang === 'uz' ? row.product_name_uz : lang === 'ru' ? row.product_name_ru : (row.product_name_ru || row.product_name_uz);
                      return (
                        <tr key={row.id} style={{ borderTop: '1px solid rgba(127,127,127,.25)' }}>
                          <td style={{ padding: '14px 10px' }}><strong>{name}</strong></td>
                          <td style={{ padding: '14px 10px' }}>{row.size || '—'}</td>
                          <td style={{ padding: '14px 10px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <strong>{Number(row.price || 0).toLocaleString(lang === 'uz' ? 'uz-UZ' : 'ru-RU')} {row.currency}</strong>
                            {row.unit ? <span style={{ opacity: .6 }}> / {row.unit}</span> : null}
                          </td>
                          <td style={{ padding: '14px 10px', textAlign: 'right', whiteSpace: 'nowrap', opacity: .65 }}>
                            {row.changed_at ? String(row.changed_at).slice(0, 10) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Reveal>
          )}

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
      <OrderFAQ />
    </main>
  );
}