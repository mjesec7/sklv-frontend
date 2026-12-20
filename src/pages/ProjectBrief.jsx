import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import InquiryForm from '../components/InquiryForm.jsx';
import { DigitalMockup, DigitalStudioFields } from '../components/DigitalStudio.jsx';
import { getStudioCopy } from '../lib/digital-studio.js';
import { workspaceCopy, digitalDraft } from '../lib/next-studio.js';
import { useLang, useLocalizedPath, localName } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { resolveContact } from '../lib/contact.js';
import { Seo } from '../lib/seo.jsx';
import { briefCopy, briefPath, formatProjectBrief } from '../lib/project-brief.js';
import '../styles/sklv-next-studio.css';

const options = list => list.map((label, i) => <option key={label} value={i}>{label}</option>);

export default function ProjectBrief() {
  const { lang, t } = useLang();
  const to = useLocalizedPath();
  const c = briefCopy[lang] || briefCopy.en;
  const w = workspaceCopy(lang);
  const { content, products } = useSiteData();
  const contact = resolveContact(content);
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const digital = params.get('service') === 'digital';
  const kind = digital ? 'digital' : 'packaging';
  const studio = getStudioCopy(lang);
  const selectedProduct = products.find(p => p.slug === params.get('product'));
  const selectedCategory = selectedProduct?.category_slug || '';
  const selectedType = /cups/.test(selectedCategory) ? '0' : /containers/.test(selectedCategory) ? '1'
    : /boxes|restaurant-packaging/.test(selectedCategory) ? '2' : /bags/.test(selectedCategory) ? '3'
    : selectedProduct ? '5' : '';
  const reference = selectedProduct ? localName(selectedProduct, lang) : '';
  const [drafts, setDrafts] = useState(() => ({ packaging: { type: selectedType }, digital: digitalDraft(params.get('example')) }));
  const referenceLabel = { en: 'Catalog reference', ru: 'Товар из каталога', uz: 'Katalogdagi mahsulot' }[lang] || 'Catalog reference';
  const [step, setStep] = useState(0);
  const [applied, setApplied] = useState({});
  const title = useRef(null);
  const quote = useRef(null);
  const shouldFocusQuote = useRef(false);
  const pendingStepFocus = useRef(false);
  const draft = drafts[kind];
  const summary = formatProjectBrief(lang, kind, draft) + (!digital && reference ? '\n' + referenceLabel + ': ' + reference : '');
  const ready = draft.type !== undefined && draft.type !== '';
  const used = applied[kind];
  const isStale = !!used && summary !== used.brief;
  const update = (key, value) => setDrafts(all => ({ ...all, [kind]: { ...all[kind], [key]: value } }));
  const goto = n => { if (n !== step) { pendingStepFocus.current = true; setStep(n); } };

  useEffect(() => {
    if (shouldFocusQuote.current && used) { shouldFocusQuote.current = false; quote.current?.focus(); }
  }, [used]);
  useEffect(() => {
    if (pendingStepFocus.current) { pendingStepFocus.current = false; title.current?.focus(); }
  }, [step]);

  const choose = event => {
    event.preventDefault();
    if (digital && step < 2) { goto(step + 1); return; }
    if (!ready) return;
    shouldFocusQuote.current = true;
    setApplied(all => ({ ...all, [kind]: { brief: summary, quantity: !digital ? draft.quantity : '', category: !digital ? c.packTypes[draft.type] : '' } }));
  };
  const field = (key, label, hint, maxLength = 160) => <label>
    <span>{label}</span>
    <input value={draft[key] || ''} onChange={e => update(key, e.target.value)} placeholder={hint} maxLength={maxLength} />
  </label>;

  const type = <label>
    <span id="brief-type-label">{digital ? w.typeLabel : w.packType} <b aria-hidden="true">*</b></span>
    <select aria-labelledby="brief-type-label" value={draft.type ?? ''} onChange={e => update('type', e.target.value)} required>
      <option value="">—</option>
      {options(digital ? c.digitalTypes : c.packTypes)}
    </select>
  </label>;
  const notes = <label><span>{c.notes}</span>
    <textarea rows="3" value={draft.notes || ''} onChange={e => update('notes', e.target.value)} placeholder={c.notesHint} maxLength={1200} />
  </label>;
  const nextLabel = digital && step < 2 ? w.next : used ? c.update : c.next;

  return <main className="next-workspace">
    <Seo title={`${digital ? studio.title : c.pack} | SKLV`} description={digital ? studio.intro : w.packIntro} lang={lang} />
    <header className="workbench-top">
      <div className="workbench-width workbench-top-in">
        <div><p className="workbench-kicker">{w.label}</p><h1>{digital ? studio.title : c.pack}</h1>
        <p>{digital ? studio.intro : w.packIntro}</p></div>
        <nav className="workbench-modes" aria-label={w.chooseType}>
          <Link to={briefPath(to,'packaging')} aria-current={!digital ? 'page' : undefined}>{c.pack}</Link>
          <Link to={briefPath(to,'digital')} aria-current={digital ? 'page' : undefined}>{c.digital}</Link>
        </nav>
      </div>
    </header>
    <div className="workbench-width workbench-grid">
      <div className="workbench-edit" id="workspace-edit">
        {digital ? <nav className="workbench-steps" aria-label={w.chooseType}>
          {w.steps.map((label,i) => <button key={label} type="button" onClick={() => goto(i)} aria-current={i === step ? 'step' : undefined}><span aria-hidden="true">{String(i + 1).padStart(2,'0')}</span>{label}</button>)}
        </nav> : <aside className="workbench-3d">
          <div><strong>{w.model}</strong><p>{w.modelHelp}</p></div>
          <Link className="workbench-action light" to={to('configurator')}>3D</Link>
        </aside>}
        <form className="brief-builder workbench-panel" onSubmit={choose}>
          <div className="workbench-heading">
            <h2 ref={title} tabIndex={-1}>{digital ? w.steps[step] : w.spec}</h2>
            {digital && <a className="workbench-jump" href="#workspace-preview" onClick={e => { e.preventDefault(); document.getElementById('workspace-preview')?.scrollIntoView({block:'start'}); }}>{w.previewLink}</a>}
          </div>
          {digital ? <>
            {step === 0 && type}
            <DigitalStudioFields lang={lang} draft={draft} update={update} field={field} step={step} />
            {step === 2 && <>
              <p className="workbench-help">{w.scopeHelp}</p>
              <fieldset>
                <legend>{c.features}</legend>
                <div className="workbench-checks">
                  {c.featureOptions.map((label,i) => <label key={label}><input type="checkbox" checked={(draft.features || []).includes(i)} onChange={e => {
                    const selected = draft.features || [];
                    update('features', e.target.checked ? [...selected, i].sort((a,b) => a-b) : selected.filter(n => n !== i));
                  }} /><span>{label}</span></label>)}
                </div>
              </fieldset>
              {field('existing', c.existing, 'https://…', 400)}
              {field('budget', c.budget, '', 100)}
              {notes}
            </>}
          </> : <>
            <p className="workbench-help">{w.specHelp}</p>
            {reference && <p className="workbench-help"><strong>{referenceLabel}:</strong> {reference}</p>}
            {type}
            <label><span id="brief-material-label">{c.material}</span>
              <select aria-labelledby="brief-material-label" value={draft.material ?? ''} onChange={e => update('material', e.target.value)}>
                <option value="">—</option>{options(c.materials)}
              </select>
            </label>
            <div className="workbench-row">{field('size',c.size,c.sizeHint)}{field('quantity',c.quantity,c.quantityHint,120)}</div>
            {field('print',c.print,c.printHint,240)}{notes}
          </>}
          <div className="workbench-actions">
            {digital && step > 0 && <button type="button" className="workbench-action light" onClick={() => goto(step-1)}>{w.previous}</button>}
            <button type="submit" className="workbench-action">{nextLabel}</button>
          </div>
        </form>
      </div>
      <div className="workbench-right">
        {digital && <><DigitalMockup lang={lang} draft={draft} featureOptions={c.featureOptions} />
          <a className="workbench-jump" href="#workspace-edit" onClick={e => { e.preventDefault(); document.getElementById('workspace-edit')?.scrollIntoView({block:'start'}); }}>{w.editLink}</a></>}
        <aside className="brief-preview workbench-quote" aria-label={c.finish}>
          <p className="workbench-kicker">{used ? w.quoteReady : w.quoteLabel}</p>
          <h2 ref={quote} tabIndex={-1}>{c.finish}</h2>
          <p>{c.finishNote}</p>
          {used ? <>
            {isStale && <p className="brief-warning" role="status">{c.stale}</p>}
            <InquiryForm key={kind} inquiryType={kind} configuredBrief={used} quoteContact={contact} blockSubmit={isStale} />
          </> : <>
            <p className="workbench-summary">{ready ? summary : c.choice}</p>
            <a href={contact.telegram} target="_blank" rel="noreferrer">{t('contact_tg_btn')}</a>
          </>}
        </aside>
      </div>
    </div>
  </main>;
}
