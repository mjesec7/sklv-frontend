import { useRef, useState } from 'react';
import { useLang } from '../lib/i18n.jsx';
import { submitInquiry } from '../lib/api.js';

const BUSINESS_KEYS = ['biz_cafe', 'biz_restaurant', 'biz_hotel', 'biz_bakery', 'biz_retail', 'biz_franchise', 'biz_beauty', 'biz_other'];

export default function InquiryForm({ categories = [] }) {
  const { t, lang } = useLang();
  const [files, setFiles] = useState([]);
  const [state, setState] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');
  const [dragover, setDragover] = useState(false);
  const formRef = useRef(null);
  const fileInputRef = useRef(null);

  const addFiles = list => {
    setFiles(prev => [...prev, ...Array.from(list)].slice(0, 8));
  };
  const removeFile = i => setFiles(prev => prev.filter((_, idx) => idx !== i));

  const onSubmit = async e => {
    e.preventDefault();
    setError('');
    const form = formRef.current;
    const fd = new FormData(form);
    const name = String(fd.get('full_name') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const email = String(fd.get('email') || '').trim();
    if (!name || (!phone && !email)) { setError(t('f_required')); return; }
    if (!fd.get('moq_ack')) { setError(t('f_moq_required')); return; }
    fd.set('moq_ack', '1');
    fd.delete('files');
    files.forEach(f => fd.append('files', f, f.name));
    setState('sending');
    try {
      await submitInquiry(fd);
      setState('done');
      form.reset();
      setFiles([]);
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
    <form ref={formRef} className="form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="inq-name">{t('f_name')} <span className="req">*</span></label>
        <input id="inq-name" name="full_name" autoComplete="name" maxLength={200} required />
      </div>
      <div className="field">
        <label htmlFor="inq-company">{t('f_company')}</label>
        <input id="inq-company" name="company" autoComplete="organization" maxLength={200} />
      </div>
      <div className="field">
        <label htmlFor="inq-phone">{t('f_phone')} <span className="req">*</span></label>
        <input id="inq-phone" name="phone" type="tel" autoComplete="tel" placeholder="+998 ..." maxLength={60} />
      </div>
      <div className="field">
        <label htmlFor="inq-email">{t('f_email')}</label>
        <input id="inq-email" name="email" type="email" autoComplete="email" maxLength={200} />
      </div>
      <div className="field">
        <label htmlFor="inq-social">{t('f_social')}</label>
        <input id="inq-social" name="social" placeholder="@" maxLength={200} />
      </div>
      <div className="field">
        <label htmlFor="inq-business">{t('f_business')}</label>
        <select id="inq-business" name="business_type" defaultValue="">
          <option value="" disabled>—</option>
          {BUSINESS_KEYS.map(k => <option key={k} value={t(k)}>{t(k)}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="inq-category">{t('f_category')}</label>
        <select id="inq-category" name="product_category" defaultValue="">
          <option value="" disabled>—</option>
          {categories.map(c => (
            <option key={c.slug} value={c.name_en}>{c[`name_${lang}`] || c.name_en}</option>
          ))}
          <option value="Other">{t('biz_other')}</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="inq-qty">{t('f_quantity')}</label>
        <input id="inq-qty" name="quantity" placeholder="10 000+" maxLength={120} />
      </div>
      <div className="field full">
        <label htmlFor="inq-deadline">{t('f_deadline')}</label>
        <input id="inq-deadline" name="deadline" maxLength={120} />
      </div>
      <div className="field full">
        <label htmlFor="inq-message">{t('f_message')}</label>
        <textarea id="inq-message" name="message" rows={4} maxLength={5000} />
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

      <label className="checkbox-row">
        <input type="checkbox" name="moq_ack" value="1" />
        <span>{t('f_moq_ack')}</span>
      </label>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="btn on-dark" disabled={state === 'sending'}>
          {state === 'sending' ? t('f_sending') : t('f_submit')} <span className="arr">→</span>
        </button>
      </div>
    </form>
  );
}
