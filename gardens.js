'use strict';
const trunk=new T.CylinderGeometry(.49,1,1,7),bushGeom=new T.IcosahedronGeometry(1,1);
const foliage=[0x77872d,0x799540,0x8c9d31,0xb1b13c,0x527c3e,0x466827,0x466c39,0xa5a32b,0xd69825,0xd76328];
function aboveBridge(x,z,margin=0){
 const b=crossings[2];
 return z>=b.first-margin&&z<=b.last+margin&&abs(x-b.atZ(z).x)<b.w/2+margin
}
// The shores have small groups of young, staked trees and long clear
// sight lines. Inland courts carry fuller crowns and a taller second layer.
function tree(x,z,height=7.8,tone=pick(foliage),far=false,forced=''){
 const choose=plantRandom(Math.round(10933*x+2663*z));
 const y=hillAt(x,z)+.012,zone=regionAt(x,z);
 const island=x>352&&x<456&&z>489&&z<578;
 if(far&&abs(x-1249)<18&&abs(z-362)<15)return;
 if(!far&&!forced&&(island||(x>407&&x<515&&z>320&&z<415)||hypot(x-1031,z-520)<24.4))return;
 const woodland=zone==='E'||(zone==='F'&&z<348);
 const rail=!far&&nearTrack(x,z,13.8);
 const waterside=!far&&x>171&&z>382&&z<647&&
  (!landHere(x+14,z)||!landHere(x-14,z)||!landHere(x,z-14)||!landHere(x,z+14));
 const k=choose(),flower=[0xdb9e9a,0xeba7a3,0xe8c5c4,0xddadbb].includes(tone);
 let kind=forced||(flower?'blossom':far?(k<.34?'conifer':'laurel')
  :waterside?(zone==='B'&&k<.32?'willow':k<.28?'spreading':k<.42?'laurel':k<.66?'sapling':'avenue')
  :rail?(k<.58?'avenue':k<.85?'spreading':'laurel')
  :woodland?(k<.17?'conifer':k<.53?'laurel':k<.86?'spreading':'avenue')
  :k<.21?'laurel':k<.48?'spreading':k<.94?'avenue':'conifer');
 const h=forced||far?height:woodland&&!rail?height*1.16:
  waterside||rail?min(height,choose(6.5,9.81)):height;
 const wide=choose(.828,1.099),width=h*wide*species[kind].width;
 if(!far){
  if(onWalk(x,z,.82)||gardenClear(x,z,width*.53)||aboveBridge(x,z,width)||westPromenade(x,z,width*.42)||onPassingLine(x,z,width*.5)||inStation(x,z,width*.94)||onStationPath(x,z,.86))return;
  if(!forced&&treePlan.some(([u,v,r])=>abs(x-u)<5&&abs(z-v)<5&&hypot(x-u,z-v)<(r+width)*(woodland?.547:.82)))return;
  treePlan.push([x,z,width]);block(x,z,.34,.34,y-.22,y+h*.67);
  shade(x,y,z,width*3.21);
  shade(x,y+.023,z,width*.93);
  if((waterside||rail||forced)&&h>4.46&&h<10.28&&choose()<.77&&kind!=='conifer'){
   const H=min(2.19,h*.315),r=H*.434;
   if(!onWalk(x,z,1.3)){
    const ring=[];
    for(let i=0;i<=12;i++){
     const a=TAU*i/12;
     const at=l=>{
      const u=x+l*cos(a),v=z+l*sin(a);
      return [u,hillAt(u,v)+.022,v]
     };
     ring.push([at(.07),at(r*.887)])
    }
    ribbon(ring,0x877457,solid,false)
   }
   for(let j=0;j<3;j++){
    const a=x+TAU*j/3,u=x+r*cos(a),v=z+r*sin(a);
    rod([u,hillAt(u,v),v],[x+.075*cos(a),y+H+.15,z+.075*sin(a)],.064,.066,0x867354,solid,trunk,false)
   }
   cyl(x,y+H,z,.152,.097,0x43382c)
  }
 }
 plantModel(kind,x,y,z,h,wide,choose(0,TAU),choose(.855,1.164));
 return true
}
function shrub(x,z,r,color){
 if(gardenClear(x,z,r)||inStation(x,z,r)||aboveBridge(x,z,r)||onPassingLine(x,z,r))return;
 if(onWalk(x,z,r*.81))return;
 const y=hillAt(x,z),height=r*rnd(.55,.96);
 stamp(crown,leaves,tint(color,1.4),x,y-.04,z,r,height,r*.91,rnd(0,PI),false);
 shade(x,y,z,r*3.3)
}
function flowers(x,z,r){
 if(gardenClear(x,z,r)||inStation(x,z,r)||aboveBridge(x,z,r)||onPassingLine(x,z,r))return;
 if(onWalk(x,z,r*.81))return;
 const tone=pick([0xffe99a,0xe99998,0xe0442f,0xffb538,0xefe0db]);
 flowerPlan.push([x,z,r]);shrub(x,z,r,0x628733);
 for(let j=0;j<15;j++){
  const a=rnd(0,TAU),distance=rnd(0,r*.9),height=hillAt(x,z)+r*(1.05+.24*sin(j))-distance*.39;
  const X=x+cos(a)*distance,Z=z+sin(a)*distance;
  rod([X,hillAt(X,Z)-.06,Z],[X,height,Z],.016,.016,0x5e7927,solid,unit,false);
  stamp(low,solid,tone,X,height,Z,.096,.072,.098,0,false)
 }
}
function gardens(){
 const free=(x,z,r)=>!westPromenade(x,z,r)&&!onPassingLine(x,z,r)&&!(x>211&&x<230&&z>552&&z<616)&&landHere(x,z)&&!nearTrack(x,z,r+1.83)&&!obstructed(x,hillAt(x,z)+1.7,z,r)&&!(z<448&&x>937&&x<1254)&&!(abs(crossings[1].atZ(z).x-x)<6.5)&&!aboveBridge(x,z,r)&&!(abs(x-crossings[0].atZ(z).x)<5.6&&abs(z-494)<46);
 const onPath=(x,z)=>streets.some(([a,b,w])=>x>=min(a[0],b[0])-w&&x<=max(a[0],b[0])+w&&z>=min(a[1],b[1])-w&&z<=max(a[1],b[1])+w&&distToSegment(x,z,a,b)<w*.57);
 for(const [a,b,w] of streets){
  const len=hypot(b[0]-a[0],b[1]-a[1]);
  if(len<7)continue;
  let u=(b[0]-a[0])/len,v=(b[1]-a[1])/len;
  for(let i=4;i<len;i+=12){
   const X=a[0]+i*u,Z=a[1]+i*v;
   if(rnd()<.58&&free(X,Z,1.35)&&abs(X-969)>5&&abs(X-moonX(Z))>5&&!(X>624&&X<640&&Z>398&&Z<479)&&!nearTrack(X+v*1.65,Z-u*1.65,3.08)){
    const px=X+v*(w*.5+.43),pz=Z-u*(w*.5+.43);
    if(landHere(px,pz)&&!nearTrack(px,pz,3.08)&&!onPath(px,pz)&&!obstructed(px,hillAt(px,pz)+1,pz,1.24)&&!(abs(px-courtX)<48&&abs(pz-courtZ)<40))lamp(px,pz)
   }
   for(let side of [-1,1]){
    const x=X+side*v*(w*.5+2.44),z=Z-side*u*(w*.5+2.44);
    if(!free(x,z,2.3)||onPath(x,z)||rnd()<.21)continue;
    tree(x,z,rnd(5.55,10.55));
    if(rnd()<.24)flowers(x+v*.7,z-u*.7,.75);
    else if(rnd()<.5)shrub(x,z,1.23,0x678143)
   }
  }
 }
 for(let i=0;i<2640;i++){
  let x=rnd(104,1555),z=rnd(263,746);
  if(x-z>888||!free(x,z,3.7)||onPath(x,z))continue;
  tree(x,z,rnd(6.3,13.3),pick(foliage.slice(0,x<403?7:10)))
 }
 for(let x=75;x<1588;x+=10){
  for(let j=0;j<2;j++)for(let s of [-1,1]){
   const z=s>0?rnd(786,822):max(218,x-879)-rnd(3,24);
   tree(x+rnd(-6,6),z,rnd(9,20),pick(foliage.slice(0,7)),true)
  }
 }
 for(let z=209;z<792;z+=7)tree(rnd(29,54),z,rnd(9,19),pick(foliage.slice(0,7)),true);
 for(let [x,z] of [[1084,562],[1038,596],[1001,555],[684,474],[915,544],[708,546],[611,476.4],[986,602],[977,551],[934,615]]){
  if(free(x,z,2)&&hillAt(x,z)<ground+.07&&!nearDrive(x,z,1.4))bench(x,z)
 }
}
gardens();
function marker(x,z,label,rot=0){
 const s=cos(rot),y=hillAt(x,z)-ground;
 box(x,y+3.28,z,5.96,1.67,.54,0x34413c);
 box(x,y+4.15,z,6.16,.11,.68,gilt);
 box(x,y+2.53,z,6.29,.26,.89,limestone);
 textPanel(label,x,y+3.49,z+s*.278,5.18,.85,rot,null);
 textPanel('LIANQIU  LAKE   /   SHANGHAI',x,y+2.95,z+s*.278,3.72,.37,rot,null);
 block(x,z,6.3,.87,0,y+4.31)
}
marker(980,615,'华为练秋湖研发中心',PI);
marker(626.5,476.8,'练秋湖  ·  北岸');
marker(1082,631,'练秋湖  ·  南岸',PI);
marker(1259,542,'水镇  ·  B 区',PI);
const birds=[];
function flock(){
 const wing=new T.BufferGeometry();
 wing.setAttribute('position',new T.Float32BufferAttribute([0,0,-.19,.47,.13,-.12,1,0,.22,.41,.06,.12,0,.05,.24],3));
 wing.setIndex([0,1,3,1,2,3,0,3,4]);
 const f=new T.MeshBasicMaterial({color:0x283446,side:T.DoubleSide});
 for(let i=0;i<11;i++){
  const pair=new T.Group();scene.add(pair);
  for(let s of [-1,1]){
   let m=new T.Mesh(wing,f);m.scale.x=s;pair.add(m)
  }
  birds.push(pair)
 }
}
flock();
function flyBirds(t){
 birds.forEach((b,i)=>{
  const a=.073*t-i*.05;
  b.position.set(92*cos(a)+1073,22+sin(a*3)*3+sin(i*59)*2,43*sin(a)+536+4*cos(i*31));
  b.rotation.y=PI-a;
  const spread=.18+.4*sin(t*5+i*.32)*max(0,sin(t*1.3+i));
  b.children[0].rotation.z=-spread;b.children[1].rotation.z=spread
 })
}

// A single additive draw for the lantern halos, plus soft pools on the pavement.
function warmGlow(billboard){
 const m=new T.ShaderMaterial({
  uniforms:{uNight:night},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`varying vec2 at;
  void main(){
   at=uv*2.-1.;
   vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   ${billboard?'center.xy+=position.xy*3.75;center.z+=.21;':'center=modelViewMatrix*instanceMatrix*vec4(position,1.);'}
   gl_Position=projectionMatrix*center;
  }`,
  fragmentShader:`varying vec2 at;
   uniform float uNight;
   void main(){
    float r=length(at);
    float value=${billboard?'exp(-r*4.6)*.92':'max(0.,1.-r)*max(0.,1.-r)*.5'};
    gl_FragColor=vec4(1.,.61,.22,value*uNight);
   }`
 });
 for(const [x,y,z] of warmLights){
  if(billboard)stamp(quad,m,0xffffff,x,y,z,1,1,1,0,false);
  else if(landHere(x,z)&&flatLand(x,z,2))stamp(quad,m,0xffffff,x,hillAt(x,z)+.081,z,7.5,7.5,1,flatQ,false)
 }
}
warmGlow(true);warmGlow(false);

// An upper court with an inset lawn, a reflecting pool and blossom trees.
function terraceGarden(){
 const y=summitY;
 for(let u of [1103,1136]){
  for(let v of [375,382,389,396,403]){
   const [x,z]=summitPoint(u,v);
   cyl(x,y+.23,z,.91,.56,0x988c76);
   plantModel('blossom',x,y+.45,z,4.1+.34*sin(v),.93,u+v,1)
  }
 }
 for(let [x,z,w,d] of [[1051,410,9,2.6],[1189,422,30,3],[1007,400,15,2]]){
  for(let i=-w*.46;i<w*.47;i+=1.67){
   const h=hillAt(x+i,z);box(x+i,h+.23,z,1.73,1.17,d,0x50682d,grass);
   stamp(crown,leaves,0x7a942e,x+i,h+.92,z,1.25,.56,d*.58)
  }
 }
 // The formal garden continues over the colonnade above the rail line.
 for(let x of [1086,1099.5,1112.7,1126.3,1139.5,1153])for(let z of [421.2,430.9]){
  // Leave the glazed escalator enclosure clear along the roof garden.
  if(x===1112.7&&z>426)z=430.03;
  const y=hillY,w=9.6,d=z>426?(x===1112.7?6.76:8.3):4.33;
  box(x,y+.19,z,w,.31,d,0x82994f,grass);
  for(let s of [-1,1]){
   box(x+s*w*.46,y+.57,z,.79,.57,d,0x496333,grass);
   box(x,y+.57,z+s*d*.455,w,.57,.71,0x566832,grass)
  }
  for(let s of [-2,2]){
   const X=x+s;
   cyl(X,y+.64,z,.46,.91,0xb79668);
   plantModel('blossom',X,y+.96,z,3.32+.24*cos(X),.845,X+z,.96)
  }
 }
 localFrame=courtFrames.A2;
 for(let x of [1110.6,1128.4])for(let z of [393.5,402.5]){
  cyl(x,y+.26,z,.86,.4,ivory);cyl(x,y+.72,z,.16,.76,bronze);
  ball(x,y+1.26,z,.36,.36,.36,cream,lightMat)
 }
 const tr=[[1119.5,373],[1129,388],[1110,388]];
 shapeFloor(tr,y+.19,0x779748,grass);outline(tr,y+.2,.46,.29,ivory);
 localFrame=null;
 for(let x of [1072,1167]){
  for(let z of [302,322,378,392,405])if(!obstructed(x,hillAt(x,z)+2,z,2.7))tree(x,z,6.5,pick(foliage))
 }
 for(const [x,z] of [[1004,346],[1031,302],[1102,306],[1146,325],[1059,372],[1206,350],[1188,364],[1054,410],[1048,410],[1024,403],[994,345]]){
  if(!obstructed(x,hillAt(x,z)+2,z,1.81))tree(x,z,rnd(5,8.5))
 }
 // Small blossom groups mark the ends of the upper walk. Keep the lawn
 // below the pool clear so the lake stays visible from the stairs.
 for(const [u,v,count,step] of [[1011,312,6,8.3],[1028,344,4,8.2],[1006,372,3,8.1],
  [1076,339,6,7.35],[1173,387,3,6.6],[1225,371,4,7.4],[991,298,5,7.8]]){
  for(let k=0;k<count;k++){
   const x=u+1.63*cos(k*1.81+v),z=v+k*step;
   if(abs(z-338)<5||obstructed(x,hillAt(x,z)+2,z,2.4)||onWalk(x,z,1.5))continue;
   tree(x,z,6.52+1.06*sin(x),k%3?0xe4b9b0:0x88a349,false,k%3?'blossom':'laurel')
  }
 }
 // Border trees along the retaining wall and the covered waterside approach.
 for(let i=0;i<174;i++){
  const x=rnd(956,1245),z=rnd(278,436);
  if((contains(terrace,x,z)&&x>1000&&x<1205&&z<413)||!landHere(x,z)||nearTrack(x,z,4.55)||flights.some(f=>distToSegment(x,z,f.point(0),f.point(f.len))<6)||obstructed(x,hillAt(x,z)+1.8,z,2.25))continue;
  if(z>=345&&z<=370||streets.some(([a,b,w])=>distToSegment(x,z,a,b)<w*.5+1))continue;
  tree(x,z,rnd(5.9,11.5),pick(foliage.slice(0,8)))
 }
 // Woodland and drainage channels outside the perimeter screen the horizon.
 for(let i=0;i<2;i++){
  for(let j=0;j<36;j++){
   const x=-35+j*51,z=i===0?rnd(32,184):rnd(839,1030);
   box(x,-.74,z,50,.32,rnd(79,179),pick([0x97a13b,0x668449,0xb0ad54,0x688933,0x98ab55]),grass,0,false)
  }
  for(let j=0;j<360;j++){
   const x=rnd(-75,1710),z=i===0?rnd(83,200):rnd(841,957);
   plantModel('laurel',x,1.16,z,rnd(10,18),1.7,x,.86)
  }
 }
}
terraceGarden();

// The west end of C is a round green, with the axes of the flanking
// buildings converging on it. Keep the grass centre free of street trees.
function roundGreen(){
 const x=852.2,z=663.4;
 const at=(a,r)=>[x+r*cos(a),z+r*sin(a)];
 for(let i=0;i<48;i++){
  const a=TAU*i/48,b=TAU*(i+1)/48;
  gradePatch([at(a,8.2),at(a,9.21),at(b,9.21),at(b,8.2)],0xe0cfb0,paving,.091);
  if(i%3)continue;
  const [u,v]=at(a,7.85);
  shrub(u,v,.38+.08*sin(a*3),0x759338)
 }
}
roundGreen();

// Mounds of sedge at the toe of a bank. Each blade bends and narrows
// to a point. One instanced patch supplies many different sizes of tussock.
function sedges(){
 const rand=plantRandom(3938),xyz=[],rgb=[],idx=[];
 for(let i=0;i<36;i++){
  const a=i*2.399,r=rand(.018,.31),l=rand(.31,.95)-r*.51;
  const reach=rand(.08,.46),w=rand(.011,.034),x=cos(a),z=sin(a);
  const base=xyz.length/3;
  for(const t of [0,.62,1]){
   const d=r+reach*t*t,h=l*t-.31*reach*t**3;
   for(const side of [-1,1]){
    const q=side*w*(1-.95*t);
    xyz.push(x*d+z*q,h,z*d-x*q);
    const value=.43+.86*t;rgb.push(value*.92,value,value*.78)
   }
  }
  for(const k of [base,base+2])idx.push(k,k+1,k+2,k+2,k+1,k+3)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.setIndex(idx);g.computeVertexNormals();
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 return (x,y,z,r)=>stamp(g,m,rand()<.57?0x92a550:0xb3ac5d,x,y-.06,z,r,r*rand(.87,1.61),r,rand(0,TAU),false)
}
const tuft=sedges();

// Stone embankments, lilies and reeds along the quiet coves. Keep the rail clearance open.
function watersidePlanting(){
 for(let [cx,cz] of [[362,504],[354,541],[429,542],[1183,483],[1177,560],[1134,603],[1222,515],[304,603],[407,604],[534,436],[487,418],[1196,556],[1088,615]]){
  for(let n=0;n<72;n++){
   let x=cx+rnd(-14,14),z=cz+rnd(-10,10);
   if(landHere(x,z)||nearTrack(x,z,4.3)||obstructed(x,1,z,.52))continue;
   if(bridges.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ))continue;
   if(landHere(x-1,z)||landHere(x+1,z)||landHere(x,z+1)||landHere(x,z-1)){
    stamp(bushGeom,solid,pick([0x877761,0x807964,0xb6a78c]),x,.37,z,1.27,rnd(.76,1.71),1.24);
    for(let k=0;k<6;k++){
     const xx=x+rnd(-.7,.7),zz=z+rnd(-.7,.7);
     tuft(xx+rnd(-.69,.69),.01,zz+rnd(-.69,.69),rnd(1.13,2.13))
    }
   }else if(n%3===0){
    for(let k=0;k<9;k++){
     const X=x+rnd(-1.08,1.08),Z=z+rnd(-1.08,1.08);
     stamp(cylinder,solid,pick([0x859645,0x667b35,0x536e31]),X,.028,Z,.24,.031,.215,rnd(0,PI),false);
     if(k===2&&n%2===0)ball(X,.135,Z,.106,.126,.136,0xffd8dc)
    }
   }
  }
 }
 // Low timber landings, outside the walking clearance of the promenade.
 for(let [x,z,w,d] of [[1141,595,10,3.6]]){
  if(!onLake(x,z))continue;
  const shore=603;
  link([x,shore],[x,z],2.34,2.51,0x976040,planks);
  link([x-w/2,z],[x+w/2,z],d,2.49,0x986546,planks);
  for(let X of [x-w*.43,x,x+w*.43])for(let Z of [z+d*.42,z-d*.42])cyl(X,1.34,Z,.142,2.96,bronze);
  const edge=z+Math.sign(z-shore)*(d*.5-.15);
  edgeRail([x-w*.5,edge],[x+w*.5,edge],2.5,.98,bronze,2.5)
 }
}
watersidePlanting();
// Lettered signs in the same dark bronze and gold palette as the station names.
function districtSigns(){
 for(const [letter,x,z,a] of [['A',1067,407,0],['B',1133,624,-1.48],['C',981,604,PI],['D',614.5,534,PI],['E',330,625,PI],['F',351,395,.16],['G',628,474,0],['H',964,555,0]]){
  const y=hillAt(x,z);
  if(inStation(x,z,1.7)||obstructed(x,y+1.7,z,.85)||nearTrack(x,z,2.34))continue;
  cyl(x,y+1.66,z,.077,3.3,bronze);
  cyl(x,y+.133,z,.18,.29,iron);
  box(x,y+2.88,z,1.12,1.21,.168,0xac956e,metal,a);
  box(x,y+2.88,z,1.061,1.154,.18,0x232f32,solid,a);
  for(let f of [a,a+PI]){
   textPanel(letter,x+sin(f)*.097,y+2.96,z+cos(f)*.097,2.98,1.08,f,null);
   textPanel('练 秋 湖 研 发 中 心',x+sin(f)*.098,y+2.44,z+cos(f)*.098,.94,.159,f,null)
  }
  block(x,z,.45,.4,y,y+3.46)
 }
}
districtSigns();
// Approximate the distant water-town landscape. These fields are scenery beyond the tour.
function beyondCampus(){
 const crop=[0x77894e,0x939248,0xadb35e,0x788745,0x97a559,0xbab460];
 for(let j=-6;j<=12;j++)for(let i=-6;i<26;i++){
  let x=i*93,z=j*100;
  if(x>-88&&x<1720&&z>142&&z<899&&x-z<1050)continue;
  const y=z>120&&z<980?2.56:.2;
  for(let k=0;k<3;k++)box(x-31+31*k,y,z,30.14,.09,96,pick(crop),grass,0,false);
  if((i+j)%4===0){
   const col=pick([0x596934,0x617c4a,0x7d8a3e]);
   for(let n=0;n<9;n++)stamp(low,grass,col,x+rnd(-42,42),y+3,z-50,7,rnd(4,9),6,rnd(0,PI),false)
  }
  if(j%3===1)box(x,2.74,z+48,93,.12,9.8,0x416b73,metal,0,false)
 }
 // The outlying irrigation ditch turns along the field edge.
 bar([1441,2.742,451],[1125,2.742,135],9.35,.136,0x446a71,metal,false);
 // A distant tree line with the low roofs of canalside villages behind it.
 for(let [cx,cz] of [[106,38],[1360,-104],[215,1065],[737,1240],[1855,429],[-214,640]]){
  for(let i=0;i<26;i++){
   const x=cx+14*(i%8),z=cz+20*floor(i/8),h=rnd(6,11);
   box(x,h*.5,z,12,h,15,0xd8d2bf,solid,0,false);
   hip(x,z,13,16,h,2.3,0x69675a)
  }
 }
}
backdrop=true;
beyondCampus();
backdrop=false;

// Gently raised lawns, loose trees and shrubs on the flanks of the colonnade.
function lakesideBanks(){
 for(const bank of lakeBanks){
  const [cx,cz,rx,rz]=bank;
  skinGrid(80,21,(u,v)=>{
   const k=(1-v)*.998+.002,x=cx+rx*cos(TAU*u)*k,z=cz+rz*sin(TAU*u)*k;
   return [x,bankHeight(x,z,bank)+.018,z]
  },0x799746,grass);
  for(let j=-4;j<=4;j++){
   const x=cx+rx*j/5,z=cz+rz*.27*sin(4*j);
   if(!nearTrack(x,z,5.6))tree(x,z,rnd(4.5,6.8),pick([0x6c8234,0x8a9232,0x6c8d4a,0x416329]))
  }
  for(let j=0;j<65;j++){
   const k=rnd(-.92,.92),x=cx+rx*k,z=cz+rz*rnd(.3,.95)*sqrt(1-k*k),r=rnd(.33,1.1);
   stamp(crown,leaves,pick([0x52712c,0x718733,0x939937]),x,hillAt(x,z)-r*.066,z,r*1.27,.71*r,r)
  }
 }
 for(let x of [1011,1019,1026,1044,1053,1064,1070,1173,1183,1190,1202,1211]){
  const z=x>1163?430:425.2;
  if(!nearTrack(x,z,5.4))tree(x,z,rnd(8,12),pick(foliage))
 }
}
lakesideBanks();

// The forest quarter has a planted cascade beside the uphill walk. Each
// pool is horizontal, then a moving sheet falls onto the next stone apron.
const streamMat=custom('stream','',`
 vec3 rd=normalize(posW-cameraPosition);
 float fall=1.-abs(N.y);
 vec2 uv=vec2(posW.x*.25,(posW.z*.42+posW.y*.83));
 float eddy=texture2D(uNoise,uv*vec2(.48,.19)+vec2(.007,uTime*.086)).b;
 float strand=texture2D(uNoise,uv*vec2(1.23,.41)+vec2(-.005,uTime*.24)).a;
 float shimmer=pow(smoothstep(.44,.98,eddy*.51+strand*.49),3.);
 vec3 surfaceTone=mix(vec3(.029,.111,.102),uSky,.23+.35*eddy);
 surfaceTone=mix(surfaceTone,vec3(.71,.858,.836),fall*(.46+.45*strand)+.11*shimmer);
 outgoingLight=.24*outgoingLight+surfaceTone*(.88-.71*uNight)+shimmer*uGold*.53;
`);
function forestCascade(){
 const flight=flights[2],rise=flight.profile;
 const along=z=>223+.91*sin((z-563)*.236);
 const shelf=i=>{
  const z=563+i*2.4,h=rise(z+1.3-564)+.24;
  return {x:along(z),z,y:h,w:1.91+.56*cos(i*1.71)}
 };
 for(let i=0;i<15;i++){
  const {x,z,y,w}=shelf(i),next=shelf(i+1),under=i?shelf(i-1).y:y-.09;
  const point=(u,side,h=y)=>[mix(x,next.x,u)+side*mix(w,next.w,u),h,z+2.4*u];
  ribbon([[point(0,-1),point(0,1)],[point(1,-1),point(1,1)]],0x468485,streamMat);
  const lips=[];
  for(let j=0;j<=6;j++){
   const f=j/6;
   lips.push([-1,1].map(s=>[x+s*w,mix(y,under-.042,f*f),z-.43*f]))
  }
  ribbon(lips,0xabced4,streamMat);
  for(let s of [-1,1]){
   const a=point(0,s,y-.52),b=point(1,s,y-.52);
   bar(a,b,.31,1.33,0x828674,paving);
   bar(point(0,s,y+.148),point(1,s,y+.148),.38,.085,0xc8bcab);
   for(let q=0;q<4;q++){
    const [X,,Z]=point(q*.25,s*(1.31+rnd(-.07,.14)));
    const h=hillAt(X,Z),r=rnd(.26,.7);
    stamp(bushGeom,solid,pick([0x8c8d7e,0x9e9680,0x746f62]),X,h+.19,Z,r*1.12,r*1.15,r,rnd(0,PI));
    if(q%2===0)shrub(X+s*.47,Z,.48+r*.5,pick([0x748435,0x4d703e,0x788d42]))
   }
  }
  if(i>0)for(let j=-7;j<=7;j++){
   const v=rnd(.087,.24);
   stamp(low,streamMat,0xd7ede3,x+j*w*.122,under+.035,z-rnd(.38,.58),v*1.44,rnd(.033,.123),v*1.14,0,false)
  }
  polyBlock([point(0,-1),point(0,1),point(1,1),point(1,-1)].map(p=>[p[0],p[2]]),0,y+2.41)
 }
 const a=shelf(0),b=shelf(15);
 for(const c of [a,b]){
  const h=c===a?a.y+.1:b.y;
  box(c.x,h-.54,c.z,2*c.w+.4,1.18,.25,0xa79f8b,paving)
 }
 for(const [x,z] of [[210,562],[207,575],[210,579],[226,561],[231,570],[235,573],[230,584],[226,607],[227,616]]){
  if(!nearTrack(x,z,5.6)&&!obstructed(x,hillAt(x,z)+2,z,1.1))tree(x,z,rnd(5,7.2),pick([0xdb9e9a,0xeba7a3,0xe8c5c4,0xddadbb]))
 }
}
forestCascade();
upperStream();

// Close the last stretch from the forest steps to the low lakeside promenade.
// The paving crosses the tram turf just below the railheads.
path([216,556],[216,540],4.1,limestone,paving,2.446);
gradePath([216,546.2],[216,540.8],4.14,0xc6baa2,paving,.188);
gradeCorner(216,540.4,2.06);
function slopeGardens(){
 // Low shrubs pick out the toes of the two terraces, leaving the train in view.
 for(let [a,b,z] of [[1005,1039,425.9],[1045,1064,425.9],[1189,1212,411],[1060,1071,402]]){
  for(let x=a;x<=b;x+=rnd(1.27,2.32)){
   const v=z+rnd(-.34,.72);
   if(!nearTrack(x,v,6)&&!obstructed(x,hillAt(x,v)+1.5,v,.8))
    shrub(x,v,rnd(.74,1.56),pick([0x658339,0x859539,0x587244]))
  }
 }
 for(const [cx,cz,rx,rz] of [[229,563,3.4,4.2],[203,576,4.6,2.5],[225,612,2.6,3.1],[961,330,2,3],[963,347,3,3],[987,332,5,2.1],[1212,370,6,2.2],[1227,354,4,2.5],[1254,549,2.4,3]]){
  for(let j=0;j<16;j++){
   const a=j*2.4,x=cx+rx*sqrt(j/16)*cos(a),z=cz+rz*sqrt(j/16)*sin(a);
   if(!landHere(x,z)||nearTrack(x,z,4.6)||obstructed(x,hillAt(x,z)+1.5,z,.52))continue;
   if(streets.some(([u,v,w])=>distToSegment(x,z,u,v)<w*.5+.69))continue;
   if(j%6===1)flowers(x,z,.64);
   else shrub(x,z,rnd(.46,1.1),pick([0x537440,0x869438,0x657b29]))
  }
 }
}
slopeGardens();

// Clipped beds along the lower rail and staked saplings in the open courts.
function railGarden(){
 for(const [index,start,end,side,offset] of [
  [5,-57,-29,-1,3.8],[5,29,49,1,3.54],[5,86,127,1,4.65],
  [5,154,190,1,3.86],[5,287,323,1,5.12],[6,119,161,1,4.52],
  [7,-63,-33,1,6.48],[0,-85,-56,1,4.01],[0,78,106,-1,3.98],
  [1,44,77,-1,3.6],[2,62,83,-1,4.82],[3,-79,-53,1,4.31],[3,75,104,1,4.41]
 ]){
  for(let u=start;u<end;u+=1.31){
   const d=stops[index].centre+u,v=(offset+.37*cos(u*.27))*side;
   const [x,,z]=railEdge(d,v,0);
   if(!landHere(x,z)||nearTrack(x,z,2.9)||inStation(x,z,1)||onPassingLine(x,z,.77)||aboveBridge(x,z,.83)||obstructed(x,hillAt(x,z)+.54,z,1.27))continue;
   shrub(x,z,.81+.12*cos(u),u%4<2?0x547037:0x668342);
   if(cos(u*.38)>.7)flowers(x,z,.48)
  }
 }
 for(const [x,z] of [[191,505],[210,503],[221,497],[238,506],[252,528],[259,534],[290,531],[312,510],[325,493],[195,318],[318,392],[179,378],[186,380],[200,379],[220,379]]){
  if(!landHere(x,z)||obstructed(x,hillAt(x,z)+1.2,z,1.5)||westPromenade(x,z,.5))continue;
  if(!onWalk(x,z,1.25))tree(x,z,6.72+.47*cos(x),0x648334,false,'avenue')
 }
}
railGarden();

// Frame the opening of the garden room with low flowering shrubs.
{
 const x=201.6,z=619.6,a=.31;
 for(const side of [-1,1]){
  for(let j=0;j<8;j++){
   const t=a+side*(.8+j*.252),r=4.66+.25*sin(2*j);
   const X=x+r*cos(t),Z=z+r*sin(t);
   if(obstructed(X,hillAt(X,Z)+1,Z,.73))continue;
   shrub(X,Z,.79+.24*cos(1.5*j),j%3?0x557835:0x80923f);
   if(j%3===0)flowers(X+.384*cos(t),Z+.384*sin(t),.57)
  }
 }
}
for(const [x,z] of [[198,613.6],[197,624.9],[218.7,634.8],[209,641.4],[226.5,617.6]]){
 if(!obstructed(x,hillAt(x,z)+1,z,1.32))tree(x,z,6.9,0x789036)
}

for(const [x,z,a] of quayTrees){
 const h=6.91+.72*cos(x);
 plantModel('avenue',x,3,z,h,.91,a,.95);
 treePlan.push([x,z,1.86]);
 block(x,z,.24,.24,2.51,3+h)
}

function islandGarden(){
 const rand=plantRandom(4231);
 // The lawn continues down to the water between the two causeway returns.
 // The bank's mesh and the walking height share the very same cross section.
 const bank=courtBank;
 const out=(i,t)=>{
  const [x,z]=bank[i],f=1+t*min(1,.18+min(i,bank.length-1-i)*.41);
  return [courtX+(x-courtX)*f,courtZ+(z-courtZ)*f]
 };
 const rows=bank.map((p,i)=>{
  const at=(t,h)=>{const [x,z]=out(i,t);return [x,h,z]};
  return [at(-.048,2.397),at(.008,2.61),at(.061,1.998),at(.142,-.23)]
 });
 for(let j=0;j<3;j++)ribbon(rows.map(r=>[r[j],r[j+1]]),0x789548,grass);
 const triangles=[];
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  for(let j=0;j<3;j++){
   triangles.push([a[j],a[j+1],b[j]],[b[j],a[j+1],b[j+1]])
  }
  if(![3,4,5,8,10,13,16,18,20,22,25,26].includes(i))continue;
  const n=Math.ceil(hypot(b[3][0]-a[3][0],b[3][2]-a[3][2])/.53);
  for(let k=0;k<n;k++){
   if(i===4?k/n<.32||k/n>.51:sin(k*.36+i)>.38)continue;
   const f=k/n,t=rand(.67,.96);
   const pos=axis=>mix(mix(a[2][axis],b[2][axis],f),mix(a[3][axis],b[3][axis],f),t);
   tuft(pos(0),pos(1)-.04,pos(2),rand(.82,1.99));
   if(i===4){
    tuft(pos(0)+.28,pos(1)-.11,pos(2)-.14,rand(1.32,2.16));
    tuft(pos(0)-.28,pos(1)-.27,pos(2)+.36,rand(1.32,2.13))
   }
  }
 }
 // A staked tree lower on the western bank, with smaller plants in clumps.
 const [x,z]=out(8,.061);
 plantModel('spreading',x,1.998,z,7.58,.948,3.91);
 block(x,z,.4,.4,1.4,6);treePlan.push([x,z,2.18]);
 for(let j=0;j<3;j++){
  const a=TAU*j/3,u=x+1.26*cos(a),v=z+1.26*sin(a);
  rod([u,bankLevel(u,v)-.07,v],[x,4.61,z],.065,.065,0x7e634b,solid,trunk,false)
 }
 for(const [u,v] of [[-30,5.8],[-31,7],[-33,6.9],[-35,-7.6],[-33,-9.1],[-25,18]]){
  const [x,z]=courtPlan(u,v);
  for(let j=0;j<8;j++){
   const X=x+rand(-1.52,1.52),Z=z+rand(-.65,.65);
   if(landHere(X,Z)&&!onWalk(X,Z,.51))tuft(X,ground,Z,rand(.38,.89))
  }
 }
 function bankLevel(x,z){
  return bankSurface(triangles,x,z)
 }
 gardenDeck(courtX,courtZ,116,106,bankLevel)
}
function bankSurface(triangles,x,z){
 for(const [[a,h,b],[u,H,v],[l,K,m]] of triangles){
  const det=(u-a)*(m-b)-(l-a)*(v-b);
  if(abs(det)<1e-8)continue;
  const p=((x-a)*(m-b)-(z-b)*(l-a))/det;
  if(p<0||p>1)continue;
  const q=((u-a)*(z-b)-(v-b)*(x-a))/det;
  if(q<0||p+q>1)continue;
  const y=h+p*(H-h)+q*(K-h);
  if(y>.23)return y
 }
}

// Station offsets follow the alignment. Positive offsets face the water.
// Stagger the second line of trees in E, keeping the platform, open grass
// at F, bridge approaches and views across the south shore clear.
function plantBanks(){
 const rand=plantRandom(1553);
 const free=(x,z,r)=>landHere(x,z)&&!nearTrack(x,z,3.1+r)&&!inStation(x,z,r)
  &&!onWalk(x,z,min(1.6,r))&&!aboveBridge(x,z,r)&&!onPassingLine(x,z,r)
  &&!gardenClear(x,z,r)&&!obstructed(x,hillAt(x,z)+1.2,z,r)
  &&!flights.some(f=>distToSegment(x,z,f.point(0),f.point(f.len))<f.w*.5+r);
 function plant(x,z,h,kind,spacing=4.3){
  if(!free(x,z,1.56)||treePlan.some(([X,Z])=>abs(x-X)<spacing&&abs(z-Z)<spacing&&hypot(x-X,z-Z)<spacing))return;
  if(!tree(x,z,h,0,false,kind))return;
  if(rand()<.46){
   for(let i=0;i<7;i++){
    const a=i*2.39,r=rand(.23,1.21),X=x+r*cos(a),Z=z+r*sin(a);
    if(!onWalk(X,Z,.39))tuft(X,hillAt(X,Z),Z,rand(.31,.76))
   }
  }
 }
 for(const [index,start,end,v,step,height,kind] of [
  [7,52,87,-7.2,10,6.8,'sapling'],[7,111,143,8.4,13,6,'blossom'],
  [0,49,104,9,8.3,5.2,'blossom'],[0,91,144,-8,11,8.4,'avenue'],
  [1,-58,-26,6.8,12.2,6.5,'willow'],[1,47,99,7.4,13.3,7.6,'sapling'],
  [1,141,207,-7.6,9.1,7.9,'avenue'],[1,231,306,-8.3,14,8.7,'spreading'],
  [2,46,109,-7.2,11.6,7.9,'sapling'],[2,181,220,-6,9,6.5,'avenue'],
  [2,268,299,-7,14,7.2,'sapling'],[3,52,151,-7.9,14.9,8.3,'avenue'],
  [3,154,217,-8.2,11.5,8.6,'spreading'],[3,252,302,8.7,18.2,6.1,'sapling'],
  [4,-66,-23,-6.4,8.4,8.2,'avenue'],[4,-38,58,7.7,21.5,7.6,'sapling'],
  [4,33,92,-6.2,7.1,8.5,'avenue'],[4,30,98,-12.7,6.4,10.2,'laurel'],
  [4,100,160,-8.6,6.9,9.6,'spreading'],[4,117,182,9.4,12,6.9,'sapling'],
  [4,180,248,-7.2,8,8.2,'avenue'],[4,236,276,7.6,13.5,6.5,'sapling'],
  [5,42,151,9.2,17.8,6.6,'sapling'],[5,274,347,-9.5,11,8.4,'avenue'],
  [5,457,538,8.1,11.7,7.6,'avenue'],[6,80,167,8.4,11.3,6.7,'sapling'],
  [6,191,252,-7.8,10.8,7.2,'spreading']
 ]){
  for(let u=start;u<end;u+=step){
   const [x,,z]=railEdge(stops[index].centre+u+rand(-.52,.52),v+rand(-.61,.61),0);
   plant(x,z,height*rand(.81,1.17),kind,step<9?3.37:4.78)
  }
 }
 // Small groups at the canals, flowering slopes and the darker edge of the
 // woodland. Gaps are deliberate, particularly along the water.
 for(const [cx,cz,rx,rz,n,h,kind] of [
  [1175,576,24,25,18,7.4,'willow'],[1234,514,27,16,16,6.7,'willow'],
  [1064,454,23,7,10,5.5,'blossom'],[1177,472,21,11,11,5.7,'blossom'],
  [201,585,22,26,22,10,'laurel'],[232,622,26,18,25,10.7,'spreading'],
  [193,647,29,30,28,10.9,'conifer'],[280,669,37,25,38,12,'laurel'],
  [291,621,27,16,20,9.7,'avenue'],[228,560,21,19,13,6.2,'blossom'],
  [246,501,33,19,14,7,'sapling'],[297,503,26,12,8,5.7,'sapling'],
  [494,407,27,10,12,7,'sapling'],[1024,493,16,12,9,6.4,'avenue']
 ]){
  for(let j=0;j<n;j++){
   const t=rand(0,TAU),r=sqrt(rand());
   plant(cx+rx*r*cos(t),cz+rz*r*sin(t),h*rand(.78,1.18),kind,4)
  }
 }
 for(const [u,v,h,kind] of [
  [-32,-9,8.67,'sapling'],[-33,-1.7,6.55,'spreading'],[-30,10.1,5.5,'sapling'],
  [-23,-23.1,5.9,'sapling'],[-30,-17.2,5.45,'sapling'],[22,-25,6.2,'avenue'],
  [24,-18,9.1,'sapling'],[31,-2,7.72,'spreading'],[31,9,6.91,'avenue'],
  [25,22,6.51,'laurel'],[-11,33,5.82,'avenue'],[4,31,6.05,'sapling'],
  [-20,-4.5,6.7,'sapling'],[20.5,3.68,5.5,'sapling']
 ])plant(...courtPlan(u,v),h,kind);
 for(const s of [-1,1]){
  for(let i=0;i<21;i++){
   const u=(6.33+i*.689)*s;
   for(const v of [-5.57,4.75]){
    const [x,z]=courtPlan(u,v);
    hedge(x,2.66,z,.669,.323,.593,v<0?0x53732e:0x6e883e);
    if(i%2===0)flowers(...courtPlan(u,v-Math.sign(v)*.97),.481)
   }
  }
 }
}
plantBanks();
// Tree pits in the paved apron. Use the existing instanced saplings and
// leave a clear walking strip on both long sides of the pool.
for(const x of [269,275.5,282])for(const z of [386.26,401.74]){
 const y=hillAt(x,z),rand=plantRandom(Math.round(x*359+z*101));
 if(obstructed(x,y+1.5,z,.66))continue;
 box(x,y+.071,z,1.88,.116,1.61,0xbcb39d,paving);
 box(x,y+.124,z,1.67,.07,1.44,0x584835);
 hedge(x,y+.265,z,1.51,.23,1.31,0x587536);
 plantModel('sapling',x,y+.077,z,rand(6.1,7.4),.8,rand(0,TAU),1);
 treePlan.push([x,z,1.29]);block(x,z,1.63,1.34,y,y+5)
}
islandGarden();

// The eastern return of the red-bean hall meets a narrow planted bank.
// Keep the fan of paving and the footbridge on the uphill side unobstructed.
function beanBank(){
 const rand=plantRandom(5751),cx=533.62,cz=427.4;
 const point=(u,r)=>{
  const a=TAU*u,x=10.14*r*cos(a),z=5.61*r*sin(a);
  return [cx+x*.82-z*.572,1.976-2.17*r*r,cz+x*.572+z*.82]
 };
 skinGrid(64,11,point,0x85a34d,grass);
 for(let i=0;i<99;i++){
  const a=rand(-.196,.267),r=rand(.28,.959),[x,y,z]=point(a,r);
  if(obstructed(x,y+.68,z,.38))continue;
  if(i%4===0&&r<.86)hedge(x,y+.32,z,1.14,.84,1.1,0x6e893b);
  else tuft(x,y-.04,z,rand(.48,1.15))
 }
 gardenDeck(cx,cz,22,18,(x,z)=>{
  const u=x-cx,v=z-cz;
  const r2=((u*.82+v*.572)/10.14)**2+((v*.82-u*.572)/5.61)**2;
  if(r2<.8&&!landHere(x,z))return 1.976-2.17*r2
 })
}
beanBank();

// A single reusable buffer for the individual blades at the edge of the
// pavement. The world-space samples remain fixed while the camera moves.
function lawnEdges(){
 const rand=plantRandom(66915),cells=new Map(),xyz=[],rgb=[],norm=[];
 for(let i=0;i<55;i++){
  const t=rand(0,TAU),r=.245*sqrt(rand()),x=r*sin(t),z=r*cos(t);
  const a=rand(0,TAU),w=rand(.002,.009),h=rand(.028,.115);
  const dx=w*cos(a),dz=w*sin(a),light=rand(.78,1.32);
  xyz.push(x-dx,-.025,z-dz,x+dx,-.025,z+dz,x+h*rand(-.6,.81),h,z+h*rand(-.27,.53));
  for(const c of [.69,.58,1.49]){
   norm.push(.33*sin(a),.94,.33*cos(a));
   rgb.push(c*light*.17,c*light*.298,c*light*.058)
  }
 }
 const g=new T.BufferGeometry();
 for(const [k,v] of [['position',xyz],['color',rgb],['normal',norm]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));
 const blades=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),4096);
 blades.matrixAutoUpdate=false;blades.frustumCulled=false;blades.receiveShadow=true;
 blades.instanceMatrix.setUsage(T.DynamicDrawUsage);blades.count=0;scene.add(blades);
 function plant(x,z){
  if(onWalk(x,z,.28)||!landHere(x,z)||nearTrack(x,z,2.35)||onPassingLine(x,z,.37))return;
  const y=hillAt(x,z);
  if(obstructed(x,y+.28,z,.31)||abs(hillAt(x+.25,z)-y)>.07||abs(hillAt(x,z-.25)-y)>.07)return;
  const id=floor(x/16)*128+floor(z/16);
  if(!cells.has(id))cells.set(id,[]);
  cells.get(id).push(x,y,z,rand(.56,1.24))
 }
 for(const {curve,w,upper,deck} of promenades){
  if(upper||deck)continue;
  for(let j=1;j<curve.length;j++){
   const p=curve[j-1],q=curve[j],d=q.s-p.s;
   for(const side of [-1,1])for(let k=rand(0,.29);k<d;k+=rand(.18,.51)){
    const v=side*(w*.5+rand(.3,.94));
    plant(mix(p.x,q.x,k/d)-v*p.dz,mix(p.z,q.z,k/d)+v*p.dx)
   }
  }
 }
 return camera=>{
  blades.visible=false;
  if(camera!==cam||camera.position.y>46)return;
  const {x:X,y:Y,z:Z}=camera.position,b=blades.instanceMatrix.array;
  let n=0;
  for(let u=floor((X-23)/16);u<=floor((X+23)/16);u++)
   for(let v=floor((Z-23)/16);v<=floor((Z+23)/16);v++){
    const data=cells.get(u*128+v);if(!data)continue;
    for(let j=0;j<data.length&&n<4096;j+=4){
     const x=data[j],y=data[j+1],z=data[j+2],s=data[j+3];
     const d=(x-X)**2+(y-Y)**2+(z-Z)**2;
     if(d>529||!viewCone.containsPoint(treeBound.center.set(x,y,z)))continue;
     const k=n++*16;
     b[k]=b[k+10]=b[k+15]=1;b[k+5]=s*min(1,(529-d)/340);
     b[k+12]=x;b[k+13]=y;b[k+14]=z
    }
   }
  blades.count=n;blades.visible=n>0;
  if(n)blades.instanceMatrix.needsUpdate=true
 }
}
const showBlades=lawnEdges();

// At the mouth of the F–G canal the concrete edges give way to two short
// grassy banks. Only the outer edges descend. The inner paths stay level.
function inletGarden(){
 const rand=plantRandom(12077);
 for(const [x,z,h,kind] of [
  [403,358,7.8,'spreading'],[408,345,6.5,'sapling'],[413,373,6.6,'avenue'],
  [416.5,370.5,5.3,'sapling'],[416.9,355,7.3,'spreading'],[423.6,342.1,5.6,'sapling'],
  [415.8,360.4,5.6,'sapling'],[475.7,394.1,4.9,'sapling'],[464.8,382.4,6.4,'spreading'],[466.9,374.8,4.8,'sapling'],[483.6,386.8,5.3,'sapling'],[479.1,383,6.3,'spreading'],
  [490.9,386.5,6.5,'sapling'],[497.7,400.4,5.8,'willow'],[501.8,397.8,4.5,'sapling'],
  [483,372.4,4.2,'sapling'],[494,375.6,5.7,'avenue'],[502,382.2,6.7,'spreading'],
  [506.4,387.5,5.1,'sapling'],[491.3,343,5.5,'sapling'],[487.2,339.5,7.4,'avenue']
 ]){
  if(!landHere(x,z)||nearTrack(x,z,3.48)||obstructed(x,hillAt(x,z)+1,z,1.45))continue;
  if(treePlan.some(([a,b])=>hypot(x-a,z-b)<3.9))continue;
  if(!tree(x,z,h,0,false,kind))continue;
  for(let j=0;j<8;j++){
   const a=rand(0,TAU),r=rand(.6,1.94),u=x+cos(a)*r,v=z+sin(a)*r;
   if(landHere(u,v)&&!onWalk(u,v,.53))tuft(u,hillAt(u,v)-.03,v,rand(.41,.95))
  }
 }
 function slope(zone,start,end,reach){
  const loop=districts[contours.indexOf(zone)].loops[0];
  const first=loop.findIndex(([x,z])=>z===start),last=loop.findIndex(([x,z])=>z===end);
  const rows=[],triangles=[];
  for(let i=first;i<=last;i++){
   const [x,z]=loop[i],a=loop[i-1],b=loop[i+1],d=pathDistance(a,b);
   const at=(u,y)=>[x+u*(b[1]-a[1])/d,y,z-u*(b[0]-a[0])/d];
   const extent=1.1+reach*min(1,.54*min(i-first,last-i))*(1+.13*cos(i*1.4));
   rows.push([at(-1.68,ground-.005),at(-.41,ground+.131),at(.52,ground+.113),at(.47*extent+.36,1.86),at(extent,-.23)])
  }
  for(let j=0;j<4;j++)ribbon(rows.map(row=>[row[j],row[j+1]]),0x789548,grass);
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i];
   for(let j=0;j<4;j++)triangles.push([a[j],a[j+1],b[j]],[b[j],a[j+1],b[j+1]]);
   if(i%3===1)continue;
   for(let j=0;j<22;j++){
    const f=rand(0,1),r=rand(.6,.97);
    const pos=k=>mix(mix(a[3][k],b[3][k],f),mix(a[4][k],b[4][k],f),r);
    const x=pos(0),z=pos(2),y=bankSurface(triangles,x,z);
    if(y!==undefined)tuft(x,y-.06,z,rand(.71,1.72))
   }
  }
  for(const row of [rows[0],rows.at(-1)])ribbon(row.map(([x,y,z])=>[[x,y,z],[x,-.25,z]]),0x777d50,solid);
  const [l,t,r,b]=bounds(rows.flat().map(([x,,z])=>[x,z]));
  gardenDeck((l+r)/2,(b+t)/2,r-l,b-t,(x,z)=>bankSurface(triangles,x,z))
 }
 slope('F',346.8,400.7,3.35);
 slope('G',407.9,355.5,4.52)
}
inletGarden();
