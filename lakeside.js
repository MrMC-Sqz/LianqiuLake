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
function rimHall(id,x,z,plan,h){
 plots[id]=plan;
 footprints.push({poly:plan,col:'#eff4f0'});
 polyBlock(plan,0,h);
 shapeFloor(plan,2.33,0xcdbda3,paving);
 outline(plan,1.05,.36,2.36,0x91867a);
 outline(plan,2.26,.54,.23,ivory)
}
// H6. The lower glass and scalloped white panels share the same spherical radius.
function pavilion(){
 const x=1031,z=520,R=17.8,cy=1.72;
 const shape=(a,t,offset=0)=>[x+(R+offset)*cos(a)*cos(t),cy+(R+offset)*sin(t),z+(R+offset)*sin(a)*cos(t)];
 const hem=a=>.12+.563*(.5+.5*cos(2*(a-.64)))**.41+.068*cos(a-.6);
 const crown=PI*.5;
 link([1000,520],[1018,520],8.3,2.44,limestone,paving);
 const plaza=Array.from({length:96},(_,i)=>[x+20.27*cos(i*TAU/96),z+20.27*sin(i*TAU/96)]);
 shapeFloor(plaza,2.43,0xdfcca7,paving);
 outline(plaza,1.06,.38,2.56,0xb9a992);
 outline(plaza,2.37,.48,.19,ivory);
 outline(plaza,2.13,.46,.073,cream,trimLight);
 for(let i=0;i<96;i++){
  const pt=(j,y,r)=>[x+r*cos(TAU*j/96),y,z+r*sin(TAU*j/96)];
  if(abs(i-48)<4)continue;
  rod(pt(i,2.45,20.18),pt(i,3.32,20.18),.035,.035,bronze);
  bar(pt(i,3.32,20.18),pt(i+1,3.32,20.18),.035,.048,bronze)
 }
 rimHall('H6',x,z,Array.from({length:96},(_,i)=>[x+R*cos(TAU*i/96),z+R*sin(TAU*i/96)]),cy+R);
 // The glazing tilts in with the dome, edged by a projecting shell and sun fins.
 skinGrid(144,27,(u,v)=>shape(u*TAU,mix(.038,hem(u*TAU)+.1,v),-.27),0x42708a,lakeGlass);
 skinGrid(192,35,(u,v)=>shape(TAU*u,mix(hem(TAU*u),crown,v)),porcelain,metal);
 skinGrid(192,2,(u,v)=>shape(TAU*u,hem(TAU*u),mix(-.32,.01,v)),ivory,solid);
 for(let i=0;i<96;i++){
  const a=i*TAU/96,k=hem(a);
  seam(t=>shape(a,mix(.039,k,t),-.14),7,.088,0xb1afa5);
  if(!(i%3)){
   seam(t=>shape(a,mix(k+.01,1.28,t),.012),19,.012,0xa8b1b3);
   seam(t=>shape(a,mix(.043,k,t),-.05),7,.034,cream,trimLight)
  }
 }
 for(const a of [.06,.298,.531])seam(t=>shape(t*TAU,a,-.225),140,.047,iron);
 seam(t=>shape(t*TAU,hem(t*TAU)+.009,.016),190,.11,ivory);
 seam(t=>shape(t*TAU,hem(t*TAU)-.008,-.045),190,.043,cream,trimLight);
 for(let f of [.23,.46,.68])seam(t=>shape(TAU*t,mix(hem(TAU*t),1.57,f),.009),140,.015,0xb7babb);
 // Parallel slots cut across the convex crown. Their lengths follow its circular plan.
 for(let i=-9;i<=9;i++){
  const u=i*.86,v=sqrt(1-(i/10)**2)*9.35;
  const pt=(t,d=0)=>{
   const a=mix(-v,v,t),b=u+d;
   return [x+a*.83-b*.558,cy+sqrt((R+.044)**2-a*a-b*b),z+a*.558+b*.83]
  };
  skinGrid(28,1,(t,f)=>pt(t,(f-.5)*.42),0x374b58,lakeGlass);
  seam(t=>pt(t,.24),26,.037,ivory)
 }
}
// G24. Sweep a round section along a slightly bowed axis, close the ends with half spheres.
// On each side a rounded rectangular opening is trimmed out of the cladding itself.
function beanHall(){
 const x=517,z=423,axis=.55,R=8.05,L=16.7,cy=8.05;
 function world(u,y,v){
  const bow=1.66-.0049*u*u;
  return [x+u*cos(axis)-(v+bow)*sin(axis),y,z+u*sin(axis)+(v+bow)*cos(axis)]
 }
 // u is distance along the centre line with spherical extension at both ends.
 function skin(u,a,d=0){
  const e=max(0,abs(u)-L),r=sqrt(max(0,R*R-e*e));
  return world(u,cy+(r+d)*sin(a),(r+d)*cos(a))
 }
 const plan=Array.from({length:96},(_,j)=>{
  const t=j*TAU/96;
  const [X,,Z]=world((cos(t)<0?-L:L)+cos(t)*R,0,R*sin(t));
  return [X,Z]
 });
 rimHall('G24',x,z,plan,cy+R);
 const garden=plan.map(([u,v])=>[x+(u-x)*1.07,z+(v-z)*1.17]);
 shapeFloor(garden,1.03,0x80964a,grass);
 outline(garden,.28,1.36,1.22,0x9d8c75,paving);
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
 const hole=u=>.657*sqrt(max(0,1-(max(0,abs(u)-16.35)/5.55)**2));
 // Recessed glazed eye follows the bend of the white shell.
 const lens=(t,r,d)=>skin(13.22*r*cos(t),1.96+.28*r*sin(t),d);
 skinGrid(88,12,(s,t)=>lens(TAU*s,t,.094),0x42545e,lakeGlass);
 for(let k of [-1,1])seam(t=>lens(TAU*t,1+k*.034,.112),100,.104,k>0?porcelain:frameGrey);
 for(let i=-6;i<=6;i++){
  const k=i/7,extent=.28*sqrt(1-k*k);
  seam(v=>skin(13.22*k,1.96+extent*(2*v-1),.117),10,.042,frameGrey)
 }
 for(let side of [0,PI]){
  const cover=(f,v,d=0)=>{const u=mix(-L-R,L+R,f),h=hole(u);return skin(u,side+mix(h,PI-h,v),d)};
  skinGrid(190,42,cover,porcelain,metal);
  const glassPoint=(u,v,d=0)=>skin(u,side+hole(u)*v,d);
  skinGrid(126,24,(f,v)=>glassPoint(mix(-21.9,21.9,f),2*v-1,-.085),0x366276,lakeGlass);
  for(let j=-10;j<=10;j++){
   const u=j*2.04;
   seam(t=>glassPoint(u,t*2-1,.002),18,.056,0x849397);
   if(j%2===0)seam(t=>cover(.5+u/(2*(L+R)),t,.008),33,.014,0xb0b9bd)
  }
  for(let k of [-1,1]){
   const at=t=>glassPoint(mix(-21.9,21.9,-.5*cos(PI*t)+.5),k,.02);
   seam(at,108,.197,ivory);
   seam(t=>glassPoint(mix(-21.84,21.84,-.5*cos(PI*t)+.5),k*.954,-.015),108,.087,iron);
   seam(t=>skin(mix(-21,21,t),side+k*.325,-.043),84,.051,frameGrey)
  }
  for(let v of [.18,.36,.55,.74,.9])seam(t=>cover(t,v,.009),130,.014,0xabb4b9);
  seam(t=>skin(mix(-21.87,21.87,t),side,.001),116,.13,0x5d6b6e);
  seam(t=>skin(mix(-21.73,21.73,t),side+.024,-.024),116,.037,cream,trimLight)
 }
}
