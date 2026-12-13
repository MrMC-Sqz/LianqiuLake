'use strict';
// Jiangnan waterfront: curved tiled eaves, gables, lanterns and timber verandas.
const tiles=0x303a49,wood=0x673522;
function lantern(x,y,z){
 cyl(x,y+.53,z,.024,.5,wood);
 ball(x,y,z,.296,.404,.296,0xe33c18,trimLight);
 for(let s of [-1,1])cyl(x,y+s*.368,z,.138,.082,gilt);
 cyl(x,y-.565,z,.04,.36,0xdc3724)
}
function house(x,z,w,d,f){
 const y=2.53,h=f*3.46,roof=y+h;

 box(x,y+h*.5,z,w,h,d,0xfaf4df);
 for(let s of [-1,1]){
  let X=x+s*(w/2+.06);
  for(let j=0;j<f;j++){
   const b=y+j*3.46;
   box(X,b+1.68,z,.14,2.55,d-1,0x3e4e53,glass);
   for(let k=0;k<=20;k++){
    const r=(k/20-.5)*(d-.58),size=k%4===0?.171:.055;
    box(X+s*.087,b+1.69,z+r,.115,2.96,size,wood)
   }
   for(let k of [.38,1.12,2.42,2.98])box(X+s*.126,b+k,z,.115,.113,d-.22,wood);
   box(X,b+3.14,z,.41,.24,d+1,wood);
   if(j===0&&f===2){
    // The secondary roof shelters a narrow timber gallery on the canal.
    for(let k=0;k<4;k++){
     const pt=(t,Z)=>[X+s*(2.13*t-.14),b+4.22-.93*t+.19*t*t,Z];
     const a=k/4,q=a+.25;
     ribbon([z-d/2-1.12,z+d/2+1.12].map(Z=>[pt(a,Z),pt(q,Z)]),tiles);
     for(let v=-d/2-1.08;v<d/2+1.12;v+=.29)bar(pt(a,z+v),pt(q,z+v),.069,.081,0x495361,solid,false)
    }
    box(X+s*1.87,b+3.44,z,.167,.22,d+2.24,wood);
    edgeRail([X+s*1.24,z-d/2],[X+s*1.24,z+d/2],b+3.58,.93,wood,1.45)
   }
  }
  for(let q of [-1,1]){
   box(X+s*1.05,y+1.66,z+q*(d/2-.13),.21,3.37,.21,wood);
   lantern(X+s*1.29,y+2.42,z+q*(d/2-1.32))
  }
  const Z=z+s*(d*.5+.018);
  surface([x-w/2,roof,Z,x,roof+2.25,Z,x+w/2,roof,Z],[0,1,2],0xf9f5e7);
  box(x,y+.33,Z,w,.62,.08,0x69645b,paving);
  box(x,y+1.74,Z,2.42,1.85,.11,wood);
  for(let k=-4;k<=4;k++)box(x+.225*k,y+1.74,Z+s*.061,.143,1.62,.027,0xb49a7c);
  const point=(t,q)=>[x+s*t*(w/2+1.71),roof+2.4-3.39*t+1.27*t*t+Math.pow(abs(q),5)*(.18+t*.58),z+q*(d/2+1.41)];
  for(let k=0;k<6;k++){
   const strips=[];
   for(let n=-24;n<=24;n++){
    let p=point(k/6,n/24),q=point((k+1)/6,n/24);
    strips.push([p,q]);
    bar(p,q,.052,.067,0x556070,solid,false);
    if(n<24&&k===5)bar(q,point(1,(n+1)/24),.17,.2,tiles)
   }
   ribbon(strips,tiles,solid)
  }
  for(let k=0;k<8;k++)bar(point(0,s*k/8),point(0,s*(k+1)/8),.276,.28,tiles);
  for(let i of [-1,1])ball(x,roof+2.72,z+i*(d/2+1.39),.125,.32,.14,tiles);
 }
}
// Same longitudinal section for the deck, the parapets and the player.
// The north span has a short level crown and brick spandrels. The south
// bridge is white stone. Two much lower timber spans carry the inner lane.
function laneSpan(a,b,w,rise,style){
 const dx=b[0]-a[0],dz=b[1]-a[1],L=hypot(dx,dz),nx=dz/L,nz=-dx/L;
 const brick=style==='brick',stone=style==='stone',small=style==='timber';
 const level=t=>2.554+rise*(brick?min(1,t*2.56,(1-t)*2.56):4*t*(1-t));
 const pt=(t,s,h=0)=>[a[0]+dx*t+nx*s,level(t)+h,a[1]+dz*t+nz*s];
 const color=brick?0x934737:stone?0xe1ded5:0x744328,cap=brick?iron:stone?0xefede2:wood;
 const arch=t=>small?-.32:-.48-1.85*(2*t-1)**4,n=small?12:32;
 skinGrid(n,2,(t,q)=>pt(t,w*(q-.5)),small?0x996b49:0xd3cbbf,small?planks:paving);
 skinGrid(n,1,(t,q)=>pt(t,w*(q-.5),arch(t)),color,solid);
 for(const s of [-1,1]){
  const edge=s*w/2,r=edge-s*.15;
  skinGrid(n,1,(t,q)=>pt(t,edge,arch(t)*q),color,brick?masonry:solid);
  for(let j=0;j<n;j++){
   const u=j/n,v=(j+1)/n;
   if(!small){
    bar(pt(u,edge,arch(u)+.09),pt(v,edge,arch(v)+.09),.17,.19,ivory);
    bar(pt(u,edge,-.032),pt(v,edge,-.032),.25,.18,ivory)
   }
   for(const y of (stone?[.125,.54,.93]:[.19,.52,.96]))
    bar(pt(u,r,y),pt(v,r,y),stone?.24:.084,stone?.165:.09,cap)
  }
  const count=brick?32:small?6:10;
  for(let j=0;j<=count;j++){
   const t=j/count,pier=!small&&(j===0||j===count);
   const size=brick&&!pier?(j%4?.024:.053):stone||pier?.135:.074;
   rod(pt(t,r,-.04),pt(t,r,1.045),size,size,pier?ivory:cap);
   if(stone||pier)box(...pt(t,r,1.04),.34,.125,.34,cap)
  }
  polyBlock([pt(0,r-.09),pt(1,r-.09),pt(1,r+.09),pt(0,r+.09)].map(([x,,z])=>[x,z]),2,4+rise)
 }
 registerBridge(a,b,w,level(0));
 gardenDeck((a[0]+b[0])/2,(a[1]+b[1])/2,abs(dx)+w,abs(dz)+w,(x,z)=>{
  const t=((x-a[0])*dx+(z-a[1])*dz)/(L*L);
  if(t>=0&&t<=1&&abs((x-a[0])*nx+(z-a[1])*nz)<w/2)return level(t)
 })
}
function town(){
 // The lane is tangent to the canal. Leave transverse openings both for
 // the shore bridges and for the water between the three building groups.
 const row=[
  [1213.3,510.3,10.4,10.1,1,-.29],[1216,522.7,9.8,8.7,1,-.09],
  [1197.4,528.2,10.7,14,2,-.09],[1196,547,10,9.6,1,.11],
  [1215.7,543.5,11,13,1,.12],[1201,515.2,7.6,6.1,1,.54],
  [1189.2,568.4,8.8,9.7,1,.28],[1180,578.7,8.9,10.6,2,.59],
  [1171.3,583.8,8.2,6.7,1,.74],[1206,580.2,10.5,14.8,2,.5],
  [1192,596.6,11.2,14.5,1,.78],[1182.8,601.4,6.3,7.2,1,.84],
  [1136.4,612.1,10.2,14.7,1,1.39],[1152.8,605,10.8,11,2,.97],
  [1164.4,621.4,9,12.8,2,-1.01],[1134.6,631.8,9.1,13.2,1,1.45],
  [1154.4,629.8,7,7.5,1,-1.26]
 ];
 for(let [x,z,w,d,f,angle] of row){
  const p=rectPoly(x,z,w+.2,d+.2,angle);
  polyBlock(p,0,2.55+f*3.46+2.4);footprints.push({poly:p,col:'#637478'});
  // Transform the repeating parts once so neighbouring houses can share a draw.
  localFrame=new T.Matrix4().makeRotationY(angle).setPosition(x,0,z);
  box(0,1.2,0,w+4.4,2.67,d+3.6,0x93765d,planks);
  house(0,0,w,d,f);localFrame=null
 }
 const walk=(p,w=4.25)=>boardwalk(p,w,2.55,0x9c7655);
 walk([[1244.5,532],[1241,532]]);
 laneSpan([1241,532],[1224.6,532],4.02,1.23,'brick');
 walk([[1224.6,532],[1207,532],[1206.5,542],[1204.5,553.5]]);
 laneSpan([1204.5,553.5],[1202.2,563.5],3.35,.24,'timber');
 walk([[1202.2,563.5],[1196.8,573],[1190.1,584.5],[1175.8,599.2]]);
 walk([[1200,567.3],[1205,565.6],[1214,565.5]],3.88);
 walk([[1173,591.45],[1175.6,592.5],[1179.6,595.3]],2.83);
 laneSpan([1175.8,599.2],[1165.3,610],3.45,.3,'timber');
 walk([[1165.3,610],[1159.8,614.1],[1148.1,620.5],[1131,622],[1124,622.4]]);
 walk([[1147.1,620.4],[1146,637.3]],4.1);
 laneSpan([1146,637.3],[1146,651.6],4.07,1.27,'stone');
 avenue([[1146,651.3],[1146,656.8]],4.02);
 walk([[1197,538.5],[1206.6,538.7]],2.61);
 // Short, roofed sections along the lanes and the veranda on the lake.
 for(const [a,b,landing] of [[[1206.7,521],[1206.9,532],true],[[1187.9,541],[1187.2,552],true],[[1196.7,573.1],[1190.2,584.3]],[[1130,622.1],[1143,620.9]]]){
  const L=hypot(a[0]-b[0],a[1]-b[1]),nx=(b[1]-a[1])/L,nz=(a[0]-b[0])/L;
  const at=(t,y,d=0)=>[mix(a[0],b[0],t)+nx*d,y,mix(a[1],b[1],t)+nz*d];
  if(landing)link(a,b,2.92,2.53,0x987156,planks);
  bar(at(0,5.94),at(1,5.94),.19,.23,tiles);
  for(let s of [-1,1]){
   const e=t=>[at(t,5.13+.22*(2*t-1)**6,1.76*s),at(t,5.95+.22*(2*t-1)**6)];
   ribbon(Array.from({length:15},(_,i)=>e(i/14)),tiles,solid);
   bar(at(0,5.03,s*1.3),at(1,5.03,s*1.3),.17,.27,wood);
   for(let i=0;i<=4;i++){
    const p=at(i/4,2.42,1.28*s);
    rod(p,at(i/4,5.11,1.28*s),.125,.125,wood);
    if(i%2)lantern(...at(i/4,4.46,1.26*s))
   }
  }
 }
 // Lake-side landings terminate at the quays, clear of the two cuts.
 for(const [a,b] of [[[1196,519],[1190,512.9]],[[1187.5,548],[1182,548]],[[1186,563],[1184,555.8]],[[1131.3,605.5],[1128.3,597.3]]]){
  link(a,b,3.42,2.51,0x957455,planks);
  const L=pathDistance(a,b);
  for(const u of [-1,1])cyl(b[0]+(a[1]-b[1])*u*1.62/L,1.7,b[1]+(b[0]-a[0])*u*1.62/L,.165,3.45,wood)
 }
}
town();
