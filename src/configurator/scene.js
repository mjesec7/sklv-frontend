const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.179.1/build/three.module.js';
let threeModulePromise;
const artworkImageCache = new Map();

function getThree() {
  if (!threeModulePromise) threeModulePromise = import(/* @vite-ignore */ THREE_URL);
  return threeModulePromise;
}

function hexInt(hex, fallback = 0xffffff) {
  const clean = String(hex || '').replace('#', '');
  const value = Number.parseInt(clean, 16);
  return Number.isFinite(value) ? value : fallback;
}

function lightHex(hex) {
  const h = String(hex || '#ffffff').replace('#', '');
  const r = Number.parseInt(h.slice(0, 2), 16) || 255;
  const g = Number.parseInt(h.slice(2, 4), 16) || 255;
  const b = Number.parseInt(h.slice(4, 6), 16) || 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 145;
}

function makeNoiseCanvas(size = 256, ribbed = false) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      const wave = ribbed ? Math.sin((x / size) * Math.PI * 34) * 18 : 0;
      const grain = (Math.random() - 0.5) * (ribbed ? 22 : 30);
      const v = Math.max(0, Math.min(255, 128 + wave + grain));
      image.data[idx] = v;
      image.data[idx + 1] = v;
      image.data[idx + 2] = v;
      image.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function makeStudioFace(light, warm = false, dark = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 256, 256);
  if (dark) {
    gradient.addColorStop(0, '#665d56');
    gradient.addColorStop(1, '#171515');
  } else if (warm) {
    gradient.addColorStop(0, '#fff8ef');
    gradient.addColorStop(1, '#d7bfb0');
  } else if (light) {
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(1, '#e3e6e7');
  } else {
    gradient.addColorStop(0, '#d9dee2');
    gradient.addColorStop(1, '#8e979d');
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  return canvas;
}

function loadArtworkImage(src) {
  if (!src) return Promise.resolve(null);
  if (artworkImageCache.has(src)) return artworkImageCache.get(src);

  const promise = new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  artworkImageCache.set(src, promise);
  if (artworkImageCache.size > 8) {
    const oldest = artworkImageCache.keys().next().value;
    if (oldest && oldest !== src) artworkImageCache.delete(oldest);
  }
  return promise;
}

function drawArtworkCanvas(canvas, config, panel, image) {
  if (canvas.width !== 2048) canvas.width = 2048;
  if (canvas.height !== 1024) canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const print = config.pkg.print || {};
  const left = panel ? 0 : canvas.width * (print.sideSafe || 0.05);
  const right = panel ? canvas.width : canvas.width * (1 - (print.sideSafe || 0.05));
  const top = panel ? 0 : canvas.height * (print.topSafe || 0.08);
  const bottom = panel ? canvas.height : canvas.height * (1 - (print.bottomSafe || 0.08));
  const safeW = right - left;
  const safeH = bottom - top;

  const modeFactor = config.mode === 'front' ? 0.34 : config.mode === 'wrap' ? 0.78 : 1;
  const zoneW = safeW * modeFactor;
  const zoneH = safeH;
  const centerX = canvas.width / 2 + (Number(config.x || 0) / 100) * safeW * 0.4;
  const centerY = (top + bottom) / 2 + (Number(config.y || 0) / 100) * safeH * 0.36;
  const scale = Math.max(0.1, Number(config.scale || 100) / 100);

  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, safeW, safeH);
  ctx.clip();

  if (config.mode === 'full' && image) {
    const cover = Math.max(zoneW / image.width, zoneH / image.height) * scale;
    const w = image.width * cover;
    const h = image.height * cover;
    ctx.translate(centerX, centerY);
    ctx.rotate(Number(config.rotation || 0) * Math.PI / 180);
    ctx.drawImage(image, -w / 2, -h / 2, w, h);
  } else if (image) {
    const ratio = image.width / image.height;
    let w = zoneW * 0.72 * scale;
    let h = w / ratio;
    if (h > zoneH * 0.72 * scale) {
      h = zoneH * 0.72 * scale;
      w = h * ratio;
    }
    ctx.translate(centerX, centerY);
    ctx.rotate(Number(config.rotation || 0) * Math.PI / 180);
    ctx.drawImage(image, -w / 2, -h / 2, w, h);
  } else {
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = lightHex(config.baseColor) ? '#76192b' : '#ffffff';
    ctx.font = '800 112px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(centerX, centerY);
    ctx.rotate(Number(config.rotation || 0) * Math.PI / 180);
    ctx.fillText('YOUR LOGO', 0, 0, zoneW * 0.76);
  }
  ctx.restore();

  if (config.brandText) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, safeW, safeH);
    ctx.clip();
    ctx.fillStyle = lightHex(config.baseColor) ? '#171312' : '#ffffff';
    ctx.font = '800 62px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(config.brandText).slice(0, 24), canvas.width / 2, bottom - safeH * 0.12, safeW * 0.7);
    ctx.restore();
  }

  return canvas;
}

async function makeArtworkCanvas(config, panel = false, target = null) {
  const canvas = target || document.createElement('canvas');
  const image = await loadArtworkImage(config.logoSrc);
  return drawArtworkCanvas(canvas, config, panel, image);
}

function roundedRectShape(THREE, width, height, radius) {
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w, h);
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);
  return shape;
}

function roundedPrismGeometry(THREE, width, height, depth, radius = 0.12, bevel = 0.035) {
  const shape = roundedRectShape(THREE, width, height, radius);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: bevel,
    bevelThickness: bevel
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

function taperedBoxGeometry(THREE, topW, topD, bottomW, bottomD, height) {
  const tw = topW / 2, td = topD / 2, bw = bottomW / 2, bd = bottomD / 2, hh = height / 2;
  const vertices = new Float32Array([
    -bw,-hh,-bd,  bw,-hh,-bd,  bw,-hh,bd, -bw,-hh,bd,
    -tw, hh,-td,  tw, hh,-td,  tw, hh,td, -tw, hh,td
  ]);
  const indices = [
    0,1,2, 0,2,3,
    4,7,6, 4,6,5,
    0,4,5, 0,5,1,
    1,5,6, 1,6,2,
    2,6,7, 2,7,3,
    3,7,4, 3,4,0
  ];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function lidColor(value) {
  return {
    clear: 0xf3f8f9,
    white: 0xf5f1e9,
    black: 0x1d1b1a,
    kraft: 0xb98d5e,
    burgundy: 0x721b2a
  }[value] || 0xf5f1e9;
}

export async function mountPackagingScene({ mount, config, onStatus }) {
  let cancelled = false;
  let renderer;
  let resizeObserver;
  let appearanceRevision = 0;
  const cleanups = [];
  const disposables = new Set();
  const recolorMaterials = [];
  const lidMaterials = [];

  const dispose = value => {
    if (value?.dispose) disposables.add(value);
    return value;
  };

  onStatus?.('loading');

  try {
    const THREE = await getThree();
    if (cancelled) return () => {};

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe8e2d9);

    const cube = dispose(new THREE.CubeTexture([
      makeStudioFace(true),
      makeStudioFace(false, true),
      makeStudioFace(true),
      makeStudioFace(false, false, true),
      makeStudioFace(false, true),
      makeStudioFace(false)
    ]));
    cube.colorSpace = THREE.SRGBColorSpace;
    cube.needsUpdate = true;
    scene.environment = cube;

    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 100);
    camera.position.set(0.2, 1.1, 9);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setClearColor(0xe8e2d9, 1);
    mount.replaceChildren(renderer.domElement);

    const renderNow = () => {
      if (!cancelled && renderer) renderer.render(scene, camera);
    };

    const hemi = new THREE.HemisphereLight(0xfffbf5, 0x5e554f, 2.25);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 4.8);
    key.position.set(4.5, 7.2, 5.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 0.1;
    key.shadow.camera.far = 30;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xdfeaff, 2.0);
    fill.position.set(-5, 3.5, 2.5);
    scene.add(fill);
    const rimLight = new THREE.DirectionalLight(0xffd7c6, 1.4);
    rimLight.position.set(2, 4, -5);
    scene.add(rimLight);

    const noiseCanvas = makeNoiseCanvas();
    const ribCanvas = makeNoiseCanvas(256, true);
    const noiseTex = dispose(new THREE.CanvasTexture(noiseCanvas));
    const ribTex = dispose(new THREE.CanvasTexture(ribCanvas));
    noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
    ribTex.wrapS = ribTex.wrapT = THREE.RepeatWrapping;
    noiseTex.repeat.set(4, 4);
    ribTex.repeat.set(2.5, 1.4);

    const artCanvas = await makeArtworkCanvas(config);
    const panelArtCanvas = await makeArtworkCanvas(config, true);
    if (cancelled) return () => {};
    const artTex = dispose(new THREE.CanvasTexture(artCanvas));
    artTex.colorSpace = THREE.SRGBColorSpace;
    artTex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    artTex.wrapS = THREE.RepeatWrapping;
    artTex.wrapT = THREE.ClampToEdgeWrapping;

    const panelArtTex = dispose(new THREE.CanvasTexture(panelArtCanvas));
    panelArtTex.colorSpace = THREE.SRGBColorSpace;
    panelArtTex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    panelArtTex.wrapS = THREE.ClampToEdgeWrapping;
    panelArtTex.wrapT = THREE.ClampToEdgeWrapping;

    const finishRoughness = config.finish?.roughness ?? 0.48;
    const materialType = config.material?.type || 'paper';
    const baseColor = hexInt(config.baseColor, hexInt(config.material?.color, 0xf4efe7));

    let baseMat;
    if (materialType === 'plastic-clear') {
      baseMat = dispose(new THREE.MeshPhysicalMaterial({
        color: baseColor,
        transparent: true,
        opacity: 0.34,
        transmission: 0.72,
        thickness: 0.38,
        ior: 1.47,
        roughness: 0.055,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        side: THREE.DoubleSide,
        envMapIntensity: 1.65
      }));
    } else if (materialType === 'plastic-frosted') {
      baseMat = dispose(new THREE.MeshPhysicalMaterial({
        color: baseColor,
        transparent: true,
        opacity: 0.58,
        transmission: 0.42,
        thickness: 0.42,
        ior: 1.46,
        roughness: 0.34,
        clearcoat: 0.35,
        side: THREE.DoubleSide,
        envMapIntensity: 1.1
      }));
    } else if (materialType === 'film') {
      baseMat = dispose(new THREE.MeshPhysicalMaterial({
        color: baseColor,
        roughness: Math.min(0.5, finishRoughness),
        clearcoat: 0.8,
        clearcoatRoughness: 0.12,
        metalness: 0.01,
        side: THREE.DoubleSide,
        envMapIntensity: 1.25
      }));
    } else {
      baseMat = dispose(new THREE.MeshPhysicalMaterial({
        color: baseColor,
        roughness: materialType === 'pulp' ? 0.98 : materialType === 'corrugated' ? 0.88 : finishRoughness,
        metalness: 0,
        clearcoat: config.finish?.id === 'gloss' && materialType !== 'kraft' && materialType !== 'pulp' ? 0.38 : 0.03,
        clearcoatRoughness: 0.24,
        bumpMap: materialType === 'corrugated' ? ribTex : noiseTex,
        bumpScale: materialType === 'pulp' ? 0.045 : materialType === 'corrugated' ? 0.035 : 0.012,
        side: THREE.DoubleSide,
        envMapIntensity: 0.72
      }));
    }

    recolorMaterials.push(baseMat);

    const printMat = dispose(new THREE.MeshPhysicalMaterial({
      map: artTex,
      transparent: true,
      alphaTest: 0.015,
      depthWrite: false,
      roughness: config.finish?.id === 'gloss' ? 0.18 : config.printProcess?.id === 'screen' ? 0.42 : 0.34,
      clearcoat: config.finish?.id === 'gloss' ? 0.65 : 0.08,
      clearcoatRoughness: 0.16,
      metalness: 0,
      side: THREE.DoubleSide,
      envMapIntensity: 0.8
    }));
    const panelPrintMat = dispose(printMat.clone());
    panelPrintMat.map = panelArtTex;
    panelPrintMat.needsUpdate = true;

    const seamMat = dispose(new THREE.MeshStandardMaterial({ color: 0x8a7768, roughness: 0.9 }));
    const innerDark = dispose(new THREE.MeshStandardMaterial({ color: 0x4b443f, roughness: 0.86 }));
    const guideMat = dispose(new THREE.MeshBasicMaterial({ color: 0x8b1e32, transparent: true, opacity: 0.68 }));
    const guideLineMat = dispose(new THREE.LineBasicMaterial({ color: 0x8b1e32, transparent: true, opacity: 0.82 }));

    const root = new THREE.Group();
    root.rotation.set(-0.08, -0.42, 0);
    scene.add(root);

    const add = (geometry, material = baseMat, position, rotation, scale, parent = root) => {
      dispose(geometry);
      const mesh = new THREE.Mesh(geometry, material);
      if (position) mesh.position.set(...position);
      if (rotation) mesh.rotation.set(...rotation);
      if (scale) mesh.scale.set(...scale);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    const addPlanePrint = (w, h, position, rotation, parent = root) => {
      const mesh = add(new THREE.PlaneGeometry(w, h, 1, 1), panelPrintMat, position, rotation, null, parent);
      mesh.renderOrder = 5;
      return mesh;
    };

    const addGuideRect = (w, h, position, rotation, parent = root) => {
      if (!config.showGuides) return;
      const points = [
        new THREE.Vector3(-w/2,-h/2,0), new THREE.Vector3(w/2,-h/2,0),
        new THREE.Vector3(w/2,h/2,0), new THREE.Vector3(-w/2,h/2,0),
        new THREE.Vector3(-w/2,-h/2,0)
      ];
      const geometry = dispose(new THREE.BufferGeometry().setFromPoints(points));
      const line = new THREE.Line(geometry, guideLineMat);
      if (position) line.position.set(...position);
      if (rotation) line.rotation.set(...rotation);
      parent.add(line);
    };

    const makeCupProfile = (height, topR, bottomR, profile) => {
      const pts = [];
      const steps = 16;
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        let r = bottomR + (topR - bottomR) * t;
        if (profile === 'u') {
          const bulge = Math.sin(Math.PI * t) * (topR - bottomR) * 0.18;
          r += bulge;
        } else if (profile === 'short' || profile === 'salad') {
          r += Math.sin(Math.PI * t) * topR * 0.018;
        }
        if (i === 0) r *= profile === 'u' ? 0.96 : 0.985;
        pts.push(new THREE.Vector2(r, -height / 2 + height * t));
      }
      return pts;
    };

    const addCup = () => {
      const size = config.size;
      const h = Math.max(1.7, Math.min(5.25, Number(size.height || 120) / 29));
      const topR = 1.46;
      const bottomR = topR * (Number(size.bottom || size.top * .67) / Number(size.top || 90));
      const profile = config.pkg.profile || 'paper';
      const points = makeCupProfile(h, topR, bottomR, profile);
      const bodyGeo = new THREE.LatheGeometry(points, 128);
      add(bodyGeo, baseMat);

      const printPoints = points.map(p => new THREE.Vector2(p.x * 1.006, p.y));
      const print = add(new THREE.LatheGeometry(printPoints, 128), printMat);
      print.rotation.y = Math.PI;
      print.renderOrder = 4;

      if (profile === 'double' || profile === 'ripple') {
        const outerPoints = points.map((p, i) => {
          const t = i / (points.length - 1);
          const edgeTaper = 0.012 + 0.018 * Math.sin(Math.PI * t);
          return new THREE.Vector2(p.x * (1.025 + edgeTaper), p.y - h * 0.018);
        });
        const outerMaterial = baseMat.clone();
        outerMaterial.bumpMap = profile === 'ripple' ? ribTex : noiseTex;
        outerMaterial.bumpScale = profile === 'ripple' ? 0.055 : 0.014;
        outerMaterial.roughness = profile === 'ripple' ? 0.82 : finishRoughness;
        dispose(outerMaterial);
        recolorMaterials.push(outerMaterial);
        add(new THREE.LatheGeometry(outerPoints, 128), outerMaterial);
      }

      add(new THREE.TorusGeometry(topR * 1.007, profile === 'paper' || profile === 'double' || profile === 'ripple' ? 0.052 : 0.042, 20, 128), baseMat, [0,h/2+0.008,0], [Math.PI/2,0,0]);
      add(new THREE.TorusGeometry(bottomR * .94, 0.035, 16, 96), seamMat, [0,-h/2+0.055,0], [Math.PI/2,0,0]);
      add(new THREE.CircleGeometry(bottomR * .94, 96), baseMat, [0,-h/2+0.045,0], [-Math.PI/2,0,0]);

      if (config.showGuides) {
        const topSafe = config.pkg.print?.topSafe || .08;
        const bottomSafe = config.pkg.print?.bottomSafe || .08;
        const topY = h/2 - h*topSafe;
        const bottomY = -h/2 + h*bottomSafe;
        const radiusAt = y => bottomR + (topR-bottomR) * ((y+h/2)/h);
        add(new THREE.TorusGeometry(radiusAt(topY)*1.015, .012, 8, 128), guideMat, [0,topY,0], [Math.PI/2,0,0]);
        add(new THREE.TorusGeometry(radiusAt(bottomY)*1.015, .012, 8, 128), guideMat, [0,bottomY,0], [Math.PI/2,0,0]);
      }

      addLid(topR, h/2);
    };

    const addBowl = () => {
      const size = config.size;
      const h = Math.max(1.45, Math.min(3.0, Number(size.height || 70) / 38));
      const topR = 2.05;
      const bottomR = topR * (Number(size.bottom || size.top*.78) / Number(size.top || 150));
      const points = makeCupProfile(h, topR, bottomR, config.pkg.profile || 'salad');
      add(new THREE.LatheGeometry(points, 128), baseMat);
      const print = add(new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(p.x*1.006,p.y)),128), printMat);
      print.rotation.y = Math.PI;
      print.renderOrder = 4;
      add(new THREE.TorusGeometry(topR*1.005, .052, 18, 128), baseMat, [0,h/2+.01,0],[Math.PI/2,0,0]);
      add(new THREE.TorusGeometry(bottomR*.96, .035, 14, 96), seamMat, [0,-h/2+.05,0],[Math.PI/2,0,0]);
      addLid(topR,h/2);
    };

    const addLid = (radius, y) => {
      const lid = config.lid;
      if (!lid) return;
      const clear = lid.material === 'clear';
      const color = lidColor(config.lidColor || lid.colors?.[0] || 'clear');
      const lm = dispose(clear
        ? new THREE.MeshPhysicalMaterial({ color, transparent:true, opacity:.38, transmission:.68, thickness:.2, roughness:.08, clearcoat:1, side:THREE.DoubleSide })
        : new THREE.MeshPhysicalMaterial({ color, roughness:.42, clearcoat:.14, side:THREE.DoubleSide }));
      lidMaterials.push(lm);

      if (lid.type === 'dome') {
        add(new THREE.CylinderGeometry(radius*1.035,radius*1.035,.12,128),lm,[0,y+.055,0]);
        add(new THREE.TorusGeometry(radius*1.025,.055,16,128),lm,[0,y+.125,0],[Math.PI/2,0,0]);
        add(new THREE.SphereGeometry(radius*.94,96,42,0,Math.PI*2,0,Math.PI/2),lm,[0,y+.1,0],null,[1,.48,1]);
      } else if (lid.type === 'cap') {
        add(new THREE.CylinderGeometry(radius*.42,radius*.42,.42,96),lm,[0,y+.24,0]);
      } else {
        add(new THREE.CylinderGeometry(radius*1.035,radius*1.035,.12,128),lm,[0,y+.055,0]);
        add(new THREE.TorusGeometry(radius*1.025,.052,16,128),lm,[0,y+.12,0],[Math.PI/2,0,0]);
        if (['sip','sipper','flip'].includes(lid.type)) {
          const opening = dispose(new THREE.MeshStandardMaterial({color: lid.type === 'flip' ? color : 0x282423, roughness:.45}));
          if (lid.type === 'flip') lidMaterials.push(opening);
          add(new THREE.BoxGeometry(.48,.045,.24),opening,[0,y+.13,-radius*.42],[0,0.08,0]);
          if (lid.type === 'flip') add(new THREE.BoxGeometry(.62,.055,.34),lm,[0,y+.18,-radius*.12],[0,-.12,0]);
        }
      }
    };

    const addBottle = () => {
      const size = config.size;
      const bodyR = 1.38;
      const h = Math.max(4.1, Math.min(5.7, Number(size.height || 205)/42));
      const neckR = bodyR * .34;
      const pts = [
        new THREE.Vector2(bodyR*.88,-h/2),
        new THREE.Vector2(bodyR,-h/2+.22),
        new THREE.Vector2(bodyR,h*.18),
        new THREE.Vector2(bodyR*.97,h*.28),
        new THREE.Vector2(bodyR*.82,h*.34),
        new THREE.Vector2(bodyR*.54,h*.40),
        new THREE.Vector2(neckR,h*.43),
        new THREE.Vector2(neckR,h/2)
      ];
      add(new THREE.LatheGeometry(pts,128),baseMat);
      const labelPts = [
        new THREE.Vector2(bodyR*1.006,-h*.21),
        new THREE.Vector2(bodyR*1.006,h*.19)
      ];
      const print=add(new THREE.LatheGeometry(labelPts,128),panelPrintMat);
      print.rotation.y=Math.PI;
      print.renderOrder=4;
      const capMat=dispose(new THREE.MeshPhysicalMaterial({color:lidColor(config.lidColor||'white'),roughness:.48}));
      lidMaterials.push(capMat);
      add(new THREE.CylinderGeometry(neckR*1.16,neckR*1.16,.38,96),capMat,[0,h/2+.18,0]);
      for(let i=0;i<12;i+=1){
        add(new THREE.TorusGeometry(neckR*1.13,.012,6,96),seamMat,[0,h/2+.03+i*.028,0],[Math.PI/2,0,0]);
      }
    };

    const addTaperedBox = () => {
      const s=config.size;
      const topW=3.9, topD=topW*(Number(s.topD||s.d||90)/Number(s.topW||s.w||110));
      const bottomW=topW*(Number(s.bottomW||s.w*.72)/Number(s.topW||s.w||110));
      const bottomD=topD*(Number(s.bottomD||s.d*.72)/Number(s.topD||s.d||90));
      const h=Math.max(2.7,Math.min(4.5,Number(s.h||105)/30));
      add(taperedBoxGeometry(THREE,topW,topD,bottomW,bottomD,h),baseMat);
      const frontW=(topW+bottomW)/2*.82;
      const sideW=(topD+bottomD)/2*.78;
      addPlanePrint(frontW,h*.72,[0,0,topD/2+.014]);
      addGuideRect(frontW,h*.72,[0,0,topD/2+.02]);
      if(config.mode!=='front') addPlanePrint(sideW,h*.68,[topW/2+.018,0,0],[0,Math.PI/2,0]);
      if(config.mode==='full') addPlanePrint(frontW,h*.72,[0,0,-topD/2-.014],[0,Math.PI,0]);
    };

    const addBox = (kind='folding') => {
      const s=config.size;
      const max=Math.max(Number(s.w||220),Number(s.d||160));
      const w=4.5*Number(s.w||220)/max;
      const d=4.5*Number(s.d||160)/max;
      const h=Math.max(.72,Math.min(2.55,4.5*Number(s.h||100)/max));
      const radius=kind==='pizza'?0.09:0.14;
      add(roundedPrismGeometry(THREE,w,h,d,radius,.028),baseMat);

      const frontH=h*.68;
      if(kind==='pizza'){
        addPlanePrint(w*.78,d*.74,[0,h/2+.04,0],[-Math.PI/2,0,0]);
        addGuideRect(w*.78,d*.74,[0,h/2+.045,0],[-Math.PI/2,0,0]);
        if(config.mode!=='front') addPlanePrint(w*.72,frontH,[0,0,d/2+.04]);
        if(config.mode==='full') addPlanePrint(d*.68,h*.66,[w/2+.04,0,0],[0,Math.PI/2,0]);
      } else {
        addPlanePrint(w*.74,frontH,[0,0,d/2+.04]);
        addGuideRect(w*.74,frontH,[0,0,d/2+.045]);
        if(config.mode!=='front'){
          addPlanePrint(w*.76,d*.72,[0,h/2+.04,0],[-Math.PI/2,0,0]);
          addGuideRect(w*.76,d*.72,[0,h/2+.045,0],[-Math.PI/2,0,0]);
        }
        if(config.mode==='full') addPlanePrint(d*.68,h*.66,[w/2+.04,0,0],[0,Math.PI/2,0]);
      }

      add(new THREE.BoxGeometry(w*.96,.018,d*.01),seamMat,[0,h/2+.05,-d*.45]);
      if(kind==='pizza'){
        add(new THREE.BoxGeometry(w*.9,.022,.025),seamMat,[0,h/2+.055,d*.37]);
      }
    };

    const addClamshell = () => {
      const s=config.size;
      const max=Math.max(Number(s.w||120),Number(s.d||120));
      const w=4.25*Number(s.w||120)/max;
      const d=4.25*Number(s.d||120)/max;
      const totalH=Math.max(1.9,4.25*Number(s.h||75)/max);
      const half=totalH*.49;
      const base=new THREE.Group();
      root.add(base);
      add(roundedPrismGeometry(THREE,w,half,d,.18,.035),baseMat,[0,-half*.52,0],null,null,base);
      add(roundedPrismGeometry(THREE,w,half*.86,d,.18,.035),baseMat,[0,half*.45,-.04],[.02,0,0],null,base);
      addPlanePrint(w*.72,d*.68,[0,totalH*.46+.025,0],[-Math.PI/2,0,0],base);
      add(new THREE.BoxGeometry(w*.82,.025,.035),seamMat,[0,.02,-d/2-.02],null,null,base);
    };

    const addBag = () => {
      const s=config.size;
      const max=Math.max(Number(s.w||260),Number(s.h||320));
      const w=4.0*Number(s.w||260)/max;
      const h=5.0*Number(s.h||320)/max;
      const d=Math.max(.42,3.2*Number(s.d||120)/max);
      const t=.045;
      add(roundedPrismGeometry(THREE,w,h,t,.055,.012),baseMat,[0,0,d/2]);
      add(roundedPrismGeometry(THREE,w,h,t,.055,.012),baseMat,[0,0,-d/2]);
      add(new THREE.BoxGeometry(t,h*.98,d),baseMat,[-w/2,0,0]);
      add(new THREE.BoxGeometry(t,h*.98,d),baseMat,[w/2,0,0]);
      add(new THREE.BoxGeometry(w*.98,t,d),baseMat,[0,-h/2,0]);
      add(new THREE.BoxGeometry(w*.92,.018,d*.015),innerDark,[0,h/2-.02,0]);
      add(new THREE.BoxGeometry(.018,h*.84,d*.96),seamMat,[-w/2+.05,-.04,0]);
      add(new THREE.BoxGeometry(.018,h*.84,d*.96),seamMat,[w/2-.05,-.04,0]);

      addPlanePrint(w*.68,h*.58,[0,-h*.02,d/2+.03]);
      addGuideRect(w*.68,h*.58,[0,-h*.02,d/2+.035]);
      if(config.mode!=='front') addPlanePrint(w*.68,h*.58,[0,-h*.02,-d/2-.03],[0,Math.PI,0]);
      if(config.mode==='full') addPlanePrint(d*.62,h*.54,[w/2+.03,-h*.02,0],[0,Math.PI/2,0]);

      if(['twisted','rope'].includes(config.pkg.profile)){
        const handleMat=dispose(new THREE.MeshPhysicalMaterial({
          color: config.pkg.profile==='rope'?0x5f4635:baseColor,
          roughness: config.pkg.profile === 'rope' ? 0.62 : 0.76
        }));
        if (config.pkg.profile !== 'rope') recolorMaterials.push(handleMat);
        const handleZ=[d/2+.08,-d/2-.08];
        handleZ.forEach(z=>{
          const curve=new THREE.CatmullRomCurve3([
            new THREE.Vector3(-w*.25,h*.38,z),
            new THREE.Vector3(-w*.23,h*.73,z),
            new THREE.Vector3(0,h*.88,z),
            new THREE.Vector3(w*.23,h*.73,z),
            new THREE.Vector3(w*.25,h*.38,z)
          ]);
          add(new THREE.TubeGeometry(curve,64,config.pkg.profile === 'rope' ? 0.045 : 0.055,10,false),handleMat);
        });
      }
    };

    const addPouch = () => {
      const s=config.size;
      const max=Math.max(Number(s.w||160),Number(s.h||230));
      const w=3.65*Number(s.w||160)/max;
      const h=5.0*Number(s.h||230)/max;
      const d=Math.max(.34,Number(s.gusset||40)/max*2.2);
      const shape=roundedRectShape(THREE,w,h,.16);
      const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSegments:5,bevelSize:.06,bevelThickness:.06});
      geo.center(); geo.computeVertexNormals();
      add(geo,baseMat);
      addPlanePrint(w*.83,h*.72,[0,-.05,d/2+.075]);
      addGuideRect(w*.83,h*.72,[0,-.05,d/2+.08]);
      if(config.mode!=='front') addPlanePrint(w*.83,h*.72,[0,-.05,-d/2-.075],[0,Math.PI,0]);
      if(config.mode==='full') addPlanePrint(d*.7,h*.66,[w/2+.07,-.05,0],[0,Math.PI/2,0]);
      add(new THREE.BoxGeometry(w*.92,.035,d*1.05),seamMat,[0,h*.37,0]);
      add(new THREE.BoxGeometry(w*.88,.03,d*1.05),seamMat,[0,-h*.38,0]);
    };

    const addCarrier = () => {
      const four=config.size.cups===4;
      const w=four?4.6:4.7, d=four?4.6:2.6, h=.34;
      const carrierMat=baseMat;
      add(roundedPrismGeometry(THREE,w,h,d,.18,.045),carrierMat);
      const positions=four?[[-1.15,0,-1.05],[1.15,0,-1.05],[-1.15,0,1.05],[1.15,0,1.05]]:[[-1.22,0,0],[1.22,0,0]];
      positions.forEach(([x,y,z])=>{
        add(new THREE.TorusGeometry(.72,.16,18,72),carrierMat,[x,h*.55,z],[Math.PI/2,0,0]);
        add(new THREE.CircleGeometry(.57,64),innerDark,[x,h*.58,z],[-Math.PI/2,0,0]);
      });
      if(four){
        add(new THREE.BoxGeometry(.22,.46,d*.7),carrierMat,[0,.26,0]);
        add(new THREE.BoxGeometry(w*.7,.46,.22),carrierMat,[0,.26,0]);
        addPlanePrint(.72,.72,[0,.505,0],[-Math.PI/2,0,0]);
      }else{
        add(new THREE.BoxGeometry(.26,.48,d*.74),carrierMat,[0,.27,0]);
        addPlanePrint(.62,1.0,[0,.515,0],[-Math.PI/2,0,Math.PI/2]);
      }
    };

    const addHolderSleeve = () => {
      const four=config.size.cups===4;
      const w=four?4.7:4.2, h=four?3.5:3.0, depth=.55;
      const shape=new THREE.Shape();
      shape.moveTo(-w*.46,-h/2); shape.lineTo(w*.46,-h/2); shape.lineTo(w/2,h/2); shape.lineTo(-w/2,h/2); shape.closePath();
      const hole=new THREE.Path();
      hole.absellipse(0,h*.08,w*.14,h*.26,0,Math.PI*2,false,0);
      shape.holes.push(hole);
      const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:3,bevelSize:.035,bevelThickness:.035});
      geo.center(); geo.computeVertexNormals();
      add(geo,baseMat);
      addPlanePrint(w*.28,h*.48,[-w*.28,-h*.04,depth/2+.055]);
      addPlanePrint(w*.28,h*.48,[w*.28,-h*.04,depth/2+.055]);
    };

    const addCupSleeve = () => {
      const size=config.size;
      const h=2.25;
      const topR=1.55;
      const bottomR=topR*(Number(size.bottom||80)/Number(size.top||92));
      const pts=makeCupProfile(h,topR,bottomR,'paper');
      add(new THREE.LatheGeometry(pts,128),baseMat);
      const print=add(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p.x*1.008,p.y)),128),printMat);
      print.rotation.y=Math.PI; print.renderOrder=4;
    };

    const addFoodSleeve = () => {
      const s=config.size;
      const max=Math.max(Number(s.w||105),Number(s.h||135));
      const w=3.4*Number(s.w||105)/max;
      const h=4.8*Number(s.h||135)/max;
      const d=Math.max(.5,2.6*Number(s.d||40)/max);
      const shape=new THREE.Shape();
      shape.moveTo(-w/2,-h/2);
      shape.lineTo(w/2,-h/2);
      shape.lineTo(w*.43,h/2);
      shape.quadraticCurveTo(0,h*.38,-w*.43,h/2);
      shape.closePath();
      const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSegments:3,bevelSize:.025,bevelThickness:.025});
      geo.center(); geo.computeVertexNormals();
      add(geo,baseMat);
      addPlanePrint(w*.72,h*.62,[0,-h*.05,d/2+.045]);
      addGuideRect(w*.72,h*.62,[0,-h*.05,d/2+.05]);
      const opening=dispose(new THREE.MeshStandardMaterial({color:0x413832,roughness:.9}));
      add(new THREE.BoxGeometry(w*.72,.045,d*.72),opening,[0,h*.405,0],[0,0,.0]);
      if(config.mode!=='front') addPlanePrint(w*.68,h*.58,[0,-h*.06,-d/2-.045],[0,Math.PI,0]);
    };

    const addFlatSleeve = () => {
      const w=2.25,h=5.0,d=.18;
      add(roundedPrismGeometry(THREE,w,h,d,.08,.025),baseMat);
      addPlanePrint(w*.78,h*.72,[0,0,d/2+.04]);
      add(new THREE.BoxGeometry(w*.92,.025,.02),seamMat,[0,-h*.43,d/2+.05]);
    };

    switch(config.pkg.model){
      case 'cup': addCup(); break;
      case 'bowl': addBowl(); break;
      case 'bottle': addBottle(); break;
      case 'tapered-box': addTaperedBox(); break;
      case 'folding-box': addBox('folding'); break;
      case 'pizza-box': addBox('pizza'); break;
      case 'clamshell': addClamshell(); break;
      case 'bag': addBag(); break;
      case 'pouch': addPouch(); break;
      case 'carrier': addCarrier(); break;
      case 'holder-sleeve': addHolderSleeve(); break;
      case 'cup-sleeve': addCupSleeve(); break;
      case 'sleeve': addFoodSleeve(); break;
      case 'flat-sleeve': addFlatSleeve(); break;
      default: addFlatSleeve(); break;
    }

    const bbox=new THREE.Box3().setFromObject(root);
    const sizeVec=new THREE.Vector3();
    bbox.getSize(sizeVec);
    const center=new THREE.Vector3();
    bbox.getCenter(center);
    root.position.sub(center);
    const maxDim=Math.max(sizeVec.x,sizeVec.y,sizeVec.z);
    camera.position.set(maxDim*.11,maxDim*.12,Math.max(6.2,maxDim*1.8));
    camera.lookAt(0,0,0);

    const groundY=-sizeVec.y/2-.18;
    const groundMat=dispose(new THREE.ShadowMaterial({color:0x2a211b,opacity:.22}));
    const ground=add(new THREE.PlaneGeometry(24,24),groundMat,[0,groundY,0],[-Math.PI/2,0,0],null,scene);
    ground.receiveShadow=true;
    ground.castShadow=false;

    const backMat=dispose(new THREE.MeshStandardMaterial({color:0xe8e2d9,roughness:1}));
    const back=add(new THREE.PlaneGeometry(24,14),backMat,[0,2.5,-6.5],null,null,scene);
    back.receiveShadow=true;
    back.castShadow=false;

    let dragging=false;
    let lastX=0,lastY=0;
    const canvas=renderer.domElement;
    const onDown=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture?.(e.pointerId);};
    const onMove=e=>{
      if(!dragging)return;
      const dx=e.clientX-lastX,dy=e.clientY-lastY;
      lastX=e.clientX;lastY=e.clientY;
      root.rotation.y+=dx*.007;
      root.rotation.x=Math.max(-.58,Math.min(.42,root.rotation.x+dy*.0055));
      renderNow();
    };
    const onUp=()=>{
      if (!dragging) return;
      dragging=false;
      renderer.shadowMap.needsUpdate = true;
      renderNow();
    };
    const onWheel=e=>{
      e.preventDefault();
      camera.position.z=Math.max(maxDim*1.1,Math.min(maxDim*3.2+4,camera.position.z+e.deltaY*.0065));
      renderNow();
    };
    canvas.addEventListener('pointerdown',onDown);
    canvas.addEventListener('pointermove',onMove);
    canvas.addEventListener('pointerup',onUp);
    canvas.addEventListener('pointercancel',onUp);
    canvas.addEventListener('wheel',onWheel,{passive:false});
    cleanups.push(()=>{
      canvas.removeEventListener('pointerdown',onDown);
      canvas.removeEventListener('pointermove',onMove);
      canvas.removeEventListener('pointerup',onUp);
      canvas.removeEventListener('pointercancel',onUp);
      canvas.removeEventListener('wheel',onWheel);
    });

    const resize=()=>{
      const rect=mount.getBoundingClientRect();
      const w=Math.max(320,rect.width),h=Math.max(390,rect.height);
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
      renderNow();
    };
    resize();
    resizeObserver=new ResizeObserver(resize);
    resizeObserver.observe(mount);

    let lastAppearance = {
      baseColor: config.baseColor,
      lidColor: config.lidColor,
      logoSrc: config.logoSrc,
      brandText: config.brandText,
      scale: config.scale,
      x: config.x,
      y: config.y,
      rotation: config.rotation
    };

    const updateAppearance = async nextConfig => {
      const nextAppearance = {
        baseColor: nextConfig.baseColor,
        lidColor: nextConfig.lidColor,
        logoSrc: nextConfig.logoSrc,
        brandText: nextConfig.brandText,
        scale: nextConfig.scale,
        x: nextConfig.x,
        y: nextConfig.y,
        rotation: nextConfig.rotation
      };

      const artworkChanged =
        nextAppearance.logoSrc !== lastAppearance.logoSrc ||
        nextAppearance.brandText !== lastAppearance.brandText ||
        nextAppearance.scale !== lastAppearance.scale ||
        nextAppearance.x !== lastAppearance.x ||
        nextAppearance.y !== lastAppearance.y ||
        nextAppearance.rotation !== lastAppearance.rotation ||
        (
          nextAppearance.baseColor !== lastAppearance.baseColor &&
          (!nextAppearance.logoSrc || Boolean(nextAppearance.brandText))
        );

      const baseColorChanged = nextAppearance.baseColor !== lastAppearance.baseColor;
      const lidColorChanged = nextAppearance.lidColor !== lastAppearance.lidColor;
      config = nextConfig;

      if (artworkChanged) {
        const revision = ++appearanceRevision;
        const image = await loadArtworkImage(nextConfig.logoSrc);
        if (cancelled || revision !== appearanceRevision) return;
        drawArtworkCanvas(artCanvas, nextConfig, false, image);
        drawArtworkCanvas(panelArtCanvas, nextConfig, true, image);
        artTex.needsUpdate = true;
        panelArtTex.needsUpdate = true;
      }

      if (baseColorChanged) {
        const nextBaseColor = hexInt(nextConfig.baseColor, hexInt(nextConfig.material?.color, 0xf4efe7));
        recolorMaterials.forEach(material => {
          material.color?.setHex?.(nextBaseColor);
          material.needsUpdate = true;
        });
      }

      if (lidColorChanged) {
        const nextLidColor = lidColor(nextConfig.lidColor || nextConfig.lid?.colors?.[0] || 'clear');
        lidMaterials.forEach(material => {
          material.color?.setHex?.(nextLidColor);
          material.needsUpdate = true;
        });
      }

      lastAppearance = nextAppearance;
      if (artworkChanged || baseColorChanged || lidColorChanged) renderNow();
    };

    renderNow();
    onStatus?.('ready');

    cleanups.push(()=>{
      scene.traverse(obj=>{
        if(obj.geometry?.dispose) obj.geometry.dispose();
        if(obj.material){
          const mats=Array.isArray(obj.material)?obj.material:[obj.material];
          mats.forEach(m=>{ if(m && !disposables.has(m)) m.dispose?.(); });
        }
      });
    });

    const destroy = () => {
      if (cancelled) return;
      cancelled=true;
      appearanceRevision += 1;
      resizeObserver?.disconnect();
      cleanups.forEach(fn=>{ try{fn();}catch{} });
      disposables.forEach(item=>{ try{item.dispose?.();}catch{} });
      renderer?.dispose?.();
      if(mount) mount.replaceChildren();
    };

    return { updateAppearance, destroy };
  } catch (error) {
    console.error('[configurator-v2]', error);
    onStatus?.('error');
  }

  return {
    updateAppearance: async () => {},
    destroy: () => {
      cancelled = true;
      resizeObserver?.disconnect();
      renderer?.dispose?.();
      if (mount) mount.replaceChildren();
    }
  };
}
