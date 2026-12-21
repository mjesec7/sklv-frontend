import { Link } from 'react-router-dom';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { resolveContact } from '../lib/contact.js';
import { trackContactClick } from '../lib/analytics.js';
import { useSiteData } from '../lib/site-data.jsx';

export default function Footer() {
  const { t, lang } = useLang();
  const to = useLocalizedPath();
  const { content } = useSiteData();
  const year = new Date().getFullYear();
  const contact = resolveContact(content);

  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-word" aria-hidden="true">SKLV</div>
        <div className="footer-grid">
          <p className="footer-tag">{t('footer_line')}</p>
          <div>
            <Link to={to('products')}>{t('nav_products')}</Link>
            <Link to={to('work')}>{t('nav_work')}</Link>
            <Link to={to('pricing')}>{t('pricing_nav')}</Link>
            <a href={`/digital/client/?lang=${lang}`}>
              {{ en: 'Client portal demo', ru: 'Демо кабинета клиента', uz: 'Mijoz kabineti demosini ko‘rish' }[lang] || 'Client portal demo'}
            </a>
            {/* Web/tech lives here rather than competing with packaging above. */}
            <Link to={to('services/web')}>{t('svc_web_title')}</Link>
            <a href={contact.phoneHref} onClick={() => trackContactClick('phone')}>{contact.phone}</a>
            <a href={contact.telegram} target="_blank" rel="noreferrer" onClick={() => trackContactClick('telegram')}>Telegram</a>
            <a href={contact.instagram} target="_blank" rel="noreferrer" onClick={() => trackContactClick('instagram')}>Instagram</a>
          </div>
          <div className="footer-legal">
            <p>© {year} SKLV — {contact.location}</p>
            {/* Renders only once real registration details exist in the admin. */}
            {content.company_legal_name && <p>{content.company_legal_name}</p>}
            {content.company_tax_id && <p>{t('trust_tax')}: {content.company_tax_id}</p>}
            {content.company_reg_number && <p>{t('trust_reg')}: {content.company_reg_number}</p>}
          </div>
        </div>
      </div>
    </footer>
  );
}
