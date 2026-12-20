import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import InquiryForm from '../components/InquiryForm.jsx';
import { DigitalMockup, DigitalStudioFields } from '../components/DigitalStudio.jsx';
import { getStudioCopy } from '../lib/digital-studio.js';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { resolveContact } from '../lib/contact.js';
import { Seo } from '../lib/seo.jsx';
import { briefCopy, briefPath, formatProjectBrief } from '../lib/project-brief.js';
import '../styles/project-brief.css';

const indexes = values => values.map((label, i) => <option key={label} value={i}>{label}</option>);

export default function ProjectBrief() {
  const { lang, t } = useLang();
  const to = useLocalizedPath();
  const c = briefCopy[lang] || briefCopy.en;
  const { content } = useSiteData();
  const contact = resolveContact(content);
  const { search } = useLocation();
  const kind = new URLSearchParams(search).get('service') === 'digital' ? 'digital' : 'packaging';
  const digital = kind === 'digital';
  const studio = getStudioCopy(lang);
  const [drafts, setDrafts] = useState({ packaging: {}, digital: { goal: 0, theme: 0, vibe: 0 } });
  const [applied, setApplied] = useState({});
  const quote = useRef(null);
  const pendingFocus = useRef(false);
  const draft = drafts[kind];
  const summary = formatProjectBrief(lang, kind, draft);
  const ready = draft.type !== undefined && draft.type !== '';
  const used = applied[kind];
  const isStale = used && summary !== used.brief;
  const update = (key, value) => setDrafts(all => ({ ...all, [kind]: { ...all[kind], [key]: value } }));

  useEffect(() => {
    if (!pendingFocus.current || !used) return;
    pendingFocus.current = false;
    quote.current?.focus();
  }, [used]);

  const choose = event => {
    event.preventDefault();
    if (!ready) return;
    pendingFocus.current = true;
    setApplied(all => ({ ...all, [kind]: { brief: summary, quantity: !digital ? draft.quantity : '', category: !digital ? c.packTypes[draft.type] : '' } }));
  };

  const field = (key, label, hint, maxLength = 160) => <label>
    <span>{label}</span>
    <input value={draft[key] || ''} onChange={e => update(key, e.target.value)} placeholder={hint} maxLength={maxLength} />
  </label>;

  return (
    <main className="brief-page">
      <Seo title={`${digital ? studio.title : c.project} | SKLV`} description={digital ? studio.intro : c.intro} lang={lang} />
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">{c.section}</p>
          <h1 className="display">{digital ? studio.title : c.heading}</h1>
          <p className="lead">{digital ? studio.intro : c.intro}</p>
          <div className="brief-choices">
            {[['packaging', c.pack, c.packDesc], ['digital', c.digital, c.digitalDesc]].map(([value, label, description]) =>
              <Link className="brief-choice" key={value} to={briefPath(to, value)} aria-current={value === kind ? 'page' : undefined}>
                <span className="brief-choice-index">{value === 'packaging' ? '01' : '02'}</span>
                <div><strong>{label}</strong><span>{description}</span></div>
                <span aria-hidden="true">→</span>
              </Link>)}
          </div>
        </div>
      </section>

      <section className={`wrap brief-layout${digital ? " brief-layout-digital" : ""}`}>
        <div className="brief-controls">
          {!digital && <div className="brief-studio">
            <p>{c.studioNote}</p>
            <Link className="btn ghost" to={to('configurator')}>{c.studio} <span aria-hidden="true">↗</span></Link>
          </div>}
          <form className="brief-builder" onSubmit={choose}>
            <h2>{digital ? c.digitalTitle : c.packTitle}</h2>
            <label>
              <span id="brief-type-label">{c.type} <b aria-hidden="true">*</b></span>
              <select aria-labelledby="brief-type-label" value={draft.type || ''} onChange={e => update('type', e.target.value)} required>
                <option value="">—</option>
                {indexes(digital ? c.digitalTypes : c.packTypes)}
              </select>
            </label>
            {digital ? <>
              <DigitalStudioFields lang={lang} draft={draft} update={update} field={field} />
              <fieldset>
                <legend>{c.features}</legend>
                <div className="brief-features">
                  {c.featureOptions.map((label, i) => <label key={i}>
                    <input type="checkbox" checked={(draft.features || []).includes(i)} onChange={e => {
                      const current = draft.features || [];
                      update('features', e.target.checked ? [...current, i].sort() : current.filter(n => n !== i));
                    }} />
                    <span>{label}</span>
                  </label>)}
                </div>
              </fieldset>
              {field('existing', c.existing, 'https://…', 400)}
              {field('budget', c.budget, '', 100)}
            </> : <>
              <label>
                <span id="brief-material-label">{c.material}</span>
                <select aria-labelledby="brief-material-label" value={draft.material || ''} onChange={e => update('material', e.target.value)}>
                  <option value="">—</option>
                  {indexes(c.materials)}
                </select>
              </label>
              <div className="brief-fields">
                {field('size', c.size, c.sizeHint)}
                {field('quantity', c.quantity, c.quantityHint, 120)}
              </div>
              {field('print', c.print, c.printHint, 240)}
            </>}
            <label>
              <span>{c.notes}</span>
              <textarea rows="3" value={draft.notes || ''} onChange={e => update('notes', e.target.value)} placeholder={c.notesHint} maxLength={1200} />
            </label>
            <button type="submit" className="btn wine">{used ? c.update : c.next} <span aria-hidden="true">→</span></button>
          </form>
        </div>

        <div className="brief-right">
        {digital && <DigitalMockup lang={lang} draft={draft} featureOptions={c.featureOptions} />}
        <aside className="brief-preview" aria-label={c.finish}>
          <p className="kicker on-dark">SKLV</p>
          <h2 ref={quote} tabIndex={-1}>{c.finish}</h2>
          {used ? <>
            <p>{c.finishNote}</p>
            {isStale && <p className="brief-warning" role="status">{c.stale}</p>}
            <InquiryForm key={kind} inquiryType={kind} configuredBrief={used} quoteContact={contact} blockSubmit={!!isStale} />
          </> : <>
            <p>{c.finishNote}</p>
            {ready ? <p className="brief-summary">{summary}</p> : <p className="brief-summary">{c.choice}</p>}
            <a className="brief-telegram" href={contact.telegram} target="_blank" rel="noreferrer">{t('contact_tg_btn')} ↗</a>
          </>}
        </aside>
        </div>
      </section>
    </main>
  );
}
