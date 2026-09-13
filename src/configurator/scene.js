import { artworkLayout, printAspect } from './artwork.js';
import { materialPreset, createInkMaterial } from './materials.js';
import { renderQuality, fittedDistance } from './render-quality.js';
let threeModulePromise;
const artworkImageCache = new Map();

function getThree() {
  if (!threeModulePromise) threeModulePromise = import('three');
  return threeModulePromise;
}

function hexInt(hex, fallback = 0xffffff) {
  const clean = String(hex || '').replace('#', '');
  const value = Number.parseInt(clean, 16);
  return Number.isFinite(value) ? value : fallback;
}

function lightHex(hex) {
  const value=hexInt(hex,0xffffff);
  return (((value>>16)&255)*299+((value>>8)&255)*587+(value&255)*114)/1000>145;
}

function makeNoiseCanvas(size = 512, ribbed = false) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  const hash = (x, y) => {
    const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return n - Math.floor(n);
  };
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      const broad = Math.sin(x * 0.055) * 5 + Math.sin(y * 0.039) * 4 + Math.sin((x + y) * 0.021) * 3;
      const fibres = Math.sin(x * 0.17 + Math.sin(y * 0.035) * 2.2) * 2.5;
      const ribs = ribbed ? (Math.sin((x / size) * Math.PI * 42) * 22 + Math.sin((x / size) * Math.PI * 84) * 4) : 0;
      const grain = (hash(x, y) - 0.5) * (ribbed ? 13 : 16);
      const v = Math.max(0, Math.min(255, 152 + broad + fibres + ribs + grain));
      image.data[idx] = v;
      image.data[idx + 1] = v;
      image.data[idx + 2] = v;
      image.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

// Continuous studio background is also visible in the transmission buffer.
function makeBackdrop(kind = 'studio') {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 1024, 1024);
  const colors = kind === 'slate' ? ['#65717e', '#222a35'] : ['#faf9f6', '#c8cbd0'];
  gradient.addColorStop(0, colors[0]); gradient.addColorStop(1, colors[1]);
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1024, 1024);
  if (kind === 'grid') {
    ctx.strokeStyle = '#8d96a3'; ctx.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 1024);
      ctx.moveTo(0, i); ctx.lineTo(1024, i); ctx.stroke();
    }
  }
  return canvas;
}

function makeStudioEnvironment(THREE, renderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(.12, .13, .15);
  const objects = [];
  const card = (position, width, height, intensity) => {
    const geometry = new THREE.PlaneGeometry(width, height);
    const material = new THREE.MeshBasicMaterial({color: new THREE.Color(intensity, intensity, intensity), side: THREE.DoubleSide});
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position); mesh.lookAt(0, 0, 0); studio.add(mesh);
    objects.push(geometry, material);
  };
  // Broad key, narrow edge strip, overhead card and dark negative fill.
  card([-4, 3, 4], 2.8, 7, 4);
  card([5, 1, 1], .8, 6, 6);
  card([0, 6, -1], 5, 4, 2.5);
  card([1, 2, -5], 2, 5, 3);
  card([-3, 0, -2], 3, 7, .025);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(studio, .015, .1, 100);
  pmrem.dispose(); objects.forEach(item => item.dispose());
  return target;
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
  const aspect=typeof panel==='object'?panel.aspect:typeof panel==='number'?panel:printAspect(config,panel);
  const longEdge = typeof panel === 'object' ? 2304 : 3072;
  let width, height;
  if (aspect >= 1) {
    width = longEdge;
    height = Math.max(320, Math.round(longEdge / aspect));
  } else {
    height = longEdge;
    width = Math.max(320, Math.round(longEdge * aspect));
  }
  width = Math.min(4096, width);
  height = Math.min(4096, height);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0,0,canvas.width,canvas.height);

  const print = typeof panel==='object'?panel.print:(config.pkg.print || {});
  const margins=!panel || typeof panel==='object';
  const left = !margins ? 0 : canvas.width * (print.sideSafe || 0.05);
  const right = !margins ? canvas.width : canvas.width * (1 - (print.sideSafe || 0.05));
  const top = !margins ? 0 : canvas.height * (print.topSafe || 0.08);
  const bottom = !margins ? canvas.height : canvas.height * (1 - (print.bottomSafe || 0.08));
  const safeW = right - left;
  const safeH = bottom - top;

  const {cx,cy,w,h,angle}=artworkLayout(!image&&config.mode==='full'?{...config,mode:'wrap'}:config,[left,top,safeW,safeH],image?image.width/image.height:2.8);
  ctx.save();
  if(config.safeLock!==false){ctx.beginPath();ctx.rect(left,top,safeW,safeH);ctx.clip();}
  ctx.translate(cx,cy);ctx.rotate(angle);
  if(image)ctx.drawImage(image,-w/2,-h/2,w,h);
  else {
    ctx.globalAlpha=.65;ctx.fillStyle=lightHex(config.baseColor)?'#76192b':'#ffffff';
    ctx.font=`800 ${h*.7}px Arial, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('YOUR LOGO',0,0,w);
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

export async function makeArtworkCanvas(config, panel = false, target = null) {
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

function lidColor(value) {
  return {
    clear: 0xf3f8f9,
    white: 0xf5f1e9,
    black: 0x1d1b1a,
    kraft: 0xb98d5e,
    burgundy: 0x721b2a
  }[value] || 0xf5f1e9;
}

export async function mountPackagingScene({ mount, config, onStatus, signal }) {
  let cancelled = false;
  let renderer;
  let resizeObserver;
  let appearanceRevision = 0;
  const cleanups = [];
  const disposables = new Set();
  const recolorMaterials = [];
  const panelLayers = [];
  const lidMaterials = [];

  const dispose = value => {
    if (value?.dispose) disposables.add(value);
    return value;
  };

  onStatus?.('loading');

  try {
    const THREE = await getThree();
    if (signal?.aborted) throw new Error("Scene cancelled");

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf2f0ed);

    renderer = new THREE.WebGLRenderer({
      antialias: true, alpha: false, depth: true, stencil: false,
      powerPreference: 'high-performance'
    });
    let envTarget = dispose(makeStudioEnvironment(THREE, renderer));
    scene.environment = envTarget.texture;
    const backdrop = dispose(new THREE.CanvasTexture(makeBackdrop(config.background)));
    backdrop.colorSpace = THREE.SRGBColorSpace;
    scene.background = backdrop;

    const camera = new THREE.PerspectiveCamera(31, 1, 0.005, 200);
    camera.position.set(0.2, 1.1, 9);

    // Keep full-resolution refraction in every quality mode.
    renderer.transmissionResolutionScale = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping || THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.setClearColor(0xf2f0ed, 1);
    renderer.domElement.style.imageRendering = 'auto';
    if (signal?.aborted) throw new Error("Scene cancelled");
    mount.replaceChildren(renderer.domElement);

    let ground, contact;
    let frame = 0;
    const renderNow = () => {
      if (!cancelled && renderer && !renderer.getContext().isContextLost()) {
        if (ground) ground.visible = camera.position.y > ground.position.y;
        if (contact) contact.visible = ground.visible;
        renderer.render(scene, camera);
      }
    };
    const requestRender = () => {
      if (frame || cancelled) return;
      frame = requestAnimationFrame(() => { frame = 0; renderNow(); });
    };
    cleanups.push(() => cancelAnimationFrame(frame));

    const hemi = new THREE.HemisphereLight(0xfffdf9, 0x706860, 0.45);
    scene.add(hemi);

    // A low-intensity shadow caster plus large area lights produces the soft,
    // legible studio response used by high-end packaging mockup tools.
    const key = new THREE.DirectionalLight(0xffffff, 1.25);
    key.position.set(4.8, 7.8, 5.8);
    key.castShadow = true;
    const shadowSize = 2048;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    key.shadow.camera.near = 0.1;
    key.shadow.camera.far = 35;
    key.shadow.bias = -0.00022;
    key.shadow.normalBias = 0.018;
    key.shadow.radius = 2.8;
    scene.add(key);

    try {
      const { RectAreaLightUniformsLib } = await import('three/addons/lights/RectAreaLightUniformsLib.js');
      RectAreaLightUniformsLib.init();
      const softKey = new THREE.RectAreaLight(0xffffff, 3.4, 5.8, 7.2);
      softKey.position.set(4.5, 5.8, 4.6);
      softKey.lookAt(0, 0.2, 0);
      scene.add(softKey);
      const softFill = new THREE.RectAreaLight(0xf3f6ff, 1.4, 4.2, 5.5);
      softFill.position.set(-4.8, 2.8, 3.4);
      softFill.lookAt(0, 0, 0);
      scene.add(softFill);
      const softRim = new THREE.RectAreaLight(0xfff4ed, 2.2, 3.6, 5.6);
      softRim.position.set(2.5, 4.1, -4.8);
      softRim.lookAt(0, 0.25, 0);
      scene.add(softRim);
    } catch {
      const fill = new THREE.DirectionalLight(0xe6efff, 1.0);
      fill.position.set(-5, 3.5, 2.5);
      scene.add(fill);
      const rimLight = new THREE.DirectionalLight(0xffe0d1, 1.15);
      rimLight.position.set(2, 4, -5);
      scene.add(rimLight);
    }

    const noiseCanvas = makeNoiseCanvas(512);
    const ribCanvas = makeNoiseCanvas(512, true);
    const noiseTex = dispose(new THREE.CanvasTexture(noiseCanvas));
    const ribTex = dispose(new THREE.CanvasTexture(ribCanvas));
    noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
    ribTex.wrapS = ribTex.wrapT = THREE.RepeatWrapping;
    noiseTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    ribTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    noiseTex.repeat.set(5.5, 5.5);
    ribTex.repeat.set(3.2, 1.8);

    const artworkImage = await loadArtworkImage(config.logoSrc);
    const artCanvas = await makeArtworkCanvas(config);
    const panelArtCanvas = await makeArtworkCanvas(config, true);
    if (signal?.aborted) throw new Error("Scene cancelled");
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

    const materialType = config.material?.type || 'paper';
    const baseColor = hexInt(config.baseColor, hexInt(config.material?.color, 0xf4efe7));

    const preset = materialPreset(config);
    const baseMat = dispose(new THREE.MeshPhysicalMaterial({
      ...preset,
      color: baseColor,
      side: materialType.includes('plastic') ? THREE.FrontSide : THREE.DoubleSide,
      bumpMap: materialType.includes('plastic') && materialType !== 'plastic-frosted' ? null : noiseTex,
      bumpScale: preset.bumpScale || 0,
      dithering: true
    }));

    recolorMaterials.push(baseMat);

    const printMat = dispose(createInkMaterial(THREE,config,artTex));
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
      mesh.castShadow = material.transmission > 0 ? false : material !== printMat && material !== panelPrintMat;
      mesh.receiveShadow = !material.transmission;
      parent.add(mesh);
      return mesh;
    };

    const addPlanePrint = (w, h, position, rotation, parent = root) => {
      const canvas=document.createElement('canvas');
      const topFace=rotation&&Math.abs(rotation[0])>1;
      let sideSafe=.06,topSafe=.09;
      if(config.pkg.model==='pizza-box'){sideSafe=.08;topSafe=topFace?.08:.15;}
      if(config.pkg.model==='clamshell'){sideSafe=topSafe=1/14;}
      const fullW=w/(1-sideSafe*2),fullH=h/(1-topSafe*2);
      const surface={aspect:fullW/fullH,print:{sideSafe,topSafe,bottomSafe:topSafe}};
      drawArtworkCanvas(canvas,config,surface,artworkImage);
      const texture=dispose(new THREE.CanvasTexture(canvas));texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=artTex.anisotropy;
      const material=dispose(printMat.clone());material.map=texture;
      panelLayers.push({canvas,texture,aspect:surface});
      const mesh = add(new THREE.PlaneGeometry(fullW, fullH, 1, 1), material, position, rotation, null, parent);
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

    // Hollow profiles, physical proportions and independent outer printable skin.
    const addVessel = (bowl = false) => {
      const size = config.size, topR = bowl ? 2.05 : 1.46;
      const unit = topR * 2 / Number(size.top || 90);
      const h = Number(size.height || 120) * unit;
      const bottomR = Number(size.bottom || size.top * .67) * unit / 2;
      const profile = config.pkg.profile;
      const plastic = materialType.includes('plastic');
      const pp = config.material.id.startsWith('pp-');
      const thick = unit * (plastic ? (pp ? .65 : .32) : .38);
      const pts = [];
      const at = t => {
        let r = bottomR + (topR - bottomR) * t;
        if (profile === 'u') r = bottomR + (topR - bottomR) * Math.sqrt(Math.max(0, 1 - (1-t)**2));
        if (pp) r += Math.sin(Math.PI*t) * .035;
        return r;
      };
      for (let i=0; i<=48; i++) {
        const t=i/48;
        pts.push(new THREE.Vector2(at(t), -h/2+h*t));
      }
      const closed = [new THREE.Vector2(0,-h/2+.055), new THREE.Vector2(bottomR*.7,-h/2+.035), ...pts];
      for (let i=48; i>=0; i--) closed.push(new THREE.Vector2(at(i/48)-thick,-h/2+h*i/48+thick));
      closed.push(new THREE.Vector2(0,-h/2+thick+.055));
      add(new THREE.LatheGeometry(closed, 128), baseMat);
      let printPts = pts;
      if (profile === 'double' || profile === 'ripple') {
        printPts = pts.map(p=>new THREE.Vector2(p.x+.035,p.y));
        const jacket = printPts.filter((p,i)=>i>1&&i<46);
        const shell = [...jacket, ...jacket.slice().reverse().map(p=>new THREE.Vector2(p.x-.014,p.y)),jacket[0]];
        const jacketGeo = new THREE.LatheGeometry(shell, profile==='ripple'?256:128);
        if(profile==='ripple') {
          const pos=jacketGeo.attributes.position;
          for(let i=0;i<pos.count;i++) {
            const a=Math.atan2(pos.getX(i),pos.getZ(i));
            const r=Math.hypot(pos.getX(i),pos.getZ(i));
            const v=.009*(1+Math.cos(a*96));
            pos.setX(i,pos.getX(i)*(r+v)/r); pos.setZ(i,pos.getZ(i)*(r+v)/r);
          }
          jacketGeo.computeVertexNormals();
        }
        add(jacketGeo,baseMat);
        printPts = pts.map(p=>new THREE.Vector2(p.x+(profile==='ripple'?.057:.038),p.y));
        add(new THREE.TorusGeometry(at(2/48)+.025,.012,10,128),baseMat,[0,-h/2+h*2/48,0],[Math.PI/2,0,0]);
      }
      const inkGeo = new THREE.LatheGeometry(printPts.map(p=>new THREE.Vector2(p.x+.002,p.y)),128);
      const ink = add(inkGeo,printMat); ink.rotation.y=Math.PI; ink.renderOrder=4;
      const rim = plastic ? (pp ? .038 : .021) : .049;
      add(new THREE.TorusGeometry(topR-thick/2,rim,16,128),baseMat,[0,h/2,0],[Math.PI/2,0,0]);
      if (plastic) {
        // Thermoformed stacking bead and concentric base tooling.
        add(new THREE.TorusGeometry(at(.965)+.003,pp?.025:.011,12,128),baseMat,[0,h*.465,0],[Math.PI/2,0,0]);
        for(const f of [.7,.9]) add(new THREE.TorusGeometry(bottomR*f,pp?.015:.008,10,96),baseMat,[0,-h/2+.042,0],[Math.PI/2,0,0]);
      } else {
        add(new THREE.TorusGeometry(bottomR-.025,.024,12,128),baseMat,[0,-h/2+.01,0],[Math.PI/2,0,0]);
        const seam = pts.map(p=>new THREE.Vector3(-.012,p.y,-p.x-.003));
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam),48,.006,6,false),baseMat);
      }
      if(config.showGuides) for(const t of [config.pkg.print?.bottomSafe||.08,1-(config.pkg.print?.topSafe||.08)])
        add(new THREE.TorusGeometry(at(t)+.06,.008,8,128),guideMat,[0,-h/2+h*t,0],[Math.PI/2,0,0]);
      addLid(topR,h/2);
    };
    const addCup = () => addVessel(false);
    const addBowl = () => addVessel(true);

    const addLid = (radius, y) => {
      const lid = config.lid;
      if (!lid) return;
      const clear = (config.lidColor || lid.colors?.[0]) === 'clear';
      const color = lidColor(config.lidColor || lid.colors?.[0] || 'clear');
      const lm = dispose(clear
        ? new THREE.MeshPhysicalMaterial({ color:0xffffff, transparent:false, opacity:1, transmission:lid.material==='pp'?.94:1, thickness:.012, ior:lid.material==='pp'?1.49:1.575, roughness:lid.material==='pp'?.18:.035, clearcoat:0, side:THREE.DoubleSide })
        : new THREE.MeshPhysicalMaterial({ color, roughness:.42, clearcoat:.14, side:THREE.DoubleSide }));
      lm.userData.clearCapable = true;
      lidMaterials.push(lm);

      if (lid.type === 'dome') {
        // Open snap ring and straw aperture: no solid plate across a dome.
        add(new THREE.CylinderGeometry(radius*1.035,radius*1.035,.12,160,1,true),lm,[0,y+.055,0]);
        add(new THREE.TorusGeometry(radius*1.025,.025,16,160),lm,[0,y+.125,0],[Math.PI/2,0,0]);
        add(new THREE.SphereGeometry(radius*.99,160,64,0,Math.PI*2,.095,Math.PI/2-.095),lm,[0,y+.1,0],null,[1,.48,1]);
        add(new THREE.TorusGeometry(radius*.094,.009,12,96),lm,[0,y+.1+radius*.99*.48*Math.cos(.095),0],[Math.PI/2,0,0]);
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
      const size=config.size, bodyR=1.22;
      const unit=bodyR*2/Number(size.body||size.diameter||size.d||65);
      const h=Number(size.height||205)*unit, neckR=Number(size.neck||38)*unit/2;
      const pts=[new THREE.Vector2(0,-h/2+.08),new THREE.Vector2(bodyR*.7,-h/2+.04)];
      for(let i=0;i<=12;i++) { const a=i/12*Math.PI/2; pts.push(new THREE.Vector2(bodyR*.88+bodyR*.12*Math.sin(a),-h/2+.03+bodyR*.12*(1-Math.cos(a)))); }
      pts.push(new THREE.Vector2(bodyR,h*.2));
      for(let i=1;i<=32;i++) { const t=i/32, f=t*t*(3-2*t); pts.push(new THREE.Vector2(bodyR+(neckR-bodyR)*f,h*.2+h*.23*t)); }
      pts.push(new THREE.Vector2(neckR,h/2));
      const inner=pts.slice(2).reverse().map(p=>new THREE.Vector2(Math.max(0,p.x-.015),p.y+.015));
      add(new THREE.LatheGeometry([...pts,...inner,new THREE.Vector2(0,-h/2+.1)],128),baseMat);
      for(const y of [-h*.42,-h*.36,h*.18]) add(new THREE.TorusGeometry(bodyR+.002,.01,10,128),baseMat,[0,y,0],[Math.PI/2,0,0]);
      const label=add(new THREE.CylinderGeometry(bodyR+.003,bodyR+.003,h*.46,128,1,true),panelPrintMat,[0,-h*.06,0]);
      label.rotation.y=Math.PI; label.renderOrder=4;
      add(new THREE.TorusGeometry(neckR*1.21,.025,12,96),baseMat,[0,h*.435,0],[Math.PI/2,0,0]);
      const thread=[];
      for(let i=0;i<=160;i++) {const t=i/160,a=t*Math.PI*4;thread.push(new THREE.Vector3(Math.sin(a)*(neckR+.012),h*.44+t*h*.055,Math.cos(a)*(neckR+.012)));}
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(thread),160,.014,6,false),baseMat);
      const capMat=dispose(new THREE.MeshPhysicalMaterial({color:lidColor(config.lidColor||'white'),roughness:.38}));
      lidMaterials.push(capMat);
      add(new THREE.CylinderGeometry(neckR*1.12,neckR*1.12,.29,96),capMat,[0,h/2+.085,0]);
      add(new THREE.TorusGeometry(neckR*1.1,.023,10,96),capMat,[0,h/2-.095,0],[Math.PI/2,0,0]);
      for(let i=0;i<48;i++){const a=i/48*Math.PI*2;add(new THREE.BoxGeometry(.012,.23,.012),capMat,[Math.sin(a)*neckR*1.12,h/2+.085,Math.cos(a)*neckR*1.12],[0,a,0]);}
    };

    // Thin sheet panels with square folds. No solid volume or oversized bevels.
    const board = (w,h,position,rotation,parent=root) => {
      const t=materialType==='corrugated'?.024:.012;
      const radius=Math.min(.012,Math.max(.004,t*.42));
      const bevel=Math.min(.006,Math.max(.002,t*.22));
      return add(roundedPrismGeometry(THREE,w,h,t,radius,bevel),baseMat,position,rotation,null,parent);
    };
    const panelQuad = (corners,material=baseMat) => {
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(corners.flat(),3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
      geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();return add(geo,material);
    };
    const tray = (w,d,bw,bd,h,cy=0,cover=false) => {
      if(!cover)board(bw,bd,[0,cy-h/2,0],[-Math.PI/2,0,0]);
      const front=[[-bw/2,cy-h/2,bd/2],[bw/2,cy-h/2,bd/2],[w/2,cy+h/2,d/2],[-w/2,cy+h/2,d/2]];
      const back=front.map(([x,y,z])=>[-x,y,-z]);
      const right=[[bw/2,cy-h/2,bd/2],[bw/2,cy-h/2,-bd/2],[w/2,cy+h/2,-d/2],[w/2,cy+h/2,d/2]];
      const left=right.map(([x,y,z])=>[-x,y,-z]);
      for(const face of [front,back,right,left]) {
        panelQuad(face);
        panelQuad(face.map(([x,y,z])=>[x*.996,y,z*.996]));
        const edge=face.slice(2).map(([x,y,z])=>new THREE.Vector3(x,y,z));
        add(new THREE.TubeGeometry(new THREE.LineCurve3(...edge),1,.006,4,false),baseMat);
      }
      if(cover)board(w,d,[0,cy+h/2+.014,0],[-Math.PI/2,0,0]);
      return front;
    };
    const addTaperedBox = () => {
      const s=config.size,unit=4.5/Math.max(s.topW||s.w,s.topD||s.d);
      const w=(s.topW||s.w)*unit,d=(s.topD||s.d)*unit,bw=(s.bottomW||s.w*.8)*unit,bd=(s.bottomD||s.d*.8)*unit,h=s.h*unit;
      tray(w,d,bw,bd,h);
      const slant=Math.hypot(h,(d-bd)/2),angle=Math.atan2((d-bd)/2,h);
      addPlanePrint(bw*.74,slant*.72,[0,0,(d+bd)/4+.01],[angle,0,0]);
      if(config.mode!=='front')addPlanePrint(bw*.74,slant*.72,[0,0,-(d+bd)/4-.01],[-angle,Math.PI,0]);
      if(config.mode==='full')for(const sign of [-1,1]) {
        const sideSlant=Math.hypot(h,(w-bw)/2),sideAngle=Math.atan2((w-bw)/2,h);
        // Euler YXZ aligns the print normal and vertical axis to this side wall.
        const mesh=addPlanePrint(bd*.74,sideSlant*.72,[sign*(w+bw)/4+sign*.01,0,0]);
        mesh.rotation.set(sideAngle,sign*Math.PI/2,0,'YXZ');
      }
      // Four tuck flaps leave the corner construction visible.
      board(w*.98,d*.52,[0,h/2+.013,-d*.24],[-Math.PI/2,0,0]);
      board(w*.98,d*.49,[0,h/2+.026,d*.255],[-Math.PI/2,0,0]);
      for(const sign of [-1,1]) board(d*.85,w*.18,[sign*w*.41,h/2-.01,0],[-Math.PI/2,0,Math.PI/2]);
    };
    const addBox = (kind='folding') => {
      const s=config.size,unit=4.5/Math.max(s.w,s.d),w=s.w*unit,d=s.d*unit,h=s.h*unit;
      const t=materialType==='corrugated'?.024:.012;
      board(w,d,[0,-h/2,0],[-Math.PI/2,0,0]);
      board(w,h,[0,0,d/2]);board(w,h,[0,0,-d/2]);
      for(const sign of [-1,1]) {
        board(d-t,h,[sign*(w/2-t/2),0,0],[0,Math.PI/2,0]);
        board(d*.38,h*.9,[sign*(w/2-t*1.5),0,-d*.29],[0,Math.PI/2,0]);
        board(d*.94,w*.23,[sign*w*.38,h/2-t,0],[-Math.PI/2,0,Math.PI/2]);
      }
      // Hinge, top panel and front tuck are separate sheets with small assembly gaps.
      board(w+t,d+t,[0,h/2+t,0],[-Math.PI/2,0,0]);
      board(w*.84,Math.min(h*.35,.22),[0,h/2-Math.min(h*.175,.11),d/2-t]);
      if(kind==='pizza') {
        for(const sign of [-1,1])board(d*.91,h*.8,[sign*(w/2+t),h*.04,0],[0,Math.PI/2,0]);
        addPlanePrint(w*.84,d*.84,[0,h/2+t*1.6,0],[-Math.PI/2,0,0]);
        addGuideRect(w*.84,d*.84,[0,h/2+t*1.7,0],[-Math.PI/2,0,0]);
        if(config.mode!=='front')addPlanePrint(w*.84,h*.7,[0,0,d/2+t*.7]);
      }else {
        addPlanePrint(w*.88,h*.82,[0,0,d/2+t*.7]);
        addGuideRect(w*.88,h*.82,[0,0,d/2+t*.8]);
        if(config.mode!=='front')addPlanePrint(w*.88,h*.82,[0,0,-d/2-t*.7],[0,Math.PI,0]);
        if(config.mode==='full')addPlanePrint(w*.88,d*.82,[0,h/2+t*1.6,0],[-Math.PI/2,0,0]);
      }
      if(config.mode==='full') {
        addPlanePrint(d*.84,h*.8,[w/2+t*1.7,0,0],[0,Math.PI/2,0]);
        addPlanePrint(d*.84,h*.8,[-w/2-t*1.7,0,0],[0,-Math.PI/2,0]);
      }
      if(materialType==='corrugated') {
        // Exposed E-flute edge under the lid, kept very fine at normal viewing distance.
        const points=[];
        for(let i=0;i<=160;i++)points.push(new THREE.Vector3(-w/2+w*i/160,h/2+.004+Math.sin(i*Math.PI/2)*.008,d/2+.003));
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),160,.003,4,false),baseMat);
      }
    };
    const addClamshell = () => {
      const s=config.size,unit=4.25/Math.max(s.w,s.d),w=s.w*unit,d=s.d*unit,h=s.h*unit;
      tray(w,d,w*.83,d*.83,h*.5,-h*.25);
      // Inverted upper tray, joined by a real rear hinge and front locking tab.
      tray(w*.84,d*.84,w,d,h*.46,h*.24,true);
      board(w*.7,.055,[0,.01,-d/2],[Math.PI/2,0,0]);
      board(w*.22,.15,[0,0,d/2+.015]);
      addPlanePrint(w*.72,d*.72,[0,h*.47+.024,0],[-Math.PI/2,0,0]);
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
      const s=config.size,unit=4.7/s.h,w=s.w*unit,h=s.h*unit,d=s.d*unit;
      const shape=new THREE.Shape();
      shape.moveTo(-w/2,-h/2);shape.lineTo(w/2,-h/2);shape.lineTo(w*.46,h/2);
      shape.quadraticCurveTo(0,h*.25,-w*.46,h/2);shape.closePath();
      const geo=new THREE.ExtrudeGeometry(shape,{depth:.012,bevelEnabled:false});
      add(geo,baseMat,[0,0,d/2]);
      add(geo.clone(),baseMat,[0,0,-d/2]);
      board(w,d,[0,-h/2,0],[-Math.PI/2,0,0]);
      for(const sign of [-1,1])board(d,h*.9,[sign*w*.475,-h*.04,0],[0,Math.PI/2,0]);
      addPlanePrint(w*.72,h*.62,[0,-h*.05,d/2+.016]);
      addGuideRect(w*.72,h*.62,[0,-h*.05,d/2+.02]);
      if(config.mode!=='front')addPlanePrint(w*.72,h*.62,[0,-h*.05,-d/2-.004],[0,Math.PI,0]);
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
    const shadowExtent=Math.max(sizeVec.x,sizeVec.z)*.72+1.1;
    key.shadow.camera.left=-shadowExtent;
    key.shadow.camera.right=shadowExtent;
    key.shadow.camera.top=shadowExtent;
    key.shadow.camera.bottom=-shadowExtent;
    key.shadow.camera.updateProjectionMatrix();
    camera.position.set(maxDim*.11,maxDim*.12,Math.max(6.2,maxDim*2.1));
    camera.lookAt(0,0,0);

    const groundY=-sizeVec.y/2-.025;
    const floorGrid=dispose(new THREE.CanvasTexture(makeBackdrop('grid')));
    floorGrid.colorSpace=THREE.SRGBColorSpace;
    floorGrid.wrapS=floorGrid.wrapT=THREE.RepeatWrapping;
    floorGrid.repeat.set(20,20);
    floorGrid.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    const groundMat=dispose(new THREE.MeshStandardMaterial({color:config.background==='slate'?0x303b49:0xdadce0,roughness:1,metalness:0,envMapIntensity:.3}));
    if(config.background==='grid')groundMat.map=floorGrid;
    ground=add(new THREE.PlaneGeometry(200,200),groundMat,[0,groundY,0],[-Math.PI/2,0,0],null,scene);
    ground.receiveShadow=true;
    ground.castShadow=false;
    const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=512;
    const contactCtx=contactCanvas.getContext('2d'),gradient=contactCtx.createRadialGradient(256,256,24,256,256,252);
    gradient.addColorStop(0,'rgba(28,22,18,.22)');
    gradient.addColorStop(.46,'rgba(28,22,18,.105)');
    gradient.addColorStop(1,'rgba(28,22,18,0)');
    contactCtx.fillStyle=gradient;contactCtx.fillRect(0,0,512,512);
    const contactTex=dispose(new THREE.CanvasTexture(contactCanvas));
    const contactMat=dispose(new THREE.MeshBasicMaterial({map:contactTex,transparent:true,depthWrite:false}));
    contact=add(new THREE.PlaneGeometry(sizeVec.x*1.15,sizeVec.z*1.15),contactMat,[0,groundY+.005,0],[-Math.PI/2,0,0],null,scene);contact.castShadow=false;


    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
    if(signal?.aborted) throw new Error('Scene cancelled');
    const canvas=renderer.domElement;
    const controls=new OrbitControls(camera,canvas);
    controls.enableDamping=false;
    controls.minDistance=.08; controls.maxDistance=maxDim*12;
    controls.zoomToCursor=true; controls.screenSpacePanning=true;
    controls.maxPolarAngle=Math.PI;
    controls.touches.ONE = THREE.TOUCH.ROTATE;
    controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
    controls.addEventListener('change',requestRender);
    const initialPosition=camera.position.clone();
    const homeDirection=camera.position.clone().normalize();
    const initialRoot=root.rotation.clone();
    const raycaster=new THREE.Raycaster();
    const onFocus=e=>{
      const rect=canvas.getBoundingClientRect();
      raycaster.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);
      const hit=raycaster.intersectObject(root,true).find(v=>v.object.isMesh);
      if(!hit)return;
      const direction=camera.position.clone().sub(controls.target).normalize();
      controls.target.copy(hit.point);
      camera.position.copy(hit.point).addScaledVector(direction,Math.max(.15,maxDim*.24));
      controls.update();renderNow();
    };
    canvas.addEventListener('dblclick',onFocus);
    const inspect = view => {
      controls.target.set(0,0,0);
      root.rotation.set(0,0,0);
      const distance=fittedDistance(sizeVec,camera.aspect,camera.fov);
      initialPosition.copy(homeDirection).multiplyScalar(distance);
      if(view==='front')camera.position.set(0,0,distance);
      else if(view==='side')camera.position.set(distance,0,0);
      else if(view==='top')camera.position.set(0,distance,.001);
      else {root.rotation.copy(initialRoot);camera.position.copy(initialPosition);}
      renderer.shadowMap.needsUpdate=true;controls.update();renderNow();
    };
    cleanups.push(()=>{canvas.removeEventListener('dblclick',onFocus);controls.dispose();});

    let firstResize=true;
    let previousAspect=1;
    let qualityMode=config.quality || 'studio';
    const resize=()=>{
      const rect=mount.getBoundingClientRect();
      const w=Math.max(1,rect.width),h=Math.max(1,rect.height);
      const quality=renderQuality(qualityMode,w,h,window.devicePixelRatio || 1,renderer.capabilities.maxTextureSize);
      renderer.setPixelRatio(quality.pixelRatio);
      renderer.setSize(w,h,false);
      if (key.shadow.mapSize.x !== quality.shadowSize) {
        key.shadow.map?.dispose(); key.shadow.map=null;
        key.shadow.mapSize.set(quality.shadowSize,quality.shadowSize);
        renderer.shadowMap.needsUpdate=true;
      }
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
      const distance=fittedDistance(sizeVec,camera.aspect,camera.fov);
      if(firstResize){
        firstResize=false;
        camera.position.copy(homeDirection).multiplyScalar(distance);
      } else if (Math.abs(previousAspect-camera.aspect)>.001) {
        // Preserve orbit, focus and relative zoom on rotation / split-screen.
        const ratio=distance/fittedDistance(sizeVec,previousAspect,camera.fov);
        camera.position.sub(controls.target).multiplyScalar(ratio).add(controls.target);
      }
      previousAspect=camera.aspect;
      initialPosition.copy(homeDirection).multiplyScalar(distance);
      controls.update(); requestRender();
    };
    resize();
    resizeObserver=new ResizeObserver(resize);
    resizeObserver.observe(mount);
    window.addEventListener('resize',resize);
    const onLost=e=>{e.preventDefault();onStatus?.('error');};
    const onRestored=()=>{
      // Render-target pixels are lost with the context: rebake the studio,
      // rather than reusing an empty environment texture after recovery.
      disposables.delete(envTarget);envTarget.dispose();
      envTarget=dispose(makeStudioEnvironment(THREE,renderer));
      scene.environment=envTarget.texture;
      renderer.shadowMap.needsUpdate=true;resize();onStatus?.('ready');
    };
    canvas.addEventListener('webglcontextlost',onLost);
    canvas.addEventListener('webglcontextrestored',onRestored);
    cleanups.push(()=>{
      window.removeEventListener('resize',resize);
      canvas.removeEventListener('webglcontextlost',onLost);
      canvas.removeEventListener('webglcontextrestored',onRestored);
    });
    const setQuality=mode=>{qualityMode=mode;resize();};
    const setBackground=kind=>{
      backdrop.image=makeBackdrop(kind);backdrop.needsUpdate=true;
      groundMat.color.setHex(kind==='slate'?0x303b49:0xdadce0);
      groundMat.map=kind==='grid'?floorGrid:null;groundMat.needsUpdate=true;
      requestRender();
    };
    const exportPNG=()=>{
      renderNow();
      canvas.toBlob(blob=>{
        if(!blob || cancelled)return;
        const url=URL.createObjectURL(blob),link=document.createElement('a');
        link.href=url;link.download=`SKLV-${config.pkg.id}-${config.size.id}.png`;
        link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      },'image/png');
    };

    let lastAppearance = {
      baseColor: config.baseColor,
      lidColor: config.lidColor,
      logoSrc: config.logoSrc,
      brandText: config.brandText,
      scale: config.scale,
      x: config.x,
      y: config.y,
      rotation: config.rotation, safeLock: config.safeLock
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
        rotation: nextConfig.rotation, safeLock: nextConfig.safeLock
      };

      const artworkChanged =
        nextAppearance.logoSrc !== lastAppearance.logoSrc ||
        nextAppearance.brandText !== lastAppearance.brandText ||
        nextAppearance.scale !== lastAppearance.scale ||
        nextAppearance.x !== lastAppearance.x ||
        nextAppearance.y !== lastAppearance.y ||
        nextAppearance.rotation !== lastAppearance.rotation ||
        nextAppearance.safeLock !== lastAppearance.safeLock ||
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
        panelLayers.forEach(layer=>{drawArtworkCanvas(layer.canvas,nextConfig,layer.aspect,image);layer.texture.needsUpdate=true;});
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
          const clear=material.userData.clearCapable && nextConfig.lidColor==='clear';
          material.color?.setHex?.(clear?0xffffff:nextLidColor);
          if(material.userData.clearCapable){
            material.transmission=clear?(nextConfig.lid?.material==='pp'?.94:1):0;
            material.roughness=clear?(nextConfig.lid?.material==='pp'?.18:.035):.42;
          }
          material.needsUpdate = true;
        });
      }

      if(lidColorChanged){
        root.traverse(mesh=>{
          if(mesh.isMesh && lidMaterials.includes(mesh.material)){
            mesh.castShadow=!mesh.material.transmission;mesh.receiveShadow=!mesh.material.transmission;
          }
        });
        renderer.shadowMap.needsUpdate=true;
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
      renderer?.domElement?.remove();
    };

    return { updateAppearance, destroy, inspect, setQuality, setBackground, exportPNG };
  } catch (error) {
    resizeObserver?.disconnect();
    cleanups.forEach(fn=>{try{fn();}catch{}});
    disposables.forEach(item=>item.dispose?.());
    renderer?.dispose(); renderer?.domElement?.remove();
    if (!signal?.aborted) { console.error('[configurator]', error); onStatus?.('error'); }
  }

  return {
    updateAppearance: async () => {},
    destroy: () => {
      cancelled = true;
      resizeObserver?.disconnect();
      renderer?.dispose?.();
      renderer?.domElement?.remove();
    }
  };
}


