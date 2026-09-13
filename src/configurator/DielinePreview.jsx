import React, { useEffect, useRef, useState } from 'react';
import { artworkLayout, clamp } from './artwork.js';
import { makeArtworkCanvas } from './scene.js';

import { manufacturingSheet, panelSafeArea, visiblePanel, cupDevelopment, mm } from './manufacturing.js';
import { manufacturingCopy } from './manufacturing-copy.js';

const CUT = '#2f2a26';
const FOLD = '#81766e';
const SAFE = '#8b1e32';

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

    </g>
  );
}

function CupDieline({config,text}) {
  const {size,pkg}=config;
  const [image,setImage]=useState('');
  const physical=pkg.flat==='cup-blank';
  const {R,r,H}=cupDevelopment(size,pkg.model==='cup-sleeve'?'sleeve':pkg.profile);
  const slant=Math.hypot(R-r,H),theta=2*Math.PI*(R-r)/slant;
  const conical=physical&&theta>.01;
  const outerMm=slant*R/Math.max(.001,R-r),innerMm=slant*r/Math.max(.001,R-r);
  // Fit the actual sector bounds, not the entire (mostly unused) parent circle.
  const unit=conical?Math.min(510/(2*outerMm*Math.sin(theta/2)),250/(outerMm-innerMm*Math.cos(theta/2))):1;
  const outer=outerMm*unit,inner=innerMm*unit,cx=300,cy=92+outer,start=-Math.PI/2-theta/2;
  const rectScale=Math.min(480/(2*Math.PI*R),250/H);
  const rect=[300-Math.PI*R*rectScale,92,2*Math.PI*R*rectScale,H*rectScale];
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
    <text x="300" y="68" textAnchor="middle" fontSize="10" fill="#776b62">Ø{size.top} → Ø{size.bottom} · H {size.height} mm{size.wallThicknessMm ? ` · ${text.thicknessUnit}: ${size.wallThicknessMm.toFixed(2)} mm` : ''}</text>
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
  const widthMm=Math.PI*config.size.body,heightMm=config.size.height*.46;
  const scale=Math.min(480/widthMm,250/heightMm);
  const w=widthMm*scale,h=heightMm*scale,x=(600-w)/2,y=100;
  const safe=[x,y,w,h];
  return (
    <g>
      <defs><clipPath id="label-safe"><rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} rx="4" /></clipPath></defs>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={config.baseColor} stroke={CUT} strokeWidth="2" />
      <rect x={safe[0]} y={safe[1]} width={safe[2]} height={safe[3]} rx="4" fill="none" stroke={SAFE} strokeDasharray="4 5" />
      <Artwork clipId="label-safe" area={safe} {...config} />
      <text x="300" y="58" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{text.labelTemplate} · {mm(widthMm)} × {mm(heightMm)} mm</text>
    </g>
  );
}

function ConstructionSheet({config,sheet,copy}) {
  const [x0,y0,x1,y1]=sheet.bounds;
  const scale=Math.min(510/(x1-x0),280/(y1-y0));
  const tx=300-(x0+x1)*scale/2,ty=215-(y0+y1)*scale/2;
  const path=p=>p.curvedMouth
    ? `M ${p.w*.04} 0 Q ${p.w/2} ${p.h*.25} ${p.w*.96} 0 L ${p.w} ${p.h} H 0 Z`
    : `M ${p.points.map(v=>v.join(' ')).join(' L ')} Z`;
  return <g>
    <text x="300" y="40" textAnchor="middle" fontSize="12" fontWeight="800" fill="#493f39">{copy.title}</text>
    <text x="300" y="59" textAnchor="middle" fontSize="10" fill="#776b62">{copy.dimensions}</text>
    <g transform={`translate(${tx} ${ty}) scale(${scale})`}>
      {sheet.panels.map(p=>{
        const id=`sheet-${config.pkg.id}-${p.id}`,area=panelSafeArea(p),show=visiblePanel(p,config.mode);
        return <g key={p.id} transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`}>
          <defs><clipPath id={id}><rect x={area[0]} y={area[1]} width={area[2]} height={area[3]}/></clipPath></defs>
          <path d={path(p)} fill={config.baseColor} stroke={CUT} strokeWidth={1.2/scale}/>
          {p.hole&&<ellipse {...{cx:p.hole.cx,cy:p.hole.cy,rx:p.hole.rx,ry:p.hole.ry}} fill="#f6f3ee" stroke={CUT} strokeWidth={1.2/scale}/>}
          {p.circles?.map((c,i)=><circle key={i} {...c} fill={p.cutCircles?'#f6f3ee':'none'} stroke={p.cutCircles?CUT:FOLD} strokeDasharray={p.cutCircles?undefined:`${4/scale} ${4/scale}`} strokeWidth={1/scale}/>)}
          {show&&(p.printAreas||[area]).map((zone,i)=><React.Fragment key={i}>
            <defs><clipPath id={`${id}-${i}`}><rect x={zone[0]} y={zone[1]} width={zone[2]} height={zone[3]}/></clipPath></defs>
            <rect x={zone[0]} y={zone[1]} width={zone[2]} height={zone[3]} fill="none" stroke={SAFE} strokeWidth={.8/scale} strokeDasharray={`${3/scale} ${4/scale}`}/>
            <Artwork clipId={`${id}-${i}`} area={zone} {...config}/>
          </React.Fragment>)}
          {p.w*scale>42&&<text x={p.w/2} y={Math.min(p.h/2,9/scale)} textAnchor="middle" fontSize={7/scale} fill="#665b52">{copy[p.id]||p.id} · {mm(p.w)} × {mm(p.h)}</text>}
        </g>;
      })}
      {sheet.folds.map(([a,b],i)=><g key={i}>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#f8f6f1" strokeWidth={3/scale}/>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={FOLD} strokeWidth={1.2/scale} strokeDasharray={`${6/scale} ${4/scale}`}/>
      </g>)}
    </g>
  </g>;
}

export default function DielinePreview({ config, text, onArtworkChange }) {
  const svgRef=useRef(null), gesture=useRef(null);
  const [zoom,setZoom]=useState(1),[pan,setPan]=useState([0,0]),[tool,setTool]=useState('art');
  useEffect(()=>{setZoom(1);setPan([0,0]);},[config.pkg.id,config.size.id,config.size.top]);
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
    const matrix=hit?.parentElement.getScreenCTM().inverse();
    const localPoint=matrix?new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix):null;
    const effective=hit?.dataset.artPosition?.split(',').map(Number);
    gesture.current={art,data,matrix,start:art?[localPoint.x,localPoint.y]:point(e),x:effective?.[0]??config.x,y:effective?.[1]??config.y,client:[e.clientX,e.clientY],pan};
    e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();
  };
  const move=e=>{
    const g=gesture.current;if(!g)return;
    if(g.art){const lp=new DOMPoint(e.clientX,e.clientY).matrixTransform(g.matrix);const a=mapPoint(g.start,g.data),b=mapPoint([lp.x,lp.y],g.data);onArtworkChange({x:Math.round(clamp(g.x+b[0]-a[0],-250,250)),y:Math.round(clamp(g.y+b[1]-a[1],-250,250))});}
    else {const m=svgRef.current.getScreenCTM();setPan([g.pan[0]+(e.clientX-g.client[0])/m.a,g.pan[1]+(e.clientY-g.client[1])/m.d]);}
  };
  const stop=()=>{gesture.current=null;};
  const changeZoom=(factor,anchor=[300,210])=>{setZoom(z=>{const next=clamp(z*factor,.5,8),f=next/z;setPan(p=>[anchor[0]-300-(anchor[0]-300-p[0])*f,anchor[1]-210-(anchor[1]-210-p[1])*f]);return next;});};
  useEffect(()=>{const svg=svgRef.current;const wheel=e=>{e.preventDefault();const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());changeZoom(Math.exp(-e.deltaY*.0015),[p.x,p.y]);};svg.addEventListener('wheel',wheel,{passive:false});return()=>svg.removeEventListener('wheel',wheel);},[]);

  const copy=manufacturingCopy(config.lang);
  const sheet=manufacturingSheet(config);
  const content=sheet?<ConstructionSheet config={config} sheet={sheet} copy={copy}/>:config.pkg.flat==='label'?<LabelDieline config={config} text={text}/>:<CupDieline config={config} text={text}/>;
  const notes=sheet?sheet.notes:[config.pkg.flat==='label'?'label':config.pkg.flat==='cup-blank'?'cone':'uv'];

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
        <Legend text={{...text,cutLine:copy.outline,foldLine:copy.fold,safeLine:copy.safe}} />
      </svg>
      <div className="cfg-flat-caption">
        <span>{copy.title}</span>
        <strong>{config.size.label}</strong>
        <p>{notes.map(key=>copy[key]).join(' ')}</p><p>{copy.note}</p>
        {sheet&&<dl className="cfg-manufacturing-dimensions">{sheet.measures.map(({key,value})=><div key={key}><dt>{copy[key]}</dt><dd>{value} mm</dd></div>)}</dl>}
      </div>
    </div>
  );
}


