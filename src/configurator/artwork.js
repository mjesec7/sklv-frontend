import { cupRimRadius } from './cup-dimensions.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Same normalized placement and aspect-preserving fit in SVG and texture canvas.
export function artworkLayout(config, area, ratio=2.8) {
  const [ax,ay,aw,ah]=area;
  const factor=config.mode==='front'?.34:config.mode==='wrap'?.78:1;
  const scale=Math.max(.1,Number(config.scale||100)/100);
  let w=aw*factor*.72*scale, h=w/ratio;
  if(config.mode==='full') { w=Math.max(aw,ah*ratio)*scale; h=w/ratio; }
  else if(h>ah*.72*scale){h=ah*.72*scale;w=h*ratio;}
  const angle=Number(config.rotation||0)*Math.PI/180;
  let halfW=(Math.abs(w*Math.cos(angle))+Math.abs(h*Math.sin(angle)))/2;
  let halfH=(Math.abs(w*Math.sin(angle))+Math.abs(h*Math.cos(angle)))/2;
  if(config.safeLock!==false&&config.mode!=='full') {
    const fit=Math.min(1,aw/(2*halfW),ah/(2*halfH));
    w*=fit;h*=fit;halfW*=fit;halfH*=fit;
  }
  let cx=ax+aw/2+Number(config.x||0)/100*aw*.4;
  let cy=ay+ah/2+Number(config.y||0)/100*ah*.36;
  const outside=cx-halfW<ax-.01||cx+halfW>ax+aw+.01||cy-halfH<ay-.01||cy+halfH>ay+ah+.01;
  if(config.safeLock!==false){
    cx=halfW>aw/2?ax+aw/2:clamp(cx,ax+halfW,ax+aw-halfW);
    cy=halfH>ah/2?ay+ah/2:clamp(cy,ay+halfH,ay+ah-halfH);
  }
  return {cx,cy,w,h,angle,outside,halfW,halfH};
}
export function printAspect(config,panel=false) {
  const s=config.size;
  if(!panel) return Math.PI*(Number(s.top||90)-(config.pkg.model==='cup-sleeve'?0:2*cupRimRadius(s)))/Number(s.height||100);
  if(config.pkg.model==='bottle') return Math.PI*Number(s.body||s.diameter||s.d||65)/(Number(s.height||205)*.46);
  if(['pizza-box','clamshell'].includes(config.pkg.model)) return Number(s.w)/Number(s.d);
  return Number(s.w||180)/Number(s.h||100);
}

