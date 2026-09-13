import { carrierLayout, holderLayout } from './manufacturing.js';

const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;

// UVs run left to right and top to bottom when viewed from outside the package.
// The very same surface function is used for substrate, ink and print guides.
export function surfaceGeometry(THREE,surface,columns=48,rows=48,offset=0) {
  const positions=[],uv=[],indices=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    positions.push(...surface(i/columns,j/rows));uv.push(i/columns,1-j/rows);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const a=j*(columns+1)+i,b=a+1,c=a+columns+1,d=c+1;
    indices.push(a,c,b,b,c,d);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  if(offset){const p=geometry.attributes.position,n=geometry.attributes.normal;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*offset,p.getY(i)+n.getY(i)*offset,p.getZ(i)+n.getZ(i)*offset);}
  return geometry;
}

export function bagFace(w,h,d,sign=1) {
  return (u,v)=>{
    const arch=Math.sin(Math.PI*u),height=Math.sin(Math.PI*v);
    const bow=w*.012*arch*height;
    const crease=w*.0018*Math.sin(u*Math.PI*10+v*5)*arch*smooth(.64,1,v);
    return [sign*(u-.5)*w,(.5-v)*h-h*.004*arch*(1-v)**12,sign*(d/2+bow+crease)];
  };
}
export function bagSide(w,h,d,sign=1) {
  return (u,v)=>{
    // A central inward gusset meets both face edges and unfolds into the base.
    const fold=1-Math.abs(2*u-1),inset=d*.19*fold*(1-smooth(.68,1,v));
    return [sign*(w/2-inset),(.5-v)*h,sign*(.5-u)*d];
  };
}
export function pouchFace(w,h,d,sign=1) {
  return (u,v)=>{
    const side=smooth(.025,.16,u)*smooth(.025,.16,1-u);
    const shoulder=smooth(.075,.28,v),foot=1-.32*smooth(.82,1,v);
    const pillow=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.42);
    // Sealed edges are almost flat; the body expands towards the bottom gusset.
    const depth=.003+d*.49*side*shoulder*foot*pillow;
    const wrinkles=d*.0025*Math.sin(u*61+v*18)*Math.sin(v*39)*side*shoulder*(smooth(.78,1,v)+1-smooth(.08,.30,v));
    return [sign*(u-.5)*w,(.5-v)*h,sign*(depth+wrinkles)];
  };
}

// Nominal surface models. Fine folds and seal widths are visual construction
// assumptions; supplier tooling remains the source for production tolerances.
export function buildPackageModel({THREE,config,baseMaterial,inkMaterial,track=x=>x,recolor=[],printSurface}) {
  const group=new THREE.Group(),s=config.size,model=config.pkg.model,type=config.material.type;
  const max=Math.max(s.w||s.top||1,s.h||s.height||1,s.d||1),unit=4.5/max;
  const w=(s.w||s.top)*unit,h=(s.h||s.height||1)*unit,d=(s.d||2*s.gusset||1)*unit;
  const t=(type==='corrugated'?1.4:type==='pulp'?1.2:type==='film'?.12:type==='paper-coated'?.4:.35)*unit;
  const mesh=(geometry,material=baseMaterial,position,rotation)=>{
    const item=new THREE.Mesh(track(geometry),material);item.castShadow=true;item.receiveShadow=true;
    if(position)item.position.set(...position);if(rotation)item.rotation.set(...rotation);group.add(item);return item;
  };
  const paperInside=track(baseMaterial.clone());paperInside.roughness=Math.max(.84,baseMaterial.roughness);paperInside.clearcoat=0;recolor.push(paperInside);
  const foldMaterial=track(baseMaterial.clone());foldMaterial.roughness=Math.max(.75,baseMaterial.roughness);foldMaterial.clearcoat=0;foldMaterial.color.multiplyScalar(.82);foldMaterial.userData.colorFactor=.82;recolor.push(foldMaterial);
  const wire=(points,radius=t*.20,material=foldMaterial)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),Math.max(8,points.length*2),radius,6,false),material);
  const sheet=(width,height,position,rotation,material=baseMaterial)=>{
    const shape=new THREE.Shape(),r=Math.min(t*.5,width*.015,height*.015),x=width/2,y=height/2;
    shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r);shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
    const geo=new THREE.ExtrudeGeometry(shape,{depth:t*.8,bevelEnabled:true,bevelThickness:t*.1,bevelSize:t*.1,bevelSegments:2,curveSegments:4});geo.translate(0,0,-t*.4);
    return mesh(geo,material,position,rotation);
  };
  const surface=(fn,material=baseMaterial,cols=48,rows=48)=>mesh(surfaceGeometry(THREE,fn,cols,rows),material);
  const print=(fn,width,height,area,coverage='front')=>{
    if(coverage==='wrap'&&config.mode==='front'||coverage==='full'&&config.mode!=='full')return;
    if(printSurface)printSurface({surface:fn,width,height,area,group,offset:Math.max(.0008,t*.12)});
  };
  const plane=(width,height,pos,rot,area,coverage='front')=>{
    const euler=new THREE.Euler(...(rot||[0,0,0])),q=new THREE.Quaternion().setFromEuler(euler);
    const fn=(u,v)=>new THREE.Vector3((u-.5)*width,(.5-v)*height,0).applyQuaternion(q).add(new THREE.Vector3(...pos)).toArray();
    print(fn,width,height,area,coverage);
  };
  const quad=(a,b,c,e)=>{ // corners: upper left, upper right, lower right, lower left
    const fn=(u,v)=>a.map((n,i)=>mix(mix(n,b[i],u),mix(e[i],c[i],u),v));surface(fn,baseMaterial,1,1);return fn;
  };
  const tray=(tw,td,bw,bd,height,cy,cap=false)=>{
    const lo=cy-height/2,hi=cy+height/2;
    if(!cap)sheet(bw,bd,[0,lo,0],[-Math.PI/2,0,0],paperInside);
    const front=quad([-tw/2,hi,td/2],[tw/2,hi,td/2],[bw/2,lo,bd/2],[-bw/2,lo,bd/2]);
    const back=quad([tw/2,hi,-td/2],[-tw/2,hi,-td/2],[-bw/2,lo,-bd/2],[bw/2,lo,-bd/2]);
    const right=quad([tw/2,hi,td/2],[tw/2,hi,-td/2],[bw/2,lo,-bd/2],[bw/2,lo,bd/2]);
    const left=quad([-tw/2,hi,-td/2],[-tw/2,hi,td/2],[-bw/2,lo,bd/2],[-bw/2,lo,-bd/2]);
    if(cap)sheet(tw,td,[0,hi,0],[-Math.PI/2,0,0]);
    // Small inward corner laps supply visible board construction without thick rims.
    for(const sign of [-1,1]){
      quad([sign*tw/2,hi,td/2-t],[sign*(tw/2-tw*.10),hi,td/2-t],[sign*(bw/2-bw*.10),lo,bd/2-t],[sign*bw/2,lo,bd/2-t]);
    }
    return {front,back,right,left};
  };

  if(model==='bag') {
    const front=bagFace(w,h,d),back=bagFace(w,h,d,-1),right=bagSide(w,h,d),left=bagSide(w,h,d,-1);
    for(const fn of [front,back,right,left])surface(fn);
    sheet(w,d,[0,-h/2,0],[-Math.PI/2,0,0],paperInside);
    print(front,w,h,[.68,.58,.02]);print(back,w,h,[.68,.58,.02],'wrap');
    print(right,d,h,[.62,.54,.02],'full');print(left,d,h,[.62,.54,.02],'full');
    // Open mouth with a paper turn-in, never an opaque slab across the opening.
    for(const sign of [-1,1]){
      sheet(w-t*2,h*.065,[0,h*.467,sign*(d/2-t)],null,paperInside);
      wire([[-w/2,-h/2,sign*d/2],[0,-h/2+h*.12,sign*(d/2+.002)],[w/2,-h/2,sign*d/2]],t*.12);
    }
    if(['twisted','rope'].includes(config.pkg.profile)){
      const rope=config.pkg.profile==='rope',radius=(rope?1.5:1.8)*unit;
      const handle=track(baseMaterial.clone());handle.roughness=.88;handle.clearcoat=0;
      if(rope)handle.color.set('#594336');else recolor.push(handle);
      for(const sign of [-1,1]){
        const z=sign*(d/2-t*2),points=[[-w*.23,h*.40,z],[-w*.23,h*.64,z],[0,h*.76,z-sign*d*.045],[w*.23,h*.64,z],[w*.23,h*.40,z]];
        wire(points,radius,handle);
        for(const x of [-w*.23,w*.23])sheet(w*.13,h*.055,[x,h*.405,sign*(d/2-t*2.5)],null,paperInside);
        if(!rope){
          const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),twist=[];
          for(let i=0;i<=150;i++){const p=curve.getPoint(i/150),a=i*.55;twist.push([p.x+Math.cos(a)*radius*.85,p.y,p.z+Math.sin(a)*radius*.85]);}
          wire(twist,radius*.14,handle);
        }
      }
    }
  } else if(model==='pouch') {
    const front=pouchFace(w,h,d),back=pouchFace(w,h,d,-1);
    surface(front,baseMaterial,64,80);surface(back,baseMaterial,64,80);
    print(front,w,h,[.83,.72,.01]);print(back,w,h,[.83,.72,.01],'wrap');
    // Close the thin seal edge and the expanded, inward-folded standing base.
    for(const edge of [0,1])surface((u,v)=>{
      const a=front(edge,v),b=back(1-edge,v);return a.map((n,i)=>mix(n,b[i],u));
    },foldMaterial,2,80);
    surface((u,v)=>{const a=front(u,1),b=back(1-u,1);return [a[0],-h/2+h*.065*Math.sin(Math.PI*v)*Math.sin(Math.PI*u),mix(a[2],b[2],v)];},foldMaterial,64,24);
    surface((u,v)=>{const a=front(u,0),b=back(1-u,0);return a.map((n,i)=>mix(n,b[i],v));},foldMaterial,64,2);
    for(const sign of [-1,1]){
      const fn=sign===1?front:back;
      for(const y of [.06,.095])wire(Array.from({length:65},(_,i)=>{const p=fn(i/64,y);p[2]+=sign*.001;return p;}),Math.max(.0008,t*.18));
      // Fine parallel embossing at the heat-sealed top, not raised plastic bars.
      for(let j=1;j<4;j++)wire(Array.from({length:33},(_,i)=>{const p=fn(i/32,j*.009);p[2]+=sign*.0007;return p;}),t*.10);
    }
  } else if(model==='carrier') {
    const layout=carrierLayout(s),centers=layout.centers.map(([x,z])=>[(x-s.w/2)*unit,(z-s.d/2)*unit]);
    const radius=layout.rim*unit*.46,depth=30*unit;
    const heightAt=(x,z)=>{
      let cavity=0;
      for(const [cx,cz] of centers){const r=Math.hypot(x-cx,z-cz)/radius;cavity=Math.max(cavity,1-smooth(.57,1.04,r));}
      const border=Math.min(w/2-Math.abs(x),d/2-Math.abs(z));
      const lip=depth*.1*(1-smooth(0,unit*8,border));
      return depth*(1-cavity)+lip;
    };
    const top=(u,v)=>{
      let x=(u-.5)*w,z=(v-.5)*d;
      const r=Math.min(w,d)*.07,cx=clamp(x,-w/2+r,w/2-r),cz=clamp(z,-d/2+r,d/2-r),dx=x-cx,dz=z-cz,length=Math.hypot(dx,dz);
      if(length>r){x=cx+dx*r/length;z=cz+dz*r/length;}
      return [x,heightAt(x,z),z];
    };
    surface(top,baseMaterial,144,s.cups===4?144:80);
    surface((u,v)=>{const p=top(1-u,v);p[1]-=t;return p;},paperInside,144,s.cups===4?144:80);
    for(const edge of [0,1]){
      surface((u,v)=>{const p=top(edge,u);p[1]-=v*t;return p;},baseMaterial,96,1);
      surface((u,v)=>{const p=top(u,edge);p[1]-=v*t;return p;},baseMaterial,96,1);
    }
    print(top,w,d,[.08,s.cups===4?.08:.5]);
    group.userData.cavityCenters=centers;group.userData.cavityDepth=depth;
  } else if(model==='holder-sleeve') {
    // Basket walls, a cup-retention deck and one central carrying handle.
    const layout=holderLayout(s),wall=layout.wallHeight*unit,handleY=-h/2+wall;
    sheet(w,d,[0,-h/2,0],[-Math.PI/2,0,0]);
    sheet(w,wall,[0,-h/2+wall/2,d/2]);sheet(w,wall,[0,-h/2+wall/2,-d/2]);
    for(const sign of [-1,1])sheet(d,wall,[sign*w/2,-h/2+wall/2,0],[0,Math.PI/2,0]);
    const shape=new THREE.Shape();
    shape.moveTo(-w*.40,handleY);shape.lineTo(w*.40,handleY);shape.lineTo(w*.27,h*.43);shape.quadraticCurveTo(w*.25,h/2,w*.20,h/2);shape.lineTo(-w*.20,h/2);shape.quadraticCurveTo(-w*.25,h/2,-w*.27,h*.43);shape.closePath();
    const hole=new THREE.Path(),rx=w*.17,ry=h*.043,cy=h*.37;
    hole.absellipse(0,cy,rx,ry,0,Math.PI*2,true);shape.holes.push(hole);
    mesh(new THREE.ExtrudeGeometry(shape,{depth:t*2,bevelEnabled:false}),baseMaterial,[0,0,-t]);
    const deck=new THREE.Shape();deck.moveTo(-w/2,-d/2);deck.lineTo(w/2,-d/2);deck.lineTo(w/2,d/2);deck.lineTo(-w/2,d/2);deck.closePath();
    const holes=layout.centers.map(([x,z])=>[x*unit,z*unit]),r=layout.radius*unit;
    for(const [x,z] of holes){const hole=new THREE.Path();hole.absarc(x,z,r,0,Math.PI*2,true);deck.holes.push(hole);}
    mesh(new THREE.ExtrudeGeometry(deck,{depth:t,bevelEnabled:false}),baseMaterial,[0,handleY-t,0],[-Math.PI/2,0,0]);
    plane(w,wall,[0,-h/2+wall/2,d/2+t/2],[0,0,0],[.82,.7]);
    plane(w,wall,[0,-h/2+wall/2,-d/2-t/2],[0,Math.PI,0],[.82,.7],'wrap');
    group.userData.retentionOpenings=holes.length;
  } else if(model==='folding-box'||model==='pizza-box') {
    const pizza=model==='pizza-box';
    sheet(w,d,[0,-h/2,0],[-Math.PI/2,0,0],paperInside);
    sheet(w,h,[0,0,d/2]);sheet(w,h,[0,0,-d/2]);
    for(const sign of [-1,1])sheet(d-t,h,[sign*(w/2-t/2),0,0],[0,Math.PI/2,0]);
    // A fine lid reveal and correctly scaled paper edge distinguish separate folds.
    sheet(w+t,d+t,[0,h/2+t*.65,0],[-Math.PI/2,0,0]);
    wire([[-w*.49,h/2-t*.35,d/2+t*.52],[w*.49,h/2-t*.35,d/2+t*.52]],t*.10);
    for(const sign of [-1,1]){
      sheet(d*.94,h*.22,[sign*(w/2-t*1.5),h*.37,0],[0,Math.PI/2,0],paperInside);
      wire([[sign*(w/2-t),-h/2,-d/2+t],[sign*(w/2-t),h/2,-d/2+t]],t*.16);
    }
    sheet(w*.78,h*.22,[0,h*.37,d/2-t*1.5],null,paperInside);
    if(pizza){
      plane(w,d,[0,h/2+t*1.16,0],[-Math.PI/2,0,0],[.84,.84]);
      plane(w,h,[0,0,d/2+t*.51],[0,0,0],[.84,.7],'wrap');
      // Front thumb relief in the outer lid lip.
      const lip=new THREE.Shape();lip.moveTo(-w/2,0);lip.lineTo(-w*.07,0);lip.quadraticCurveTo(0,-h*.12,w*.07,0);lip.lineTo(w/2,0);lip.lineTo(w/2,-h*.2);lip.lineTo(-w/2,-h*.2);lip.closePath();
      mesh(new THREE.ExtrudeGeometry(lip,{depth:t,bevelEnabled:false}),baseMaterial,[0,h/2+t*.6,d/2+t*.55]);
    }else{
      plane(w,h,[0,0,d/2+t*.51],[0,0,0],[.88,.82]);
      plane(w,h,[0,0,-d/2-t*.51],[0,Math.PI,0],[.88,.82],'wrap');
      plane(w,d,[0,h/2+t*1.16,0],[-Math.PI/2,0,0],[.88,.82],'full');
    }
    for(const sign of [-1,1])plane(d,h,[sign*(w/2+t*.51),0,0],[0,sign*Math.PI/2,0],[.84,.8],'full');
    if(type==='corrugated'){
      const points=[],count=Math.max(50,Math.round(s.w/3.5));
      for(let i=0;i<=count*4;i++)points.push([-w/2+w*i/(count*4),h/2+t*.64+Math.sin(i*Math.PI/2)*t*.27,d/2+t*.52]);
      wire(points,t*.09,paperInside);
    }
  } else if(model==='tapered-box') {
    const tw=s.topW*unit,td=s.topD*unit,bw=s.bottomW*unit,bd=s.bottomD*unit;
    const faces=tray(tw,td,bw,bd,h,0);
    // Use physical face coordinates for ink instead of stretching its width with
    // the trapezoid's UVs; this matches the rectangular guide in the flat sheet.
    const uniform=(fn,top,bottom)=>(u,v)=>fn(.5+(u-.5)*top/mix(top,bottom,v),v);
    const sh=Math.hypot(h,(td-bd)/2),sd=Math.hypot(h,(tw-bw)/2);
    print(uniform(faces.front,tw,bw),tw,sh,[bw/tw*.74,.72]);print(uniform(faces.back,tw,bw),tw,sh,[bw/tw*.74,.72],'wrap');
    print(uniform(faces.right,td,bd),td,sd,[bd/td*.74,.72],'full');print(uniform(faces.left,td,bd),td,sd,[bd/td*.74,.72],'full');
    if(config.pkg.id==='noodle-box'){
      // Overlapping interlocking top flaps with fine score lines.
      sheet(tw*.98,td*.56,[0,h/2+t*.3,-td*.22],[-Math.PI/2,0,0]);
      sheet(tw*.98,td*.50,[0,h/2+t*1.4,td*.25],[-Math.PI/2,0,0]);
      sheet(tw*.18,td*.12,[0,h/2+t*2,0],[-Math.PI/2,0,0]);
    }else{
      sheet(tw,td,[0,h/2+t*.6,0],[-Math.PI/2,0,0]);
      sheet(tw*.86,h*.16,[0,h*.42,td/2-t]);
    }
  } else if(model==='clamshell') {
    tray(w,d,w*.83,d*.83,h*.5,-h*.25);
    tray(w*.84,d*.84,w,d,h*.5,h*.25,true);
    sheet(w*.64,t*3,[0,0,-d/2],[Math.PI/2,0,0]);
    sheet(w*.18,h*.09,[0,-h*.015,d/2+t],[0,0,0]);
    plane(w*.84,d*.84,[0,h*.5+t*.51,0],[-Math.PI/2,0,0],[.72/.84,.72/.84]);
  } else if(model==='sleeve'||model==='flat-sleeve') {
    const food=model==='sleeve';
    const front=(u,v)=>{
      const mouth=food?h*.125*Math.sin(Math.PI*u):h*.015*Math.sin(Math.PI*u);
      const width=food?w*(.92+.08*v):w;
      return [(u-.5)*width,(.5-v)*h-mouth*(1-v),d/2+w*.01*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)];
    };
    const back=(u,v)=>{const p=front(1-u,v);p[2]*=-1;return p;};
    surface(front);surface(back);
    sheet(w,d,[0,-h/2,0],[-Math.PI/2,0,0],paperInside);
    for(const sign of [-1,1])surface((u,v)=>{const p=front(sign>0?1:0,v);return [p[0],p[1],mix(d/2,-d/2,u)];},baseMaterial,2,48);
    print(front,w,h,food?[.72,.62,.05]:[.78,.72]);
    if(food)print(back,w,h,[.72,.62,.05],'wrap');
    if(!food)wire([[-w/2,-h*.46,d/2],[w/2,-h*.46,d/2]],t*.18);
  } else if(model==='cup-sleeve') {
    const top=s.top*unit/2,bottom=s.bottom*unit/2;
    // Keep circumferential UV convention shared with the cup print map.
    const points=Array.from({length:65},(_,i)=>new THREE.Vector2(mix(bottom,top,i/64),-h/2+h*i/64));
    const shell=[...points,...points.slice().reverse().map(p=>new THREE.Vector2(p.x-t,p.y)),points[0]];
    mesh(new THREE.LatheGeometry(shell,192));
    const ink=mesh(new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(p.x+.001,p.y)),192),inkMaterial);ink.rotation.y=Math.PI;ink.castShadow=false;
    wire([[0,-h/2,-bottom-.001],[0,h/2,-top-.001]],t*.18);
  } else return null;
  group.userData.model=model;group.userData.unit=unit;group.userData.wallThickness=t;
  return group;
}
