import React, { useEffect, useRef, useState } from 'react';
import { artworkLayout, clamp, printAspect } from './artwork.js';
import { makeArtworkCanvas } from './scene.js';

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

function Artwork({ clipId, area, ...config }) {
  const [ratio,setRatio]=useState(2.8);
  useEffect(()=>{if(!config.logoSrc){setRatio(2.8);return;}let active=true;const img=new Image();img.onload=()=>{if(active)setRatio(img.width/img.height);};img.src=config.logoSrc;return()=>{active=false;};},[config.logoSrc]);
  const {cx,cy,w,h}=artworkLayout(!config.logoSrc&&config.mode==='full'?{...config,mode:'wrap'}:config,area,ratio);
  const ink=config.ink||'#76192b';
  return <g clipPath={config.safeLock!==false&&clipId?`url(#${clipId})`:undefined} opacity={config.opacity??1}>
    <g data-art-area={area.join(',')} data-art-position={[(cx-area[0]-area[2]/2)/area[2]/.4*100,(cy-area[1]-area[3]/2)/area[3]/.36*100].join(',')} className="cfg-art-hit" transform={`rotate(${config.rotation||0} ${cx} ${cy})`}>
      {config.logoSrc?<image href={config.logoSrc} x={cx-w/2} y={cy-h/2} width={w} height={h} preserveAspectRatio="none"/>:
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill={ink} opacity=".65" fontSize={h*.7} textLength={w} lengthAdjust="spacingAndGlyphs" fontWeight="800">YOUR LOGO</text>}
      <rect x={cx-w/2} y={cy-h/2} width={w} height={h} fill="transparent" stroke="none"/>
    </g>
    {config.brandText&&<text x={area[0]+area[2]/2} y={area[1]+area[3]*.88} textAnchor="middle" fill={ink} fontSize={area[3]*.06} fontWeight="800">{config.brandText.slice(0,24)}</text>}
  </g>;
}

// A paper cup blank is an annular sector. Warp the SAME UV texture into that
// sector so flat placement and the lathed surface are inverse mappings.
const sectorMapCache=new Map();
function warpSector(source,cx,cy,outer,inner,start,theta) {
  const width=1200,height=860,key=[cx,cy,outer,inner,start,theta,source.width,source.height].join('|');
  let map=sectorMapCache.get(key);
  if(!map){
    map=new Float32Array(width*height*2);map.fill(-1);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const dx=(x+.5)/2-cx,dy=(y+.5)/2-cy;
      const u=(Math.atan2(dy,dx)-start)/theta,v=(outer-Math.hypot(dx,dy))/(outer-inner);
      if(u<0||u>1||v<0||v>1)continue;
      const k=(y*width+x)*2;map[k]=clamp(u*source.width-.5,0,source.width-1);map[k+1]=clamp(v*source.height-.5,0,source.height-1);
    }
    if(sectorMapCache.size>=2)sectorMapCache.delete(sectorMapCache.keys().next().value);
    sectorMapCache.set(key,map);
  }
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d'),output=ctx.createImageData(width,height),src=source.getContext('2d').getImageData(0,0,source.width,source.height).data;
  // Inverse bilinear sampling avoids seams between warped triangles.
  for(let i=0;i<width*height;i++){
    const sx=map[i*2];if(sx<0)continue;
    const sy=map[i*2+1],x=Math.floor(sx),y=Math.floor(sy),fx=sx-x,fy=sy-y;
    const a=(y*source.width+x)*4,b=(y*source.width+Math.min(x+1,source.width-1))*4;
    const c=(Math.min(y+1,source.height-1)*source.width+x)*4,d=(Math.min(y+1,source.height-1)*source.width+Math.min(x+1,source.width-1))*4;
    for(let channel=0;channel<4;channel++)output.data[i*4+channel]=(src[a+channel]*(1-fx)+src[b+channel]*fx)*(1-fy)+(src[c+channel]*(1-fx)+src[d+channel]*fx)*fy;
  }
  ctx.putImageData(output,0,0);return canvas.toDataURL();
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

function CupDieline({config,text}) {
  const {size,pkg}=config;
  const [image,setImage]=useState('');
  const physical=pkg.flat==='cup-blank';
  const R=Number(size.top)/2,r=Number(size.bottom)/2,H=Number(size.height);
  const slant=Math.hypot(R-r,H),theta=2*Math.PI*(R-r)/slant;
  const conical=physical&&theta>.01;
  const outerMm=slant*R/Math.max(.001,R-r),innerMm=slant*r/Math.max(.001,R-r);
  // Fit the actual sector bounds, not the entire (mostly unused) parent circle.
  const unit=conical?Math.min(510/(2*outerMm*Math.sin(theta/2)),250/(outerMm-innerMm*Math.cos(theta/2))):1;
  const outer=outerMm*unit,inner=innerMm*unit,cx=300,cy=92+outer,start=-Math.PI/2-theta/2;
  const rect=[60,92,480,Math.min(250,480/(Math.PI*R*2/H))];
  useEffect(()=>{
    let active=true;
    const frame=requestAnimationFrame(()=>makeArtworkCanvas(config).then(canvas=>{if(active)setImage(conical?warpSector(canvas,cx,cy,outer,inner,start,theta):canvas.toDataURL());}));
    return()=>{active=false;cancelAnimationFrame(frame);};
  },[config,conical,cx,cy,outer,inner,start,theta]);
  const print=pkg.print||{},top=print.topSafe||.08,bottom=print.bottomSafe||.08,side=print.sideSafe||.05;
  const shape=conical?annularSectorPath(cx,cy,outer,inner,start,start+theta):null;
  const safe=conical?annularSectorPath(cx,cy,outer-(outer-inner)*top,inner+(outer-inner)*bottom,start+theta*side,start+theta*(1-side)):null;
  return <g>
    <text x="300" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{physical?text.geometryBlank:text.unwrappedPrint}</text>
    <text x="300" y="68" textAnchor="middle" fontSize="10" fill="#776b62">Ø{size.top} → Ø{size.bottom} · H {size.height} mm</text>
    {conical?<>
      <path d={shape} fill={config.baseColor} stroke={CUT} strokeWidth="1.5"/>
      {image&&<image href={image} width="600" height="430" pointerEvents="none"/>}
      <path d={safe} fill="none" stroke={SAFE} strokeDasharray="4 5"/>
      <path d={shape} fill="transparent" className="cfg-art-hit" data-cup-map={[cx,cy,outer,inner,start,theta,side,top,bottom].join(',')}/>
    </>:<>
      <rect x={rect[0]} y={rect[1]} width={rect[2]} height={rect[3]} fill={config.baseColor} stroke={CUT}/>
      {image&&<image href={image} x={rect[0]} y={rect[1]} width={rect[2]} height={rect[3]} preserveAspectRatio="none"/>}
      <rect x={rect[0]+rect[2]*side} y={rect[1]+rect[3]*top} width={rect[2]*(1-2*side)} height={rect[3]*(1-top-bottom)} fill="none" stroke={SAFE} strokeDasharray="4 5"/>
      <rect x={rect[0]} y={rect[1]} width={rect[2]} height={rect[3]} fill="transparent" className="cfg-art-hit" data-art-area={[rect[0]+rect[2]*side,rect[1]+rect[3]*top,rect[2]*(1-side*2),rect[3]*(1-top-bottom)].join(',')}/>
    </>}
  </g>;
}

function LabelDieline({ config, text }) {
  const w=480,h=w/printAspect(config,true),x=(600-w)/2,y=100;
  const safe=[x,y,w,h];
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

function CartonNet({config,text}) {
  const {size,baseColor}=config;
  const W=Number(size.w),D=Number(size.d),H=Number(size.h),glue=15,tuck=Math.min(22,H*.3),bottom=D*.52;
  const scale=Math.min(510/(glue+2*W+2*D),280/(D+tuck+H+bottom));
  const widths=[D,W,D,W].map(v=>v*scale),xs=[45+glue*scale];
  widths.forEach(w=>xs.push(xs[xs.length-1]+w));
  const y=72+(D+tuck)*scale,h=H*scale;
  const rect=(x,y,w,h)=> <rect x={x} y={y} width={w} height={h} fill={baseColor} stroke={CUT} strokeWidth="1.2"/>;
  const print=(id,x,y,w,h,fx=.88,fy=.82)=>{const area=[x+w*(1-fx)/2,y+h*(1-fy)/2,w*fx,h*fy];return <React.Fragment key={id}>
    <defs><clipPath id={id}><rect x={area[0]} y={area[1]} width={area[2]} height={area[3]}/></clipPath></defs>
    <rect x={area[0]} y={area[1]} width={area[2]} height={area[3]} fill="none" stroke={SAFE} strokeDasharray="4 5"/>
    <Artwork clipId={id} area={area} {...config}/>
  </React.Fragment>;};
  return <g>
    <text x="300" y="38" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.cartonNet}</text>
    <text x="300" y="56" textAnchor="middle" fontSize="10" fill="#776b62">{W} × {D} × {H} mm</text>
    <path d={`M ${xs[0]} ${y} L ${xs[0]-glue*scale} ${y+6} V ${y+h-6} L ${xs[0]} ${y+h} Z`} fill={baseColor} stroke={CUT}/>
    {widths.map((w,i)=><g key={i}>
      {rect(xs[i],y,w,h)}
      {rect(xs[i]+2,y+h,w-4,bottom*scale)}
      {i!==3&&rect(xs[i]+2,y-Math.min(D*.45,H*.5)*scale,w-4,Math.min(D*.45,H*.5)*scale)}
      <line x1={xs[i]} y1={y} x2={xs[i]+w} y2={y} stroke={FOLD} strokeDasharray="6 5"/>
      <line x1={xs[i]} y1={y+h} x2={xs[i]+w} y2={y+h} stroke={FOLD} strokeDasharray="6 5"/>
    </g>)}
    {rect(xs[3],y-D*scale,widths[3],D*scale)}
    {rect(xs[3]+3,y-(D+tuck)*scale,widths[3]-6,tuck*scale)}
    <line x1={xs[3]} y1={y-D*scale} x2={xs[4]} y2={y-D*scale} stroke={FOLD} strokeDasharray="6 5"/>
    {[1,2,3].map(i=><line key={i} x1={xs[i]} y1={y} x2={xs[i]} y2={y+h} stroke={FOLD} strokeDasharray="6 5"/>)}
    {print('carton-front',xs[1],y,widths[1],h)}
    {config.mode!=='front'&&print('carton-back',xs[3],y,widths[3],h)}
    {config.mode==='full'&&<>
      {print('carton-left',xs[0],y,widths[0],h,.84,.8)}
      {print('carton-right',xs[2],y,widths[2],h,.84,.8)}
      {print('carton-top',xs[3],y-D*scale,widths[3],D*scale)}
    </>}
  </g>;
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
      {panels.filter((p,i)=>i===3?config.mode!=='front':i!==1&&config.mode==='full').map((p,i)=>{
        const aw=p.bottomPx*.74,area=[p.x+p.topPx/2-aw/2,yTop+bodyH*.14,aw,bodyH*.72],id=`taper-extra-${i}`;
        return <g key={id}><defs><clipPath id={id}><rect x={area[0]} y={area[1]} width={area[2]} height={area[3]}/></clipPath></defs>
          <rect x={area[0]} y={area[1]} width={area[2]} height={area[3]} fill="none" stroke={SAFE} strokeDasharray="4 5"/>
          <Artwork clipId={id} area={area} {...config}/></g>;
      })}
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
  const safe = [x + w * .14, lidY + d * .14, w * .72, d * .72];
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
  const s = Math.min(450/(W+2*H),280/(2*W+2*H));
  const w=W*s,wall=H*s;
  const x=300-w/2,lidY=76,baseY=lidY+w+wall;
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

export default function DielinePreview({ config, text, onArtworkChange }) {
  const svgRef=useRef(null), gesture=useRef(null);
  const [zoom,setZoom]=useState(1),[pan,setPan]=useState([0,0]),[tool,setTool]=useState('art');
  useEffect(()=>{setZoom(1);setPan([0,0]);},[config.pkg.id,config.size.id]);
  const point=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svgRef.current.getScreenCTM().inverse());return [(p.x-300-pan[0])/zoom+300,(p.y-210-pan[1])/zoom+210];};
  const mapPoint=(p,data)=>{
    if(data.cup){const [cx,cy,o,i,start,theta,side,top,bottom]=data.cup;return [(Math.atan2(p[1]-cy,p[0]-cx)-start)/theta/(1-side*2)/.4*100,(o-Math.hypot(p[0]-cx,p[1]-cy))/(o-i)/(1-top-bottom)/.36*100];}
    return [p[0]/data.area[2]/.4*100,p[1]/data.area[3]/.36*100];
  };
  const down=e=>{
    if(e.button!==0&&e.button!==1)return;
    const hit=e.target.closest('[data-art-area],[data-cup-map]');
    const data=hit?{area:hit.dataset.artArea?.split(',').map(Number),cup:hit.dataset.cupMap?.split(',').map(Number)}:null;
    const art=tool==='art'&&data&&!e.shiftKey&&e.button===0;
    const effective=hit?.dataset.artPosition?.split(',').map(Number);
    gesture.current={art,data,start:point(e),x:effective?.[0]??config.x,y:effective?.[1]??config.y,client:[e.clientX,e.clientY],pan};
    e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();
  };
  const move=e=>{
    const g=gesture.current;if(!g)return;
    if(g.art){const a=mapPoint(g.start,g.data),b=mapPoint(point(e),g.data);onArtworkChange({x:Math.round(clamp(g.x+b[0]-a[0],-250,250)),y:Math.round(clamp(g.y+b[1]-a[1],-250,250))});}
    else {const m=svgRef.current.getScreenCTM();setPan([g.pan[0]+(e.clientX-g.client[0])/m.a,g.pan[1]+(e.clientY-g.client[1])/m.d]);}
  };
  const stop=()=>{gesture.current=null;};
  const changeZoom=(factor,anchor=[300,210])=>{setZoom(z=>{const next=clamp(z*factor,.5,8),f=next/z;setPan(p=>[anchor[0]-300-(anchor[0]-300-p[0])*f,anchor[1]-210-(anchor[1]-210-p[1])*f]);return next;});};
  useEffect(()=>{const svg=svgRef.current;const wheel=e=>{e.preventDefault();const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());changeZoom(Math.exp(-e.deltaY*.0015),[p.x,p.y]);};svg.addEventListener('wheel',wheel,{passive:false});return()=>svg.removeEventListener('wheel',wheel);},[]);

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
      <div className="cfg-inspect-toolbar">
        <button type="button" className={tool==='art'?'active':''} onClick={()=>setTool('art')}>{text.moveArt}</button>
        <button type="button" className={tool==='pan'?'active':''} onClick={()=>setTool('pan')}>{text.panSheet}</button>
        <button type="button" aria-label={text.zoomOut} onClick={()=>changeZoom(1/1.25)}>−</button>
        <output>{Math.round(zoom*100)}%</output>
        <button type="button" aria-label={text.zoomIn} onClick={()=>changeZoom(1.25)}>+</button>
        <button type="button" onClick={()=>{setZoom(1);setPan([0,0]);}}>{text.fitView}</button>
        <button type="button" onClick={()=>onArtworkChange({rotation:config.rotation>=165?-180:config.rotation+15})}>{text.rotateArt} ↻</button>
      </div>
      <svg ref={svgRef} viewBox="0 0 600 430" role="img" aria-label={text.flatView} onPointerDown={down} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>
        <g transform={`translate(${pan[0]+300} ${pan[1]+210}) scale(${zoom}) translate(-300 -210)`}>{content}</g>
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

