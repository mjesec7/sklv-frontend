import { Link } from 'react-router-dom';
import { briefPath } from '../lib/project-brief.js';
import { useLocalizedPath } from '../lib/i18n.jsx';
import '../styles/studio-home.css';

const copy = {
  en: {
    label: 'SKLV / DESIGN & PRODUCTION STUDIO', local: 'TASHKENT, UZBEKISTAN',
    line1: 'Made to be', line2: 'noticed.',
    intro: 'Branded packaging people pick up. Websites and digital tools that help them take the next step.',
    packTag: '01 / PHYSICAL', webTag: '02 / DIGITAL',
    pack: 'Packaging', web: 'Websites & digital',
    packText: 'Cups, boxes and bags built around your product and brand.',
    webText: 'Choose the look, goals and features for the website your business needs.',
    packCta: 'Customize packaging', webCta: 'Design my website',
    catalog: 'Browse products', work: 'See our work', why: 'One studio. Two ways to build your brand.',
    whyText: 'Bring an idea, a logo, or an existing product. We’ll help turn it into a brief, then confirm what we can make, how long it takes and what it costs.',
  },
  ru: {
    label: 'SKLV / СТУДИЯ ДИЗАЙНА И ПРОИЗВОДСТВА', local: 'ТАШКЕНТ, УЗБЕКИСТАН',
    line1: 'Ваш бренд', line2: 'заметят.',
    intro: 'Фирменная упаковка, которую хочется взять в руки. Сайты и цифровые решения, которые помогают клиентам сделать следующий шаг.',
    packTag: '01 / УПАКОВКА', webTag: '02 / DIGITAL',
    pack: 'Упаковка', web: 'Сайты и digital',
    packText: 'Стаканы, коробки и пакеты под ваш продукт и фирменный стиль.',
    webText: 'Выберите стиль, задачи и функции сайта для вашего бизнеса.',
    packCta: 'Настроить упаковку', webCta: 'Собрать свой сайт',
    catalog: 'Смотреть каталог', work: 'Наши работы', why: 'Одна студия. Два способа развивать ваш бренд.',
    whyText: 'Начнём с идеи, логотипа или готового продукта. Поможем составить бриф и уточним, что можно сделать, сколько это займёт и во сколько обойдётся.',
  },
  uz: {
    label: 'SKLV / DIZAYN VA ISHLAB CHIQARISH STUDIYASI', local: 'TOSHKENT, O‘ZBEKISTON',
    line1: 'Brendingiz', line2: 'ko‘zga tashlansin.',
    intro: 'Qo‘lga olishni istaydigan brend qadoqlari. Mijozga keyingi qadamni osonlashtiradigan sayt va raqamli yechimlar.',
    packTag: '01 / QADOQLASH', webTag: '02 / RAQAMLI',
    pack: 'Qadoqlash', web: 'Saytlar va raqamli xizmatlar',
    packText: 'Mahsulotingiz va brendingizga mos stakan, quti va paketlar.',
    webText: 'Biznesingizga kerakli sayt uslubi, maqsadi va funksiyalarini tanlang.',
    packCta: 'Qadoqni moslashtirish', webCta: 'Saytimni sozlash',
    catalog: 'Katalogni ko‘rish', work: 'Ishlarimizni ko‘rish', why: 'Bir studiya. Brendni rivojlantirishning ikki yo‘li.',
    whyText: 'G‘oya, logotip yoki tayyor mahsulotdan boshlaymiz. Talablarni birga aniqlab, imkoniyat, muddat va narxni aytamiz.',
  }
};

const Arrow = () => <span aria-hidden="true">↗</span>;

function DigitalArt() {
  return <div className="studio-screen" aria-hidden="true">
    <div className="studio-screen-top"><i /><i /><i /><span /></div>
    <div className="studio-screen-body">
      <strong><b>SKL</b><i>V.</i></strong>
      <div className="studio-screen-grid"><span /><span /><span /><span /></div>
    </div>
    <div className="studio-screen-phone"><div /><div /><div /></div>
  </div>;
}

export function StudioWhy({ lang }) {
  const c = copy[lang] || copy.en;
  const to = useLocalizedPath();
  return <section className="studio-why" aria-labelledby="studio-why-heading">
    <div className="wrap studio-why-inner">
      <p className="studio-why-mark" aria-hidden="true">S<span>.</span></p>
      <div><h2 id="studio-why-heading">{c.why}</h2><p>{c.whyText}</p></div>
      <Link to={to('work')}>{c.work} <Arrow /></Link>
    </div>
  </section>;
}

export default function BoldHero({ lang }) {
  const to = useLocalizedPath();
  const c = copy[lang] || copy.en;
  return (
    <section className="studio-hero" aria-labelledby="studio-headline">
      <div className="wrap studio-wrap">
        <div className="studio-kickers">
          <span><i aria-hidden="true" />{c.label}</span>
          <span>{c.local}</span>
        </div>
        <div className="studio-intro">
          <h1 id="studio-headline">{c.line1}<br /><em>{c.line2}</em></h1>
          <div className="studio-intro-side"><p>{c.intro}</p><Link to={to('work')}>{c.work} <Arrow /></Link></div>
        </div>
        <div className="studio-offers">
          <article className="studio-offer studio-pack">
            <div className="studio-pack-image" aria-hidden="true"><img src="/assets/service-packaging.webp" alt="" width="1122" height="1402" fetchPriority="high" /></div>
            <div className="studio-offer-content">
              <p className="studio-offer-tag">{c.packTag}</p>
              <h2>{c.pack}</h2>
              <p>{c.packText}</p>
              <Link className="studio-offer-link" to={briefPath(to, 'packaging')}>{c.packCta} <Arrow /></Link>
            </div>
          </article>
          <article className="studio-offer studio-digital">
            <DigitalArt />
            <div className="studio-offer-content">
              <p className="studio-offer-tag">{c.webTag}</p>
              <h2>{c.web}</h2>
              <p>{c.webText}</p>
              <Link className="studio-offer-link" to={briefPath(to, 'digital')}>{c.webCta} <Arrow /></Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
