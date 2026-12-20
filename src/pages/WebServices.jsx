import { Link } from 'react-router-dom';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { Seo, breadcrumbJsonLd } from '../lib/seo.jsx';
import { briefPath } from '../lib/project-brief.js';
import { workspaceCopy } from '../lib/next-studio.js';
import { resolveContact } from '../lib/contact.js';
import '../styles/sklv-next-studio.css';

function ExampleArt({ kind }) {
  return <div aria-hidden="true" className={`service-sketch service-sketch-${kind}`}>
    <div className="service-sketch-top"><i/><i/><i/></div>
    <div className="service-sketch-body"><i/><i/><i/><i/><i/><i/></div>
  </div>;
}

export default function WebServices() {
  const { t, lang } = useLang();
  const to = useLocalizedPath();
  const w = workspaceCopy(lang);
  const { content } = useSiteData();
  const contact = resolveContact(content);
  const studio = briefPath(to,'digital');
  return <main className="next-services">
    <Seo title={`${t('svc_web_title')} | SKLV`} description={w.servicesIntro} image="/assets/service-web-tech.webp" lang={lang}
      jsonLd={breadcrumbJsonLd([{ name:t('breadcrumb_home'),path:to('') },{ name:t('svc_web_title'),path:to('services/web') }])} />
    <header className="service-lead">
      <div className="workbench-width service-lead-in">
        <div><p className="workbench-kicker">{w.servicesLabel}</p><h1>{w.servicesTitle[0]}<br/><em>{w.servicesTitle[1]}</em></h1>
          <p>{w.servicesIntro}</p><Link className="workbench-action" to={studio}>{w.start}</Link></div>
        <div className="service-composition" aria-hidden="true">
          <div className="service-machine"><span>SKLV / DIGITAL</span><i/><i/><i/><i/><i/><i/></div>
          <div className="service-device"><span>SKLV</span><i/><i/><i/><i/></div>
        </div>
      </div>
    </header>
    <section className="workbench-width service-examples">
      <header><h2>{w.examplesTitle}</h2><p>{w.examplesIntro}</p></header>
      <div className="service-example-grid">
        {w.examples.map(([key,title,intro,tags]) => <article key={key}>
          <ExampleArt kind={key} />
          <div className="service-example-copy">
            <p className="workbench-kicker">{w.exampleLabel}</p>
            <h3><Link to={`${studio}&example=${key}`}>{title}</Link></h3>
            <p>{intro}</p><p className="service-tags">{tags}</p>
            <Link className="workbench-action light" to={`${studio}&example=${key}`}>{w.start}</Link>
          </div>
        </article>)}
      </div>
    </section>
    <section className="service-process">
      <div className="workbench-width"><h2>{w.processTitle}</h2><ol>
        {w.process.map(([title,body],i) => <li key={title}><span aria-hidden="true">{String(i+1).padStart(2,'0')}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}
      </ol></div>
    </section>
    <section className="workbench-width service-close">
      <div><h2>{w.needsHelp}</h2><a href={contact.telegram} target="_blank" rel="noreferrer">{t('contact_tg_btn')}</a></div>
      <Link className="workbench-action light" to={to('work')}>{w.browseWork}</Link>
    </section>
  </main>;
}
