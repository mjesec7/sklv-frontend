import { useEffect, useRef, useState } from 'react';
import { useLang } from '../lib/i18n.jsx';
import { submitInquiry } from '../lib/api.js';
import { trackLead } from '../lib/analytics.js';
import { briefCopy } from '../lib/project-brief.js';

const BUSINESS_KEYS = ['biz_cafe', 'biz_restaurant', 'biz_hotel', 'biz_bakery', 'biz_retail', 'biz_franchise', 'biz_beauty', 'biz_other'];

/*
 * Three fields to send: name, one way to reach you, and what you need.
 * Everything else — company, business type, quantity, deadline, references —
 * is real information we want, but it belongs in the conversation, not in the
 * way of it. It stays available behind a disclosure for people who already
 * have a spec or artwork ready.
 *
 * MOQ applies only to packaging and legacy inquiries. Digital projects use the
 * same endpoint without a packaging minimum.
 */
export default function InquiryForm({ inquiryType, configuredBrief, quoteContact, blockSubmit = false } = {}) {
  const { t, lang } = useLang();
  const c = briefCopy[lang] || briefCopy.en;
  const digital = inquiryType === 'digital';
  const [copyStatus, setCopyStatus] = useState('');
  const [files, setFiles] = useState([]);
  const [state, setState] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');
  const [dragover, setDragover] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const formRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (configuredBrief) {
      const form = formRef.current;
      if (!form) return;
      form.elements.namedItem('message').value = configuredBrief.brief;
      form.elements.namedItem('quantity').value = configuredBrief.quantity || '';
      return;
    }
    try {
      const raw = localStorage.getItem('sklv-configurator-brief');
      if (!raw || !formRef.current) return;
      const payload = JSON.parse(raw);
      const message = formRef.current.elements.namedItem('message');
      const quantity = formRef.current.elements.namedItem('quantity');
      if (message && payload.brief) message.value = payload.brief;
      if (quantity && payload.quantity) quantity.value = payload.quantity;
      if (payload.quantity) setExpanded(true);
    } catch { /* malformed or unavailable storage */ }
  }, [configuredBrief]);

  const copyBrief = async () => {
    const message = formRef.current?.elements.namedItem('message');
    try {
      await navigator.clipboard.writeText(message?.value || '');
      setCopyStatus(c.copied);
    } catch {
      message?.focus();
      message?.select();
      setCopyStatus(c.copyError);
    }
  };

  const addFiles = list => setFiles(prev => [...prev, ...Array.from(list)].slice(0, 8));
  const removeFile = i => setFiles(prev => prev.filter((_, idx) => idx !== i));

  /* One field accepts a handle, a phone number or an email; we work out which. */
  const splitContact = raw => {
    const value = String(raw || '').trim();
    if (!value) return {};
    if (value.includes('@') && /\.[a-z]{2,}$/i.test(value)) return { email: value };
    if (/^[+()\d][\d\s\-()]{5,}$/.test(value)) return { phone: value };
    return { social: value };
  };

  const onSubmit = async e => {
    e.preventDefault();
    if (blockSubmit || state === 'sending') return;
    setError('');
    setCopyStatus('');
    const form = formRef.current;
    const fd = new FormData(form);

    const name = String(fd.get('full_name') || '').trim();
    const reach = String(fd.get('contact') || '').trim();
    const need = String(fd.get('message') || '').trim();
    if (!name || !reach || !need) { setError(t('f_required_short')); return; }
    if (!digital && !fd.get('moq_ack')) { setError(t('f_moq_required')); return; }

    /* Route the single contact field into whichever column it actually is, so a
       Telegram handle lands in `social` rather than being stuffed into `phone`. */
    const routed = splitContact(reach);
    fd.delete('contact');
    for (const [key, value] of Object.entries(routed)) {
      if (!String(fd.get(key) || '').trim()) fd.set(key, value);
    }
    if (digital) fd.set('inquiry_type', 'digital');
    else fd.set('moq_ack', '1');
    if (configuredBrief?.category) fd.set('product_category', configuredBrief.category);
    fd.delete('files');
    files.forEach(f => fd.append('files', f, f.name));

    setState('sending');
    try {
      await submitInquiry(fd);
      trackLead(inquiryType || String(fd.get('business_type') || ''));
      if (!configuredBrief) {
        try { localStorage.removeItem('sklv-configurator-brief'); } catch { /* private browsing */ }
      }
      setState('done');
      form.reset();
      setFiles([]);
      setExpanded(false);
    } catch (err) {
      console.error(err);
      setState('idle');
      setError(t('f_error'));
    }
  };

  if (state === 'done') {
    return (
      <div className="success-overlay" role="alertdialog" aria-label={t('success_title')}>
        <div className="inner">
          <div className="seal">SK</div>
          <h2>{t('success_title')}</h2>
          <p>{t('success_sub')}</p>
          <button className="btn on-dark" onClick={() => setState('idle')}>{t('success_again')}</button>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} className="form form-short" onSubmit={onSubmit} noValidate>
      <div className="form-head">
        <strong>{configuredBrief ? (digital ? c.digitalFormTitle : c.packFormTitle) : t('form_short_title')}</strong>
        <span>{configuredBrief ? c.formHint : t('form_short_sub')}</span>
      </div>

      <div className="field full">
        <label htmlFor="inq-name">{t('f_name')} <span className="req">*</span></label>
        <input id="inq-name" name="full_name" autoComplete="name" maxLength={200} required />
      </div>

      <div className="field full">
        <label htmlFor="inq-contact">{t('f_contact')} <span className="req">*</span></label>
        <input
          id="inq-contact" name="contact" autoComplete="tel"
          placeholder="@username · +998 ... · you@company.uz"
          maxLength={200} required
          aria-describedby="inq-contact-hint"
        />
        <small id="inq-contact-hint" className="field-hint">{t('f_contact_hint')}</small>
      </div>

      <div className="field full">
        <label htmlFor="inq-message">{t('f_need')} <span className="req">*</span></label>
        <textarea
          id="inq-message" name="message" rows={3} maxLength={5000} required
          defaultValue={configuredBrief?.brief}
          placeholder={t('f_need_hint')}
        />
      </div>

      {/* Optional depth for people who already know their spec. */}
      <div className="form-more">
        <button
          type="button"
          className="form-more-toggle"
          onClick={() => setExpanded(v => !v)}
          aria-expanded={expanded}
          aria-controls="inq-more"
        >
          <span className={`chev ${expanded ? 'open' : ''}`} aria-hidden="true">›</span>
          {t('f_more_toggle')}
        </button>
        {!expanded && <small className="field-hint">{t('f_more_hint')}</small>}

        <div id="inq-more" className="form-more-panel" hidden={!expanded}>
          <div className="field">
            <label htmlFor="inq-company">{t('f_company')}</label>
            <input id="inq-company" name="company" autoComplete="organization" maxLength={200} />
          </div>
          <div className="field">
            <label htmlFor="inq-business">{t('f_business')}</label>
            <select id="inq-business" name="business_type" defaultValue="">
              <option value="">—</option>
              {BUSINESS_KEYS.map(k => <option key={k} value={t(k)}>{t(k)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="inq-qty">{t('f_quantity')}</label>
            <input id="inq-qty" name="quantity" placeholder="10 000+" maxLength={120} defaultValue={configuredBrief?.quantity || ''} />
          </div>
          <div className="field">
            <label htmlFor="inq-deadline">{t('f_deadline')}</label>
            <input id="inq-deadline" name="deadline" maxLength={120} />
          </div>

          <div
            className={`filedrop ${dragover ? 'dragover' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragover(true); }}
            onDragLeave={() => setDragover(false)}
            onDrop={e => { e.preventDefault(); setDragover(false); addFiles(e.dataTransfer.files); }}
            role="button"
            tabIndex={0}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
            aria-label={t('f_files')}
          >
            <strong style={{ display: 'block', marginBottom: 4 }}>{t('f_files')}</strong>
            {t('f_files_hint')}
            <input ref={fileInputRef} type="file" name="files" multiple accept="image/*,.pdf,.ai,.psd,.zip" onChange={e => addFiles(e.target.files)} />
            {files.length > 0 && (
              <div className="file-chips" onClick={e => e.stopPropagation()}>
                {files.map((f, i) => (
                  <span key={`${f.name}-${i}`}>
                    {f.name.length > 26 ? f.name.slice(0, 24) + '…' : f.name}
                    <button type="button" aria-label={`Remove ${f.name}`} onClick={() => removeFile(i)}>×</button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {!digital && <label className="checkbox-row">
        <input type="checkbox" name="moq_ack" value="1" />
        <span>{t('f_moq_ack')}</span>
      </label>}

      {error && <p className="form-error" role="alert">{error}</p>}
      {error && quoteContact && <div className="brief-recovery">
        <p>{c.fallback}</p>
        <button type="button" className="btn on-dark" onClick={copyBrief}>{c.copy}</button>
        <a href={quoteContact.telegram} target="_blank" rel="noreferrer">{t('contact_tg_btn')} ↗</a>
        <span role="status">{copyStatus}</span>
      </div>}

      <div className="form-actions">
        <button type="submit" className="btn on-dark" disabled={state === 'sending' || blockSubmit}>
          {state === 'sending' ? t('f_sending') : t('f_submit')} <span className="arr">→</span>
        </button>
      </div>
    </form>
  );
}
