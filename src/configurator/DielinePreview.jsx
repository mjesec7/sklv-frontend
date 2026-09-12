import React from 'react';

const CUT = '#2f2a26';
const FOLD = '#81766e';
const SAFE = '#8b1e32';
const BLEED = '#bd8c36';

const polar = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];

function annularSectorPath(cx, cy, outer, inner, start, end) {
  const [ox1, oy1] = polar(cx, cy, outer, start);
  const [ox2, oy2] = polar(cx, cy, outer, end);
  const [ix2, iy2] = polar(cx, cy, inner, end);
  const [ix1, iy1] = polar(cx, cy, inner, start);
  const large = Math.abs(end - start) > Math.PI ? 1 : 0;
  return [
    `M ${ox1} ${oy1}`,
    `A ${outer} ${outer} 0 ${large} 1 ${ox2} ${oy2}`,
    `L ${ix2} ${iy2}`,
    `A ${inner} ${inner} 0 ${large} 0 ${ix1} ${iy1}`,
    'Z'
  ].join(' ');
}

function Artwork({ clipId, area, logoSrc, scale, x, y, rotation, brandText, mode = 'front', ink = '#211c19', opacity = 1 }) {
  const [ax, ay, aw, ah] = area;
  const cx = ax + aw / 2 + (x / 100) * aw * 0.42;
  const cy = ay + ah / 2 + (y / 100) * ah * 0.36;
  const coverage = mode === 'full' ? 1.08 : mode === 'wrap' ? 0.82 : 0.55;
  const w = aw * coverage * (scale / 100);
  const h = ah * (mode === 'full' ? 1.08 : 0.58) * (scale / 100);

  return (
    <g clipPath={clipId ? `url(#${clipId})` : undefined} opacity={opacity}>
      {logoSrc ? (
        <image
          href={logoSrc}
          x={cx - w / 2}
          y={cy - h / 2}
          width={w}
          height={h}
          preserveAspectRatio={mode === 'full' ? 'xMidYMid slice' : 'xMidYMid meet'}
          transform={`rotate(${rotation} ${cx} ${cy})`}
        />
      ) : (
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill={ink} opacity=".58" fontSize="18" fontWeight="800">
          YOUR LOGO
        </text>
      )}
      {brandText && (
        <text x={cx} y={cy + h * 0.44} textAnchor="middle" fill={ink} fontSize="11" fontWeight="800">
          {brandText.slice(0, 24)}
        </text>
      )}
    </g>
  );
}

function Legend({ text }) {
  return (
    <g transform="translate(34 392)">
      <line x1="0" y1="0" x2="28" y2="0" stroke={CUT} strokeWidth="2" />
      <text x="36" y="4" fontSize="10" fill="#5e554e">{text.cutLine}</text>
      <line x1="132" y1="0" x2="160" y2="0" stroke={FOLD} strokeWidth="1.8" strokeDasharray="6 5" />
      <text x="168" y="4" fontSize="10" fill="#5e554e">{text.foldLine}</text>
      <line x1="278" y1="0" x2="306" y2="0" stroke={SAFE} strokeWidth="1.8" strokeDasharray="3 4" />
      <text x="314" y="4" fontSize="10" fill="#5e554e">{text.safeLine}</text>
      <line x1="420" y1="0" x2="448" y2="0" stroke={BLEED} strokeWidth="1.4" strokeDasharray="2 4" />
      <text x="456" y="4" fontSize="10" fill="#5e554e">{text.bleedLine}</text>
    </g>
  );
}

function CupDieline({ config, text }) {
  const { size, pkg, baseColor } = config;
  const topRmm = Number(size.top || 90) / 2;
  const bottomRmm = Number(size.bottom || Math.max(10, Number(size.top || 90) * 0.68)) / 2;
  const hmm = Number(size.height || 100);
  const diff = Math.max(0.01, topRmm - bottomRmm);
  const slant = Math.sqrt(diff * diff + hmm * hmm);
  const physicalCut = pkg.flat === 'cup-blank';

  if (Math.abs(topRmm - bottomRmm) < 0.5) {
    const x = 112, y = 88, w = 376, h = 244;
    const sx = x + w * (pkg.print?.sideSafe || 0.05);
    const sy = y + h * (pkg.print?.topSafe || 0.08);
    const sw = w * (1 - (pkg.print?.sideSafe || 0.05) * 2);
    const sh = h * (1 - (pkg.print?.topSafe || 0.08) - (pkg.print?.bottomSafe || 0.08));
    return (
      <g>
        <defs><clipPath id="cup-safe"><rect x={sx} y={sy} width={sw} height={sh} /></clipPath></defs>
        <rect x={x} y={y} width={w} height={h} rx="2" fill={baseColor} stroke={CUT} strokeWidth="2" />
        <rect x={sx} y={sy} width={sw} height={sh} fill="none" stroke={SAFE} strokeWidth="1.7" strokeDasharray="4 5" />
        <Artwork clipId="cup-safe" area={[sx, sy, sw, sh]} {...config} />
        <text x="300" y="58" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">
          {physicalCut ? text.geometryBlank : text.unwrappedPrint}
        </text>
      </g>
    );
  }

  const outerMm = slant * topRmm / diff;
  const innerMm = slant * bottomRmm / diff;
  const theta = Math.min(Math.PI * 1.6, (2 * Math.PI * topRmm) / outerMm);
  const scale = 218 / outerMm;
  const outer = outerMm * scale;
  const inner = innerMm * scale;
  const cx = 300;
  const cy = 348;
  const start = -Math.PI / 2 - theta / 2;
  const end = -Math.PI / 2 + theta / 2;
  const blankPath = annularSectorPath(cx, cy, outer, inner, start, end);

  const topSafeMm = slant * (pkg.print?.topSafe || 0.08);
  const bottomSafeMm = slant * (pkg.print?.bottomSafe || 0.08);
  const sideSafe = pkg.print?.sideSafe || 0.04;
  const safeOuter = Math.max(inner + 10, outer - topSafeMm * scale);
  const safeInner = Math.min(safeOuter - 8, inner + bottomSafeMm * scale);
  const safeStart = start + theta * sideSafe;
  const safeEnd = end - theta * sideSafe;
  const safePath = annularSectorPath(cx, cy, safeOuter, safeInner, safeStart, safeEnd);

  const xs = [polar(cx, cy, safeOuter, safeStart)[0], polar(cx, cy, safeOuter, safeEnd)[0], polar(cx, cy, safeInner, safeStart)[0], polar(cx, cy, safeInner, safeEnd)[0]];
  const ys = [polar(cx, cy, safeOuter, safeStart)[1], polar(cx, cy, safeOuter, safeEnd)[1], polar(cx, cy, safeInner, safeStart)[1], polar(cx, cy, safeInner, safeEnd)[1]];
  const area = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];

  return (
    <g>
      <defs>
        <clipPath id="cup-safe"><path d={safePath} /></clipPath>
      </defs>
      {physicalCut && <path d={blankPath} fill="none" stroke={BLEED} strokeWidth="7" opacity=".22" strokeLinejoin="round" />}
      <path d={blankPath} fill={baseColor} stroke={CUT} strokeWidth="2" strokeLinejoin="round" />
      <path d={safePath} fill="none" stroke={SAFE} strokeWidth="1.7" strokeDasharray="4 5" />
      <Artwork clipId="cup-safe" area={area} {...config} />
      <text x="300" y="58" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">
        {physicalCut ? text.geometryBlank : text.unwrappedPrint}
      </text>
      <text x="300" y="76" textAnchor="middle" fontSize="10" fill="#776b62">
        Ø{size.top} → Ø{size.bottom} · H {size.height} mm
      </text>
    </g>
  );
}

function LabelDieline({ config, text }) {
  const x = 105, y = 90, w = 390, h = 235;
  const safe = [x + 18, y + 18, w - 36, h - 36];
  return (
    <g>
      <defs><clipPath id="label-safe"><rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} rx="4" /></clipPath></defs>
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx="5" fill="none" stroke={BLEED} strokeDasharray="2 4" />
      <rect x={x} y={y} width={w} height={h} rx="4" fill={config.baseColor} stroke={CUT} strokeWidth="2" />
      <rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} rx="4" fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <Artwork clipId="label-safe" area={safe} {...config} />
      <text x="300" y="58" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.labelTemplate}</text>
    </g>
  );
}

function CartonNet({ config, text, tall = false }) {
  const { size, baseColor } = config;
  const W = Number(size.w || 180);
  const D = Number(size.d || W * 0.72);
  const H = Number(size.h || 90);
  const glue = Math.max(14, Math.min(28, W * 0.12));
  const flap = Math.min(D * 0.55, H * (tall ? 0.5 : 0.75));
  const totalMm = glue + 2 * W + 2 * D;
  const verticalMm = H + flap * 2;
  const s = Math.min(520 / totalMm, 270 / verticalMm);
  const x0 = 40 + (520 - totalMm * s) / 2;
  const yBody = 75 + flap * s;
  const bodyH = H * s;
  const flapH = flap * s;
  const widths = [glue, D, W, D, W].map(v => v * s);
  const xs = [x0];
  widths.forEach(v => xs.push(xs[xs.length - 1] + v));
  const frontX = xs[2];
  const frontW = widths[2];
  const safePad = Math.max(7, frontW * 0.06);
  const safe = [frontX + safePad, yBody + safePad, frontW - safePad * 2, bodyH - safePad * 2];
  const backPad = Math.max(7, widths[4] * 0.06);
  const backSafe = [xs[4] + backPad, yBody + safePad, widths[4] - backPad * 2, bodyH - safePad * 2];
  const sidePad = Math.max(5, widths[1] * 0.08);
  const sideSafeA = [xs[1] + sidePad, yBody + safePad, widths[1] - sidePad * 2, bodyH - safePad * 2];
  const sideSafeB = [xs[3] + sidePad, yBody + safePad, widths[3] - sidePad * 2, bodyH - safePad * 2];

  return (
    <g>
      <defs>
        <clipPath id="carton-safe"><rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} /></clipPath>
        <clipPath id="carton-back"><rect x={backSafe[0]} y={backSafe[1]} width={backSafe[2]} height={backSafe[3]} /></clipPath>
        <clipPath id="carton-side-a"><rect x={sideSafeA[0]} y={sideSafeA[1]} width={sideSafeA[2]} height={sideSafeA[3]} /></clipPath>
        <clipPath id="carton-side-b"><rect x={sideSafeB[0]} y={sideSafeB[1]} width={sideSafeB[2]} height={sideSafeB[3]} /></clipPath>
      </defs>

      <path
        d={`M ${xs[0]} ${yBody} L ${xs[1]} ${yBody} L ${xs[1]} ${yBody - flapH * .45}
            Q ${xs[1] + widths[1] * .5} ${yBody - flapH} ${xs[2]} ${yBody - flapH * .45}
            L ${xs[2]} ${yBody - flapH} L ${xs[3]} ${yBody - flapH}
            L ${xs[3]} ${yBody - flapH * .45}
            Q ${xs[3] + widths[3] * .5} ${yBody - flapH} ${xs[4]} ${yBody - flapH * .45}
            L ${xs[4]} ${yBody - flapH} L ${xs[5]} ${yBody - flapH}
            L ${xs[5]} ${yBody + bodyH + flapH}
            L ${xs[4]} ${yBody + bodyH + flapH}
            L ${xs[4]} ${yBody + bodyH + flapH * .45}
            Q ${xs[3] + widths[3] * .5} ${yBody + bodyH + flapH} ${xs[3]} ${yBody + bodyH + flapH * .45}
            L ${xs[3]} ${yBody + bodyH + flapH}
            L ${xs[2]} ${yBody + bodyH + flapH}
            L ${xs[2]} ${yBody + bodyH + flapH * .45}
            Q ${xs[1] + widths[1] * .5} ${yBody + bodyH + flapH} ${xs[1]} ${yBody + bodyH + flapH * .45}
            L ${xs[1]} ${yBody + bodyH}
            L ${xs[0]} ${yBody + bodyH - 9}
            Z`}
        fill={baseColor}
        stroke={CUT}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {[xs[1], xs[2], xs[3], xs[4]].map((xv, i) => (
        <line key={i} x1={xv} y1={yBody} x2={xv} y2={yBody + bodyH} stroke={FOLD} strokeWidth="1.5" strokeDasharray="6 5" />
      ))}
      {[[xs[1], xs[2]], [xs[2], xs[3]], [xs[3], xs[4]], [xs[4], xs[5]]].map(([a,b], i) => (
        <React.Fragment key={i}>
          <line x1={a} y1={yBody} x2={b} y2={yBody} stroke={FOLD} strokeWidth="1.5" strokeDasharray="6 5" />
          <line x1={a} y1={yBody + bodyH} x2={b} y2={yBody + bodyH} stroke={FOLD} strokeWidth="1.5" strokeDasharray="6 5" />
        </React.Fragment>
      ))}

      <rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <Artwork clipId="carton-safe" area={safe} {...config} />
      {config.mode !== 'front' && (
        <>
          <rect x={backSafe[0]} y={backSafe[1]} width={backSafe[2]} height={backSafe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
          <Artwork clipId="carton-back" area={backSafe} {...config} />
        </>
      )}
      {config.mode === 'full' && (
        <>
          <rect x={sideSafeA[0]} y={sideSafeA[1]} width={sideSafeA[2]} height={sideSafeA[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
          <rect x={sideSafeB[0]} y={sideSafeB[1]} width={sideSafeB[2]} height={sideSafeB[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
          <Artwork clipId="carton-side-a" area={sideSafeA} {...config} />
          <Artwork clipId="carton-side-b" area={sideSafeB} {...config} />
        </>
      )}
      <text x="300" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.cartonNet}</text>
      <text x="300" y="59" textAnchor="middle" fontSize="10" fill="#776b62">{W} × {D} × {H} mm</text>
    </g>
  );
}

function TaperedCarton({ config, text }) {
  const { size, baseColor } = config;
  const topW = Number(size.topW || size.w || 110);
  const topD = Number(size.topD || size.d || 90);
  const bottomW = Number(size.bottomW || topW * .72);
  const bottomD = Number(size.bottomD || topD * .72);
  const H = Number(size.h || 110);
  const widths = [topD, topW, topD, topW];
  const scale = Math.min(500 / widths.reduce((a,b) => a + b, 0), 2.1);
  const yTop = 112;
  const bodyH = H * scale;
  let x = 50 + (500 - widths.reduce((a,b) => a + b, 0) * scale) / 2;
  const panels = widths.map((top, i) => {
    const bottom = (i % 2 === 0 ? bottomD : bottomW);
    const topPx = top * scale;
    const bottomPx = bottom * scale;
    const data = { x, topPx, bottomPx, shift: (topPx - bottomPx) / 2 };
    x += topPx;
    return data;
  });
  const front = panels[1];
  const safeW = Math.min(front.topPx, front.bottomPx) * .74;
  const safe = [front.x + front.topPx / 2 - safeW / 2, yTop + bodyH * .14, safeW, bodyH * .72];

  return (
    <g>
      <defs><clipPath id="taper-safe"><rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} /></clipPath></defs>
      {panels.map((p, i) => (
        <g key={i}>
          <path d={`M ${p.x} ${yTop} L ${p.x + p.topPx} ${yTop} L ${p.x + p.topPx - p.shift} ${yTop + bodyH} L ${p.x + p.shift} ${yTop + bodyH} Z`} fill={baseColor} stroke={CUT} strokeWidth="1.8" />
          <path d={`M ${p.x} ${yTop} L ${p.x + p.topPx * .12} 75 L ${p.x + p.topPx * .88} 75 L ${p.x + p.topPx} ${yTop} Z`} fill={baseColor} stroke={CUT} strokeWidth="1.6" />
          <path d={`M ${p.x + p.shift} ${yTop + bodyH} L ${p.x + p.shift + p.bottomPx * .14} ${yTop + bodyH + 38} L ${p.x + p.shift + p.bottomPx * .86} ${yTop + bodyH + 38} L ${p.x + p.topPx - p.shift} ${yTop + bodyH} Z`} fill={baseColor} stroke={CUT} strokeWidth="1.6" />
          <line x1={p.x} y1={yTop} x2={p.x + p.topPx} y2={yTop} stroke={FOLD} strokeDasharray="6 5" />
          <line x1={p.x + p.shift} y1={yTop + bodyH} x2={p.x + p.topPx - p.shift} y2={yTop + bodyH} stroke={FOLD} strokeDasharray="6 5" />
        </g>
      ))}
      {panels.slice(1).map((p, i) => <line key={i} x1={p.x} y1={yTop} x2={p.x + p.shift} y2={yTop + bodyH} stroke={FOLD} strokeDasharray="6 5" />)}
      <rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <Artwork clipId="taper-safe" area={safe} {...config} />
      <text x="300" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.taperedNet}</text>
    </g>
  );
}

function TrayNet({ config, text }) {
  const { size, baseColor } = config;
  const W = Number(size.w || 170), D = Number(size.d || 120), H = Number(size.h || 70);
  const s = Math.min(260 / W, 170 / D, 0.95);
  const bw = W * s, bd = D * s, wall = H * s;
  const x = 300 - bw / 2, y = 215 - bd / 2;

  const frontPath = `M ${x} ${y + bd} L ${x + bw} ${y + bd} L ${x + bw - wall * .35} ${y + bd + wall} L ${x + wall * .35} ${y + bd + wall} Z`;
  const rearPath = `M ${x} ${y} L ${x + bw} ${y} L ${x + bw - wall * .35} ${y - wall} L ${x + wall * .35} ${y - wall} Z`;
  const leftPath = `M ${x} ${y} L ${x} ${y + bd} L ${x - wall} ${y + bd - wall * .25} L ${x - wall} ${y + wall * .25} Z`;
  const rightPath = `M ${x + bw} ${y} L ${x + bw} ${y + bd} L ${x + bw + wall} ${y + bd - wall * .25} L ${x + bw + wall} ${y + wall * .25} Z`;

  const frontSafe = [x + wall * .45, y + bd + wall * .14, bw - wall * .9, wall * .68];
  const rearSafe = [x + wall * .45, y - wall * .82, bw - wall * .9, wall * .68];
  const sideSafeH = Math.max(12, bd - wall * .8);
  const leftSafe = [x - wall * .82, y + wall * .4, wall * .66, sideSafeH];
  const rightSafe = [x + bw + wall * .16, y + wall * .4, wall * .66, sideSafeH];

  return (
    <g>
      <defs>
        <clipPath id="tray-front"><path d={frontPath} /></clipPath>
        <clipPath id="tray-rear"><path d={rearPath} /></clipPath>
        <clipPath id="tray-left"><path d={leftPath} /></clipPath>
        <clipPath id="tray-right"><path d={rightPath} /></clipPath>
      </defs>
      <rect x={x} y={y} width={bw} height={bd} fill={baseColor} stroke={CUT} strokeWidth="2" />
      <path d={rearPath} fill={baseColor} stroke={CUT} />
      <path d={frontPath} fill={baseColor} stroke={CUT} />
      <path d={leftPath} fill={baseColor} stroke={CUT} />
      <path d={rightPath} fill={baseColor} stroke={CUT} />
      <rect x={x} y={y} width={bw} height={bd} fill="none" stroke={FOLD} strokeDasharray="6 5" />

      <rect x={frontSafe[0]} y={frontSafe[1]} width={frontSafe[2]} height={frontSafe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <Artwork clipId="tray-front" area={frontSafe} {...config} />

      {config.mode !== 'front' && (
        <>
          <rect x={rearSafe[0]} y={rearSafe[1]} width={rearSafe[2]} height={rearSafe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
          <Artwork clipId="tray-rear" area={rearSafe} {...config} />
        </>
      )}

      {config.mode === 'full' && (
        <>
          <rect x={leftSafe[0]} y={leftSafe[1]} width={leftSafe[2]} height={leftSafe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
          <rect x={rightSafe[0]} y={rightSafe[1]} width={rightSafe[2]} height={rightSafe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
          <Artwork clipId="tray-left" area={leftSafe} {...config} />
          <Artwork clipId="tray-right" area={rightSafe} {...config} />
        </>
      )}

      <text x="300" y="46" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.trayNet}</text>
    </g>
  );
}

function ClamshellNet({ config, text }) {
  const { size, baseColor } = config;
  const W = Number(size.w || 120), D = Number(size.d || 120), H = Number(size.h || 75);
  const s = Math.min(230 / W, 125 / D, .9);
  const w = W * s, d = D * s, wall = H * s * .52;
  const x = 300 - w / 2;
  const lidY = 62;
  const baseY = lidY + d + wall + 12;
  const safe = [x + w * .1, lidY + d * .1, w * .8, d * .8];
  return (
    <g>
      <defs><clipPath id="clam-safe"><rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} /></clipPath></defs>
      <rect x={x} y={lidY} width={w} height={d} fill={baseColor} stroke={CUT} strokeWidth="2" />
      <rect x={x} y={baseY} width={w} height={d} fill={baseColor} stroke={CUT} strokeWidth="2" />
      <rect x={x} y={lidY + d} width={w} height={wall} fill={baseColor} stroke={CUT} />
      <path d={`M ${x} ${lidY} L ${x - wall} ${lidY + wall * .35} L ${x - wall} ${lidY + d - wall * .35} L ${x} ${lidY + d} Z`} fill={baseColor} stroke={CUT} />
      <path d={`M ${x + w} ${lidY} L ${x + w + wall} ${lidY + wall * .35} L ${x + w + wall} ${lidY + d - wall * .35} L ${x + w} ${lidY + d} Z`} fill={baseColor} stroke={CUT} />
      <path d={`M ${x} ${baseY} L ${x - wall} ${baseY + wall * .35} L ${x - wall} ${baseY + d - wall * .35} L ${x} ${baseY + d} Z`} fill={baseColor} stroke={CUT} />
      <path d={`M ${x + w} ${baseY} L ${x + w + wall} ${baseY + wall * .35} L ${x + w + wall} ${baseY + d - wall * .35} L ${x + w} ${baseY + d} Z`} fill={baseColor} stroke={CUT} />
      <line x1={x} y1={lidY + d} x2={x + w} y2={lidY + d} stroke={FOLD} strokeDasharray="6 5" />
      <line x1={x} y1={baseY} x2={x + w} y2={baseY} stroke={FOLD} strokeDasharray="6 5" />
      <rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <Artwork clipId="clam-safe" area={safe} {...config} />
      <text x="300" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.clamshellNet}</text>
    </g>
  );
}

function PizzaNet({ config, text }) {
  const { size, baseColor } = config;
  const W = Number(size.w || 300), H = Number(size.h || 45);
  const s = Math.min(215 / W, 1);
  const w = W * s, wall = Math.max(24, H * s);
  const x = 300 - w / 2;
  const baseY = 232;
  const lidY = baseY - w - wall;
  const safe = [x + w * .08, lidY + w * .08, w * .84, w * .84];
  return (
    <g>
      <defs><clipPath id="pizza-safe"><rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} /></clipPath></defs>
      <rect x={x} y={lidY} width={w} height={w} fill={baseColor} stroke={CUT} strokeWidth="2" />
      <rect x={x} y={baseY} width={w} height={w} fill={baseColor} stroke={CUT} strokeWidth="2" />
      <rect x={x} y={lidY + w} width={w} height={wall} fill={baseColor} stroke={CUT} />
      <rect x={x - wall} y={baseY} width={wall} height={w} fill={baseColor} stroke={CUT} />
      <rect x={x + w} y={baseY} width={wall} height={w} fill={baseColor} stroke={CUT} />
      <rect x={x} y={baseY + w} width={w} height={wall} fill={baseColor} stroke={CUT} />
      <line x1={x} y1={lidY + w} x2={x + w} y2={lidY + w} stroke={FOLD} strokeDasharray="6 5" />
      <line x1={x} y1={baseY} x2={x + w} y2={baseY} stroke={FOLD} strokeDasharray="6 5" />
      <rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <Artwork clipId="pizza-safe" area={safe} {...config} />
      <text x="300" y="38" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.pizzaNet}</text>
    </g>
  );
}

function SleeveNet({ config, text }) {
  const { size, baseColor } = config;
  const w = 210, h = 250;
  const x = 195, y = 78;
  const safe = [x + 20, y + 24, w - 40, h - 48];
  return (
    <g>
      <defs><clipPath id="sleeve-safe"><path d={`M ${x+18} ${y} H ${x+w-18} L ${x+w} ${y+h} H ${x} Z`} /></clipPath></defs>
      <path d={`M ${x+18} ${y} H ${x+w-18} L ${x+w} ${y+h} H ${x} Z`} fill={baseColor} stroke={CUT} strokeWidth="2" />
      <path d={`M ${x+w} ${y+h} L ${x+w+36} ${y+h-8} L ${x+w+18} ${y+10} L ${x+w-18} ${y} Z`} fill={baseColor} stroke={CUT} />
      <line x1={x+w-18} y1={y} x2={x+w} y2={y+h} stroke={FOLD} strokeDasharray="6 5" />
      <rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <Artwork clipId="sleeve-safe" area={safe} {...config} />
      <text x="300" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.sleeveNet}</text>
      <text x="300" y="59" textAnchor="middle" fontSize="10" fill="#776b62">{size.label}</text>
    </g>
  );
}

function BagSheet({ config, text }) {
  const { size, baseColor } = config;
  const W = Number(size.w || 260), D = Number(size.d || 120), H = Number(size.h || 320);
  const glue = Math.max(16, D * .16);
  const total = W * 2 + D * 2 + glue;
  const s = Math.min(520 / total, 280 / (H + D * .7));
  const x0 = 40 + (520 - total * s) / 2;
  const y = 70;
  const bodyH = H * s;
  const bottomH = D * .55 * s;
  const widths = [glue, D, W, D, W].map(v => v * s);
  const xs = [x0];
  widths.forEach(v => xs.push(xs[xs.length - 1] + v));
  const frontX = xs[2], frontW = widths[2];
  const safe = [frontX + frontW * .09, y + bodyH * .13, frontW * .82, bodyH * .72];
  const backSafe = [xs[4] + widths[4] * .09, y + bodyH * .13, widths[4] * .82, bodyH * .72];
  const gussetA = [xs[1] + widths[1] * .14, y + bodyH * .15, widths[1] * .72, bodyH * .68];
  const gussetB = [xs[3] + widths[3] * .14, y + bodyH * .15, widths[3] * .72, bodyH * .68];

  return (
    <g>
      <defs>
        <clipPath id="bag-safe"><rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} /></clipPath>
        <clipPath id="bag-back"><rect x={backSafe[0]} y={backSafe[1]} width={backSafe[2]} height={backSafe[3]} /></clipPath>
        <clipPath id="bag-gusset-a"><rect x={gussetA[0]} y={gussetA[1]} width={gussetA[2]} height={gussetA[3]} /></clipPath>
        <clipPath id="bag-gusset-b"><rect x={gussetB[0]} y={gussetB[1]} width={gussetB[2]} height={gussetB[3]} /></clipPath>
      </defs>
      <rect x={x0} y={y} width={total * s} height={bodyH} fill={baseColor} stroke={CUT} strokeWidth="2" />
      <path d={`M ${x0} ${y + bodyH} H ${x0 + total*s} V ${y + bodyH + bottomH}
        L ${xs[4]} ${y + bodyH + bottomH*.72} L ${xs[3]} ${y + bodyH + bottomH}
        L ${xs[2]} ${y + bodyH + bottomH*.72} L ${xs[1]} ${y + bodyH + bottomH} L ${x0} ${y+bodyH+bottomH} Z`} fill={baseColor} stroke={CUT} strokeWidth="1.7" />
      {[xs[1], xs[2], xs[3], xs[4]].map((xv,i)=><line key={i} x1={xv} y1={y} x2={xv} y2={y+bodyH} stroke={FOLD} strokeDasharray="6 5" />)}
      <line x1={x0} y1={y+bodyH} x2={x0+total*s} y2={y+bodyH} stroke={FOLD} strokeDasharray="6 5" />
      <rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <Artwork clipId="bag-safe" area={safe} {...config} />
      {config.mode !== 'front' && (
        <>
          <rect x={backSafe[0]} y={backSafe[1]} width={backSafe[2]} height={backSafe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
          <Artwork clipId="bag-back" area={backSafe} {...config} />
        </>
      )}
      {config.mode === 'full' && (
        <>
          <rect x={gussetA[0]} y={gussetA[1]} width={gussetA[2]} height={gussetA[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
          <rect x={gussetB[0]} y={gussetB[1]} width={gussetB[2]} height={gussetB[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
          <Artwork clipId="bag-gusset-a" area={gussetA} {...config} />
          <Artwork clipId="bag-gusset-b" area={gussetB} {...config} />
        </>
      )}
      <text x="300" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.bagSheet}</text>
    </g>
  );
}

function PouchSheet({ config, text }) {
  const { size, baseColor } = config;
  const W = Number(size.w || 160), H = Number(size.h || 230), G = Number(size.gusset || 40);
  const s = Math.min(215 / W, 280 / H);
  const w = W*s, h=H*s, g=G*s;
  const gap = 28, x1=300-gap/2-w, x2=300+gap/2, y=72;
  const safe=[x1+w*.08,y+h*.12,w*.84,h*.72];
  const backSafe=[x2+w*.08,y+h*.12,w*.84,h*.72];
  return (
    <g>
      <defs>
        <clipPath id="pouch-safe"><rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} /></clipPath>
        <clipPath id="pouch-back"><rect x={backSafe[0]} y={backSafe[1]} width={backSafe[2]} height={backSafe[3]} /></clipPath>
      </defs>
      <rect x={x1} y={y} width={w} height={h} rx="5" fill={baseColor} stroke={CUT} strokeWidth="2" />
      <rect x={x2} y={y} width={w} height={h} rx="5" fill={baseColor} stroke={CUT} strokeWidth="2" />
      <path d={`M ${x1} ${y+h} H ${x1+w} L ${x1+w-g*.35} ${y+h+g} H ${x1+g*.35} Z`} fill={baseColor} stroke={CUT} />
      <path d={`M ${x2} ${y+h} H ${x2+w} L ${x2+w-g*.35} ${y+h+g} H ${x2+g*.35} Z`} fill={baseColor} stroke={CUT} />
      <line x1={x1} y1={y+22} x2={x1+w} y2={y+22} stroke={FOLD} strokeDasharray="6 5" />
      <line x1={x2} y1={y+22} x2={x2+w} y2={y+22} stroke={FOLD} strokeDasharray="6 5" />
      <rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <Artwork clipId="pouch-safe" area={safe} {...config} />
      {config.mode !== 'front' && (
        <>
          <rect x={backSafe[0]} y={backSafe[1]} width={backSafe[2]} height={backSafe[3]} fill="none" stroke={SAFE} strokeDasharray="4 5" />
          <Artwork clipId="pouch-back" area={backSafe} {...config} />
        </>
      )}
      <text x="300" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.pouchSheet}</text>
    </g>
  );
}

function PulpTool({ config, text }) {
  const four = config.size.cups === 4;
  const positions = four ? [[220,160],[380,160],[220,285],[380,285]] : [[225,220],[375,220]];
  return (
    <g>
      <rect x="105" y="92" width="390" height="250" rx="28" fill={config.baseColor} stroke={CUT} strokeWidth="2" />
      {positions.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="52" fill="#f1e9dc" stroke={CUT} strokeWidth="2" />)}
      <path d="M278 125 H322 V310 H278 Z" fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <text x="300" y="49" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.mouldTool}</text>
      <text x="300" y="68" textAnchor="middle" fontSize="10" fill="#776b62">{text.noDielinePulp}</text>
    </g>
  );
}

function CarrierNet({ config, text }) {
  const { size, baseColor } = config;
  const four = size.cups === 4;
  const w = four ? 250 : 320;
  const h = four ? 250 : 150;
  const x=300-w/2, y=210-h/2;
  const holes = four ? [[x+w*.3,y+h*.3],[x+w*.7,y+h*.3],[x+w*.3,y+h*.7],[x+w*.7,y+h*.7]] : [[x+w*.32,y+h*.5],[x+w*.68,y+h*.5]];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="16" fill={baseColor} stroke={CUT} strokeWidth="2" />
      {holes.map(([hx,hy],i)=><circle key={i} cx={hx} cy={hy} r="34" fill="#f1e9dc" stroke={CUT} strokeWidth="2" />)}
      <rect x={x+12} y={y+12} width={w-24} height={h-24} rx="11" fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <text x="300" y="52" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.carrierNet}</text>
    </g>
  );
}

function HolderNet({ config, text }) {
  const w = config.size.cups === 4 ? 360 : 300;
  const h = 205;
  const x=300-w/2, y=110;
  return (
    <g>
      <path d={`M ${x+25} ${y} H ${x+w-25} L ${x+w} ${y+h} H ${x} Z`} fill={config.baseColor} stroke={CUT} strokeWidth="2" />
      <rect x={x+w*.39} y={y+20} width={w*.22} height={h-40} rx="10" fill="#f1e9dc" stroke={CUT} />
      <line x1={x+w*.5} y1={y} x2={x+w*.5} y2={y+h} stroke={FOLD} strokeDasharray="6 5" />
      <rect x={x+32} y={y+28} width={w*.28} height={h-56} fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <text x="300" y="52" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.holderNet}</text>
    </g>
  );
}

export default function DielinePreview({ config, text }) {
  const isPulpCarrier = config.pkg.model === 'carrier' && config.material?.type === 'pulp';
  let content;

  if (isPulpCarrier) content = <PulpTool config={config} text={text} />;
  else {
    switch (config.pkg.flat) {
      case 'cup-blank':
      case 'frustum-print':
        content = <CupDieline config={config} text={text} />;
        break;
      case 'label':
        content = <LabelDieline config={config} text={text} />;
        break;
      case 'carton-net':
        content = <CartonNet config={config} text={text} />;
        break;
      case 'tapered-carton':
        content = <TaperedCarton config={config} text={text} />;
        break;
      case 'tray-carton':
        content = <TrayNet config={config} text={text} />;
        break;
      case 'clamshell':
        content = <ClamshellNet config={config} text={text} />;
        break;
      case 'pizza-net':
        content = <PizzaNet config={config} text={text} />;
        break;
      case 'sleeve-net':
        content = <SleeveNet config={config} text={text} />;
        break;
      case 'bag-sheet':
        content = <BagSheet config={config} text={text} />;
        break;
      case 'pouch-sheet':
        content = <PouchSheet config={config} text={text} />;
        break;
      case 'carrier-net':
        content = <CarrierNet config={config} text={text} />;
        break;
      case 'holder-net':
        content = <HolderNet config={config} text={text} />;
        break;
      default:
        content = <CartonNet config={config} text={text} />;
    }
  }

  return (
    <div className="cfg-flat-wrap">
      <svg viewBox="0 0 600 430" role="img" aria-label={text.flatView}>
        {content}
        {!isPulpCarrier && <Legend text={text} />}
      </svg>
      <div className="cfg-flat-caption">
        <span>{isPulpCarrier ? text.manufacturingTool : text.geometryPreview}</span>
        <strong>{config.size.label}</strong>
        <p>{isPulpCarrier ? text.pulpNote : text.flatNote}</p>
      </div>
    </div>
  );
}
