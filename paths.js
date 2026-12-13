'use strict';
// Survey polylines also guide the trees and the map. For the pavement, cut
// each corner back to the two tangency points of a circular fillet.
const promenades=[],pathCells=new Map();
const pathDistance=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
function roundWalk(points,width){
 const p=points.filter((a,i)=>!i||pathDistance(a,points[i-1])>.01);
 const closed=p.length>2&&pathDistance(p[0],p[p.length-1])<.02;
 if(closed)p.pop();
 const n=p.length,curve=[];
 function push(x,z,dx,dz,radius=0){
  const prev=curve[curve.length-1],d=prev?hypot(x-prev.x,z-prev.z):0;
  if(prev&&d<.001)return;
  // Add samples on long straight runs as well, to fade kerbs at intersections.
  if(d>2){
   const count=Math.ceil(d/2);
   for(let j=1;j<count;j++){
    const t=j/count;
    curve.push({x:mix(prev.x,x,t),z:mix(prev.z,z,t),dx,dz,s:prev.s+t*d})
   }
  }
  curve.push({x,z,dx,dz,radius,s:(prev?prev.s:0)+d})
 }
 for(let i=0;i<n;i++){
  const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],l=pathDistance(a,b),r=pathDistance(b,c);
  const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,U=(c[0]-b[0])/r,V=(c[1]-b[1])/r;
  if(!closed&&(i===0||i===n-1)){push(...b,i?u:U,i?v:V);continue}
  const angle=Math.atan2(u*V-v*U,u*U+v*V);
  if(abs(angle)<.002){push(...b,u,v);continue}
  const k=Math.tan(angle*.5),cut=min(.49*l,.49*r,(width*1.93+4.8)*abs(k),11.6);
  const radius=cut/k,cx=b[0]-u*cut-v*radius,cz=b[1]-v*cut+u*radius;
  // Limit the chord error on the outside edge to about 8 mm.
  const steps=max(2,Math.ceil(abs(angle)*sqrt((abs(radius)+width*.5)/.064)));
  for(let j=0;j<=steps;j++){
   const t=angle*j/steps,dx=u*cos(t)-v*sin(t),dz=u*sin(t)+v*cos(t);
   push(cx+dz*radius,cz-dx*radius,dx,dz,radius)
  }
 }
 if(closed){const a=curve[0];push(a.x,a.z,a.dx,a.dz,a.radius)}
 return curve
}
function promenade(points,w,col=0xd7cdba,dy=.032,upper=false,deck=false){
 const curve=roundWalk(points,w);
 if(curve.length<2)return;
 const id=promenades.length,mid=curve[floor(curve.length/2)],area=regionAt(mid.x,mid.z);
 const style=deck?4:area==='F'?1:area==='E'?2:area==='B'?3:0;
 const tone=col!==0xd7cdba?col:[0xdcd5c8,0xd8b99a,0xdddcd3,0xd2cebf][style];
 const walk={id,curve,w,col:tone,style,dy,upper,deck};
 promenades.push(walk);
 // A local index avoids scanning all paths at every edge sample.
 for(let i=1;i<curve.length;i++){
  const a=curve[i-1],b=curve[i],border=w/2+1.6;
  const dx=b.x-a.x,dz=b.z-a.z;
   const edge={walk,x:a.x,z:a.z,dx,dz,inv:1/(dx*dx+dz*dz)};
  for(let X=floor((min(a.x,b.x)-border)/12);X<=floor((max(a.x,b.x)+border)/12);X++)
   for(let Z=floor((min(a.z,b.z)-border)/12);Z<=floor((max(a.z,b.z)+border)/12);Z++){
    const key=X*200+Z;
    if(!pathCells.has(key))pathCells.set(key,[]);
    pathCells.get(key).push(edge)
   }
 }
 return curve
}
function onWalk(x,z,gap){
 const edges=pathCells.get(floor(x/12)*200+floor(z/12));
 if(!edges)return false;
 return edges.some(e=>{
  const u=x-e.x,v=z-e.z,t=clamp((u*e.dx+v*e.dz)*e.inv,0,1);
  const dx=u-t*e.dx,dz=v-t*e.dz,d=e.walk.w*.5+gap;
  return dx*dx+dz*dz<d*d
 })
}
function avenue(points,w=4.3,col=0xd7cdba,dy=.032,upper=false){
 for(let i=1;i<points.length;i++)streets.push([points[i-1],points[i],w,col]);
 promenade(points,w,col,dy,upper)
}

// run = metres along the centre line, signed offset, half width, exposed edge.
// Independent coordinates keep joints aligned to the bend and the side courses.
const pathStone=custom('pathStone',`
 vec2 st=run.xy;
 if(districtStyle>3.5){
  float board=st.x*6.25;
  float aa=max(fwidth(board),.004);
  float seam=(1.-smoothstep(0.,.02+aa*.6,.5-abs(fract(board)-.5)))*min(1.,.14/aa);
  vec4 grain=texture2D(uNoise,st*vec2(.32,.023));
  float tone=texture2D(uNoise,vec2(floor(board)+.5,71.5)/256.).a;
  diffuseColor.rgb*=(.69+.25*tone+.26*grain.b+.12*grain.a)*(1.-.56*seam);
 }else{
  // Mineral colour varies across a whole slab. The seams and arrises are
  // distance filtered separately, so the paving doesn't sparkle under motion.
  float warm=1.-step(.5,abs(districtStyle-1.));
  float cool=1.-step(.5,abs(districtStyle-2.));
  float town=step(2.5,districtStyle);
  float curb=1.-step(-1.5,run.z);
  vec2 tile=mix(vec2(1.19-.19*warm-.18*cool,.595-.095*warm-.09*cool),vec2(.885,.20),curb);
  vec2 cell=st/tile;
  vec2 footprint=max(fwidth(st),vec2(.0002));
  cell.x+=mod(floor(cell.y),2.)*.5*(1.-curb);
  vec2 id=floor(cell);
  vec2 mm=(.5-abs(fract(cell)-.5))*tile;
  vec2 blend=clamp(vec2(.022)/footprint,0.,1.);
  vec2 seam=(1.-smoothstep(vec2(.001),vec2(.004)+footprint*.61,mm))*blend;
  vec2 bevel=(1.-smoothstep(vec2(.003),vec2(.011)+footprint*.5,mm))*blend;
  vec4 slab=texture2D(uNoise,(id+vec2(.5,37.5))/256.);
  vec4 minerals=texture2D(uNoise,posW.xz*.093);
  vec4 crystals=texture2D(uNoise,posW.xz*.77);
  vec4 wash=texture2D(uNoise,posW.xz*.017);
  float variation=.94+.11*slab.a+.058*(slab.g-.5);
  float fleck=.054*(minerals.b-.5)+.111*(crystals.a-.5)+.066*(minerals.a-.5);
  float patina=.94+.063*wash.g+.053*wash.b+.045*minerals.r;
  float accent=smoothstep(.955-.042*cool,1.,slab.a)*(.42+cool*.2);
  vec3 tone=mix(vec3(1.),vec3(.58,.64,.69),accent);
  tone*=vec3(1.+warm*.08*(slab.g-.5),1.,1.-.092*(slab.b-.5));
  tone=mix(tone,mix(vec3(.75,.777,.795),vec3(.81,.60,.485),warm),curb);
  // A millimetre bevel catches the light only on the sun-facing edge.
  vec2 lip=bevel*sign(fract(cell)-.5);
  float relief=dot(lip,uSun.xz)*.19;
  float grout=max(seam.x,seam.y)*.42;
  float reveal=curb*smoothstep(.63,.99,run.w)*.23;
  diffuseColor.rgb*=tone*((variation+fleck)*patina*(1.-grout-reveal+relief));
 }
`);
const stoneCompile=pathStone.onBeforeCompile;
pathStone.onBeforeCompile=s=>{
 stoneCompile(s);
 const vary='varying vec4 run; varying float districtStyle;\n';
 s.vertexShader='attribute vec4 pathUV; attribute float pathStyle;\n'+vary+
  s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrun=pathUV;districtStyle=pathStyle;');
 s.fragmentShader=vary+s.fragmentShader
};

// Elevated gallery floors and timber bridges keep independent coordinates.
const inGroundPlan=w=>!w.deck&&w.dy<.14&&!(w.upper&&w.curve.some(p=>p.z>=431.9));
function pavementInputs(exportLines=true){
 const lines=[];
 let hash=2166136261;
 function feed(value){hash=Math.imul(hash^Math.round(value*1000),16777619)}
 for(const w of promenades)if(inGroundPlan(w)){
  feed(w.w);feed(w.curve.length);
  const points=exportLines?[]:null;
  for(const {x,z} of w.curve){
   feed(x);feed(z);
   if(points)points.push([x,z])
  }
  if(points)lines.push([w.w,points])
 }
 return [hash>>>0,lines]
}
// Assemble the union of the ground walks, including concave intersection
// returns. Each exposed boundary has a narrow raised cap and a vertical edge.
function pavementGeometry(bins){
 const {w:cols,x:X,z:Z,step}=terrainGrid;
 const tones=[C(0xd8d2c6),C(0xd5bca4),C(0xd6d6cd),C(0xcecabd)];
 const detail=(x,z)=>{
  const code=regionAt(x,z);
  return code==='F'?1:code==='E'?2:code==='B'?3:0
 };
 function patch(x,z){
  const key=floor(x/136)*100+floor(z/136);
  if(!bins.has(key))bins.set(key,{p:[],uv:[],idx:[],rgb:[],style:[]});
  return bins.get(key)
 }
 // On level ground one long kerb needs only a cap and an outside face.
 // In the hills preserve each change of slope, including the grid diagonal.
 function levelPatch(l,t,r,b){
  const i0=floor((l-X)/step),i1=floor((r-X)/step)+1;
  const j0=floor((t-Z)/step),j1=floor((b-Z)/step)+1;
  const y=gridHeights[j0*cols+i0];
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   if(gridHeights[j*cols+i]!==y)return false
  }
  return true
 }
 for(const [xy,ends,faces] of pavingPlan.shapes){
  const points=[];
  for(let i=0;i<xy.length;i+=2)points.push([xy[i]*.01,xy[i+1]*.01]);
  for(let i=0;i<faces.length;i+=3){
   const a=points[faces[i]],b=points[faces[i+1]],c=points[faces[i+2]];
   const x=(a[0]+b[0]+c[0])/3,z=(a[1]+b[1]+c[1])/3;
   const style=detail(x,z),tone=tones[style],g=patch(x,z);
   // The same world-space stone grid covers every face of a junction.
   function fan(p){
    if(p.length<3)return;
    const start=g.style.length;
    for(const [u,v] of p){
     g.p.push(u,surfaceY(u,v)+.046,v);
     g.uv.push(u,v,-1,0);
     g.rgb.push(tone.r,tone.g,tone.b);g.style.push(style)
    }
    for(let k=2;k<p.length;k++)g.idx.push(start,start+k-1,start+k)
   }
   const poly=[a,b,c],[l,t,r,f]=bounds(poly);
   if(levelPatch(l,t,r,f))fan(poly);else clipToGround(poly,fan)
  }
  let first=0;
  for(const end of ends){
   const ring=points.slice(first,end);first=end;
   const n=ring.length;
   let length=0;
   const normal=ring.map(([x,z],i)=>{
    const [u,v]=ring[(i+1)%n],d=hypot(u-x,v-z);
    length+=d;return [(z-v)/d,(u-x)/d]
   });
   const inside=ring.map(([x,z],i)=>{
    const [a,b]=normal[(i+n-1)%n],[c,d]=normal[i];
    const k=.20/max(.92,1+a*c+b*d);
    return [x+(a+c)*k,z+(b+d)*k]
   });
   const repeats=max(1,Math.round(length/.885)),scale=.885*repeats/length;
   let s=0;
   for(let i=0;i<n;i++){
    const j=(i+1)%n,a=ring[i],b=ring[j],l=pathDistance(a,b);
    const flat=levelPatch(...bounds([a,b,inside[i],inside[j]]));
    const cells=flat?1:max(1,Math.ceil(l/2)),style=detail(...inside[i]),g=patch(...a);
    const tone=tones[style];
    const row=q=>[mix(a[0],b[0],q),mix(a[1],b[1],q),mix(inside[i][0],inside[j][0],q),mix(inside[i][1],inside[j][1],q),(s+l*q)*scale];
    let prev=row(0);
    for(let k=1;k<=cells;k++){
     const next=row(k/cells);
     const p=[prev,next].map(([x,z,u,v,t])=>[[x,z,t,0],[u,v,t,1]]);
     const draw=poly=>{
      if(poly.length<3)return;
      const start=g.style.length;
      for(const [x,z,t,v] of poly){
       g.p.push(x,surfaceY(x,z)+.061-v*.006,z);g.rgb.push(tone.r,tone.g,tone.b);
       g.uv.push(t,.004+.192*v,-2,v);g.style.push(style)
      }
      for(let m=2;m<poly.length;m++)g.idx.push(start,start+m,start+m-1)
     };
     const strip=[p[0][0],p[1][0],p[1][1],p[0][1]];
     if(flat)draw(strip);
     else clipToGround(strip,draw);
     // Split the side skirt at every terrain grid and diagonal crossing.
     const [x,z,t]=p[0][0],[u,v,T]=p[1][0],breaks=[0,1];
     if(!flat)for(const [a,b] of [[x,u],[z,v],[x-z,u-v]])
      for(let k=(floor(min(a,b)/step)+1)*step;k<max(a,b);k+=step)breaks.push((k-a)/(b-a));
     breaks.sort((a,b)=>a-b);
     for(let j=0;j<breaks.length;j++){
      const q=breaks[j],A=mix(x,u,q),B=mix(z,v,q),y=surfaceY(A,B),m=g.style.length;
      for(const h of [.061,-.074]){
       g.p.push(A,y+h,B);g.rgb.push(tone.r*.65,tone.g*.65,tone.b*.65);
       g.uv.push(mix(t,T,q),.06-h,-2,0);g.style.push(style)
      }
      if(j)g.idx.push(m-2,m-1,m,m,m-1,m+1)
     }
     prev=next
    }
    s+=l
   }
  }
 }
}
function paveWalks(){
 const bins=new Map();
 const merged=typeof pavingPlan!=='undefined'&&pavingPlan&&pavingPlan.signature===pavementInputs(false)[0];
 if(merged)pavementGeometry(bins);
 else console.warn('Paving outlines need rebuilding with tools/pave.py. Drawing individual paths.');
 for(const walk of promenades){
  if(merged&&inGroundPlan(walk))continue;
  const {curve,id,w,col,style,upper,dy}=walk,half=w/2,tone=C(col);
  // Assign separate levels only to touching runs, including T junctions.
  const occupied=new Set();
  function rim({x,z,s,dx,dz,radius},k){
   // At a hairpin tighter than the strip width the inner arc shrinks to
   // a point. Never extrude it through the centre and turn the faces over.
   const offset=k*radius>0&&abs(radius)<half?radius:k;
   x-=dz*offset;z+=dx*offset;
   let gap=1.55;
   const near=pathCells.get(floor(x/12)*200+floor(z/12))||[];
   for(const e of near){
    if(e.walk===walk||walk.deck||e.walk.deck)continue;
    const u=x-e.x,v=z-e.z,t=clamp((u*e.dx+v*e.dz)*e.inv,0,1);
    const d=sqrt((u-e.dx*t)**2+(v-e.dz*t)**2)-e.walk.w*.5;
    gap=min(gap,d);
    if(d<.12&&e.walk.id<id)occupied.add(e.walk.height)
   }
   return [x,z,s,k,ramp(-.4,1.4,gap)]
  }
  const rows=curve.map(p=>[rim(p,-half),rim(p,half)]);
  walk.height=dy;
  while([...occupied].some(h=>abs(h-walk.height)<.0024))walk.height+=.003;
  for(let j=1;j<rows.length;j++){
   const [a,d]=rows[j-1],[b,c]=rows[j],mid=curve[j];
   const key=floor(mid.x/160)*100+floor(mid.z/160);
   if(!bins.has(key))bins.set(key,{p:[],uv:[],idx:[],rgb:[],style:[]});
   const g=bins.get(key);
   function fan(poly){
    if(poly.length<3)return;
    const start=g.style.length;
    for(const [x,z,s,v,edge] of poly){
     const y=walk.deck?ground:upper&&z>=432&&x>=1078&&x<=1164?hillY:surfaceY(x,z);
     g.p.push(x,y+walk.height,z);
     g.rgb.push(tone.r,tone.g,tone.b);g.uv.push(s,v,half,edge);g.style.push(style)
    }
    for(let i=2;i<poly.length;i++)g.idx.push(start,start+i,start+i-1)
   }
   // Flat sections need just two triangles. Else clip to the exact terrain.
   const poly=[a,b,c,d],[l,t,r,f]=bounds(poly);
   let flat=!(upper&&f>=432);
   const {x:X,z:Z,w:cols,step}=terrainGrid;
   const level=gridHeights[(floor(t/step)-Z/step)*cols+floor(l/step)-X/step]||0;
   for(let z=floor(t/step)*step;flat&&z<=f+step;z+=step)
    for(let x=floor(l/step)*step;x<=r+step;x+=step){
     if((gridHeights[((z-Z)*cols+x-X)/step]||0)!==level){flat=false;break}
    }
   if(flat||walk.deck)fan(poly);
   else clipToGround(poly,fan)
  }
 }
 for(const g of bins.values()){
  const geo=new T.BufferGeometry();
  for(const [name,data,n] of [['position',g.p,3],['pathUV',g.uv,4],['color',g.rgb,3],['pathStyle',g.style,1]])
   geo.setAttribute(name,new T.Float32BufferAttribute(data,n));
  geo.setIndex(g.idx);geo.computeVertexNormals();
  mesh(geo,0xffffff,pathStone,false).material.vertexColors=true
 }
 pathCells.clear();
 // The map is already drawn. Keep only the meshes from this point on.
 promenades.length=0
}

// A solid fascia beneath the boardwalk follows both edges of the same
// centre line used for plank spacing and for pedestrian contact.
function boardwalk(points,w,y,col){
 const rows=promenade(points,w,col,y-ground,false,true);
 for(let i=1;i<rows.length;i++){
  const start=rows[i-1],end=rows[i],a=[start.x,start.z],b=[end.x,end.z];
  registerBridge(a,b,w,y);
  for(const side of [-1,1]){
   const edge=q=>{
    const k=side*w/2;
    const r=q.radius*k>0&&abs(q.radius)<abs(k)?q.radius:k;
    return [q.x-q.dz*r,y-.24,q.z+q.dx*r]
   };
   bar(edge(start),edge(end),.123,.48,0x73533b,planks,false)
  }
 }
}
