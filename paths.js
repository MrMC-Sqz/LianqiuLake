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
  const k=Math.tan(angle*.5),cut=min(.49*l,.49*r,(width*1.32+3)*abs(k),8.4);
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
 float edgeDist=run.z-abs(st.y);
 float grain=texture2D(uNoise,posW.xz*.31).a;
 vec4 veins=texture2D(uNoise,posW.xz*.075);
 float warm=1.-step(.5,abs(districtStyle-1.));
 float cool=1.-step(.5,abs(districtStyle-2.));
 float town=step(2.5,districtStyle);
 float border=.235+warm*.17+town*.09;
 float blur=max(fwidth(edgeDist)*.65,.003);
 float band=(1.-smoothstep(border-blur,border+blur,edgeDist))*run.w;
 vec2 size=vec2(1.06-.28*warm-.17*cool-.22*town,.54-.14*warm-.09*cool-.12*town);
 // Stretcher bond on the path, short transverse stones along the water's edge.
 vec2 stones=st/size;
 vec2 aa=max(fwidth(st)/size,vec2(.002));
 stones.x+=.5*mod(floor(stones.y),2.);
 float key=texture2D(uNoise,(floor(stones)+.5)/256.).a;
 vec2 f=.5-abs(fract(stones)-.5);
 vec2 joint=(1.-smoothstep(vec2(.0),vec2(.006,.010)+aa*.55,f))*min(vec2(1.),vec2(.023,.04)/aa);
 float gap=max(joint.x,joint.y);
 float curb=st.x/(.72-.36*warm);
 float footprint=max(fwidth(curb),.003);
 float seam=(1.-smoothstep(0.,.012+.5*footprint,.5-abs(fract(curb)-.5)))*min(1.,.038/footprint);
 float detail=1.-smoothstep(18.,62.,distanceW);
 float slateTile=smoothstep(.93-.07*cool,.99,key)*(1.-warm*.83)*(1.-town*.72);
 vec3 stone=mix(vec3(1.),vec3(.47,.55,.64),slateTile)*(.86+.24*key+.09*veins.r);
 vec3 rim=mix(vec3(.73,.75,.78),vec3(.76,.49,.38),warm)*(.93+.15*texture2D(uNoise,vec2(floor(curb)+.5,37.5)/256.).a);
 vec3 albedo=mix(stone,rim,band);
 float strip=1.-smoothstep(.007,.014+blur,abs(edgeDist-border));
 float lip=1.-smoothstep(.025,.065+blur,edgeDist);
 float trim=max(lip*.42,strip*.56)*run.w*min(1.,.045/blur);
 albedo*=1.-trim-.43*mix(gap,seam,band)*detail;
 albedo*=.77+.14*veins.g+.09*veins.a+.24*grain;
 diffuseColor.rgb*=albedo;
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

function paveWalks(){
 const bins=new Map();
 for(const walk of promenades){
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
