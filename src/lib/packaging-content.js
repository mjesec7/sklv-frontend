// Editorial product families, not stock records. Live catalogue entries take priority.
const family = (slug, image, names, descriptions, options) => ({
  slug, image: '/assets/' + image + '.webp',
  ...Object.fromEntries(['en', 'ru', 'uz'].flatMap((lang, i) => [
    ['name_' + lang, names[i]], ['description_' + lang, descriptions[i]], ['options_' + lang, options[i]]
  ]))
});

export const packagingFamilies = [
  family('plastic-cups', 'cold-cups',
    ['Plastic cups', 'Пластиковые стаканы', 'Plastik stakanlar'],
    ['PET and PP cups for iced coffee, lemonade, bubble tea and takeaway drinks. We help choose the shape, volume and matching lid.',
     'Стаканы PET и PP для айс-кофе, лимонадов, бабл-ти и напитков навынос. Поможем подобрать форму, объём и подходящую крышку.',
     'Ays-kofe, limonad, babl-ti va olib ketiladigan ichimliklar uchun PET va PP stakanlar. Shakl, hajm va mos qopqoqni tanlashga yordam beramiz.'],
    ['PET or PP|Volume and wall thickness|Logo printing|Flat, dome or sipping lids',
     'PET или PP|Объём и толщина стенки|Печать логотипа|Плоские, купольные и питьевые крышки',
     'PET yoki PP|Hajm va devor qalinligi|Logotip bosish|Tekis, gumbazli va ichish uchun qopqoqlar']),
  family('paper-cups', 'cup',
    ['Paper cups', 'Бумажные стаканы', 'Qog‘oz stakanlar'],
    ['Single-wall and double-wall cups for coffee, tea and hot drinks, with a design made for your brand.',
     'Однослойные и двухслойные стаканы для кофе, чая и горячих напитков с дизайном под ваш бренд.',
     'Kofe, choy va issiq ichimliklar uchun brendingiz dizaynidagi bir va ikki qatlamli stakanlar.'],
    ['Single or double wall|Volume and board weight|Full-colour artwork|Matching lids',
     'Один или два слоя|Объём и плотность картона|Полноцветный дизайн|Подходящие крышки',
     'Bir yoki ikki qatlam|Hajm va karton zichligi|Rangli dizayn|Mos qopqoqlar']),
  family('bowls', 'salad-bowls',
    ['Bowls & food containers', 'Боулы и контейнеры', 'Boul va konteynerlar'],
    ['Packaging for salads, soups, desserts and ready meals. Material, coating and closure are selected for the food and serving conditions.',
     'Упаковка для салатов, супов, десертов и готовых блюд. Материал, покрытие и крышку подбираем под продукт и условия подачи.',
     'Salat, sho‘rva, desert va tayyor taomlar uchun qadoqlar. Material, qoplama va qopqoq taom va foydalanish sharoitiga qarab tanlanadi.'],
    ['Paper or plastic|Portion size|Lid compatibility|Brand colours and print',
     'Бумага или пластик|Объём порции|Совместимость с крышкой|Фирменные цвета и печать',
     'Qog‘oz yoki plastik|Porsiya hajmi|Qopqoq mosligi|Brend ranglari va bosma']),
  family('boxes', 'bakery-boxes',
    ['Food & gift boxes', 'Коробки для еды и подарков', 'Taom va sovg‘a qutilari'],
    ['Boxes for pastries, cakes, burgers, fries and gifts. Dimensions and construction are developed around what goes inside.',
     'Коробки для выпечки, тортов, бургеров, картофеля фри и подарков. Размеры и конструкцию подбираем под содержимое.',
     'Pishiriq, tort, burger, fri va sovg‘alar uchun qutilar. O‘lcham va konstruksiya ichidagi mahsulotga moslanadi.'],
    ['Custom dimensions|Folding or rigid construction|Inserts and windows|Exterior and interior design',
     'Индивидуальные размеры|Складная или жёсткая конструкция|Вкладыши и окошки|Дизайн снаружи и внутри',
     'Individual o‘lchamlar|Yig‘iladigan yoki qattiq konstruksiya|Ichki bo‘limlar va oynachalar|Tashqi va ichki dizayn']),
  family('bags', 'paper-bags',
    ['Paper bags', 'Бумажные пакеты', 'Qog‘oz paketlar'],
    ['Branded bags for takeaway orders, retail and gifts. Coordinate the bag with your cups and boxes for a complete packaging set.',
     'Фирменные пакеты для заказов навынос, розницы и подарков. Объединим пакеты, стаканы и коробки в единую линейку.',
     'Olib ketiladigan buyurtma, savdo va sovg‘alar uchun brendli paketlar. Paket, stakan va qutilarni yagona uslubda tayyorlaymiz.'],
    ['Kraft or white paper|Size and paper weight|Handle style|Logo and custom print',
     'Крафт или белая бумага|Размер и плотность|Тип ручек|Логотип и индивидуальная печать',
     'Kraft yoki oq qog‘oz|O‘lcham va zichlik|Tutqich turi|Logotip va individual bosma']),
  family('pouches', 'bean-bags',
    ['Pouches & coffee bags', 'Паучи и пакеты для кофе', 'Pauch va kofe paketlari'],
    ['Flexible packaging for coffee, tea and dry products. Barrier properties and closures are chosen for your product.',
     'Гибкая упаковка для кофе, чая и сухих продуктов. Барьерные свойства и тип закрывания подбираем под ваш продукт.',
     'Kofe, choy va quruq mahsulotlar uchun egiluvchan qadoqlar. Himoya xususiyatlari va yopilish turi mahsulotga qarab tanlanadi.'],
    ['Fill weight and dimensions|Zip closure options|Valve options for coffee|Printed design',
     'Вес фасовки и размеры|Варианты зип-застёжки|Клапаны для кофе|Печатный дизайн',
     'Qadoqlash vazni va o‘lcham|Zip-qulf variantlari|Kofe uchun klapan|Bosma dizayn']),
  family('accessories', 'cafe-togo',
    ['Lids, holders & cutlery', 'Крышки, держатели и приборы', 'Qopqoq, tutqich va anjomlar'],
    ['The details that complete an order: matching lids, cup carriers, straws, napkins and disposable cutlery.',
     'Всё для комплектации заказа: подходящие крышки, переноски для стаканов, трубочки, салфетки и одноразовые приборы.',
     'Buyurtmani to‘ldiruvchi mahsulotlar: mos qopqoqlar, stakan tutqichlari, naychalar, salfetkalar va bir martalik anjomlar.'],
    ['Cup and lid diameter|Carrier capacity|Material and colour|Individual wrapping options',
     'Диаметр стакана и крышки|Количество мест в переноске|Материал и цвет|Индивидуальная упаковка',
     'Stakan va qopqoq diametri|Tutqich sig‘imi|Material va rang|Individual o‘rash variantlari']),
  family('hotel-amenities', 'amenity-kits',
    ['Hotel packaging', 'Упаковка для отелей', 'Mehmonxona qadoqlari'],
    ['Branded packaging for guest amenities, disposable slippers, welcome sets, room service and gifts.',
     'Фирменная упаковка для гостевых принадлежностей, одноразовых тапочек, приветственных наборов, рум-сервиса и подарков.',
     'Mehmon anjomlari, bir martalik shippaklar, kutib olish to‘plamlari, xona xizmati va sovg‘alar uchun brendli qadoqlar.'],
    ['Amenity envelopes and boxes|Slipper wrapping|Welcome and gift sets|Coordinated hotel branding',
     'Конверты и коробки для принадлежностей|Упаковка тапочек|Приветственные и подарочные наборы|Единый стиль отеля',
     'Anjomlar uchun konvert va qutilar|Shippak o‘ramlari|Kutib olish va sovg‘a to‘plamlari|Mehmonxonaning yagona uslubi'])
];

export const businessCopy = {
  en: {
    about: 'Packaging for the way you work.',
    intro: 'SKLV supplies custom packaging for cafés, restaurants and hotels across Uzbekistan. We bring together packaging selection, brand design, production with partner factories in China and import coordination — from your first idea to the finished order.',
    industries: 'Built around your business.',
    sectors: [
      ['Cafés & bakeries', 'Coffee cups, cold-drink cups, pastry boxes, paper bags and cup carriers. A consistent look across your counter and takeaway orders.'],
      ['Restaurants & delivery', 'Bowls, meal containers, burger and fries boxes, bags and cutlery. Formats selected around your menu, portions and delivery needs.'],
      ['Hotels & hospitality', 'Guest amenity packaging, slippers in individual wrapping, welcome sets, gift boxes and room-service packaging in your hotel’s style.']
    ],
    prices: 'A starting point for your order.',
    plastic: 'Plastic cups', paper: 'Paper cups', from: 'From', unit: 'UZS / piece',
    priceNote: 'Starting prices are indicative. Every quote depends on size, material, thickness, quantity and your design. Lids, accessories, delivery and tax treatment are confirmed in the individual quote.',
    quote: 'Request a quote', catalogue: 'Explore packaging', options: 'What we can customise',
    catalogueNote: 'These are packaging formats we can source and customise, not a statement of stock availability. Send a reference if you need another shape or type.',
    faqTitle: 'Before you order.',
    faq: [
      ['Can you make packaging with our logo?', 'Yes. Send your logo, brand colours and any references. We can adapt existing artwork or develop a coordinated design for your packaging range.'],
      ['What is the minimum order?', 'Custom-printed packaging generally starts at 10,000 pieces. The exact minimum is confirmed for the selected product, size and design.'],
      ['How long does an order take?', 'Production and delivery depend on the item, artwork approval, quantity and shipping schedule. Tell us your deadline before ordering; we confirm the schedule with your quotation.'],
      ['What should I send for a quotation?', 'Send the packaging type, dimensions or volume, quantity, logo or reference, delivery city and preferred deadline. We will help clarify anything you have not decided yet.'],
      ['Can I see samples before ordering?', 'Ask us about available samples and suitable materials. Sample availability and any custom sample costs or timelines are confirmed for your project.'],
      ['Is the 3D configurator a production file?', 'The configurator helps visualise your idea. Final dimensions, print areas, colours and the production layout must be checked and approved before manufacturing.']
    ],
    designTitle: 'From a logo to a complete packaging range.',
    designBody: 'We help with logo placement, colours, typography and artwork across cups, boxes, bags and hotel sets. Share your existing identity or a reference: we will work through the design and agree the production specifications before the order is placed.',
    digitalTitle: 'Your brand, online too.',
    digital: [['Websites & catalogues', 'Present your business, menu or product range with clear pages that work on phones and tablets.'], ['Mini-apps & ordering', 'Discuss a mini-app or order flow built around the way your customers buy.'], ['Branding & integrations', 'Coordinate the visual identity and discuss admin tools, payment integrations and the systems your business needs.']],
    brief: 'Tell us your goals, required pages or features, preferred language and deadline. Scope, integrations, content and pricing are agreed individually.'
  },
  ru: {
    about: 'Упаковка под задачи вашего бизнеса.',
    intro: 'SKLV поставляет индивидуальную упаковку для кафе, ресторанов и отелей по всему Узбекистану. Подбираем формат, разрабатываем дизайн, организуем производство на партнёрских фабриках в Китае и импорт — от первой идеи до готового заказа.',
    industries: 'Для вашего формата работы.',
    sectors: [
      ['Кафе и пекарни', 'Стаканы для кофе и холодных напитков, коробки для выпечки, бумажные пакеты и переноски. Единый стиль на витрине и в заказах навынос.'],
      ['Рестораны и доставка', 'Боулы, контейнеры, коробки для бургеров и фри, пакеты и приборы. Подбираем упаковку под меню, объём порций и условия доставки.'],
      ['Отели и гостиницы', 'Упаковка гостевых принадлежностей, тапочек, приветственных и подарочных наборов, а также рум-сервиса в фирменном стиле отеля.']
    ],
    prices: 'Ориентир для вашего заказа.',
    plastic: 'Пластиковые стаканы', paper: 'Бумажные стаканы', from: 'От', unit: 'сум / шт.',
    priceNote: 'Указаны стартовые цены. Итоговая стоимость зависит от размера, материала, толщины, тиража и вашего дизайна. Крышки, аксессуары, доставка и условия по НДС уточняются в индивидуальном расчёте.',
    quote: 'Получить расчёт', catalogue: 'Смотреть упаковку', options: 'Что можно изменить',
    catalogueNote: 'Здесь представлены форматы упаковки, которые можно заказать с индивидуальными параметрами. Это не перечень складских остатков. Если нужен другой вид или форма — пришлите пример.',
    faqTitle: 'Перед заказом.',
    faq: [
      ['Можно нанести наш логотип?', 'Да. Пришлите логотип, фирменные цвета и примеры. Мы можем адаптировать готовый макет или разработать единый дизайн для вашей линейки упаковки.'],
      ['Какой минимальный тираж?', 'Индивидуальная печать обычно доступна от 10 000 штук. Точный минимум подтверждаем для выбранного изделия, размера и дизайна.'],
      ['Сколько занимает заказ?', 'Срок зависит от изделия, согласования макета, тиража и графика перевозки. Сообщите о дедлайне заранее: согласуем сроки при расчёте заказа.'],
      ['Что прислать для расчёта?', 'Вид упаковки, размеры или объём, количество, логотип или пример, город доставки и желаемую дату. Если часть параметров ещё не выбрана, поможем определиться.'],
      ['Можно посмотреть образцы?', 'Напишите нам о нужном изделии. Проверим доступные образцы и материалы. Возможность изготовления индивидуального образца, его стоимость и сроки согласуем отдельно.'],
      ['Конфигуратор даёт готовый файл для производства?', 'Конфигуратор помогает представить идею. Перед производством необходимо проверить и согласовать размеры, зоны печати, цвета и окончательный макет.']
    ],
    designTitle: 'От логотипа до единой линейки упаковки.',
    designBody: 'Помогаем с расположением логотипа, цветами, шрифтами и макетами для стаканов, коробок, пакетов и гостиничных наборов. Пришлите фирменный стиль или пример: проработаем дизайн и согласуем характеристики до размещения заказа.',
    digitalTitle: 'Ваш бренд — и в интернете.',
    digital: [['Сайты и каталоги', 'Представьте компанию, меню или ассортимент на понятном сайте, удобном на телефонах и планшетах.'], ['Мини-приложения и заказы', 'Обсудим мини-приложение или сценарий заказа, подходящий вашим клиентам.'], ['Брендинг и интеграции', 'Разработаем визуальный стиль, обсудим админ-панель, подключение платежей и необходимые бизнесу системы.']],
    brief: 'Расскажите о задачах, нужных страницах или функциях, языках и сроках. Состав работ, интеграции, контент и стоимость согласуем индивидуально.'
  },
  uz: {
    about: 'Biznesingizga mos qadoqlar.',
    intro: 'SKLV butun O‘zbekiston bo‘ylab kafe, restoran va mehmonxonalar uchun individual qadoqlar yetkazib beradi. Qadoq tanlash, brend dizayni, Xitoydagi hamkor fabrikalarda ishlab chiqarish va importni tashkil etamiz — dastlabki g‘oyadan tayyor buyurtmagacha.',
    industries: 'Sizning faoliyatingizga mos.',
    sectors: [
      ['Kafe va novvoyxonalar', 'Kofe va sovuq ichimlik stakanlari, pishiriq qutilari, qog‘oz paketlar va stakan tutqichlari. Vitrina va olib ketiladigan buyurtmalar uchun yagona uslub.'],
      ['Restoran va yetkazib berish', 'Boul, konteyner, burger va fri qutilari, paketlar va anjomlar. Menyu, porsiya hajmi va yetkazib berish sharoitiga mos qadoqlar.'],
      ['Mehmonxonalar', 'Mehmon anjomlari, individual o‘ralgan shippaklar, kutib olish va sovg‘a to‘plamlari hamda xona xizmati uchun mehmonxona uslubidagi qadoqlar.']
    ],
    prices: 'Buyurtmangiz uchun boshlang‘ich narxlar.',
    plastic: 'Plastik stakanlar', paper: 'Qog‘oz stakanlar', from: 'Boshlang‘ich narx', unit: 'so‘m / dona',
    priceNote: 'Boshlang‘ich narxlar ko‘rsatilgan. Yakuniy narx o‘lcham, material, qalinlik, miqdor va dizayningizga bog‘liq. Qopqoq, aksessuar, yetkazib berish va QQS shartlari individual hisob-kitobda aniqlanadi.',
    quote: 'Narxni hisoblatish', catalogue: 'Qadoqlarni ko‘rish', options: 'Nimalarni o‘zgartirish mumkin',
    catalogueNote: 'Bu yerda individual buyurtma qilish mumkin bo‘lgan qadoq turlari ko‘rsatilgan. Bu ombordagi qoldiqlar ro‘yxati emas. Boshqa shakl yoki tur kerak bo‘lsa, namuna yuboring.',
    faqTitle: 'Buyurtmadan oldin.',
    faq: [
      ['Logotipimizni bosish mumkinmi?', 'Ha. Logotip, brend ranglari va namunalarni yuboring. Tayyor maketni moslashtiramiz yoki barcha qadoqlar uchun yagona dizayn ishlab chiqamiz.'],
      ['Eng kam buyurtma qancha?', 'Individual bosmali qadoqlar odatda 10 000 donadan boshlanadi. Aniq minimum tanlangan mahsulot, o‘lcham va dizayn uchun tasdiqlanadi.'],
      ['Buyurtma qancha vaqt oladi?', 'Muddat mahsulot, maketni tasdiqlash, miqdor va tashish jadvaliga bog‘liq. Kerakli sanani oldindan ayting: muddatni narx bilan birga kelishamiz.'],
      ['Hisob-kitob uchun nima yuborish kerak?', 'Qadoq turi, o‘lcham yoki hajm, miqdor, logotip yoki namuna, yetkazish shahri va kerakli sanani yuboring. Hali tanlanmagan parametrlarni aniqlashga yordam beramiz.'],
      ['Namunalarni ko‘rish mumkinmi?', 'Kerakli mahsulot haqida yozing. Mavjud namuna va materiallarni tekshiramiz. Individual namuna imkoniyati, narxi va muddati alohida kelishiladi.'],
      ['Konfigurator ishlab chiqarishga tayyor fayl beradimi?', 'Konfigurator g‘oyani ko‘rishga yordam beradi. Ishlab chiqarishdan oldin o‘lcham, bosma zonasi, rang va yakuniy maket tekshirilib, tasdiqlanishi kerak.']
    ],
    designTitle: 'Logotipdan yagona qadoqlar to‘plamigacha.',
    designBody: 'Stakan, quti, paket va mehmonxona to‘plamlarida logotip joylashuvi, rang, shrift va maketlarni ishlab chiqishga yordam beramiz. Brend uslubi yoki namuna yuboring: buyurtmadan oldin dizayn va xususiyatlarni kelishamiz.',
    digitalTitle: 'Brendingiz internetda ham.',
    digital: [['Sayt va kataloglar', 'Biznes, menyu yoki assortimentingizni telefon va planshetlarda qulay ishlaydigan saytda taqdim eting.'], ['Mini-ilova va buyurtmalar', 'Mijozlaringizga mos mini-ilova yoki buyurtma jarayonini muhokama qilamiz.'], ['Brending va integratsiyalar', 'Vizual uslub, admin panel, to‘lov integratsiyalari va biznesga kerakli tizimlarni kelishamiz.']],
    brief: 'Maqsad, kerakli sahifa yoki funksiyalar, tillar va muddat haqida yozing. Ish hajmi, integratsiyalar, kontent va narx individual kelishiladi.'
  }
};

export function withPackagingDefaults(value = {}) {
  return {
    ...value,
    content: value.content || {},
    categories: Array.isArray(value.categories) && value.categories.length ? value.categories : packagingFamilies,
    products: Array.isArray(value.products) ? value.products : [],
    portfolio: Array.isArray(value.portfolio) ? value.portfolio : [],
    references: Array.isArray(value.references) ? value.references : []
  };
}
