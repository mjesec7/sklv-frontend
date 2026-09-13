import test from 'node:test';
import assert from 'node:assert/strict';
import { artworkLayout, printAspect } from '../src/configurator/artwork.js';
import { materialPreset } from '../src/configurator/materials.js';
import { PACKAGES,FINISHES } from '../src/configurator/catalog.js';

test('safe placement contains rotated tall and wide logos at extreme scale and offsets',()=>{
  for(const ratio of [.1,.5,1,4,12])for(const rotation of [-180,-95,-45,0,35,90,179])for(const mode of ['front','wrap']){
    const l=artworkLayout({mode,scale:230,x:250,y:-250,rotation,safeLock:true},[30,20,500,160],ratio);
    assert.ok(l.cx-l.halfW>=30-1e-8&&l.cx+l.halfW<=530+1e-8);
    assert.ok(l.cy-l.halfH>=20-1e-8&&l.cy+l.halfH<=180+1e-8);
    assert.ok(Math.abs(l.w/l.h-ratio)<1e-8);
  }
});
test('advanced mode preserves overflow, while full artwork uses cover crop',()=>{
  const l=artworkLayout({mode:'front',scale:100,x:250,y:250,safeLock:false},[0,0,400,200],2);
  assert.ok(l.outside);assert.ok(l.cx>400);assert.ok(l.cy>200);
  const full=artworkLayout({mode:'full',scale:100},[0,0,400,200],1);
  assert.equal(full.w,400);assert.equal(full.h,400);
});
test('normalized placement is invariant between texture and SVG coordinates',()=>{
  const config={mode:'wrap',scale:80,x:35,y:-25,rotation:30};
  const a=artworkLayout(config,[0,0,1000,500],1.7),b=artworkLayout(config,[20,40,400,200],1.7);
  assert.ok(Math.abs(a.cx*.4-(b.cx-20))<1e-8);
  assert.ok(Math.abs(a.cy*.4-(b.cy-40))<1e-8);
  assert.ok(Math.abs(a.w*.4-b.w)<1e-8);
});
test('PET PP frosted and finish presets have distinct optical response',()=>{
  const mat=(id,finish='gloss')=>materialPreset({material:PACKAGES.flatMap(p=>p.materials).find(m=>m.id===id),finish:{id:finish}});
  const pet=mat('pet-clear'),pp=mat('pp-clear'),frost=mat('pet-frost');
  assert.ok(pet.transmission>pp.transmission&&pet.thickness<pp.thickness);
  assert.ok(pet.roughness<pp.roughness&&frost.roughness>pp.roughness);
  for(const id of ['pet-clear','pp-clear','white-paper']) {
    const gloss=mat(id),matte=mat(id,'matte');assert.ok(matte.roughness-gloss.roughness>.4);assert.ok(gloss.clearcoat>matte.clearcoat);
  }
  for(const pkg of PACKAGES)for(const material of pkg.materials)for(const finish of FINISHES){
    const m=materialPreset({material,finish});assert.ok(m.roughness>=0&&m.roughness<=1);assert.ok(!m.transmission||m.opacity===1);
  }
});
test('bottle label proportions track selected body dimensions',()=>{
  const pkg=PACKAGES.find(p=>p.model==='bottle');
  for(const size of pkg.sizes)assert.equal(printAspect({pkg,size},true),Math.PI*size.body/(size.height*.46));
});


// Catch material regressions using actual Three.js materials, not just labels.
import * as THREE from 'three';
import { renderQuality, fittedDistance } from '../src/configurator/render-quality.js';

test('clear PET stays fully transmissive with neutral colour and no enamel coating', () => {
  const material=PACKAGES.flatMap(p=>p.materials).find(m=>m.id==='pet-clear');
  const physical=new THREE.MeshPhysicalMaterial({...materialPreset({material,finish:{id:'gloss'}}),color:material.color});
  assert.equal(physical.transmission,1);
  assert.equal(physical.opacity,1);
  assert.equal(physical.color.getHexString(),'ffffff');
  assert.ok(physical.clearcoat<.05);
  assert.ok(physical.roughness<.04);
  assert.ok(physical.attenuationColor.isColor);
  physical.dispose();
});

test('all quality modes fit phone, tablet, desktop and GPU render-target limits', () => {
  for(const [width,height,dpr] of [[280,340,1],[390,450,3],[844,250,3],[768,600,2],[1440,850,1],[3840,2160,2]]){
    let previous=0;
    for(const mode of ['smooth','studio','ultra']){
      const q=renderQuality(mode,width,height,dpr,2048);
      assert.ok(Number.isFinite(q.pixelRatio)&&q.pixelRatio>0);
      assert.ok(width*q.pixelRatio<=2048+1e-8&&height*q.pixelRatio<=2048+1e-8);
      assert.ok(q.shadowSize<=2048);
      assert.ok(q.pixelRatio>=previous);
      previous=q.pixelRatio;
    }
  }
  assert.ok(renderQuality('ultra',800,600,1).pixelRatio>renderQuality('studio',800,600,1).pixelRatio);
});

test('camera fit contains wide and tall packages after portrait/landscape rotation', () => {
  for(const size of [{x:3,y:5,z:3},{x:7,y:2,z:7}])for(const aspect of [.45,.75,1,1.8,3.5]){
    const distance=fittedDistance(size,aspect);
    const halfVisibleHeight=(distance-size.z/2)*Math.tan(31*Math.PI/360);
    assert.ok(halfVisibleHeight>size.y/2);
    assert.ok(halfVisibleHeight*aspect>size.x/2);
  }
});

import { createInkMaterial } from '../src/configurator/materials.js';
import { WebGLRenderLists } from 'three/src/renderers/webgl/WebGLRenderLists.js';

test('rear ink participates in the refraction capture while the cup stays transmissive', () => {
  const config={material:{id:'pet-clear',type:'plastic-clear'},finish:{id:'gloss'}};
  const texture=new THREE.Texture();
  const ink=createInkMaterial(THREE,config,texture);
  const plastic=new THREE.MeshPhysicalMaterial(materialPreset(config));
  const geometry=new THREE.PlaneGeometry(1,1);
  const inkMesh=new THREE.Mesh(geometry,ink),cupMesh=new THREE.Mesh(geometry,plastic);
  const lists=new WebGLRenderLists(),list=lists.get(new THREE.Scene(),0);
  list.init();list.push(inkMesh,geometry,ink,0,1,null);list.push(cupMesh,geometry,plastic,0,0,null);
  assert.equal(list.opaque[0].object,inkMesh);
  assert.equal(list.transmissive[0].object,cupMesh);
  assert.equal(list.transparent.length,0);
  assert.equal(ink.side,THREE.DoubleSide);
  assert.ok(ink.alphaTest>0&&ink.alphaToCoverage&&ink.depthWrite);
  [texture,ink,plastic,geometry,lists].forEach(item=>item.dispose());
});

import { cupDiameters, normalizeThickness, thicknessLimits, resolveCupSize, cupWallProfile, cupRadiusAt, estimatedCupVolume } from '../src/configurator/cup-dimensions.js';
import { compatibleLids } from '../src/configurator/catalog.js';
import { cupDevelopment, manufacturingSheet, carrierLayout, transformedPoints, panelSafeArea } from '../src/configurator/manufacturing.js';

test('every cup supports finite bounded dimensions and only diameter-matched lids',()=>{
  for(const pkg of PACKAGES.filter(p=>p.model==='cup'))for(const preset of pkg.sizes)for(const material of pkg.materials){
    const limits=thicknessLimits(material),diameters=cupDiameters(pkg,preset);
    assert.ok(diameters.includes(preset.top),`${pkg.id}/${preset.id} must retain its nominal rim`);
    assert.equal(normalizeThickness(material,-100),limits.min);
    assert.equal(normalizeThickness(material,100),limits.max);
    assert.equal(normalizeThickness(material,NaN),limits.default);
    for(const diameter of diameters){
      const size=resolveCupSize(pkg,preset,diameter,material,limits.max);
      assert.equal(size.top,diameter);assert.equal(size.height,preset.height);
      assert.ok(size.estimatedVolumeMl>0&&Number.isFinite(size.estimatedVolumeMl));
      for(const lid of compatibleLids(pkg,size))assert.equal(lid.rim,diameter);
      const profile=cupWallProfile(size,pkg.profile,size.wallThicknessMm);
      assert.ok(profile.closed.flat().every(Number.isFinite));
      assert.ok(profile.outer.every(([r,y])=>r>0&&y>=0));
      assert.ok(profile.inner.every(([r,y])=>r>=0&&y>=0&&y<=size.height));
      const geo=new THREE.LatheGeometry(profile.closed.map(p=>new THREE.Vector2(...p)),64);
      geo.computeBoundingBox();assert.ok(geo.boundingBox.max.y<=size.height+1e-4);geo.dispose();
    }
  }
  const pkg=PACKAGES.find(p=>p.id==='pp-cold-cup');
  assert.deepEqual(compatibleLids(pkg,{top:91}),[]);
});

test('cup capacity responds to width and physical wall thickness; U base matches its declared footprint',()=>{
  const pkg=PACKAGES.find(p=>p.profile==='u'),preset=pkg.sizes[1],material=pkg.materials[0];
  const narrow=resolveCupSize(pkg,preset,90,material,.3),wide=resolveCupSize(pkg,preset,98,material,.3);
  assert.ok(wide.estimatedVolumeMl>narrow.estimatedVolumeMl);
  assert.equal(cupRadiusAt(wide,'u',0),wide.bottom/2);
  assert.ok(cupRadiusAt(wide,'u',.2)>wide.bottom/2);
  assert.ok(estimatedCupVolume(wide,'u',.2)>estimatedCupVolume(wide,'u',.6));
  const a=cupWallProfile(wide,'u',.2),b=cupWallProfile(wide,'u',.6);
  assert.ok(b.inner[100][0]<a.inner[100][0]);
});

test('developed paper walls conserve both circular edges and generator length',()=>{
  for(const pkg of PACKAGES.filter(p=>p.flat==='cup-blank'))for(const preset of pkg.sizes){
    const s=resolveCupSize(pkg,preset,null,pkg.materials[0]),d=cupDevelopment(s,pkg.model==='cup-sleeve'?'sleeve':pkg.profile);
    assert.ok(Math.abs(d.outer*d.theta-2*Math.PI*d.R)<1e-8);
    assert.ok(Math.abs(d.inner*d.theta-2*Math.PI*d.r)<1e-8);
    assert.ok(Math.abs(d.outer-d.inner-d.slant)<1e-8);
  }
  assert.equal(cupDevelopment({top:98,bottom:65,height:110},'u').developable,false);
});

test('all package sizes produce bounded millimetre layouts with contained artwork zones',()=>{
  for(const pkg of PACKAGES)for(const size of pkg.sizes){
    const sheet=manufacturingSheet({pkg,size});
    if(!sheet){assert.ok(['cup-blank','frustum-print','label'].includes(pkg.flat));continue;}
    const [x0,y0,x1,y1]=sheet.bounds;
    assert.ok(sheet.bounds.every(Number.isFinite)&&x1>x0&&y1>y0,pkg.id);
    const scale=Math.min(510/(x1-x0),280/(y1-y0));
    assert.ok(scale>0);
    for(const p of sheet.panels){
      assert.ok(p.w>0&&p.h>0);
      for(const [x,y] of transformedPoints(p))assert.ok(x>=x0-1e-8&&x<=x1+1e-8&&y>=y0-1e-8&&y<=y1+1e-8);
      if(p.coverage)for(const [x,y,w,h] of p.printAreas||[panelSafeArea(p)])assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=p.w+1e-8&&y+h<=p.h+1e-8,`${pkg.id}/${p.id}`);
    }
  }
});

test('tapered walls preserve 3D edge lengths when developed around their base',()=>{
  for(const pkg of PACKAGES.filter(p=>p.model==='tapered-box'))for(const size of pkg.sizes){
    const sheet=manufacturingSheet({pkg,size});
    const expectedCorner=Math.hypot(size.h,(size.topW-size.bottomW)/2,(size.topD-size.bottomD)/2);
    for(const id of ['front','back','left','right']){
      const p=sheet.panels.find(p=>p.id===id),[a,b,c,d]=p.points;
      assert.ok(Math.abs(Math.hypot(c[0]-b[0],c[1]-b[1])-expectedCorner)<1e-8);
      assert.ok(Math.abs(Math.hypot(d[0]-a[0],d[1]-a[1])-expectedCorner)<1e-8);
    }
    assert.equal(sheet.folds.length,4);
  }
});

test('carrier spacing, sleeve sizes, pouch gusset and rectangular pizza depth are not hard-coded',()=>{
  for(const pkg of PACKAGES.filter(p=>p.model==='carrier'))for(const size of pkg.sizes){
    const layout=carrierLayout(size);assert.equal(layout.centers.length,size.cups);
    for(const [x,y] of layout.centers)assert.ok(x-size.cupRim/2>=0&&x+size.cupRim/2<=size.w&&y-size.cupRim/2>=0&&y+size.cupRim/2<=size.d);
  }
  const pizza=PACKAGES.find(p=>p.model==='pizza-box');
  const sheet=manufacturingSheet({pkg:pizza,size:{w:300,d:220,h:45}});
  assert.equal(sheet.panels.find(p=>p.id==='top').h,220);
  for(const pkg of PACKAGES.filter(p=>p.model==='pouch'))for(const size of pkg.sizes){
    const sheet=manufacturingSheet({pkg,size});assert.equal(sheet.panels.find(p=>p.id==='gusset').h,size.gusset*2);
  }
  for(const pkg of PACKAGES.filter(p=>['sleeve','flat-sleeve'].includes(p.model)))for(const size of pkg.sizes){
    const p=manufacturingSheet({pkg,size}).panels.find(p=>p.id==='front');assert.equal(p.w,size.w);assert.equal(p.h,size.h);
  }
});
