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
    const petTransmission=frosted?.72:.995;
    const ppTransmission=frosted?.43:.79;
    const substrateFloor=frosted?(pp?.58:.44):(pp?.16:.022);
    return {
      ...layer,
      metalness:0,
      opacity:1,
      transparent:false,
      transmission:pp?ppTransmission:petTransmission,
      thickness:pp?.088:.02,
      ior:pp?1.49:1.575,
      roughness:Math.max(substrateFloor,layer.roughness*(finish==='gloss'?(pp?.62:.34):1)),
      clearcoat:frosted?.025:pp?layer.clearcoat*.18:Math.max(.55,layer.clearcoat),
      clearcoatRoughness:frosted?.5:pp?Math.max(.18,layer.clearcoatRoughness):Math.min(.08,layer.clearcoatRoughness),
      attenuationColor:pp?'#edf4f4':'#ffffff',
      attenuationDistance:pp?.9:14,
      envMapIntensity:pp?.98:1.5,
      specularIntensity:pp?.72:1,
      bumpScale:frosted?(pp?.006:.0045):0
    };
  }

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
    clearcoat:raw?0:coated?Math.max(layer.clearcoat,.12):layer.clearcoat*.62,
    clearcoatRoughness:coated?Math.min(.24,layer.clearcoatRoughness):layer.clearcoatRoughness,
    bumpScale:type==='pulp'?.026:type==='corrugated'?.013:type==='kraft'?.0085:coated?.0012:finish==='gloss'?.0007:.0025
  };
}
