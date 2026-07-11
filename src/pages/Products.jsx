import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import { useLang, localName } from '../lib/i18n.jsx';
import { useAsync, usePageMeta } from '../lib/hooks.js';
import { fetchCategories, fetchProducts } from '../lib/api.js';
import { trackProductView } from '../lib/analytics.js';

export default function Products({ content }) {
  const { t, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const active = params.get('category') || '';
  const [selected, setSelected] = useState(null);

  const { data: categories } = useAsync(fetchCategories, []);
  const { data: products, loading } = useAsync(fetchProducts, []);

  usePageMeta(content.seo_products_title, content.seo_products_desc);

  const cats = categories || [];
  const list = useMemo(() => {
    const all = products || [];
    return active ? all.filter(p => p.category_slug === active) : all;
  }, [products, active]);

  /* close modal on Escape */
  useEffect(() => {
    if (!selected) return;
    const onKey = e => { if (e.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [selected]);

  const pick = slug => {
    if (slug) setParams({ category: slug });
    else setParams({});
  };

  return (
    <main>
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
          <div className="filter-bar" role="tablist" aria-label={t('f_category')}>
            <button className={!active ? 'active' : ''} onClick={() => pick('')}>{t('products_all')}</button>
            {cats.map(c => (
              <button key={c.slug} className={active === c.slug ? 'active' : ''} onClick={() => pick(c.slug)}>
                {localName(c, lang)}
              </button>
            ))}
          </div>

          {loading && <p className="empty-note">{t('loading')}</p>}
          {!loading && list.length === 0 && <p className="empty-note">{t('products_empty')}</p>}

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
                  {p.images?.[0] && <img src={p.images[0]} alt={localName(p, lang)} loading="lazy" width="400" height="400" />}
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
            <Link to="/#inquiry" className="btn wine">{t('cats_cta')} <span className="arr">→</span></Link>
          </Reveal>
        </div>
      </section>

      {selected && (
        <div className="modal-veil" onClick={() => setSelected(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={localName(selected, lang)} onClick={e => e.stopPropagation()}>
            <button className="m-close" aria-label="Close" onClick={() => setSelected(null)}>×</button>
            <div className="m-img">
              {selected.images?.[0] && <img src={selected.images[0]} alt={localName(selected, lang)} />}
            </div>
            <div className="m-body">
              <span className="cat" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--brown-soft)' }}>
                {selected.category_name}
              </span>
              <h3>{localName(selected, lang)}</h3>
              <p className="m-desc">{selected.description}</p>
              <dl>
                <div><dt>{t('products_moq')}</dt><dd>{selected.moq || 'From 10,000 pieces'}</dd></div>
                {selected.materials && <div><dt>{t('products_materials')}</dt><dd>{selected.materials}</dd></div>}
                {selected.sizes && <div><dt>{t('products_sizes')}</dt><dd>{selected.sizes}</dd></div>}
                {selected.printing && <div><dt>{t('products_printing')}</dt><dd>{selected.printing}</dd></div>}
              </dl>
              <Link to="/#inquiry" className="btn wine" style={{ alignSelf: 'flex-start' }}>
                {t('products_inquire')} <span className="arr">→</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
