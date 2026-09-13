// Resolution budgets change sampling, never the material or transmission model.
export function renderQuality(mode = 'studio', width = 800, height = 700, devicePixelRatio = 1, maxTextureSize = 4096) {
  const w = Math.max(1, width), h = Math.max(1, height);
  const modes = {
    smooth: { ratio: 1.25, pixels: 1800000, shadow: 1024 },
    studio: { ratio: 2, pixels: 4000000, shadow: 2048 },
    ultra: { ratio: 3, pixels: 8500000, shadow: 4096 }
  };
  const selected = modes[mode] || modes.studio;
  // Supersample standard-DPI displays too; Ultra must visibly exceed Studio.
  const requested = mode === 'smooth' ? Math.min(selected.ratio, Math.max(1, devicePixelRatio)) : selected.ratio;
  return {
    pixelRatio: Math.min(requested, Math.sqrt(selected.pixels / (w * h)), maxTextureSize / w, maxTextureSize / h),
    shadowSize: Math.min(selected.shadow, maxTextureSize)
  };
}

export function fittedDistance(size, aspect, fov = 31) {
  return Math.max(size.y, size.x / Math.max(.1, aspect)) / (2 * Math.tan(fov * Math.PI / 360)) * 1.22 + size.z * .5;
}

// Conservative projected bounds when a flat product is viewed from above.
export function presentationBounds(size,elevation) {
  const c=Math.abs(Math.cos(elevation)),s=Math.abs(Math.sin(elevation));
  return {x:size.x,y:size.y*c+size.z*s,z:size.z*c+size.y*s};
}
