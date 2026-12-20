import { Link } from 'react-router-dom';
import InquiryForm from '../components/InquiryForm.jsx';
import { Seo, organizationJsonLd } from '../lib/seo.jsx';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import { useSiteData } from '../lib/site-data.jsx';
import { briefPath } from '../lib/project-brief.js';
import { resolveContact } from '../lib/contact.js';

const copy = {
  en: {
    eyebrow:'Independent design & production studio', title:['From shelf','to screen.'],
    intro:'Branded packaging to put your product in people’s hands. Websites and digital tools to help them find, choose and buy it.',
    pack:'Customize packaging', digital:'Design my website', art:'Product / Packaging / Brand',
    packTitle:'Packaging made for your product.', packBody:'Cups, boxes, bags and more. Tell us what you sell, how it should look and how many you need.', catalogue:'Explore packaging',
    digTitle:'Build the brief. See the direction.', digBody:'Choose a business goal, a theme and the features you need. Watch the mockup change before you send us your brief.',
    browser:['Your brand','Make it easy','to choose you.'], browserButton:'Shop now', samples:'Our two studios',
    process:'How we work', steps:[['Tell us what you need','Start with a product or a website, then add your goals and preferences.'], ['Review the direction','We check the scope with you and confirm what’s possible.'], ['Get a quote','We confirm pricing and timing before you commit.']],
    proof:'See the work.', proofBody:'Explore packaging and digital design examples.', portfolio:'View projects',
    inquiry:'Tell us about your project.', inquiryBody:'Know what you need already? Send the details here. We’ll follow up to confirm price and timing.',
    telegram:'Chat on Telegram', location:'Tashkent, Uzbekistan',
    seoTitle:'Custom packaging and digital design studio in Uzbekistan | SKLV',
    seoDesc:'Customize branded packaging or design a website brief with SKLV, an independent design and production studio in Tashkent.'
  },
  ru: {
    eyebrow:'Независимая студия дизайна и производства', title:['С полки','на экран.'],
    intro:'Фирменная упаковка, которую берут в руки. Сайты и цифровые инструменты, которые помогают найти, выбрать и купить ваш продукт.',
    pack:'Настроить упаковку', digital:'Спроектировать сайт', art:'Продукт / Упаковка / Бренд',
    packTitle:'Упаковка под ваш продукт.', packBody:'Стаканы, коробки, пакеты и не только. Расскажите, что вы продаёте, как должна выглядеть упаковка и какой нужен тираж.', catalogue:'Смотреть каталог',
    digTitle:'Соберите бриф. Увидьте идею.', digBody:'Выберите цель, тему и нужные функции. Макет будет меняться по ходу работы, ещё до отправки заявки.',
    browser:['Ваш бренд','Помогите выбрать','именно вас.'], browserButton:'В каталог', samples:'Два направления SKLV',
    process:'Как мы работаем', steps:[['Расскажите о задаче','Выберите упаковку или сайт и укажите ваши цели и пожелания.'], ['Обсудим идею','Уточним детали и подтвердим, что можно реализовать.'], ['Получите расчёт','Согласуем стоимость и сроки до начала работы.']],
    proof:'Наши работы.', proofBody:'Посмотрите примеры упаковки и цифрового дизайна.', portfolio:'Смотреть проекты',
    inquiry:'Расскажите о вашем проекте.', inquiryBody:'Уже знаете, что нужно? Опишите задачу здесь. Мы свяжемся с вами, чтобы уточнить цену и сроки.',
    telegram:'Написать в Telegram', location:'Ташкент, Узбекистан',
    seoTitle:'Дизайн упаковки и разработка сайтов в Узбекистане | SKLV',
    seoDesc:'Настройте фирменную упаковку или соберите бриф на сайт со студией дизайна и производства SKLV в Ташкенте.'
  },
  uz: {
    eyebrow:'Mustaqil dizayn va ishlab chiqarish studiyasi', title:['Tokchadan','ekrangacha.'],
    intro:'Mahsulotingizni xaridor qo‘liga yetkazadigan brendli qadoq. Uni topish, tanlash va xarid qilishni osonlashtiradigan saytlar va raqamli vositalar.',
    pack:'Qadoqni sozlash', digital:'Saytimni loyihalash', art:'Mahsulot / Qadoq / Brend',
    packTitle:'Mahsulotingizga mos qadoq.', packBody:'Stakan, quti, paket va boshqa qadoqlar. Nimani sotishingizni, dizaynni va kerakli miqdorni ayting.', catalogue:'Qadoqlarni ko‘rish',
    digTitle:'Brif tuzing. G‘oyani ko‘ring.', digBody:'Maqsad, mavzu va kerakli funksiyalarni tanlang. Brifni yuborishdan oldin maket qanday o‘zgarishini ko‘ring.',
    browser:['Brendingiz','Sizni tanlashni','osonlashtiring.'], browserButton:'Xarid qilish', samples:'Ikki yo‘nalishimiz',
    process:'Qanday ishlaymiz', steps:[['Vazifani ayting','Qadoq yoki saytni tanlang, maqsad va istaklaringizni yozing.'], ['G‘oyani ko‘rib chiqamiz','Tafsilotlarni birga aniqlaymiz va imkoniyatlarni tekshiramiz.'], ['Narx taklifini oling','Ishni boshlashdan oldin narx va muddatni tasdiqlaymiz.']],
    proof:'Ishlarimiz.', proofBody:'Qadoqlash va raqamli dizayn namunalarini ko‘ring.', portfolio:'Loyihalarni ko‘rish',
    inquiry:'Loyihangiz haqida ayting.', inquiryBody:'Nima kerakligini bilasizmi? Tafsilotlarni yozing. Narx va muddatni aniqlash uchun bog‘lanamiz.',
    telegram:'Telegram orqali yozish', location:'Toshkent, O‘zbekiston',
    seoTitle:'O‘zbekistonda brendli qadoqlash va raqamli dizayn | SKLV',
    seoDesc:'Toshkentdagi SKLV studiyasi bilan brendli qadoqni sozlang yoki veb-sayt uchun brif tuzing.'
  }
};

function MiniWebsite({ text }) {
  return <div className="next-mini" aria-hidden="true">
    <div className="next-mini-browser"><i/><i/><i/><span>{text.browser[0]}</span></div>
    <div className="next-mini-content"><b>{text.browser[1]}<br/>{text.browser[2]}</b><span>{text.browserButton}</span><div /></div>
    <div className="next-mini-cards"><i/><i/><i/></div>
  </div>;
}

export default function Home() {
  const {lang} = useLang();
  const to = useLocalizedPath();
  const {content,references} = useSiteData();
  const contact = resolveContact(content);
  const c = copy[lang] || copy.en;
  const pack = briefPath(to,'packaging'), digital = briefPath(to,'digital');
  return <main className="next-home" id="main-content">
    <Seo title={c.seoTitle} description={c.seoDesc} image="/assets/og-default.jpg" lang={lang} jsonLd={organizationJsonLd({content,references})}/>
    <section className="next-stage">
      <div className="next-wrap next-stage-grid">
        <div className="next-stage-text">
          <p className="next-kicker"><span>SKLV</span> {c.eyebrow}</p>
          <h1>{c.title[0]}<br/><span>{c.title[1]}</span></h1>
          <p className="next-home-summary">{c.intro}</p>
          <div className="next-actions">
            <Link className="next-button" to={pack}>{c.pack}</Link>
            <Link className="next-button next-button--line" to={digital}>{c.digital}</Link>
          </div>
        </div>
        <figure className="next-stage-art">
          <img src="/assets/service-packaging.webp" alt="" width="1122" height="1402" fetchpriority="high"/>
          <div className="next-stage-meter" aria-hidden="true"><span>SKLV / 001</span><i/></div>
          <figcaption><span>{c.art}</span><span>{c.location}</span></figcaption>
        </figure>
      </div>
    </section>
    <section className="next-offers" aria-label={c.samples}>
      <div className="next-wrap next-offers-grid">
        <article className="next-offer next-offer-pack">
          <div>
            <p className="next-kicker">01 / {lang === 'en' ? 'Packaging' : lang === 'ru' ? 'Упаковка' : 'Qadoqlash'}</p>
            <h2>{c.packTitle}</h2><p>{c.packBody}</p>
            <Link className="next-button next-button--dark" to={to('products')}>{c.catalogue}</Link>
          </div>
          <img src="/assets/service-brand-design.webp" alt="" loading="lazy" width="1122" height="1402"/>
        </article>
        <article className="next-offer next-offer-digital">
          <div>
            <p className="next-kicker">02 / DIGITAL STUDIO</p>
            <h2>{c.digTitle}</h2><p>{c.digBody}</p>
            <Link className="next-button next-button--lime" to={digital}>{c.digital}</Link>
          </div>
          <MiniWebsite text={c}/>
        </article>
      </div>
    </section>
    <section className="next-process" id="process">
      <div className="next-wrap"><h2>{c.process}</h2>
        <ol>{c.steps.map(([title,body],i)=><li key={title}><span>0{i+1}</span><h3>{title}</h3><p>{body}</p></li>)}</ol>
      </div>
    </section>
    <section className="next-proof">
      <div className="next-wrap next-proof-grid"><div><h2>{c.proof}</h2><p>{c.proofBody}</p></div><Link className="next-button next-button--lime" to={to('work')}>{c.portfolio}</Link></div>
    </section>
    <section className="next-home-inquiry" id="inquiry">
      <div className="next-wrap next-inquiry-grid">
        <div><h2>{c.inquiry}</h2><p>{c.inquiryBody}</p>
        <a className="next-button next-button--line" href={contact.telegram} target="_blank" rel="noreferrer">{c.telegram}</a></div>
        <InquiryForm/>
      </div>
    </section>
  </main>;
}
