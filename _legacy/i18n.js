(() => {
  const LANGS = {
    en: "EN",
    ru: "RU",
    uz: "UZ",
  };

  const dict = {
    ru: {
      "Studio": "Студия",
      "Services": "Услуги",
      "Work": "Работы",
      "Products": "Продукты",
      "Production": "Производство",
      "Contact": "Контакты",
      "Start a project": "Начать проект",
      "View our work": "Смотреть работы",
      "Branding & packaging studio": "Студия брендинга и упаковки",
      "We design brands — and produce the objects that carry them.": "Мы создаем бренды и производим предметы, которые их представляют.",
      "SKLV builds complete visual identities for cafés, restaurants, hotels, bakeries and retail — then turns them into real, beautifully made products through our own production line in China.": "SKLV создает целостную визуальную айдентику для кафе, ресторанов, отелей, пекарен и ритейла, а затем превращает ее в реальные качественные изделия через собственную производственную линию в Китае.",
      "Hotels & Resorts — identity to object": "Отели и курорты — от айдентики к предмету",
      "We craft brands for": "Мы создаем бренды для",
      "Cafés": "Кафе",
      "Restaurants": "Рестораны",
      "Hotels": "Отели",
      "Bakeries": "Пекарни",
      "Retail": "Ритейл",
      "Corporate": "Корпоративный сектор",
      "What we do": "Что мы делаем",
      "A studio for the whole brand — on screen, on paper, and in the hand.": "Студия для всего бренда: на экране, на бумаге и в руках клиента.",
      "From the first identity sketch to the finished, branded object delivered to your door.": "От первого эскиза айдентики до готового брендированного изделия у вашей двери.",
      "Brand identity & visual systems": "Айдентика и визуальные системы",
      "Logo & brand guidelines": "Логотип и брендбук",
      "Packaging design": "Дизайн упаковки",
      "Printed cups, bags, boxes & labels": "Печатные стаканы, пакеты, коробки и этикетки",
      "Hotel & HoReCa materials": "Материалы для отелей и HoReCa",
      "Production & sourcing from China": "Производство и поставки из Китая",
      "Website & digital presence": "Сайт и цифровое присутствие",
      "The catalogue": "Каталог",
      "Scroll through what we make.": "Посмотрите, что мы производим.",
      "Selected work": "Избранные работы",
      "A complete identity, produced down to the smallest detail.": "Полная айдентика, произведенная до последней детали.",
      "From design to delivery": "От дизайна до доставки",
      "We don't just hand over files. We make it real.": "Мы не просто передаем файлы. Мы воплощаем их в реальные изделия.",
      "Design": "Дизайн",
      "Sample": "Образец",
      "Produce": "Производство",
      "Quality control": "Контроль качества",
      "Deliver": "Доставка",
      "Let's make something worth keeping": "Создадим то, что хочется сохранить",
      "Tell us about your brand. We'll design it and produce it.": "Расскажите о бренде. Мы разработаем и произведем его носители.",
      "Send your details and we will reply with next steps, pricing, and production options.": "Оставьте данные, и мы ответим с шагами, стоимостью и вариантами производства.",
      "Full name": "Имя и фамилия",
      "Phone number": "Номер телефона",
      "Email": "Email",
      "Company / brand": "Компания / бренд",
      "What do you need?": "Что вам нужно?",
      "Quantity / details": "Количество / детали",
      "Send request": "Отправить заявку",
      "Send product request": "Отправить запрос на продукт",
      "Brand identity, packaging design and production. We design it — and we make it.": "Айдентика, дизайн упаковки и производство. Мы проектируем и производим.",
      "Products": "Продукты",
      "Branded objects, made to your identity.": "Брендированные предметы, созданные под вашу айдентику.",
      "Everything we design can be produced. Choose a category to see formats, finishes and materials — or commission something custom.": "Все, что мы проектируем, можно произвести. Выберите категорию, чтобы посмотреть форматы, отделки и материалы, или закажите индивидуальное решение.",
      "Cups & Drinkware": "Стаканы и посуда для напитков",
      "Bags & Carriers": "Пакеты и сумки",
      "Amenities & Bath": "Гостевые наборы и ванная",
      "Guest Essentials": "Гостевые аксессуары",
      "Food Packaging": "Упаковка для еды",
      "Coffee & Bakery": "Кофе и пекарня",
      "View collection →": "Смотреть коллекцию →",
      "Don't see it?": "Не нашли нужное?",
      "If it can be branded and made, we can produce it.": "Если это можно брендировать и произвести, мы это сделаем.",
      "Commission custom": "Заказать индивидуально",
      "Request this product": "Запросить продукт",
      "We design it. We produce it. We deliver it.": "Мы проектируем, производим и доставляем.",
      "Ask for this product and we will reply with sizing, materials, pricing, and production timing.": "Запросите этот продукт, и мы ответим по размерам, материалам, цене и срокам производства.",
      "Formats & sizes": "Форматы и размеры",
      "Finishes & materials": "Отделки и материалы",
      "← All products": "← Все продукты",
      "Made to your identity.": "Создано под вашу айдентику.",
      "Custom-produced, beautifully finished objects that carry your brand.": "Индивидуально произведенные изделия с красивой отделкой, которые несут ваш бренд.",
      "Branded to the rim — hot, cold and to-go.": "Бренд до края: горячие, холодные и to-go напитки.",
      "The first thing a guest carries home.": "Первое, что гость уносит с собой.",
      "The quiet luxury of a well-run room.": "Тихая роскошь продуманного номера.",
      "Every detail of the stay, on-brand.": "Каждая деталь проживания — в стиле бренда.",
      "Takeaway that travels — and represents.": "Takeaway, который доезжает красиво и представляет бренд.",
      "From the roast to the counter.": "От обжарки до витрины.",
      "Cups & Drinkware": "Стаканы и посуда для напитков",
      "Branded products": "Брендированные продукты",
      "Hot cups, carriers & sticks": "Горячие стаканы, держатели и палочки",
      "Cold & PET cups with lids": "Холодные и PET стаканы с крышками",
      "Full cup size range": "Полная линейка размеров стаканов",
      "Kraft shoppers — two sizes": "Крафт-пакеты — два размера",
      "Boxed amenity kits": "Наборы amenities в коробках",
      "Embroidered slippers": "Вышитые тапочки",
      "Embossed tissue box": "Тисненый бокс для салфеток",
      "Keycard sleeve": "Конверт для ключ-карты",
      "Leather key fob": "Кожаный брелок",
      "Door hangers": "Дверные таблички",
      "Burger & meal boxes": "Коробки для бургеров и блюд",
      "Soup & deli tubs": "Контейнеры для супов и deli",
      "Salad bowls & lids": "Салатники и крышки",
      "Food carton": "Картонная коробка для еды",
      "Coffee bean bags with valve": "Пакеты для кофе с клапаном",
      "Bakery & pastry boxes": "Коробки для выпечки и десертов",
      "Matte black": "Матовый черный",
      "Kraft": "Крафт",
      "White": "Белый",
      "Burgundy": "Бургунди",
      "Gold foil": "Золотая фольга",
      "Natural canvas": "Натуральный канвас",
      "Black cotton": "Черный хлопок",
      "Kraft paper": "Крафт-бумага",
      "Amber glass": "Янтарное стекло",
      "Gold label": "Золотая этикетка",
      "Sand": "Песочный",
    },
    uz: {
      "Studio": "Studiya",
      "Services": "Xizmatlar",
      "Work": "Ishlar",
      "Products": "Mahsulotlar",
      "Production": "Ishlab chiqarish",
      "Contact": "Aloqa",
      "Start a project": "Loyihani boshlash",
      "View our work": "Ishlarni ko'rish",
      "Branding & packaging studio": "Brending va qadoqlash studiyasi",
      "We design brands — and produce the objects that carry them.": "Biz brendlarni yaratamiz va ularni namoyon qiladigan mahsulotlarni ishlab chiqaramiz.",
      "SKLV builds complete visual identities for cafés, restaurants, hotels, bakeries and retail — then turns them into real, beautifully made products through our own production line in China.": "SKLV kafe, restoran, mehmonxona, nonvoyxona va retail uchun to'liq vizual identifikatsiya yaratadi, so'ng uni Xitoydagi ishlab chiqarish liniyamiz orqali chiroyli tayyor mahsulotlarga aylantiradi.",
      "Hotels & Resorts — identity to object": "Mehmonxona va resortlar — identifikatsiyadan mahsulotgacha",
      "We craft brands for": "Biz quyidagilar uchun brend yaratamiz",
      "Cafés": "Kafelar",
      "Restaurants": "Restoranlar",
      "Hotels": "Mehmonxonalar",
      "Bakeries": "Nonvoyxonalar",
      "Retail": "Retail",
      "Corporate": "Korporativ",
      "What we do": "Nima qilamiz",
      "A studio for the whole brand — on screen, on paper, and in the hand.": "Butun brend uchun studiya: ekranda, qog'ozda va mijoz qo'lida.",
      "From the first identity sketch to the finished, branded object delivered to your door.": "Birinchi eskizdan eshigingizgacha yetkazilgan tayyor brendlangan mahsulotgacha.",
      "Brand identity & visual systems": "Brend identifikatsiyasi va vizual tizimlar",
      "Logo & brand guidelines": "Logotip va brend qo'llanma",
      "Packaging design": "Qadoqlash dizayni",
      "Printed cups, bags, boxes & labels": "Bosma stakanlar, paketlar, qutilar va yorliqlar",
      "Hotel & HoReCa materials": "Mehmonxona va HoReCa materiallari",
      "Production & sourcing from China": "Xitoydan ishlab chiqarish va ta'minot",
      "Website & digital presence": "Veb-sayt va raqamli ko'rinish",
      "The catalogue": "Katalog",
      "Scroll through what we make.": "Nimalar ishlab chiqarishimizni ko'ring.",
      "Selected work": "Tanlangan ishlar",
      "A complete identity, produced down to the smallest detail.": "Eng kichik detallargacha ishlab chiqarilgan to'liq identifikatsiya.",
      "From design to delivery": "Dizayndan yetkazib berishgacha",
      "We don't just hand over files. We make it real.": "Biz faqat fayl topshirmaymiz. Uni real mahsulotga aylantiramiz.",
      "Design": "Dizayn",
      "Sample": "Namuna",
      "Produce": "Ishlab chiqarish",
      "Quality control": "Sifat nazorati",
      "Deliver": "Yetkazib berish",
      "Let's make something worth keeping": "Saqlab qo'yishga arziydigan narsa yarataylik",
      "Tell us about your brand. We'll design it and produce it.": "Brendingiz haqida ayting. Biz uni dizayn qilamiz va ishlab chiqaramiz.",
      "Send your details and we will reply with next steps, pricing, and production options.": "Ma'lumotlaringizni yuboring, biz keyingi qadamlar, narx va ishlab chiqarish variantlari bilan javob beramiz.",
      "Full name": "Ism-familiya",
      "Phone number": "Telefon raqami",
      "Email": "Email",
      "Company / brand": "Kompaniya / brend",
      "What do you need?": "Sizga nima kerak?",
      "Quantity / details": "Miqdor / tafsilotlar",
      "Send request": "So'rov yuborish",
      "Send product request": "Mahsulot so'rovini yuborish",
      "Brand identity, packaging design and production. We design it — and we make it.": "Brend identifikatsiyasi, qadoqlash dizayni va ishlab chiqarish. Biz dizayn qilamiz va tayyorlaymiz.",
      "Branded objects, made to your identity.": "Brendingizga mos tayyorlangan mahsulotlar.",
      "Everything we design can be produced. Choose a category to see formats, finishes and materials — or commission something custom.": "Biz dizayn qilgan hamma narsa ishlab chiqarilishi mumkin. Format, bezak va materiallarni ko'rish uchun kategoriya tanlang yoki maxsus buyurtma bering.",
      "Cups & Drinkware": "Stakanlar va ichimlik idishlari",
      "Bags & Carriers": "Paketlar va sumkalar",
      "Amenities & Bath": "Amenities va vanna to'plamlari",
      "Guest Essentials": "Mehmon aksessuarlari",
      "Food Packaging": "Oziq-ovqat qadoqlari",
      "Coffee & Bakery": "Kofe va nonvoyxona",
      "View collection →": "Kolleksiyani ko'rish →",
      "Don't see it?": "Keraklisini topmadingizmi?",
      "If it can be branded and made, we can produce it.": "Agar uni brendlash va ishlab chiqarish mumkin bo'lsa, biz tayyorlaymiz.",
      "Commission custom": "Maxsus buyurtma",
      "Request this product": "Mahsulotni so'rash",
      "We design it. We produce it. We deliver it.": "Biz dizayn qilamiz, ishlab chiqaramiz va yetkazamiz.",
      "Ask for this product and we will reply with sizing, materials, pricing, and production timing.": "Ushbu mahsulot bo'yicha so'rov yuboring, biz o'lcham, material, narx va muddatlar bilan javob beramiz.",
      "Formats & sizes": "Formatlar va o'lchamlar",
      "Finishes & materials": "Bezaklar va materiallar",
      "← All products": "← Barcha mahsulotlar",
      "Made to your identity.": "Brendingizga mos tayyorlangan.",
      "Custom-produced, beautifully finished objects that carry your brand.": "Brendingizni ifodalovchi, chiroyli bezakli maxsus ishlab chiqarilgan mahsulotlar.",
      "Branded to the rim — hot, cold and to-go.": "Issiq, sovuq va olib ketish uchun brendlangan stakanlar.",
      "The first thing a guest carries home.": "Mehmon uyiga olib ketadigan birinchi narsa.",
      "The quiet luxury of a well-run room.": "Yaxshi tashkil etilgan xonaning sokin hashamati.",
      "Every detail of the stay, on-brand.": "Mehmon tajribasining har bir detali brendga mos.",
      "Takeaway that travels — and represents.": "Yo'lda ham brendni chiroyli ko'rsatadigan takeaway.",
      "From the roast to the counter.": "Qovurishdan vitrinalgacha.",
      "Branded products": "Brendlangan mahsulotlar",
      "Hot cups, carriers & sticks": "Issiq stakanlar, holderlar va tayoqchalar",
      "Cold & PET cups with lids": "Qopqoqli sovuq va PET stakanlar",
      "Full cup size range": "Stakan o'lchamlarining to'liq qatori",
      "Kraft shoppers — two sizes": "Kraft shopper paketlar — ikki o'lcham",
      "Boxed amenity kits": "Qutilangan amenity to'plamlari",
      "Embroidered slippers": "Kashtali tapochkalar",
      "Embossed tissue box": "Tisneniy salfetka qutisi",
      "Keycard sleeve": "Kalit-karta konverti",
      "Leather key fob": "Charm kalit brelogi",
      "Door hangers": "Eshik osmalari",
      "Burger & meal boxes": "Burger va taom qutilari",
      "Soup & deli tubs": "Sho'rva va deli konteynerlari",
      "Salad bowls & lids": "Salat idishlari va qopqoqlar",
      "Food carton": "Oziq-ovqat karton qutisi",
      "Coffee bean bags with valve": "Klapandagi kofe paketlari",
      "Bakery & pastry boxes": "Nonvoyxona va desert qutilari",
      "Matte black": "Mat qora",
      "Kraft": "Kraft",
      "White": "Oq",
      "Burgundy": "Burgundi",
      "Gold foil": "Oltin folga",
      "Natural canvas": "Tabiiy kanvas",
      "Black cotton": "Qora paxta",
      "Kraft paper": "Kraft qog'oz",
      "Amber glass": "Amber shisha",
      "Gold label": "Oltin yorliq",
      "Sand": "Qumrang",
    },
  };

  const originalText = new WeakMap();
  const requestedLang = new URLSearchParams(window.location.search).get("lang");
  let currentLang = LANGS[requestedLang] ? requestedLang : localStorage.getItem("sklv-lang") || "en";
  let applying = false;

  function normalize(text) {
    return text.replace(/\s+/g, " ").trim();
  }

  function translated(original) {
    if (currentLang === "en") return original;
    return dict[currentLang][normalize(original)] || original;
  }

  function translateTextNode(node) {
    const raw = node.nodeValue;
    if (!raw || !normalize(raw)) return;
    if (!originalText.has(node)) originalText.set(node, raw);
    const original = originalText.get(node);
    const leading = original.match(/^\s*/)[0];
    const trailing = original.match(/\s*$/)[0];
    const next = leading + translated(original) + trailing;
    if (node.nodeValue !== next) node.nodeValue = next;
  }

  function walk(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "OPTION"].includes(parent.tagName)) return NodeFilter.FILTER_REJECT;
        if (parent.closest(".sklv-lang-switch")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(translateTextNode);
  }

  function injectSwitcher() {
    document.querySelectorAll("header").forEach((header) => {
      if (header.querySelector(".sklv-lang-switch")) return;
      const switcher = document.createElement("div");
      switcher.className = "sklv-lang-switch";
      switcher.style.cssText = "display:inline-flex;align-items:center;gap:4px;padding:4px;border:1px solid rgba(20,17,13,.12);border-radius:999px;background:rgba(250,246,238,.72);";
      Object.entries(LANGS).forEach(([lang, label]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.dataset.lang = lang;
        button.style.cssText = "border:0;border-radius:999px;background:transparent;color:#14110D;padding:6px 8px;font:600 11px/1 Hanken Grotesk,system-ui,sans-serif;cursor:pointer;";
        button.addEventListener("click", () => setLang(lang));
        switcher.appendChild(button);
      });
      const nav = header.querySelector("nav");
      const cta = nav && Array.from(nav.querySelectorAll("a")).find((a) => normalize(a.textContent) === "Start a project" || normalize(a.textContent) === "Начать проект" || normalize(a.textContent) === "Loyihani boshlash");
      if (nav && cta) nav.insertBefore(switcher, cta);
      else header.insertBefore(switcher, header.lastElementChild);
    });
  }

  function updateSwitcher() {
    document.querySelectorAll(".sklv-lang-switch button").forEach((button) => {
      const active = button.dataset.lang === currentLang;
      button.style.background = active ? "#14110D" : "transparent";
      button.style.color = active ? "#EFE7D7" : "#14110D";
    });
  }

  function apply() {
    if (applying) return;
    applying = true;
    document.documentElement.lang = currentLang;
    injectSwitcher();
    walk(document.body);
    updateSwitcher();
    applying = false;
  }

  function setLang(lang) {
    currentLang = lang;
    localStorage.setItem("sklv-lang", lang);
    apply();
  }

  const observer = new MutationObserver(() => {
    if (!applying) requestAnimationFrame(apply);
  });

  function boot() {
    apply();
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
