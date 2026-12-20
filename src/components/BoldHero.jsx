import { Link } from 'react-router-dom';
import Reveal from './Reveal.jsx';
import { briefCopy, briefPath } from '../lib/project-brief.js';
import { useLocalizedPath } from '../lib/i18n.jsx';

export default function BoldHero({ content, t, lang }) {
  const to = useLocalizedPath();
  const c = briefCopy[lang] || briefCopy.en;
  const localizedContent = key => content[`${key}_${lang}`] || (lang === 'en' ? content[key] : '');
  const heroTitle = localizedContent('hero_title');

  return (
    <section className="hero hero-v2" id="top">
      <div className="hero-shell">
        <div className="hero-orb orb-one" aria-hidden="true" />
        <div className="hero-orb orb-two" aria-hidden="true" />
        <div className="hero-layout">
          <div className="hero-copy">
            <Reveal as="p" className="kicker on-dark">{localizedContent('hero_kicker') || t('hero_kicker')}</Reveal>
            <Reveal as="h1" className="display hero-title" delay="1">
              {heroTitle
                ? <>{heroTitle.split(' ').slice(0, -2).join(' ')} <span>{heroTitle.split(' ').slice(-2).join(' ')}</span></>
                : <>{t('hero_title_1')} <span>{t('hero_title_2')}</span></>}
            </Reveal>
            <Reveal as="p" className="lead hero-sub" delay="2">{localizedContent('hero_sub') || t('hero_sub')}</Reveal>
            <Reveal className="hero-ctas" delay="3">
              <Link to={briefPath(to, 'packaging')} className="btn hero-primary" data-magnetic>
                {c.pack} <span className="arr" aria-hidden="true">→</span>
              </Link>
              <Link to={briefPath(to, 'digital')} className="btn hero-secondary">{c.digital}</Link>
            </Reveal>
          </div>

          <div className="hero-stage" aria-label="SKLV branded packaging collection">
            <Link to={to('products')} className="hero-stage-card hero-stage-main">
              <span>FULL BRAND SYSTEM</span>
              {/* React 18 forwards this attribute only in lowercase form. */}
              <img src="/assets/cafe-togo.webp" alt="Branded café packaging system" width="700" height="700" fetchpriority="high" />
            </Link>
            <Link to={to('products/hotel-amenities')} className="hero-stage-card hero-stage-small stage-hotel">
              <span>HOTEL / 01</span>
              <img src="/assets/amenities-bottles.webp" alt="Branded hotel amenities" width="360" height="360" />
            </Link>
            <Link to={to('products/retail-packaging')} className="hero-stage-card hero-stage-small stage-retail">
              <span>RETAIL / 02</span>
              <img src="/assets/hero-bags.webp" alt="Luxury retail packaging" width="360" height="360" />
            </Link>
            <div className="hero-burst" aria-hidden="true">IDEA<br />TO<br />OBJECT</div>
          </div>
        </div>

        <Reveal className="hero-meta" delay="3">
          <div><strong>360°</strong><span>design → delivery</span></div>
          <div><strong>10 000+</strong><span>MOQ per run</span></div>
          <div><strong>UZ ⇄ CN</strong><span>own sourcing line</span></div>
          <div className="hero-meta-note"><span>Branding / packaging / tech / sourcing</span></div>
        </Reveal>
      </div>

    </section>
  );
}
