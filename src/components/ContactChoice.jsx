import { useLang } from '../lib/i18n.jsx';
import { trackContactClick } from '../lib/analytics.js';

/*
 * Telegram is the primary call to action, not a footnote. The audience already
 * lives there, a photo or voice note carries more than ten form fields, and a
 * café owner on a phone late at night will send a message but abandon a form.
 */
export default function ContactChoice({ contact, onFormRequest }) {
  const { t } = useLang();

  return (
    <div className="contact-choice">
      <h3>{t('contact_fast_title')}</h3>
      <p>{t('contact_fast_sub')}</p>
      <div className="contact-choice-actions">
        <a
          className="btn tg-primary"
          href={contact.telegram}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackContactClick('telegram')}
          data-magnetic
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
            <path d="M21.9 4.3 19 19.2c-.2 1-.8 1.2-1.6.8l-4.4-3.3-2.1 2c-.2.3-.4.4-.9.4l.3-4.5 8.2-7.4c.4-.3-.1-.5-.6-.2L6.7 13.2l-4.3-1.4c-.9-.3-1-.9.2-1.4L20.3 3c.8-.3 1.5.2 1.6 1.3Z" />
          </svg>
          {t('contact_tg_btn')}
        </a>
        <a
          className="btn ghost-light"
          href={contact.phoneHref}
          onClick={() => trackContactClick('phone')}
        >
          {t('contact_call_btn')} {contact.phone}
        </a>
      </div>
      <button type="button" className="contact-choice-alt" onClick={onFormRequest}>
        {t('contact_or_form')} <span className="arr">→</span>
      </button>
    </div>
  );
}
