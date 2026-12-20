import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../lib/seo.jsx';
import { useLang, useLocalizedPath } from '../lib/i18n.jsx';
import {
  FINISHES,
  PACKAGE_GROUPS,
  PACKAGES,
  compatibleLids,
  getFinish,
  getMaterial,
  getPackage,
  localLabel
} from '../configurator/catalog.js';
import DielinePreview from '../configurator/DielinePreview.jsx';
import { mountPackagingScene } from '../configurator/scene.js';
import { cupDiameters, thicknessLimits, resolveCupSize } from '../configurator/cup-dimensions.js';
import '../styles/configurator.css';
import '../styles/configurator-next.css';

const STUDIO = {
  en: { catalogue: 'Packaging catalogue', brief: 'Start with a written brief', specimen: 'Current specimen', visual: 'Concept workspace', controls: 'Product specification' },
  ru: { catalogue: 'Каталог упаковки', brief: 'Описать задачу', specimen: 'Выбранный образец', visual: 'Конструктор упаковки', controls: 'Параметры изделия' },
  uz: { catalogue: 'Qadoqlar katalogi', brief: 'Talablarni yozib yuborish', specimen: 'Tanlangan namuna', visual: 'Qadoq dizayn ustaxonasi', controls: 'Mahsulot parametrlari' },
};

const COPY = {
  en: {
    settingsMenu: 'Configure package', settingsDone: 'Done · view package',
    cupDimensions: 'Cup dimensions', rimWidth: 'Rim diameter / width', wallThickness: 'Wall thickness',
    estimatedCapacity: 'Estimated brimful capacity', dimensionReset: 'Reset dimensions',
    dimensionNote: 'Preview limits; final thickness, strength and lid fit are confirmed with the factory. Thickness alone is not a quality grade.',
    dimensionsHelp: 'About these limits',
    dimensionDetail: 'Rim choices follow catalogue sizes. Wall-thickness ranges are design limits, not international certification. Food-contact compliance requires material and migration-test documentation.',
    thicknessUnit: 'Wall', dimensionsChanged: 'Width changes capacity; the preview recalculates it.',

    quality: 'Preview quality', studio: 'Studio', ultra: 'Ultra', smooth: 'Smooth',
    background: 'Background', studioBackground: 'Light studio', slateBackground: 'Dark studio', gridBackground: 'Transparency grid',
    expand: 'Expand preview', collapse: 'Close expanded preview', download: 'Save PNG', retry: 'Retry 3D',
    moveArt: "Move artwork",
    panSheet: "Pan sheet",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    fitView: "Fit view",
    rotateArt: "Rotate artwork",
    safeLock: "Keep artwork inside safe area",
    unsafeWarning: "Advanced placement: artwork outside the safe area may be trimmed or unprintable.",
    cameraFront: "Front",
    cameraSide: "Side",
    cameraTop: "Top",
    inspectionHint: "Drag to orbit · right-drag to pan · scroll/pinch to zoom · double-click a detail to focus",

    kicker: 'Interactive packaging studio',
    title: 'Preview packaging',
    accent: 'before production.',
    sub: 'Your packaging, in your design. Choose a shape, upload your artwork and explore every detail in 3D.',
    packageFamily: 'Category',
    packageType: 'Package type',
    size: 'Size / calibre',
    material: 'Material',
    lid: 'Lids by rim diameter',
    lidColor: 'Lid colour',
    noLid: 'No lid',
    finish: 'Surface finish',
    printProcess: 'Print process',
    baseColor: 'Base / material colour',
    quantity: 'Quantity',
    artwork: 'Artwork',
    upload: 'Upload logo or design',
    replace: 'Replace artwork',
    noFile: 'PNG, JPG, WebP or SVG',
    brandText: 'Optional brand text',
    printMode: 'Artwork coverage',
    front: 'Front',
    wrap: 'Wrap / multi-side',
    full: 'Full coverage',
    scale: 'Artwork scale',
    x: 'Horizontal position',
    y: 'Vertical position',
    rotation: 'Rotation',
    guides: 'Show print-safe guides in 3D',
    view3d: '3D mockup',
    flatView: 'Manufacturing view',
    drag: 'Drag to rotate · wheel to zoom',
    reset: 'Reset artwork',
    quote: 'Use this configuration for a quote',
    copied: 'Configuration saved',
    moq: 'Production MOQ normally starts from 10,000 pcs.',
    brief: 'Configuration summary',
    rendererLoading: 'Rendering package…',
    rendererFallback: '3D renderer could not load. The manufacturing view is still available.',
    cutLine: 'Cut',
    foldLine: 'Fold',
    safeLine: 'Safe print',
    bleedLine: 'Bleed',
    geometryBlank: 'Geometry-derived cup blank',
    unwrappedPrint: 'Unwrapped direct-print surface',
    labelTemplate: 'Bottle print / label surface',
    cartonNet: 'Folding-carton construction',
    taperedNet: 'Tapered carton construction',
    trayNet: 'Tray-style carton construction',
    clamshellNet: 'Hinged clamshell construction',
    pizzaNet: 'Pizza-box construction',
    sleeveNet: 'Sleeve construction',
    bagSheet: 'Bag converting sheet',
    pouchSheet: 'Front / back / bottom gusset',
    carrierNet: 'Carrier cut plan',
    holderNet: 'Corrugated holder cut plan',
    mouldTool: 'Moulded-fibre tool layout',
    noDielinePulp: 'Moulded pulp is formed in a mould; it does not use a paper dieline.',
    manufacturingTool: 'Manufacturing tool preview',
    geometryPreview: 'Geometry-based preview',
    flatNote: 'This preview follows the selected dimensions and construction logic, but it is not a factory-certified dieline. Before printing, SKLV replaces it with the exact supplier tooling file, bleed and locking-tab geometry.',
    pulpNote: 'Moulded fibre is thermoformed/pressed in tooling. Final cavity, draft angles and bridges come from the factory mould drawing rather than a paper cut file.',
    printNote: 'Artwork is clipped to the package-specific printable zone. Large logos and full designs stay inside the safe print area instead of overflowing onto rims, seals or glue areas.',
    selected: 'Selected',
    options: 'package formats',
    seoTitle: '3D Packaging Configurator | SKLV',
    seoDesc: 'Preview branded cups, bowls, boxes, bags, pouches and holders in higher-fidelity 3D with package-specific print zones and manufacturing views.'
  },
  ru: {
    settingsMenu: 'Настроить упаковку', settingsDone: 'Готово · посмотреть упаковку',
    cupDimensions: 'Размеры стакана', rimWidth: 'Диаметр горловины / ширина', wallThickness: 'Толщина стенки',
    estimatedCapacity: 'Расчётный объём до края', dimensionReset: 'Сбросить размеры',
    dimensionNote: 'Пределы для макета. Толщину, прочность и посадку крышки подтверждает завод. Толщина сама по себе не определяет качество.',
    dimensionsHelp: 'Об ограничениях',
    dimensionDetail: 'Диаметры взяты из каталога. Диапазоны толщины — ограничения макета, а не международная сертификация. Пищевую безопасность подтверждают документы на материал и миграционные испытания.',
    thicknessUnit: 'Стенка', dimensionsChanged: 'При изменении ширины объём пересчитывается.',

    quality: 'Качество', studio: 'Студия', ultra: 'Ультра', smooth: 'Плавно',
    background: 'Фон', studioBackground: 'Светлая студия', slateBackground: 'Тёмная студия', gridBackground: 'Сетка прозрачности',
    expand: 'На весь экран', collapse: 'Закрыть полный экран', download: 'Сохранить PNG', retry: 'Повторить 3D',
    moveArt: "Двигать макет",
    panSheet: "Двигать лист",
    zoomIn: "Приблизить",
    zoomOut: "Отдалить",
    fitView: "Вписать",
    rotateArt: "Повернуть макет",
    safeLock: "Ограничить безопасной зоной",
    unsafeWarning: "Свободное размещение: макет за безопасной зоной может быть обрезан или недоступен для печати.",
    cameraFront: "Спереди",
    cameraSide: "Сбоку",
    cameraTop: "Сверху",
    inspectionHint: "Вращение: перетаскивание · панорама: правая кнопка · масштаб: колесо/жест · фокус: двойной щелчок",

    kicker: 'Интерактивная студия упаковки',
    title: 'Посмотрите упаковку',
    accent: 'до производства.',
    sub: 'Ваша упаковка с вашим дизайном. Выберите форму, загрузите макет и рассмотрите каждую деталь в 3D.',
    packageFamily: 'Категория',
    packageType: 'Тип упаковки',
    size: 'Размер / калибр',
    material: 'Материал',
    lid: 'Крышки по диаметру',
    lidColor: 'Цвет крышки',
    noLid: 'Без крышки',
    finish: 'Покрытие',
    printProcess: 'Способ печати',
    baseColor: 'Цвет материала',
    quantity: 'Тираж',
    artwork: 'Макет',
    upload: 'Загрузить логотип или дизайн',
    replace: 'Заменить макет',
    noFile: 'PNG, JPG, WebP или SVG',
    brandText: 'Дополнительный текст бренда',
    printMode: 'Охват макета',
    front: 'Спереди',
    wrap: 'Обёртка / несколько сторон',
    full: 'Полное покрытие',
    scale: 'Масштаб макета',
    x: 'По горизонтали',
    y: 'По вертикали',
    rotation: 'Поворот',
    guides: 'Показать безопасную зону печати в 3D',
    view3d: '3D-мокап',
    flatView: 'Производственный вид',
    drag: 'Тяните для вращения · колесо для масштаба',
    reset: 'Сбросить макет',
    quote: 'Использовать для расчёта',
    copied: 'Конфигурация сохранена',
    moq: 'Производственный MOQ обычно начинается от 10 000 шт.',
    brief: 'Сводка конфигурации',
    rendererLoading: 'Рендерим упаковку…',
    rendererFallback: '3D-рендерер не загрузился. Производственный вид доступен.',
    cutLine: 'Рез',
    foldLine: 'Биговка',
    safeLine: 'Безопасная зона',
    bleedLine: 'Вылет',
    geometryBlank: 'Развёртка стакана по геометрии',
    unwrappedPrint: 'Развёрнутая поверхность прямой печати',
    labelTemplate: 'Поверхность печати / этикетки',
    cartonNet: 'Конструкция складной коробки',
    taperedNet: 'Конструкция конусной коробки',
    trayNet: 'Конструкция лотка',
    clamshellNet: 'Конструкция clamshell',
    pizzaNet: 'Конструкция коробки для пиццы',
    sleeveNet: 'Конструкция обечайки',
    bagSheet: 'Лист для производства пакета',
    pouchSheet: 'Лицевая / задняя / донная складка',
    carrierNet: 'Крой держателя',
    holderNet: 'Крой гофро-холдера',
    mouldTool: 'Схема формы для целлюлозы',
    noDielinePulp: 'Литая целлюлоза формуется в пресс-форме и не имеет бумажной высечки.',
    manufacturingTool: 'Предпросмотр производственной формы',
    geometryPreview: 'Геометрически рассчитанный вид',
    flatNote: 'Вид построен по выбранным размерам и типу конструкции, но это не сертифицированный фабричный dieline. Перед печатью SKLV заменяет его точным файлом завода с вылетами, замками и технологическими допусками.',
    pulpNote: 'Литая целлюлоза формуется в оснастке. Финальные уклоны, перемычки и полости задаются чертежом пресс-формы завода.',
    printNote: 'Макет обрезается по зоне печати конкретной упаковки. Крупные логотипы и full-print не заходят на бортики, швы, запайку и клеевые зоны.',
    selected: 'Выбрано',
    options: 'форматов упаковки',
    seoTitle: '3D-конфигуратор упаковки | SKLV',
    seoDesc: '3D-примерка дизайна на стаканы, боулы, коробки, пакеты, паучи и холдеры с корректными зонами печати и производственными видами.'
  },
  uz: {
    settingsMenu: 'Qadoqni sozlash', settingsDone: 'Tayyor · qadoqni ko‘rish',
    cupDimensions: 'Stakan o‘lchamlari', rimWidth: 'Og‘iz diametri / kenglik', wallThickness: 'Devor qalinligi',
    estimatedCapacity: 'Chetigacha hisoblangan hajm', dimensionReset: 'O‘lchamlarni tiklash',
    dimensionNote: 'Maket chegaralari. Yakuniy qalinlik, mustahkamlik va qopqoq mosligini zavod tasdiqlaydi. Qalinlikning o‘zi sifat darajasi emas.',
    dimensionsHelp: 'Chegaralar haqida',
    dimensionDetail: 'Diametrlar katalog o‘lchamlariga asoslangan. Qalinlik diapazoni maket chegarasi, xalqaro sertifikat emas. Oziq-ovqatga moslik material hujjatlari va migratsiya sinovlari bilan tasdiqlanadi.',
    thicknessUnit: 'Devor', dimensionsChanged: 'Kenglik o‘zgarsa, hajm qayta hisoblanadi.',

    quality: 'Sifat', studio: 'Studiya', ultra: 'Ultra', smooth: 'Ravon',
    background: 'Fon', studioBackground: 'Yorug‘ studiya', slateBackground: 'Qorong‘i studiya', gridBackground: 'Shaffoflik to‘ri',
    expand: 'Kengaytirish', collapse: 'Kengaytirilgan ko‘rinishni yopish', download: 'PNG saqlash', retry: '3D qayta urinish',
    moveArt: "Dizaynni surish",
    panSheet: "Varaqni surish",
    zoomIn: "Yaqinlashtirish",
    zoomOut: "Uzoqlashtirish",
    fitView: "Sig‘dirish",
    rotateArt: "Dizaynni burish",
    safeLock: "Xavfsiz bosma zonasida saqlash",
    unsafeWarning: "Erkin joylashuv: xavfsiz zonadan tashqaridagi dizayn kesilishi yoki bosilmasligi mumkin.",
    cameraFront: "Old",
    cameraSide: "Yon",
    cameraTop: "Tepa",
    inspectionHint: "Aylantirish: suring · siljitish: o‘ng tugma · masshtab: g‘ildirak/ikki barmoq · fokus: ikki marta bosing",

    kicker: 'Interaktiv qadoqlash studiyasi',
    title: 'Qadoqni ishlab chiqarishdan',
    accent: 'oldin ko‘ring.',
    sub: 'Haqiqiy qadoq turi, material, qopqoq va bosma usulini tanlang. Dizaynni yuklab, yaxshilangan 3D mockup va geometriya asosidagi ishlab chiqarish yoyilmasini tekshiring.',
    packageFamily: 'Kategoriya',
    packageType: 'Qadoq turi',
    size: 'O‘lcham / kalibr',
    material: 'Material',
    lid: 'Diametrga mos qopqoqlar',
    lidColor: 'Qopqoq rangi',
    noLid: 'Qopqoqsiz',
    finish: 'Qoplama',
    printProcess: 'Bosma usuli',
    baseColor: 'Material rangi',
    quantity: 'Tiraj',
    artwork: 'Dizayn',
    upload: 'Logotip yoki dizayn yuklash',
    replace: 'Dizaynni almashtirish',
    noFile: 'PNG, JPG, WebP yoki SVG',
    brandText: 'Qo‘shimcha brend matni',
    printMode: 'Dizayn qamrovi',
    front: 'Old tomoni',
    wrap: 'Aylana / ko‘p tomon',
    full: 'To‘liq qoplama',
    scale: 'Dizayn masshtabi',
    x: 'Gorizontal joylashuv',
    y: 'Vertikal joylashuv',
    rotation: 'Burilish',
    guides: '3D da xavfsiz bosma zonasini ko‘rsatish',
    view3d: '3D mockup',
    flatView: 'Ishlab chiqarish ko‘rinishi',
    drag: 'Aylantirish uchun torting · yaqinlashtirish uchun g‘ildirak',
    reset: 'Dizaynni tiklash',
    quote: 'Shu konfiguratsiya bo‘yicha narx olish',
    copied: 'Konfiguratsiya saqlandi',
    moq: 'Ishlab chiqarish MOQ odatda 10 000 donadan boshlanadi.',
    brief: 'Konfiguratsiya xulosasi',
    rendererLoading: 'Qadoq render qilinmoqda…',
    rendererFallback: '3D renderer yuklanmadi. Ishlab chiqarish ko‘rinishi mavjud.',
    cutLine: 'Kesish',
    foldLine: 'Buklash',
    safeLine: 'Xavfsiz bosma',
    bleedLine: 'Bleed',
    geometryBlank: 'Geometriya asosidagi stakan yoyilmasi',
    unwrappedPrint: 'Yoyilgan direct-print yuzasi',
    labelTemplate: 'Butilka bosma / etiketka yuzasi',
    cartonNet: 'Buklanadigan quti konstruktsiyasi',
    taperedNet: 'Konusli quti konstruktsiyasi',
    trayNet: 'Tray quti konstruktsiyasi',
    clamshellNet: 'Clamshell konstruktsiyasi',
    pizzaNet: 'Pizza qutisi konstruktsiyasi',
    sleeveNet: 'Sleeve konstruktsiyasi',
    bagSheet: 'Paket ishlab chiqarish listi',
    pouchSheet: 'Old / orqa / pastki gusset',
    carrierNet: 'Holder kesim rejasi',
    holderNet: 'Gofra holder kesim rejasi',
    mouldTool: 'Qoliplangan tola tooling rejasi',
    noDielinePulp: 'Qoliplangan sellyuloza press-qolipda tayyorlanadi va qog‘oz dieline ishlatmaydi.',
    manufacturingTool: 'Ishlab chiqarish qolipi preview',
    geometryPreview: 'Geometriya asosidagi preview',
    flatNote: 'Bu ko‘rinish tanlangan o‘lcham va konstruktsiya asosida quriladi, lekin fabrika tasdiqlagan yakuniy dieline emas. Bosmadan oldin SKLV uni zavodning aniq tooling fayli, bleed va qulflash geometriyasi bilan almashtiradi.',
    pulpNote: 'Qoliplangan sellyuloza tooling yordamida shakllantiriladi. Yakuniy draft burchaklari va ko‘priklar zavod qolip chizmasidan olinadi.',
    printNote: 'Dizayn qadoqning real bosma zonasida kesiladi. Katta logotip va full-print bordyur, chok, seal yoki yelim zonasiga chiqib ketmaydi.',
    selected: 'Tanlangan',
    options: 'qadoq formati',
    seoTitle: '3D qadoqlash konfiguratori | SKLV',
    seoDesc: 'Stakan, bowl, quti, paket, pouch va holderlarda dizaynni yuqori sifatli 3D ko‘ring va ishlab chiqarish ko‘rinishini tekshiring.'
  }
};

function useThrottledValue(value, interval = 42) {
  const [throttled, setThrottled] = useState(value);
  const latestRef = useRef(value);
  const timerRef = useRef(null);

  useEffect(() => {
    latestRef.current = value;
    if (timerRef.current) return;

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setThrottled(latestRef.current);
    }, interval);
  }, [value, interval]);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  return throttled;
}

function Preview3D({ config: requestedConfig, text, quality, setQuality, background, setBackground }) {
  const config = useThrottledValue(requestedConfig, 100);
  const mountRef = useRef(null);
  const controllerRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const [expanded, setExpanded] = useState(false);
  const [retry, setRetry] = useState(0);
  const wrapRef = useRef(null);
  const expandButtonRef = useRef(null);
  const renderSettings = useRef({quality, background});
  renderSettings.current = {quality, background};

  useEffect(() => {
    if (!expanded) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const previousFocus = document.activeElement;
    const onKey = event => {
      if (event.key === 'Escape') setExpanded(false);
      if (event.key !== 'Tab') return;
      const elements = [...wrapRef.current.querySelectorAll('button:not(:disabled),select:not(:disabled),[tabindex="0"]')];
      const first = elements[0], last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    expandButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
      previousFocus?.focus?.();
    };
  }, [expanded]);
  useEffect(() => { controllerRef.current?.setQuality?.(quality); }, [quality]);
  useEffect(() => { controllerRef.current?.setBackground?.(background); }, [background]);
  const appearanceConfig = useThrottledValue(config, 42);
  const latestConfigRef = useRef(config);
  latestConfigRef.current = config;

  const structuralKey = [
    config.pkg.id,
    config.size.id, config.size.top, config.size.bottom, config.size.height, config.size.wallThicknessMm,
    config.material.id,
    config.lid?.id || 'no-lid',
    config.finish.id,
    config.printProcess?.id || 'no-print-process',
    config.mode,
    config.showGuides ? 'guides' : 'no-guides', retry
  ].join('|');

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let active = true;
    const abort = new AbortController();
    setStatus('loading');

    mountPackagingScene({
      mount,
      signal: abort.signal,
      config: {...config, ...renderSettings.current},
      onStatus: next => { if (active) setStatus(next); }
    }).then(controller => {
      if (!active) {
        controller?.destroy?.();
        return;
      }
      controllerRef.current = controller;
      controller?.setQuality?.(renderSettings.current.quality);
      controller?.setBackground?.(renderSettings.current.background);
      controller?.updateAppearance?.(latestConfigRef.current);
    });

    return () => {
      active = false;
      abort.abort();
      controllerRef.current?.destroy?.();
      controllerRef.current = null;
    };
  }, [structuralKey]);

  useEffect(() => {
    controllerRef.current?.updateAppearance?.(appearanceConfig);
  }, [
    appearanceConfig.baseColor,
    appearanceConfig.lidColor,
    appearanceConfig.logoSrc,
    appearanceConfig.brandText,
    appearanceConfig.scale,
    appearanceConfig.x,
    appearanceConfig.y,
    appearanceConfig.rotation,
    appearanceConfig.safeLock
  ]);

  return (
    <div ref={wrapRef} className={`cfg-three-wrap${expanded ? ' cfg-expanded' : ''}`} role={expanded ? 'dialog' : undefined} aria-modal={expanded || undefined} aria-label={expanded ? text.view3d : undefined}>
      <div className="cfg-studio-toolbar">
        <label className="cfg-desktop-preview-setting">{text.quality}<select value={quality} onChange={event => {setQuality(event.target.value);controllerRef.current?.setQuality?.(event.target.value);}}>
          {['smooth','studio','ultra'].map(value => <option key={value} value={value}>{text[value]}</option>)}
        </select></label>
        <label className="cfg-desktop-preview-setting">{text.background}<select value={background} onChange={event => {setBackground(event.target.value);controllerRef.current?.setBackground?.(event.target.value);}}>
          <option value="studio">{text.studioBackground}</option><option value="slate">{text.slateBackground}</option><option value="grid">{text.gridBackground}</option>
        </select></label>
        <button type="button" disabled={status !== 'ready'} onClick={() => controllerRef.current?.exportPNG?.()}>{text.download}</button>
        <button ref={expandButtonRef} type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? text.collapse : text.expand}</button>
      </div>
      <div className="cfg-render-viewport">
        <div ref={mountRef} className="cfg-three-stage" />
        {status === 'loading' && <div className="cfg-render-state" role="status">{text.rendererLoading}</div>}
        {status === 'error' && <div className="cfg-render-state error" role="status">{text.rendererFallback}<button type="button" onClick={() => setRetry(value => value + 1)}>{text.retry}</button></div>}
      </div>
      <div className="cfg-inspect-toolbar cfg-camera-tools" aria-label={text.view3d}>
        {[['front',text.cameraFront],['side',text.cameraSide],['top',text.cameraTop],['reset',text.fitView]].map(([id,label])=><button key={id} type="button" disabled={status !== 'ready'} onClick={()=>controllerRef.current?.inspect?.(id)}>{label}</button>)}
      </div>
      <div className="cfg-orbit-hint">{text.inspectionHint}</div>
    </div>
  );
}

function OptionLabel({ title, value }) {
  return (
    <div className="cfg-meta-chip">
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default function Configurator() {
  const { lang } = useLang();
  const to = useLocalizedPath();
  const text = COPY[lang] || COPY.en;

  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsMenuRef = useRef(null);
  const settingsButtonRef = useRef(null);
  const [quality, setQuality] = useState('studio');
  const [background, setBackground] = useState('studio');
  const closeSettings = () => {
    setSettingsOpen(false);
    settingsButtonRef.current?.focus({preventScroll:true});
  };
  useEffect(() => {
    const smallScreen = window.matchMedia('(max-width: 1120px)');
    const updateAvailableHeight = () => {
      const button = settingsButtonRef.current;
      if (!button || !smallScreen.matches) return;
      const viewport = window.visualViewport;
      const bottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
      settingsMenuRef.current?.style.setProperty('--cfg-settings-available', `${Math.max(100, bottom - button.getBoundingClientRect().bottom - 20)}px`);
    };
    const onResize = () => { if (!smallScreen.matches) setSettingsOpen(false); updateAvailableHeight(); };
    const onOutside = event => {
      if (smallScreen.matches && !settingsMenuRef.current?.contains(event.target)) setSettingsOpen(false);
    };
    smallScreen.addEventListener('change', onResize);
    if (settingsOpen) {
      updateAvailableHeight();
      document.addEventListener('pointerdown', onOutside);
      window.addEventListener('scroll', updateAvailableHeight, {passive:true});
      window.addEventListener('resize', updateAvailableHeight);
      window.visualViewport?.addEventListener('resize', updateAvailableHeight);
      window.visualViewport?.addEventListener('scroll', updateAvailableHeight);
    }
    return () => {
      smallScreen.removeEventListener('change', onResize);
      document.removeEventListener('pointerdown', onOutside);
      window.removeEventListener('scroll', updateAvailableHeight);
      window.removeEventListener('resize', updateAvailableHeight);
      window.visualViewport?.removeEventListener('resize', updateAvailableHeight);
      window.visualViewport?.removeEventListener('scroll', updateAvailableHeight);
    };
  }, [settingsOpen]);

  const [groupId, setGroupId] = useState('cups');
  const groupPackages = useMemo(() => PACKAGES.filter(item => item.group === groupId), [groupId]);
  const [packageId, setPackageId] = useState(groupPackages[0]?.id || PACKAGES[0].id);
  const pkg = useMemo(() => getPackage(packageId), [packageId]);

  const [sizeId, setSizeId] = useState(pkg.sizes[0].id);
  const baseSize = useMemo(() => pkg.sizes.find(item => item.id === sizeId) || pkg.sizes[0], [pkg, sizeId]);

  const [materialId, setMaterialId] = useState(pkg.defaultMaterial || pkg.materials[0].id);
  const material = useMemo(() => getMaterial(pkg, materialId), [pkg, materialId]);
  const [cupEdits, setCupEdits] = useState({});
  const dimensionKey = `${pkg.id}:${baseSize.id}`;
  const currentEdits = cupEdits.key === dimensionKey ? cupEdits : {};
  const thicknessRange = thicknessLimits(material);
  const size = useMemo(() => resolveCupSize(pkg, baseSize, currentEdits.diameter, material,
    currentEdits.materialId === material.id ? currentEdits.thickness : undefined),
    [pkg,baseSize,currentEdits.diameter,currentEdits.thickness,currentEdits.materialId,material]);
  const diameters = useMemo(() => cupDiameters(pkg,baseSize),[pkg,baseSize]);
  const updateDimensions = next => setCupEdits({key:dimensionKey, materialId:material.id, diameter:size.top, thickness:size.wallThicknessMm, ...next});


  const [finishId, setFinishId] = useState('satin');
  const availableFinishes = useMemo(() => {
    const type = material.type || '';
    if (type === 'pulp') return FINISHES.filter(item => item.id === 'matte');
    if (type === 'corrugated' || type === 'kraft') return FINISHES.filter(item => ['matte', 'satin'].includes(item.id));
    if (type.includes('plastic') || type === 'film') return FINISHES.filter(item => item.id !== 'soft-touch');
    return FINISHES;
  }, [material.type]);
  const finish = useMemo(
    () => availableFinishes.find(item => item.id === finishId) || availableFinishes[0] || getFinish(finishId),
    [availableFinishes, finishId]
  );

  const lids = useMemo(() => compatibleLids(pkg, size), [pkg, size]);
  const [lidId, setLidId] = useState('');
  const lid = useMemo(() => lids.find(item => item.id === lidId) || null, [lids, lidId]);
  const [lidColor, setLidColor] = useState('clear');

  const processes = pkg.print?.processes || [];
  const [printProcessId, setPrintProcessId] = useState(processes[0]?.id || '');
  const printProcess = useMemo(
    () => processes.find(item => item.id === printProcessId) || processes[0] || null,
    [processes, printProcessId]
  );

  const [baseColor, setBaseColor] = useState(material.color || '#f4efe8');
  const [quantity, setQuantity] = useState(10000);
  const [logoSrc, setLogoSrc] = useState('');
  const [fileName, setFileName] = useState('');
  const [brandText, setBrandText] = useState('');
  const [mode, setMode] = useState('front');
  const [scale, setScale] = useState(100);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [safeLock,setSafeLock]=useState(true);
  const [showGuides, setShowGuides] = useState(false);
  const [view, setView] = useState('3d');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const available = PACKAGES.filter(item => item.group === groupId);
    if (!available.some(item => item.id === packageId)) setPackageId(available[0]?.id || PACKAGES[0].id);
  }, [groupId, packageId]);

  useEffect(() => {
    setSizeId(pkg.sizes[0].id);
    setMaterialId(pkg.defaultMaterial || pkg.materials[0].id);
    setFinishId(pkg.materials[0]?.type?.includes('plastic') ? 'gloss' : 'satin');
    setPrintProcessId(pkg.print?.processes?.[0]?.id || '');
    setMode('front');
    setScale(100);
    setX(0);
    setY(0);
    setRotation(0);
  }, [pkg.id]);

  useEffect(() => {
    const nextMaterial = getMaterial(pkg, materialId);
    setBaseColor(nextMaterial.color || '#f4efe8');
  }, [materialId, pkg]);

  useEffect(() => {
    if (!availableFinishes.some(item => item.id === finishId)) {
      setFinishId(availableFinishes[0]?.id || 'matte');
    }
  }, [availableFinishes, finishId]);

  useEffect(() => {
    if (pkg.requiresLid) {
      if (!lids.some(item => item.id === lidId)) setLidId(lids[0]?.id || '');
      return;
    }
    if (!lids.some(item => item.id === lidId)) setLidId('');
  }, [lids, lidId, pkg.requiresLid]);

  useEffect(() => {
    if (!lid) return;
    const choices = lid.colors || ['clear'];
    if (!choices.includes(lidColor)) setLidColor(choices[0]);
  }, [lid, lidColor]);

  const onUpload = event => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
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

  const config = useMemo(() => ({
    lang,
    pkg,
    size,
    material,
    finish,
    lid,
    lidColor,
    printProcess,
    baseColor,
    logoSrc,
    fileName,
    brandText,
    mode,
    scale,
    x,
    y,
    rotation,
    showGuides, safeLock
  }), [
    lang, pkg, size, material, finish, lid, lidColor, printProcess, baseColor,
    logoSrc, fileName, brandText, mode, scale, x, y, rotation, showGuides, safeLock
  ]);

  const studio = STUDIO[lang] || STUDIO.en;
  const productName = localLabel(pkg, lang);
  const materialName = localLabel(material, lang);
  const finishName = localLabel(finish, lang);
  const processName = printProcess ? localLabel(printProcess, lang) : '—';

  const brief = [
    'SKLV configurator v2',
    text.packageType + ': ' + productName,
    text.size + ': ' + size.label,
    text.material + ': ' + materialName,
    pkg.model === 'cup' ? `${text.cupDimensions}: Ø${size.top} × H${size.height} mm; ${text.wallThickness}: ${size.wallThicknessMm.toFixed(2)} mm; ${text.estimatedCapacity}: ≈${size.estimatedVolumeMl} ml` : '',
    pkg.model === 'cup' ? text.dimensionNote : '',
    lid ? text.lid + ': ' + lid.label : '',
    lid ? text.lidColor + ': ' + lidColor : '',
    text.finish + ': ' + finishName,
    text.printProcess + ': ' + processName,
    text.baseColor + ': ' + baseColor,
    text.quantity + ': ' + Number(quantity || 0).toLocaleString('en-US') + ' pcs',
    text.printMode + ': ' + text[mode],
    fileName ? text.artwork + ': ' + fileName : text.artwork + ': not uploaded',
    brandText ? 'Brand text: ' + brandText : ''
  ].filter(Boolean).join('\n');

  const saveForQuote = () => {
    try {
      localStorage.setItem('sklv-configurator-brief', JSON.stringify({
        brief,
        quantity: String(quantity || ''),
        packageId,
        fileName,
        cupDimensions: pkg.model === 'cup' ? {top:size.top,bottom:size.bottom,height:size.height,wallThicknessMm:size.wallThicknessMm,estimatedVolumeMl:size.estimatedVolumeMl} : null
      }));
    } catch { /* storage can be unavailable in private mode */ }
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  return (
    <main className="cfg-page cfg-next">
      <Seo title={text.seoTitle} description={text.seoDesc} lang={lang} />

      <section className="cfg-hero">
        <div className="wrap">
          <div className="cfg-intro">
            <p className="cfg-technical">{text.kicker}</p>
            <h1 className="display">{text.title} <span>{text.accent}</span></h1>
            <p className="lead">{text.sub}</p>
            <div className="cfg-hero-links">
              <a href="#packaging-workspace" onClick={event => {
                event.preventDefault();
                document.getElementById('packaging-workspace')?.focus({ preventScroll: true });
                document.getElementById('packaging-workspace')?.scrollIntoView({ block: 'start' });
              }}>{studio.visual}</a>
              <Link to={to('products')}>{studio.catalogue}</Link>
            </div>
          </div>
          <div className="cfg-hero-specimen">
            <div className="cfg-specimen-art" aria-hidden="true"><svg viewBox="0 0 260 200" fill="none">
              <path d="M36 28H224M36 169H224M57 12V187M203 12V187M132 10V190" stroke="currentColor" opacity=".33" strokeDasharray="3 6"/>
              <path d="M75 53L91 145C94 158 103 163 130 163C157 163 166 158 169 145L185 53M75 53C75 43 99 36 130 36C161 36 185 43 185 53C185 63 161 70 130 70C99 70 75 63 75 53ZM83 99C102 111 161 111 177 99M91 144C114 152 147 152 169 144" stroke="currentColor" strokeWidth="1.6"/>
              <path d="M57 30L63 26M57 30L63 34M203 30L197 26M203 30L197 34M222 53L218 59M222 53L226 59M222 163L218 157M222 163L226 157" stroke="currentColor"/>
              <circle cx="132" cy="100" r="21" stroke="currentColor" opacity=".5"/>
              <path d="M132 91V109M123 100H141" stroke="currentColor"/>
            </svg></div>
            <div className="cfg-hero-stat">
              <strong>{PACKAGES.length}</strong><span>{text.options}</span>
            </div>
          </div>
        </div>
      </section>

      <section id="packaging-workspace" tabIndex={-1} aria-label={studio.visual} className="cfg-section">
        <div className="wrap">
          <div className="cfg-shell">
            <div className="cfg-settings-menu" ref={settingsMenuRef}
              onKeyDown={event => {
                if (event.key === 'Escape' && settingsOpen) { event.preventDefault(); closeSettings(); }
              }}
              onBlur={event => {
                if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setSettingsOpen(false);
              }}>
              <button ref={settingsButtonRef} type="button" className="cfg-settings-toggle"
                aria-expanded={settingsOpen} aria-controls="cfg-settings-panel"
                onClick={() => {
                  if (!settingsOpen) settingsMenuRef.current?.scrollIntoView({block:'start',behavior:'auto'});
                  setSettingsOpen(open => !open);
                }}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  {settingsOpen ? <path d="M6 6l12 12M6 18L18 6"/> : <path d="M4 6h16M4 12h16M4 18h16"/>}
                </svg>
                <span>{text.settingsMenu}</span>
                <span className="cfg-settings-chevron" aria-hidden="true">{settingsOpen ? '−' : '+'}</span>
              </button>
              <div id="cfg-settings-panel" className={`cfg-settings-panel${settingsOpen ? ' is-open' : ''}`}>
          <div className="cfg-family-tabs" role="group" aria-label={text.packageFamily}>
            {PACKAGE_GROUPS.map(group => (
              <button
                type="button"
                key={group.id}
                className={groupId === group.id ? 'active' : ''}
                aria-pressed={groupId === group.id}
                onClick={() => setGroupId(group.id)}
              >
                {localLabel(group, lang)}
                <small>{PACKAGES.filter(item => item.group === group.id).length}</small>
              </button>
            ))}
          </div>
            <aside className="cfg-controls" aria-label={text.settingsMenu}>
              <p className="cfg-rail-title full">{studio.controls}</p>
              <div className="cfg-control-group full">
                <label>{text.packageType}</label>
                <div className="cfg-product-grid">
                  {groupPackages.map(item => (
                    <button
                      type="button"
                      key={item.id}
                      className={item.id === packageId ? 'active' : ''}
                      aria-pressed={item.id === packageId}
                      onClick={() => setPackageId(item.id)}
                    >
                      <span>{localLabel(item, lang)}</span>
                      <small>{item.sizes.length} {text.size.toLowerCase()}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="cfg-two">
                <div className="cfg-control-group">
                  <label htmlFor="cfg-size">{text.size}</label>
                  <select id="cfg-size" value={size.id} onChange={event => setSizeId(event.target.value)}>
                    {pkg.sizes.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </select>
                </div>
                <div className="cfg-control-group">
                  <label htmlFor="cfg-material">{text.material}</label>
                  <select id="cfg-material" value={material.id} onChange={event => setMaterialId(event.target.value)}>
                    {pkg.materials.map(item => <option key={item.id} value={item.id}>{localLabel(item, lang)}</option>)}
                  </select>
                </div>
              </div>

              {pkg.model === 'cup' && <fieldset className="cfg-dimensions full">
                <legend>{text.cupDimensions}</legend>
                <div className="cfg-control-group">
                  <label htmlFor="cfg-rim-width">{text.rimWidth}</label>
                  <select id="cfg-rim-width" value={size.top} onChange={event => updateDimensions({diameter:Number(event.target.value)})}>
                    {diameters.map(diameter => <option key={diameter} value={diameter}>Ø{diameter} mm</option>)}
                  </select>
                </div>
                <div className="cfg-control-group">
                  <label htmlFor="cfg-wall-thickness">{text.wallThickness} <output htmlFor="cfg-wall-thickness">{size.wallThicknessMm.toFixed(2)} mm</output></label>
                  <input id="cfg-wall-thickness" type="range" min={thicknessRange.min} max={thicknessRange.max} step={thicknessRange.step} value={size.wallThicknessMm}
                    aria-valuetext={`${size.wallThicknessMm.toFixed(2)} mm`} onChange={event => updateDimensions({thickness:Number(event.target.value)})} />
                  <div className="cfg-dimension-range"><span>{thicknessRange.min.toFixed(2)} mm</span><span>{thicknessRange.max.toFixed(2)} mm</span></div>
                </div>
                <div className="cfg-dimension-readout" aria-live="polite">
                  <strong>Ø{size.top} × H{size.height} mm</strong>
                  <span>{text.estimatedCapacity}: ≈{size.estimatedVolumeMl} ml</span>
                  <small>{text.dimensionsChanged}</small>
                </div>
                <p>{text.dimensionNote}</p>
                <details><summary>{text.dimensionsHelp}</summary><p>{text.dimensionDetail}</p></details>
                <button type="button" className="cfg-reset" onClick={() => setCupEdits({})}>{text.dimensionReset}</button>
              </fieldset>}

              <div className="cfg-two">
                <div className="cfg-control-group">
                  <label htmlFor="cfg-process">{text.printProcess}</label>
                  <select id="cfg-process" value={printProcess?.id || ''} onChange={event => setPrintProcessId(event.target.value)}>
                    {processes.map(item => <option key={item.id} value={item.id}>{localLabel(item, lang)}</option>)}
                  </select>
                </div>
                <div className="cfg-control-group">
                  <label htmlFor="cfg-finish">{text.finish}</label>
                  <select id="cfg-finish" value={finish.id} onChange={event => setFinishId(event.target.value)}>
                    {availableFinishes.map(item => <option key={item.id} value={item.id}>{localLabel(item, lang)}</option>)}
                  </select>
                </div>
              </div>

              {lids.length > 0 && (
                <div className="cfg-two">
                  <div className="cfg-control-group">
                    <label htmlFor="cfg-lid">{text.lid}</label>
                    <select id="cfg-lid" value={lid?.id || ''} onChange={event => setLidId(event.target.value)}>
                      {!pkg.requiresLid && <option value="">{text.noLid}</option>}
                      {lids.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
                    </select>
                  </div>
                  <div className="cfg-control-group">
                    <label htmlFor="cfg-lid-color">{text.lidColor}</label>
                    <select id="cfg-lid-color" value={lidColor} onChange={event => setLidColor(event.target.value)} disabled={!lid}>
                      {(lid?.colors || ['clear']).map(item => <option key={item} value={item}>{item}</option>)}
                    </select>
                  </div>
                </div>
              )}

              <div className="cfg-two compact">
                <div className="cfg-control-group">
                  <label htmlFor="cfg-color">{text.baseColor}</label>
                  <div className="cfg-color-row">
                    <input id="cfg-color" type="color" value={baseColor} onChange={event => setBaseColor(event.target.value)} />
                    <input
                      type="text"
                      value={baseColor.toUpperCase()}
                      onChange={event => /^#[0-9a-f]{6}$/i.test(event.target.value) && setBaseColor(event.target.value)}
                      aria-label={text.baseColor}
                    />
                  </div>
                </div>
                <div className="cfg-control-group">
                  <label htmlFor="cfg-qty">{text.quantity}</label>
                  <input id="cfg-qty" type="number" min="1000" step="1000" value={quantity} onChange={event => setQuantity(event.target.value)} />
                </div>
              </div>

              <div className="cfg-control-group artwork full">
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
                  onChange={event => setBrandText(event.target.value)}
                  maxLength={24}
                  placeholder={text.brandText}
                  aria-label={text.brandText}
                />
              </div>

              <div className="cfg-control-group full">
                <label>{text.printMode}</label>
                <div className="cfg-segment">
                  {['front', 'wrap', 'full'].map(item => (
                    <button type="button" key={item} className={mode === item ? 'active' : ''} aria-pressed={mode === item} onClick={() => setMode(item)}>
                      {text[item]}
                    </button>
                  ))}
                </div>
                <label className="cfg-guide-toggle"><input type="checkbox" checked={safeLock} onChange={e=>setSafeLock(e.target.checked)}/><span>{text.safeLock}</span></label>
                {!safeLock&&<p className="cfg-unsafe-warning" role="status">{text.unsafeWarning}</p>}
              </div>

              <div className="cfg-slider-list full">
                <label>
                  <span>{text.scale}<b>{scale}%</b></span>
                  <input type="range" min="35" max="230" value={scale} onChange={event => setScale(Number(event.target.value))} />
                </label>
                <label>
                  <span>{text.x}<b>{x}</b></span>
                  <input type="range" min="-250" max="250" value={x} onChange={event => setX(Number(event.target.value))} />
                </label>
                <label>
                  <span>{text.y}<b>{y}</b></span>
                  <input type="range" min="-250" max="250" value={y} onChange={event => setY(Number(event.target.value))} />
                </label>
                <label>
                  <span>{text.rotation}<b>{rotation}°</b></span>
                  <input type="range" min="-180" max="180" value={rotation} onChange={event => setRotation(Number(event.target.value))} />
                </label>
              </div>

              <label className="cfg-guide-toggle full">
                <input type="checkbox" checked={showGuides} onChange={event => setShowGuides(event.target.checked)} />
                <span>{text.guides}</span>
              </label>

              <button type="button" className="cfg-reset full" onClick={resetArtwork}>{text.reset}</button>
              <div className="cfg-two cfg-mobile-preview-settings full">
                <div className="cfg-control-group">
                  <label htmlFor="cfg-menu-quality">{text.quality}</label>
                  <select id="cfg-menu-quality" value={quality} onChange={event => setQuality(event.target.value)}>
                    {['smooth','studio','ultra'].map(value => <option key={value} value={value}>{text[value]}</option>)}
                  </select>
                </div>
                <div className="cfg-control-group">
                  <label htmlFor="cfg-menu-background">{text.background}</label>
                  <select id="cfg-menu-background" value={background} onChange={event => setBackground(event.target.value)}>
                    <option value="studio">{text.studioBackground}</option><option value="slate">{text.slateBackground}</option><option value="grid">{text.gridBackground}</option>
                  </select>
                </div>
              </div>
              <button type="button" className="cfg-settings-done full" onClick={closeSettings}>{text.settingsDone}</button>
            </aside>
              </div>
            </div>

            <div className="cfg-workspace">
              <div className="cfg-preview-switcher">
                <label className="cfg-quick-package" htmlFor="cfg-preview-package">
                  <span>{text.packageType}</span>
                  <select id="cfg-preview-package" value={packageId} onChange={event => {
                    const next = getPackage(event.target.value);
                    setGroupId(next.group);
                    setPackageId(next.id);
                  }}>
                    {PACKAGE_GROUPS.map(group => (
                      <optgroup key={group.id} label={localLabel(group, lang)}>
                        {PACKAGES.filter(item => item.group === group.id).map(item => (
                          <option key={item.id} value={item.id}>{localLabel(item, lang)}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
              <div className="cfg-view-tabs">
                <button type="button" className={view === '3d' ? 'active' : ''} aria-pressed={view === '3d'} onClick={() => setView('3d')}>{text.view3d}</button>
                <button type="button" className={view === 'flat' ? 'active' : ''} aria-pressed={view === 'flat'} onClick={() => setView('flat')}>{text.flatView}</button>
              </div>
              </div>

              <div className="cfg-preview-card">
                <div className="cfg-stage-label"><span>{studio.specimen}</span><strong>{productName}</strong></div>
                <div className="cfg-preview-meta">
                  <OptionLabel title={text.selected} value={productName} />
                  <OptionLabel title={text.material} value={materialName} />
                  <OptionLabel title={text.printProcess} value={processName} />
                </div>

                {view === '3d'
                  ? <Preview3D config={config} text={text} quality={quality} setQuality={setQuality} background={background} setBackground={setBackground} />
                  : <DielinePreview config={config} text={text} onArtworkChange={next=>{if(next.x!==undefined)setX(next.x);if(next.y!==undefined)setY(next.y);if(next.rotation!==undefined)setRotation(next.rotation);}} />}
              </div>

              <div className="cfg-summary">
                <div>
                  <span>{text.brief}</span>
                  <strong>{Number(quantity || 0).toLocaleString('en-US')} pcs · {productName}</strong>
                  <small>{size.label} · {materialName} · {processName}</small>
                  {pkg.model === 'cup' && <small>{text.wallThickness}: {size.wallThicknessMm.toFixed(2)} mm · {text.estimatedCapacity}: ≈{size.estimatedVolumeMl} ml</small>}
                  <small>{text.moq}</small>
                </div>
                <Link to={to('') + '#inquiry'} className="btn wine" onClick={saveForQuote}>
                  {saved ? text.copied : text.quote}
                </Link>
              </div>
              <Link className="cfg-text-brief" to={to('start') + '?service=packaging'}>{studio.brief}</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}


