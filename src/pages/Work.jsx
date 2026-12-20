import {Link} from 'react-router-dom';
import {useSiteData} from '../lib/site-data.jsx';
import {Seo,breadcrumbJsonLd} from '../lib/seo.jsx';
import {resolveContact} from '../lib/contact.js';
import {assetUrl} from '../lib/api.js';
import {briefPath} from '../lib/project-brief.js';
import {Hero,useCommerce} from '../components/CommerceKit.jsx';

const EXAMPLES={
 en:[['Packaging systems','Cups, takeaway boxes and bags designed to look like one brand.'],['Foodservice formats','Compare examples for drinks, ready meals and takeaway orders.'],['Websites and digital tools','Choose what the site needs to do, then explore the visual direction in the studio.']],
 ru:[['Упаковка в едином стиле','Стаканы, коробки и пакеты навынос, объединённые одним брендом.'],['Форматы для кафе и ресторанов','Посмотрите варианты для напитков, готовых блюд и заказов навынос.'],['Сайты и цифровые инструменты','Определите задачу сайта, а затем подберите визуальный стиль в студии.']],
 uz:[['Yagona uslubdagi qadoqlar','Stakan, quti va paketlar bir brend uslubida.'],['Ovqatlanish sohasi uchun formatlar','Ichimliklar, tayyor taomlar va olib ketiladigan buyurtmalar uchun variantlarni ko‘ring.'],['Saytlar va raqamli vositalar','Sayt vazifasini belgilang, so‘ng studiyada uning uslubini tanlang.']]
};
const IMAGES=['/assets/service-packaging.webp','/assets/cafe-togo.webp','/assets/service-web-tech.webp'];
const EXAMPLE_NOTE={en:'Studio examples, not client case studies',ru:'Примеры студии, не кейсы клиентов',uz:'Studiya namunalari, mijoz loyihalari emas'};

export default function Work(){
 const {c,t,lang,to}=useCommerce(),{content,portfolio}=useSiteData();
 const cases=portfolio.filter(p=>p.visible!==0);
 const contact=resolveContact(content);
 return <main className="nc-page nc-work">
  <Seo title={content['seo_work_title_'+lang]||content.seo_work_title||t('work_page_title')} description={content['seo_work_desc_'+lang]||content.seo_work_desc||t('work_page_sub')} image={cases[0]?.images?.[0]||'/assets/cafe-togo.webp'} lang={lang} noindex={!cases.length}
   jsonLd={breadcrumbJsonLd([{name:t('breadcrumb_home'),path:to('')},{name:t('work_page_title'),path:to('work')}])}/>
  <Hero label={c.portfolio} title={t('work_page_title')} description={t('work_page_sub')} aside={<div className="nc-work-art" aria-hidden="true"><span>SKLV</span><i/></div>}/>
  <section className="nc-frame nc-section" aria-label={c.portfolio}>
   {!cases.length?<div>
     <p className="nc-label">{EXAMPLE_NOTE[lang]||EXAMPLE_NOTE.en}</p>
     <div className="nc-families nc-examples">{(EXAMPLES[lang]||EXAMPLES.en).map(([title,body],i)=><Link key={title} className="nc-family" to={i===2?briefPath(to,'digital'):to('products')}>
      <div className="nc-family-image"><img src={assetUrl(IMAGES[i])} alt="" width="460" height="320" loading={i?'lazy':'eager'}/></div><div><h3>{title}</h3><p>{body}</p><span>{c.details}</span></div>
     </Link>)}</div>
     <div className="nc-actions"><a className="nc-outline" href={contact.telegram} target="_blank" rel="noreferrer">{t('work_empty_cta')}</a></div>
   </div>:<div className="nc-cases">{cases.map((p,i)=>{
    const name=p['title_'+lang]||p.title;
    const cover=p.images?.[0];
    const meta=[[t('work_client'),p.client],[t('work_industry'),p.industry],[t('work_services'),p.services],[t('work_products'),p.product_types]];
    return <article className="nc-case" key={p.id||p.slug||i}>
     <div className="nc-case-cover">{cover?<img src={assetUrl(cover)} alt={name} loading={i?'lazy':'eager'} width="800" height="650"/>:<div aria-hidden="true"><span>SKLV</span></div>}</div>
     <div className="nc-case-copy"><h2>{name}</h2><p>{p['description_'+lang]||p.description}</p>
      <dl className="nc-specs">{meta.filter(([,v])=>v).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {p.palette?.length>0&&<div className="nc-palette" aria-label={c.photo}>{p.palette.map(hex=><i key={hex} style={{backgroundColor:hex}} title={hex}/>)}</div>}
     </div>
     {p.images?.length>1&&<div className="nc-case-gallery">{p.images.slice(1,5).map(src=><img key={src} src={assetUrl(src)} alt="" width="350" height="240" loading="lazy"/>)}</div>}
    </article>;
   })}</div>}
  </section>
  <section className="nc-bottom"><div className="nc-frame"><h2>{c.design}</h2><div className="nc-actions"><Link className="nc-button" to={briefPath(to,'packaging')}>{c.quote}</Link><Link className="nc-outline" to={briefPath(to,'digital')}>{lang==='ru'?'Начать цифровой проект':lang==='uz'?'Raqamli loyiha boshlash':'Start a digital project'}</Link></div></div></section>
 </main>;
}
