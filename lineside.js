'use strict';
// Chainage is local to a stop. All markings follow the curve with the rails.
function crossingsOnFoot(){
 for(const [i,offset,len,right] of [
  [0,-45,4.8,5.5],[0,62,6.3,2.5],[1,23,6.5,2.47],[2,41,11,5.6],
  [2,147,8.6,2.54],[3,-47,4.8,2.5],[3,49,6,2.7],[4,-46,5.73,2.6],
  [4,54,5.45,2.6],[5,-79,4.5,2.5],[5,54,5.4,2.5],[5,198,5,2.5],
  [6,-91,5,2.5],[6,101,7.27,2.6],[7,-86,5.7,2.5],[7,24,5,2.5]
 ]){
  const d=stops[i].centre+offset,pt=(u,v,h=2.612)=>railEdge(d+u,v,h);
  const a=-len/2,b=len/2,l=-2.6,r=right;
  const n=Math.ceil(len);
  ribbon(Array.from({length:n+1},(_,k)=>[pt(mix(a,b,k/n),l),pt(mix(a,b,k/n),r)]),0xe3d9c8,paving,false);
  for(const u of [a,b])bar(pt(u,l,2.62),pt(u,r,2.62),.13,.012,0xe3ac45,solid,false);
  if(len>5)for(const s of [-1,1]){
   for(let q=l-len;q<=r;q+=1.34){
    const A=max(0,l-q),B=min(len,r-q);
    if(B-A<.02)continue;
    const line=t=>pt(s*(a+t),q+t,2.626);
    bar(line(A),line(B),.079,.014,0xd99826,solid,false)
   }
  }
  const base=b+1.35;
  cyl(...pt(base,l-.29,3.15),.061,1.52,iron);
  const angle=trainPose(d+base).angle;
  box(...pt(base,l-.29,4.01),.32,.67,.28,0x253633,metal,angle);
  for(const k of [-1,1])ball(...pt(base-.149,l-.29,4.01+k*.137),.097,.092,.098,k===1?0x74e5a4:0x344144,k===1?lightMat:solid)
 }
}
crossingsOnFoot();

// The two long elevations face each other across the lawn. Their shared
// axis comes from the roof lines in the site aerial, not the diagonal quay.
function courtPoint(u,y,v){
 return [courtX+cos(courtAngle)*u*courtWidth+sin(courtAngle)*v,y,courtZ-sin(courtAngle)*u*courtWidth+cos(courtAngle)*v]
}
function courtPlan(u,v){
 const [x,,z]=courtPoint(u,0,v);
 return [x,z]
}
function islandLoggia(){
 const a=courtAngle,h=ground,stone=0xf3eddc,lintel=0xfffff4,base=0xd4c9b2;
 const point=(u,y,v)=>courtPoint(u,h+y,v-15.3);
 const slab=(u,y,v,w,d,l,c,m=solid)=>box(...point(u,y,v),w*courtWidth,d,l,c,m,a);
 const wall=(u,v,w,l,H)=>{
  const plan=rectPoly(...courtPlan(u,v-15.3),w*courtWidth,l,a);
  polyBlock(plan,0,h+H)
 };
 footprints.push({poly:rectPoly(...courtPlan(0,-15.3),43.4*courtWidth,11.1,a),col:'#f1ead8'});
 // Only the central room and piers are solid. Both arcades are walkable.
 slab(0,.04,0,43.9,.19,11.35,0xe6dac5,paving);
 slab(0,4.32,0,10.9,8.65,10.72,stone);
 wall(0,0,10.9,10.72,14);
 function arch(u,v,width,level,rise,side){
  const outer=width/2,inner=outer-.305;
  const rim=(t,r,offset)=>point(u+r*cos(t),level+rise*r/outer*sin(t),v+offset*side);
  skinGrid(18,1,(s,q)=>rim(s*PI,mix(inner,outer,q),.061),lintel,solid);
  skinGrid(18,1,(s,q)=>rim(s*PI,inner,-.63*q),base,solid);
  skinGrid(18,1,(s,q)=>{
   const p=rim(s*PI,outer,0);
   p[1]=mix(p[1],h+level+rise+.21,q);return p
  },stone,solid);
  slab(u,level+rise-.14,v,.37,.54,.49,lintel)
 }
 for(const s of [-1,1]){
  for(let j=0;j<=4;j++){
   const u=s*(5.42+3.95*j);
   for(const side of [-1,1]){
    const v=side*5.06;
    slab(u,3.49,v,.763,6.92,.84,stone);
    for(const [y,w,H] of [[.39,1.15,.63],[.8,.982,.16],[5.39,1.04,.174],[5.58,1.18,.12]])
     slab(u,y,v,w,H,w,lintel);
    wall(u,v,.89,.91,7.4);
    if(j)arch(u-1.975*s,v+side*.32,3.43,5.53,1.783,side)
   }
  }
  for(const side of [-1,1])slab(13.29*s,7.77,side*5.412,15.95,1.04,.43,stone);
  // Triangular pediments above the two short porticoes.
  for(const side of [-1,1]){
   const edge=(v,h)=>point(s*21.86,h,side*v);
   surface([...edge(0,7.99),...edge(5.52,7.99),...edge(0,9.72)],[0,1,2],stone);
   bar(edge(0,9.78),edge(5.78,8.02),.52,.205,lintel)
  }
  for(const v of [1.44,-1.44]){
   const u=s*21.22;
   cyl(...point(u,3.69,v),.285,7.32,stone);
   wall(u,v,.63,.63,7.4)
  }
  slab(21.22*s,7.61,0,.59,1.31,10.54,stone);
  for(let j of [-1,0,1]){
   const u=3.24*j,v=s*5.38;
   slab(u,2.86,v,2.33,5.51,.11,0x34494d,glass);
   arch(u,v+s*.296,2.93,5.31,1.5,s);
   for(let k of [-1,0,1])slab(u+.69*k,2.84,v+s*.12,.048,5.49,.068,bronze);
   for(let y of [1.41,3.62,5.46])slab(u,y,v+s*.12,2.32,.052,.068,bronze);
   for(let k of [-1,1])slab(u+k*1.4,2.79,v+s*.188,.32,5.48,.44,lintel)
  }
  // Low balustrade and paired urns on each wing.
  for(let k=0;k<=6;k++){
   const u=s*(6.1+2.46*k);
   for(const side of [-1,1]){
    const v=side*5.08;
    slab(u,9.03,v,.37,.96,.41,stone);
    if(k%2===0){
     cyl(...point(u,9.63,v),.139,.32,lintel);
     ball(...point(u,9.88,v),.249,.313,.25,lintel)
    }
   }
  }
  for(let j=-22;j<=22;j++)cyl(...point(.902*j,8.91,s*5.08),.056,.73,stone);
  slab(0,9.35,s*5.08,42.32,.148,.269,stone)
 }
 for(const [y,w,d,H,c] of [[8.03,43.1,11.29,.39,stone],[8.31,43.64,11.61,.168,base],[8.52,43.98,11.83,.27,lintel],[8.71,42.07,10.22,.13,0xaaa48c]]){
  slab(0,y,0,w,H,d,c)
 }
 for(const [y,w,H,c] of [[9.83,10.47,4.17,stone],[12.05,10.97,.28,lintel],[13.49,7.53,2.67,stone],[14.94,7.92,.286,lintel],[16.45,4.86,2.93,0x7c7b70],[18.08,5.32,.347,lintel],[18.44,4.44,.396,base]]){
  slab(0,y,0,w,H,w,c)
 }
 for(const s of [-1,1]){
  for(let k=-2;k<=2;k++){
   slab(k*1.16,16.48,s*2.44,.236,2.93,.34,lintel);
   slab(s*2.44,16.48,k*1.16,.34,2.93,.236,lintel)
  }
  for(const side of [-1,1])slab(s*4.92,10.18,side*5.26,.59,3.72,.48,lintel);
  for(const y of [10.86,11.36])slab(0,y,s*5.259,10.31,.17,.214,base)
 }
 cyl(...point(0,19.08,0),1.02,.91,gilt,metal);
 rod(point(0,19.38,0),point(0,30.76,0),.682,.682,0xd6a141,metal,new T.ConeGeometry(1,1,14));
 ball(...point(0,30.54,0),.275,.294,.28,gilt,metal);
 rod(point(0,30.54,0),point(0,32.16,0),.078,.078,bronze);
 surface([...point(0,32.11,0),...point(0,31.42,0),...point(-1.33,32.05,0)],[0,1,2],bronze);
 const path=(p,w)=>avenue(p.map(([u,v])=>courtPlan(u,v)),w);
 path([[-22.7,-8.6],[0,-8.6],[22.7,-8.6]],2.36);
 path([[-24.5,7.4],[.1,7.4],[24.8,7.4]],2.61);
 for(const s of [-1,1]){
  path([[s*22.3,-8.6],[s*24.91,-6],[s*25.88,2.7],[s*24.75,7.4],[s*24.73,21.04],[s*22.21,24.44],[s*16.41,25.61],[0,25.61]],2.34)
 }
 const gate=courtPlan(0,25.61);
 // A flush stone compass between the gate and the island portico.
 const disc=(r,y,tone,mat=paving)=>gradePatch(Array.from({length:48},(_,k)=>
  [gate[0]+r*cos(k*TAU/48),gate[1]+r*sin(k*TAU/48)]),tone,mat,y);
 disc(5.47,.098,0xbdb29c);disc(5.22,.116,0xede2cc);disc(4.4,.132,0xac9474);
 disc(4.17,.147,0xded3bd);disc(1.62,.16,bronze,metal);disc(1.4,.18,0xf7e4b3);
 for(let k=0;k<12;k++){
  const a=k*PI/6-courtAngle;
  const p=(r,t)=>[gate[0]+r*cos(a+t),gate[1]+r*sin(a+t)];
  gradePatch([p(1.65,-.111),p(k%3?3.08:4.11,0),p(1.65,.111)],0x9d8062,paving,.157)
 }
 avenue([courtPlan(0,21.04),gate,[417.2,568.6],[422.5,572.3],[427.59,575.15],[431.4,578.12]],3.84);
 // Paving for the two porticoes and the approach to the lawn.
 for(const u of [-11.345,11.345])path([[u,-9],[u,-14.4]],2.23);
 for(const [w,v] of [[11,-8.1],[9,7.82]])for(let k=0;k<2;k++)
  slab(0,.079+.094*k,15.3+v+(v<0?-1:1)*k*.39,w-.52*k,.21,1.08,base,paving)
}
islandLoggia();

function islandHall(){
 const [x,z]=courtPlan(0,15.57),a=courtAngle;
 const pt=(u,y,v)=>courtPoint(u,y,v+15.57);
 const slab=(u,y,v,w,h,d,c,m=solid)=>box(...pt(u,y,v),w*courtWidth,h,d,c,m,a);
 const pale=0xefe0c1,wall=0xefe3cc,tile=0xa45540;
 const p=rectPoly(x,z,45.4*courtWidth,10.5,a);
 footprints.push({poly:p,col:'#d7bf99'});polyBlock(p,0,12.4);
 slab(0,6.15,0,45.4,7.55,10.5,pale);
 slab(0,11.9,0,12.45,4.77,11.76,wall);
 hip(x,z,46.11*courtWidth,10.94,9.84,2.95,tile,a);hip(x,z,12.96*courtWidth,12.12,14.37,2.98,tile,a);
 for(const side of [-1,1]){
  for(let j=-7;j<=7;j++){
   const u=3*j,v=side*(abs(j)<3?5.52:5.38);
   const window=(y,h,w,r)=>{
    slab(u,y,v,w,h,.24,0x304151,glass);
    for(const s of [-1,1]){
     slab(u+s*(w/2+.13),y,v+side*.09,.21,h+.49,.41,ivory);
     slab(u+s*w*.17,y,v+.18*side,.052,h,.066,pale)
    }
    for(let k=-2;k<=2;k++)slab(u,y+k*h*.201,v+.18*side,w,.069,.06,pale);
    if(r)for(let i=0;i<14;i++){
     const point=t=>pt(u+(w*.5+.11)*cos(PI*t/14),y+h/2+(w*.5+.11)*sin(PI*t/14),v+.08*side);
     bar(point(i),point(i+1),.36,.21,ivory)
    }
   };
   window(5.74,j===0?5.94:4.02,j===0?1.94:1.32,j===0);
   if(abs(j)<=1){
    slab(u,11.85,5.88*side,1.49,2.38,.23,0x344445,glass);
    for(let k=0;k<12;k++){
     const arch=t=>pt(u+.82*cos(PI*t/12),13+.83*sin(PI*t/12),6.04*side);
     bar(arch(k),arch(k+1),.32,.19,ivory)
    }
   }
   if(abs(j)>2&&j%2===0){
    slab(u,10.62,4.66*side,1.38,1.53,1.5,ivory);
    slab(u,10.69,5.43*side,.74,1.14,.15,0x40515d,glass);
    slab(u,11.41,4.79*side,1.62,.183,1.69,0x795552)
   }
  }
  for(let j=-7;j<=8;j++){
   const u=j*3-1.5;
   cyl(...pt(u,6.13,side*5.55),.216,7.46,ivory);
   for(const y of [2.79,9.3])slab(u,y,5.52*side,.68,.42,.65,ivory)
  }
  for(const y of [2.71,8.99,9.81])slab(0,y,5.4*side,46.33,.31,.84,ivory);
  for(let k=-2;k<=2;k++){
   cyl(...pt(k*2.81,14.75,side*5.71),.17,.89,ivory);
   ball(...pt(k*2.81,15.27,side*5.71),.29,.41,.29,ivory)
  }
  slab(0,14.25,5.8*side,12.91,.49,.79,ivory)
 }
 for(let j=0;j<4;j++)slab(0,ground+.117*j,7.3-.38*j,10-j*.4,.32,2.4,limestone,paving);
 for(const s of [-1,1]){
  for(let y of [2.71,8.99,9.78])slab(22.79*s,y,0,.65,.34,11.78,ivory);
  for(let j of [-5.07,-1.66,1.66,5.07]){
   slab(22.83*s,6.02,j,.39,7.27,.4,ivory);
   for(const y of [2.91,8.65])slab(22.91*s,y,j,.53,.42,.68,ivory)
  }
  for(let j of [-3.46,0,3.46]){
   for(let k of [-1,1])slab(22.873*s,6,j+.3*k,.077,4.31,.051,pale);
   for(let k of [-2,-1,1,2])slab(22.87*s,6+.79*k,j,.073,.053,1.73,pale);
   slab(22.92*s,8.27,j,.33,.22,2.31,ivory);
   slab(22.99*s,8.44,j,.4,.12,2.42,wall);
   slab(22.75*s,6,j,.14,4.31,1.68,0x34464d,glass);
   for(let i of [-1,1])slab(22.87*s,6,j+i, .28,4.56,.22,ivory);
   for(let y of [3.82,5.99,8.19])slab(22.83*s,y,j,.21,.14,2.27,ivory)
  }
 }
}
islandHall();

// Glass circulation gallery across the last S bend before Kongqiao.
// Both ends sit on the upper court; the lower route stays open.
function hillGallery(){
 const A=[1038,424.3],B=[1083,442.1],y=10.49;
 const dx=B[0]-A[0],dz=B[1]-A[1],len=hypot(dx,dz),n=Math.ceil(len/1.48);
 const pt=(k,h,v)=>[mix(A[0],B[0],k/n)-v*dz/len,y+h,mix(A[1],B[1],k/n)+v*dx/len];
 const b=(v,h,w,H,c,m)=>bar(pt(0,h,v),pt(n,h,v),w,H,c,m);
 b(0,-.33,4.76,.68,ivory);b(0,3.96,4.92,.31,0xd3c8b2,metal);
 for(const s of [-1,1]){
  b(2.08*s,1.87,.1,3.76,0x73919d,lakeGlass);
  b(2.32*s,.12,.16,.24,bronze);b(2.42*s,3.9,.087,.099,cream,trimLight);
  for(let k=0;k<=n;k++)rod(pt(k,.12,s*2.18),pt(k,3.86,s*2.18),.086,.114,0x687478,metal)
 }
 for(let k=4;k<n;k+=5)bar(pt(k,-.68,-1.9),pt(k,-.68,1.9),.163,.092,cream,lightMat);
 // Return wall and the reveal of the stone portal under the walkway.
 for(const end of [1078.4,1162.55]){
  const x=end,z=440.06;
  for(const s of [-1,1]){
   const Z=z+s*5.26;
   box(x,5.55,Z,1.14,6.27,.74,ivory);
   box(x,6.56,Z,1.46,.24,.97,limestone)
  }
  const path=[];
  for(let j=0;j<=28;j++){
   const a=j*PI/28,p=[x,6.54+3.07*sin(a),z-4.97*cos(a)];
   path.push([p,[x,10,p[2]]]);
   if(j)bar(path[j-1][0],p,.76,.37,ivory)
  }
  ribbon(path,0xe9ddc4,solid);
  for(let k=-4;k<=4;k++)box(x,9.96,z+k*1.19,1.24,.42,1.2,ivory)
 }
}
hillGallery();

// Retaining walls with glazed parapets linking the lower rail cut to the
// higher lane. The low end fades into planted verges, clear of the entrances.
function cutWall(index,start,finish,side,offset,glazed){
 const d=stops[index].centre;
 const h=u=>ground+.26+(glazed?2.47:1.03)*fade(u,start,start+7,finish-7,finish);
 const pt=(u,dh,v=0)=>railEdge(d+u,side*(offset+v),h(u)+dh);
 for(let u=start;u<finish;u++){
  const a=railEdge(d+u,offset*side,ground),b=railEdge(d+u+1,offset*side,ground);
  ribbon([[a,pt(u,0)],[b,pt(u+1,0)]],0xcdbc9e,paving);
  const inside=t=>{
   const p=pt(t,0,glazed?6:1.35);
   p[1]=surfaceY(p[0],p[2])+.025;
   return p
  };
  ribbon([[pt(u,0),inside(u)],[pt(u+1,0),inside(u+1)]],0x779442,grass);
  bar(pt(u,0),pt(u+1,0),.53,.19,ivory);
  if(glazed&&u>=start+5&&u<finish-5){
   ribbon([[pt(u,.09),pt(u,1.19)],[pt(u+1,.09),pt(u+1,1.19)]],0xb2d5d9,safetyGlass);
   bar(pt(u,1.21),pt(u+1,1.21),.07,.077,iron);
   if(u%2===0)rod(pt(u,.02),pt(u,1.21),.054,.054,bronze)
  }
  if(u%4===0)rod(a,pt(u,.07),.21,.23,limestone);
  if(!glazed)hedge(...pt(u,.32,.33),.78,.53,.72,0x577032);
  const [x,,z]=pt(u+.5,0);
  block(x,z,.78,.78,ground,h(u)+.51)
 }
}
cutWall(7,-68,-22,1,7.92,true);
cutWall(7,17,33,1,7.18,true);
cutWall(5,219,264,1,4.41,false);
// Leave a break for the eastern road crossing.
cutWall(6,89,108,-1,6.34,true);

// White arch arcade following the water-town curve, close to the train.
function canalArcade(){
 const d=stops[1].centre;
 const pt=(u,y,v)=>railEdge(d+u,-v,y);
 for(let j=0;j<9;j++){
  const u=91+5*j;
  const a=pt(u,2.4,5.46),b=pt(u,6.6,5.46);
  rod(a,b,.72,.81,ivory);rod(pt(u,2.4,5.46),pt(u,2.93,5.46),1.16,1.14,limestone);
  block(a[0],a[2],.76,.75,0,7.14);
  if(j===8)break;
  const line=[];
  for(let k=0;k<=12;k++){
   const t=k*PI/12,v=u+2.5-2.19*cos(t);
   const p=pt(v,5.27+2.11*sin(t),5.46);
   line.push([p,pt(v,8.03,5.46)]);
   if(k>0)bar(line[k-1][0],p,.72,.33,ivory)
  }
  ribbon(line,0xe7d8c1);
  for(let v of [5.46,8.54])bar(pt(u,7.93,v),pt(u+5,7.93,v),3.36,.53,ivory);
  bar(pt(u,8.39,5.29),pt(u+5,8.39,5.29),.35,.48,0x99543d,masonry);
  bar(pt(u,8.21,3.94),pt(u+5,8.21,3.94),.15,.108,cream,trimLight)
 }
}
canalArcade();

// Gold and dark glass at G22 facing the station, and a colonnade above the
// lakeside walk along G1 and G2. The view through the undercroft stays open.
function cityPromenade(){
 const upper=siteLevel.G22;
 box(657.56,(upper+ground)/2,398.35,30.81,upper-ground,1.21,0x29404d,lakeGlass);
 for(let j=0;j<=20;j++)box(642.47+j*1.51,(upper+ground)/2,397.68,.11,upper-ground,.23,0x313737,metal);
 for(let h of [ground+.26,ground+3.7,upper]){
  box(657.56,h,397.52,31.3,.44,1.46,0xd8ab59,metal);
  box(657.56,h+.27,397.03,31.3,.07,.76,cream,trimLight)
 }
 gradePath([637,394],[687,394],4.9,0xe2d0ae,paving,.057);
 for(const x of [643,655,666])for(let k=-3;k<=3;k++)hedge(x+k,2.96,396.61,.72,.66,.59,0x66813e);
 for(const [a,b] of [[640,678],[690,736],[750,779]]){
  const x=(a+b)/2,w=b-a;
  box(x,8.6,473.26,w,.56,9.68,ivory,paving);
  box(x,8.96,473.2,w,.23,9.52,0xc8bba6,paving);
  box(x,8.39,477.97,w,.119,.41,cream,trimLight);
  edgeRail([a,477.66],[b,477.66],9.08,1.02,bronze,1.71);
  for(let i=0,n=Math.round(w/5.13);i<=n;i++){
   const X=mix(a+.41,b-.41,i/n);
   cyl(X,5.37,476.7,.354,5.92,ivory);
   cyl(X,8.12,476.7,.59,.48,limestone);
   block(X,476.7,.78,.78,ground,8.4)
  }
 }
}
cityPromenade();
