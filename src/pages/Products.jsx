import { PackagingGuide } from '../components/BusinessSections.jsx';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import { useLang, localName, useLocalizedPath } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { Seo, breadcrumbJsonLd, itemListJsonLd } from '../lib/seo.jsx';
import { trackProductView } from '../lib/analytics.js';
import { assetUrl } from '../lib/api.js';
import { briefCopy, briefPath } from '../lib/project-brief.js';
import ProductModal from '../components/ProductModal.jsx';

export default function Products() {
  const { t, lang } = useLang();
  const to = useLocalizedPath();
  const c = briefCopy[lang] || briefCopy.en;
  const { content, categories, products } = useSiteData();
  const [selected, setSelected] = useState(null);

  const visible = useMemo(() => products.filter(p => p.visible !== 0), [products]);

  useEffect(() => {
    if (!selected) return;
    const onKey = e => { if (e.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [selected]);

  const title = content[`seo_products_title_${lang}`] || content.seo_products_title || t('products_title');

  return (
    <main>
      <Seo
        title={title}
        description={content[`seo_products_desc_${lang}`] || content.seo_products_desc || t('products_sub')}
        image={visible[0]?.images?.[0] || '/assets/hero-bags.webp'}
        lang={lang}
        jsonLd={[
          breadcrumbJsonLd([
            { name: t('breadcrumb_home'), path: to('') },
            { name: t('products_title'), path: to('products') }
          ]),
          itemListJsonLd(t('products_title'), visible.map(p => ({ name: localName(p, lang), slug: p.slug })),
            () => to('products'))
        ]}
      />

      <section className="page-hero">
        <div className="wrap">
          <Reveal as="p" className="kicker">{t('cats_kicker')}</Reveal>
          <Reveal as="h1" className="display" delay="1">
            {t('products_title').split(' ')[0]} <span className="it wine">{t('products_title').split(' ').slice(1).join(' ')}</span>
          </Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 22 }} delay="2">{t('products_sub')}</Reveal>
        </div>
      </section>

      <section style={{ paddingBottom: 'clamp(72px,10vw,140px)' }}>
        <div className="wrap">
          {/* Real links, not buttons — each category is a crawlable page. */}
          <nav className="filter-bar" aria-label={t('f_category')}>
            <span className="active">{t('products_all')}</span>
            {categories.map(c => (
              <Link key={c.slug} to={to(`products/${c.slug}`)}>{localName(c, lang)}</Link>
            ))}
          </nav>

          <PackagingGuide linkCategories={visible.length === 0 && categories.some(c => c.options_en)} />

          <div className="prod-grid">
            {visible.map((p, i) => (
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
                  <span className="cat">{p.category_name || ''}</span>
                  <h3>{localName(p, lang)}</h3>
                  <div className="tags">
                    {(p.tags || []).slice(0, 4).map(tag => <span key={tag}>{tag}</span>)}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="pricing-note" style={{ marginTop: 'clamp(44px,6vw,64px)' }}>
            <p><strong>{t('cats_pricing').split('.')[0]}.</strong> {t('cats_pricing').split('.').slice(1).join('.')}</p>
            <div className="pricing-note-actions">
              <Link to={to('pricing')} className="btn ghost">{t('pricing_title')} <span className="arr">→</span></Link>
              <Link to={`${to('')}#inquiry`} className="btn wine">{t('cats_cta')} <span className="arr">→</span></Link>
            </div>
          </Reveal>
          <Link to={briefPath(to, 'packaging')} className="btn wine" style={{ marginTop: 24 }}>{c.pack} <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
