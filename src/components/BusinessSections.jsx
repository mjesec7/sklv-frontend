import { briefPath } from '../lib/project-brief.js';
import { Link } from 'react-router-dom';
import { useLang, useLocalizedPath, localName } from '../lib/i18n.jsx';
import { businessCopy, packagingFamilies } from '../lib/packaging-content.js';

function useCopy() {
  const { lang } = useLang();
  return businessCopy[lang] || businessCopy.en;
}

export function BusinessIntro() {
  const c = useCopy();
  const to = useLocalizedPath();
  return <section className="section business-intro" id="about">
    <div className="wrap business-split">
      <div><p className="kicker">SKLV · UZBEKISTAN</p><h2 className="display business-title">{c.about}</h2></div>
      <div><p className="lead">{c.intro}</p><Link className="btn wine" to={to('products')}>{c.catalogue} <span aria-hidden="true">→</span></Link></div>
    </div>
  </section>;
}

export function Industries() {
  const c = useCopy();
  const to = useLocalizedPath();
  return <section className="section business-industries" id="industries"><div className="wrap">
    <h2 className="display business-title">{c.industries}</h2>
    <div className="business-cards">{c.sectors.map(([title, body], i) => <article key={title}>
      <span className="kicker">0{i + 1}</span><h3>{title}</h3><p>{body}</p>
      <Link to={to('products')}>{c.catalogue} <span aria-hidden="true">→</span></Link>
    </article>)}</div>
  </div></section>;
}

export function StartingPrices() {
  const c = useCopy();
  const to = useLocalizedPath();
  return <section className="section business-prices" aria-label={c.prices}><div className="wrap">
    <h2 className="display business-title">{c.prices}</h2>
    <div className="business-price-grid">{[[c.plastic, '880'], [c.paper, '1 100']].map(([name, price]) => <article key={name}>
      <h3>{name}</h3><p>{c.from} <strong>{price}</strong> <span>{c.unit}</span></p>
    </article>)}</div>
    <p className="business-note">{c.priceNote}</p>
    <Link className="btn wine" to={to('') + '#inquiry'}>{c.quote} <span aria-hidden="true">→</span></Link>
  </div></section>;
}

export function OrderFAQ() {
  const c = useCopy();
  return <section className="section business-faq" id="faq"><div className="wrap business-split">
    <h2 className="display business-title">{c.faqTitle}</h2>
    <div>{c.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
  </div></section>;
}

export function PackagingGuide({ family, linkCategories = false }) {
  const c = useCopy();
  const { lang } = useLang();
  const to = useLocalizedPath();
  const rows = family ? [family] : packagingFamilies;
  return <div className="packaging-guide">
    {!family && <p className="business-note">{c.catalogueNote}</p>}
    <div className="business-cards packaging-guide-grid">{rows.map(f => <article key={f.slug}>
      <h3>{localName(f, lang)}</h3>
      <p>{f['description_' + lang] || f.description}</p>
      <h4>{c.options}</h4>
      <ul>{(f['options_' + lang] || '').split('|').filter(Boolean).map(option => <li key={option}>{option}</li>)}</ul>
      <Link className="btn ghost" to={linkCategories ? to('products/' + f.slug) : to('') + '#inquiry'}>
        {linkCategories ? c.catalogue : c.quote} <span aria-hidden="true">→</span>
      </Link>
    </article>)}</div>
  </div>;
}

export function DesignServices({ digital = false }) {
  const c = useCopy();
  const to = useLocalizedPath();
  return <section className="section business-design"><div className="wrap">
    <h2 className="display business-title">{digital ? c.digitalTitle : c.designTitle}</h2>
    {digital ? <><div className="business-cards">{c.digital.map(([title, body]) => <article key={title}><h3>{title}</h3><p>{body}</p></article>)}</div><p className="business-note">{c.brief}</p></> : <p className="lead">{c.designBody}</p>}
    <Link className="btn wine" to={digital ? briefPath(to, 'digital') : briefPath(to, 'packaging')}>{c.quote} <span aria-hidden="true">→</span></Link>
  </div></section>;
}
