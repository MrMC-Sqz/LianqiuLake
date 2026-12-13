'use strict';
// Chainage is local to a stop. All markings follow the curve with the rails.
function crossingsOnFoot(){
 for(const [i,offset,len,right] of [
  [0,-45,4.8,5.5],[0,62,6.3,2.5],[1,23,6.5,2.47],[2,41,11,5.6],
  [2,147,8.6,2.54],[3,-47,4.8,2.5],[3,49,6,2.7],[4,-46,5.73,2.6],
  [4,54,5.45,2.6],[5,-79,4.5,2.5],[5,54,5.4,2.5],[5,198,5,2.5],
  [6,-91,5,2.5],[6,101,7.27,2.6],[7,-86,5.7,2.5],[7,24,5,2.5]
 ]){
  const d=stops[i].centre+offset,pt=(u,v,h=2.612)=>railEdge(d+u,v,h);
  const a=-len/2,b=len/2,l=-2.6,r=right;
  const n=Math.ceil(len);
  ribbon(Array.from({length:n+1},(_,k)=>[pt(mix(a,b,k/n),l),pt(mix(a,b,k/n),r)]),0xe3d9c8,paving,false);
  for(const u of [a,b])bar(pt(u,l,2.62),pt(u,r,2.62),.13,.012,0xe3ac45,solid,false);
  if(len>5)for(const s of [-1,1]){
   for(let q=l-len;q<=r;q+=1.34){
    const A=max(0,l-q),B=min(len,r-q);
    if(B-A<.02)continue;
    const line=t=>pt(s*(a+t),q+t,2.626);
    bar(line(A),line(B),.079,.014,0xd99826,solid,false)
   }
  }
  const base=b+1.35;
  cyl(...pt(base,l-.29,3.15),.061,1.52,iron);
  const angle=trainPose(d+base).angle;
  box(...pt(base,l-.29,4.01),.32,.67,.28,0x253633,metal,angle);
  for(const k of [-1,1])ball(...pt(base-.149,l-.29,4.01+k*.137),.097,.092,.098,k===1?0x74e5a4:0x344144,k===1?lightMat:solid)
 }
}
crossingsOnFoot();

// A low, pale hall with a raised central pavilion. Its long elevation faces
// the bend between D and E and the spire is set back on the opposite side.
function islandHall(){
 const x=396,z=563.1,a=.74;
 const pt=(u,y,v)=>[x+cos(a)*u+sin(a)*v,y,z-sin(a)*u+cos(a)*v];
 const slab=(u,y,v,w,h,d,c,m=solid)=>box(...pt(u,y,v),w,h,d,c,m,a);
 const pale=0xefe0c1,wall=0xefe3cc,tile=0x983f30;
 const p=rectPoly(x,z,45.4,10.5,a);
 footprints.push({poly:p,col:'#d7bf99'});polyBlock(p,0,12.4);
 slab(0,6.15,0,45.4,7.55,10.5,pale);
 slab(0,11.9,0,12.45,4.77,11.76,wall);
 hip(x,z,46.11,10.94,9.84,2.95,tile,a);hip(x,z,12.96,12.12,14.37,2.98,tile,a);
 for(const side of [-1,1]){
  for(let j=-7;j<=7;j++){
   const u=3*j,v=side*(abs(j)<3?5.52:5.38);
   const window=(y,h,w,r)=>{
    slab(u,y,v,w,h,.24,0x304151,glass);
    for(const s of [-1,1]){
     slab(u+s*(w/2+.13),y,v+side*.09,.21,h+.49,.41,ivory);
     slab(u+s*w*.17,y,v+.18*side,.052,h,.066,pale)
    }
    for(let k=-2;k<=2;k++)slab(u,y+k*h*.201,v+.18*side,w,.069,.06,pale);
    if(r)for(let i=0;i<14;i++){
     const point=t=>pt(u+(w*.5+.11)*cos(PI*t/14),y+h/2+(w*.5+.11)*sin(PI*t/14),v+.08*side);
     bar(point(i),point(i+1),.36,.21,ivory)
    }
   };
   window(5.74,j===0?5.94:4.02,j===0?1.94:1.32,j===0);
   if(abs(j)<=1){
    slab(u,11.85,5.88*side,1.49,2.38,.23,0x344445,glass);
    for(let k=0;k<12;k++){
     const arch=t=>pt(u+.82*cos(PI*t/12),13+.83*sin(PI*t/12),6.04*side);
     bar(arch(k),arch(k+1),.32,.19,ivory)
    }
   }
   if(abs(j)>2&&j%2===0){
    slab(u,10.62,4.66*side,1.38,1.53,1.5,ivory);
    slab(u,10.69,5.43*side,.74,1.14,.15,0x40515d,glass)
   }
  }
  for(let j=-7;j<=8;j++){
   const u=j*3-1.5;
   cyl(...pt(u,6.13,side*5.55),.216,7.46,ivory);
   for(const y of [2.79,9.3])slab(u,y,5.52*side,.68,.42,.65,ivory)
  }
  for(const y of [2.71,8.99,9.81])slab(0,y,5.4*side,46.33,.31,.84,ivory);
  for(let k=-2;k<=2;k++){
   cyl(...pt(k*2.81,14.75,side*5.71),.17,.89,ivory);
   ball(...pt(k*2.81,15.27,side*5.71),.29,.41,.29,ivory)
  }
  slab(0,14.25,5.8*side,12.91,.49,.79,ivory)
 }
 for(let j=0;j<4;j++)slab(0,ground+.117*j,7.3-.38*j,10-j*.4,.32,2.4,limestone,paving);
 gradePatch([[-23,6],[23,6],[14,14],[-14,14]].map(([u,v])=>{const [X,,Z]=pt(u,0,v);return [X,Z]}),0x8ba04c,grass,.037)
}
islandHall();

// Glass circulation gallery across the last S bend before Kongqiao.
// Both ends sit on the upper court; the lower route stays open.
function hillGallery(){
 const A=[1038,424.3],B=[1083,442.1],y=10.49;
 const dx=B[0]-A[0],dz=B[1]-A[1],len=hypot(dx,dz),n=Math.ceil(len/1.48);
 const pt=(k,h,v)=>[mix(A[0],B[0],k/n)-v*dz/len,y+h,mix(A[1],B[1],k/n)+v*dx/len];
 const b=(v,h,w,H,c,m)=>bar(pt(0,h,v),pt(n,h,v),w,H,c,m);
 b(0,-.33,4.76,.68,ivory);b(0,3.96,4.92,.31,0xd3c8b2,metal);
 for(const s of [-1,1]){
  b(2.08*s,1.87,.1,3.76,0x73919d,lakeGlass);
  b(2.32*s,.12,.16,.24,bronze);b(2.42*s,3.9,.087,.099,cream,trimLight);
  for(let k=0;k<=n;k++)rod(pt(k,.12,s*2.18),pt(k,3.86,s*2.18),.086,.114,0x687478,metal)
 }
 for(let k=4;k<n;k+=5)bar(pt(k,-.68,-1.9),pt(k,-.68,1.9),.163,.092,cream,lightMat);
 // Return wall and the reveal of the stone portal under the walkway.
 for(const end of [1078.4,1162.55]){
  const x=end,z=440.06;
  for(const s of [-1,1]){
   const Z=z+s*5.26;
   box(x,5.55,Z,1.14,6.27,.74,ivory);
   box(x,6.56,Z,1.46,.24,.97,limestone)
  }
  const path=[];
  for(let j=0;j<=28;j++){
   const a=j*PI/28,p=[x,6.54+3.07*sin(a),z-4.97*cos(a)];
   path.push([p,[x,10,p[2]]]);
   if(j)bar(path[j-1][0],p,.76,.37,ivory)
  }
  ribbon(path,0xe9ddc4,solid);
  for(let k=-4;k<=4;k++)box(x,9.96,z+k*1.19,1.24,.42,1.2,ivory)
 }
}
hillGallery();

// Retaining walls with glazed parapets linking the lower rail cut to the
// higher lane. The low end fades into planted verges, clear of the entrances.
function cutWall(index,start,finish,side,offset,glazed){
 const d=stops[index].centre;
 const h=u=>ground+.26+(glazed?2.47:1.03)*fade(u,start,start+7,finish-7,finish);
 const pt=(u,dh,v=0)=>railEdge(d+u,side*(offset+v),h(u)+dh);
 for(let u=start;u<finish;u++){
  const a=railEdge(d+u,offset*side,ground),b=railEdge(d+u+1,offset*side,ground);
  ribbon([[a,pt(u,0)],[b,pt(u+1,0)]],0xcdbc9e,paving);
  const inside=t=>{
   const p=pt(t,0,glazed?6:1.35);
   p[1]=surfaceY(p[0],p[2])+.025;
   return p
  };
  ribbon([[pt(u,0),inside(u)],[pt(u+1,0),inside(u+1)]],0x779442,grass);
  bar(pt(u,0),pt(u+1,0),.53,.19,ivory);
  if(glazed&&u>=start+5&&u<finish-5){
   ribbon([[pt(u,.09),pt(u,1.19)],[pt(u+1,.09),pt(u+1,1.19)]],0xb2d5d9,safetyGlass);
   bar(pt(u,1.21),pt(u+1,1.21),.07,.077,iron);
   if(u%2===0)rod(pt(u,.02),pt(u,1.21),.054,.054,bronze)
  }
  if(u%4===0)rod(a,pt(u,.07),.21,.23,limestone);
  if(!glazed)ball(...pt(u,.32,.33),.78,.53,.72,0x577032,grass);
  const [x,,z]=pt(u+.5,0);
  block(x,z,.78,.78,ground,h(u)+.51)
 }
}
cutWall(7,-68,-22,1,7.92,true);
cutWall(7,17,33,1,7.18,true);
cutWall(5,219,264,1,4.41,false);
cutWall(6,89,129,-1,6.34,true);

// White arch arcade following the water-town curve, close to the train.
function canalArcade(){
 const d=stops[1].centre;
 const pt=(u,y,v)=>railEdge(d+u,-v,y);
 for(let j=0;j<9;j++){
  const u=91+5*j;
  const a=pt(u,2.4,5.46),b=pt(u,6.6,5.46);
  rod(a,b,.72,.81,ivory);rod(pt(u,2.4,5.46),pt(u,2.93,5.46),1.16,1.14,limestone);
  block(a[0],a[2],.76,.75,0,7.14);
  if(j===8)break;
  const line=[];
  for(let k=0;k<=12;k++){
   const t=k*PI/12,v=u+2.5-2.19*cos(t);
   const p=pt(v,5.27+2.11*sin(t),5.46);
   line.push([p,pt(v,8.03,5.46)]);
   if(k>0)bar(line[k-1][0],p,.72,.33,ivory)
  }
  ribbon(line,0xe7d8c1);
  for(let v of [5.46,8.54])bar(pt(u,7.93,v),pt(u+5,7.93,v),3.36,.53,ivory);
  bar(pt(u,8.39,5.29),pt(u+5,8.39,5.29),.35,.48,0x99543d,masonry);
  bar(pt(u,8.21,3.94),pt(u+5,8.21,3.94),.15,.108,cream,trimLight)
 }
}
canalArcade();

// Gold and dark glass at G22 facing the station, and a colonnade above the
// lakeside walk along G1 and G2. The view through the undercroft stays open.
function cityPromenade(){
 const upper=siteLevel.G22;
 box(657.56,(upper+ground)/2,398.35,30.81,upper-ground,1.21,0x29404d,lakeGlass);
 for(let j=0;j<=20;j++)box(642.47+j*1.51,(upper+ground)/2,397.68,.11,upper-ground,.23,0x313737,metal);
 for(let h of [ground+.26,ground+3.7,upper]){
  box(657.56,h,397.52,31.3,.44,1.46,0xd8ab59,metal);
  box(657.56,h+.27,397.03,31.3,.07,.76,cream,trimLight)
 }
 gradePath([637,394],[687,394],4.9,0xe2d0ae,paving,.057);
 for(const x of [643,655,666])for(let k=-3;k<=3;k++)ball(x+k,2.96,396.61,.72,.66,.59,0x66813e,grass);
 for(const [a,b] of [[640,678],[690,736],[750,779]]){
  const x=(a+b)/2,w=b-a;
  box(x,8.6,473.26,w,.56,9.68,ivory,paving);
  box(x,8.96,473.2,w,.23,9.52,0xc8bba6,paving);
  box(x,8.39,477.97,w,.119,.41,cream,trimLight);
  edgeRail([a,477.66],[b,477.66],9.08,1.02,bronze,1.71);
  for(let i=0,n=Math.round(w/5.13);i<=n;i++){
   const X=mix(a+.41,b-.41,i/n);
   cyl(X,5.37,476.7,.354,5.92,ivory);
   cyl(X,8.12,476.7,.59,.48,limestone);
   block(X,476.7,.78,.78,ground,8.4)
  }
 }
}
cityPromenade();
