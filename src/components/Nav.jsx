import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { briefCopy, briefPath } from '../lib/project-brief.js';
import { LANGS } from '../lib/routes.js';

export default function Nav() {
  const { t, lang, setLang } = useLang();
  const to = useLocalizedPath();
  const c = briefCopy[lang] || briefCopy.en;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const configuratorLabel = { en: 'Configurator', ru: 'Конфигуратор', uz: 'Konfigurator' }[lang] || 'Configurator';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [location]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  const home = to('');
  const goSection = id => e => {
    e.preventDefault();
    setOpen(false);
    if (location.pathname !== home) navigate(`${home}#${id}`);
    else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const langSwitch = extraStyle => (
    <div className="lang-switch" style={extraStyle} role="group" aria-label="Language">
      {LANGS.map(l => (
        <button key={l} className={lang === l ? 'active' : ''} onClick={() => setLang(l)} lang={l}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );

  /* Packaging leads. Products first, then proof, then price. */
  const links = (
    <>
      <Link to={to('products')}>{t('nav_products')}</Link>
      <Link to={to('configurator')}>{configuratorLabel}</Link>
      <Link to={to('work')}>{t('nav_work')}</Link>
      <Link to={to('pricing')}>{t('pricing_nav')}</Link>
      <a href={`${home}#process`} onClick={goSection('process')}>{t('nav_process')}</a>
      <a href={`${home}#inquiry`} onClick={goSection('inquiry')}>{t('nav_contact')}</a>
    </>
  );

  return (
    <>
      <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <Link to={home} className="nav-logo" aria-label="SKLV — home">SKL<em>V</em></Link>
        <nav className="nav-links" aria-label="Primary">
          {links}
          <Link to={briefPath(to, 'packaging')} className="nav-cta">{c.project}</Link>
          {langSwitch()}
        </nav>
        <button
          className={`nav-burger ${open ? 'open' : ''}`}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          onClick={() => setOpen(v => !v)}
        >
          <span /><span /><span />
        </button>
      </header>

      <div className={`drawer ${open ? 'open' : ''}`}>
        <Link to={to('products')}>{t('nav_products')}<small>01</small></Link>
        <Link to={to('configurator')}>{configuratorLabel}<small>02</small></Link>
        <Link to={to('work')}>{t('nav_work')}<small>03</small></Link>
        <Link to={to('pricing')}>{t('pricing_nav')}<small>04</small></Link>
        <a href={`${home}#process`} onClick={goSection('process')}>{t('nav_process')}<small>05</small></a>
        <a href={`${home}#inquiry`} onClick={goSection('inquiry')}>{t('nav_contact')}<small>06</small></a>
        <Link to={briefPath(to, 'packaging')} className="btn wine">{c.project}</Link>
        {langSwitch({ alignSelf: 'flex-start', marginTop: 18 })}
      </div>
    </>
  );
}
