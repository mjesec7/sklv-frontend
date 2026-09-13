export const PACKAGE_GROUPS = [
  { id: 'cups', names: { en: 'Cups & drinks', ru: 'Стаканы и напитки', uz: 'Stakanlar va ichimliklar' } },
  { id: 'bowls', names: { en: 'Bowls & food', ru: 'Боулы и еда', uz: 'Bowl va ovqat' } },
  { id: 'boxes', names: { en: 'Boxes', ru: 'Коробки', uz: 'Qutilar' } },
  { id: 'bags', names: { en: 'Bags & pouches', ru: 'Пакеты и паучи', uz: 'Paket va pouchlar' } },
  { id: 'holders', names: { en: 'Holders & extras', ru: 'Холдеры и дополнения', uz: 'Holder va qo‘shimchalar' } }
];

export const FINISHES = [
  { id: 'matte', names: { en: 'Matte', ru: 'Матовый', uz: 'Mat' }, roughness: 0.78 },
  { id: 'satin', names: { en: 'Satin', ru: 'Сатиновый', uz: 'Satin' }, roughness: 0.48 },
  { id: 'gloss', names: { en: 'Gloss', ru: 'Глянцевый', uz: 'Yaltiroq' }, roughness: 0.22 },
  { id: 'soft-touch', names: { en: 'Soft-touch', ru: 'Soft-touch', uz: 'Soft-touch' }, roughness: 0.9 }
];

const MAT = {
  petClear: { id: 'pet-clear', names: { en: 'Clear PET', ru: 'Прозрачный PET', uz: 'Shaffof PET' }, type: 'plastic-clear', color: '#ffffff' },
  petFrost: { id: 'pet-frost', names: { en: 'Frosted PET', ru: 'Матовый PET', uz: 'Mat PET' }, type: 'plastic-frosted', color: '#e7ecec' },
  rpet: { id: 'rpet', names: { en: 'rPET', ru: 'rPET', uz: 'rPET' }, type: 'plastic-clear', color: '#fafdfb' },
  ppClear: { id: 'pp-clear', names: { en: 'Clear PP', ru: 'Прозрачный PP', uz: 'Shaffof PP' }, type: 'plastic-clear', color: '#edf3f3' },
  ppFrost: { id: 'pp-frost', names: { en: 'Frosted PP', ru: 'Матовый PP', uz: 'Mat PP' }, type: 'plastic-frosted', color: '#e8eded' },
  whitePaper: { id: 'white-paper', names: { en: 'White paperboard', ru: 'Белый картон', uz: 'Oq karton' }, type: 'paper', color: '#f4efe7' },
  kraft: { id: 'kraft', names: { en: 'Natural kraft', ru: 'Натуральный крафт', uz: 'Natural kraft' }, type: 'kraft', color: '#b98d5e' },
  blackBoard: { id: 'black-board', names: { en: 'Black board', ru: 'Чёрный картон', uz: 'Qora karton' }, type: 'paper', color: '#20201e' },
  bamboo: { id: 'bamboo', names: { en: 'Bamboo fibre', ru: 'Бамбуковое волокно', uz: 'Bambuk tolasi' }, type: 'paper', color: '#e8dfc9' },
  sbs: { id: 'sbs', names: { en: 'SBS coated board', ru: 'Мелованный SBS', uz: 'SBS qoplangan karton' }, type: 'paper-coated', color: '#f8f6f1' },
  corrugated: { id: 'corrugated', names: { en: 'E-flute corrugated', ru: 'Микрогофрокартон E', uz: 'E-flute gofrokarton' }, type: 'corrugated', color: '#d8b888' },
  greyPulp: { id: 'grey-pulp', names: { en: 'Moulded pulp', ru: 'Литая целлюлоза', uz: 'Qoliplangan sellyuloza' }, type: 'pulp', color: '#a8a38f' },
  coatedPaper: { id: 'coated-paper', names: { en: 'Coated art paper', ru: 'Мелованная бумага', uz: 'Qoplangan qog‘oz' }, type: 'paper-coated', color: '#f7f2ea' },
  laminatedFilm: { id: 'film', names: { en: 'Laminated film', ru: 'Ламинированная плёнка', uz: 'Laminatsiyalangan plyonka' }, type: 'film', color: '#f5f2ee' }
};

const proc = {
  uv: { id: 'uv', names: { en: 'Direct UV print', ru: 'Прямая UV-печать', uz: 'To‘g‘ridan-to‘g‘ri UV bosma' } },
  screen: { id: 'screen', names: { en: 'Screen print', ru: 'Шелкография', uz: 'Shelkografiya' } },
  flexo: { id: 'flexo', names: { en: 'Flexographic print', ru: 'Флексопечать', uz: 'Flekso bosma' } },
  offset: { id: 'offset', names: { en: 'Offset CMYK', ru: 'Офсет CMYK', uz: 'Ofset CMYK' } },
  digital: { id: 'digital', names: { en: 'Digital CMYK', ru: 'Цифровая CMYK', uz: 'Raqamli CMYK' } },
  rotogravure: { id: 'rotogravure', names: { en: 'Rotogravure', ru: 'Ротогравюра', uz: 'Rotogravyura' } }
};

const lid = (id, label, rim, type, material = 'clear', colors = ['clear']) => ({
  id, label, rim, type, material, colors
});

export const PACKAGES = [
  {
    id: 'pet-straight-cup', group: 'cups', model: 'cup', profile: 'straight', flat: 'frustum-print',
    names: { en: 'PET straight cold cup', ru: 'PET стакан прямой', uz: 'PET to‘g‘ri stakan' },
    materials: [MAT.petClear, MAT.petFrost, MAT.rpet], defaultMaterial: 'pet-clear',
    sizes: [
      { id: '12oz-90', label: '360 ml / 12 oz · Ø90', volume: 360, top: 90, bottom: 58, height: 108 },
      { id: '16oz-98', label: '500 ml / 16 oz · Ø98', volume: 500, top: 98, bottom: 62, height: 125 },
      { id: '20oz-98', label: '600 ml / 20 oz · Ø98', volume: 600, top: 98, bottom: 64, height: 150 },
      { id: '24oz-98', label: '700 ml / 24 oz · Ø98', volume: 700, top: 98, bottom: 65, height: 166 }
    ],
    lids: [
      lid('90-flat', '90 mm flat PET', 90, 'flat'),
      lid('90-dome', '90 mm dome PET', 90, 'dome'),
      lid('98-flat', '98 mm flat PET', 98, 'flat'),
      lid('98-dome', '98 mm dome PET', 98, 'dome'),
      lid('98-sipper', '98 mm sipper PET', 98, 'sipper')
    ],
    print: { topSafe: 0.12, bottomSafe: 0.12, sideSafe: 0.06, processes: [proc.uv, proc.screen] }
  },
  {
    id: 'pet-u-cup', group: 'cups', model: 'cup', profile: 'u', flat: 'frustum-print',
    names: { en: 'PET U-shape cup', ru: 'PET U-образный стакан', uz: 'PET U-shaklli stakan' },
    materials: [MAT.petClear, MAT.rpet], defaultMaterial: 'pet-clear',
    rimDiameters: [90, 98],
    sizes: [
      { id: '12oz-98', label: '360 ml / 12 oz · Ø98', volume: 360, top: 98, bottom: 50, height: 79 },
      { id: '16oz-98', label: '500 ml / 16 oz · Ø98', volume: 500, top: 98, bottom: 65, height: 110 },
      { id: '20oz-98', label: '600 ml / 20 oz · Ø98', volume: 600, top: 98, bottom: 66, height: 132 }
    ],
    lids: [
      lid('90-flat', '90 mm flat PET', 90, 'flat'),
      lid('90-dome', '90 mm dome PET', 90, 'dome'),
      lid('98-flat', '98 mm flat PET', 98, 'flat'),
      lid('98-dome', '98 mm dome PET', 98, 'dome'),
      lid('98-sipper', '98 mm sipper PET', 98, 'sipper')
    ],
    print: { topSafe: 0.15, bottomSafe: 0.15, sideSafe: 0.07, processes: [proc.uv, proc.screen] }
  },
  {
    id: 'pp-cold-cup', group: 'cups', model: 'cup', profile: 'straight', flat: 'frustum-print',
    names: { en: 'PP cold cup', ru: 'PP стакан', uz: 'PP stakan' },
    materials: [MAT.ppClear, MAT.ppFrost], defaultMaterial: 'pp-clear',
    sizes: [
      { id: '400-90', label: '400 ml · Ø90', volume: 400, top: 90, bottom: 58, height: 118 },
      { id: '500-95', label: '500 ml · Ø95', volume: 500, top: 95, bottom: 61, height: 132 },
      { id: '700-98', label: '700 ml · Ø98', volume: 700, top: 98, bottom: 65, height: 164 },
      { id: '1000-107', label: '1000 ml · Ø107', volume: 1000, top: 107, bottom: 72, height: 188 }
    ],
    lids: [
      lid('90-flat', '90 mm flat PP', 90, 'flat', 'pp', ['clear', 'white', 'black']),
      lid('95-flat', '95 mm flat PP', 95, 'flat', 'pp', ['clear', 'white', 'black']),
      lid('95-flip', '95 mm flip lid', 95, 'flip', 'pp', ['clear', 'white', 'black']),
      lid('98-flat', '98 mm flat PP', 98, 'flat', 'pp', ['clear', 'white', 'black']),
      lid('98-flip', '98 mm flip lid', 98, 'flip', 'pp', ['clear', 'white', 'black']),
      lid('107-flat', '107 mm flat PP', 107, 'flat', 'pp', ['clear', 'white', 'black'])
    ],
    print: { topSafe: 0.13, bottomSafe: 0.13, sideSafe: 0.06, processes: [proc.uv, proc.screen] }
  },
  {
    id: 'paper-single-wall', group: 'cups', model: 'cup', profile: 'paper', flat: 'cup-blank',
    names: { en: 'Single-wall paper cup', ru: 'Однослойный бумажный стакан', uz: 'Bir qatlamli qog‘oz stakan' },
    materials: [MAT.whitePaper, MAT.kraft, MAT.bamboo], defaultMaterial: 'white-paper',
    sizes: [
      { id: '4oz-62', label: '120 ml / 4 oz · Ø62', volume: 120, top: 62, bottom: 45, height: 62 },
      { id: '6oz-72', label: '180 ml / 6 oz · Ø72', volume: 180, top: 72, bottom: 50, height: 78 },
      { id: '8oz-80', label: '250 ml / 8 oz · Ø80', volume: 250, top: 80, bottom: 56, height: 92 },
      { id: '12oz-90', label: '350 ml / 12 oz · Ø90', volume: 350, top: 90, bottom: 60, height: 110 },
      { id: '14oz-90', label: '400 ml / 14 oz · Ø90', volume: 400, top: 90, bottom: 59, height: 125 },
      { id: '16oz-90', label: '500 ml / 16 oz · Ø90', volume: 500, top: 90, bottom: 60, height: 136 },
      { id: '20oz-90', label: '590 ml / 20 oz · Ø90', volume: 590, top: 90, bottom: 62, height: 160 }
    ],
    lids: [
      lid('62-paper', '62 mm paper lid', 62, 'sip', 'paper', ['white', 'kraft']),
      lid('72-ps', '72 mm PS sip lid', 72, 'sip', 'ps', ['white', 'black']),
      lid('80-paper', '80 mm paper lid', 80, 'sip', 'paper', ['white', 'kraft']),
      lid('80-ps', '80 mm PS sip lid', 80, 'sip', 'ps', ['white', 'black']),
      lid('90-ps', '90 mm PS sip lid', 90, 'sip', 'ps', ['white', 'black']),
      lid('90-pp', '90 mm PP sip lid', 90, 'sip', 'pp', ['white', 'black']),
      lid('90-paper', '90 mm paper lid', 90, 'sip', 'paper', ['white', 'kraft'])
    ],
    print: { topSafe: 0.07, bottomSafe: 0.08, sideSafe: 0.035, processes: [proc.offset, proc.flexo, proc.digital] }
  },
  {
    id: 'paper-double-wall', group: 'cups', model: 'cup', profile: 'double', flat: 'cup-blank',
    names: { en: 'Double-wall paper cup', ru: 'Двухслойный бумажный стакан', uz: 'Ikki qatlamli qog‘oz stakan' },
    materials: [MAT.whitePaper, MAT.kraft, MAT.blackBoard], defaultMaterial: 'white-paper',
    sizes: [
      { id: '8oz-80', label: '250 ml / 8 oz · Ø80', volume: 250, top: 80, bottom: 56, height: 94 },
      { id: '12oz-90', label: '350 ml / 12 oz · Ø90', volume: 350, top: 90, bottom: 60, height: 112 },
      { id: '16oz-90', label: '450 ml / 16 oz · Ø90', volume: 450, top: 90, bottom: 61, height: 138 }
    ],
    lids: [
      lid('80-ps', '80 mm PS sip lid', 80, 'sip', 'ps', ['white', 'black']),
      lid('80-paper', '80 mm paper lid', 80, 'sip', 'paper', ['white', 'kraft']),
      lid('90-ps', '90 mm PS sip lid', 90, 'sip', 'ps', ['white', 'black']),
      lid('90-pp', '90 mm PP sip lid', 90, 'sip', 'pp', ['white', 'black']),
      lid('90-paper', '90 mm paper lid', 90, 'sip', 'paper', ['white', 'kraft'])
    ],
    print: { topSafe: 0.06, bottomSafe: 0.07, sideSafe: 0.035, processes: [proc.offset, proc.flexo, proc.digital] }
  },
  {
    id: 'paper-ripple-wall', group: 'cups', model: 'cup', profile: 'ripple', flat: 'cup-blank',
    names: { en: 'Ripple-wall paper cup', ru: 'Гофрированный стакан', uz: 'Ripple qog‘oz stakan' },
    materials: [MAT.whitePaper, MAT.kraft, MAT.blackBoard], defaultMaterial: 'kraft',
    sizes: [
      { id: '8oz-80', label: '250 ml / 8 oz · Ø80', volume: 250, top: 80, bottom: 56, height: 94 },
      { id: '12oz-90', label: '350 ml / 12 oz · Ø90', volume: 350, top: 90, bottom: 60, height: 112 },
      { id: '16oz-90', label: '450 ml / 16 oz · Ø90', volume: 450, top: 90, bottom: 61, height: 138 }
    ],
    lids: [
      lid('80-ps', '80 mm PS sip lid', 80, 'sip', 'ps', ['white', 'black']),
      lid('90-ps', '90 mm PS sip lid', 90, 'sip', 'ps', ['white', 'black']),
      lid('90-pp', '90 mm PP sip lid', 90, 'sip', 'pp', ['white', 'black'])
    ],
    print: { topSafe: 0.08, bottomSafe: 0.1, sideSafe: 0.04, processes: [proc.offset, proc.flexo] }
  },
  {
    id: 'pet-bottle', group: 'cups', model: 'bottle', profile: 'bottle', flat: 'label',
    names: { en: 'PET bottle', ru: 'PET бутылка', uz: 'PET butilka' },
    materials: [MAT.petClear, MAT.rpet], defaultMaterial: 'pet-clear', requiresLid: true,
    sizes: [
      { id: '350', label: '350 ml · Ø38 cap', volume: 350, body: 62, height: 172, neck: 38 },
      { id: '500', label: '500 ml · Ø38 cap', volume: 500, body: 68, height: 205, neck: 38 },
      { id: '700', label: '700 ml · Ø38 cap', volume: 700, body: 75, height: 238, neck: 38 }
    ],
    lids: [
      lid('38-white', '38 mm screw cap', 38, 'cap', 'pp', ['white', 'black', 'burgundy'])
    ],
    print: { topSafe: 0.28, bottomSafe: 0.18, sideSafe: 0.04, processes: [proc.uv, proc.screen] }
  },
  {
    id: 'ice-cream-cup', group: 'bowls', model: 'cup', profile: 'short', flat: 'cup-blank',
    names: { en: 'Ice cream cup', ru: 'Стаканчик для мороженого', uz: 'Muzqaymoq stakani' },
    materials: [MAT.whitePaper, MAT.kraft, MAT.bamboo], defaultMaterial: 'white-paper',
    sizes: [
      { id: '4oz', label: '120 ml / 4 oz', volume: 120, top: 75, bottom: 60, height: 52 },
      { id: '6oz', label: '180 ml / 6 oz', volume: 180, top: 85, bottom: 68, height: 60 },
      { id: '8oz', label: '240 ml / 8 oz', volume: 240, top: 95, bottom: 75, height: 67 },
      { id: '12oz', label: '360 ml / 12 oz', volume: 360, top: 105, bottom: 80, height: 80 }
    ],
    lids: [],
    print: { topSafe: 0.08, bottomSafe: 0.08, sideSafe: 0.035, processes: [proc.offset, proc.flexo, proc.digital] }
  },
  {
    id: 'paper-soup-bowl', group: 'bowls', model: 'bowl', profile: 'soup', flat: 'cup-blank',
    names: { en: 'Paper soup bowl', ru: 'Бумажный суповой боул', uz: 'Qog‘oz sho‘rva bowli' },
    materials: [MAT.whitePaper, MAT.kraft, MAT.bamboo], defaultMaterial: 'white-paper',
    sizes: [
      { id: '8oz-90', label: '250 ml / 8 oz · Ø90', volume: 250, top: 90, bottom: 74, height: 62 },
      { id: '12oz-115', label: '350 ml / 12 oz · Ø115', volume: 350, top: 115, bottom: 94, height: 66 },
      { id: '16oz-115', label: '500 ml / 16 oz · Ø115', volume: 500, top: 115, bottom: 91, height: 82 },
      { id: '26oz-130', label: '750 ml / 26 oz · Ø130', volume: 750, top: 130, bottom: 104, height: 95 },
      { id: '32oz-130', label: '950 ml / 32 oz · Ø130', volume: 950, top: 130, bottom: 100, height: 120 }
    ],
    lids: [
      lid('90-pp', '90 mm PP lid', 90, 'flat', 'pp', ['clear', 'white']),
      lid('115-pp', '115 mm PP lid', 115, 'flat', 'pp', ['clear', 'white']),
      lid('130-pp', '130 mm PP lid', 130, 'flat', 'pp', ['clear', 'white']),
      lid('130-paper', '130 mm paper lid', 130, 'flat', 'paper', ['white', 'kraft'])
    ],
    print: { topSafe: 0.08, bottomSafe: 0.1, sideSafe: 0.035, processes: [proc.offset, proc.flexo, proc.digital] }
  },
  {
    id: 'kraft-salad-bowl', group: 'bowls', model: 'bowl', profile: 'salad', flat: 'cup-blank',
    names: { en: 'Kraft salad bowl', ru: 'Крафтовый салатник', uz: 'Kraft salat bowli' },
    materials: [MAT.kraft, MAT.whitePaper], defaultMaterial: 'kraft',
    sizes: [
      { id: '500-150', label: '500 ml · Ø150', volume: 500, top: 150, bottom: 125, height: 50 },
      { id: '750-150', label: '750 ml · Ø150', volume: 750, top: 150, bottom: 120, height: 65 },
      { id: '1000-185', label: '1000 ml · Ø185', volume: 1000, top: 185, bottom: 155, height: 70 },
      { id: '1300-185', label: '1300 ml · Ø185', volume: 1300, top: 185, bottom: 148, height: 92 }
    ],
    lids: [
      lid('150-pet', '150 mm PET lid', 150, 'flat', 'clear', ['clear']),
      lid('150-pp', '150 mm PP lid', 150, 'flat', 'pp', ['clear', 'white']),
      lid('185-pet', '185 mm PET lid', 185, 'flat', 'clear', ['clear']),
      lid('185-pp', '185 mm PP lid', 185, 'flat', 'pp', ['clear', 'white'])
    ],
    print: { topSafe: 0.09, bottomSafe: 0.12, sideSafe: 0.035, processes: [proc.offset, proc.flexo] }
  },
  {
    id: 'noodle-box', group: 'bowls', model: 'tapered-box', flat: 'tapered-carton',
    names: { en: 'Noodle / wok box', ru: 'Коробка для лапши', uz: 'Noodle / wok qutisi' },
    materials: [MAT.whitePaper, MAT.kraft], defaultMaterial: 'white-paper',
    sizes: [
      { id: '16oz', label: '16 oz · 90 × 75 × 95 mm', w: 90, d: 75, h: 95, topW: 90, topD: 75, bottomW: 62, bottomD: 52 },
      { id: '26oz', label: '26 oz · 105 × 90 × 105 mm', w: 105, d: 90, h: 105, topW: 105, topD: 90, bottomW: 72, bottomD: 62 },
      { id: '32oz', label: '32 oz · 115 × 95 × 115 mm', w: 115, d: 95, h: 115, topW: 115, topD: 95, bottomW: 80, bottomD: 66 }
    ],
    lids: [],
    print: { topSafe: 0.08, bottomSafe: 0.08, sideSafe: 0.05, processes: [proc.offset, proc.flexo] }
  },
  {
    id: 'takeaway-box', group: 'bowls', model: 'tapered-box', flat: 'tray-carton',
    names: { en: 'Takeaway food box', ru: 'Коробка для еды', uz: 'Takeaway ovqat qutisi' },
    materials: [MAT.whitePaper, MAT.kraft], defaultMaterial: 'kraft',
    sizes: [
      { id: 's', label: 'Small · 120 × 100 × 65 mm', w: 120, d: 100, h: 65, topW: 120, topD: 100, bottomW: 102, bottomD: 82 },
      { id: 'm', label: 'Medium · 170 × 120 × 70 mm', w: 170, d: 120, h: 70, topW: 170, topD: 120, bottomW: 145, bottomD: 96 },
      { id: 'l', label: 'Large · 210 × 140 × 80 mm', w: 210, d: 140, h: 80, topW: 210, topD: 140, bottomW: 180, bottomD: 112 }
    ],
    lids: [],
    print: { topSafe: 0.08, bottomSafe: 0.08, sideSafe: 0.05, processes: [proc.offset, proc.flexo, proc.digital] }
  },
  {
    id: 'burger-clamshell', group: 'boxes', model: 'clamshell', flat: 'clamshell',
    names: { en: 'Burger clamshell box', ru: 'Бургер-бокс', uz: 'Burger qutisi' },
    materials: [MAT.whitePaper, MAT.kraft, MAT.corrugated], defaultMaterial: 'kraft',
    sizes: [
      { id: 's', label: '100 × 100 × 70 mm', w: 100, d: 100, h: 70 },
      { id: 'm', label: '120 × 120 × 75 mm', w: 120, d: 120, h: 75 },
      { id: 'l', label: '140 × 140 × 80 mm', w: 140, d: 140, h: 80 }
    ],
    lids: [],
    print: { topSafe: 0.08, bottomSafe: 0.08, sideSafe: 0.05, processes: [proc.offset, proc.flexo, proc.digital] }
  },
  {
    id: 'pastry-box', group: 'boxes', model: 'folding-box', flat: 'carton-net',
    names: { en: 'Pastry / bakery box', ru: 'Кондитерская коробка', uz: 'Pishiriq qutisi' },
    materials: [MAT.sbs, MAT.kraft, MAT.corrugated], defaultMaterial: 'sbs',
    sizes: [
      { id: 's', label: '160 × 160 × 80 mm', w: 160, d: 160, h: 80 },
      { id: 'm', label: '220 × 220 × 100 mm', w: 220, d: 220, h: 100 },
      { id: 'l', label: '300 × 220 × 120 mm', w: 300, d: 220, h: 120 }
    ],
    lids: [],
    print: { topSafe: 0.06, bottomSafe: 0.06, sideSafe: 0.05, processes: [proc.offset, proc.digital] }
  },
  {
    id: 'cake-box', group: 'boxes', model: 'folding-box', flat: 'carton-net',
    names: { en: 'Cake box', ru: 'Коробка для торта', uz: 'Tort qutisi' },
    materials: [MAT.sbs, MAT.corrugated], defaultMaterial: 'sbs',
    sizes: [
      { id: '20', label: '200 × 200 × 120 mm', w: 200, d: 200, h: 120 },
      { id: '24', label: '240 × 240 × 140 mm', w: 240, d: 240, h: 140 },
      { id: '30', label: '300 × 300 × 160 mm', w: 300, d: 300, h: 160 }
    ],
    lids: [],
    print: { topSafe: 0.06, bottomSafe: 0.06, sideSafe: 0.05, processes: [proc.offset, proc.digital] }
  },
  {
    id: 'pizza-box', group: 'boxes', model: 'pizza-box', flat: 'pizza-net',
    names: { en: 'Pizza box', ru: 'Коробка для пиццы', uz: 'Pizza qutisi' },
    materials: [MAT.corrugated, MAT.whitePaper], defaultMaterial: 'corrugated',
    sizes: [
      { id: '25', label: '250 × 250 × 40 mm', w: 250, d: 250, h: 40 },
      { id: '30', label: '300 × 300 × 45 mm', w: 300, d: 300, h: 45 },
      { id: '33', label: '330 × 330 × 45 mm', w: 330, d: 330, h: 45 },
      { id: '40', label: '400 × 400 × 50 mm', w: 400, d: 400, h: 50 }
    ],
    lids: [],
    print: { topSafe: 0.05, bottomSafe: 0.05, sideSafe: 0.04, processes: [proc.flexo, proc.offset] }
  },
  {
    id: 'fries-sleeve', group: 'boxes', model: 'sleeve', flat: 'sleeve-net',
    names: { en: 'Fries sleeve', ru: 'Упаковка для фри', uz: 'Fri qadoq' },
    materials: [MAT.whitePaper, MAT.kraft], defaultMaterial: 'white-paper',
    sizes: [
      { id: 's', label: 'Small · 90 × 35 × 110 mm', w: 90, d: 35, h: 110 },
      { id: 'm', label: 'Medium · 105 × 40 × 135 mm', w: 105, d: 40, h: 135 },
      { id: 'l', label: 'Large · 120 × 45 × 150 mm', w: 120, d: 45, h: 150 }
    ],
    lids: [],
    print: { topSafe: 0.08, bottomSafe: 0.08, sideSafe: 0.06, processes: [proc.offset, proc.flexo, proc.digital] }
  },
  {
    id: 'sandwich-sleeve', group: 'boxes', model: 'sleeve', flat: 'sleeve-net',
    names: { en: 'Sandwich / wrap sleeve', ru: 'Обёртка для сэндвича', uz: 'Sendvich / wrap qadoq' },
    materials: [MAT.whitePaper, MAT.kraft], defaultMaterial: 'kraft',
    sizes: [
      { id: 's', label: '90 × 45 × 130 mm', w: 90, d: 45, h: 130 },
      { id: 'm', label: '110 × 50 × 155 mm', w: 110, d: 50, h: 155 },
      { id: 'l', label: '130 × 55 × 180 mm', w: 130, d: 55, h: 180 }
    ],
    lids: [],
    print: { topSafe: 0.08, bottomSafe: 0.08, sideSafe: 0.06, processes: [proc.offset, proc.flexo] }
  },
  {
    id: 'flat-paper-bag', group: 'bags', model: 'bag', profile: 'flat', flat: 'bag-sheet',
    names: { en: 'Flat paper bag', ru: 'Плоский бумажный пакет', uz: 'Yassi qog‘oz paket' },
    materials: [MAT.kraft, MAT.whitePaper], defaultMaterial: 'kraft',
    sizes: [
      { id: 's', label: '180 × 80 × 250 mm', w: 180, d: 80, h: 250 },
      { id: 'm', label: '220 × 90 × 300 mm', w: 220, d: 90, h: 300 },
      { id: 'l', label: '260 × 100 × 340 mm', w: 260, d: 100, h: 340 }
    ],
    lids: [],
    print: { topSafe: 0.12, bottomSafe: 0.1, sideSafe: 0.08, processes: [proc.flexo, proc.digital] }
  },
  {
    id: 'sos-paper-bag', group: 'bags', model: 'bag', profile: 'sos', flat: 'bag-sheet',
    names: { en: 'SOS block-bottom bag', ru: 'SOS-пакет с прямоугольным дном', uz: 'SOS tubli paket' },
    materials: [MAT.kraft, MAT.whitePaper], defaultMaterial: 'kraft',
    sizes: [
      { id: 's', label: '180 × 110 × 260 mm', w: 180, d: 110, h: 260 },
      { id: 'm', label: '220 × 120 × 300 mm', w: 220, d: 120, h: 300 },
      { id: 'l', label: '260 × 140 × 340 mm', w: 260, d: 140, h: 340 }
    ],
    lids: [],
    print: { topSafe: 0.12, bottomSafe: 0.14, sideSafe: 0.08, processes: [proc.flexo, proc.digital] }
  },
  {
    id: 'twisted-handle-bag', group: 'bags', model: 'bag', profile: 'twisted', flat: 'bag-sheet',
    names: { en: 'Twisted-handle shopping bag', ru: 'Пакет с крученой ручкой', uz: 'Burama tutqichli paket' },
    materials: [MAT.kraft, MAT.whitePaper, MAT.coatedPaper], defaultMaterial: 'white-paper',
    sizes: [
      { id: 's', label: '220 × 110 × 280 mm', w: 220, d: 110, h: 280 },
      { id: 'm', label: '260 × 120 × 320 mm', w: 260, d: 120, h: 320 },
      { id: 'l', label: '320 × 140 × 360 mm', w: 320, d: 140, h: 360 }
    ],
    lids: [],
    print: { topSafe: 0.18, bottomSafe: 0.1, sideSafe: 0.08, processes: [proc.flexo, proc.offset, proc.digital] }
  },
  {
    id: 'rope-handle-bag', group: 'bags', model: 'bag', profile: 'rope', flat: 'bag-sheet',
    names: { en: 'Premium rope-handle bag', ru: 'Премиум-пакет с верёвочной ручкой', uz: 'Premium arqon tutqichli paket' },
    materials: [MAT.coatedPaper, MAT.blackBoard, MAT.kraft], defaultMaterial: 'coated-paper',
    sizes: [
      { id: 's', label: '230 × 100 × 180 mm', w: 230, d: 100, h: 180 },
      { id: 'm', label: '260 × 120 × 300 mm', w: 260, d: 120, h: 300 },
      { id: 'l', label: '350 × 140 × 300 mm', w: 350, d: 140, h: 300 }
    ],
    lids: [],
    print: { topSafe: 0.18, bottomSafe: 0.1, sideSafe: 0.08, processes: [proc.offset, proc.digital] }
  },
  {
    id: 'stand-up-pouch', group: 'bags', model: 'pouch', flat: 'pouch-sheet',
    names: { en: 'Stand-up pouch', ru: 'Дой-пак', uz: 'Doypack' },
    materials: [MAT.laminatedFilm], defaultMaterial: 'film',
    sizes: [
      { id: 's', label: '120 × 180 + 35 mm', w: 120, h: 180, gusset: 35 },
      { id: 'm', label: '160 × 230 + 40 mm', w: 160, h: 230, gusset: 40 },
      { id: 'l', label: '200 × 300 + 50 mm', w: 200, h: 300, gusset: 50 }
    ],
    lids: [],
    print: { topSafe: 0.12, bottomSafe: 0.12, sideSafe: 0.06, processes: [proc.rotogravure, proc.digital] }
  },
  {
    id: 'two-cup-carrier', group: 'holders', model: 'carrier', flat: 'carrier-net',
    names: { en: '2-cup carrier', ru: 'Холдер на 2 стакана', uz: '2 stakanlik holder' },
    materials: [MAT.greyPulp], defaultMaterial: 'grey-pulp',
    sizes: [
      { id: '2-90', label: '2 cups · Ø80–90 mm', cups: 2, cupRim: 90, w: 220, d: 110 },
      { id: '2-98', label: '2 cups · Ø90–98 mm', cups: 2, cupRim: 98, w: 235, d: 118 }
    ],
    lids: [],
    print: { topSafe: 0.1, bottomSafe: 0.1, sideSafe: 0.08, processes: [proc.screen, proc.flexo] }
  },
  {
    id: 'four-cup-carrier', group: 'holders', model: 'carrier', flat: 'carrier-net',
    names: { en: '4-cup carrier', ru: 'Холдер на 4 стакана', uz: '4 stakanlik holder' },
    materials: [MAT.greyPulp], defaultMaterial: 'grey-pulp',
    sizes: [
      { id: '4-90', label: '4 cups · Ø80–90 mm', cups: 4, cupRim: 90, w: 220, d: 220 },
      { id: '4-98', label: '4 cups · Ø90–98 mm', cups: 4, cupRim: 98, w: 240, d: 240 }
    ],
    lids: [],
    print: { topSafe: 0.1, bottomSafe: 0.1, sideSafe: 0.08, processes: [proc.screen, proc.flexo] }
  },
  {
    id: 'corrugated-cup-holder', group: 'holders', model: 'holder-sleeve', flat: 'holder-net',
    names: { en: 'Corrugated cup holder', ru: 'Гофрированный холдер', uz: 'Gofra stakan holderi' },
    materials: [MAT.corrugated, MAT.whitePaper], defaultMaterial: 'corrugated',
    sizes: [
      { id: '2', label: '2 cups', cups: 2, w: 210, d: 95, h: 160 },
      { id: '4', label: '4 cups · 250 × 200 × 180 mm', cups: 4, w: 250, d: 200, h: 180 }
    ],
    lids: [],
    print: { topSafe: 0.08, bottomSafe: 0.08, sideSafe: 0.06, processes: [proc.flexo, proc.offset] }
  },
  {
    id: 'cup-sleeve', group: 'holders', model: 'cup-sleeve', flat: 'cup-blank',
    names: { en: 'Coffee cup sleeve', ru: 'Манжета для стакана', uz: 'Stakan sleeve' },
    materials: [MAT.corrugated, MAT.kraft, MAT.whitePaper], defaultMaterial: 'corrugated',
    sizes: [
      { id: '80', label: 'For Ø80 mm cups', top: 82, bottom: 72, height: 58 },
      { id: '90', label: 'For Ø90 mm cups', top: 92, bottom: 80, height: 65 }
    ],
    lids: [],
    print: { topSafe: 0.08, bottomSafe: 0.08, sideSafe: 0.05, processes: [proc.flexo, proc.offset, proc.digital] }
  },
  {
    id: 'cutlery-sleeve', group: 'holders', model: 'flat-sleeve', flat: 'sleeve-net',
    names: { en: 'Cutlery sleeve', ru: 'Конверт для приборов', uz: 'Qoshiq-vilka konverti' },
    materials: [MAT.kraft, MAT.whitePaper], defaultMaterial: 'kraft',
    sizes: [
      { id: 'std', label: '75 × 210 mm', w: 75, d: 8, h: 210 }
    ],
    lids: [],
    print: { topSafe: 0.06, bottomSafe: 0.06, sideSafe: 0.06, processes: [proc.flexo, proc.digital] }
  }
];

export function localLabel(value, lang = 'en') {
  return value?.names?.[lang] || value?.names?.en || value?.label || '';
}

export function getPackage(id) {
  return PACKAGES.find(item => item.id === id) || PACKAGES[0];
}

export function getMaterial(pkg, materialId) {
  return pkg.materials.find(item => item.id === materialId) || pkg.materials[0];
}

export function getFinish(id) {
  return FINISHES.find(item => item.id === id) || FINISHES[1];
}

export function compatibleLids(pkg, size) {
  if (!pkg?.lids?.length) return [];
  const rim = size?.top || size?.neck || size?.cupRim;
  if (!rim) return [];
  const exact = pkg.lids.filter(item => Number(item.rim) === Number(rim));
  return exact;
}
