'use strict';
// West to east, a single purple bow, twin white ribs and gold spandrel arches.
// Each deck supplies its real 3D centre line to the map and walking physics.
const safetyGlass=new T.MeshPhongMaterial({color:0xb0d7de,shininess:90,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
const whiteBridge=0xf5eee0,berry=0x655788,champagne=0xd5b877;
function smooth01(v){const t=clamp(v,0,1);return t*t*(3-2*t)}
function bridgeFloor(x,z,eye){
 for(const deck of crossings){
  if(x<deck.left||x>deck.right||z<deck.first||z>deck.last)continue;
  const at=deck.atZ(z);
  const u=abs(x-at.x)*at.cos;
  if(u>deck.w/2+.2||deck.elevated&&eye<at.y-.14)continue;
  if(u>deck.w/2-.47&&eye>at.y+.65&&eye<at.y+3.2)return null;
  return at.y
 }
}
function bridge(name,pts,width,height,edge,raised=false){
 const full=pts.length-1,first=pts[0][1],last=pts[full][1],half=width/2;
 const dz=(last-first)/full;
 function center(z){
  const f=clamp((z-first)/dz,0,full),i=min(full-1,floor(f));
  return mix(pts[i][0],pts[i+1][0],f-i)
 }
 function atZ(z){
  const a=Math.atan2(center(z+.75)-center(z-.75),1.5);
  return {x:center(z),y:height(z),cos:cos(a),sin:sin(a)}
 }
 const at=(z,u=0,v=0)=>{
  const a=atZ(z);
  if(name==='月亮桥'){
   // Finish flush with the straight edge of the station concourse.
   const t=ramp(0,4,min(z-first,last-z)),s=moonAxis.run/Math.hypot(1,moonAxis.run);
   return [a.x+u*(1-s*s*t)*Math.hypot(1,moonAxis.run),a.y+v,z-t*s*u]
  }
  return [a.x+a.cos*u,a.y+v,z-a.sin*u]
 };
 const absolute=(z,u,y)=>at(z,u,y-height(z));
 const [l,,r]=bounds(pts);
 crossings.push({name,pts,w:width,atZ,first,last,left:l-width,right:r+width,elevated:raised});
 const n=Math.ceil((last-first)/1.56);
 const sample=op=>Array.from({length:n+1},(_,i)=>op(mix(first,last,i/n)));
 const strip=(u,v,U,V,col,mat=solid,cast=true)=>ribbon(sample(z=>[at(z,u,v),at(z,U,V)]),col,mat,cast);
 strip(-half,0,half,0,0xcbbda3,paving);
 strip(-half+.32,-.69,half-.32,-.69,0xaaa18c);
 for(let s of [-1,1]){
  const h=s*half,g=h-s*.17;
  strip(h,0,h,-.46,edge,metal);
  strip(h,-.46,h-s*.32,-.69,0xd8cbb0);
  strip(h+s*.014,-.14,h+s*.014,-.22,cream,trimLight,false);
  strip(h,0,h-s*.4,.025,edge,metal);
  strip(h-s*.4,.025,h-s*.46,.013,0x695c42);
  strip(g,.135,g,1.12,0xdbeaea,safetyGlass,false);
  for(let i=0;i<n;i++){
   const a=mix(first,last,i/n),b=mix(first,last,(i+1)/n);
   bar(at(a,g,.087),at(b,g,.087),.117,.175,0x756e62,metal,false);
   bar(at(a,g,1.13),at(b,g,1.13),.083,.079,0x705943,metal,false);
   bar(at(a,g,1.077),at(b,g,1.077),.051,.031,cream,trimLight,false);
   rod(at(a,g,.12),at(a,g,1.13),.036,.043,0x86979a,metal,unit,false);
   if(i%5===0){
    bar(at(a,g-s*.075,.072),at(a+.36,g-s*.075,.072),.045,.057,cream,lightMat,false)
   }
  }
 }
 return {at,absolute,center,height}
}
// Narrow infill along the approaches. The canal under the central span remains open.
for(const [a,b] of [[257,487],[557,757]]){
 const row=spine.filter(([,z])=>z>=a&&z<=b);
 const side=s=>row.map(([x,z])=>[x+s*(z>425&&z<580?16:13.65),z]);
 const east=side(1);
 if(a===557){
  // Stop the grass at the diagonal timber quay under the south arch.
  east[0]=[800,557];east[1]=[806,562];east[2]=[811,567];east[3]=[815,572]
 }
 const p=side(-1).concat(east.reverse());
 infill.push(p);shapeFloor(p,2.395,0x82994e,grass);
 const z=a<400?b:a,x=row.find(k=>k[1]===z)[0];
 bar([x-16,1,z],[a===557?800:x+16,1,z],.52,2.8,0xae997b,paving)
}
function moonCrossing(){
 const c=505.8,r=22.85,project=1/hypot(1,moonAxis.run);
 // Continue over the D track at concourse level. The north end meets the G bank.
 const approach=Array.from({length:81},(_,i)=>{
  const z=mix(moonAxis.north,moonAxis.south,i/80);
  return [moonX(z),z]
 });
 const {at,absolute,center}=bridge('月亮桥',approach,7.1,z=>8.92+.32*smooth01((27-abs(z-c))/17),0xf4f3e8,true);
 for(const z of [464,473])for(const s of [-1,1]){
  const [X,,Z]=at(z,s*2.59),h=8.24-hillAt(X,Z);
  if(h>.1)cyl(X,8.24-h/2,Z,.42,h,ivory)
 }
 gradePath([629.4,454],[629,433],7.46,0xe4d6bf,paving,.06);
 gradePath([629,433],[643,433],5.8,0xe4d6bf,paving,.06);
 gradePath([629,433],[631.8,427],5.44,0xe4d6bf,paving,.055);
 // The bow and its reflection read as one circle, with the crossing cables on one side.
 const hoop=(t,rad=0,u=0)=>absolute(c-project*(r+rad)*cos(t),-3.84+u+.58*sin(t),.14+(r+rad)*sin(t)*.92);
 const curve=(a,b,d,e,col,mat)=>ribbon(Array.from({length:109},(_,i)=>[hoop(i*PI/108,a,b),hoop(i*PI/108,d,e)]),col,mat);
 for(let s of [-1,1]){
  curve(-.79,s*.59,.79,s*.59,berry,metal);
  curve(s*.79,-.59,s*.79,.59,0x57496f,metal);
  curve(.59,s*.6,.68,s*.6,0xefabd0,trimLight);
  const [x,,z]=hoop(s===1?PI:0);
  box(x,.17,z,1.58,.71,2.16,0x5e526a,solid,Math.atan(moonAxis.run));
  for(let i=0;i<3;i++){
   const z1=c+s*(2.4+5.5*i),z2=c+s*(11-9.8*i);
   const p=hoop(Math.acos((c-z1)/r),-.71,.24);
   const q=at(c+(z2-c)*project,-3.27,.02);
   rod(p,q,.081,.081,0xd5d8df,metal,cylinder);
   rod(p,V(...p).lerp(V(...q),.079).toArray(),.095,.095,0x7a7e8a,metal,cylinder)
  }
  for(let k of [-1,1]){
   const pad=at(c+s*19*project,k*2.62,-.74);
   cyl(pad[0],pad[1]/2,pad[2],.41,pad[1]+.25,whiteBridge)
  }
 }
}
function goldCrossing(){
 // Continue over the track to the gap between C4 and C5.
 const x=978,pts=Array.from({length:20},(_,i)=>[969+9*smooth01(i/9),553+5*i]);
 // Clear the railway, then descend to the C court. Ease into the slope
 // over the first and last 3 metres. The piers follow the same section.
 const landing=surfaceY(x,648)+.075;
 function profile(z){
  if(z<=611)return 2.48+6.42*smooth01((z-553)/45);
  const d=clamp(z-611,0,37);
  const run=d<3?d*d/6:d>34?34-(37-d)**2/6:d-1.5;
  return mix(bayY,landing,run/34)
 }
 const {at,height,absolute}=bridge('拱桥',pts,7.2,profile,champagne,true);
 const start=558,len=15.75;
 for(const z of [629,641]){
  const y=height(z)-.74;
  box(x,(ground+y)/2,z,5.53,y-ground,.95,limestone);
  box(x,y-.24,z,6.69,.46,1.28,ivory);
  block(x,z,5.53,.95,ground,y)
 }
 for(let z=637;z<648;z++){
  const y=height(z+.5)-.58;
  box(x,(ground+y)/2,z+.5,6.36,y-ground,1.02,limestone);
  block(x,z+.5,6.36,1,ground,y)
 }
 for(let s of [-1,1]){
  const a=at(604,s*3.2,-.74),b=at(621,s*3.2,-.74);
  bar(a,b,.46,.32,champagne,metal);
  for(const z of [605,621])rod(absolute(z,s*3.19,2.37),at(z,s*3.19,-.7),.58,.67,champagne)
 }
 gradePath([978,646],[978,665],6.37,0xd9c5a9,paving,.071);
 for(let j=0;j<=4;j++){
  const a=start+j*len;
  box(at(a)[0],.16,a,6.73,.52,.96,limestone);
  for(let s of [-1,1]){
   const u=3.22*s;
   const top=z=>height(z)-.76;
   if(j===4)continue;
   const toe=z=>z>602?2.24:.33;
   const arc=t=>absolute(a+len*t,u,mix(mix(toe(a),toe(a+len),t),top(a+len*t),4*t*(1-t)));
   for(let i=0;i<27;i++){
    let A=arc(i/27),B=arc((i+1)/27);
    bar(A,B,.48,.43,champagne,metal);
    bar([A[0]+s*.25,A[1],A[2]],[B[0]+s*.25,B[1],B[2]],.042,.073,cream,trimLight,false)
   }
   if(j>0){
    rod(absolute(a,u,.21),at(a,u,-.71),.26,.26,champagne,metal);
    for(let d of [-1,1])for(let k=0;k<18;k++){
     const point=t=>absolute(a+d*(.93-.93*cos(t)),u,top(a)-1.025+sin(t));
     bar(point(k*PI/18),point((k+1)*PI/18),.27,.19,champagne,metal)
    }
   }
  }
 }
}
function rainbowCrossing(){
 const {at,absolute,center,height}=bridge('彩虹桥',spine,7.55,z=>2.45+8.25*smooth01(min(z-257,757-z)/133),whiteBridge,true);
 for(let z of [290,316,341,369,397,421,468,594,622,648,671,700,725]){
  const x=center(z),h=height(z)-.74;
  cyl(x,h/2,z,.76,h,0xe5dfcd);block(x,z,1.48,1.48,0,h);
  for(let s of [-1,1])bar(at(z,0,-2.1),at(z,s*2.99,-.68),.79,.69,0xe8dfd0)
 }
 const z0=486,z1=554;
 for(const s of [-1,1]){
  const arch=t=>absolute(mix(z0,z1,t),s*(5.23-2.29*sin(PI*t)),.49+25.15*4*t*(1-t));
  // Tangential fork from the handrail into the main rib, meeting at the exact same point.
  const end=t=>{
   const far=t>.5,f=far?1-t:t;
   const join=.338,joinZ=mix(z0,z1,far?1-join:join);
   const z=mix(far?z1+17:z0-17,joinZ,f/.38);
   const m=clamp(f/.38,0,1);
   const dy=arch(join)[1]-10.38;
   return absolute(z,s*mix(3.59,5.23-2.29*sin(PI*join),smooth01(m)),10.38+dy*m*m*(1.52-.52*m))
  };
  for(let i=0;i<100;i++){
   let t=i/100,b=(i+1)/100,A=arch(t),B=arch(b);
   bar(A,B,1.11,1.4,whiteBridge,metal);
   bar([A[0]+s*.61,A[1]+.45,A[2]],[B[0]+s*.61,B[1]+.45,B[2]],.11,.091,cream,trimLight,false);
   if(i<38||i>=62)bar(end(t),end(b),.79,.81,whiteBridge,metal);
   if(i%8===2&&A[1]>11.9){
    const q=at(mix(z0,z1,t),s*3.63,-.2);
    rod(A,q,.062,.062,0xbdb59e,metal,cylinder);
    rod(q,V(...q).lerp(V(...A),.09).toArray(),.13,.13,champagne,metal,cylinder)
   }
  }
  for(let t of [0,1]){
   const [x,,z]=arch(t);
   cyl(x,.3,z,1.23,1.44,limestone);block(x,z,2.32,2.32,0,1)
  }
 }
 for(let t of [.32,.46,.6])bar(archAcross(t,-1),archAcross(t+.08,1),.88,.73,whiteBridge,metal);
 function archAcross(t,s){return absolute(mix(z0,z1,t),s*(5.23-2.29*sin(PI*t)),.49+25.15*4*t*(1-t))}
}
moonCrossing();rainbowCrossing();goldCrossing();

// Two short crossings over the F–G inlet. The lakeside walk follows the
// oblique alignment of the railway. Both decks stay low at the landings.
function canalSpan(a,b,width,rise){
 const len=pathDistance(a,b),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
 const half=width/2,n=Math.ceil(len/1.45);
 const level=t=>ground+.106+rise*sin(t*PI)**2;
 const at=(t,v,h=0)=>[mix(a[0],b[0],t)-v*dz,level(t)+h,mix(a[1],b[1],t)+v*dx];
 const steps=Array.from({length:n+1},(_,i)=>i/n);
 const band=(v,w,h,col,mat)=>ribbon(steps.map(t=>[at(t,v,h),at(t,w,h)]),col,mat);
 registerBridge(a,b,width,level(0));
 gardenDeck((a[0]+b[0])/2,(a[1]+b[1])/2,abs(a[0]-b[0])+width,abs(a[1]-b[1])+width,(x,z)=>{
  const t=((x-a[0])*dx+(z-a[1])*dz)/len;
  if(t>=0&&t<=1&&abs((z-a[1])*dx-(x-a[0])*dz)<=half)return level(t)
 });
 band(-half,half,0,0xe6dac5,paving);
 const bottom=t=>-.48-.65*(2*t-1)**4;
 ribbon(steps.map(t=>[at(t,half,bottom(t)),at(t,-half,bottom(t))]),0xadab9d,solid);
 for(const s of [-1,1]){
  const v=s*(half-.17);
  ribbon(steps.map(t=>[at(t,s*half,0),at(t,s*half,bottom(t))]),whiteBridge,solid);
  band(v-s*.27,v-s*.33,.007,0x918877,metal);
  const rail=[[0,-.07],[1,-.07],[1,.07],[0,.07]].map(([t,d])=>{
   const [x,,z]=at(t,v+d);return [x,z]
  });
  polyBlock(rail,level(0)-.3,level(.5)+1.08);
  ribbon(steps.map(t=>[at(t,v,.18),at(t,v,1.02)]),0xb7d2d1,safetyGlass,false);
  for(let i=0;i<=n;i++){
   const t=i/n;
   bar(at(t,v),at(t,v,1.085),.067,.068,0x69635d,metal,false);
   if(!i)continue;
   for(const [side,h,w,d,col,m] of [[v,.075,.34,.15,whiteBridge,solid],[v,1.08,.11,.08,0x926747,metal],[v,.22,.05,.05,0x7e7364,metal],[s*half,-.16,.04,.048,0xffdfa6,trimLight]]){
    bar(at(t-1/n,side,h),at(t,side,h),w,d,col,m,false)
   }
  }
 }
 for(let i=1;i<n;i++)bar(at(i/n,-half+.52,.004),at(i/n,half-.52,.004),.02,.008,0xb3a797,solid,false);
 for(const t of [.094,.906]){
  const h=level(t)-.3;
  bar(at(t,-half+.21,-h/2-.42),at(t,half-.21,-h/2-.42),1.05,h+.32,0xb2ac9c,paving);
  bar(at(t,-half+.08,-.68),at(t,half-.08,-.68),1.54,.37,whiteBridge)
 }
}
canalSpan([447.65,291.65],[472.12,291.65],8.04,.38);
canalSpan([435.6,338.65],[459.21,351.25],4.9,.56);
