'use strict';
// The F1 footprint belongs to the station, modelled with its platform in
// stations.js. The pedestrian axis between F3 and F12 is kept open to water.
function westPromenade(x,z,r=0){
 return x>143-r&&x<312+r&&z>385-r-(x<190?9:0)&&z<400+r+(x>221?6:0)
}
function westBlocks(){
 const tops={};
 for(let i=2;i<=14;i++){
  if(i===8)continue;
  const id='F'+i,base=siteLevel[id];
  tops[i]=facade(id,plots[id],base,levels.F[i],skin.F[i])
 }
 // The taller, pale end of the brick courtyard looks along the square.
 const tower=rectPoly(198.8,411.9,22.8,18.7,-.182);
 const high=facade('F13',tower,tops[3]+.08,3,'p',true);
 outline(tower,high+.32,.66,.39,ivory);
 const stack=(x,z,w,d,y,a,c,n=0)=>{
  const p=rectPoly(x,z,w,d,a);
  bulk(p,y+.09,.52,0xe1d9ca);
  box(x,y+.67,z,w-.48,.13,d-.48,c,n?metal:grass,a);
  if(n)for(let j=0;j<=n;j++){
   const v=(d-.48)*(j/n-.5);
   box(x+v*sin(a),y+.766,z+v*cos(a),w-.47,.064,.098,0xabb6b6,solid,a,false)
  }
 };
 stack(198.8,412,14,10,high,-.18,0x97a776);
 // Northern row: recessed glazed slot, two flat roof wells, L-shaped solar roof.
 for(const [i,x,z,w,d,a,n] of [
  [13,231.7,312,26,8,-.038,5],[10,278,316,12,29,0,10],[10,311,316,12,29,0,10],
  [9,342,317,12,28,0,12],[9,366.5,308,28,9,-.035,4],
  [12,239,353,19,22,-.17,0],[11,289,366.6,35.6,24,-.146,12],
  [14,177.5,364,23,6,-.14,0],[14,190.8,343,29,6,-.14,6],
  [4,266,421,30,8,-.427,0],[7,310,461,26,9,-.49,0],[3,195,425,23,6,-.19,0]
 ])stack(x,z,w,d,tops[i],a,n?0x526578:0x839957,n);
 for(const [i,x,z,w,d,a] of [[11,289,366,15,11,-.146],[13,232,312,18,6,-.03]]){
  const y=tops[i];
  bulk(rectPoly(x,z,w,d,a),y+.84,1.1,0x8e9eaa,lakeGlass);
  outline(rectPoly(x,z,w,d,a),y+2,.31,.15,ivory);
  for(let j=-3;j<=3;j++)box(x+j*2*cos(a),y+2,z-j*2*sin(a),.11,.14,d,ivory,metal,a)
 }
 // Stepped stone end, beyond the small lane north of the station.
 const cap=rectPoly(239.8,351.8,23.4,20.5,-.171);
 facade('F10',cap,tops[12]+.06,1,'p',true);
 // The roof lines around the southern green break into separate ridges.
 for(const [i,x,z,w,d,a] of [
  [2,155.7,429,25,12,1.66],[2,174,438,25,12,-.32],[2,178.7,453,29,13,.91],
  [5,217,453,26,12,1.19],[5,231,450,29,13,-.43],[5,235,473,26,12,-.36],
  [5,246,485,31,13,1.52],[6,271,495,32,14,1.53],[6,286,512,39,14,.14]
 ]){
  hip(x,z,w,d,tops[i]+.41,3.48,0x4d5561,a);
  for(let j=-1;j<=1;j++){
   const u=j*w*.21,v=d*.29;
   const X=x+u*cos(a)+v*sin(a),Z=z-u*sin(a)+v*cos(a);
   box(X,tops[i]+1.61,Z,2.14,2.58,3.04,0xe0ceac,solid,a);
   box(X+1.55*sin(a),tops[i]+1.99,Z+1.55*cos(a),1.31,1.36,.11,0x37495a,glass,a);
   hip(X,Z,3.1,2.61,tops[i]+2.94,.82,slate,a+PI/2)
  }
 }
 // A colonnade wraps the library facing the inlet. Long brick piers
 // on the opposite facade bring the double-height bays down to the path.
 for(const [i,j,span] of [[4,1,4.25],[7,0,3.52],[7,2,3.52],[11,2,4.25],[3,0,4.3],[13,0,3.65]]){
  const p=plots['F'+i],[x,z]=p[j],[X,Z]=p[(j+1)%p.length],angle=-Math.atan2(Z-z,X-x);
  const w=hypot(X-x,Z-z),n=Math.round(w/span),top=tops[i],base=siteLevel['F'+i];
  const pt=(u,y,v)=>[x+u*cos(angle)-v*sin(angle),y,z-u*sin(angle)-v*cos(angle)];
  const tint=i===4||i===3?0x94452f:ivory;
  for(let k=0;k<=n;k++){
   const u=w*k/n;
   box(...pt(u,(top+base)/2,.89),.76,top-base,1.52,tint,i===4?masonry:solid,angle);
   box(...pt(u,base+.27,.9),1.14,.54,1.82,limestone,solid,angle)
  }
  for(let y of [base+4.08,top-.3])box(...pt(w/2,y,.95),w+1.45,.48,2,tint,solid,angle)
 }
}
westBlocks();

// Eight perimeter facets meet an offset folded spine. Triangular eaves
// project past the sloping glass and cast an irregular shadow on the quay.
function foldedHall(){
 const p=plots.F8,n=p.length;
 footprints.push({poly:p,col:'#f8f4e9'});polyBlock(p,0,17.5);
 const eaves=[12.3,14.1,12.7,15.2,12.8,14.5,12,13.5];
 const outer=p.map(([x,z],i)=>[358+(x-358)*1.047,eaves[i],366+(z-366)*1.111]);
 const ridge=[[332,15.4,368],[351,18.65,362],[372,16.45,367],[377,17.81,365]];
 const face=(a,b,c,k)=>{
  surface([...a,...b,...c],[0,1,2],[0xfaf9f3,0xe2e7e9,0xc7d0d8,0xffffff][k%4],solid);
  bar(a,b,.121,.14,ivory);bar(a,c,.113,.139,ivory)
 };
 const pickRidge=[0,1,3,3,2,2,1,0];
 for(let i=0;i<n;i++){
  const j=(i+1)%n,[x,z]=p[i],[X,Z]=p[j],a=outer[i],b=outer[j];
  const r=pickRidge[i],s=pickRidge[j];
  face(a,b,ridge[r],i);
  if(r!==s)face(b,ridge[r],ridge[s],i+2);
  bar(a,b,.46,.54,0xf3f6f8);
  bar([a[0],a[1]-.3,a[2]],[b[0],b[1]-.3,b[2]],.14,.09,cream,trimLight);
  const pane=(u,v)=>{
   const P=[mix(x,X,u),ground,mix(z,Z,u)];
   return P.map((q,k)=>mix(q,mix(a[k],b[k],u),v))
  };
  skinGrid(1,1,pane,0x375467,lakeGlass);
  const m=Math.ceil(hypot(x-X,z-Z)/1.48);
  for(let k=0;k<m;k++)rod(pane(k/m,0),pane(k/m,1),k%4?.087:.25,.185,k%4?0x86959c:ivory);
  for(const f of [.03,.36,.72])bar(pane(0,f),pane(1,f),.13,.14,bronze)
 }
 face(ridge[1],ridge[2],ridge[3],3);
 outline(p,ground+.26,.59,.56,limestone,paving)
}
foldedHall();

// The pale quay under the F8 windows ends in two short returns over water.
function foldedQuay(){
 const y=2.517;
 function slab(x,X,z,Z){
  const w=X-x,d=Z-z;
  box((x+X)/2,y-.27,(z+Z)/2,w,.54,d,0xe4d8bf,paving);
  gardenDeck((x+X)/2,(z+Z)/2,w,d,()=>y);
  registerBridge([x,(z+Z)/2],[X,(z+Z)/2],d,y);
  bar([x,y-.14,Z],[X,y-.14,Z],.089,.106,ivory,trimLight,false)
 }
 slab(312,371,400.1,403.4);
 for(const x of [314.4,368.6]){
  slab(x-2.4,x+2.4,403.4,408.6);
  for(const s of [-1,1]){
   cyl(x+s*1.73,1.04,407.76,.35,2.65,limestone);
   edgeRail([x+s*2.26,403.25],[x+s*2.26,408.45],y,1,bronze,1.81)
  }
  edgeRail([x-2.25,408.45],[x+2.25,408.45],y,1,bronze,1.6)
 }
 edgeRail([316.66,403.25],[366.34,403.25],y,1,bronze,2.1);
 for(let x=318;x<=364;x+=4)bar([x,y+.006,400.1],[x,y+.006,403.37],.018,.008,0xb1a594,solid,false)
}
foldedQuay();

// A paved walk, two rows of lawn panels and a cross axis through the square.
// The paving and planter edges use the same triangles as foot contact.
function squareWalk(){
 for(const [a,b,w] of squarePaths){
  path(a,b,w,0xddccb4,paving,2.469)
 }
 // Broad stairs at the high end, then a lawn landing and a shorter flight.
 // Treads are above the sloping pavement and share a profile with walking.
 for(const f of plazaFlights){
  const n=f.n,run=(f.end-f.x)/n;
  const y=j=>ground+.104+mix(f.high,f.low,j/n);
  gardenDeck((f.x+f.end)/2,f.z,f.end-f.x,f.width,
   x=>y(clamp(floor((x-f.x)/run),0,n-1)));
  for(let j=0;j<n;j++){
   const x=f.x+(j+.5)*run,Y=y(j);
   box(x,Y-.168,f.z,run+.006,.336,f.width,0xe9e0cc,paving);
   box(x+run*.5-.046,Y+.004,f.z,.078,.012,f.width,0xc1aa83,metal,0,false);
   if(j%3===0)for(const side of [-1,1]){
    const m=min(3,n-j),w=run*m,z=f.z+side*(f.width/2+.87),u=f.x+j*run+w*.5;
    box(u,Y-.226,z,w,.76,1.74,0xd8d1be,paving);
    box(u,Y+.168,z,w-.06,.085,1.74,ivory);
    if(j%6===0)hedge(u,Y+.61,z,w*.86,.47,1.37,0x679143)
   }
  }
 }
 for(let x=174;x<205;x+=5){
  const z=388+(x-174)*.15;
  gradePath([x,z-4],[x,z+4],.153,0xad967e,paving,.081)
 }
 for(let x of [235.2,247.99])for(const z of [389.8,398.6]){
  gradePatch(rectPoly(x,z,12.41,7.34),0xf6e8d3,paving,.092);
  gradePatch(rectPoly(x,z,11.89,6.85),0x769244,grass,.113)
 }
 // The dark shallow basin is set below the lawn, alongside the axial walk.
 const basin=rectPoly(275.5,394,19.8,12.8);
 shapeFloor(basin,ground+.127,0x1c3c44,lakeGlass);
 outline(basin,ground+.13,.39,.27,limestone,paving);
 polyBlock(basin,ground-.1,ground+2);
 for(let u of [269,275.5,282])for(let v of [387.47,400.53]){
  box(u,ground+.205,v,1.35,.078,.087,cream,trimLight,0,false)
 }
 for(const [x,z] of [[180,382],[184,397],[203,384],[216,401.45],[232,386],[238,400],[245,386],[280,408.5],[287.5,382.7],[303,398]]){
  lamp(x,z,3.9)
 }
 for(const z of [383.1,399.7])for(const x of [179.7,187.5,195.3,203.1]){
  if(obstructed(x,10,z,.91))continue;
  const y=hillAt(x,z)+.09;
  box(x,y+.24,z,4.26,.54,1.15,limestone,paving);
  box(x,y+.56,z,4.36,.13,1.22,ivory);
  for(let i=-2;i<=2;i++)hedge(x+.73*i,y+.84,z,.69,.49,.51,i%2?0x6d873e:0x5b7338);
  block(x,z,4.26,1.15,y,y+1.34)
 }
 // Brick wings cut by deep round arches, the north one with green fabric shades.
 const {part,at}=stops[5];
 for(const sign of [-1,1]){
  part(16.2*sign,8.03,6.96,9.56,10.82,7.37,0x994937,masonry,true);
  part(16.2*sign,13.51,6.96,9.94,.33,8.18,ivory);
  // End windows and cornices also read from the train as it approaches.
  for(let y of [7.93,12.94]){
   part(21.04*sign,y,6.96,.31,.27,7.86,ivory);
   part(16.2*sign,y,10.73,9.7,.28,.42,ivory)
  }
  for(let j=-1;j<=1;j++){
   const v=6.94+2.22*j,u=sign*(16.15+3.02*j);
   for(let y of [5.53,10.48]){
    part(21.03*sign,y,v,.13,3.36,1.47,0x3a4c52,glass);
    part(21.13*sign,y,v,.113,3.36,.069,bronze);
    part(21.13*sign,y+.67,v,.113,.09,1.47,bronze);
    part(21.18*sign,y-1.73,v,.46,.18,1.87,ivory)
   }
   part(u,10.34,10.74,1.68,3.62,.17,0x3a4c52,glass);
   part(u,10.34,10.88,.079,3.62,.071,bronze);
   part(u,8.53,10.86,2.04,.21,.35,ivory)
  }
  for(let k=0;k<3;k++){
   const u=(13.04+3.12*k)*sign;
   part(u,5.36,3.21,2.47,5.27,.12,0x3b4143,glass);
   part(u,10.45,3.24,2.11,3.62,.12,0x334254,glass);
   for(let s of [-1,1]){
    part(u+1.32*s,4.71,3.05,.42,4.08,.52,0xac5541,masonry);
    part(u+s*1.12,10.42,3.03,.21,3.94,.3,ivory)
   }
   for(let y of [8.37,12.53])part(u,y,3.06,3.17,.26,.52,ivory);
   for(let i=0;i<16;i++){
    const pt=j=>at(u+1.32*cos(PI*j/16),6.73+1.32*sin(PI*j/16),3.02);
    bar(pt(i),pt(i+1),.51,.42,0xb65640,masonry)
   }
   if(sign<0){
    const cloth=(f,g)=>at(u+1.32*cos(PI*f)*cos(PI*g/2),6.18+1.19*sin(PI*g/2),3.01-1.02*sin(PI*f)*cos(PI*g/2));
    skinGrid(16,6,cloth,0x176051);
    for(let j=0;j<=4;j++)for(let k=0;k<6;k++)bar(cloth(j/4,k/6),cloth(j/4,(k+1)/6),.026,.028,ivory)
   }
  }
 }
}
squareWalk();

// The shallow banks below the red brick houses are planted to water level.
// A piecewise linear profile is used both for the grass and for walking.
const westShores=[
 [[190,513.9,.6],[200,513.9,3.2],[215,513.9,5.2],[225,514,5.8],[232,515.8,6.7],[236,518,7.1],[249,531,6.4],[260,542,5.1],[268,548.9,2.1],[272,550.6,.5]],
 [[283,550,.6],[287,548,3.7],[300,535.2,7.4],[319,516.4,7.6],[335,500.4,4.7],[340,495.3,1.1]]
];
function westShoreLevel(x,z){
 if(x<190||x>340||z<493||z>559)return null;
 for(const row of westShores)for(let j=1;j<row.length;j++){
  const [a,b,w]=row[j-1],[c,d,e]=row[j];
  if(x<a||x>c)continue;
  const f=(x-a)/(c-a),k=(z-mix(b,d,f)+.47)/(mix(w,e,f)+.47);
  if(k>=0&&k<.89)return mix(2.57,-.27,k)
 }
 return null
}
for(const row of westShores){
 ribbon(row.map(([x,z,w])=>[[x,2.57,z-.47],[x,-.27,z+w]]),0x84a044,grass);
 for(let j=1;j<row.length;j++){
  const [a,b,w]=row[j-1],[c,d,e]=row[j];
  for(let k=0;k<c-a;k+=.73){
   const x=a+k,f=k/(c-a),z=mix(b,d,f)+mix(w,e,f)*.91;
   if(sin(x*.31)<-.4)continue;
   for(let t=0;t<4;t++)rod([x,.04,z],[x+.19*sin(x+t),.44+.27*cos(x*t),z+.13*t],.037,.043,t%2?0x798638:0x5f723a);
   if(k<1.2)ball(x,.21,z-.3,.79,.58,.77,0x89877d)
  }
 }
}
// Basement openings face the low railway. The doors and upper lobbies
// remain level with the pedestrian street behind these facades.
for(const id of ['F2','F9','F10','F13','F14']){
 const p=plots[id],base=siteLevel[id];
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],a=-Math.atan2(Z-z,X-x);
  const len=hypot(X-x,Z-z),n=max(1,Math.round(len/3.91)),stride=len/n;
  const pt=(u,y,v)=>[x+u*cos(a)-v*sin(a),y,z-u*sin(a)-v*cos(a)];
  for(let j=0;j<n;j++){
   const u=(j+.5)*stride,[A,,B]=pt(u,0,.7),g=surfaceY(A,B);
   if(g>base-3.1||!nearTrack(A,B,15.3)||stride<2.6)continue;
   const w=stride-.94,h=base-g-.98;
   box(...pt(u,g+.41+h/2,.503),w,h,.123,0x354a54,lakeGlass,a);
   for(const k of [-1,0,1])box(...pt(u+k*w*.49,g+.41+h/2,.593),k?.131:.071,h,.137,iron,metal,a);
   for(const t of [g+.4,base-.64])box(...pt(u,t,.54),w+.57,.181,.57,ivory,solid,a);
   box(...pt(u,base-1.28,.593),w,.103,.136,bronze,metal,a)
  }
 }
}
// A two-storey bay and gable articulate the south elevation seen across the creek.
{
 const a=.141,x=288,z=518.1;
 const pt=(u,y,v=0)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)];
 const slab=(u,y,v,w,h,d,t,m=solid)=>box(...pt(u,y,v),w,h,d,t,m,a);
 const base=siteLevel.F6,top=base+10.83;
 slab(0,base+4.83,.13,13.1,11.46,2.6,0x934836,masonry);
 for(let k of [-1,1]){
  slab(6.27*k,base+4.81,1.46,.57,11.52,.7,ivory);
  for(let h of [base+1.59,base+5.58,base+9.21])for(let i=0;i<=1;i++){
   const u=k*(1.47+2.92*i);
   slab(u,h,1.49,1.84,2.46,.13,0x26384b,glass);
   slab(u,h+1.28,1.6,2.35,.19,.41,ivory);slab(u,h,1.59,.068,2.42,.096,bronze)
  }
 }
 for(const h of [base,base+3.7,top])slab(0,h,1.44,13.68,.42,.86,ivory);
 surface([...pt(-6.65,top,1.43),...pt(6.65,top,1.43),...pt(0,top+4.7,1.43)],[0,1,2],0x944b35,masonry);
 for(let s of [-1,1]){
  bar(pt(s*6.71,top,1.74),pt(0,top+4.71,1.74),.64,.53,ivory);
  ribbon([1.66,-7].map(v=>[pt(s*6.7,top+.14,v),pt(0,top+4.81,v)]),slate,metal)
 }
 slab(0,top+1.67,1.54,1.61,1.43,.14,iron)
}
