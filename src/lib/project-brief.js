import { digitalDirection } from './digital-studio.js';

export const briefCopy = {
  en: {
    project: 'Start a project', pack: 'Customize packaging', digital: 'Build a digital project',
    section: 'Start here', heading: 'What are you making?',
    intro: 'Choose what you need. We’ll use your brief to confirm what’s possible and prepare a quote.',
    packDesc: 'Choose the format, material, size and finish. Preview a logo in 3D or tell us what you need.',
    digitalDesc: 'Choose the kind of site, app or automation you need and the features that matter.',
    studio: 'Open the 3D packaging studio', studioNote: 'Already have a logo? Try it on a package. For several sizes or products, use the brief below.',
    packTitle: 'Tell us what to make', digitalTitle: 'Choose your services', type: 'Product or service',
    packTypes: ['Cups & lids','Bowls & containers','Boxes & wraps','Bags','Cutlery','Other / help me choose'],
    digitalTypes: ['Website','Online store','App or internal dashboard','Bot or workflow automation','Help me choose'],
    material: 'Material', materials: ['PET','PP','Paper or cardboard','Aluminum','Molded fiber','Not sure'],
    size: 'Sizes or dimensions', sizeHint: 'e.g. 500 mL and 700 mL', quantity: 'Quantity and frequency',
    quantityHint: 'e.g. 20,000 per month, split across sizes', print: 'Branding and finish',
    printHint: 'e.g. direct logo print, clear body, matching dome lids',
    features: 'Features you need', featureOptions: ['Product catalogue','Online ordering','Payments','Telegram integration','Multiple languages','Admin dashboard','Product pages','Appointment booking','Workflow automation','Analytics'],
    existing: 'Current site or reference (optional)', notes: 'Anything else we should know?',
    notesHint: 'Delivery city, deadline, examples or details not covered above',
    finish: 'Your quote request', finishNote: 'Check the brief, leave your contact details and send it to SKLV.',
    update: 'Use this brief', next: 'Continue to quote request', choice: 'Choose a product or service to continue.',
    fallback: 'You can copy your request and send it to us on Telegram.',
    copy: 'Copy request', copied: 'Request copied', copyError: 'Select the request text and copy it manually.',
    digitalFormTitle: 'Send your digital project brief', packFormTitle: 'Send your packaging brief',
    formHint: 'No order is placed. SKLV will confirm the scope, pricing and timing with you.',
    general: 'Project notes', budget: 'Approximate budget (optional)', stale: 'Your options changed. Use the updated brief before sending.'
  },
  ru: {
    project: 'Начать проект', pack: 'Настроить упаковку', digital: 'Собрать цифровой проект',
    section: 'Начните здесь', heading: 'Что вы хотите сделать?',
    intro: 'Выберите нужное. По вашему запросу мы уточним возможности и подготовим расчёт.',
    packDesc: 'Выберите формат, материал, размер и отделку. Примерьте логотип в 3D или опишите задачу.',
    digitalDesc: 'Выберите сайт, приложение или автоматизацию и отметьте нужные функции.',
    studio: 'Открыть 3D-студию упаковки', studioNote: 'Есть логотип? Примерьте его на упаковку. Если нужны разные размеры или изделия, заполните заявку ниже.',
    packTitle: 'Опишите вашу упаковку', digitalTitle: 'Выберите услуги', type: 'Изделие или услуга',
    packTypes: ['Стаканы и крышки','Миски и контейнеры','Коробки и обёртки','Пакеты','Столовые приборы','Другое / помогите выбрать'],
    digitalTypes: ['Сайт','Интернет-магазин','Приложение или кабинет','Бот или автоматизация','Помогите выбрать'],
    material: 'Материал', materials: ['ПЭТ','ПП','Бумага или картон','Алюминий','Формованное волокно','Пока не знаю'],
    size: 'Размеры или объём', sizeHint: 'Например, 500 и 700 мл', quantity: 'Тираж и частота заказов',
    quantityHint: 'Например, 20 000 в месяц на два размера', print: 'Печать и отделка',
    printHint: 'Например, печать логотипа, прозрачный стакан, купольная крышка',
    features: 'Нужные функции', featureOptions: ['Каталог товаров','Онлайн-заказы','Оплата','Интеграция с Telegram','Несколько языков','Панель управления','Карточки товаров','Онлайн-запись','Автоматизация процессов','Аналитика'],
    existing: 'Текущий сайт или пример (необязательно)', notes: 'Что ещё нам нужно знать?',
    notesHint: 'Город доставки, сроки, примеры или другие детали',
    finish: 'Запрос на расчёт', finishNote: 'Проверьте описание, оставьте контакты и отправьте заявку в SKLV.',
    update: 'Использовать это описание', next: 'Перейти к заявке', choice: 'Выберите изделие или услугу, чтобы продолжить.',
    fallback: 'Вы можете скопировать заявку и отправить её нам в Telegram.',
    copy: 'Скопировать заявку', copied: 'Заявка скопирована', copyError: 'Выделите текст заявки и скопируйте его вручную.',
    digitalFormTitle: 'Отправьте описание цифрового проекта', packFormTitle: 'Отправьте описание упаковки',
    formHint: 'Это не заказ. SKLV уточнит с вами детали, стоимость и сроки.',
    general: 'Дополнительная информация', budget: 'Примерный бюджет (необязательно)', stale: 'Вы изменили параметры. Обновите описание перед отправкой.'
  },
  uz: {
    project: 'Loyihani boshlash', pack: 'Qadoqni moslash', digital: 'Raqamli loyiha tuzish',
    section: 'Shu yerdan boshlang', heading: 'Nima tayyorlamoqchisiz?',
    intro: 'Kerakli variantlarni tanlang. So‘rovingiz asosida imkoniyatlarni aniqlab, narx taklifini tayyorlaymiz.',
    packDesc: 'Shakl, material, o‘lcham va bezakni tanlang. Logotipni 3D ko‘rinishda sinab ko‘ring yoki istagingizni yozing.',
    digitalDesc: 'Sayt, ilova yoki avtomatlashtirish xizmatini tanlang va kerakli funksiyalarni belgilang.',
    studio: '3D qadoqlash studiyasini ochish', studioNote: 'Logotipingiz bormi? Uni qadoqda sinab ko‘ring. Bir nechta o‘lcham yoki mahsulot kerak bo‘lsa, quyidagi shaklni to‘ldiring.',
    packTitle: 'Qadoqni tasvirlab bering', digitalTitle: 'Xizmatlarni tanlang', type: 'Mahsulot yoki xizmat',
    packTypes: ['Stakan va qopqoqlar','Kosa va konteynerlar','Quti va o‘ramlar','Paketlar','Oshxona anjomlari','Boshqa / tanlashda yordam kerak'],
    digitalTypes: ['Veb-sayt','Onlayn do‘kon','Ilova yoki ichki boshqaruv paneli','Bot yoki jarayonni avtomatlashtirish','Tanlashda yordam kerak'],
    material: 'Material', materials: ['PET','PP','Qog‘oz yoki karton','Alyuminiy','Qoliplangan tola','Hali bilmayman'],
    size: 'O‘lcham yoki hajm', sizeHint: 'Masalan, 500 ml va 700 ml', quantity: 'Miqdor va buyurtma davriyligi',
    quantityHint: 'Masalan, ikki o‘lchamda oyiga 20 000 dona', print: 'Brendlash va bezak',
    printHint: 'Masalan, bosma logotip, shaffof stakan, gumbazsimon qopqoq',
    features: 'Kerakli funksiyalar', featureOptions: ['Mahsulot katalogi','Onlayn buyurtma','To‘lov','Telegram integratsiyasi','Bir nechta til','Boshqaruv paneli','Mahsulot sahifalari','Onlayn band qilish','Jarayonlarni avtomatlashtirish','Tahlil'],
    existing: 'Mavjud sayt yoki namuna (ixtiyoriy)', notes: 'Yana nimalarni bilishimiz kerak?',
    notesHint: 'Yetkazish shahri, muddat, misollar yoki boshqa tafsilotlar',
    finish: 'Narx so‘rovi', finishNote: 'Tavsifni tekshiring, aloqa ma’lumotlarini qoldiring va SKLV’ga yuboring.',
    update: 'Shu tavsifdan foydalanish', next: 'Narx so‘roviga o‘tish', choice: 'Davom etish uchun mahsulot yoki xizmatni tanlang.',
    fallback: 'So‘rovni nusxalab, bizga Telegram orqali yuborishingiz mumkin.',
    copy: 'So‘rovdan nusxa olish', copied: 'So‘rov nusxalandi', copyError: 'So‘rov matnini belgilang va qo‘lda nusxa oling.',
    digitalFormTitle: 'Raqamli loyiha tavsifini yuboring', packFormTitle: 'Qadoq tavsifini yuboring',
    formHint: 'Bu buyurtma emas. SKLV tafsilotlar, narx va muddatni siz bilan aniqlashtiradi.',
    general: 'Qo‘shimcha ma’lumot', budget: 'Taxminiy budjet (ixtiyoriy)', stale: 'Variantlar o‘zgardi. Yuborishdan oldin tavsifni yangilang.'
  }
};

export const briefPath = (to, kind) => `${to('start')}?service=${kind}`;

export function formatProjectBrief(lang, kind, details = {}) {
  const c = briefCopy[lang] || briefCopy.en;
  const digital = kind === 'digital';
  const row = (label, value) => typeof value === 'string' && value.trim() ? `${label}: ${value.trim()}` : '';
  const features = (details.features || []).map(index => c.featureOptions[index]).filter(Boolean);
  return [
    digital ? c.digital : c.pack,
    row(c.type, (digital ? c.digitalTypes : c.packTypes)[details.type]),
    ...(digital ? [...digitalDirection(lang, details), row(c.features, features.join(', ')), row(c.existing, details.existing), row(c.budget, details.budget)] : [
      row(c.material, c.materials[details.material]), row(c.size, details.size), row(c.quantity, details.quantity), row(c.print, details.print)
    ]),
    row(c.general, details.notes)
  ].filter(Boolean).join('\n');
}
