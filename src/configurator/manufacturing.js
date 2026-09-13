// All coordinates are millimetres at the nominal surface. These are dimensioned
// construction studies, not production dies: supplier allowances are intentionally
// absent until a tooling drawing, stock caliper and converting process are known.
export const mm = n => Number(n.toFixed(1));
const rect = (w,h) => [[0,0],[w,0],[w,h],[0,h]];
export function panel(id,x,y,w,h,options={}) {
  return {id,x,y,w,h,angle:0,points:rect(w,h),...options};
}
export function transformedPoints(p) {
  const a=p.angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  return p.points.map(([x,y])=>[p.x+x*c-y*s,p.y+x*s+y*c]);
}
export function sheetBounds(panels) {
  const points=panels.flatMap(transformedPoints);
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
}
export function panelSafeArea(p) {
  const [fx,fy,oy=0]=p.print||[0,0];
  const width=(p.printWidth??p.w)*fx;
  return [(p.w-width)/2,p.h*(1-fy)/2+p.h*oy,width,p.h*fy];
}
export function visiblePanel(p,mode) {
  return p.coverage==='front'||(p.coverage==='wrap'&&mode!=='front')||(p.coverage==='full'&&mode==='full');
}
export function cupDevelopment(size,profile='paper') {
  const R=Number(size.top)/2-(profile==='sleeve'?0:(size.rimRadiusMm||.65)),r=Number(size.bottom)/2,H=Number(size.height);
  const slant=Math.hypot(R-r,H),theta=2*Math.PI*(R-r)/slant;
  return {R,r,H,slant,theta,outer:slant*R/(R-r),inner:slant*r/(R-r),developable:profile!=='u'};
}
export function carrierLayout(size) {
  const {w,d,cups,cupRim}=size;
  const centers=cups===4?[[w/4,d/4],[w*3/4,d/4],[w/4,d*3/4],[w*3/4,d*3/4]]:[[w/4,d/2],[w*3/4,d/2]];
  return {w,d,centers,rim:cupRim};
}
export function holderLayout(size) {
  const {w,d,h,cups}=size,four=cups===4;
  return {wallHeight:h*.38,centers:four?[[-w*.25,-d*.26],[w*.25,-d*.26],[-w*.25,d*.26],[w*.25,d*.26]]:[[-w*.25,0],[w*.25,0]],radius:Math.min(w*.19,d*(four?.205:.36))};
}
export function manufacturingSheet(config) {
  const {pkg,size:s}=config, W=Number(s.w),D=Number(s.d),H=Number(s.h);
  const panels=[],folds=[],measures=[],notes=[];
  const add=(...args)=>{const p=panel(...args);panels.push(p);return p;};
  const fold=(a,b)=>folds.push([a,b]);
  const measure=(key,value)=>measures.push({key,value});
  const printable=(coverage,fx,fy,oy=0)=>({coverage,print:[fx,fy,oy]});
  const strip=(widths,height,y=0)=>{let x=0;return widths.map((w,i)=>{const p=add(['left','front','right','back'][i],x,y,w,height);if(i)fold([x,y],[x,y+height]);x+=w;return p;});};
  // A connected base with exact slant-height trapezoids; no fake vertical seams.
  const tray=(prefix,x,y,tw,td,bw,bd,h,printSides=false)=>{
    const sh=Math.hypot(h,(td-bd)/2),sd=Math.hypot(h,(tw-bw)/2);
    add(`${prefix}base`,x,y,bw,bd);
    const front=add(`${prefix}front`,x+(bw-tw)/2,y+bd,tw,sh,{points:[[(tw-bw)/2,0],[(tw+bw)/2,0],[tw,sh],[0,sh]],...(printSides?printable('front',.74,.72):{}),printWidth:bw});
    const back=add(`${prefix}back`,x+(bw+tw)/2,y,tw,sh,{...front, id:`${prefix}back`,x:x+(bw+tw)/2,y,angle:180,coverage:printSides?'wrap':undefined});
    add(`${prefix}right`,x+bw,y+(bd-td)/2,td,sd,{angle:-90,x:x+bw,y:y+(bd+td)/2,points:[[(td-bd)/2,0],[(td+bd)/2,0],[td,sd],[0,sd]],...(printSides?printable('full',.74,.72):{}),printWidth:bd});
    add(`${prefix}left`,x,y+(bd-td)/2,td,sd,{angle:90,points:[[(td-bd)/2,0],[(td+bd)/2,0],[td,sd],[0,sd]],...(printSides?printable('full',.74,.72):{}),printWidth:bd});
    fold([x,y],[x+bw,y]);fold([x,y+bd],[x+bw,y+bd]);fold([x,y],[x,y+bd]);fold([x+bw,y],[x+bw,y+bd]);
    return {sh,sd,front,back};
  };
  switch(pkg.model) {
    case 'folding-box': {
      const rows=strip([D,W,D,W],H,D);
      Object.assign(rows[1],printable('front',.88,.82));Object.assign(rows[3],printable('wrap',.88,.82));
      for(const i of [0,2])Object.assign(rows[i],printable('full',.84,.8));
      add('top',D+W+D,0,W,D,printable('full',.88,.82));fold([D+W+D,D],[2*(D+W),D]);
      add('base',D,D+H,W,D);fold([D,D+H],[D+W,D+H]);
      notes.push('closures');break;
    }
    case 'tapered-box': {
      const tw=s.topW||W,td=s.topD||D,bw=s.bottomW,bd=s.bottomD;
      const {sh,sd}=tray('',0,0,tw,td,bw,bd,H,true);
      measure('base',`${bw} × ${bd}`);measure('slant',`${mm(sh)} / ${mm(sd)}`);
      // Separate nominal closure faces. Tabs, corner webs and overlap need the die.
      add('closure',bw+sd+(tw-bw)/2+20,0,tw,td);
      notes.push('closures');break;
    }
    case 'pizza-box': {
      const rows=strip([D,W,D,W],H,D);
      Object.assign(rows[1],printable('wrap',.84,.7));
      for(const i of [0,2])Object.assign(rows[i],printable('full',.84,.8));
      add('top',2*D+W,0,W,D,printable('front',.84,.84));
      add('base',D,D+H,W,D);
      fold([2*D+W,D],[2*(D+W),D]);fold([D,D+H],[D+W,D+H]);
      notes.push('closures');break;
    }
    case 'clamshell': {
      // Separate tray developments share the exact assembled mid-plane; hinge
      // placement is shown as a component until the converter supplies its die.
      const base=tray('lower-',0,0,W,D,W*.83,D*.83,H*.5);
      const upperX=W+2*base.sd+25;
      const top=tray('upper-',upperX,0,W,D,W*.84,D*.84,H*.5);
      const face=panels.find(p=>p.id==='upper-base');Object.assign(face,printable('front',.72/.84,.72/.84));
      measure('halfHeight',mm(H/2));measure('base',`${mm(W*.83)} × ${mm(D*.83)}`);
      measure('top',`${mm(W*.84)} × ${mm(D*.84)}`);notes.push('hinge');break;
    }
    case 'bag': {
      const rows=strip([D,W,D,W],H);
      Object.assign(rows[1],printable('front',.68,.58,.02));Object.assign(rows[3],printable('wrap',.68,.58,.02));
      for(const i of [0,2]){Object.assign(rows[i],printable('full',.62,.54,.02));fold([rows[i].x+D/2,0],[rows[i].x+D/2,H]);}
      add('base',D,H+20,W,D);measure('bodyPerimeter',2*(W+D));measure('gusset',D);notes.push('bag');break;
    }
    case 'pouch': {
      add('front',0,0,W,H,printable('front',.83,.72,.01));add('back',W+20,0,W,H,printable('wrap',.83,.72,.01));
      add('gusset',0,H+20,W,2*s.gusset);fold([0,H+20+s.gusset],[W,H+20+s.gusset]);
      measure('foldedGusset',s.gusset);measure('openGusset',2*s.gusset);notes.push('pouch');break;
    }
    case 'sleeve': {
      const rows=strip([D,W,D,W],H);
      for(const i of [1,3]){const p=rows[i];p.points=[[W*.04,0],[W*.96,0],[W,H],[0,H]];
        // Quadratic mouth matches the model, with endpoints at 0 and midpoint H*.125.
        p.curvedMouth=true;Object.assign(p,printable(i===1?'front':'wrap',.72,.62,.05));}
      for(const i of [0,2]){rows[i].h=H*.9;rows[i].y=H*.09;rows[i].points=rect(D,H*.9);}
      // Faces are components because the shaped side seam needs the supplier die.
      rows.forEach((p,i)=>{p.x+=i*16;});add('base',D+16,H+20,W,D);
      folds.length=0;notes.push('closures');measure('bodyPerimeter',2*(W+D));break;
    }
    case 'flat-sleeve': {
      add('front',0,0,W,H,printable('front',.78,.72));add('back',W+20,0,W,H);
      measure('depth',D);notes.push('seams');break;
    }
    case 'holder-sleeve': {
      const layout=holderLayout(s),height=layout.wallHeight;
      const rows=strip([D,W,D,W],height);
      Object.assign(rows[1],printable('front',.82,.7));Object.assign(rows[3],printable('wrap',.82,.7));
      add('base',D,height+20,W,D);
      add('deck',D+W+20,height+20,W,D,{circles:layout.centers.map(([x,z])=>({cx:x+W/2,cy:z+D/2,r:layout.radius})),cutCircles:true});
      const hw=W*.8,hh=H-height;
      add('handle',2*(W+D)+20,0,hw,hh,{points:[[0,hh],[hw,hh],[W*.67,H*.07],[W*.6,0],[W*.2,0],[W*.13,H*.07]],hole:{cx:hw/2,cy:H*.13,rx:W*.17,ry:H*.043}});
      measure('wallHeight',mm(height));measure('handleOpening',`${mm(W*.34)} × ${mm(H*.086)}`);notes.push('holder');break;
    }
    case 'carrier': {
      const layout=carrierLayout(s);
      add('plan',0,0,W,D,{coverage:'front',printAreas:[[W*.46,D*(s.cups===4?.46:.25),W*.08,D*(s.cups===4?.08:.5)]],circles:layout.centers.map(([cx,cy])=>({cx,cy,r:layout.rim/2}))});
      measure('rimEnvelope',`Ø${s.cupRim}`);notes.push('mould');break;
    }
    default: return null;
  }
  if(Number.isFinite(W))measure('nominal',`${W} × ${D||s.gusset*2} ${H?`× ${H}`:''}`);
  return {panels,folds,measures,notes,bounds:sheetBounds(panels),units:'mm'};
}
