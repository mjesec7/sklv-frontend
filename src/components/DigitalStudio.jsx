import { useState } from 'react';
import { getStudioCopy, themes } from '../lib/digital-studio.js';
import '../styles/digital-studio.css';

const Options = ({ name, label, entries, value, onChange, swatches }) => (
  <fieldset className="studio-options">
    <legend>{label}</legend>
    <div>
      {entries.map((entry, index) => (
        <label className="studio-option" key={index}>
          <input type="radio" name={name} value={index} checked={Number(value) === index} onChange={onChange} />
          <span>
            {swatches && <i aria-hidden="true" className={'studio-swatch studio-swatch-' + themes[index]} />}
            {entry}
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

export function DigitalStudioFields({ lang, draft, update, field }) {
  const c = getStudioCopy(lang);
  return (
    <div className="studio-fields">
      <section>
        <p className="studio-step">{c.direction}</p>
        <label>
          <span id="studio-goal-label">{c.goal}</span>
          <select value={draft.goal} aria-labelledby="studio-goal-label" onChange={e => update('goal', Number(e.target.value))}>
            {c.goals.map((item, index) => <option key={item} value={index}>{item}</option>)}
          </select>
        </label>
        {field('offer', c.offer, c.offerHint)}
        {field('brand', c.brand, c.brandHint, 80)}
      </section>
      <section>
        <p className="studio-step">{c.style}</p>
        <Options name="studio-theme" label={c.theme} entries={c.themes} value={draft.theme} swatches
          onChange={e => update('theme', Number(e.target.value))} />
        <Options name="studio-vibe" label={c.vibe} entries={c.vibes} value={draft.vibe}
          onChange={e => update('vibe', Number(e.target.value))} />
      </section>
      <p className="studio-step">{c.scope}</p>
    </div>
  );
}

export function DigitalMockup({ lang, draft, featureOptions }) {
  const c = getStudioCopy(lang);
  const [device, setDevice] = useState('desktop');
  const brand = (draft.brand || '').trim() || c.fallbackBrand;
  const offer = (draft.offer || '').trim() || c.fallbackOffer;
  const theme = themes[draft.theme] || themes[0];
  const selected = (draft.features || []).map(i => featureOptions[i]).filter(Boolean);
  return (
    <section className="studio-preview" aria-label={c.preview}>
      <header className="studio-preview-heading">
        <div><p className="studio-step">SKLV / DIGITAL STUDIO</p><h2>{c.preview}</h2></div>
        <div className="studio-devices" role="group" aria-label={c.screen}>
          {['desktop','phone'].map(option => (
            <button type="button" key={option} onClick={() => setDevice(option)} aria-pressed={device === option}>
              {c[option]}
            </button>
          ))}
        </div>
      </header>
      <p className="studio-preview-note">{c.sample}</p>
      <article className="studio-site" data-theme={theme} data-device={device} data-vibe={draft.vibe} data-goal={draft.goal}>
        <div className="studio-browser" aria-hidden="true"><i/><i/><i/><span>{brand}</span></div>
        <div className="studio-site-nav">
          <strong>{brand}</strong>
          <div>{c.nav.map(label => <span key={label}>{label}</span>)}</div>
        </div>
        <section className="studio-site-hero">
          <div className="studio-site-text">
            <span className="studio-site-eyebrow">{c.vibes[draft.vibe]}</span>
            <h3>{offer}</h3>
            <p>{c.subtitles[draft.vibe]}</p>
            <span className="studio-site-cta">{c.contact[draft.goal]} <b aria-hidden="true">↗</b></span>
          </div>
          <div className="studio-artwork" aria-hidden="true"><i/><i/><i/></div>
        </section>
        <section className="studio-site-sections">
          <h4>{c.mainSection[draft.goal]}</h4>
          <div>{(selected.length ? selected : c.sections).map((label, i) => (
            <span key={label}><b aria-hidden="true">{String(i + 1).padStart(2,'0')}</b>{label}</span>
          ))}</div>
        </section>
      </article>
    </section>
  );
}
