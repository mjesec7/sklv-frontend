import { Link } from 'react-router-dom';
import { useLang } from '../lib/i18n.jsx';

export default function Footer({ content }) {
  const { t } = useLang();
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-word" aria-hidden="true">SKLV</div>
        <div className="footer-grid">
          <p className="footer-tag">{t('footer_line')}</p>
          <div>
            <Link to="/products">{t('nav_products')}</Link>
            <Link to="/work">{t('nav_work')}</Link>
            <a href={content.telegram || '#'} target="_blank" rel="noreferrer">Telegram</a>
            <a href={content.instagram || '#'} target="_blank" rel="noreferrer">Instagram</a>
          </div>
          <p>© {year} SKLV — {content.location || 'Tashkent, Uzbekistan'}</p>
        </div>
      </div>
    </footer>
  );
}
