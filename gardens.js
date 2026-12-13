'use strict';
// Generate the cutout of a leafy branch from ellipses. Crossed clusters give
// volume in close-up and keep the cost of hundreds of crowns manageable.
function foliageTexture(){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=256;
 const c=sheet.getContext('2d');
 for(let i=0;i<66;i++){
  const angle=i*2.4,r=sqrt(rnd())*102,x=128+r*cos(angle),y=128+r*sin(angle);
  c.beginPath();c.moveTo(128,143);c.lineTo(x,y);c.strokeStyle='#776854';c.lineWidth=1.8;c.stroke();
  for(let j=0;j<22;j++){
   const a=rnd(0,TAU),dist=rnd(0,29);
   c.beginPath();c.ellipse(x+cos(a)*dist,y+sin(a)*dist,rnd(3,8),rnd(1.3,4.5),a,0,TAU);
   const b=floor(rnd(110,252));c.fillStyle='rgb('+b+','+b+','+b+')';c.fill()
  }
 }
 const tex=new T.CanvasTexture(sheet);tex.anisotropy=2;return tex
}
const leaves=custom('leaves','',`
 outgoingLight+=.15*diffuseColor.rgb*(1.-uNight*.75);
`,{map:foliageTexture(),alphaTest:.45,side:T.DoubleSide});
function makeCrown(){
 const xyz=[],uv=[],norm=[],idx=[];
 for(let j=0;j<32;j++){
  const a=j*2.4,r=rnd(.18,.86),b=rnd(-.98,.98),f=sqrt(1-b*b);
  const center=V(cos(a)*f,b,sin(a)*f).multiplyScalar(r);
  const normal=center.clone().normalize();normal.y+=.58;normal.normalize();
  let left=V(cos(a+.6),rnd(-.5,.5),sin(a+.6)).multiplyScalar(rnd(.39,.63)),
  top=V().crossVectors(left,center).normalize().multiplyScalar(.57);
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   const p=center.clone().addScaledVector(left,2*u-1).addScaledVector(top,2*v-1);
   xyz.push(...p.toArray());uv.push(u,v);norm.push(...normal.toArray())
  }
  const k=j*4;idx.push(k,k+1,k+2,k+2,k+3,k)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setIndex(idx);
 return g
}
const crown=makeCrown(),trunk=new T.CylinderGeometry(.49,1,1,7),bushGeom=new T.IcosahedronGeometry(1,1);
const foliage=[0x77872d,0x799540,0x8c9d31,0xb1b13c,0x527c3e,0x466827,0x466c39,0xa5a32b,0xd69825,0xd76328];
function aboveBridge(x,z,margin=0){
 const b=crossings[2];
 return z>=b.first-margin&&z<=b.last+margin&&abs(x-b.atZ(z).x)<b.w/2+margin
}
function tree(x,z,height=7.8,tone=pick(foliage),far=false){
 if(far&&abs(x-1249)<18&&abs(z-362)<15)return;
 const h=height,y=hillAt(x,z)+.01,width=h*rnd(.29,.435),shape=rnd(.29,.45),bark=pick([0x564233,0x6b5746,0x66584b]);
 if(!far){
  if(gardenClear(x,z,width*.58)||aboveBridge(x,z,width)||westPromenade(x,z,width*.42)||onPassingLine(x,z,width*.5)||inStation(x,z,width*.94)||onStationPath(x,z,.86))return;
  treePlan.push([x,z,width]);block(x,z,.37,.37,0,y+h*.62);
  shade(x,y,z,width*2.8);
  shade(x,y+.046,z,width*.98);
  rod([x,y,z],[x,y+h*.66,z],h*.023,h*.023,bark,solid,trunk);
  for(let j=0;j<5;j++){
   let a=j*2.4,v=rnd(.28,.49);
   const mid=[x+width*.41*cos(a),y+h*(v+.14),z+width*.41*sin(a)];
   rod([x,y+h*v,z],mid,h*.012,h*.012,bark,solid,trunk);
   rod(mid,[x+width*.61*cos(a),y+h*(v+.32),z+width*.61*sin(a)],h*.007,h*.007,bark,solid,trunk)
  }
  stamp(crown,leaves,tint(tone,.98),x,y+h*.64,z,width,h*shape,width,rnd(0,PI));
  stamp(crown,leaves,tint(tone,1.17),x+.42,y+h*.85,z-.14,width*.68,h*shape*.71,width*.7,rnd(0,PI))
 }else{
  stamp(low,grass,tone,x,y+h*.48,z,width*1.5,h*.59,width*1.46,rnd(0,PI),false);
  stamp(crown,leaves,tone,x,y+h*.63,z,width*1.6,h*.54,width*1.53,rnd(0,PI),false)
 }
}
function shrub(x,z,r,color){
 if(gardenClear(x,z,r)||inStation(x,z,r)||aboveBridge(x,z,r)||onPassingLine(x,z,r))return;
 const y=hillAt(x,z),height=r*rnd(.55,.96);
 stamp(bushGeom,grass,color,x,y+height*.57,z,r,height,r*.9,rnd(0,PI));
 stamp(crown,leaves,tint(color,1.22),x,y+height*.72,z,r*1.06,height*1.05,r,rnd(0,PI));
 shade(x,y,z,r*3.3)
}
function flowers(x,z,r){
 if(gardenClear(x,z,r)||inStation(x,z,r)||aboveBridge(x,z,r)||onPassingLine(x,z,r))return;
 const tone=pick([0xffe99a,0xe99998,0xe0442f,0xffb538,0xefe0db]);
 flowerPlan.push([x,z,r]);shrub(x,z,r,0x628733);
 for(let j=0;j<24;j++){
  const a=rnd(0,TAU),distance=rnd(0,r*.9),height=hillAt(x,z)+.51+r*.87-distance*.43;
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
   if(rnd()<.58&&free(X,Z,1.35)&&abs(X-969)>5&&abs(X-620)>5&&!nearTrack(X+v*1.65,Z-u*1.65,3.08)){
    const px=X+v*(w*.5+.43),pz=Z-u*(w*.5+.43);
    if(landHere(px,pz)&&!nearTrack(px,pz,3.08)&&!onPath(px,pz))lamp(px,pz)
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
 for(let [x,z] of [[1084,562],[1038,596],[1001,555],[684,474],[915,544],[708,546],[634,481],[986,602],[977,551],[934,615]]){
  if(free(x,z,2)&&hillAt(x,z)<ground+.07)bench(x,z)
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
marker(634,477,'练秋湖  ·  北岸');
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

// A court with a triangular reflecting pool, cypress rows and terraced planting.
function terraceGarden(){
 const y=summitY;
 for(let x of [1103,1136]){
  for(let z of [375,382,389,396,403]){
   cyl(x,y+.23,z,.91,.56,0x988c76);
   box(x,y+1.23,z,.18,2.4,.18,0x574134);
   stamp(crown,leaves,0x65823a,x,y+2.42,z,1.45,2.15,1.44)
  }
 }
 for(let [x,z,w,d] of [[1051,410,9,2.6],[1189,422,30,3],[1007,400,15,2],[1121,337,31,2],[1035,335,35,1.5]]){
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
   stamp(crown,leaves,0x55722c,X,y+1.62,z,1.19,1.54,1.15);
   stamp(crown,leaves,0x94a639,X+.07,y+2.33,z,.85,.82,.82)
  }
 }
 for(let x of [1110.6,1128.4])for(let z of [393.5,402.5]){
  cyl(x,y+.26,z,.86,.4,ivory);cyl(x,y+.72,z,.16,.76,bronze);
  ball(x,y+1.26,z,.36,.36,.36,cream,lightMat)
 }
 const tr=[[1119.5,373],[1129,388],[1110,388]];
 shapeFloor(tr,y+.19,0x3b7384,glass);outline(tr,y+.2,.46,.29,ivory);
 for(let x of [1072,1167]){
  for(let z of [302,322,378,392,405])if(!obstructed(x,hillAt(x,z)+2,z,2.7))tree(x,z,6.5,pick(foliage))
 }
 for(const [x,z] of [[1004,346],[1031,302],[1102,306],[1146,325],[1059,372],[1206,350],[1188,364],[1054,410],[1048,410],[1024,403],[994,345]]){
  if(!obstructed(x,hillAt(x,z)+2,z,1.81))tree(x,z,rnd(5,8.5))
 }
 // Border trees along the retaining wall and the covered waterside approach.
 for(let i=0;i<174;i++){
  const x=rnd(956,1245),z=rnd(278,436);
  if(contains(terrace,x,z)||!landHere(x,z)||nearTrack(x,z,4.55)||flights.some(f=>distToSegment(x,z,f.point(0),f.point(f.len))<6)||obstructed(x,hillAt(x,z)+1.8,z,2.25))continue;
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
   stamp(crown,leaves,pick(foliage.slice(0,7)),x,5,z,14,rnd(7,16),15,0,false)
  }
 }
}
terraceGarden();

// Stone embankments, lilies and reeds along the quiet coves. Keep the rail clearance open.
function watersidePlanting(){
 const fern=0x748b48;
 for(let [cx,cz] of [[362,504],[354,541],[429,542],[1183,483],[1177,560],[1134,603],[1222,515],[304,603],[407,604],[534,436],[487,418],[1196,556],[1088,615]]){
  for(let n=0;n<72;n++){
   let x=cx+rnd(-14,14),z=cz+rnd(-10,10);
   if(landHere(x,z)||nearTrack(x,z,4.3)||obstructed(x,1,z,.52))continue;
   if(bridges.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ))continue;
   if(landHere(x-1,z)||landHere(x+1,z)||landHere(x,z+1)||landHere(x,z-1)){
    stamp(bushGeom,solid,pick([0x877761,0x807964,0xb6a78c]),x,.37,z,1.27,rnd(.76,1.71),1.24);
    for(let k=0;k<6;k++){
     const xx=x+rnd(-.7,.7),zz=z+rnd(-.7,.7);
     rod([xx,.14,zz],[xx+rnd(-.46,.46),rnd(1.1,2.42),zz+rnd(-.46,.46)],.053,.119,fern,grass,unit,false)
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
beyondCampus();

// Gently raised lawns, loose trees and shrubs on the flanks of the colonnade.
function lakesideBanks(){
 for(const bank of lakeBanks){
  const [cx,cz,rx,rz]=bank;
  skinGrid(80,21,(u,v)=>{
   const k=(1-v)*.998+.002,x=cx+rx*cos(TAU*u)*k,z=cz+rz*sin(TAU*u)*k;
   return [x,bankHeight(x,z,bank)+.018,z]
  },0x86a348,grass);
  for(let j=-4;j<=4;j++){
   const x=cx+rx*j/5,z=cz+rz*.27*sin(4*j);
   if(!nearTrack(x,z,5.6))tree(x,z,rnd(4.5,6.8),pick([0x6c8234,0x8a9232,0x6c8d4a,0x416329]))
  }
  for(let j=0;j<65;j++){
   const k=rnd(-.92,.92),x=cx+rx*k,z=cz+rz*rnd(.3,.95)*sqrt(1-k*k),r=rnd(.33,1.1);
   stamp(crown,leaves,pick([0x52712c,0x718733,0x939937]),x,hillAt(x,z)+r*.25,z,r*1.27,.71*r,r)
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
  tree(x,z,6.72+.47*cos(x),0x648334);
  const y=hillAt(x,z);
  for(let j=0;j<3;j++){
   const u=x+cos(TAU*j/3),v=z+sin(TAU*j/3);
   rod([u,hillAt(u,v),v],[x,y+2.32,z],.075,.075,0x92764f)
  }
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
 const h=5.2+.61*cos(x);
 cyl(x,3+h*.34,z,.119,h*.68,0x665140);
 for(let j=0;j<3;j++){
  const t=a+j*TAU/3;
  const X=x+.71*cos(t),Z=z+.71*sin(t);
  rod([x,3+h*.41,z],[X,3+h*.762,Z],.081,.096,0x6d5743);
  stamp(crown,leaves,j===0?0x6b883b:0x527035,X,3+h*(.76+j*.083),Z,1.63,1.73,1.59,t)
 }
 block(x,z,.23,.23,2.51,3+h)
}
