'use strict';
// The H3 decks stand clear of the embankment. Their long axis follows the
// diagonal street, not the north-south axes of the two nearby bridges.
function lakeTerrace(){
 const x=855.37,z=547.72,a=-.703,c=cos(a),s=sin(a);
 const at=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
 const xy=(u,v)=>{const [X,,Z]=at(u,0,v);return [X,Z]};
 const part=(u,h,v,w,d,l,color,mat=solid)=>box(...at(u,h,v),w,d,l,color,mat,a);
 const wall=(u,v,w,d,lo,hi)=>polyBlock(rectPoly(...xy(u,v),w,d,a),lo,hi);
 const base=2.565,mid=6.485,roof=10.405;
 const slab=(u,v,w,d,r,y,h,color,mat)=>{
  const plan=[];
  for(let j=0;j<4;j++)for(let i=0;i<=6;i++){
   const t=PI*.5*(j+i/6);
   plan.push(xy(u+(j===0||j===3?1:-1)*(w/2-r)+r*cos(t),
                v+(j<2?1:-1)*(d/2-r)+r*sin(t)))
  }
  shapeFloor(plan,y,color,mat);
  shapeFloor(plan,y-h,0xe2dbcf);
  outline(plan,y-h*.5,.077,h,porcelain);
  outline(plan,y-h+.061,.091,.036,cream,trimLight);
  return plan
 };
 const fp=slab(0,0,34.9,12.5,1.33,base,1.13,0xb88a59,planks);
 footprints.push({poly:fp,col:'#d4b995'});
 // A solid central room, open side walks and an overhanging white fascia.
 part(0,1,0,32.3,2.48,10.9,0x51575a);
 for(let k=0;k<2;k++){
  const bottom=k?mid:base;
  const centre=2.15,span=22;
  part(centre,bottom+1.78,0,span,3.57,5.35,0x385362,lakeGlass);
  wall(centre,0,span,5.35,bottom-.1,bottom+3.57);
  part(-9.2,bottom+1.81,0,1.5,3.66,5.47,0x9a5943,masonry);
  wall(-9.2,0,1.48,5.46,bottom,bottom+3.6);
  for(const side of [-1,1]){
   for(let j=0;j<=16;j++)part(centre+(j-8)*span/16,bottom+1.795,side*2.7,.074,3.58,.089,iron,metal);
   for(let j of [-6,6,13])part(j,bottom+1.79,side*2.86,.14,3.59,.16,bronze);
   const entry=side===-1?3.85:-1.27;
   for(const j of [-1,0,1]){
    part(entry+1.24*j,bottom+1.39,side*2.79,.077,2.8,.102,bronze);
    if(j)part(entry+.17*j,bottom+1.18,side*2.89,.046,.788,.066,gilt,metal)
   }
   part(entry,bottom+2.77,side*2.804,2.57,.133,.19,bronze);
   part(entry,bottom+2.69,side*2.83,2.42,.045,.071,cream,trimLight);
   part(centre,bottom+2.97,side*2.721,span,.074,.074,bronze,metal)
  }
  const y=k?roof:mid;
  // Leave the ascending flight open to the sky at each landing.
  slab(0,0,k?29.96:32.82,7.315,.86,y,.398,0xc7b9a6,paving);
  const side=k?1:-1;
  slab(0,side*4.4,29.94,2.25,.42,y,.398,0xb78c65,planks);
  slab(4.963,-side*4.4,20.03,2.25,.44,y,.398,0xb78c65,planks);
  if(!k)slab(-15,-side*4.4,2.92,2.24,.37,y,.398,0xb78c65,planks);
  else slab(-14.18,-side*4.4,1.61,2.24,.37,y,.398,0xb78c65,planks)
 }
 // Short transverse bridge from H2. The deck and the first few metres of
 // the paved approach overlap deliberately, bridging the retaining wall.
 link(xy(3.85,-14),xy(3.85,-5.9),4.55,base,0xb58860,planks);
 promenade([xy(3.85,-17.1),xy(3.85,-11.1)],4.62,0xded2be,.053);
 function guard(u,v,U,V,y,Y=y){
  const n=Math.ceil(hypot(U-u,V-v)/1.57);
  for(let i=0;i<=n;i++){
   const t=i/n;
   part(mix(u,U,t),mix(y,Y,t)+.521,mix(v,V,t),.047,1.06,.048,iron,metal)
  }
  for(let h of [.11,.96,1.074])bar(at(u,y+h,v),at(U,Y+h,V),.052,.048,h>1?bronze:iron,metal);
  bar(at(u,y+.511,v),at(U,Y+.511,V),.028,.817,0xcfebeb,safetyGlass);
  if(y===Y)wall((u+U)/2,(v+V)/2,abs(U-u)+.07,abs(V-v)+.07,y,y+1.98)
 }
 for(const u of [1.65,6.05])guard(u,-11.33,u,-6.24,base);
 for(const [u,U] of [[-16.9,1.65],[6.05,16.9]])guard(u,-6.03,U,-6.03,base);
 for(const u of [-17.04,17.04])guard(u,-5.5,u,5.65,base);
 for(let i=0;i<3;i++)part(5,base-.138-.175*i,6.44+i*.38,14.15,.208,.43,0xbd8651,planks);
 for(const [u,U] of [[-16.66,-2.11],[12.1,16.66]])guard(u,5.99,U,5.99,base);
 for(const side of [-1,1]){
  guard(side<0?-5.05:-14.69,side*5.33,14.69,side*5.33,roof);
  const y=side<0?roof:mid;
  guard(-14.69,side*5.33,-13.32,side*5.33,y);
  guard(-13.32,side*3.54,-5.45,side*3.54,y);
  if(side<0)guard(-13.32,-5.33,-13.32,-3.54,roof);
  guard(14.67*side,-5.34,14.67*side,5.34,roof);
  guard(14.68*side,-5.34,14.68*side,5.34,mid);
  guard(14.68,side*5.31,side>0?-5.05:-14.68,side*5.31,mid)
 }
 for(const [v,start,dir,lo] of [[4.41,-5.19,-1,base],[-4.41,-13.32,1,mid]]){
  const du=.365,rise=(mid-base)/22;
  for(let j=0;j<22;j++)part(start+dir*(j+.5)*du,lo+rise*(j+1)-.157,v,du+.01,.314,1.81,0xbe8753,planks);
  const end=start+dir*du*22;
  for(const side of [-1,1]){
   const V=v+side*.93;
   bar(at(start,lo-.27,V),at(end,lo+3.64,V),.116,.48,ivory);
   guard(start,V,end,V,lo,lo+3.92)
  }
 }
 // Use the visitor’s eye height to distinguish the three stacked decks.
 gardenDeck(x,z,36,34,(X,Z,eye)=>{
  const u=(X-x)*c-(Z-z)*s,v=(X-x)*s+(Z-z)*c;
  if(u>=-2&&u<=12&&v>6.09&&v<7.36)
   return base-.035-.175*clamp(floor((v-6.22)/.38),0,2);
  if(abs(u)>17.11||abs(v)>6.09)return;
  if(v>3.39&&v<5.47&&u< -5.19&&u>=-13.45&&eye<roof+.2)
   return base+3.92*clamp((-5.19-u)/8.03,0,1);
  if(v< -3.39&&v> -5.47&&u>=-13.35&&u<=-5.16&&eye>mid+.12)
   return mid+3.92*clamp((13.32+u)/8.03,0,1);
  if(eye>roof+.39&&abs(u)<14.98&&abs(v)<5.52)return roof;
  if(eye>mid+.38&&abs(u)<16.38&&abs(v)<5.52)return mid;
  return base
 });
 for(const [u,v,y] of [[9,4.12,mid],[3,4.12,mid],[8.2,2.23,roof],[1,2.41,roof],[-6,1.32,roof],[-11,.14,roof]]){
  cyl(...at(u,y+1.28,v),.048,2.56,bronze);
  cyl(...at(u,y+.77,v),.68,.088,0xb68c65);
  for(let j=0;j<8;j++){
   const tip=t=>at(u+1.74*cos(t),y+2.32,v+1.74*sin(t));
   const p=tip(j*PI/4),q=tip((j+1)*PI/4),apex=at(u,y+2.86,v);
   surface([...apex,...q,...p],[0,1,2],j%2?0xeee6d6:0xfdf6ea);
   rod(apex,p,.036,.04,bronze)
  }
  for(const s of [-1,1]){
   part(u+s*.95,y+.43,v,.515,.097,.58,0x9a714b,planks);
   part(u+s*1.17,y+.482,v,.078,.915,.58,bronze);
   part(u+s*.786,y+.22,v,.071,.46,.53,bronze)
  }
  wall(u,v,2.29,.81,y,y+2)
 }
 for(const [u,v,w,y] of [[9.71,-4,7.1,roof],[-.2,-2.92,7.8,roof],[-11.2,3.94,5.3,roof],[8.15,4.48,4.14,roof],[9.91,-3.69,4.85,mid],[-.65,3.25,2.8,base],[10,3.24,4,base]]){
  part(u,y+.25,v,w,.493,.76,0xe7e6dc);
  for(let j=.45;j<w;j+=.63){
   ball(...at(u-w/2+j,y+.69+.085*cos(j),v),.53,.434,.398,j%2<1?0x66823b:0x577342,grass)
  }
  wall(u,v,w,.73,y,y+1.96)
 }
}
lakeTerrace();

// Three overlapping sight lines open from the D courtyard to the rail-side street.
// Tangential bays give the brickwork depth while the cap has a continuous camber.
function ovalCourts(){
 const y=bayY,n=44;
 for(const [x,z,rx,rz,a,fall] of [[658.72,639.15,7.29,5.84,-.12,-.64],[675.75,628.4,7.94,5.64,-.49,.84],[675.75,650.14,7.94,5.74,.49,.58]]){
  const pt=(t,k=1,h=0)=>{
   const u=rx*cos(t)*k,v=rz*sin(t)*k;
   return [x+u*cos(a)+v*sin(a),y+h,z-u*sin(a)+v*cos(a)]
  };
  const top=(t,r)=>9.04+fall*r*cos(t)+1.25*(1-r*r);
  const ring=Array.from({length:n},(_,i)=>{let [X,,Z]=pt(i*TAU/n);return [X,Z]});
  footprints.push({poly:ring,col:'#d9ac87'});
  polyBlock(ring,y-.3,y+9);
  shapeFloor(ring,y+.04,0xaa7457);
  outline(ring,y+.24,.41,.47,0xb59375);
  skinGrid(n,1,(u,v)=>pt(u*TAU,.987,mix(.22,top(u*TAU,1),v)),0x42606d,lakeGlass);
  skinGrid(n,8,(u,v)=>pt(u*TAU,1.069*v,top(u*TAU,v)),ivory,metal);
  for(let i=0;i<n;i++){
   const t=i*TAU/n,T=(i+1)*TAU/n;
   const strip=(r,h,d,w,col,mat)=>bar(pt(t,r,h),pt(T,r,h),w,d,col,mat);
   const height=top(t,1);
   const entry=abs(pt(t)[2]-639)<(x>670?5.72:2.71)&&(x>670||cos(t)>0);
   rod(pt(t,1,.27),pt(t,1,height-.2),.109,.145,bronze);
   if(i%3===1&&!entry)rod(pt(t,1.015,.26),pt(t,1.015,height-.13),.53,.43,0xb6684e,masonry);
   strip(1,4.47,.805,.36,0xb46950,masonry);
   strip(1.014,4.87,.133,.29,0xd59670);
   if(!entry)strip(.998,.81,.851,.23,0x9b5543,masonry);
   else {
    strip(1.005,2.91,.117,.24,bronze);
    const p=pt(t,1.036,1.2);
    rod([p[0],p[1]-.38,p[2]],[p[0],p[1]+.38,p[2]],.047,.052,gilt,metal);
    strip(1.081,3.41,.193,1.49,bronze,metal);
    strip(1.144,3.302,.058,.084,cream,trimLight)
   }
   for(const [k,offset,h,w,col] of [[1.008,-.62,.87,.34,0xa95b44],[1.054,-.26,.29,.44,bronze],[1.065,-.064,.22,.18,porcelain]]){
    bar(pt(t,k,height+offset),pt(T,k,top(T,1)+offset),w,h,col,metal)
   }
  }
  for(let j=0;j<2;j++){
   const h=j*4.18;
   outline(ring,y+h+3.39,.087,.092,bronze);
   outline(ring,y+h+3.49,.086,.044,0xe2c29c)
  }
  for(let k of [.38,.74,.97])seam(f=>pt(TAU*f,k*1.069,top(TAU*f,k)+.018),n,.042,0xbcbcb5)
 }
 // Planted crescent. The arc opens to the common entrance court.
 const arc=(t,r,h)=>[672+r*cos(t),y+h,639.3+r*sin(t)],angle=.59,plan=[];
 for(const r of [27.1,20.48])for(let i=0;i<=24;i++){
  const t=(r>22?1:-1)*angle*(i/12-1),[x,,z]=arc(t,r,0);
  plan.push([x,z]);
  if(!i)continue;
  const p=t-(r>22?1:-1)*angle/12;
  bar(arc(t,r,3.47),arc(p,r,3.47),.18,7.1,0x314f5b,lakeGlass);
  if(i%4===1||i%4===2)bar(arc(t,r,3.48),arc(p,r,3.48),.33,7.11,0x995744,masonry);
  rod(arc(t,r,0),arc(t,r,7.24),.141,.138,bronze)
 }
 for(let t of [-angle,angle])bar(arc(t,20.48,3.49),arc(t,27.1,3.49),.244,7.14,0xaf6d52,masonry);
 polyBlock(plan,y-.25,y+7.33);
 footprints.push({poly:plan,col:'#83925d'});
 shapeFloor(plan,y+7.26,0x6c8740,grass);
 outline(plan,y+7,.4,.98,0xb26a50,masonry);
 outline(plan,y+7.52,.45,.085,ivory);
 outline(plan,y+3.58,.312,.263,bronze,metal);
 for(const p of [
  [[661,618.3],[661.4,623.2],[663,626.6],[665.9,630.5],[669.25,635.75],[669.13,642.6],[665.4,648.8],[662.8,653.3],[662.1,658.2],[664.8,667]],
  [[666,639.24],[670,639.34],[675.62,639.5],[685.25,638.88],[692.7,638.82]],
  [[679.5,638.98],[684.32,635.2],[685.71,630.55],[686.14,625.79],[689.32,622.68],[696.25,622.84],[701.72,625.79],[705.75,629.22],[707.64,634.36],[707.45,641.65],[705.28,647.68],[701.32,654.46],[695.8,656.77],[689.88,656.86],[686.53,654.01],[685.44,647.01],[679,642.81],[673.9,639.18]],
  [[687.48,655.24],[685.41,660.68],[682.6,664.68],[678.3,667.2]],
  [[706.4,645.23],[710.2,650.86],[711.92,657.42],[711.45,663.28],[707.45,669.96]],
  [[695,622.55],[698.45,618.3]]
 ])avenue(p,4.2,0xcbbdaa);
}
ovalCourts();

// A walkway below the white bridge connects the two shore paths across the
// former gap at the abutment. Keep the high crossing in bridgeFloor separate.
function railQuay(){
 const inner=[[785.45,550.75],[793.8,555.84],[801.5,561.16],[814.8,574.2],[830.2,585.9]];
 const edge=[[777.3,543.46],[785.2,547.59],[792.82,552.16],[799.63,556.64],[806.76,562.15],[815.44,570.12],[830.26,581.33],[839.3,586.72],[846.7,590.47],[858.8,595.46],[868.68,598.59],[879.38,601]];
 clearBeds.push([785.7,577.5,3.82,5.27],[1175,440.4,8.16,5.2],[1331,721.32,3.4,5],[803,560.7,17.4,11.94],[789,552,5.3,3.81]);
 avenue(inner,4.65,0xd6d3c7);
 for(let i=1;i<inner.length;i++){
  const [x,z]=inner[i-1],[u,v]=inner[i];
  registerBridge([x,z],[u,v],4.65,ground+.046);
  bar([x,1.96,z],[u,1.96,v],4.52,.866,0x8c8578)
 }
 boardwalk(edge,4.45,2.508,0xaa8062);
 // Each tree occupies a raised timber box between the deck and stone path.
 for(const [i,t] of [[1,.37],[2,.46],[5,.1],[6,.26],[7,.41],[8,.48],[9,.66],[10,.89]]){
  const [x,z]=edge[i],[u,v]=edge[i+1],a=Math.atan2(v-z,u-x);
  const X=mix(x,u,t)-1.78*sin(a),Z=mix(z,v,t)+1.78*cos(a);
  box(X,2.75,Z,2.18,.512,1.54,0xb38b64,planks,-a);
  box(X,3,Z,1.98,.08,1.35,0x604c39,solid,-a);
  polyBlock(rectPoly(X,Z,2.21,1.55,-a),2,3.62);
  for(let j=0;j<3;j++){
   const b=a+j*TAU/3;
   rod([X+.76*cos(b),3,Z+.656*sin(b)],[X,4.791,Z],.068,.068,0x92724f);
   ball(X+.672*cos(b),3.13,Z+.407*sin(b),.432,.213,.385,0x628145,grass)
  }
  // Crown geometry is defined by gardens.js after these architectural parts.
  quayTrees.push([X,Z,a])
 }
 for(const [x,z] of [[794.38,551.12],[806.71,559.83],[818.01,569.84],[837.08,583.37],[862.3,594.76]]){
  cyl(x,3.985,z,.071,3.014,iron);
  bar([x-.51,5.29,z],[x+.51,5.29,z],.071,.085,bronze);
  for(let side of [-1,1]){
   const X=x+side*.446;
   box(X,5.61,z,.218,.64,.199,cream,lightMat);
   box(X,5.971,z,.278,.084,.266,bronze);
   warmLights.push([X,5.63,z])
  }
  block(x,z,.22,.22,2,6)
 }
 for(let i=1;i<edge.length;i++){
  const [x,z]=edge[i-1],[u,v]=edge[i],a=Math.atan2(v-z,u-x);
  for(let side of [-1,1]){
   const X=x-side*sin(a)*1.77,Z=z+side*cos(a)*1.77;
   cyl(X,1.24,Z,.224,2.52,0x554539)
  }
  if(i<8)edgeRail([x+sin(a)*2,z-cos(a)*2],[u+sin(a)*2,v-cos(a)*2],2.51,1,iron,2.29)
 }
}
const quayTrees=[];
railQuay();

// The east jetty projects perpendicular to the shoreline. The west one has a
// wider head with a low apron, a short return and seats back towards the bank.
function timberLanding(x,bank,end,w,d,offset){
 const dir=Math.sign(end-bank),z=end-dir*(d*.5-.25),X=x+offset;
 const a=X-w*.5,b=X+w*.5,tip=end+dir*d*.5,back=end-dir*d*.5;
 const deck=2.515,neck=dir>0?3.43:3.17;

 link([x,bank],[x,z],neck,deck-.015,0xb18862,planks);
 link([a,end],[b,end],d,deck,0xae7e54,planks);
 const lip=(a,b,y)=>bar([a,y,tip],[b,y,tip],.103,.174,0x8d572f);
 for(let j=0;j<3;j++){
  const v=tip+dir*(.22+.434*j);
  box(X,deck-.261-j*.171,v,w-3,.283,.443,0xb48053,planks);
  registerBridge([a+1.57,v],[b-1.57,v],.48,deck-.12-.171*j)
 }
 lip(a,b,deck-.112);
 const rails=[[[a+.13,back],[x-neck*.5,back]],[[x+neck*.5,back],[b-.13,back]]];
 for(const side of [-1,1]){
  const u=X+side*(w*.5-.13),v=x+side*(neck*.5-.1);
  rails.push([[v,bank+dir*2.19],[v,back]],[[u,back],[u,tip]],[[u,tip],[u-1.44*side,tip]]);
  bench(X+side*(w*.5-2.67),back+dir*1.07,-dir);
  for(let j=0;j<3;j++)cyl(v,1.23,mix(bank,back,j*.48),.147,2.58,0x694d36)
 }
 for(const [p,q] of rails)edgeRail(p,q,deck,.98,iron,1.99);
 for(let i=0;i<=4;i++)for(let side of [-1,1]){
  const u=mix(a+.37,b-.37,i/4),v=end+side*(d*.5-.22);
  cyl(u,1.26,v,.198,2.73,0x67503d);
  if(i===0||i===4){
   cyl(u,2.754,v,.126,.52,bronze);
   cyl(u,2.948,v,.138,.12,cream,trimLight)
  }
 }
}
avenue([[565.6,446.78],[571.9,451.09],[575.32,455.8],[575.74,460.45]],3.87);
timberLanding(575.74,458.7,469.21,17.94,5.37,1.12);
avenue([[1090.8,614.95],[1087.7,611.5],[1086.8,607.36]],3.6);
timberLanding(1086.8,609.48,596.12,11.28,3.86,-1.14);

// Low strip of roof glazing beside the fork uphill from the red-bean hall.
function glazedWell(){
 const a=-.314,x=530.12,z=392.65;
 const at=(u,h,v)=>[x+cos(a)*u+sin(a)*v,h,z-sin(a)*u+cos(a)*v];
 const y=surfaceY(x,z)+.86;
 const rim=rectPoly(x,z,9.1,3.84,a);
 polyBlock(rim,0,y+1);
 footprints.push({poly:rim,col:'#779497'});
 box(x,y-.81,z,9.12,1.64,3.87,0x987960,masonry,a);
 outline(rim,y+.08,.142,.274,ivory);
 for(let side of [-1,1]){
  const line=(u,v)=>at(u,y+.61-.441*v,side*1.82*v);
  skinGrid(9,1,(u,v)=>line(u*8.96-4.48,v),0x536c73,lakeGlass);
  for(let i=-4;i<=4;i++)rod(line(i*1.12,0),line(i*1.12,1),.069,.084,frameGrey);
  for(const u of [-4.47,4.47])surface([...line(u,0),...line(u,1),...at(u,y,0)],[0,1,2],ivory)
 }
 rod(at(-4.52,y+.618,0),at(4.52,y+.618,0),.107,.102,ivory);
 clearBeds.push([539,409,7,4.7],[529.85,393.12,5.51,3.67]);
 avenue([[545,406.8],[542.51,399.64],[542.18,394.46],[544.62,389.67],[550.47,385.52]],2.79);
 avenue([[542.32,399.25],[536.65,398.84],[531.12,397.64],[525.26,395.21],[522.26,392.36],[521.43,389.09],[523.34,384.02],[527.74,380.22]],2.42)
}
glazedWell();

// Two separate glazed lanterns flank the foot of the long eastern staircase.
function hillGate(){
 const x=1249.33;
 clearBeds.push([1249.25,362,9.27,10.1]);
 avenue([[1245,362],[1256.3,362]],5.56);
 for(const side of [-1,1]){
  const z=362+side*5.48,y=2.83,w=4.26,d=3.68;
  const ring=rectPoly(x,z,w,d);
  footprints.push({poly:ring,col:'#8399a3'});
  polyBlock(ring,0,y+4.4);
  box(x,y-.686,z,w+.37,1.49,d+.35,0xc6aa8b,paving);
  box(x,y+1.555,z,w,3.11,d,0x385565,lakeGlass);
  outline(ring,y+.31,.13,.496,ivory);
  outline(ring,y+3,.233,.28,ivory);
  outline(ring,y+2.42,.117,.096,bronze);
  for(let k of [-1,1]){
   box(x+k*.12,y+1.24,z-side*1.915,.049,.61,.045,gilt,metal);
   box(x+k*.87,y+1.21,z-side*1.907,.078,2.42,.092,bronze)
  }
  box(x,y+2.678,z-side*2.062,2.29,.113,.68,bronze,metal);
  outline(ring,y+2.83,.2,.091,cream,trimLight);
  for(let i=0;i<4;i++){
   const [a,b]=ring[i],[u,v]=ring[(i+1)%4];
   box(a,y+1.51,b,.237,3.1,.237,ivory);
   const pane=(t,k)=>[mix(mix(a,u,t),x,k),y+3.18+1.147*k,mix(mix(b,v,t),z,k)];
   skinGrid(4,1,pane,0x498092,lakeGlass);
   for(let j=0;j<4;j++){
    const p=pane(j/4,0);
    rod(p,pane(j/4,1),.067,.073,bronze);
    if(j)box(p[0],y+1.732,p[2],.073,2.316,.073,bronze)
   }
   bar(pane(0,.51),pane(1,.51),.066,.076,bronze)
  }
  cyl(x,y+4.345,z,.162,.16,gilt);
  for(let k of [-1,1]){
   box(x+2.54*k,3.04,z,.49,1.84,3.57,0xcdb292,masonry);
   box(x+2.54*k,4.01,z,.69,.148,3.74,ivory)
  }
 }
 // Narrow glass-covered walks parallel the contour at the foot of A3.
 for(const [u,v,L] of [[1195,426.6,11.47],[1208.12,426.6,10.82]]){
  const y=surfaceY(u,v),h=y+3.92;
  const roof=(i,s)=>[u+L*(i-.5),h+.19*(1-s*s),v+1.64*s];
  skinGrid(9,8,(i,t)=>roof(i,2*t-1),0x45616a,lakeGlass);
  for(let i=0;i<=8;i++){
   for(let side of [-1,1]){
    bar(roof(i/8,0),roof(i/8,side),.076,.112,bronze);
    if(i%2)continue;
    const [X,,Z]=roof(i/8,side*.887),Y=surfaceY(X,Z);
    box(X,(h+Y)/2,Z,.143,h-Y,.143,bronze);
    block(X,Z,.143,.143,Y,h)
   }
  }
  for(const s of [-1,-.5,0,.5,1])bar(roof(0,s),roof(1,s),.11,.168,s===0?bronze:iron);
  bar(roof(.071,-.43),roof(.929,-.43),.094,.11,cream,trimLight)
 }
 clearBeds.push([1190,426.6,25.64,4.12]);
 avenue([[1186.69,426.6],[1190,426.6],[1212.4,426.6],[1218.73,426.16]],3.61)
}
hillGate();
