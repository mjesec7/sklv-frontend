import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLang } from '../lib/i18n.jsx';

const LANGS = ['en', 'ru', 'uz'];

export default function Nav() {
  const { t, lang, setLang } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [location]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  const goSection = id => e => {
    e.preventDefault();
    setOpen(false);
    if (location.pathname !== '/') navigate(`/#${id}`);
    else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const links = (
    <>
      <a href="/#services" onClick={goSection('services')}>{t('nav_services')}</a>
      <a href="/#process" onClick={goSection('process')}>{t('nav_process')}</a>
      <Link to="/products">{t('nav_products')}</Link>
      <Link to="/work">{t('nav_work')}</Link>
      <a href="/#why" onClick={goSection('why')}>{t('nav_why')}</a>
      <a href="/#contact" onClick={goSection('contact')}>{t('nav_contact')}</a>
    </>
  );

  return (
    <>
      <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <Link to="/" className="nav-logo" aria-label="SKLV — home">SKL<em>V</em></Link>
        <nav className="nav-links" aria-label="Primary">
          {links}
          <a href="/#inquiry" onClick={goSection('inquiry')} className="nav-cta">{t('nav_start')}</a>
          <div className="lang-switch" role="group" aria-label="Language">
            {LANGS.map(l => (
              <button key={l} className={lang === l ? 'active' : ''} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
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
        <a href="/#services" onClick={goSection('services')}>{t('nav_services')}<small>01</small></a>
        <a href="/#process" onClick={goSection('process')}>{t('nav_process')}<small>02</small></a>
        <Link to="/products">{t('nav_products')}<small>03</small></Link>
        <Link to="/work">{t('nav_work')}<small>04</small></Link>
        <a href="/#why" onClick={goSection('why')}>{t('nav_why')}<small>05</small></a>
        <a href="/#contact" onClick={goSection('contact')}>{t('nav_contact')}<small>06</small></a>
        <a href="/#inquiry" onClick={goSection('inquiry')} className="btn wine">{t('nav_start')}</a>
        <div className="lang-switch" style={{ alignSelf: 'flex-start', marginTop: 18 }}>
          {LANGS.map(l => (
            <button key={l} className={lang === l ? 'active' : ''} onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
