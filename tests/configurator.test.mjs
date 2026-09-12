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
