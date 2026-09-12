// Visual presets in scene units; geometry carries the actual wall thickness.
export function materialPreset(config) {
  const type=config.material?.type || 'paper';
  const pp=config.material?.id?.startsWith('pp-');
  const finish=config.finish?.id || 'satin';
  const overlays={
    gloss:{roughness:.07,clearcoat:.9,clearcoatRoughness:.055,specularIntensity:1},
    satin:{roughness:.34,clearcoat:.18,clearcoatRoughness:.32,specularIntensity:.7},
    matte:{roughness:.8,clearcoat:0,clearcoatRoughness:.8,specularIntensity:.3},
    'soft-touch':{roughness:.94,clearcoat:0,specularIntensity:.22,sheen:.22,sheenRoughness:1}
  };
  const layer=overlays[finish]||overlays.satin;
  if(type.includes('plastic')) {
    const frosted=type==='plastic-frosted';
    return {...layer, metalness:0, opacity:1, transparent:false,
      transmission:frosted?(pp?.48:.78):(pp?.76:.99),
      thickness:pp?.065:.024, ior:pp?1.49:1.575,
      roughness:Math.max(frosted?.48:pp?.18:.035,layer.roughness*(finish==='gloss'?.5:1)),
      clearcoat:frosted?.04:pp?layer.clearcoat*.3:layer.clearcoat,
      attenuationDistance:pp?1.2:8, envMapIntensity:pp?.85:1.25,
      bumpScale:frosted?.004:0};
  }
  const raw=['kraft','corrugated','pulp'].includes(type);
  return {...layer,metalness:0,transmission:0,envMapIntensity:.8,
    roughness:raw?(type==='pulp'?.98:finish==='satin'?.72:.9):layer.roughness,
    clearcoat:raw?0:layer.clearcoat,
    bumpScale:type==='pulp'?.021:type==='corrugated'?.008:raw?.006:finish==='gloss'?.0008:.002};
}
