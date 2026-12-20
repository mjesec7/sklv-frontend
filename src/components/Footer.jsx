import { Link } from 'react-router-dom';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { resolveContact } from '../lib/contact.js';
import { trackContactClick } from '../lib/analytics.js';
import { useSiteData } from '../lib/site-data.jsx';
import { briefPath } from '../lib/project-brief.js';

const words={
  en: ['Design & production in Tashkent','Explore','Talk to SKLV','Customize packaging','Design my website'],
  ru: ['Дизайн и производство в Ташкенте','Направления','Связаться с SKLV','Настроить упаковку','Спроектировать сайт'],
  uz: ['Toshkentda dizayn va ishlab chiqarish','Yo‘nalishlar','SKLV bilan bog‘lanish','Qadoqni sozlash','Saytimni loyihalash']
};

export default function Footer(){
  const {t,lang}=useLang(),to=useLocalizedPath(),{content}=useSiteData();
  const c=words[lang]||words.en, contact=resolveContact(content);
  return <footer className="next-footer"><div className="next-wrap">
    <div className="next-footer-main">
      <div><Link to={to('')} className="next-wordmark" aria-label="SKLV">SKLV<span>.</span></Link><p>{c[0]}</p></div>
      <div className="next-footer-links"><h2>{c[1]}</h2>
        <Link to={to('products')}>{t('nav_products')}</Link>
        <Link to={to('services/web')}>{t('svc_web_title')}</Link>
        <Link to={to('work')}>{t('nav_work')}</Link>
        <Link to={to('pricing')}>{t('pricing_nav')}</Link>
      </div>
      <div className="next-footer-links"><h2>{c[2]}</h2>
        <a href={contact.phoneHref} onClick={()=>trackContactClick('phone')}>{contact.phone}</a>
        <a href={contact.telegram} target="_blank" rel="noreferrer" onClick={()=>trackContactClick('telegram')}>Telegram</a>
        <a href={contact.instagram} target="_blank" rel="noreferrer" onClick={()=>trackContactClick('instagram')}>Instagram</a>
      </div>
      <div className="next-footer-cta"><Link to={briefPath(to,'packaging')} className="next-button next-button--lime">{c[3]}</Link><Link to={briefPath(to,'digital')} className="next-button next-button--outline-white">{c[4]}</Link></div>
    </div>
    <div className="next-footer-legal">
      <span>© {new Date().getFullYear()} SKLV · {contact.location}</span>
      {content.company_legal_name && <span>{content.company_legal_name}</span>}
      {content.company_tax_id && <span>{t('trust_tax')}: {content.company_tax_id}</span>}
      {content.company_reg_number && <span>{t('trust_reg')}: {content.company_reg_number}</span>}
    </div>
  </div></footer>;
}
