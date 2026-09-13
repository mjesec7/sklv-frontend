// SKLV preview limits, not an ISO/EN certificate or a supplier tooling approval.
// Published mould/rim references and the scope of these limits: docs/cup-dimensions.md.
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const finite = (value, fallback) => Number.isFinite(Number(value)) && value !== '' && value !== null ? Number(value) : fallback;

export function thicknessLimits(material) {
  if (material?.id?.startsWith('pp-')) return { min: .35, max: 1, step: .05, default: .65 };
  if (material?.type?.includes('plastic')) return { min: .2, max: .6, step: .05, default: .3 };
  return { min: .25, max: .55, step: .05, default: .4 };
}

export function normalizeThickness(material, value) {
  const limits = thicknessLimits(material);
  const number = clamp(finite(value, limits.default), limits.min, limits.max);
  return Number((limits.min + Math.round((number - limits.min) / limits.step) * limits.step).toFixed(2));
}

export function cupDiameters(pkg, preset) {
  if (pkg.model !== 'cup') return [];
  // Stay within the selected package family's declared catalogue rims.
  const choices = [...new Set((pkg.rimDiameters || pkg.sizes.map(size => size.top)).map(Number).filter(n => n > 0))].sort((a,b) => a-b);
  return choices.filter(diameter => {
    const aspect = preset.height / diameter;
    return aspect >= (pkg.profile === 'short' ? .35 : .65) && aspect <= 2.15;
  });
}

export function cupRimRadius(size) {
  return size.rimRadiusMm || .65;
}

// Radius at a physical height. The round base is a quarter ellipse that blends
// into a mildly tapered wall; rounding is confined to the bottom, not the whole cup.
export function cupRadiusAt(size, profile, fraction) {
  const t = clamp(fraction, 0, 1);
  const topR = size.top / 2 - cupRimRadius(size);
  const bottomR = size.bottom / 2;
  if (profile !== 'u') return bottomR + (topR - bottomR) * t;
  const footR = Math.min(bottomR, topR * .88);
  const shoulderR = bottomR + (topR - bottomR) * .45;
  const curveH = Math.min(size.height * .26, (shoulderR - footR) * 2.3);
  const y = t * size.height;
  if (y <= curveH) {
    const u = y / curveH;
    return footR + (shoulderR - footR) * Math.sqrt(Math.max(0, 2 * u - u * u));
  }
  const u = (y - curveH) / (size.height - curveH);
  return shoulderR + (topR - shoulderR) * u * u;
}

// Outline and inner offset are in mm. Offset the wall along its normal so the
// rounded base has physical thickness too, rather than an arbitrary radial gap.
export function cupWallProfile(size, profile, thickness, steps = 128) {
  const outer = Array.from({length: steps + 1}, (_,i) => [cupRadiusAt(size,profile,i/steps), size.height*i/steps]);
  const inner = outer.map(([r,y],i) => {
    const prev = i ? outer[i-1] : [0,0];
    const next = outer[Math.min(steps,i+1)];
    const dr = next[0]-prev[0], dy = next[1]-prev[1], length = Math.hypot(dr,dy);
    return [Math.max(0, r-thickness*dy/length), Math.min(size.height,y+thickness*dr/length)];
  });
  const closed = [[0,0], ...outer, ...inner.slice().reverse(), [0,thickness]];
  return { outer, inner, closed };
}

export function estimatedCupVolume(size, profile, thickness) {
  const {inner} = cupWallProfile(size,profile,thickness,256);
  let mm3=0;
  for(let i=1;i<inner.length;i++) {
    const [r0,y0]=inner[i-1], [r1,y1]=inner[i];
    mm3 += Math.PI * Math.max(0,y1-y0) * (r0*r0+r0*r1+r1*r1) / 3;
  }
  return Math.round(mm3/1000);
}

export function resolveCupSize(pkg, preset, diameter, material, thickness) {
  if (pkg.model !== 'cup') return preset;
  const options = cupDiameters(pkg,preset);
  const requested = finite(diameter,preset.top);
  const top = options.reduce((best,n) => Math.abs(n-requested)<Math.abs(best-requested)?n:best,options[0] || preset.top);
  const wallThicknessMm = normalizeThickness(material,thickness);
  const plastic=material?.type?.includes('plastic');
  const size = {...preset, top, bottom:Number((preset.bottom*top/preset.top).toFixed(1)),
    wallThicknessMm, rimRadiusMm: plastic ? .5 + wallThicknessMm*.4 : 1.15 + wallThicknessMm*.25};
  size.estimatedVolumeMl=estimatedCupVolume(size,pkg.profile,wallThicknessMm);
  if(top!==preset.top) {
    size.volume=size.estimatedVolumeMl;
    size.label=`≈${size.estimatedVolumeMl} ml · Ø${top} × H${size.height} mm`;
  }
  return size;
}
