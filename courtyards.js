'use strict';
// Modelled from the landscape team's aerial and pedestrian views. Small
// footprints, dimensions and connections are estimates in the local grid.
// The stone bridge over the B canal and the shallow E crossing are separate
// profiles. Walkers and the visible top use exactly the same curve.
function gardenBridge(left,right,z,w,rise,canal){
 const span=right-left,mid=(left+right)*.5;
 const deck=(x,v)=>{
  const t=clamp((x-left)/span,0,1);
  const y=canal?2.57:mix(hillAt(left,v),hillAt(right,v),t)+.11;
  return y+4*rise*t*(1-t)
 };
 const pt=(t,s,h=0)=>{
  const x=mix(left,right,t),v=z+s;
  return [x,deck(x,v)+h,v]
 };
 gardenDeck(mid,z,span,w-.24,deck);
 const stone=canal?0xd0c2ab:0xf2efdf;
 const n=canal?48:28;
 skinGrid(n,6,(t,s)=>pt(t,(s-.5)*w),canal?0xd2c5af:0xdddcd6,paving);
 for(const side of [-1,1]){
  const edge=side*w/2;
  const soffit=t=>canal?-.51-1.54*(2*t-1)**4:-.27;
  skinGrid(n,1,(t,k)=>pt(t,edge,k*soffit(t)),stone,solid);
  const a=edge-side*.16;
  skinGrid(n,1,(t,k)=>pt(t,edge-k*side*.31,.021),stone,solid);
  for(let i=0;i<n;i++){
   const t=i/n,u=t+1/n;
   bar(pt(t,edge,-.02),pt(u,edge,-.02),.074,.112,stone);
   bar(pt(t,a,-.192),pt(u,a,-.192),.036,.036,cream,trimLight,false);
   if(!canal)continue;
   bar(pt(t,edge,soffit(t)+.146),pt(u,edge,soffit(u)+.146),.19,.32,0xb2a291,paving);
   if(i%2===0)bar(pt(t,edge+.063*side,soffit(t)),pt(t,edge+.063*side,soffit(t)+.314),.029,.033,0x756f63);
   for(const [h,b,d] of [[.09,.37,.18],[.41,.155,.44],[.73,.26,.16]])
    bar(pt(t,a,h),pt(u,a,h),b,d,h===.41?0xc1b6a3:stone)
  }
  if(canal){
   block(mid,z+a,span,.28,2,6.7);
   for(let i=0;i<=10;i++){
    const t=i/10;
    box(...pt(t,a,.49),.27,1.02,.285,stone);
    box(...pt(t,a,1),.34,.122,.35,ivory);
    ball(...pt(t,a,1.13),.134,.141,.134,stone)
   }
  }
 }
 skinGrid(n,1,(t,s)=>pt(t,w*(s-.5),canal?-.51-1.54*(2*t-1)**4:-.27),0xaaa69a,solid);
 if(canal){
  for(const x of [left+.6,right-.6])box(x,.63,z,1.74,3.68,w+.25,0x9d9585,masonry);
  promenade([[1213.8,z],[left+.2,z]],w,0xd2c5af,.101);
  promenade([[right-.16,z],[1241,z]],w,0xd2c5af,.101)
 }
}
gardenBridge(1218.2,1238.75,565.5,3.91,1.52,true);

// Tile ribs and hip ridges follow the upturned eaves. The decks extend
// over the existing landing stages, with an open bay facing the water.
function boathouse(x,z,long){
 const y=2.57,w=long?6.65:5.36,d=long?5.04:4.78,roof=y+3.26;
 const wall=0xf5edda,post=0x643722,edge=0x313943;
 const W=w/2,D=d/2;
 const DW=W+1.09,DD=D+1.15;
 box(x,y-.22,z,DW*2,.44,DD*2,0x996e49,planks);
 gardenDeck(x,z,DW*2-.27,DD*2-.27,()=>y);
 footprints.push({poly:rectPoly(x,z,2*DW,2*DD),col:'#675444'});
 for(let side of [-1,1]){
  for(const u of [-W,W]){
   const X=x+u,Z=z+side*D;
   cyl(X,1.05,Z,.204,2.84,0x504131);
   cyl(X,y+.16,Z,.195,.32,0xbdb9a8,paving);
   cyl(X,y+1.67,Z,.126,3.23,post);
   block(X,Z,.25,.25,0,roof+.2);
   for(const [h,b,l,c] of [[2.87,.33,.16,post],[2.99,.49,.11,0xa46533],[3.11,.66,.15,post]])
    box(X,y+h,Z,b,l,b,c);
   for(let s of [-1,1])rod([X,y+2.52,Z],[X+s*.68,y+3.12,Z],.095,.135,post)
  }
  box(x,roof-.084,z+side*D,w+.99,.236,.23,post);
  box(x+side*W,roof-.084,z,.23,.236,d+.93,post);
  lantern(x+side*(W-.46),roof-.78,z+D+.31);
  const Z=z+side*DD;
  box(x,y-.14,Z,2*DW+.18,.27,.14,post);
  box(x+side*DW,y-.14,z,.14,.27,DD*2,post);
  // A broken rail leaves the southeast corner open to the pier.
  const end=side<0?DW:0;
  edgeRail([x-DW+.11,Z],[x+end-.11,Z],y,.82,post,1.63);
  block(x+(end-DW)/2,Z,DW+end,.094,1,4.55)
 }
 edgeRail([x-DW,z-DD],[x-DW,z+DD],y,.82,post,1.6);
 block(x-DW,z,.11,DD*2,0,4.55);
 const gable=long?1.68:.66,peak=roof+(long?1.88:2.17);
 for(let side of [-1,1]){
  function slope(u,v,end=false){
   const b=v*2-1,f=1-u;
   const h=roof+(peak-roof)*f**1.62+.52*u**2*b**6;
   return end?[x+side*mix(gable,W+.87,u),h,z+b*u*(D+.92)]:[x+b*mix(gable,W+.87,u),h,z+side*u*(D+.92)]
  }
  for(const end of [false,true]){
   const strips=end?22:32;
   skinGrid(9,strips,(u,v)=>slope(u,v,end),edge,solid);
   for(let j=0;j<=strips;j++){
    const v=j/strips;
    for(let k=0;k<6;k++)bar(slope(k/6,v,end),slope((k+1)/6,v,end),j===0||j===strips?.137:.045,j===0||j===strips?.167:.065,0x535b60,solid,false);
    if(j<strips)bar(slope(1,v,end),slope(1,v+1/strips,end),.14,.18,edge)
   }
  }
  const X=x+side*gable;
  ball(X,peak+.203,z,.115,.254,.115,edge)
 }
 box(x,peak+.06,z,2*gable+.42,.225,.227,0x474e56);
 if(long){
  // Plastered gable with a circular timber lattice and a low stone plinth.
  const Z=z-D;
  for(let i=0;i<40;i++){
   const a=i*TAU/40,b=(i+1)*TAU/40;
   const p=(q,r)=>[x+cos(q)*r,y+1.58+sin(q)*r,Z];
   const out=q=>p(q,min(W/abs(cos(q)),1.58/abs(sin(q))));
   ribbon([[out(a),p(a,1.02)],[out(b),p(b,1.02)]],wall);
   rod(p(a,1.02),p(b,1.02),.105,.136,post)
  }
  for(let i=-4;i<=4;i++){
   const t=i*.206,l=sqrt(1-t*t);
   box(x+t,y+1.58,Z,.037,2*l,.055,post);
   if(i%2===0)box(x,y+1.58+t,Z,2*l,.037,.069,post)
  }
  box(x,y+.18,Z,w,.36,.221,0x786f65,masonry);
  block(x,Z,w,.135,0,roof)
 }
 for(const side of [-1,1]){
  const X=x-W+.52,Z=z+side*1.31;
  for(let i=-2;i<=2;i++)box(X+i*.096,y+.455,Z,.083,.069,1.73,0xac7448);
  for(let j of [-1,1])box(X,y+.214,Z+.598*j,.41,.44,.11,post);
  block(X,Z,.49,1.73,y,y+1.93)
 }
}
boathouse(1180.55,534.6,true);
boathouse(1156.6,577.67,false);
const alley=[[1159.9,577.7],[1161.4,578.2],[1161.5,582.7],[1162.4,586.5],[1164,585.9],[1166,587.1],[1169.5,590.25],[1173,591.45]];
boardwalk(alley,2.28,2.532,0x9e7651);
boardwalk([[1184.2,534.6],[1186.5,534.8],[1188.9,539],[1198,538.5]],2.6,2.53,0x9e7651);


// E garden rooms. A gently triangular plan is swept around the seats,
// leaving a generous break in the wall towards the nearest path.
function readingGarden(x,z,heading){
 const y=hillAt(x,z)+.159;
 const pt=(t,r,h)=>{
  const a=heading+t,R=3.01-.391*cos(3*t)+r;
  return [x+R*cos(a),y+h,z+R*sin(a)]
 };
 const line=(a,b,y,w,d,c,m=solid)=>bar(pt(a,w,y),pt(b,w,y),d,d,c,m,false);
 const gap=.43,n=82,angle=i=>mix(gap,TAU-gap,i/n);
 const floorRing=Array.from({length:96},(_,i)=>{const [X,,Z]=pt(i*TAU/96,.19,0);return [X,Z]});
 shapeFloor(floorRing,y,0xb8a08b,planks);
 outline(floorRing,y-.195,.137,.372,0xb8b4a7);
 const [A,B,U,V]=bounds(floorRing);
 gardenDeck((A+U)/2,(B+V)/2,U-A,V-B,(X,Z)=>contains(floorRing,X,Z)?y:undefined);
 const [X,,Z]=pt(0,10.4,0);
 promenade([[x,z],[X,Z]],2.45,0xdcd7c9,.081);
 for(let j=0;j<n;j++){
  const a=angle(j),b=angle(j+1);
  const height=t=>.94+.44*(1-cos(t))+.105*cos(3*t);
  const segment=(t,r,dh=0)=>pt(t,r,height(t)+dh);
  const side=(r,col)=>ribbon([a,b].map(t=>[pt(t,r,-.28),segment(t,r)]),col);
  side(.18,0xd8d7c9);side(-.13,0x53392c);
  ribbon([a,b].map(t=>[segment(t,.2),segment(t,-.17)]),0xf6f1dd);
  bar(segment(a,.176,-.09),segment(b,.176,-.09),.035,.029,0xa6a190);
  bar(segment(a,-.16,-.077),segment(b,-.16,-.077),.039,.041,0xffdf9c,trimLight,false);
  for(const f of [.18,.64]){
   const t=mix(a,b,f);
   rod(pt(t,-.141,.13),segment(t,-.141,-.108),.085,.082,j%3?0x855037:0x9c6444,planks)
  }
  const foot=t=>[pt(t,-.19,0),pt(t,.18,0)];
  polyBlock([...foot(a),...foot(b).reverse()].map(p=>[p[0],p[2]]),y-.2,y+2.15);
  if(j===0||j===n-1){
   const t=j?b:a;
   ribbon([-.13,.18].map(r=>[pt(t,r,-.25),segment(t,r)]),0xe7dfce)
  }
  if(j>=7&&j<n-7){
   for(let k=0;k<5;k++)line(a,b,.481,-.247-.103*k,.09,0xae754e,planks);
   if(j%5===0)rod(pt(a,-.45,0),pt(a,-.45,.45),.121,.357,0x3a342e);
   const [u,,v]=pt(a,-.49,.44);
   block(u,v,.32,.32,y,y+1.91)
  }
 }
 // Cafe table with a bevelled rim and a weighted foot.
 for(let [h,r,d,c,m] of [[.05,.34,.08,iron,metal],[.38,.061,.69,iron,metal],[.733,.53,.066,0xb57b52,planks],[.757,.505,.026,0xd7ab76,planks]])
  cyl(x,y+h,z,r,d,c,m);
 block(x,z,.89,.89,y,y+1.97)
}
readingGarden(201.6,619.6,.31);
// The opposite lawn has a closed, rounded triangular surround with two
// pale lips and a dark reveal. Its purpose isn't identifiable from above.
function triangularCourt(x,z){
 const plan=[[x-4.55,z-2.42],[x+4.62,z-1.23],[x-.14,z+4.19]];
 const rim=[],y=hillAt(x,z)+.14;
 for(let i=0;i<3;i++){
  const p=plan[i],prev=plan[(i+2)%3],next=plan[(i+1)%3];
  for(let j=0;j<=18;j++){
   const t=j/18;
   rim.push(p.map((q,k)=>q+.235*((prev[k]-q)*(1-t)**2+(next[k]-q)*t*t)))
  }
 }
 const loop=r=>rim.map(([X,Z])=>[mix(x,X,r),mix(z,Z,r)]);
 const at=(i,r,h)=>[mix(x,rim[i][0],r),y+h,mix(z,rim[i][1],r)];
 const profile=[[1,-.24],[1,.86],[.97,.93],[.893,.93],[.89,.79],[.818,.79],[.81,.92],[.74,.92],[.73,.1]];
 const colors=[0xd0cfc3,0xf5f2e6,0xefece0,0xa7a79d,0x3c494f,0x939389,0xe2e0d7,0x737b7c];
 for(let j=1;j<profile.length;j++){
  const points=rim.map((_,i)=>[at(i,...profile[j-1]),at(i,...profile[j])]);
  ribbon(points.concat([points[0]]),colors[j-1])
 }
 shapeFloor(loop(.745),y+.11,0x263637,lakeGlass);
 outline(loop(.78),y+.91,.029,.031,cream,trimLight);
 polyBlock(rim,0,y+2.25);
 footprints.push({poly:rim,col:'#acaeaa'});
 for(const [X,Z] of loop(1.14).filter((_,i)=>i%4===0)){
  const h=hillAt(X,Z);
  hedge(X,h+.172,Z,.436,.262,.431,0x65782e);
  for(let k=0;k<4;k++){
   const a=k*2.4;
   stamp(low,solid,0xfad267,X+.18*sin(a),h+.409,Z+.19*cos(a),.056,.06,.063)
  }
 }
}
triangularCourt(211.7,636);

gardenBridge(217.6,229.2,607.9,2.86,.51,false);
function upperStream(){
 // Widen the top of the cascade into a pool under the white footbridge.
 const edge=(z,k)=>{
  const cap=clamp((z-609.56)/1.94,0,1);
  const width=(1.71+.44*cos((z-600)*.57)+.38*sin((z-600)*.27))*sqrt(1-cap*cap);
  const x=223+.91*sin((z-563)*.236)+k*width;
  return [x,hillAt(x,z)+.092,z]
 };
 // The pool has a rounded head clear of the path around its eastern bank.
 const point=(t,s)=>edge(599+12.5*t,2*s-1);
 skinGrid(38,10,point,0x418081,streamMat);
 for(let i=0;i<25;i++){
  const z=599+.5*i,walk=abs(z+.25-607.9)<1.5;
  const pair=[-1,1].map(s=>edge(z,s));
  if(!walk)block((pair[0][0]+pair[1][0])*.5,z+.25,pair[1][0]-pair[0][0],.51,0,17);
  if(walk)continue;
  for(let s of [-1,1]){
   const [x,h,Z]=edge(z,s),a=i*2.4+s;
   const r=.213+.116*cos(a);
   stamp(bushGeom,solid,i%3?0x979588:0x7a7362,x,h+.024,Z,.41,r,.45,a);
   if(i%3===0)continue;
   // Clumps of yellow irises and slender reed blades.
   for(let k=0;k<8;k++){
    const X=x+s*(.54+.42*cos(k*2)),v=z+.32*sin(k*2.4),y=hillAt(X,v);
    const tip=[X+.16*cos(a+k),y+.44+.16*sin(k+a),v+.14*sin(k)];
    rod([X,y,v],tip,.039,.014,0x67773e);
    if(k%2===0)stamp(low,solid,0xffce5a,...tip,.071,.046,.075)
   }
  }
 }
}


// F8 lawn. Curved, offset stainless-steel leaves on a polished half dome.
// A procedural sky, grass, lake and window pattern keeps highlights live
// without a six-camera environment render for a single small object.
const silver=custom('stainless','',`
 vec3 ray=normalize(posW-cameraPosition);
 vec3 r=reflect(ray,inverseTransformDirection(normal,viewMatrix));
 float a=atan(r.x,r.z);
 vec3 skyColor=mix(uSky*.94,vec3(1.15,1.02,.96)*(1.-uNight*.95),pow(1.-abs(r.y),3.));
 vec3 earth=mix(vec3(.038,.053,.081),vec3(.24,.33,.12),smoothstep(-.19,.55,-r.y));
 float glazing=step(.5,fract(a*8.))*step(.35,fract(r.y*9.));
 vec3 walls=mix(vec3(.41,.241,.16),vec3(.037,.051,.08),glazing);
 float tower=smoothstep(.08,.17,cos(a*4.))*.23;
 float waves=texture2D(uNoise,vec2(a*1.14,r.y*2.5)).g;
 skyColor*=.69+.51*waves;
 vec3 env=mix(earth,walls,smoothstep(-.11,-.06,r.y));
 env=mix(env*(1.-.83*uNight),skyColor,smoothstep(tower,tower+.028,r.y));
 float shine=pow(max(dot(r,uSun),.0),124.);
 float facing=abs(dot(ray,inverseTransformDirection(normal,viewMatrix)));
 outgoingLight=env*(.46+.54*pow(1.-facing,2.))+uGold*shine*3.8+.035*outgoingLight;
`);
function steelLeaves(x,z){
 const y=hillAt(x,z);
 block(x,z,1.54,1.37,y,y+3.92);
 shade(x,y+.021,z,3.08,2.74);
 stamp(dome,silver,0x818892,x,y+.019,z,.753,.752,.754);
 for(let j=0;j<11;j++){
  const t=j/10,theta=.25+.93*t+.3*sin(j*2.39);
  const W=.71+.51*sin(t*PI),D=.45+.41*sin(t*PI);
  const pt=(u,v)=>{
   const a=u*TAU,r=sin(PI*v),s=W*r*cos(a),d=D*r*sin(a);
   const h=y+.93+t*2.66+.49*s+.39*(.5-v)+.22*sin(a*3+t*4)*r+.047*sin(5*a+v*14)*r;
   return [x+s*cos(theta)+d*sin(theta)+.23*sin(7*t),h,z+d*cos(theta)-s*sin(theta)-.19*cos(t*8)]
  };
  skinGrid(32,10,pt,0xd8dfe6,silver)
 }
}
steelLeaves(322.75,386.36);
