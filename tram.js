'use strict';
// Two independent two-car sets, running clockwise on one closed spline.
const cars=[],fleet=[],stops=[],carGap=12.86;
let rideIndex=0;
const riding=()=>fleet[rideIndex];
function trainPose(d){
 const [x,z]=railPoint(d),[a,b]=railPoint(d-2),[c,e]=railPoint(d+2);
 return {x,z,angle:Math.atan2(c-a,e-b)}
}

// Distances here are relative to each platform centre. Positive lateral
// offsets always face the lake (the right side of the clockwise train).
const sidings=[
 {station:0,from:-59,to:52,spread:3.51,taper:17},
 {station:2,from:-69,to:53,spread:3.62,taper:21},
 {station:6,from:-62,to:72,spread:3.73,taper:21}
];
function railEdge(d,offset,h){
 const {x,z,angle}=trainPose(d);
 return [x-offset*cos(angle),h,z+offset*sin(angle)]
}
function turnDistance(d,c){return wrapRail(d-c+lengthRail/2)-lengthRail/2}
function pavedRail(d){
 return [[0,-36,51],[1,-15,15],[2,-20,20],[3,-18,18],[5,-13,13]].some(([i,l,r])=>{
  const gap=turnDistance(d,stops[i].centre);
  return gap>l&&gap<r
 })
}
const passingBeds=[];
function onPassingLine(x,z,r=0){
 return passingBeds.some(([X,Z])=>abs(X-x)<2.45+r&&abs(Z-z)<2.45+r)
}
function trackLinks(){
 for(const {station,from,to,spread,taper} of sidings){
  const c=stops[station].centre;
  const offset=u=>spread*grade(min(u-from,to-u)/taper);
  const point=(u,s,y)=>railEdge(c+u,s+offset(u),y);
  for(let u=from;u<to;u++){
   const [x,,z]=point(u,0,0);
   passingBeds.push([x,z]);
   const stone=pavedRail(c+u+.5);
   if(offset(u)>.11){
    const edge=(t,y)=>[railEdge(c+t,1.66,y),point(t,1.72,y)];
    ribbon([edge(u,2.581),edge(u+1,2.581)],stone?0xd5cbbc:0x759847,stone?paving:grass,false)
   }
   for(const s of [-1,1]){
    if(offset(u+.5)<.065)continue;
    const gauge=s*.78;
    for(const [h,w,H,col,m] of [[2.604,.17,.052,0x454c48,solid],[2.649,.088,.072,0xbabcb7,metal]]){
     bar(point(u,gauge,h),point(u+1,gauge,h),w,H,col,m,false)
    }
    if(abs(offset(u)-1.56)<.53){
     const a=railEdge(c+u,gauge-.19*s,2.633),b=railEdge(c+u+1,gauge-.19*s,2.633);
     bar(a,b,.089,.063,iron,metal)
    }
   }
  }
 }
}
// Sample each end of both rails on its own normal. This avoids the gaps
// between straight chords on tight bends. The active train takes the main.
function tracks(){
 const n=Math.ceil(lengthRail/1.13),step=lengthRail/n;
 let pier=0;
 for(let j=0;j<n;j++){
  const d=j*step,[x,z]=railPoint(d),[a,b]=railPoint(d+step);
  const inlet=x>400&&x<560&&z>294&&z<390;
  const wet=inlet?!landHere((x+a)/2,(z+b)/2):!landHere(x,z);
  // The bridge approaches cross the grass track at grade.
  const paved=roadCrossing(x,z)||pavedRail(d+step*.5)||(inlet&&!wet&&onWalk(x,z,.38));
  if(wet){
   link([x,z],[a,b],4.96,2.426,ivory);
   if(pier++%8===0)cyl(x,1.07,z,.82,2.18,limestone)
  }
  if(paved||wet)bar([x,2.49,z],[a,2.49,b],3.62,.19,paved?0xd4cabc:0xa09c91,paving,false);
  else{
   // Shared cross-sections keep the turf flush at the joints on a bend.
   const bank=t=>[-2.23,-1.27,1.27,2.23].map(v=>railEdge(t,v,abs(v)>2?2.389:2.585));
   const row=bank(d),next=bank(d+step),idx=[];
   for(let i=0;i<3;i++)idx.push(i,i+4,i+1,i+1,i+4,i+5);
   surface(row.concat(next).flat(),idx,0x73934a,grass,false)
  }
  for(const side of [-1,1]){
   const pt=(u,h)=>railEdge(d,-side*u,h);
   const line=(u,H,w,h,c,m)=>bar(pt(u,H),railEdge(d+step,-side*u,H),w,h,c,m,false);
   line(.78,2.603,.18,.063,0x484638,solid);
   line(.78,2.65,.087,.074,0xbcbcb5,metal);
   if(wet){
    line(2.32,2.5,.18,.28,ivory,solid);line(2.32,3.43,.075,.076,0x917757,metal);
    line(2.32,2.99,.04,.04,iron,metal);box(...pt(2.32,2.99),.068,.86,.068,iron)
   }else if(j%21===0&&!paved&&!stops.some(st=>abs(turnDistance(d,st.centre))<18)&&
     !(side===-1&&sidings.some(s=>abs(turnDistance(d,stops[s.station].centre))<76))){
    cyl(...pt(2.19,2.69),.085,.58,0x504940);
    cyl(...pt(2.19,2.95),.09,.15,cream,lightMat)
   }
  }
 }
 trackLinks()
}
// The stopping reference is the centre of the leading car, not the platform.
function stations(){
 // Locate the platform independently of the length of the rest of the loop.
 // Refine the nearest arc distance to avoid metre-wide jumps after regrading.
 for(const [x,z,name] of [[668,387,'红豆'],[949.27,469.07,'贝壳'],[1111,439.55,'孔桥'],[1240.68,579.38,'水镇'],[948.18,611.28,'中央'],[641.76,536.41,'彩虹桥'],[321.32,615.22,'春笋'],[138,391,'广场']]){
  const stride=lengthRail/(trackLine.length-1);
  let best=Infinity,centre=0;
  trackLine.forEach(([X,Z],k)=>{
   const gap=hypot(X-x,Z-z);
   if(gap<best){best=gap;centre=k*stride}
  });
  const gap=d=>{const [X,Z]=railPoint(d);return (X-x)**2+(Z-z)**2};
  for(let step=stride/2;step>.001;step/=2){
   if(gap(centre-step)<gap(centre))centre-=step;
   else if(gap(centre+step)<gap(centre))centre+=step
  }
  stops.push({name:name+'站',centre,d:wrapRail(centre+carGap/2-(name==='孔桥'?5.5:0))})
 }
 stops.sort((a,b)=>a.d-b.d)
}
const windowGeometry=(()=>{
 const p=new T.Shape(),r=.135,u=.5;
 p.moveTo(-u+r,-u);p.lineTo(u-r,-u);p.quadraticCurveTo(u,-u,u,-u+r);p.lineTo(u,u-r);
 p.quadraticCurveTo(u,u,u-r,u);p.lineTo(-u+r,u);p.quadraticCurveTo(-u,u,-u,u-r);
 p.lineTo(-u,-u+r);p.quadraticCurveTo(-u,-u,-u+r,-u);
 return new T.ShapeGeometry(p,5)
})();
const trainWindow=custom('train-glass','',`
 vec3 rr=reflect(normalize(posW-cameraPosition),N);
 vec2 pano=vec2(rr.x+.8*rr.z,rr.y);
 float foliage=texture2D(uNoise,pano*.4+.0035*posW.xz).g;
 float sky=smoothstep(-.31,.44,rr.y+.27*(foliage-.5));
 vec3 env=mix(vec3(.026,.054,.076)*(.48+foliage),uSky*.56,sky);
 float rim=smoothstep(.33,.5,abs((posW.y-4.945)));
 float fade=1.-abs(dot(N,normalize(posW-cameraPosition)));
 vec3 lit=vec3(1.,.57,.26)*(.55+.2*(posW.y-4.945));
 outgoingLight=mix(env*(.76+fade*fade)+.14*outgoingLight,lit,.93*uNight)*(1.-.38*rim);
 outgoingLight+=uGold*pow(max(dot(rr,uSun),0.),96.)*.75;
`);
// Flat end doors, blue-black rounded panes, arched silver roof and twin lamps.
function carriage(lead,id){
 const car=new T.Group();parent=car;
 const red=0xd31c22,dark=0x23272c,trim=0xbec4c5;
 shade(0,.006,0,5.2,15.9);
 box(0,.57,0,2.57,.74,11.86,dark);
 box(0,1.13,0,2.84,.96,12.22,red);
 box(0,3.02,0,2.84,.29,12.22,red);
 box(0,3.17,0,2.91,.115,12.27,0xe4e0d8,metal);
 const roof=(a,z)=>[1.46*cos(a),3.22+.5*sin(a),z];
 skinGrid(32,1,(f,t)=>roof(f*PI,(t-.5)*12.3),0xcacbc7,metal);
 for(let z of [-3.83,3.83]){
  box(0,3.72,z,1.45,.23,3.15,0x6b7478,metal);
  for(let k=-6;k<=6;k++)box(0,3.85,z+k*.205,1.36,.064,.096,0x353d43)
 }
 for(let k of [-1,1])box(k*.83,3.653,0,.16,.17,11.22,slate);
 for(let s of [-1,1]){
  const outer=lead?s>0:s<0;
  // Side frames. The cab is open on the inside of the one-sided panes.
  stamp(quad,solid,red,1.416*s,2.24,0,12.23,1.36,1,s*PI/2,false);
  for(let j=0;j<8;j++){
   const z=lead?[-5.35,-4.01,-1.39,.034,1.46,2.88,4.15,5.46][j]:-[-5.35,-4.01,-1.39,.034,1.46,2.88,4.15,5.46][j];
   const w=j<2?1.22:j>5?.89:1.31;
   stamp(windowGeometry,solid,0x272627,s*1.427,2.263,z,w,1.283,1,s*PI/2,false);
   stamp(windowGeometry,trainWindow,0x1d3946,s*1.439,2.263,z,w-.094,1.18,1,s*PI/2,false)
  }
  // Interior window reveals and a laminated timber sill.
  for(const z of [-.675,.745,2.173]){
   box(s*1.386,2.24,z,.099,1.31,.089,0x49352d);
   box(s*1.334,2.24,z,.016,1.31,.028,0x9c7959,metal)
  }
  box(s*1.339,1.626,0,.23,.067,10.2,0x815137);
  box(s*1.367,2.862,0,.144,.073,10.2,0x71564b);
  for(let k of [-1,1]){
   const z=(lead?-1:1)*2.713+k*.305;
   box(1.423*s,1.93,z,.04,2.36,.589,0xb41319);
   stamp(windowGeometry,trainWindow,0x283c46,s*1.46,2.196,z,.327,.97,1,s*PI/2,false);
   box(1.453*s,1.36,z,.024,.045,.26,trim)
  }
  for(let z of [-4.57,-3.3,3.3,4.57]){
   rod([s*.68,.39,z],[s*.95,.39,z],.393,.393,0x28303a,solid,cylinder);
   rod([s*.95,.39,z],[s*1.06,.39,z],.246,.246,0x626360,metal,cylinder)
  }
  box(s*1.19,.45,0,.18,.48,10.83,0x2d3438);
  for(let z of [-4,3.96])box(s*1.145,.44,z,.37,.33,1.79,iron);
  textPanel('练 秋 湖    0'+(id+1),s*1.443,1.11,1.21,1.73,.32,s*PI/2,null);
  const f=s*6.115;
  skinGrid(32,1,(u,v)=>{let [x,y,z]=roof(PI*u,f);return [x,mix(3.205,y,v),z]},trim,metal);
  if(!outer){
   box(0,2.3,f,2.57,1.56,.095,red);box(0,1.88,s*6.29,2.47,2.98,.4,0x32343c);
   for(let j=0;j<4;j++)box(0,1.89,s*(6.135+j*.092),2.59,3.05,.037,0x56545a);
   continue
  }
  stamp(quad,solid,red,0,2.235,f,2.846,1.51,1,s>0?0:PI,false);
  for(let k of [-1,1]){
   box(k*.338,2.29,f,.093,1.39,.093,red);
   box(k*1.356,2.29,f,.116,1.49,.113,red);
   stamp(windowGeometry,solid,0x202125,k*.846,2.24,f+s*.02,.886,1.306,1,s>0?0:PI,false);
   stamp(windowGeometry,trainWindow,0x14374a,k*.846,2.24,f+s*.031,.825,1.23,1,s>0?0:PI,false);
   box(k*.988,1.217,f+s*.06,.448,.257,.146,dark);
   box(k*.988,1.217,f+s*.14,.347,.151,.074,lead?0xffeda1:0xf61817,lightMat);
   ball(k*.856,3.283,f+s*.04,.089,.089,.056,cream,lightMat);
   rod([k*1.18,1.6,f+s*.069],[k*.696,2.16,f+s*.07],.019,.022,iron);
   rod([k*.63,1.014,f+s*.089],[k*.47,.65,f+s*.14],.041,.041,iron)
  }
  stamp(windowGeometry,trainWindow,0x1b3547,0,2.3,f+s*.03,.48,1.08,1,s>0?0:PI,false);
  box(0,.55,f+s*.17,.74,.37,.39,iron);
  box(0,.189,f,2.76,.27,.22,0x3b3b3e);
  textPanel('0'+(id+1),0,3.343,f+s*.026,.71,.327,s>0?0:PI,'#1f2528');
  if(lead){
   box(0,1.61,5.72,2.72,.11,.72,0x54493d);
   box(.71,1.741,5.93,1.08,.18,.43,iron);
   for(let k=-2;k<=2;k++)box(.71+k*.18,1.845,5.86,.088,.03,.088,k===2?0xe84124:cream,lightMat)
  }
 }
 scene.add(car);parent=scene;cars.push(car);return car
}
function train(id,distance){
 const idx=stops.findIndex(stop=>stop.d>distance);
 fleet.push({id,distance,speed:10,hold:0,idx:idx<0?0:idx,cars:[carriage(true,id),carriage(false,id)]})
}
function moveTrain(dt){
 for(const t of fleet){
  if(t.hold>0){
   t.hold=max(0,t.hold-dt);
   if(!t.hold)t.idx=(t.idx+1)%stops.length
  }else{
   const left=wrapRail(stops[t.idx].d-t.distance);
   t.speed=min(12.1,t.speed+2.24*dt,sqrt(4.92*left),dt?railTrafficLimit(t):Infinity);
   if(left<max(.008,t.speed*dt)){
    t.distance=stops[t.idx].d;t.speed=0;t.hold=3.35
   }else t.distance=wrapRail(t.distance+t.speed*dt)
  }
  for(let i=0;i<2;i++){
   const d=t.distance-carGap*i,[a,b]=railPoint(d-4.57),[x,z]=railPoint(d+4.57);
   t.cars[i].position.set((x+a)/2,2.686,(z+b)/2);
   t.cars[i].rotation.y=Math.atan2(x-a,z-b)
  }
 }
}
stations();tracks();train(0,578);train(1,lengthRail*.5+578);moveTrain(0);
