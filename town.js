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
function town(){
 // Houses frame the bending lane on the island, with short landing stages on the lake.
 const row=[
  [1214,514,11,12,1,-.15],[1196,530,11,14,2,-.17],[1216,539,10,12,1,.03],
  [1196,548,10,10,1,.15],[1204,573,10,14,2,.44],[1182,578,11,12,1,.48],
  [1190,595,10,13,2,.77],[1161,610,10,13,2,1.18],[1141,611,10,14,1,1.36],
  [1162,630,9,14,2,1.12],[1137,632,9,12,1,1.43],
  [1216,526,9,7,1,-.13],[1211.5,551,9,9,1,.23],
  [1182,565.7,8.6,8,1,.61],[1170,583,7.7,10,1,.68],
  [1167,595,8,9,1,.8],[1179.5,607.7,8.7,12.6,1,.84],
  [1150,603.1,6.75,9.5,1,1.56]
 ];
 for(let [x,z,w,d,f,angle] of row){
  const p=rectPoly(x,z,w+.2,d+.2,angle);
  polyBlock(p,0,2.55+f*3.46+2.4);footprints.push({poly:p,col:'#637478'});
  // Transform the repeating parts once so neighbouring houses can share a draw.
  localFrame=new T.Matrix4().makeRotationY(angle).setPosition(x,0,z);
  box(0,1.16,0,w+4.4,2.61,d+3.6,0x93765d,planks);
  house(0,0,w,d,f);localFrame=null
 }
 const lane=[[1249,531],[1229,532],[1206,535],[1206,550],[1192,565],[1192,580],[1174,599],[1151,619],[1129,623],[1115,641],[1093,636]];
 boardwalk(lane,5,2.55,0x9c7655);
 // Low galleries edging the island and the footbridges to the shore.
 for(const [a,b] of [[[1195,515],[1208,517]],[[1186,537],[1186,550]],[[1160,616],[1171,611]],[[1194,563],[1203,555]],[[1129,620],[1148,616]]]){
  const L=hypot(a[0]-b[0],a[1]-b[1]),nx=(b[1]-a[1])/L,nz=(a[0]-b[0])/L;
  const at=(t,y,d=0)=>[mix(a[0],b[0],t)+nx*d,y,mix(a[1],b[1],t)+nz*d];
  link(a,b,2.92,2.49,0x987156,planks);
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
 for(const [x,z] of [[1194,513],[1185,544],[1161,587],[1131,605]]){
  link([x+5,z+6],[x-4,z-9],3.42,2.5,0x957455,planks);
  for(let u of [-1,1])cyl(x-4+u*1.7,1.7,z-9-u, .165,3.45,wood)
 }
}
town();
