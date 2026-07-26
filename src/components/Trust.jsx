import Reveal from './Reveal.jsx';
import { useLang } from '../lib/i18n.jsx';
import { useSiteData, contentList } from '../lib/site-data.jsx';
import { assetUrl } from '../lib/api.js';

/*
 * The trust section. Every block renders only when real data backs it, because
 * an invented registration number or a stock team photo does more damage than
 * an absent one. Values are entered in the admin panel under Website content;
 * until then this whole section collapses to nothing.
 */
export default function Trust() {
  const { t } = useLang();
  const { content, references } = useSiteData();

  const legalRows = [
    [t('trust_legal_name'), content.company_legal_name],
    [t('trust_reg'), content.company_reg_number],
    [t('trust_tax'), content.company_tax_id],
    [t('trust_reg_authority'), content.company_reg_authority],
    [t('trust_reg_date'), content.company_reg_date],
    [t('trust_address'), content.company_address],
    [t('trust_bank'), content.company_bank]
  ].filter(([, value]) => value);

  const proofImages = contentList(content.proof_images);
  const sourcingImages = contentList(content.sourcing_proof_images);
  const hasFounder = content.founder_name || content.founder_photo;
  const hasTeam = hasFounder || content.team_photo;
  const hasProof = proofImages.length > 0 || content.proof_text;
  const hasSourcing = content.sourcing_proof_text || sourcingImages.length > 0;
  const hasReferences = references.length > 0;

  /* Nothing verified yet — render nothing rather than an empty promise. */
  if (!legalRows.length && !hasTeam && !hasProof && !hasSourcing && !hasReferences) return null;

  return (
    <section className="section trust" id="trust">
      <div className="wrap">
        <Reveal as="p" className="kicker">{t('trust_kicker')}</Reveal>
        <Reveal as="h2" className="display" style={{ fontSize: 'clamp(34px,4.8vw,64px)' }} delay="1">
          {t('trust_title')}
        </Reveal>
        <Reveal as="p" className="lead" style={{ marginTop: 18, maxWidth: '54ch' }} delay="2">
          {t('trust_sub')}
        </Reveal>

        <div className="trust-grid">
          {legalRows.length > 0 && (
            <Reveal as="article" className="trust-card trust-legal">
              <h3>{t('trust_legal')}</h3>
              <dl>
                {legalRows.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            </Reveal>
          )}

          {hasTeam && (
            <Reveal as="article" className="trust-card trust-team" delay="1">
              <h3>{t('trust_team_title')}</h3>
              {content.founder_photo && (
                <img
                  className="trust-portrait"
                  src={assetUrl(content.founder_photo)}
                  alt={content.founder_name || 'SKLV'}
                  loading="lazy" width="320" height="320"
                />
              )}
              {content.founder_name && (
                <p className="trust-person">
                  <strong>{content.founder_name}</strong>
                  {content.founder_role && <span>{content.founder_role}</span>}
                </p>
              )}
              {content.founder_quote && <blockquote>{content.founder_quote}</blockquote>}
              {content.team_photo && (
                <img
                  className="trust-team-photo"
                  src={assetUrl(content.team_photo)}
                  alt={t('trust_team_title')}
                  loading="lazy" width="720" height="480"
                />
              )}
              {content.team_size && <p className="trust-meta">{content.team_size}</p>}
            </Reveal>
          )}

          {hasSourcing && (
            <Reveal as="article" className="trust-card trust-sourcing" delay="2">
              <h3>{t('trust_sourcing_title')}</h3>
              {content.sourcing_proof_text && <p>{content.sourcing_proof_text}</p>}
              {sourcingImages.length > 0 && (
                <div className="trust-thumbs">
                  {sourcingImages.slice(0, 4).map(src => (
                    <img key={src} src={assetUrl(src)} alt="" loading="lazy" />
                  ))}
                </div>
              )}
            </Reveal>
          )}
        </div>

        {hasProof && (
          <Reveal className="trust-proof">
            <h3>{content.proof_title || t('trust_proof_title')}</h3>
            <p className="lead">{content.proof_text || t('trust_proof_sub')}</p>
            {proofImages.length > 0 && (
              <div className="proof-gallery">
                {proofImages.map((src, i) => (
                  <figure key={src}>
                    <img
                      src={assetUrl(src)} alt={`${t('trust_proof_title')} ${i + 1}`}
                      loading="lazy" width="600" height="450"
                    />
                  </figure>
                ))}
              </div>
            )}
          </Reveal>
        )}

        {hasReferences && (
          <Reveal className="trust-refs">
            <h3>{t('trust_refs_title')}</h3>
            <p className="trust-meta">{content.references_note || t('trust_refs_note')}</p>
            <ul className="ref-wall">
              {references.map(r => (
                <li key={r.name}>
                  {r.logo
                    ? <img src={assetUrl(r.logo)} alt={r.name} loading="lazy" height="48" />
                    : <span className="ref-name">{r.name}</span>}
                  {(r.industry || r.city) && (
                    <small>{[r.industry, r.city].filter(Boolean).join(' · ')}</small>
                  )}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}
