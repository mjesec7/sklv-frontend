import { Link } from 'react-router-dom';
import { useLang, localName, useLocalizedPath } from '../lib/i18n.jsx';
import { assetUrl } from '../lib/api.js';

export default function ProductModal({ product, onClose }) {
  const { t, lang } = useLang();
  const to = useLocalizedPath();

  return (
    <div className="modal-veil" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={localName(product, lang)}
        onClick={e => e.stopPropagation()}
      >
        <button className="m-close" aria-label="Close" onClick={onClose}>×</button>
        <div className="m-img">
          {product.images?.[0] && <img src={assetUrl(product.images[0])} alt={localName(product, lang)} />}
        </div>
        <div className="m-body">
          <span className="cat" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--brown-soft)' }}>
            {product.category_name}
          </span>
          <h3>{localName(product, lang)}</h3>
          <p className="m-desc">{product.description}</p>
          <dl>
            <div><dt>{t('products_moq')}</dt><dd>{product.moq || t('moq_line')}</dd></div>
            {product.materials && <div><dt>{t('products_materials')}</dt><dd>{product.materials}</dd></div>}
            {product.sizes && <div><dt>{t('products_sizes')}</dt><dd>{product.sizes}</dd></div>}
            {product.printing && <div><dt>{t('products_printing')}</dt><dd>{product.printing}</dd></div>}
          </dl>
          <Link to={`${to('')}#inquiry`} className="btn wine" style={{ alignSelf: 'flex-start' }}>
            {t('products_inquire')} <span className="arr">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
