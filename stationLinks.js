'use strict';
// The station and its neighbours share the same local coordinate system.
// Floors over the rails must never capture a pedestrian on the level below.
const transferDecks=[],stationPaths=[];
function onStationPath(x,z,r=0){
 return stationPaths.some(({a,b,w})=>distToSegment(x,z,a,b)<w*.5+r)
}
function transferFloor(x,z,eye){
 for(const d of transferDecks){
  if(eye<d.y+(d.level?-1.75:.28)||abs(x-d.x)>d.radius||abs(z-d.z)>d.radius)continue;
  const {u,v}=d.st.local(x,z);
  if(u>=d.l&&u<=d.r&&v>=d.b&&v<=d.f)return d.level?d.level(u,v):d.y
 }
}
function landingDeck(st,l,r,b,f,y,depth=.46){
 const u=(l+r)/2,v=(b+f)/2,[x,,z]=st.at(u,y,v);
 transferDecks.push({st,l,r,b,f,y,x,z,radius:hypot(r-l,f-b)*.5+.1});
 st.part(u,y-depth*.5,v,r-l,depth,f-b,0xe2d7c4,paving,true)
}
function edgeGuard(st,u,v,U,V,y){
 const {beam,part,rect}=st,dx=U-u,dz=V-v,n=Math.ceil(hypot(dx,dz)/1.52);
 for(let [h,w,c] of [[.084,.165,limestone],[.96,.03,gilt],[1.124,.083,0x584537]])
  beam(u,y+h,v,U,y+h,V,w,w,c,metal);
 beam(u,y+.586,v,U,y+.586,V,.036,.94,0xdaf5f5,safetyGlass);
 for(let i=0;i<=n;i++)part(u+dx*i/n,y+.574,v+dz*i/n,.058,1.12,.055,bronze,metal);
 polyBlock(rect((u+U)*.5,(v+V)*.5,abs(dx)+.09,abs(dz)+.09),y-.07,y+2.2)
}
function outletPath(st,points,w=3.52,tone=0xe2d6c3){
 const xy=points.map(([u,v])=>{const [x,,z]=st.at(u,0,v);return [x,z]});
 for(let i=1;i<xy.length;i++){
  stationPaths.push({a:xy[i-1],b:xy[i],w});
  gradePath(xy[i-1],xy[i],w,tone,paving,.068);
  const [x,z]=xy[i];
  if(i<xy.length-1)gradePatch(rectPoly(x,z,w,w,st.angle),tone,paving,.073)
 }
}
function stationLink(st){
 if(!st.link)return;
 const {exit:u,upper:y,back:v,link:end,at,part,beam,level,rect,frame,panel,style,width}=st;
 const Y=level(end),len=end-v,mid=(end+v)/2,bay=width/2-.105;
 const wood=style==='canal',urban=style==='urban',high=style==='central',college=style==='college';
 const shade=wood?0x49352d:high?0x957052:urban?0xb05b3c:frame;
 const h=wood?3.26:high?4.01:3.56;
 const n=wood?5:urban?4:3;
 beam(u,y-.16,v,u,Y-.16,end,width,.32,limestone,paving);
 polyBlock(rect(u,mid,width,len),min(y,Y)-.36,min(y,Y)-.03);
 for(let side of [-1,1]){
  const x=u+bay*side;
  const strip=(z,w,d,c,m)=>beam(x,y+z,v,x,Y+z,end,w,d,c,m);
  strip(.08,.19,.16,ivory,solid);
  strip(1.09,.084,.082,shade,metal);
  if(wood){
   for(let k of [.29,.78])strip(k,.067,.068,shade,planks);
   for(let j=0;j<n*5;j++)part(x,level(v+j*len/(n*5))+.526,v+j*len/(n*5),.042,.54,.046,shade,planks)
  }else strip(.59,.042,.92,0xd9eff2,safetyGlass);
  strip(h,.23,.21,shade,metal);
  strip(h-.1,.084,.027,cream,trimLight);
  const inner=x-side*.27;
  beam(inner,y+.017,v,inner,Y+.017,end,.06,.019,gilt,metal);
  const last=end;
  polyBlock(rect(x,(v+last)/2,.172,last-v),min(y,Y)-.17,max(y,Y)+2.46);
  for(let i=0;i<=n;i++){
   const z=v+i*len/n,H=level(z);
   part(x,H+h*.5,z,high?.39:.18,h,.211,wood?shade:high?ivory:frame,wood?planks:solid);
   part(x,H+.144,z,.28,.29,.33,wood?0x87786d:limestone,paving);
   part(x,H+h-.26,z,.29,.19,.34,shade);
   const [X,,Z]=at(x,0,z),base=hillAt(X,Z);
   if(i<n&&H>base+.46){
    part(x,(H+base)/2-.15,z,.41,H-base,.54,ivory,paving,true)
   }
   if(i>0){
    const m=z-len/(n*2);
    part(x,H-.36,z,.078,.12,.14,cream,trimLight);
    if(wood){
     cyl(...at(x-side*.31,level(m)+h-.42,m),.154,.475,0xc35327,trimLight);
     cyl(...at(x-side*.31,level(m)+h-.107,m),.014,.21,bronze)
    }
    if(urban)for(let j=1;j<6;j++){
     const t=z-j*len/(n*6);
     part(x,level(t)+h/2,t,.165,h-.21,.078,shade,metal)
    }
   }
  }
 }
 for(let j=0;j<=n;j++){
  const t=v+len*j/n,H=level(t)+h;
  part(u,H,t,width+.32,.216,.19,shade,metal);
  if(j<n)part(u,H-.116,t,width*.63,.048,.096,cream,lightMat)
 }
 if(wood){
  // The water-town walk is a tiled lean-to with timber latticework.
  for(let s of [-1,1]){
   const pos=(a,t)=>at(u+s*(bay+.52)*a,level(t)+h+.14+.67*(1-a)**2,t);
   skinGrid(9,8,(a,k)=>pos(a,mix(v,end+.43,k)),0x444852,metal);
   for(let i=0;i<=64;i++){
    const t=mix(v,end+.43,i/64);
    for(let j=0;j<3;j++)bar(pos(j/3,t),pos((j+1)/3,t),.049,.041,0x686971)
   }
  }
  beam(u,y+h+.86,v,u,Y+h+.86,end+.56,.229,.205,0x35383e)
 }else{
  beam(u,y+h+.16,v,u,Y+h+.16,end,width+.32,.128,high||college?ivory:0xadcbd1,high||college?solid:safetyGlass);
  if(urban)for(let i=0;i<25;i++){
   const t=mix(v,end,i/24);
   part(u,level(t)+h+.23,t,width+.36,.131,.09,shade)
  }
 }
 const sign=college?'学院步道':st.destination;
 panel('出口   ↑   '+sign,u,y+2.86,v-.22,3.06,.55,'#14293a');
 panel(st.name+'   ·   站台 ↓',u,y+2.86,v+.25,3.61,.58,'#14293a',undefined,true);
 if(high)centralCourt(st);
 else streetEntrance(st);
 if(wood)outletPath(st,[[u,end-.1],[u,32],[14,37],[17,48],[18,54]],3.2);
 if(urban){
  outletPath(st,[[u,end],[u,29],[-23,29],[-24,46]],4.65);
  outletPath(st,[[u,29],[14,29],[19,34]],4.63)
 }
 if(college)outletPath(st,[[u,end],[u,33],[2,45],[2,61]],4.34);
 if(style==='shell')outletPath(st,[[u,end],[u,35],[u-12,35],[u-15,18]],3.72)
}

// C5 has a recessed courtyard. Turn along the facade instead of ending at a wall.
function centralCourt(st){
 const {part,upper:y,exit:u,link:v,panel,at}=st;
 const west=26.5,side=1.04,z=20.53;
 landingDeck(st,side,west,v-.02,z,y);
 edgeGuard(st,side,v,side,z,y);
 for(const [a,b] of [[side,u-2.68],[u+2.68,west]])edgeGuard(st,a,v,b,v,y);
 // The west opening continues down to the path running under the trees.
 for(let i=0;i<=5;i++){
  const k=side+.46+i*4.86;
  part(k,y+2.01,20.24,.355,4.02,.32,ivory,paving,true);
  part(k,y+3.86,20.24,.67,.31,.47,limestone);
  part(k,y+4.01,v+.14,.27,.33,9.5,0xdfc5a2);
  part(k,y+3.76,v+.38,.091,.043,7.36,cream,trimLight);
  const [X,,Z]=at(k,0,v),base=hillAt(X,Z);
  part(k,.5*(y+base),v,.54,y-base,.46,limestone,paving,true);
  if(i<5){
   // Pale sandstone frame around the C5 lobby glazing.
   const e=k+2.43;
   part(e,y+1.83,21.63,4.81,3.64,.22,0x809696,glass,true);
   for(let q of [-1,0,1])part(e+q*1.17,y+1.8,21.48,.064,3.54,.08,bronze,metal);
   part(e,y+2.83,21.47,4.77,.059,.11,gilt,metal);
   for(let q of [-1,1])part(e+q*.131,y+1.21,21.34,.052,.82,.06,gilt,metal)
  }
 }
 part(13.73,y+4.24,19.17,25.96,.27,6.99,0xe3d6c6);
 part(13.73,y+4.04,15.78,25.98,.34,.29,0x71503e);
 part(13.73,y-.136,21.09,25.45,.272,1.19,limestone,paving);
 part(13.72,y-.07,20.63,25.46,.11,.33,limestone,paving);
 // A free-standing return sign seen from the gallery.
 panel('C5   前庭    →    林荫步道',u,y+2.74,20.05,3.99,.67,'#233c3b');
 for(let k of [-1,1])part(u+k*1.73,y+3.43,20.06,.042,1.36,.052,bronze);
 const end=32.3,m=(v+z)/2;
 // Let the ramp follow the terrain across its width at the bottom.
 const height=(a,t)=>{
  const [X,,Z]=at(end,0,t);
  return mix(y,hillAt(X,Z)+.058,clamp((a-west)/(end-west),0,1))
 };
 for(let i=0;i<12;i++){
  const b=mix(v,z,i/12),f=mix(v,z,(i+1)/12);
  const q=(a,t)=>at(a,height(a,t),t);
  ribbon([[q(west,b),q(west,f)],[q(end,b),q(end,f)]],0xdacbb4,paving);
 }
 const [X,,Z]=at((west+end)/2,0,m);
 transferDecks.push({st,l:west,r:end,b:v,f:z,y,x:X,z:Z,radius:7,level:height});
 for(const t of [v,z]){
  const Y=height(end,t);
  for(let h of [-.15,1.02])st.beam(west,y+h,t,end,Y+h,t,h<0?.21:.074,h<0?.35:.065,bronze,metal);
  for(let k of [west,west+2,west+4,end])part(k,height(k,t)+.48,t,.063,1.04,.066,bronze,metal)
 }
 outletPath(st,[[end,m],[34,m],[36,11],[47,8],[57,10]],3.54);
}
// D: a single slab forms the station ceiling and the upper bridge approach.
function bridgeConcourse(st){
 const {exit:u,part,beam,upper:y,panel,at,front}=st;
 const l=-13.91,r=st.x-615.54,b=-4.13,f=front+.016;
 const near=st.x-623.59,far=st.x-616.41;
 landingDeck(st,l,r,b,f,y,.62);
 for(const [a,c] of [[l,near],[far,r]])edgeGuard(st,a,b+.14,c,b+.14,y);
 edgeGuard(st,l,b,l,f,y);edgeGuard(st,r,b,r,f,y);
 edgeGuard(st,st.right+.12,f,r,f,y);
 const cap=(a,c,z)=>part((a+c)*.5,y-.218,z,c-a,.45,.29,ivory,paving);
 cap(l,near,b);cap(far,r,b);
 for(let i=0;i<9;i++){
  const x=mix(l+.46,r-.48,i/8);
  for(const v of [-3.34,3.34]){
   if(v>0&&x<st.right+.5)continue;
   if(v>0&&x>11&&x<16)continue;
   part(x,(platformY+y-.62)/2,v,.602,y-platformY-.62,.78,0xf1e5cd,paving,true);
   part(x,y-.71,v,1.01,.34,.97,limestone);
   part(x,4.96,v-.4,.17,.61,.073,cream,lightMat);
   part(x,4.96,v-.425,.031,.73,.073,bronze,metal)
  }
  beam(x,y-.62,-3.61,x,y-.62,3.22,.18,.099,0xb69a76);
  if(i<8)cyl(...at(x+2.4,y-.707,2.24),.216,.114,cream,lightMat)
 }
 for(let k of [-1,1])part(u+k*1.6,y+1.44,front-.34,.083,2.88,.091,bronze,metal);
 panel('←  桥面   ·   G 区',u,y+2.57,front+.09,3.18,.58,'#122941',undefined,true);
 panel('D 区   ↓   站台',u,y+2.57,front-.42,3.17,.58,'#122941');
 for(let t=u+.62;t<near+3;t+=1.24){
  for(let k of [-1,1])beam(t,y+.025,k*.21,t+.24,y+.025,0,.062,.021,0xb99146,metal)
 }
 const turn=st.x-620;
 for(let a=-.83;a>b;a-=1.07)for(let k of [-1,1])beam(turn+k*.19,y+.026,a,turn,y+.026,a-.27,.072,.021,0xb99146,metal);
 // The stairs and the paved pedestrian crossing sit beyond the platform end.
 const A=r+.74;
 // Tie the long D5 facade into the deck and pave the covered approach.
 const a=st.right+.15,length=r-a;
 part((r+a)/2,2.474,5.04,length,.164,4.39,0xd9c4aa,paving);
 part((r+a)/2,y-.314,4.96,length,.619,4.2,ivory,paving);
 for(let k=a+1.19;k<r-.1;k+=3.51){
  part(k,y-.64,5.21,.088,.046,3.41,cream,lightMat);
  part(k,y+.27,4.82,.093,.51,3.58,bronze,metal);
  part(k,5.42,6.91,.24,5.83,.32,0xb87847,paving,true)
 }
 for(let k=0;k<3;k++)part((r+a)*.5,y+.082*k+.09,5.16,length-.34,.17,3.42-.27*k,0x73934e,grass);
 for(let k=a+.67;k<r;k+=1.06)ball(...at(k,y+.42,4.19),.63,.391,.61,k%3<1?0x5f8036:0x7e923d,grass);
 for(let i=0;i<6;i++)part(A,2.432+i*.034,2.13+i*.32,4.35,.072+i*.031,.333,0xded1bb,paving);
 outletPath(st,[[A,1.9],[A,5],[15,5],[13.6,4.64]],4.11);
 outletPath(st,[[A,-6],[A,2]],4.42);
 for(let j=0;j<4;j++)for(let s of [-1,1]){
  const a=A-1.95+j*.97;
  beam(a,2.674,s*1.49,a+.97,2.674,0,.081,.01,0xf2b347,trimLight)
 }
}


// Walkable canopy and platform architecture, independent of the train spline.
function stationSetting(st){
 const {style,part,beam,at,upper:y,front,back}=st;
 if(style==='gallery'){galleryTerrace(st);return}
 if(style==='square')return;
 if(style==='college')bridgeConcourse(st);
 else if(style==='central'||style==='canal')railGallery(st);
 else{
  // G has an open, copper-edged cantilever. H faces the H1/H7 passage.
  const shell=style==='shell',v=shell?-3.88:-1.05,h=y-.49;
  part(0,h,(front+v)/2,29.21,.39,front-v+.19,ivory);
  part(0,h+.12,v,29.37,.29,.16,shell?0xbebaa7:0xb8693c,metal);
  part(0,h-.141,v,29.37,.18,.122,ivory);
  for(let j=-3;j<=3;j++){
   const u=j*4.59;
   if(shell){
    part(u,(h+ground)/2,v+.2,.337,h-ground,.495,ivory,paving,true);
    part(u,5.03,v-.06,.10,1.28,.061,cream,lightMat)
   }
   beam(u,h-.253,v+.12,u,h-.253,front+.04,.099,.068,0xb3a28e);
   part(u,h-.23,1.62,2.16,.036,.128,cream,lightMat)
  }
 }
 if(style==='central')centralMonitor(st);
 if(style==='college')hangingName(st);
}
function railGallery(st){
 const {style,part,at,beam,top,front}=st;
 const central=style==='central',y=central?top-.31:st.upper+.12,v=central?-6.05:-3.38;
 const n=central?7:6,w=central?36.05:29.86,off=central?.12:0;
 const tone=central?0xe3d4ba:0xece3d0,border=central?0x937450:0x7f5141;
 // Tall, rectangular lake openings with transoms and inset lights at C.
 part(off,y-.06,(front+v)/2,w+.77,.56,front-v+.71,tone,paving);
 part(off,y-.57,v,w+.71,1.02,.72,tone,paving);
 part(off,y+.21,v-.19,w+.92,.14,.55,border,metal);
 if(central){
  // Continue the upper C5 facade to the projecting train hall.
  for(const s of [-1,1]){
   const x=14.78*s;
   part(x,y-.088,7.12,6.93,.49,9.12,tone,paving);
   for(let j=0;j<3;j++){
    const u=x+(j-1)*2.04;
    part(u,y-2.58,4.18,2.03,4.64,.172,0x648294,glass);
    part(u-.945,y-2.55,4.02,.17,4.83,.48,border,metal);
    part(u,y-2.54,4.06,1.98,.067,.12,gilt,metal);
    part(u,y-4.98,4.34,2.08,.54,1.26,ivory,paving)
   }
   for(const q of [-1,1]){
    const u=x+q*3.04;
    part(u,(y+ground)/2,4.16,.528,y-ground,.62,tone,paving,true);
    part(u,4.93,3.823,.119,.807,.099,cream,lightMat)
   }
  }
  part(off,y-3.97,v,w+.78,.94,.741,tone,paving);
  part(off,y-2.36,v,w,.07,.24,0xa19079,metal);
  part(off,y-2.49,v,w,2.08,.047,0xb2d4e2,safetyGlass);
  part(off,y+.33,(front+v)/2,w+.34,.14,front-v,0xb6a792,paving)
 }
 for(let i=0;i<=n;i++){
  const u=off+w*(i/n-.5),h=y-ground;
  part(u,ground+h/2,v,.76,h,.86,tone,paving,true);
  part(u,.5*h+ground,v-.438,.26,h,.094,border,metal);
  part(u,5.13,v-.506,.138,.69,.057,0xffdfa1,lightMat);
  part(u,ground+.41,v,1.04,.82,1.01,limestone,paving);
  beam(u,y-.52,v,u,y-.52,front+.48,.51,.42,tone);
  if(i<n){
   const m=u+w/(n*2);
   beam(m,y-.37,v+.28,m,y-.37,front,.052,.054,cream,lightMat);
   for(let k=0;k<3;k++)cyl(...at(m+.47,y-.37,v+1.48+k*1.68),.086,.085,cream,lightMat)
  }
 }
 // Light stone between the rails continues through the sheltered parts.
 for(let i=-14;i<14;i++){
  const sample=j=>{
   const {x,z,angle:a}=trainPose(st.centre+j);
   return [[x-2.04*cos(a),2.601,z+2.04*sin(a)],[x+2.04*cos(a),2.601,z-2.04*sin(a)]]
  };
  ribbon([sample(i),sample(i+1)],0xd4cabc,paving)
 }
}
// D: two gold hangers, a curved crest and a round train emblem.
function hangingName(st){
 const {at,part,angle}=st,u=12.7,v=4.69,h=5.76;
 const span=4.04;
 for(const s of [-1,1]){
  part(u,h+1.18,v+s*span/2,.047,2.94,.047,gilt,metal);
  for(let i=0;i<15;i++){
   const point=t=>at(u,h+.16+1.04*(1-t*t),v+s*span*.5*t);
   bar(point(i/15),point((i+1)/15),.045,.038,gilt,metal)
  }
  const turn=angle+s*PI/2;
  textPanel('D 区 彩 虹 桥 站',...at(u+s*.097,h+.061,v),3.78,.515,turn,null);
  textPanel('Zone D  Rainbow Station',...at(u+s*.097,h-.16,v),2.56,.175,turn,null);
  rod(at(u+s*.026,h+1.21,v),at(u+s*.107,h+1.21,v),.422,.422,0x9b3228,metal,cylinder);
  rod(at(u+s*.109,h+1.21,v),at(u+s*.12,h+1.21,v),.389,.389,0x102544,solid,cylinder);
  part(u+s*.129,h+1.24,v,.017,.185,.469,ivory);
  for(let k of [-1,0,1])part(u+s*.142,h+1.279,v+k*.137,.015,.073,.083,0x182543);
  part(u+s*.136,h+1.075,v,.018,.032,.492,ivory)
 }
 part(u,h,v,.176,.677,span,0x131d38);
 for(let k of [-1,1])part(u,h+k*.342,v,.19,.031,span,gilt,metal)
}
// A: the flight comes up between the restaurant glazing and the garden steps.
function galleryTerrace(st){
 const {part,panel,upper:y}=st;
 for(const s of [-1,1]){
  const u=8.5+s*1.73;
  part(u,y+1.476,5.98,.114,2.952,.117,bronze,metal,true);
  part(u,y+.26,5.98,.296,.52,.278,limestone,paving)
 }
 panel('↑   山顶花园    ·    临湖露台  →',8.5,y+2.611,5.91,3.39,.61,'#24382f');
 panel('孔桥站    ↓   站台',8.5,y+2.611,6.08,3.39,.61,'#24382f',undefined,true);
 part(8.5,y+2.95,5.98,3.81,.095,.261,gilt,metal);
 for(const [a,b] of [[-24,-19],[13,18],[26,31]]){
  for(const t of [a,b])part(t,y+1.42,-3,.15,2.84,.15,0x654533,planks,true);
  part((a+b)/2,y+2.84,-3,b-a+.29,.19,.23,0x745643,planks);
  for(let j=0;j<=13;j++)part(mix(a,b,j/13),y+2.95,-3,.134,.119,2.52,0x8a6949,planks)
 }
}


// The blue departure screen reads both simulated trains, including dwell.
let updateDeparture=()=>{};
function centralMonitor(st){
 const {part,at,angle}=st;
 const u=-5.26,v=3.84,h=5.76;
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=392;
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map:texture});
 for(let k of [-1,1]){
  const face=new T.Mesh(quad,mat);
  face.scale.set(2.24,1.142,1);face.rotation.y=angle+k*PI/2;
  face.position.set(...at(u+k*.118,h,v));scene.add(face);
  part(u,6.84,v+k*.78,.063,1.21,.057,iron,metal)
 }
 part(u,h,v,.215,1.26,2.36,0x20262c,metal);
 let shown='';
 updateDeparture=()=>{
  const approaching=fleet.map(t=>({t,d:wrapRail(st.d-t.distance)})).sort((a,b)=>a.d-b.d);
  const {t,d}=approaching[0];
  const state=t.hold>0&&stops[t.idx]===st?'停靠中':d<36?'列车进站':Math.ceil(d/10)*10+' m';
  const label=t.id+state;
  if(shown===label)return;
  shown=label;
  const text=(str,x,y,size,ink='#f0fbff')=>{
   ctx.fillStyle=ink;ctx.font='600 '+size+'px sans-serif';ctx.fillText(str,x,y)
  };
  ctx.fillStyle='#084187';ctx.fillRect(0,0,768,392);
  ctx.fillStyle='#1187ae';ctx.fillRect(0,0,768,112);
  text('C 区 中央站',36,73,52);text('Zone C   Central Station',398,71,27);
  text('0'+(t.id+1)+' 号列车',36,227,56);text(state,405,228,67,'#b8fa8d');
  text('下一站   D 区 彩虹桥站   →',39,336,43);texture.needsUpdate=true
 };
 updateDeparture()
}

// E remains outdoors. A forecourt and tree-lined path reach the foot of the falls.
function forestWalk(st){
 const {part,panel,at}=st;
 outletPath(st,[[-12,9],[16,9],[32,10],[45,10],[45,20]],4.5);
 const [x,,z]=at(45,0,20);
 const lane=[[x,z],[267,588],[255,571],[243,562],[228,559],[216,561],[216,564]];
 for(let i=1;i<lane.length;i++){
  stationPaths.push({a:lane[i-1],b:lane[i],w:3.08});
  gradePath(lane[i-1],lane[i],3.08,0xddd0b7,paving,.076)
 }
 for(let s of [-1,1])part(2.18+s*1.45,4.99,6.95,.063,5.19,.078,bronze,metal);
 panel('溪瀑步道   →',2.18,5.46,6.87,3.18,.58,'#233e38');
 panel('←   春笋站',2.18,5.46,7.02,3.18,.58,'#233e38',undefined,true)
}


// Wayfinding is read looking out of the station (+v). +u is the visitor's right.
function streetEntrance(st){
 const {style,exit:u,link:v,part,level,panel,width,frame,at}=st;
 const h=level(v),x=width/2-.105;
 const signs={
  canal:['水镇步道  ↗','B 区'],college:['↑   大学院落','D 区'],
  urban:['←  G21     G15  ↑','G 区'],shell:['←  H7     H1  →','H 区']
 };
 const [out,zone]=signs[style];
 const soft=style==='canal',tone=soft?'#4b3021':'#183237',span=min(width-.53,3.52);
 // A blade above the last opening can also be seen on the way back.

 for(let k of [-1,1])part(u+k*span*.41,h+3.068,v,.043,.72,.048,frame,metal);
 panel(out,u,h+2.617,v-.088,span,.549,tone);
 panel(zone+'  ·  '+st.name+'   ↑',u,h+2.617,v+.088,span,.549,tone,undefined,true);
 part(u,h+2.62,v,span+.05,.59,.131,frame);
 for(const s of [-1,1]){
  const k=u+(x+.47)*s;
  if(soft&&s<0)continue;
  const [X,,Z]=at(k,0,v+.54),base=hillAt(X,Z);
  if(abs(h-base)>.63||obstructed(X,base+1,Z,.4))continue;
  part(k,base+.34,v+.54,.84,.71,1.14,0xbbb09c,paving,true);
  part(k,base+.68,v+.54,.92,.097,1.22,limestone,paving);
  part(k,base+.748,v+.54,.78,.045,1.05,0x533725);
  for(let j=0;j<6;j++){
   const a=j*2.4;
   ball(...at(k+.224*sin(a),base+.89+.156*sin(j),v+.54+.32*cos(a)),.26,.215,.27,j%2?0x668841:0x54733d,grass)
  }
  if(soft)continue;
  part(k,base+1.14,v+.54,.057,.94,.056,0x61412d,planks);
  ball(...at(k,base+1.65,v+.54),.431,.392,.454,0x547035,grass)
 }
}
