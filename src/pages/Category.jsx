import { PackagingGuide } from '../components/BusinessSections.jsx';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import ProductModal from '../components/ProductModal.jsx';
import NotFound from './NotFound.jsx';
import { useLang, localName, useLocalizedPath } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { Seo, breadcrumbJsonLd, itemListJsonLd } from '../lib/seo.jsx';
import { trackProductView } from '../lib/analytics.js';
import { assetUrl } from '../lib/api.js';

/*
 * One page per product category — the reason /products was worth building
 * rather than deleting. "стаканы с логотипом Ташкент", "коробки для выпечки"
 * and "крафт пакеты с печатью" are three different searches and now have three
 * different URLs, each with its own title, description and product list.
 */
export default function Category() {
  const { category: slug } = useParams();
  const { t, lang } = useLang();
  const to = useLocalizedPath();
  const { categories, products } = useSiteData();
  const [selected, setSelected] = useState(null);

  const category = useMemo(() => categories.find(c => c.slug === slug), [categories, slug]);
  const list = useMemo(
    () => products.filter(p => p.category_slug === slug && p.visible !== 0),
    [products, slug]
  );

  useEffect(() => {
    if (!selected) return;
    const onKey = e => { if (e.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [selected]);

  /* An unknown slug must answer 404, not render an empty catalogue page. */
  if (!category) return <NotFound />;

  const name = localName(category, lang);
  const description = category[`description_${lang}`] || category.description
    || `${name} — ${t('cat_moq_note')} ${t('cats_pricing').split('.')[0]}.`;

  return (
    <main>
      <Seo
        title={`${name} — SKLV Tashkent`}
        description={description}
        image={list[0]?.images?.[0] || category.image || '/assets/hero-bags.webp'}
        lang={lang}
        jsonLd={[
          breadcrumbJsonLd([
            { name: t('breadcrumb_home'), path: to('') },
            { name: t('products_title'), path: to('products') },
            { name, path: to(`products/${slug}`) }
          ]),
          itemListJsonLd(name, list.map(p => ({ name: localName(p, lang) })), () => to(`products/${slug}`))
        ]}
      />

      <section className="page-hero">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to={to('')}>{t('breadcrumb_home')}</Link>
            <span aria-hidden="true">/</span>
            <Link to={to('products')}>{t('products_title')}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{name}</span>
          </nav>
          <Reveal as="h1" className="display" delay="1">{name}</Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 22 }} delay="2">{description}</Reveal>
          {list.length > 0 && <Reveal as="p" className="cat-count" delay="2">
            {list.length} {list.length === 1 ? 'product' : 'products'} {t('cat_in_category')}
          </Reveal>}
        </div>
      </section>

      <section style={{ paddingBottom: 'clamp(72px,10vw,140px)' }}>
        <div className="wrap">
          <nav className="filter-bar" aria-label={t('f_category')}>
            <Link to={to('products')}>{t('cat_all_products')}</Link>
            {categories.map(c => (
              <Link key={c.slug} to={to(`products/${c.slug}`)} className={c.slug === slug ? 'active' : ''}>
                {localName(c, lang)}
              </Link>
            ))}
          </nav>

          {category.options_en ? <PackagingGuide family={category} /> : list.length === 0 && <p className="empty-note">{t('cat_empty')}</p>}

          <div className="prod-grid">
            {list.map((p, i) => (
              <Reveal
                as="button"
                type="button"
                className="prod-card"
                key={p.slug}
                delay={String(i % 3)}
                onClick={() => { setSelected(p); trackProductView(p.slug, p.name_en); }}
              >
                <div className="imgbox">
                  {p.images?.[0] && <img src={assetUrl(p.images[0])} alt={localName(p, lang)} loading={i < 6 ? 'eager' : 'lazy'} width="400" height="400" />}
                  {!!p.featured && <span className="featured-star">★ Featured</span>}
                </div>
                <div className="body">
                  <h3>{localName(p, lang)}</h3>
                  {p.materials && <p className="prod-spec">{p.materials}</p>}
                  {p.sizes && <p className="prod-spec">{p.sizes}</p>}
                  <div className="tags">
                    {(p.tags || []).slice(0, 4).map(tag => <span key={tag}>{tag}</span>)}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="pricing-note" style={{ marginTop: 'clamp(44px,6vw,64px)' }}>
            <p><strong>{t('cat_moq_note')}</strong> {t('cats_pricing')}</p>
            <div className="pricing-note-actions">
              <Link to={to('pricing')} className="btn ghost">{t('pricing_title')} <span className="arr">→</span></Link>
              <Link to={`${to('')}#inquiry`} className="btn wine">{t('cats_cta')} <span className="arr">→</span></Link>
            </div>
          </Reveal>
        </div>
      </section>

      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
