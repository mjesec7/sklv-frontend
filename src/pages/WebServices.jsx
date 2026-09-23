import { DesignServices } from '../components/BusinessSections.jsx';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { Seo, breadcrumbJsonLd } from '../lib/seo.jsx';
import { resolveContact } from '../lib/contact.js';

/*
 * Web and tech, moved off the home page. It is real work and deserves a real
 * indexable URL — it just should not make a café owner buying cups wonder
 * whether packaging is the side project.
 */
export default function WebServices() {
  const { t, lang } = useLang();
  const to = useLocalizedPath();
  const { content } = useSiteData();
  const contact = resolveContact(content);
  const detail = content[`service_web_${lang}`] || content.service_web;

  return (
    <main>
      <Seo
        title={`${t('svc_web_title')} — SKLV Tashkent`}
        description={detail || t('svc_web_items').split('|').join(', ')}
        image="/assets/service-web-tech.webp"
        lang={lang}
        jsonLd={breadcrumbJsonLd([
          { name: t('breadcrumb_home'), path: to('') },
          { name: t('svc_web_title'), path: to('services/web') }
        ])}
      />

      <section className="page-hero">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to={to('')}>{t('breadcrumb_home')}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t('svc_web_title')}</span>
          </nav>
          <Reveal as="h1" className="display" delay="1">{t('svc_web_title')}</Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 22, maxWidth: '56ch' }} delay="2">
            {detail || t('svc2_items').split('|').join(' · ')}
          </Reveal>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="web-grid">
            <Reveal as="ul" className="web-list">
              {t('svc2_items').split('|').map(item => <li key={item}>{item}</li>)}
            </Reveal>
            <Reveal delay="1">
              <img
                className="web-shot"
                src="/assets/service-web-tech.webp"
                alt={t('svc_web_title')}
                loading="lazy" width="1122" height="1402"
              />
            </Reveal>
          </div>

          <Reveal className="pricing-note" style={{ marginTop: 'clamp(44px,6vw,64px)' }}>
            <p>{t('cats_pricing')}</p>
            <div className="pricing-note-actions">
              <a className="btn tg-primary" href={contact.telegram} target="_blank" rel="noreferrer">
                {t('contact_tg_btn')} <span className="arr">→</span>
              </a>
              <Link to={`${to('')}#inquiry`} className="btn wine">{t('nav_start')} <span className="arr">→</span></Link>
            </div>
          </Reveal>

          {/* Packaging remains the main business; send visitors back to it. */}
          <Reveal className="web-back">
            <Link to={to('products')}>{t('cats_view_all')} <span className="arr">→</span></Link>
          </Reveal>
        </div>
      </section>
      <DesignServices digital />
    </main>
  );
}
