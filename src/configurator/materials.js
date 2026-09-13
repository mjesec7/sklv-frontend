// Visual presets in scene units; geometry carries the actual wall thickness.
// The values are intentionally separated by substrate first, then by finish.
// This prevents PET/PP and matte/gloss from collapsing into nearly identical looks.
export function materialPreset(config) {
  const type=config.material?.type || 'paper';
  const id=config.material?.id || '';
  const pp=id.startsWith('pp-');
  const finish=config.finish?.id || 'satin';
  const overlays={
    gloss:{roughness:.065,clearcoat:.92,clearcoatRoughness:.035,specularIntensity:1.0,sheen:0},
    satin:{roughness:.31,clearcoat:.2,clearcoatRoughness:.28,specularIntensity:.72,sheen:.035,sheenRoughness:.55},
    matte:{roughness:.82,clearcoat:.015,clearcoatRoughness:.78,specularIntensity:.34,sheen:.055,sheenRoughness:.85},
    'soft-touch':{roughness:.955,clearcoat:0,clearcoatRoughness:1,specularIntensity:.22,sheen:.18,sheenRoughness:1}
  };
  const layer=overlays[finish]||overlays.satin;

  if(type.includes('plastic')) {
    const frosted=type==='plastic-frosted';
    const petTransmission=frosted?.96:1;
    const ppTransmission=frosted?.83:.94;
    const substrateFloor=frosted?(pp?.58:.44):(pp?.16:.022);
    return {
      ...layer,
      metalness:0,
      opacity:1,
      transparent:false,
      transmission:pp?ppTransmission:petTransmission,
      thickness: config.size?.wallThicknessMm != null
        ? config.size.wallThicknessMm * 2.92 / config.size.top
        : pp?.021:.0104,
      ior:pp?1.49:1.575,
      roughness:Math.max(substrateFloor,layer.roughness*(finish==='gloss'?(pp?.62:.34):1)),
      // Bare PET already has a dielectric reflection. A second almost mirror-like
      // clearcoat was making the thin wall read as solid enamel.
      clearcoat:frosted?0:layer.clearcoat*(pp?.015:.025),
      clearcoatRoughness:layer.clearcoatRoughness,
      attenuationColor:pp?'#fafcfb':'#ffffff',
      attenuationDistance:pp?2:50,
      envMapIntensity:pp?.8:1,
      specularIntensity:pp?.72:1,
      bumpScale:frosted?(pp?.006:.0045):0
    };
  }

  // Flexible laminate has a soft, broad reflection, not a thick resin coating.
  if(type==='film') return {
    metalness:0,transmission:0,roughness:finish==='gloss'?.24:finish==='matte'?.78:.48,
    clearcoat:finish==='gloss'?.16:.025,clearcoatRoughness:.32,
    specularIntensity:.65,envMapIntensity:.8,bumpScale:.00035
  };
  const raw=['kraft','corrugated','pulp'].includes(type);
  const coated=type==='paper-coated';
  return {
    ...layer,
    metalness:0,
    transmission:0,
    envMapIntensity:raw?.58:coated?.92:.72,
    roughness:raw
      ? (type==='pulp'?.985:type==='corrugated'?.92:finish==='satin'?.76:.88)
      : coated
        ? Math.max(.13,layer.roughness*.72)
        : layer.roughness,
    clearcoat:raw?0:coated?layer.clearcoat*.22:layer.clearcoat*.08,
    clearcoatRoughness:coated?Math.min(.24,layer.clearcoatRoughness):layer.clearcoatRoughness,
    bumpScale:type==='pulp'?.010:type==='corrugated'?.0018:type==='kraft'?.0022:coated?.0004:finish==='gloss'?.00035:.001
  };
}

// Keep the printing pass in the opaque capture so the rear design refracts.
export function createInkMaterial(THREE, config, texture) {
  return new THREE.MeshPhysicalMaterial({
      map: texture,
      // Alpha-tested ink enters the opaque transmission capture, so printing on
      // the far wall remains visible through clear plastic. Empty texels discard.
      transparent: false,
      alphaTest: 0.08,
      alphaToCoverage: true,
      depthWrite: true,
      roughness: config.material.type.includes('plastic') ? (config.finish?.id==='gloss'?.18:.42) : Math.max(.24,materialPreset(config).roughness-.04),
      clearcoat: config.material.type.includes('plastic') ? (config.finish?.id==='gloss'?.32:.04) : materialPreset(config).clearcoat,
      clearcoatRoughness: 0.16,
      metalness: 0,
      side: config.material.type.includes('plastic') ? THREE.DoubleSide : THREE.FrontSide,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      envMapIntensity: 1.05,
      dithering: true
  });
}
