import { Link } from 'react-router-dom';
import { useLang } from '../lib/i18n.jsx';
import { resolveContact } from '../lib/contact.js';
import { trackContactClick } from '../lib/analytics.js';

export default function Footer({ content }) {
  const { t } = useLang();
  const year = new Date().getFullYear();
  const contact = resolveContact(content);
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-word" aria-hidden="true">SKLV</div>
        <div className="footer-grid">
          <p className="footer-tag">{t('footer_line')}</p>
          <div>
            <Link to="/products">{t('nav_products')}</Link>
            <Link to="/work">{t('nav_work')}</Link>
            <a href={contact.phoneHref} onClick={() => trackContactClick('phone')}>{contact.phone}</a>
            <a href={contact.telegram} target="_blank" rel="noreferrer" onClick={() => trackContactClick('telegram')}>Telegram</a>
            <a href={contact.instagram} target="_blank" rel="noreferrer" onClick={() => trackContactClick('instagram')}>Instagram</a>
          </div>
          <p>© {year} SKLV — {contact.location}</p>
        </div>
      </div>
    </footer>
  );
}
