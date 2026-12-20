import {useEffect,useRef} from 'react';
import {Link} from 'react-router-dom';
import {useLang,localName,useLocalizedPath} from '../lib/i18n.jsx';
import {assetUrl} from '../lib/api.js';
import {trackProductView} from '../lib/analytics.js';
import {briefPath} from '../lib/project-brief.js';
import '../styles/sklv-next-commerce.css';

const COPY={
 en:{browse:'Packaging catalog',browseTitle:'Find your packaging.',browseSub:'Start with a format or search for a material, use, or product. Open a product family to see which details you can customize.',search:'Search the catalog',placeholder:'Try PET, paper, cups or bags',noResults:'No matches. Try another material or a shorter search.',reset:'Clear search',families:'Product families',catalog:'Catalog products',details:'View details',quote:'Start a packaging brief',options:'What you can customize',specs:'Product details',close:'Close',confirm:'Confirm your exact size, material and quantity in your brief.',types:'Packaging formats',pricing:'Explore pricing',portfolio:'Selected work',price:'Plan a quote',priceTitle:'From brief to exact price.',ready:'Ready to price your project?',priceNote:'Your final price depends on the product, print, run size and delivery. A quote is confirmed after we review your brief.',design:'Have a different project in mind?',photo:'Color palette',estimated:'Starting prices',piece:'UZS per piece',from:'From'},
 ru:{browse:'Каталог упаковки',browseTitle:'Найдите свою упаковку.',browseSub:'Выберите формат или найдите материал, назначение или изделие. Откройте категорию, чтобы узнать, какие детали можно изменить.',search:'Поиск по каталогу',placeholder:'Например: ПЭТ, бумага, стаканы или пакеты',noResults:'Ничего не найдено. Попробуйте другой материал или более короткий запрос.',reset:'Сбросить поиск',families:'Категории упаковки',catalog:'Товары каталога',details:'Подробнее',quote:'Составить заявку на упаковку',options:'Что можно настроить',specs:'Характеристики',close:'Закрыть',confirm:'Укажите точные размеры, материал и тираж в заявке.',types:'Форматы упаковки',pricing:'Как формируется цена',portfolio:'Избранные проекты',price:'Расчёт стоимости',priceTitle:'От задачи к точной цене.',ready:'Готовы узнать стоимость проекта?',priceNote:'Итоговая цена зависит от изделия, печати, тиража и доставки. Стоимость подтверждаем после изучения заявки.',design:'Есть другая задача?',photo:'Палитра',estimated:'Стартовые цены',piece:'сум за штуку',from:'От'},
 uz:{browse:'Qadoqlash katalogi',browseTitle:'Qadog‘ingizni toping.',browseSub:'Formatni tanlang yoki material, qo‘llanish sohasi yoki mahsulotni qidiring. Nimani sozlash mumkinligini bilish uchun toifani oching.',search:'Katalogdan qidirish',placeholder:'Masalan: PET, qog‘oz, stakan yoki paket',noResults:'Natija topilmadi. Boshqa material yoki qisqaroq so‘z bilan qidiring.',reset:'Qidiruvni tozalash',families:'Mahsulot toifalari',catalog:'Katalogdagi mahsulotlar',details:'Batafsil',quote:'Qadoq uchun ariza tuzish',options:'Nimani sozlash mumkin',specs:'Mahsulot xususiyatlari',close:'Yopish',confirm:'Arizada aniq o‘lcham, material va miqdorni ko‘rsating.',types:'Qadoqlash formatlari',pricing:'Narx qanday aniqlanadi',portfolio:'Tanlangan loyihalar',price:'Narx hisobi',priceTitle:'Brifdan aniq narxgacha.',ready:'Loyiha narxini bilmoqchimisiz?',priceNote:'Yakuniy narx mahsulot, bosma, tiraj va yetkazishga bog‘liq. Arizani ko‘rib chiqqach, narxni tasdiqlaymiz.',design:'Boshqa loyihangiz bormi?',photo:'Ranglar palitrasi',estimated:'Boshlang‘ich narxlar',piece:'so‘m / dona',from:'Dan'}
};
export function useCommerce(){const {lang,t}=useLang();return {c:COPY[lang]||COPY.en,lang,t,to:useLocalizedPath()};}
export const categoryDescription=(item,lang)=>item['description_'+lang]||item.description||'';
export const matches=(item,query,lang)=>{
 const input=query.trim().toLocaleLowerCase();
 if(!input)return true;
 const corpus=[localName(item,lang),item.slug,item.name_en,item.name_ru,item.name_uz,categoryDescription(item,lang),item.category_slug,item.category_name,item.materials,item.sizes,item.printing,item['options_'+lang],...(Array.isArray(item.tags)?item.tags:[])].filter(Boolean).join(' ').toLocaleLowerCase();
 return input.split(/\s+/).every(word=>corpus.includes(word));
};
export function Hero({label,title,description,children,aside,id}){return <header className="nc-hero" id={id}><div className="nc-frame nc-hero-grid">
 <div><p className="nc-label">{label}</p><h1>{title}</h1>{description&&<p className="nc-lead">{description}</p>}{children}</div>
 {aside&&<div className="nc-hero-aside">{aside}</div>}
</div></header>;}
export function CommerceActions({pricing=false}){const {c,to}=useCommerce();return <div className="nc-actions"><Link className="nc-button" to={briefPath(to,'packaging')}>{c.quote}</Link>{pricing&&<Link className="nc-outline" to={to('pricing')}>{c.pricing}</Link>}</div>;}
export function FamilyNav({categories,active}){const {c,t,lang,to}=useCommerce();return <nav className="nc-tabs" aria-label={c.types}>
  <Link aria-current={!active?'page':undefined} to={to('products')}>{t('products_all')}</Link>
  {categories.map(row=><Link key={row.slug} aria-current={row.slug===active?'page':undefined} to={to('products/'+row.slug)}>{localName(row,lang)}</Link>)}
 </nav>;}
export function ProductGrid({items,onSelect}){const {c,lang}=useCommerce();return <div className="nc-products">{items.map((p,i)=><button type="button" className="nc-product" key={p.slug} onClick={e=>{onSelect({item:p,trigger:e.currentTarget});trackProductView(p.slug,p.name_en);}}>
 <div className="nc-product-visual">{p.images?.[0]&&<img src={assetUrl(p.images[0])} alt="" loading={i>3?'lazy':'eager'} width="400" height="400"/>}</div>
 <div className="nc-product-caption"><h3>{localName(p,lang)}</h3>{p.materials&&<p>{p.materials}</p>}{p.sizes&&<p>{p.sizes}</p>}<span>{c.details}</span></div>
 </button>)}</div>;}
export function ItemDialog({selection,onClose}){
 const {c,t,lang,to}=useCommerce();
 const el=useRef(null),dismiss=useRef(onClose);
 dismiss.current=onClose;
 const {item,trigger}=selection;
 useEffect(()=>{
   const node=el.current;
   node.showModal();
   const restore=()=>trigger?.focus();
   const cancel=e=>{e.preventDefault();dismiss.current();};
   node.addEventListener('cancel',cancel);
   return ()=>{node.removeEventListener('cancel',cancel);if(node.open)node.close();restore();};
 },[trigger]);
 const specs=[[t('products_moq'),item.moq||t('moq_line')],[t('products_materials'),item.materials],[t('products_sizes'),item.sizes],[t('products_printing'),item.printing]];
 return <dialog ref={el} className="nc-dialog" aria-labelledby="nc-dialog-title" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
  <div className="nc-dialog-inner">
   {item.images?.[0]&&<img src={assetUrl(item.images[0])} alt="" width="440" height="440"/>}
   <div><button type="button" className="nc-outline nc-close" onClick={onClose}>{c.close}</button>
    <p className="nc-label">{c.specs}</p><h2 id="nc-dialog-title">{localName(item,lang)}</h2>
    <p>{categoryDescription(item,lang)}</p>
    <dl className="nc-specs">{specs.filter(([,v])=>v).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <Link className="nc-button" to={briefPath(to,'packaging') + '&product=' + encodeURIComponent(item.slug)}>{c.quote}</Link>
   </div>
  </div>
 </dialog>;
}
