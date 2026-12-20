import {useState} from 'react';
import {Link} from 'react-router-dom';
import {localName} from '../lib/i18n.jsx';
import {useSiteData} from '../lib/site-data.jsx';
import {Seo,breadcrumbJsonLd,itemListJsonLd} from '../lib/seo.jsx';
import {assetUrl} from '../lib/api.js';
import {categoryDescription,CommerceActions,FamilyNav,Hero,ItemDialog,matches,ProductGrid,useCommerce} from '../components/CommerceKit.jsx';

export default function Products(){
 const {c,t,lang,to}=useCommerce();
 const {content,categories,products}=useSiteData();
 const [selected,setSelected]=useState(null);
 const [query,setQuery]=useState('');
 const visible=products.filter(p=>p.visible!==0);
 const rows=categories.filter(row=>matches(row,query,lang));
 const list=visible.filter(row=>matches(row,query,lang));
 return <main className="nc-page">
  <Seo title={content['seo_products_title_'+lang]||content.seo_products_title||t('products_title')} description={content['seo_products_desc_'+lang]||content.seo_products_desc||t('products_sub')} image={visible[0]?.images?.[0]||'/assets/hero-bags.webp'} lang={lang}
   jsonLd={[breadcrumbJsonLd([{name:t('breadcrumb_home'),path:to('')},{name:t('products_title'),path:to('products')}]),itemListJsonLd(t('products_title'),visible.map(p=>({name:localName(p,lang),slug:p.slug})),()=>to('products'))]}/>
  <Hero label={c.browse} title={c.browseTitle} description={c.browseSub} aside={<img className="nc-hero-art" src={assetUrl('/assets/service-packaging.webp')} alt="" width="1122" height="1402"/>}>
   <CommerceActions pricing/>
  </Hero>
  <section className="nc-frame nc-section" aria-labelledby="nc-find">
    <div className="nc-search">
     <h2 id="nc-find">{c.families}</h2>
     <div><label htmlFor="nc-query">{c.search}</label><input id="nc-query" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={c.placeholder}/></div>
    </div>
    <FamilyNav categories={categories}/>
    {!rows.length&&!list.length&&<p className="nc-empty" role="status">{c.noResults} <button className="nc-outline" type="button" onClick={()=>setQuery('')}>{c.reset}</button></p>}
    {rows.length>0&&<div className="nc-families">
      {rows.map(row=><Link className="nc-family" key={row.slug} to={to('products/'+row.slug)}>
        <div className="nc-family-image">{row.image&&<img src={assetUrl(row.image)} alt="" width="460" height="320" loading="lazy"/>}</div>
        <div><h3>{localName(row,lang)}</h3><p>{categoryDescription(row,lang)}</p><span>{c.details}</span></div>
      </Link>)}
    </div>}
    {list.length>0&&<div className="nc-stock"><h2>{c.catalog}</h2><ProductGrid items={list} onSelect={setSelected}/></div>}
  </section>
  <section className="nc-bottom"><div className="nc-frame"><h2>{c.ready}</h2><p>{c.confirm}</p><CommerceActions pricing/></div></section>
  {selected&&<ItemDialog selection={selected} onClose={()=>setSelected(null)}/>}
 </main>;
}
