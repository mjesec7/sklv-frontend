import { Link } from 'react-router-dom';
import Reveal from './Reveal.jsx';

const OBJECTS = [
  { img: '/assets/cup.png', cap: 'Coffee cups', roman: 'I' },
  { img: '/assets/paper-bags.png', cap: 'Kraft bags', roman: 'II' },
  { img: '/assets/bakery-boxes.png', cap: 'Pastry boxes', roman: 'III' },
  { img: '/assets/amenities-bottles.png', cap: 'Hotel amenities', roman: 'IV' },
  { img: '/assets/bean-bags.png', cap: 'Retail packaging', roman: 'V' }
];

export default function BoldHero({ content, t, scrollTo }) {
  return (
    <section className="hero hero-v2" id="top">
      <div className="hero-shell">
        <div className="hero-orb orb-one" aria-hidden="true" />
        <div className="hero-orb orb-two" aria-hidden="true" />
        <div className="hero-layout">
          <div className="hero-copy">
            <Reveal as="p" className="kicker on-dark">{content.hero_kicker || t('hero_kicker')}</Reveal>
            <Reveal as="h1" className="display hero-title" delay="1">
              {content.hero_title
                ? <>{content.hero_title.split(' ').slice(0, -2).join(' ')} <span>{content.hero_title.split(' ').slice(-2).join(' ')}</span></>
                : <>{t('hero_title_1')} <span>{t('hero_title_2')}</span></>}
            </Reveal>
            <Reveal as="p" className="lead hero-sub" delay="2">{content.hero_sub || t('hero_sub')}</Reveal>
            <Reveal className="hero-ctas" delay="3">
              <a href="#inquiry" className="btn hero-primary" data-magnetic onClick={scrollTo('inquiry')}>
                {t('hero_cta_start')} <span className="arr">→</span>
              </a>
              <Link to="/work" className="btn hero-secondary">{t('hero_cta_work')}</Link>
            </Reveal>
          </div>

          <div className="hero-stage" aria-label="SKLV branded packaging collection">
            <Link to="/products" className="hero-stage-card hero-stage-main">
              <span>FULL BRAND SYSTEM</span>
              <img src="/assets/cafe-togo.png" alt="Branded café packaging system" width="700" height="700" />
            </Link>
            <Link to="/products?category=hotel-amenities" className="hero-stage-card hero-stage-small stage-hotel">
              <span>HOTEL / 01</span>
              <img src="/assets/amenities-bottles.png" alt="Branded hotel amenities" width="360" height="360" />
            </Link>
            <Link to="/products?category=retail-packaging" className="hero-stage-card hero-stage-small stage-retail">
              <span>RETAIL / 02</span>
              <img src="/assets/hero-bags.png" alt="Luxury retail packaging" width="360" height="360" />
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

      <div className="object-rail">
        <div className="object-rail-head"><span>{t('hero_gallery_note')}</span><span>OBJECTS WITH BUSINESS WEIGHT</span></div>
        <div className="plinths" data-object-rail>
          {OBJECTS.map((object, index) => (
            <Reveal as={Link} to="/products" className="plinth object-card" key={object.img} delay={String(index % 3)}>
              <div className="plinth-img">
                <span className="object-mark">0{index + 1} / SKLV</span>
                <img src={object.img} alt={object.cap} loading={index < 2 ? 'eager' : 'lazy'} width="400" height="500" />
              </div>
              <div className="plinth-cap"><i>{object.roman}</i>{object.cap}</div>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="band" aria-hidden="true">
        <div className="band-inner">
          {[0, 1].map(key => <span key={key}>{t('hero_strip')} <b>SKLV</b> {t('moq_line')} <b>SKLV</b>&nbsp;</span>)}
        </div>
      </div>
    </section>
  );
}
