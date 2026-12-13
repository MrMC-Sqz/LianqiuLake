'use strict';
// Two independent envelopes. Parametric surfaces preserve curvature at street level.
const porcelain=0xf3f4f0,frameGrey=0x75858b;
const lakeGlass=custom('lake-glass','',`
 vec3 ray=normalize(posW-cameraPosition), refl=reflect(ray,N);
 float h=smoothstep(-.45,.6,refl.y);
 float clouds=texture2D(uNoise,refl.xz*.67).g;
 vec3 env=mix(vec3(.015,.054,.065),uSky*(.48+.45*clouds),h);
 float fr=pow(1.-abs(dot(N,ray)),3.);
 float blind=.18+.46*texture2D(uNoise,vec2(floor(posW.x*.38),floor(posW.z*.38))*.11).r;
 float glow=1.-smoothstep(.34,.49,abs(fract((posW.y-2.1)*.222)-.5));
 vec3 inside=vec3(1.,.65,.31)*uNight*blind*(.32+.68*glow);
 outgoingLight=inside+env*(.47+.38*fr)+.16*outgoingLight+uGold*pow(max(dot(refl,uSun),0.),120.)*.9;
`);
function skinGrid(n,m,fn,color,mat){
 const xyz=[],indices=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  xyz.push(...fn(i/n,j/m));
  if(i*j===0)continue;
  const k=j*(n+1)+i;
  indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 return surface(xyz,indices,color,mat)
}
function seam(fn,n,w,c,mat=metal){
 for(let i=0;i<n;i++)rod(fn(i/n),fn((i+1)/n),w,w,c,mat,cylinder,false)
}
// H6 has a low landward soffit. Its tilted rim rises over the water.
// The roof, fins and curtain wall share a rounded three-cornered plan.
function pavilion(){
 const x=1031,z=520,az=.22,deck=2.43;
 function local(u,h,v){return [x+u*cos(az)-v*sin(az),h,z+u*sin(az)+v*cos(az)]}
 const span=a=>17.43*(1+.062*cos(3*a-.23)-.016*cos(6*a));
 function roof(a,r=1,d=0){
  const w=span(a)*r,u=w*cos(a),v=w*sin(a);
  return local(u,10.63+4.94*r*cos(a)+7.61*(1-r*r)+.67*(r*r-r**14)+d,v*.944)
 }
 function glassAt(a,t,offset=0){
  const reach=span(a)-2.31+.22*(1-t)**3+1.85*t**4+offset;
  return local(reach*cos(a),mix(deck,roof(a)[1]-.31,t),.944*reach*sin(a))
 }
 const plan=(fn)=>Array.from({length:128},(_,j)=>{
  const [X,,Z]=fn(j*TAU/128);
  return [X,Z]
 });
 const plaza=plan(a=>local(20.35*cos(a),0,19.3*sin(a)));
 link([1000,520],[1019,520],7.16,2.44,limestone,paving);
 shapeFloor(plaza,deck,0xd2cfc1,paving);
 for(const [k,h,w,d,c] of [[.968,.366,.19,.993,0x26373b],[1,2.27,.27,.31,porcelain],[1,2.105,.102,.042,cream]])
  outline(plaza.map(([u,v])=>[x+(u-x)*k,z+(v-z)*k]),h,w,d,c,c===cream?trimLight:solid);
 // Recess the waterline below a chamfered stone skirt.
 skinGrid(128,3,(u,v)=>{
  const k=.966+.033*v;
  return local(k*20.35*cos(TAU*u),.841+1.302*v,k*19.3*sin(TAU*u))
 },0x9faaa9,solid);
 shapeFloor(plaza,2.12,frameGrey);
 const walls=plan(a=>glassAt(a,0));
 plots.H6=walls;footprints.push({poly:walls,col:'#eceae0'});polyBlock(walls,0,19);
 skinGrid(144,17,(u,t)=>glassAt(u*TAU,t),0x217794,lakeGlass);
 skinGrid(180,38,(u,r)=>roof(TAU*u,r),porcelain,metal);
 skinGrid(180,2,(u,r)=>roof(TAU*u,1,-r*.34),ivory,solid);
 skinGrid(180,2,(u,r)=>roof(TAU*u,1-r*.065,-.34),0xced3cf,solid);
 for(let i=0;i<72;i++){
  const a=i*TAU/72;
  // The white blade curls back into the plinth and splays up to the lip.
  const fin=t=>glassAt(a,t,.48+.916*(1-t)**12-.11*t);
  const inner=t=>glassAt(a,t,.019);
  const p=[],idx=[];
  for(let j=0;j<=14;j++){
   const k=p.length/3;
   p.push(...inner(j/14),...fin(j/14));
   if(j)idx.push(k-2,k-1,k,k,k-1,k+1)
  }
  surface(p,idx,0xd5dfe0);
  for(let j=0;j<14;j++)bar(fin(j/14),fin((j+1)/14),.133,.137,porcelain);
  if(i%3===0)bar(fin(0),fin(.032),.14,.19,cream,trimLight);
  if(i%2===0)seam(t=>roof(a,.06+.94*t,.006),23,.014,0xb7b7b4)
 }
 for(const v of [.03,.19,.5,.78,.98])seam(t=>glassAt(TAU*t,v,.045),144,.054,0x46616d);
 for(let j=1;j<=13;j++)seam(t=>roof(TAU*t,j/14,.008),144,.018,0xb2b8b7);
 seam(t=>roof(TAU*t,1,-.26),180,.052,cream,trimLight);
 // A bank of parallel flush vents follows the sloping shell on both flanks.
 for(const side of [-1,1])for(let i=0;i<9;i++){
  const v=side*(3.4+.805*i),extent=5.26-.037*(i-3)**2;
  const pane=(t,q)=>{
   const u=mix(-extent,extent,t)+1.84,V=v+(q-.5)*.318,a=Math.atan2(V,u);
   return roof(a,hypot(u,V)/span(a),.044)
  };
  skinGrid(20,1,pane,0x435761,metal);
  seam(t=>pane(t,1),20,.059,porcelain)
 }
}

// G24 is swept around an arc. Its inner and outer edges have different
// lengths. Each end continues on the local tangent into a rounded cap.
function beanHall(){
 const x=517,z=423,axis=.55,R=10.1,L=10.75,cy=8.81,bend=24.6;
 function world(u,y,v){
  const k=clamp(u,-L,L),a=k/bend;
  const U=(bend+v)*sin(a)+(u-k)*cos(a);
  const V=(bend+v)*cos(a)-bend+2.15-(u-k)*sin(a);
  return [x+U*cos(axis)-V*sin(axis),y,z+U*sin(axis)+V*cos(axis)]
 }
 function skin(u,a,d=0){
  const e=max(0,abs(u)-L),r=sqrt(max(0,R*R-e*e));
  return world(u,cy+(r+d)*sin(a),(r+d)*cos(a))
 }
 const plan=Array.from({length:144},(_,j)=>{
  const t=j*TAU/144,u=(L+R)*cos(t);
  const [X,,Z]=skin(u,t<PI?0:PI);
  return [X,Z]
 });
 plots.G24=plan;
 footprints.push({poly:plan,col:'#eef1ec'});
 polyBlock(plan,0,cy+R);
 // The projecting walkway lands on a curved forecourt, not on the lawn.
 link([520,422],[530.25,413.9],5.8,2.511,0xb7a886,paving);
 avenue([[530.25,413.9],[536.14,408.91],[541.52,406.36],[545.18,406.59],[549.04,411.95]],5.88);
 // A copper-coloured fan at the end of the short footbridge.
 const fan=Array.from({length:40},(_,i)=>[530.25+3.04*cos(i*TAU/40),413.9+3.04*sin(i*TAU/40)]);
 shapeFloor(fan,2.53,0xd9963d);
 outline(fan.map(([x,z])=>[530.25+(x-530.25)*.57,413.9+(z-413.9)*.57]),2.532,.049,.009,0xa97030,metal);
 outline(fan,2.497,.079,.084,0xd3a653,metal);
 for(let i=0;i<20;i++){
  const a=TAU*i/20;
  bar([530.25+1.75*cos(a),2.536,413.9+1.75*sin(a)],[530.25+3.02*cos(a),2.536,413.9+3.02*sin(a)],.024,.016,bronze)
 }
 const windowEnd=15.72;
 const hole=u=>.702*sqrt(max(0,1-(max(0,abs(u)-10.21)/5.51)**2));
 // The aperture is smaller towards the concave side of the bean.
 const lens=(t,r,d)=>skin(9.25*r*cos(t),2.011+.211*r*sin(t),d);
 skinGrid(96,10,(s,t)=>lens(TAU*s,t,.098),0x3b5864,lakeGlass);
 for(let k of [-1,1])seam(t=>lens(TAU*t,1+k*.048,.126),100,.134,k>0?porcelain:frameGrey);
 for(let i=-6;i<=6;i++){
  const k=i/7,extent=.211*sqrt(1-k*k);
  seam(v=>skin(9.25*k,2.011+extent*(2*v-1),.116),10,.042,frameGrey)
 }
 // Align the seams along the sweep. The glass is recessed behind a rolled
 // reveal, with the envelope returning continuously around the two ends.
 const cap=t=>(L+R)*sin((t-.5)*PI);
 const limit=t=>windowEnd*sin((t-.5)*PI);
 for(const side of [0,PI]){
  const cover=(f,v,d=0)=>{
   const u=cap(f),h=hole(u);
   return skin(u,side+mix(h,PI-h,v),d)
  };
  skinGrid(188,34,cover,porcelain,metal);
  const pane=(u,v,d=0)=>skin(u,side+hole(u)*v,d);
  skinGrid(114,22,(f,v)=>pane(limit(f),2*v-1,-.106),0x355f6f,lakeGlass);
  for(let j=-10;j<=10;j++){
   const u=j*1.519;
   seam(t=>pane(u,t*2-1,-.047),14,.056,0x869496);
   seam(t=>skin(u,side+mix(hole(u),PI-hole(u),t),.012),25,.013,0xbac2c0)
  }
  for(const k of [-1,1]){
   skinGrid(110,2,(t,q)=>pane(limit(t),k,mix(-.123,.031,q)),0xdedfdc,solid);
   seam(t=>pane(limit(t),k,.01),130,.153,porcelain);
   seam(t=>pane(limit(t)*.998,k*.973,-.051),112,.092,frameGrey);
   seam(t=>pane(limit(t),k*.46,-.049),104,.055,0x809292)
  }
  for(let v of [.116,.25,.4,.56,.72,.858])seam(t=>cover(t,v,.009),120,.014,0xb4babb);
  seam(t=>pane(limit(t),0,-.019),116,.117,0x5b6d70);
  seam(t=>pane(limit(t),.037,-.061),112,.046,cream,trimLight)
 }
}
