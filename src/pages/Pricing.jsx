import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {useSiteData} from '../lib/site-data.jsx';
import {Seo,breadcrumbJsonLd} from '../lib/seo.jsx';
import {resolveContact} from '../lib/contact.js';
import {businessCopy} from '../lib/packaging-content.js';
import {apiBase} from '../lib/api.js';
import {CommerceActions,Hero,useCommerce} from '../components/CommerceKit.jsx';

const FACTORS=['f1','f2','f3','f4','f5'];
const QUOTE=['pricing_get_1','pricing_get_2','pricing_get_3','pricing_get_4'];
const STEPS=['pricing_how_1','pricing_how_2','pricing_how_3'];
const HEADS={
 en:['Live prices','Product','Size','Price','Updated'],
 ru:['Актуальные цены','Продукт','Размер','Цена','Обновлено'],
 uz:['Amaldagi narxlar','Mahsulot','O‘lcham','Narx','Yangilangan']
};

export default function Pricing(){
 const {c,t,lang,to}=useCommerce(),{content}=useSiteData();
 const contact=resolveContact(content);
 const b=businessCopy[lang]||businessCopy.en;
 const h=HEADS[lang]||HEADS.en;
 const [prices,setPrices]=useState([]);
 useEffect(()=>{
  const controller=new AbortController();
  fetch(apiBase()+'/pricing',{signal:controller.signal}).then(r=>r.ok?r.json():[]).then(rows=>{if(Array.isArray(rows))setPrices(rows);}).catch(()=>{});
  return ()=>controller.abort();
 },[]);
 const leadTime=content['pricing_lead_time_'+lang]||content.pricing_lead_time||t('pricing_speed');
 const note=content['pricing_note_'+lang]||content.pricing_note;
 return <main className="nc-page nc-pricing">
  <Seo title={t('pricing_title')+' — SKLV'} description={t('pricing_sub')} lang={lang}
   jsonLd={breadcrumbJsonLd([{name:t('breadcrumb_home'),path:to('')},{name:t('pricing_title'),path:to('pricing')}])}/>
  <Hero label={c.price} title={c.priceTitle} description={c.priceNote} aside={<div className="nc-price-art"><p className="nc-label">{t('pricing_get_title')}</p><ul>{QUOTE.map(k=><li key={k}>{t(k)}</li>)}</ul></div>}>
   <CommerceActions/><p className="nc-lead-time">{leadTime}</p>
  </Hero>
  <section className="nc-frame nc-section nc-pricing-top">
   <div className="nc-rates">
    <h2>{c.estimated}</h2>
    <div className="nc-rate-grid">{[[b.plastic,'880'],[b.paper,'1 100']].map(([name,p])=><article key={name}><h3>{name}</h3><p>{b.from} <strong>{p}</strong> <span>{b.unit}</span></p></article>)}</div>
    <p>{b.priceNote}</p>
   </div>
   {prices.length>0&&<div className="nc-live"><h2>{h[0]}</h2><p>{c.priceNote}</p><div className="nc-table-scroll"><table><thead><tr>{h.slice(1).map(k=><th key={k} scope="col">{k}</th>)}</tr></thead>
   <tbody>{prices.map(row=>{
    const name=row['product_name_'+lang]||row.product_name_ru||row.product_name_uz;
    const value=row.price==null||row.price===''||!Number.isFinite(Number(row.price))?'—':Number(row.price).toLocaleString(lang==='uz'?'uz-UZ':lang==='ru'?'ru-RU':'en-US')+' '+(row.currency||'');
    return <tr key={row.id}><th scope="row">{name}</th><td>{row.size||'—'}</td><td>{value}{row.unit&&' / '+row.unit}</td><td>{row.changed_at?String(row.changed_at).slice(0,10):'—'}</td></tr>;
   })}</tbody></table></div></div>}
   <div className="nc-factors">
    <h2>{t('pricing_factors_title')}</h2>
    {FACTORS.map(k=><article key={k}><h3>{t('pricing_'+k+'_t')}</h3><p>{t('pricing_'+k+'_d')}</p></article>)}
   </div>
   <div className="nc-spec-panel"><div><h2>{t('pricing_how_title')}</h2><p>{t('pricing_why')}</p></div>
    <div><ol>{STEPS.map(k=><li key={k}>{t(k)}</li>)}</ol><p className="nc-notice">{t('moq_line')} {t('moq_note')}</p></div>
   </div>
   {note&&<p className="nc-notice">{note}</p>}
   <div className="nc-faq" id="faq"><h2>{b.faqTitle}</h2><div>{b.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div>
  </section>
  <section className="nc-bottom"><div className="nc-frame"><h2>{c.ready}</h2><div className="nc-actions"><CommerceActions/><a className="nc-outline" href={contact.telegram} target="_blank" rel="noreferrer">{t('contact_tg_btn')}</a><Link className="nc-outline" to={to('products')}>{c.browse}</Link></div></div></section>
 </main>;
}
