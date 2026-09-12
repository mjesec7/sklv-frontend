import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../lib/seo.jsx';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import '../styles/configurator.css';

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.179.1/build/three.module.js';

const COPY = {
  en: {
    kicker: 'Interactive packaging studio',
    title: 'Build your package.',
    accent: 'See it before production.',
    sub: 'Upload your logo or artwork, choose a package, size, material and lid, then inspect a realistic 3D preview or the flat manufacturing view.',
    product: 'Package',
    size: 'Size',
    lid: 'Lid / calibre',
    finish: 'Finish',
    color: 'Base colour',
    quantity: 'Quantity',
    artwork: 'Artwork',
    upload: 'Upload logo / design',
    replace: 'Replace artwork',
    noFile: 'PNG, JPG, WebP or SVG',
    printMode: 'Print coverage',
    front: 'Front logo',
    wrap: 'Wide print',
    full: 'Full artwork',
    scale: 'Artwork scale',
    x: 'Horizontal position',
    y: 'Vertical position',
    rotation: 'Rotation',
    view3d: '3D preview',
    viewFlat: 'Flat manufacturing view',
    drag: 'Drag to rotate · scroll to zoom',
    flatNote: 'Visual dieline preview. Final factory dieline and exact bleed are confirmed before production.',
    printZone: 'Preview print zone',
    safe: 'Artwork is clipped to the selected print area so oversized designs behave like production printing.',
    reset: 'Reset artwork',
    quote: 'Use this configuration for a quote',
    copied: 'Configuration saved',
    moq: 'Production MOQ normally starts from 10,000 pcs.',
    brief: 'Configuration summary',
    material: 'Material',
    dimensions: 'Selected format',
    rendererLoading: 'Loading realistic 3D preview…',
    rendererFallback: '3D preview could not load. The flat production view is still available.',
    seoTitle: '3D Packaging Configurator | SKLV',
    seoDesc: 'Preview custom branded cups, bowls, boxes, bags and holders in 3D, upload artwork and prepare a production brief with SKLV.'
  },
  ru: {
    kicker: 'Интерактивная студия упаковки',
    title: 'Соберите свою упаковку.',
    accent: 'Посмотрите до производства.',
    sub: 'Загрузите логотип или макет, выберите упаковку, размер, материал и крышку, затем проверьте реалистичный 3D-превью или плоскую производственную развёртку.',
    product: 'Упаковка',
    size: 'Размер',
    lid: 'Крышка / калибр',
    finish: 'Покрытие',
    color: 'Базовый цвет',
    quantity: 'Тираж',
    artwork: 'Макет',
    upload: 'Загрузить логотип / дизайн',
    replace: 'Заменить макет',
    noFile: 'PNG, JPG, WebP или SVG',
    printMode: 'Зона печати',
    front: 'Логотип спереди',
    wrap: 'Широкая печать',
    full: 'Полный макет',
    scale: 'Масштаб макета',
    x: 'Положение по горизонтали',
    y: 'Положение по вертикали',
    rotation: 'Поворот',
    view3d: '3D-превью',
    viewFlat: 'Производственная развёртка',
    drag: 'Тяните для вращения · колесо для масштаба',
    flatNote: 'Визуальная развёртка. Финальный фабричный dieline и точные вылеты подтверждаются до производства.',
    printZone: 'Предварительная зона печати',
    safe: 'Макет обрезается по выбранной зоне печати, поэтому крупный дизайн ведёт себя как при реальном производстве.',
    reset: 'Сбросить макет',
    quote: 'Использовать конфигурацию для расчёта',
    copied: 'Конфигурация сохранена',
    moq: 'Производственный MOQ обычно начинается от 10 000 шт.',
    brief: 'Сводка конфигурации',
    material: 'Материал',
    dimensions: 'Выбранный формат',
    rendererLoading: 'Загружаем реалистичное 3D-превью…',
    rendererFallback: '3D-превью не загрузилось. Производственная развёртка остаётся доступной.',
    seoTitle: '3D-конфигуратор упаковки | SKLV',
    seoDesc: 'Примерьте логотип на стаканы, боулы, коробки, пакеты и холдеры в 3D и подготовьте техническое задание для производства с SKLV.'
  },
  uz: {
    kicker: 'Interaktiv qadoqlash studiyasi',
    title: 'Qadoqlaringizni yarating.',
    accent: 'Ishlab chiqarishdan oldin ko‘ring.',
    sub: 'Logotip yoki dizaynni yuklang, qadoq turi, o‘lcham, material va qopqoqni tanlang, so‘ng realistik 3D ko‘rinish yoki tekis ishlab chiqarish ko‘rinishini tekshiring.',
    product: 'Qadoq',
    size: 'O‘lcham',
    lid: 'Qopqoq / kalibr',
    finish: 'Qoplama',
    color: 'Asosiy rang',
    quantity: 'Tiraj',
    artwork: 'Dizayn',
    upload: 'Logotip / dizayn yuklash',
    replace: 'Dizaynni almashtirish',
    noFile: 'PNG, JPG, WebP yoki SVG',
    printMode: 'Bosma qamrovi',
    front: 'Old logotip',
    wrap: 'Keng bosma',
    full: 'To‘liq dizayn',
    scale: 'Dizayn masshtabi',
    x: 'Gorizontal joylashuv',
    y: 'Vertikal joylashuv',
    rotation: 'Burilish',
    view3d: '3D ko‘rinish',
    viewFlat: 'Ishlab chiqarish yoyilmasi',
    drag: 'Aylantirish uchun torting · yaqinlashtirish uchun g‘ildirak',
    flatNote: 'Vizual yoyilma. Yakuniy fabrika dieline va aniq bleed ishlab chiqarishdan oldin tasdiqlanadi.',
    printZone: 'Taxminiy bosma zonasi',
    safe: 'Katta dizaynlar ishlab chiqarishdagidek tanlangan bosma hududiga kesiladi.',
    reset: 'Dizaynni tiklash',
    quote: 'Shu konfiguratsiya bo‘yicha narx olish',
    copied: 'Konfiguratsiya saqlandi',
    moq: 'Ishlab chiqarish MOQ odatda 10 000 donadan boshlanadi.',
    brief: 'Konfiguratsiya xulosasi',
    material: 'Material',
    dimensions: 'Tanlangan format',
    rendererLoading: 'Realistik 3D ko‘rinish yuklanmoqda…',
    rendererFallback: '3D ko‘rinish yuklanmadi. Tekis ishlab chiqarish ko‘rinishi ishlashda davom etadi.',
    seoTitle: '3D qadoqlash konfiguratori | SKLV',
    seoDesc: 'Stakan, bowl, quti, paket va holderlarda logotipingizni 3D ko‘ring va SKLV bilan ishlab chiqarish uchun brief tayyorlang.'
  }
};

const PACKAGE_TYPES = [
  {
    id: 'pet-cup',
    names: { en: 'PET cold cup', ru: 'PET стакан', uz: 'PET stakan' },
    family: 'cup',
    material: 'PET',
    transparent: true,
    sizes: [
      { id: '360', label: '360 ml / 12 oz', top: 92, bottom: 58, height: 108 },
      { id: '500', label: '500 ml / 16 oz', top: 98, bottom: 62, height: 125 },
      { id: '600', label: '600 ml / 20 oz', top: 98, bottom: 64, height: 150 }
    ],
    lids: ['90 mm flat', '92 mm dome', '95 mm dome', '98 mm flat', '98 mm dome']
  },
  {
    id: 'pp-cup',
    names: { en: 'PP cold cup', ru: 'PP стакан', uz: 'PP stakan' },
    family: 'cup',
    material: 'PP',
    transparent: true,
    sizes: [
      { id: '400', label: '400 ml', top: 90, bottom: 58, height: 118 },
      { id: '500', label: '500 ml', top: 95, bottom: 61, height: 132 },
      { id: '700', label: '700 ml', top: 98, bottom: 65, height: 164 }
    ],
    lids: ['90 mm flat', '95 mm flat', '95 mm flip', '98 mm flat', '98 mm flip']
  },
  {
    id: 'paper-cup',
    names: { en: 'Paper cup', ru: 'Бумажный стакан', uz: 'Qog‘oz stakan' },
    family: 'cup',
    material: 'Paper',
    sizes: [
      { id: '250', label: '250 ml / 8 oz', top: 80, bottom: 56, height: 92 },
      { id: '350', label: '350 ml / 12 oz', top: 90, bottom: 60, height: 110 },
      { id: '400', label: '400 ml / 14 oz', top: 90, bottom: 59, height: 125 },
      { id: '500', label: '500 ml / 16 oz', top: 90, bottom: 60, height: 136 }
    ],
    lids: ['80 mm paper lid', '90 mm PS lid', '90 mm PP lid', '90 mm sip lid']
  },
  {
    id: 'double-wall',
    names: { en: 'Double-wall cup', ru: 'Двухслойный стакан', uz: 'Ikki qatlamli stakan' },
    family: 'cup',
    material: 'Double-wall paper',
    sizes: [
      { id: '250', label: '250 ml / 8 oz', top: 80, bottom: 56, height: 94 },
      { id: '350', label: '350 ml / 12 oz', top: 90, bottom: 60, height: 112 },
      { id: '450', label: '450 ml / 16 oz', top: 90, bottom: 61, height: 138 }
    ],
    lids: ['80 mm sip lid', '90 mm PS lid', '90 mm PP lid', '90 mm paper lid']
  },
  {
    id: 'paper-bowl',
    names: { en: 'Paper bowl', ru: 'Бумажный боул', uz: 'Qog‘oz bowl' },
    family: 'bowl',
    material: 'Coated paper',
    sizes: [
      { id: '500', label: '500 ml', top: 150, bottom: 125, height: 50 },
      { id: '750', label: '750 ml', top: 150, bottom: 120, height: 65 },
      { id: '1000', label: '1000 ml', top: 185, bottom: 155, height: 70 }
    ],
    lids: ['150 mm PP lid', '150 mm PET lid', '185 mm PP lid']
  },
  {
    id: 'food-box',
    names: { en: 'Food box', ru: 'Коробка для еды', uz: 'Ovqat qutisi' },
    family: 'box',
    material: 'Food-grade board',
    sizes: [
      { id: 's', label: 'Small · 120 × 100 × 65 mm', w: 120, d: 100, h: 65 },
      { id: 'm', label: 'Medium · 170 × 120 × 70 mm', w: 170, d: 120, h: 70 },
      { id: 'l', label: 'Large · 210 × 140 × 80 mm', w: 210, d: 140, h: 80 }
    ],
    lids: []
  },
  {
    id: 'pastry-box',
    names: { en: 'Pastry box', ru: 'Кондитерская коробка', uz: 'Pishiriq qutisi' },
    family: 'box',
    material: 'Folding carton',
    sizes: [
      { id: 's', label: '160 × 160 × 80 mm', w: 160, d: 160, h: 80 },
      { id: 'm', label: '220 × 220 × 100 mm', w: 220, d: 220, h: 100 },
      { id: 'l', label: '300 × 220 × 120 mm', w: 300, d: 220, h: 120 }
    ],
    lids: []
  },
  {
    id: 'paper-bag',
    names: { en: 'Paper bag', ru: 'Бумажный пакет', uz: 'Qog‘oz paket' },
    family: 'bag',
    material: 'Kraft / coated paper',
    sizes: [
      { id: 's', label: '220 × 110 × 280 mm', w: 220, d: 110, h: 280 },
      { id: 'm', label: '260 × 120 × 320 mm', w: 260, d: 120, h: 320 },
      { id: 'l', label: '320 × 140 × 360 mm', w: 320, d: 140, h: 360 }
    ],
    lids: []
  },
  {
    id: 'cup-holder',
    names: { en: 'Cup holder', ru: 'Холдер для стаканов', uz: 'Stakan holder' },
    family: 'holder',
    material: 'Moulded fibre / corrugated paper',
    sizes: [
      { id: '2', label: '2 cups', cups: 2 },
      { id: '4', label: '4 cups', cups: 4 }
    ],
    lids: []
  },
  {
    id: 'fries-sleeve',
    names: { en: 'Fries sleeve', ru: 'Упаковка для фри', uz: 'Fri qadoq' },
    family: 'sleeve',
    material: 'Food-grade board',
    sizes: [
      { id: 's', label: 'Small', w: 90, d: 35, h: 110 },
      { id: 'm', label: 'Medium', w: 105, d: 40, h: 135 },
      { id: 'l', label: 'Large', w: 120, d: 45, h: 150 }
    ],
    lids: []
  },
  {
    id: 'pouch',
    names: { en: 'Stand-up pouch', ru: 'Пакет дой-пак', uz: 'Doypack paket' },
    family: 'pouch',
    material: 'Laminated film',
    sizes: [
      { id: 's', label: '120 × 180 mm', w: 120, h: 180 },
      { id: 'm', label: '160 × 230 mm', w: 160, h: 230 },
      { id: 'l', label: '200 × 300 mm', w: 200, h: 300 }
    ],
    lids: []
  }
];

const FINISHES = [
  { id: 'matte', names: { en: 'Matte', ru: 'Матовый', uz: 'Mat' } },
  { id: 'satin', names: { en: 'Satin', ru: 'Сатиновый', uz: 'Satin' } },
  { id: 'gloss', names: { en: 'Gloss', ru: 'Глянцевый', uz: 'Yaltiroq' } }
];

function hexToInt(hex) {
  return parseInt(String(hex || '#ffffff').replace('#', ''), 16);
}

function isLight(hex) {
  const h = String(hex || '#ffffff').replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) || 255;
  const g = parseInt(h.slice(2, 4), 16) || 255;
  const b = parseInt(h.slice(4, 6), 16) || 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 145;
}

function artworkCanvas({ logoSrc, mode, scale, x, y, rotation, brandText, baseColor }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (mode === 'full') {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const drawText = () => {
    if (!brandText) return;
    ctx.save();
    ctx.fillStyle = isLight(baseColor) ? '#171312' : '#ffffff';
    ctx.font = '700 64px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(brandText.slice(0, 24), canvas.width / 2, canvas.height * 0.76, canvas.width * 0.74);
    ctx.restore();
  };

  return new Promise(resolve => {
    if (!logoSrc) {
      ctx.save();
      ctx.fillStyle = isLight(baseColor) ? '#721b2a' : '#ffffff';
      ctx.font = '700 76px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = 0.72;
      ctx.fillText('YOUR LOGO', canvas.width / 2, canvas.height / 2);
      ctx.restore();
      drawText();
      resolve(canvas);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const sourceRatio = img.width / img.height;
      const zoneW = mode === 'front' ? canvas.width * 0.42 : mode === 'wrap' ? canvas.width * 0.82 : canvas.width;
      const zoneH = mode === 'front' ? canvas.height * 0.48 : mode === 'wrap' ? canvas.height * 0.68 : canvas.height;
      let w = zoneW * (scale / 100);
      let h = w / sourceRatio;
      if (h > zoneH * (scale / 100)) {
        h = zoneH * (scale / 100);
        w = h * sourceRatio;
      }
      if (mode === 'full') {
        const cover = Math.max(canvas.width / img.width, canvas.height / img.height) * (scale / 100);
        w = img.width * cover;
        h = img.height * cover;
      }
      const cx = canvas.width * (0.5 + x / 200);
      const cy = canvas.height * (0.48 + y / 200);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotation * Math.PI / 180);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();
      drawText();
      resolve(canvas);
    };
    img.onerror = () => {
      drawText();
      resolve(canvas);
    };
    img.src = logoSrc;
  });
}

function FlatPreview({ pkg, size, logoSrc, baseColor, mode, scale, x, y, rotation, brandText, text }) {
  const ink = isLight(baseColor) ? '#211c19' : '#ffffff';
  const logo = logoSrc ? (
    <image
      href={logoSrc}
      x={300 + x * 1.1 - 120 * scale / 100}
      y={205 + y * 0.8 - 80 * scale / 100}
      width={240 * scale / 100}
      height={160 * scale / 100}
      preserveAspectRatio="xMidYMid meet"
      transform={'rotate(' + rotation + ' ' + (300 + x * 1.1) + ' ' + (205 + y * 0.8) + ')'}
      clipPath="url(#printClip)"
    />
  ) : (
    <text x="300" y="215" textAnchor="middle" fill={ink} opacity=".58" fontSize="26" fontWeight="700">YOUR LOGO</text>
  );

  let shape;
  if (pkg.family === 'cup' || pkg.family === 'bowl') {
    const topInset = pkg.family === 'bowl' ? 44 : 78;
    const bottomInset = pkg.family === 'bowl' ? 64 : 118;
    shape = (
      <>
        <path d={'M ' + topInset + ' 82 L ' + (600 - topInset) + ' 82 L ' + (600 - bottomInset) + ' 338 L ' + bottomInset + ' 338 Z'} fill={baseColor} stroke="#7f746b" strokeWidth="2" />
        <path d={'M ' + (topInset + 18) + ' 105 L ' + (582 - topInset) + ' 105 L ' + (578 - bottomInset) + ' 315 L ' + (bottomInset + 22) + ' 315 Z'} fill="none" stroke="#721b2a" strokeDasharray="9 8" strokeWidth="2" />
      </>
    );
  } else if (pkg.family === 'box') {
    shape = (
      <>
        <path d="M210 68 H390 V132 H470 V292 H390 V356 H210 V292 H130 V132 H210 Z" fill={baseColor} stroke="#7f746b" strokeWidth="2" />
        <path d="M210 132 H390 V292 H210 Z M210 132 V292 M390 132 V292 M130 132 H470 M130 292 H470" fill="none" stroke="#7f746b" strokeDasharray="7 7" strokeWidth="1.8" />
        <rect x="224" y="148" width="152" height="128" fill="none" stroke="#721b2a" strokeDasharray="8 7" strokeWidth="2" />
      </>
    );
  } else if (pkg.family === 'bag') {
    shape = (
      <>
        <rect x="150" y="52" width="300" height="320" rx="4" fill={baseColor} stroke="#7f746b" strokeWidth="2" />
        <line x1="202" y1="52" x2="202" y2="372" stroke="#7f746b" strokeDasharray="7 7" />
        <line x1="398" y1="52" x2="398" y2="372" stroke="#7f746b" strokeDasharray="7 7" />
        <rect x="220" y="100" width="160" height="220" fill="none" stroke="#721b2a" strokeDasharray="8 7" strokeWidth="2" />
      </>
    );
  } else if (pkg.family === 'holder') {
    shape = (
      <>
        <rect x="95" y="90" width="410" height="240" rx="24" fill={baseColor} stroke="#7f746b" strokeWidth="2" />
        <circle cx="225" cy="210" r="62" fill="#f1e9dc" stroke="#7f746b" strokeWidth="2" />
        <circle cx="375" cy="210" r="62" fill="#f1e9dc" stroke="#7f746b" strokeWidth="2" />
        <rect x="250" y="116" width="100" height="188" fill="none" stroke="#721b2a" strokeDasharray="8 7" strokeWidth="2" />
      </>
    );
  } else if (pkg.family === 'pouch') {
    shape = (
      <>
        <path d="M190 48 H410 Q430 48 430 68 V356 Q430 376 410 376 H190 Q170 376 170 356 V68 Q170 48 190 48 Z" fill={baseColor} stroke="#7f746b" strokeWidth="2" />
        <line x1="170" y1="86" x2="430" y2="86" stroke="#7f746b" strokeDasharray="7 7" />
        <line x1="170" y1="336" x2="430" y2="336" stroke="#7f746b" strokeDasharray="7 7" />
        <rect x="196" y="104" width="208" height="210" fill="none" stroke="#721b2a" strokeDasharray="8 7" strokeWidth="2" />
      </>
    );
  } else {
    shape = (
      <>
        <path d="M195 60 H405 L450 362 H150 Z" fill={baseColor} stroke="#7f746b" strokeWidth="2" />
        <path d="M210 92 H390 L420 330 H180 Z" fill="none" stroke="#721b2a" strokeDasharray="8 7" strokeWidth="2" />
      </>
    );
  }

  return (
    <div className="cfg-flat-wrap">
      <svg viewBox="0 0 600 430" role="img" aria-label={text.viewFlat}>
        <defs>
          <clipPath id="printClip">
            <rect x="120" y="80" width="360" height="285" rx="10" />
          </clipPath>
        </defs>
        {shape}
        {logo}
        {brandText && <text x="300" y="285" textAnchor="middle" fill={ink} fontSize="20" fontWeight="700">{brandText.slice(0, 24)}</text>}
      </svg>
      <div className="cfg-flat-caption">
        <span>{text.printZone}</span>
        <strong>{size.label}</strong>
        <p>{text.flatNote}</p>
      </div>
    </div>
  );
}

function Preview3D({ config, text }) {
  const mountRef = useRef(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    let cancelled = false;
    let renderer;
    let frame = 0;
    let resizeObserver;
    const cleanups = [];

    async function init() {
      setStatus('loading');
      try {
        const threeUrl = THREE_URL;
        const THREE = await import(/* @vite-ignore */ threeUrl);
        if (cancelled || !mount) return;

        const art = await artworkCanvas(config);
        if (cancelled) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
        camera.position.set(0, 1.1, 8.8);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor(0x000000, 0);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        mount.replaceChildren(renderer.domElement);

        const ambient = new THREE.HemisphereLight(0xfff5e9, 0x40342e, 2.3);
        scene.add(ambient);
        const key = new THREE.DirectionalLight(0xffffff, 5.2);
        key.position.set(4.5, 7.5, 5.5);
        key.castShadow = true;
        key.shadow.mapSize.set(2048, 2048);
        scene.add(key);
        const fill = new THREE.DirectionalLight(0xc7d8ff, 2.2);
        fill.position.set(-5, 3, 2);
        scene.add(fill);
        const rim = new THREE.DirectionalLight(0xffd5c8, 1.6);
        rim.position.set(1, 4, -6);
        scene.add(rim);

        const group = new THREE.Group();
        group.rotation.set(-0.12, -0.46, 0);
        scene.add(group);

        const texture = new THREE.CanvasTexture(art);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

        const roughness = config.finish === 'matte' ? 0.76 : config.finish === 'satin' ? 0.44 : 0.2;
        const baseMat = config.pkg.transparent
          ? new THREE.MeshPhysicalMaterial({
              color: 0xffffff,
              roughness: config.finish === 'matte' ? 0.38 : 0.08,
              transmission: 0.84,
              transparent: true,
              opacity: 0.33,
              thickness: 0.3,
              ior: 1.47,
              side: THREE.DoubleSide
            })
          : new THREE.MeshStandardMaterial({
              color: hexToInt(config.baseColor),
              roughness,
              metalness: 0.01,
              side: THREE.DoubleSide
            });

        const printMat = new THREE.MeshStandardMaterial({
          map: texture,
          transparent: true,
          alphaTest: 0.02,
          roughness: config.finish === 'gloss' ? 0.22 : 0.55,
          metalness: 0,
          side: THREE.DoubleSide,
          depthWrite: false
        });

        const darkMat = new THREE.MeshStandardMaterial({ color: 0x2d2a28, roughness: 0.32, metalness: 0.02 });
        const clearMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, transmission: 0.9, transparent: true, opacity: 0.42, thickness: 0.18, ior: 1.47 });
        const paperEdge = new THREE.MeshStandardMaterial({ color: 0xd9cdbd, roughness: 0.88 });

        const addMesh = (geometry, material, position, rotation, scale) => {
          const mesh = new THREE.Mesh(geometry, material);
          if (position) mesh.position.set(position[0], position[1], position[2]);
          if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
          if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          group.add(mesh);
          return mesh;
        };

        const addFrontPrint = (w, h, y, z, curveScale) => {
          const plane = addMesh(new THREE.PlaneGeometry(w, h, 20, 20), printMat, [0, y, z], null, curveScale || null);
          return plane;
        };

        const fam = config.pkg.family;
        if (fam === 'cup') {
          const ratio = config.size.height ? config.size.height / 120 : 1;
          const h = 3.6 * Math.max(0.78, Math.min(1.25, ratio));
          const topR = 1.45;
          const bottomR = 0.9 + ((config.size.bottom || 60) - 56) / 110;
          const bodyGeo = new THREE.CylinderGeometry(topR, bottomR, h, 96, 1, true);
          addMesh(bodyGeo, baseMat, [0, 0, 0]);

          const printGeo = new THREE.CylinderGeometry(topR * 1.008, bottomR * 1.008, h * 0.78, 96, 1, true);
          const printShell = addMesh(printGeo, printMat, [0, -0.05, 0]);
          printShell.rotation.y = Math.PI;
          printShell.renderOrder = 3;

          addMesh(new THREE.TorusGeometry(topR * 0.99, 0.055, 18, 96), config.pkg.transparent ? clearMat : paperEdge, [0, h / 2, 0], [Math.PI / 2, 0, 0]);
          addMesh(new THREE.CylinderGeometry(bottomR * 0.98, bottomR * 0.98, 0.08, 72), config.pkg.transparent ? clearMat : paperEdge, [0, -h / 2 + 0.03, 0]);

          if (config.lid) {
            const lidIsDome = config.lid.toLowerCase().includes('dome');
            const lidIsPaper = config.lid.toLowerCase().includes('paper');
            const lidMat = lidIsPaper ? new THREE.MeshStandardMaterial({ color: 0xf6f0e7, roughness: 0.75 }) : clearMat;
            addMesh(new THREE.CylinderGeometry(topR * 1.035, topR * 1.035, 0.15, 96), lidMat, [0, h / 2 + 0.06, 0]);
            addMesh(new THREE.TorusGeometry(topR * 1.02, 0.065, 16, 96), lidMat, [0, h / 2 + 0.13, 0], [Math.PI / 2, 0, 0]);
            if (lidIsDome) {
              const dome = new THREE.SphereGeometry(topR * 0.94, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2);
              addMesh(dome, clearMat, [0, h / 2 + 0.12, 0], null, [1, 0.48, 1]);
            } else if (config.lid.toLowerCase().includes('flip') || config.lid.toLowerCase().includes('sip')) {
              addMesh(new THREE.BoxGeometry(0.62, 0.07, 0.36), lidIsPaper ? paperEdge : darkMat, [0, h / 2 + 0.19, -0.18], [0, 0.12, 0]);
            }
          }
        } else if (fam === 'bowl') {
          const h = 1.8;
          const topR = 2.05;
          const bottomR = 1.55;
          addMesh(new THREE.CylinderGeometry(topR, bottomR, h, 96, 1, true), baseMat, [0, 0, 0]);
          const bowlPrint = addMesh(new THREE.CylinderGeometry(topR * 1.006, bottomR * 1.006, h * 0.78, 96, 1, true), printMat, [0, -0.06, 0]);
          bowlPrint.rotation.y = Math.PI;
          addMesh(new THREE.TorusGeometry(topR, 0.055, 18, 96), paperEdge, [0, h / 2, 0], [Math.PI / 2, 0, 0]);
          if (config.lid) addMesh(new THREE.CylinderGeometry(topR * 1.025, topR * 1.025, 0.12, 96), clearMat, [0, h / 2 + 0.08, 0]);
        } else if (fam === 'box') {
          const w = config.pkg.id === 'pastry-box' ? 4.4 : 4.6;
          const h = config.pkg.id === 'pastry-box' ? 2.1 : 2.35;
          const d = config.pkg.id === 'pastry-box' ? 4.0 : 3.0;
          addMesh(new THREE.BoxGeometry(w, h, d), baseMat, [0, 0, 0]);
          addFrontPrint(w * 0.72, h * 0.68, 0.02, d / 2 + 0.012);
          const topPrint = addMesh(new THREE.PlaneGeometry(w * 0.72, d * 0.62), printMat, [0, h / 2 + 0.012, 0], [-Math.PI / 2, 0, 0]);
          topPrint.renderOrder = 3;
        } else if (fam === 'bag') {
          const w = 3.45;
          const h = 4.55;
          const d = 1.35;
          addMesh(new THREE.BoxGeometry(w, h, d), baseMat, [0, 0, 0]);
          addFrontPrint(w * 0.7, h * 0.62, 0, d / 2 + 0.012);
          const handleMat = new THREE.MeshStandardMaterial({ color: hexToInt(config.baseColor), roughness: 0.82 });
          addMesh(new THREE.TorusGeometry(0.72, 0.06, 16, 64), handleMat, [0, h / 2 + 0.34, d / 2 + 0.01]);
          addMesh(new THREE.TorusGeometry(0.72, 0.06, 16, 64), handleMat, [0, h / 2 + 0.34, -d / 2 - 0.01]);
        } else if (fam === 'holder') {
          const four = config.size.cups === 4;
          const trayW = four ? 4.7 : 4.5;
          const trayD = four ? 3.8 : 2.5;
          addMesh(new THREE.BoxGeometry(trayW, 0.34, trayD), new THREE.MeshStandardMaterial({ color: hexToInt(config.baseColor), roughness: 0.96 }), [0, 0, 0]);
          const xs = four ? [-1.2, 1.2, -1.2, 1.2] : [-1.25, 1.25];
          const zs = four ? [-0.88, -0.88, 0.88, 0.88] : [0, 0];
          xs.forEach((px, i) => {
            addMesh(new THREE.TorusGeometry(0.72, 0.16, 18, 64), paperEdge, [px, 0.22, zs[i]], [Math.PI / 2, 0, 0]);
          });
          const print = addMesh(new THREE.PlaneGeometry(1.8, 1.1), printMat, [0, 0.19, four ? 0 : 0], [-Math.PI / 2, 0, 0]);
          print.renderOrder = 4;
        } else if (fam === 'pouch') {
          const shape = new THREE.Shape();
          shape.moveTo(-1.7, -2.35);
          shape.lineTo(1.7, -2.35);
          shape.quadraticCurveTo(1.86, -2.35, 1.86, -2.15);
          shape.lineTo(1.86, 2.15);
          shape.quadraticCurveTo(1.86, 2.35, 1.66, 2.35);
          shape.lineTo(-1.66, 2.35);
          shape.quadraticCurveTo(-1.86, 2.35, -1.86, 2.15);
          shape.lineTo(-1.86, -2.15);
          shape.quadraticCurveTo(-1.86, -2.35, -1.7, -2.35);
          const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.38, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4 });
          geo.center();
          addMesh(geo, baseMat, [0, 0, 0]);
          addFrontPrint(3.2, 3.75, 0, 0.28);
          addMesh(new THREE.BoxGeometry(3.6, 0.08, 0.43), paperEdge, [0, 1.87, 0]);
          addMesh(new THREE.BoxGeometry(3.6, 0.08, 0.43), paperEdge, [0, -1.87, 0]);
        } else {
          const shape = new THREE.Shape();
          shape.moveTo(-1.55, -2.0);
          shape.lineTo(1.55, -2.0);
          shape.lineTo(1.3, 2.05);
          shape.lineTo(-1.3, 2.05);
          shape.closePath();
          const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.7, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 });
          geo.center();
          addMesh(geo, baseMat);
          addFrontPrint(2.3, 2.85, 0, 0.39);
        }

        const ground = new THREE.Mesh(
          new THREE.PlaneGeometry(40, 40),
          new THREE.ShadowMaterial({ color: 0x1b1511, opacity: 0.18 })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -3.2;
        ground.receiveShadow = true;
        scene.add(ground);

        let dragging = false;
        let lastX = 0;
        let lastY = 0;
        const canvas = renderer.domElement;

        const onDown = e => {
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          canvas.setPointerCapture?.(e.pointerId);
        };
        const onMove = e => {
          if (!dragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          group.rotation.y += dx * 0.008;
          group.rotation.x = Math.max(-0.65, Math.min(0.45, group.rotation.x + dy * 0.006));
        };
        const onUp = () => { dragging = false; };
        const onWheel = e => {
          e.preventDefault();
          camera.position.z = Math.max(5.5, Math.min(13, camera.position.z + e.deltaY * 0.008));
        };

        canvas.addEventListener('pointerdown', onDown);
        canvas.addEventListener('pointermove', onMove);
        canvas.addEventListener('pointerup', onUp);
        canvas.addEventListener('pointercancel', onUp);
        canvas.addEventListener('wheel', onWheel, { passive: false });
        cleanups.push(() => {
          canvas.removeEventListener('pointerdown', onDown);
          canvas.removeEventListener('pointermove', onMove);
          canvas.removeEventListener('pointerup', onUp);
          canvas.removeEventListener('pointercancel', onUp);
          canvas.removeEventListener('wheel', onWheel);
        });

        const resize = () => {
          const rect = mount.getBoundingClientRect();
          const w = Math.max(320, rect.width);
          const h = Math.max(360, rect.height);
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(mount);

        const tick = () => {
          if (cancelled) return;
          renderer.render(scene, camera);
          frame = requestAnimationFrame(tick);
        };
        tick();
        setStatus('ready');

        cleanups.push(() => {
          texture.dispose();
          scene.traverse(obj => {
            obj.geometry?.dispose?.();
            if (Array.isArray(obj.material)) obj.material.forEach(m => m?.dispose?.());
            else obj.material?.dispose?.();
          });
        });
      } catch (err) {
        console.error('[configurator-3d]', err);
        if (!cancelled) setStatus('error');
      }
    }

    init();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      cleanups.forEach(fn => fn());
      renderer?.dispose?.();
      if (mount) mount.replaceChildren();
    };
  }, [
    config.pkg.id,
    config.size.id,
    config.lid,
    config.finish,
    config.baseColor,
    config.logoSrc,
    config.mode,
    config.scale,
    config.x,
    config.y,
    config.rotation,
    config.brandText
  ]);

  return (
    <div className="cfg-three-wrap">
      <div ref={mountRef} className="cfg-three-stage" />
      {status === 'loading' && <div className="cfg-render-state">{text.rendererLoading}</div>}
      {status === 'error' && <div className="cfg-render-state error">{text.rendererFallback}</div>}
      <div className="cfg-orbit-hint">{text.drag}</div>
    </div>
  );
}

export default function Configurator() {
  const { lang } = useLang();
  const to = useLocalizedPath();
  const text = COPY[lang] || COPY.en;
  const [packageId, setPackageId] = useState('pet-cup');
  const pkg = useMemo(() => PACKAGE_TYPES.find(p => p.id === packageId) || PACKAGE_TYPES[0], [packageId]);
  const [sizeId, setSizeId] = useState(pkg.sizes[1]?.id || pkg.sizes[0].id);
  const size = useMemo(() => pkg.sizes.find(s => s.id === sizeId) || pkg.sizes[0], [pkg, sizeId]);
  const [lid, setLid] = useState('');
  const [finish, setFinish] = useState('satin');
  const [baseColor, setBaseColor] = useState('#f4efe8');
  const [quantity, setQuantity] = useState(10000);
  const [logoSrc, setLogoSrc] = useState('');
  const [fileName, setFileName] = useState('');
  const [mode, setMode] = useState('front');
  const [scale, setScale] = useState(100);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [brandText, setBrandText] = useState('');
  const [view, setView] = useState('3d');
  const [saved, setSaved] = useState(false);
  const compatibleLids = useMemo(() => {
    if (!pkg.lids.length) return [];
    const calibre = size.top ? String(size.top) + ' mm' : '';
    const exact = calibre ? pkg.lids.filter(item => item.includes(calibre)) : [];
    return exact.length ? exact : pkg.lids;
  }, [pkg, size]);

  useEffect(() => {
    const next = PACKAGE_TYPES.find(p => p.id === packageId) || PACKAGE_TYPES[0];
    setSizeId(next.sizes[1]?.id || next.sizes[0].id);
    setBaseColor(next.transparent ? '#eef3f4' : next.id === 'paper-bag' || next.id === 'cup-holder' ? '#d2b48c' : '#f4efe8');
  }, [packageId]);

  useEffect(() => {
    setLid(compatibleLids[0] || '');
  }, [pkg.id, size.id]);

  const onUpload = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      setLogoSrc(String(reader.result || ''));
      setFileName(file.name);
      setScale(100);
      setX(0);
      setY(0);
      setRotation(0);
    };
    reader.readAsDataURL(file);
  };

  const resetArtwork = () => {
    setScale(100);
    setX(0);
    setY(0);
    setRotation(0);
    setMode('front');
  };

  const finishName = FINISHES.find(f => f.id === finish)?.names?.[lang] || finish;
  const productName = pkg.names[lang] || pkg.names.en;
  const brief = [
    'SKLV configurator',
    text.product + ': ' + productName,
    text.size + ': ' + size.label,
    text.material + ': ' + pkg.material,
    compatibleLids.length ? text.lid + ': ' + (lid || '—') : '',
    text.finish + ': ' + finishName,
    text.color + ': ' + baseColor,
    text.quantity + ': ' + Number(quantity || 0).toLocaleString('en-US') + ' pcs',
    text.printMode + ': ' + text[mode],
    fileName ? text.artwork + ': ' + fileName : text.artwork + ': not uploaded',
    brandText ? 'Text: ' + brandText : ''
  ].filter(Boolean).join('\n');

  const saveForQuote = () => {
    try {
      localStorage.setItem('sklv-configurator-brief', JSON.stringify({
        brief,
        quantity: String(quantity || ''),
        packageId,
        fileName
      }));
    } catch { /* private browsing */ }
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  const config = {
    pkg,
    size,
    lid,
    finish,
    baseColor,
    logoSrc,
    mode,
    scale,
    x,
    y,
    rotation,
    brandText
  };

  return (
    <main className="cfg-page">
      <Seo title={text.seoTitle} description={text.seoDesc} lang={lang} />

      <section className="cfg-hero">
        <div className="wrap">
          <p className="kicker">{text.kicker}</p>
          <h1 className="display">{text.title} <span className="wine">{text.accent}</span></h1>
          <p className="lead">{text.sub}</p>
        </div>
      </section>

      <section className="cfg-section">
        <div className="wrap cfg-shell">
          <aside className="cfg-controls" aria-label={text.brief}>
            <div className="cfg-control-group">
              <label>{text.product}</label>
              <div className="cfg-product-grid">
                {PACKAGE_TYPES.map(item => (
                  <button
                    type="button"
                    key={item.id}
                    className={item.id === packageId ? 'active' : ''}
                    onClick={() => setPackageId(item.id)}
                  >
                    {item.names[lang] || item.names.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="cfg-two">
              <div className="cfg-control-group">
                <label htmlFor="cfg-size">{text.size}</label>
                <select id="cfg-size" value={size.id} onChange={e => setSizeId(e.target.value)}>
                  {pkg.sizes.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>
              <div className="cfg-control-group">
                <label htmlFor="cfg-finish">{text.finish}</label>
                <select id="cfg-finish" value={finish} onChange={e => setFinish(e.target.value)}>
                  {FINISHES.map(f => <option key={f.id} value={f.id}>{f.names[lang] || f.names.en}</option>)}
                </select>
              </div>
            </div>

            {compatibleLids.length > 0 && (
              <div className="cfg-control-group">
                <label htmlFor="cfg-lid">{text.lid}</label>
                <select id="cfg-lid" value={lid} onChange={e => setLid(e.target.value)}>
                  {compatibleLids.map(item => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
            )}

            <div className="cfg-two compact">
              <div className="cfg-control-group">
                <label htmlFor="cfg-color">{text.color}</label>
                <div className="cfg-color-row">
                  <input id="cfg-color" type="color" value={baseColor} onChange={e => setBaseColor(e.target.value)} />
                  <input type="text" value={baseColor.toUpperCase()} onChange={e => /^#[0-9a-f]{6}$/i.test(e.target.value) && setBaseColor(e.target.value)} aria-label={text.color} />
                </div>
              </div>
              <div className="cfg-control-group">
                <label htmlFor="cfg-qty">{text.quantity}</label>
                <input id="cfg-qty" type="number" min="1000" step="1000" value={quantity} onChange={e => setQuantity(e.target.value)} />
              </div>
            </div>

            <div className="cfg-control-group artwork">
              <label>{text.artwork}</label>
              <label className="cfg-upload">
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={onUpload} />
                <span>{logoSrc ? text.replace : text.upload}</span>
                <small>{fileName || text.noFile}</small>
              </label>
              <input
                className="cfg-brand-text"
                type="text"
                value={brandText}
                onChange={e => setBrandText(e.target.value)}
                maxLength={24}
                placeholder="Optional brand text"
                aria-label="Optional brand text"
              />
            </div>

            <div className="cfg-control-group">
              <label>{text.printMode}</label>
              <div className="cfg-segment">
                {['front', 'wrap', 'full'].map(item => (
                  <button type="button" key={item} className={mode === item ? 'active' : ''} onClick={() => setMode(item)}>
                    {text[item]}
                  </button>
                ))}
              </div>
              <p className="cfg-safe-note">{text.safe}</p>
            </div>

            <div className="cfg-slider-list">
              <label>
                <span>{text.scale}<b>{scale}%</b></span>
                <input type="range" min="40" max="220" value={scale} onChange={e => setScale(Number(e.target.value))} />
              </label>
              <label>
                <span>{text.x}<b>{x}</b></span>
                <input type="range" min="-70" max="70" value={x} onChange={e => setX(Number(e.target.value))} />
              </label>
              <label>
                <span>{text.y}<b>{y}</b></span>
                <input type="range" min="-65" max="65" value={y} onChange={e => setY(Number(e.target.value))} />
              </label>
              <label>
                <span>{text.rotation}<b>{rotation}°</b></span>
                <input type="range" min="-180" max="180" value={rotation} onChange={e => setRotation(Number(e.target.value))} />
              </label>
            </div>

            <button type="button" className="cfg-reset" onClick={resetArtwork}>{text.reset}</button>
          </aside>

          <div className="cfg-workspace">
            <div className="cfg-view-tabs">
              <button type="button" className={view === '3d' ? 'active' : ''} onClick={() => setView('3d')}>{text.view3d}</button>
              <button type="button" className={view === 'flat' ? 'active' : ''} onClick={() => setView('flat')}>{text.viewFlat}</button>
            </div>

            <div className="cfg-preview-card">
              <div className="cfg-preview-meta">
                <div>
                  <span>{productName}</span>
                  <strong>{size.label}</strong>
                </div>
                <div>
                  <span>{pkg.material}</span>
                  <strong>{compatibleLids.length ? lid : finishName}</strong>
                </div>
              </div>

              {view === '3d'
                ? <Preview3D config={config} text={text} />
                : <FlatPreview pkg={pkg} size={size} logoSrc={logoSrc} baseColor={baseColor} mode={mode} scale={scale} x={x} y={y} rotation={rotation} brandText={brandText} text={text} />}
            </div>

            <div className="cfg-summary">
              <div>
                <span>{text.brief}</span>
                <strong>{Number(quantity || 0).toLocaleString('en-US')} pcs · {productName}</strong>
                <small>{text.moq}</small>
              </div>
              <Link to={to('') + '#inquiry'} className="btn wine" onClick={saveForQuote}>
                {saved ? text.copied : text.quote} <span className="arr">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
