import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { briefPath } from '../lib/project-brief.js';
import { LANGS } from '../lib/routes.js';

const words = {
  en: {pack:'Packaging',digital:'Digital',work:'Work',pricing:'Pricing',contact:'Contact',start:'Start a project',menu:'Menu',close:'Close menu',language:'Language',primary:'Main navigation',skip:'Skip to content',studio:'Design & production'},
  ru: {pack:'Упаковка',digital:'Сайты и digital',work:'Работы',pricing:'Цены',contact:'Контакты',start:'Начать проект',menu:'Меню',close:'Закрыть меню',language:'Язык',primary:'Основная навигация',skip:'К содержанию',studio:'Дизайн и производство'},
  uz: {pack:'Qadoqlash',digital:'Raqamli xizmatlar',work:'Ishlarimiz',pricing:'Narxlar',contact:'Bog‘lanish',start:'Loyihani boshlash',menu:'Menyu',close:'Menyuni yopish',language:'Til',primary:'Asosiy menyu',skip:'Mazmunga o‘tish',studio:'Dizayn va ishlab chiqarish'}
};
export default function Nav(){
  const {lang,setLang}=useLang(), to=useLocalizedPath(), location=useLocation();
  const [open,setOpen]=useState(false);
  const toggle=useRef(null);
  const c=words[lang]||words.en;
  useEffect(()=>{setOpen(false);},[location.pathname,location.search,location.hash]);
  useEffect(()=>{
    if (!open) return;
    const handle=e=>{if(e.key==='Escape'){setOpen(false);toggle.current?.focus();}};
    document.addEventListener('keydown',handle);
    return ()=>document.removeEventListener('keydown',handle);
  },[open]);
  const links=[['products',c.pack],['services/web',c.digital],['work',c.work],['pricing',c.pricing]];
  const language=()=> <div className="next-lang" role="group" aria-label={c.language}>
    {LANGS.map(l=><button type="button" key={l} lang={l} aria-pressed={l===lang} onClick={()=>{setLang(l);setOpen(false);}}>{l.toUpperCase()}</button>)}
  </div>;
  const menu=()=> <>
    {links.map(([path,label])=><NavLink key={path} to={to(path)} onClick={()=>setOpen(false)}>{label}</NavLink>)}
    <Link to={to('')+'#inquiry'} onClick={()=>setOpen(false)}>{c.contact}</Link>
  </>;
  return <header className="next-header">
    <a className="next-skip" href="#main-content" onClick={event=>{
      const main=document.querySelector('main');
      if(main){event.preventDefault();if(!main.hasAttribute('tabindex'))main.setAttribute('tabindex','-1');main.focus();main.scrollIntoView();}
    }}>{c.skip}</a>
    <div className="next-wrap next-head-row">
      <Link to={to('')} className="next-wordmark" aria-label="SKLV" onClick={()=>setOpen(false)}>SKLV<span>.</span></Link>
      <nav className="next-desktop-nav" aria-label={c.primary}>{menu()}</nav>
      <div className="next-head-actions">{language()}<Link to={briefPath(to,'packaging')} className="next-button">{c.start}</Link></div>
      <button ref={toggle} type="button" className="next-mobile-toggle" aria-expanded={open} aria-label={open?c.close:c.menu} aria-controls="next-mobile-nav" onClick={()=>setOpen(v=>!v)}>{open?c.close:c.menu}<span aria-hidden="true">{open?'−':'+'}</span></button>
    </div>
    <nav id="next-mobile-nav" className="next-mobile-nav" hidden={!open} aria-label={c.primary}>
      <div className="next-wrap">{menu()}<Link to={briefPath(to,'packaging')} className="next-button" onClick={()=>setOpen(false)}>{c.start}</Link>{language()}</div>
    </nav>
  </header>;
}
