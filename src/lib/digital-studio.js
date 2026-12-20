export const themes = ['editorial', 'minimal', 'bold', 'warm'];

export const studioCopy = {
  en: {
    title: 'Design your digital project', intro: 'Tell us what the site should do, what you sell, and how it should feel. Try your ideas in the live mockup.',
    direction: '01 · Business and goals', style: '02 · Look and feel', scope: '03 · Features and details',
    goal: 'What should your site do?', goals: ['Get more inquiries', 'Sell online', 'Take bookings', 'Showcase my work'],
    brand: 'Business name (optional)', brandHint: 'e.g. Aster Studio', offer: 'What do you sell or offer?', offerHint: 'e.g. handmade jewellery, coffee, or beauty services',
    theme: 'Visual theme', themes: ['Editorial', 'Clean', 'Bold', 'Warm'],
    vibe: 'Brand personality', vibes: ['Refined', 'Playful', 'Confident', 'Friendly'],
    preview: 'Live website mockup', sample: 'An example of the direction, not a finished website.',
    screen: 'Preview size', desktop: 'Desktop', phone: 'Phone',
    fallbackBrand: 'Your brand', fallbackOffer: 'Make it yours.', nav: ['Home', 'About'],
    contact: ['Request a quote', 'Shop now', 'Book now', 'Explore our work'],
    mainSection: ['How we can help', 'Featured products', 'Popular services', 'Featured projects'],
    sections: ['Explore', 'Discover', 'Get in touch'],
    subtitles: ['A considered experience, down to the details.', 'Something a little unexpected.', 'Built to stand out from the first look.', 'Good to see you here. Let’s find what fits.'],
  },
  ru: {
    title: 'Настройте цифровой проект', intro: 'Расскажите, что должен делать сайт, что вы продаёте и какое впечатление хотите создать. Сразу проверьте идеи на макете.',
    direction: '01 · Бизнес и цели', style: '02 · Визуальный стиль', scope: '03 · Функции и детали',
    goal: 'Что должен делать сайт?', goals: ['Привлекать больше заявок', 'Продавать онлайн', 'Принимать записи', 'Показывать мои работы'],
    brand: 'Название бизнеса (необязательно)', brandHint: 'Например, Aster Studio', offer: 'Что вы продаёте или предлагаете?', offerHint: 'Например, украшения ручной работы, кофе или услуги салона',
    theme: 'Визуальная тема', themes: ['Журнальная', 'Минималистичная', 'Яркая', 'Тёплая'],
    vibe: 'Характер бренда', vibes: ['Утончённый', 'Игривый', 'Смелый', 'Дружелюбный'],
    preview: 'Интерактивный макет сайта', sample: 'Пример направления, а не готовый сайт.',
    screen: 'Размер экрана', desktop: 'Компьютер', phone: 'Телефон',
    fallbackBrand: 'Ваш бренд', fallbackOffer: 'Создайте что-то своё.', nav: ['Главная', 'О нас'],
    contact: ['Запросить расчёт', 'Перейти в магазин', 'Записаться', 'Посмотреть работы'],
    mainSection: ['Чем мы поможем', 'Популярные товары', 'Популярные услуги', 'Избранные проекты'],
    sections: ['Посмотреть', 'Узнать больше', 'Связаться'],
    subtitles: ['Внимание к каждой детали.', 'Немного неожиданного.', 'Чтобы выделиться с первого взгляда.', 'Рады вас видеть. Поможем найти то, что подходит.'],
  },
  uz: {
    title: 'Raqamli loyihangizni sozlang', intro: 'Sayt nimaga kerakligini, nima taklif qilishingizni va qanday taassurot qoldirmoqchi ekaningizni ayting. G‘oyalaringizni jonli maketda sinang.',
    direction: '01 · Biznes va maqsad', style: '02 · Ko‘rinish va uslub', scope: '03 · Funksiyalar va tafsilotlar',
    goal: 'Sayt nima uchun kerak?', goals: ['Ko‘proq murojaat olish', 'Onlayn sotish', 'Qabullarni band qilish', 'Ishlarimni namoyish qilish'],
    brand: 'Biznes nomi (ixtiyoriy)', brandHint: 'Masalan, Aster Studio', offer: 'Nima sotasiz yoki taklif qilasiz?', offerHint: 'Masalan, qo‘lbola taqinchoqlar, qahva yoki go‘zallik xizmatlari',
    theme: 'Vizual mavzu', themes: ['Jurnal uslubi', 'Minimalistik', 'Yorqin', 'Iliq'],
    vibe: 'Brend xarakteri', vibes: ['Nafis', 'Quvnoq', 'Dadil', 'Do‘stona'],
    preview: 'Jonli sayt maketi', sample: 'Bu tayyor sayt emas, uslub namunasi.',
    screen: 'Ekran o‘lchami', desktop: 'Kompyuter', phone: 'Telefon',
    fallbackBrand: 'Brendingiz', fallbackOffer: 'O‘z uslubingizni yarating.', nav: ['Bosh sahifa', 'Biz haqimizda'],
    contact: ['Narx so‘rash', 'Xarid qilish', 'Band qilish', 'Ishlarimizni ko‘rish'],
    mainSection: ['Qanday yordam beramiz', 'Sara mahsulotlar', 'Ommabop xizmatlar', 'Sara loyihalar'],
    sections: ['Ko‘rish', 'Batafsil', 'Bog‘lanish'],
    subtitles: ['Har bir tafsilotga e’tibor.', 'Biroz kutilmagan, boshqacha uslub.', 'Birinchi qarashdayoq ajralib turing.', 'Xush kelibsiz. Sizga mosini topamiz.'],
  },
};

export const getStudioCopy = lang => studioCopy[lang] || studioCopy.en;

export function digitalDirection(lang, draft) {
  const c = getStudioCopy(lang);
  const pair = (label, value) => typeof value === 'string' && value.trim() ? `${label}: ${value.trim()}` : '';
  return [
    pair(c.goal, c.goals[draft.goal]), pair(c.brand.replace(/ \([^)]*\)$/, ''), draft.brand), pair(c.offer, draft.offer),
    pair(c.theme, c.themes[draft.theme]), pair(c.vibe, c.vibes[draft.vibe]),
  ].filter(Boolean);
}
