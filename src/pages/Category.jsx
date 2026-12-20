import {useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import NotFound from './NotFound.jsx';
import {localName} from '../lib/i18n.jsx';
import {useSiteData} from '../lib/site-data.jsx';
import {Seo,breadcrumbJsonLd,itemListJsonLd} from '../lib/seo.jsx';
import {assetUrl} from '../lib/api.js';
import {categoryDescription,CommerceActions,FamilyNav,Hero,ItemDialog,ProductGrid,useCommerce} from '../components/CommerceKit.jsx';

export default function Category(){
 const {category:slug}=useParams(),{c,t,lang,to}=useCommerce();
 const {categories,products}=useSiteData();
 const [selected,setSelected]=useState(null);
 const category=categories.find(row=>row.slug===slug);
 if(!category)return <NotFound/>;
 const list=products.filter(row=>row.category_slug===slug&&row.visible!==0);
 const name=localName(category,lang);
 const description=categoryDescription(category,lang)||name;
 const image=category.image||list[0]?.images?.[0];
 const spec=(category['options_'+lang]||category.options_en||'').split('|').filter(Boolean);
 return <main className="nc-page nc-category">
  <Seo title={name+' — SKLV Tashkent'} description={description} image={image||'/assets/hero-bags.webp'} lang={lang}
   jsonLd={[breadcrumbJsonLd([{name:t('breadcrumb_home'),path:to('')},{name:t('products_title'),path:to('products')},{name,path:to('products/'+slug)}]),itemListJsonLd(name,list.map(p=>({name:localName(p,lang)})),()=>to('products/'+slug))]}/>
  <Hero label={<Link to={to('products')}>{c.browse}</Link>} title={name} description={description} aside={image&&<img className="nc-hero-art" src={assetUrl(image)} alt="" width="500" height="400"/>}>
   <CommerceActions pricing/>
  </Hero>
  <section className="nc-frame nc-section" aria-label={c.specs}>
   <FamilyNav categories={categories} active={slug}/>
   <div className="nc-spec-panel">
    <div><p className="nc-label">{name}</p><h2>{spec.length?c.options:c.specs}</h2><p>{c.confirm}</p></div>
    <div>{spec.length>0&&<ul>{spec.map(row=><li key={row}>{row}</li>)}</ul>}<p className="nc-notice">{t('moq_line')} {t('moq_note')}</p></div>
   </div>
   {!!list.length&&<div className="nc-stock"><h2>{c.catalog}</h2><ProductGrid items={list} onSelect={setSelected}/></div>}
  </section>
  <section className="nc-bottom"><div className="nc-frame"><h2>{c.ready}</h2><p>{t('cats_pricing')}</p><CommerceActions pricing/></div></section>
  {selected&&<ItemDialog selection={selected} onClose={()=>setSelected(null)}/>}
 </main>;
}
