'use strict';
// Sample a continuous closed spline, keeping the train under the A gallery.
const routePoints=railLoop.slice(0,-1).map(([x,z])=>V(x,0,z));
const loopCurve=new T.CatmullRomCurve3(routePoints,true);
loopCurve.arcLengthDivisions=6000;
const lengthRail=loopCurve.getLength();
const wrapRail=d=>(d%lengthRail+lengthRail)%lengthRail;
function railPoint(distance){
 const t=((distance%lengthRail)+lengthRail)%lengthRail;
 const p=loopCurve.getPointAt(t/lengthRail);
 return [p.x,p.z]
}
const trackLine=Array.from({length:1001},(_,i)=>railPoint(i*lengthRail/1000));
// Bucket whole segments, including those crossing a cell boundary. Planting
// tests query only the bins under the proposed canopy or patch of lawn.
const railBins=new Map();
for(let i=1;i<trackLine.length;i++){
 const [a,b]=trackLine[i-1],[x,z]=trackLine[i];
 for(let u=floor(min(a,x)/16);u<=floor(max(a,x)/16);u++)
  for(let v=floor(min(b,z)/16);v<=floor(max(b,z)/16);v++){
   const k=u*128+v;
   if(!railBins.has(k))railBins.set(k,[]);
   railBins.get(k).push(i)
  }
}
function nearTrack(x,z,r){
 for(let u=floor((x-r)/16);u<=floor((x+r)/16);u++)
  for(let v=floor((z-r)/16);v<=floor((z+r)/16);v++){
   const bin=railBins.get(u*128+v);
   if(bin)for(const i of bin)if(distToSegment(x,z,trackLine[i-1],trackLine[i])<r)return true
  }
 return false
}

// The published planning levels use a different datum from our lake plane.
// Keep the 4.5 m bank at local 2.4. A typical bay court sits 6.5 above that,
// the forest hill rises by 12, and the flower court is ~20 above the lake.
// Shore and rail constraints are resolved before any ground mesh or path is made.
const bayY=ground+6.5,forestY=ground+12,summitY=20;
const terrainGrid={x:88,z:246,step:2,w:751,h:261};
const grade=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const ramp=(a,b,t)=>grade((t-a)/(b-a));
const fade=(x,a,b,c,d)=>ramp(a,b,x)*ramp(d,c,x);
const gridHeights=new Float32Array(terrainGrid.w*terrainGrid.h);
const siteLevel={},gradedSurfaces=new Map();
const contours=['F','E','G','D','H','C','A','B',...townBanks.map(()=>'B')];
for(const loops of islands)districts.push({loops,bounds:bounds(loops[0])});
function regionAt(x,z){
 for(let j=0;j<districts.length;j++){
  const {bounds:[l,t,r,b],loops}=districts[j];
  if(x>=l&&x<=r&&z>=t&&z<=b&&contains(loops[0],x,z)&&!(loops[1]&&contains(loops[1],x,z)))return contours[j]
 }
}
// Distances are rasterised only in the neighbourhood of each segment.
function distanceGrid(lines,radius){
 const {w,h,x:X,z:Z,step}=terrainGrid,m=new Float32Array(w*h).fill(radius*radius);
 for(const line of lines)for(let j=1;j<line.length;j++){
  const [a,b]=line[j-1],[c,d]=line[j],dx=c-a,dz=d-b,q=1/(dx*dx+dz*dz||1);
  const l=max(0,floor((min(a,c)-radius-X)/step)),r=min(w-1,Math.ceil((max(a,c)+radius-X)/step));
  const t=max(0,floor((min(b,d)-radius-Z)/step)),e=min(h-1,Math.ceil((max(b,d)+radius-Z)/step));
  for(let v=t;v<=e;v++)for(let u=l;u<=r;u++){
   const x=X+u*step-a,z=Z+v*step-b,k=clamp((dx*x+dz*z)*q,0,1),i=v*w+u;
   const dd=(x-dx*k)**2+(z-dz*k)**2;
   if(dd<m[i])m[i]=dd
  }
 }
 for(let i=0;i<m.length;i++)m[i]=sqrt(m[i]);
 return m
}
const crossLinks=[[[1000,520],[1018,520]],[[520,422],[542,404]],[[575,458],[575,471]],[[596,473],[596,480.3]],[[277,546],[277,593]],[[148,508],[124,532]],[[1101,678],[1127,678]],[[388,618],[417,618]],
 [[969,412],[969,464]],[[845,476],[882,512]],[[1146,637],[1146,657]],[[1225,532],[1244,532]],[[1311,400],[1340,429]],
 [[440,291.65],[481,291.65]],[[420.9,331.2],[480.3,360.71]],[[768,679],[808,679]],[[886,286],[930,286]],
 [[835,446],[923,446]],[[927,358],[961,358]],[[969,553],[969,608]],[[moonX(480),480],[moonX(533),533]]];
// Flights run from low to high. A short flat landing between flights keeps
// the stair profile, its ground cut, the balustrades and the walk height aligned.
const flights=[
 [958,338,1,0,48,5.8,ground,summitY,6,18],
 [1246,362,-1,0,50,5.2,ground+.23,summitY,6,18],
 [216,564,0,1,42,4.3,ground+.36,forestY-.8,5,12],
 [1187,426.6,-1,0,20,3.48,4.83,hillY,4,14],
 [635.32,476,0,-1,22,4.04,ground,bayY,3,13],
 [230,582,0,1,24,3.22,ground+1.08,forestY-.8,4,14],
 ...[1106,1119.5,1133].map(x=>[x,418,0,-1,14,x===1119.5?5.2:3.4,hillY,summitY,3,13])
].map(([x,z,dx,dz,len,w,lo,hi,runs,n])=>{
 const part=len/runs,landing=part*.137,tread=(part-landing)/n;
 const profile=(k,steps=false)=>{
  k=clamp(k,0,len);
  const j=min(runs-1,floor(k/part)),f=clamp((k-part*j)/tread,0,n);
  return mix(lo,hi,(j+(steps?Math.ceil(f):f)/n)/runs)
 };
 const point=(u,d=0)=>[x+u*dx-d*dz,z+u*dz+d*dx];
 return {x,z,dx,dz,len,w,lo,hi,part,tread,n,runs,profile,point}
});
function stairAt(x,z){
 for(const f of flights){
  const u=x-f.x,v=z-f.z,k=u*f.dx+v*f.dz;
  if(k>=0&&k<=f.len&&abs(u*f.dz-v*f.dx)<f.w*.5)return f.profile(k)+.168
 }
}
// Scan the shore once per terrain row instead of running a full polygon
// test for every vertex. Same half-open edge test and island order as regionAt.
function districtGrid(){
 const {w,h,x:X,z:Z,step}=terrainGrid,ids=new Uint8Array(w*h);
 for(let v=0;v<h;v++){
  const z=Z+v*step;
  for(let j=districts.length-1;j>=0;j--){
   const {loops,bounds:[,top,,bottom]}=districts[j];
   if(z<top||z>bottom)continue;
   const cuts=[];
   for(const loop of loops.slice(0,2)){
    for(let i=0,m=loop.length-1;i<loop.length;m=i++){
     const [a,b]=loop[i],[c,d]=loop[m];
     if((b>z)!==(d>z))cuts.push((c-a)*(z-b)/(d-b)+a)
    }
   }
   cuts.sort((a,b)=>a-b);
   const ix=x=>v*w+clamp(Math.ceil((x-X)/step),0,w);
   for(let i=1;i<cuts.length;i+=2)ids.fill(j+1,ix(cuts[i-1]),ix(cuts[i]))
  }
 }
 return ids
}
// F has two flights separated by a level lawn. The grid follows the
// stringers, while the stair mesh and the foot contact use the same treads.
const plazaFlights=[
 {x:208,end:228,z:392.8,width:11.8,high:5.74,low:1.83,n:23},
 {x:256,end:262,z:394,width:14.7,high:1.83,low:0,n:11}
];
function plazaRise(x){
 let h=4.44+1.30*ramp(170,201,x);
 for(const f of plazaFlights)if(x>=f.x)h=mix(f.high,f.low,clamp((x-f.x)/(f.end-f.x),0,1));
 return h
}

// Constrain the approaches before meshing. Lake, rail and valley levels
// propagate along the paths, with steeper shoulders away from the pavement.
function gradeWalks(ids){
 const {w,h,step,x:X,z:Z}=terrainGrid, H=gridHeights;
 const paths=avenues.slice();
 for(const [a,b] of squarePaths)paths.push([a,b]);
 paths.push(goldApproach,vaultApproach,...townGrades,...rearGarden,[[216,556],[216,615]]);
 const ways=distanceGrid(paths,12);
 const slope={A:.095,B:.10,C:.096,D:.101,E:.119,F:.109,G:.113,H:.092};
 const limit=new Float32Array(w*h),cells=[];
 for(let v=1;v<h-1;v++)for(let u=1;u<w-1;u++){
  const i=v*w+u,k=contours[ids[i]-1];
  if(!k)continue;
  const x=X+step*u,z=Z+step*v;
  // The station walls carry the cut behind the platforms.
  if(k==='F'&&x<=170&&z>=380&&z<=402)continue;
  // Leave the upper court, stair retaining walls and gallery cut intact.
  if(k==='A'&&x>=995&&x<=1203&&z>=295&&z<=432&&x-z<864)continue;

  limit[i]=step*mix(slope[k],k==='A'?.62:.34,ramp(3.6,11,ways[i]));
  cells.push(i)
 }
 for(let pass=0;pass<4;pass++){
  const f=pass%2===0?1:-1;
  for(let j=f===1?0:cells.length-1;j>=0&&j<cells.length;j+=f){
   const i=cells[j],m=limit[i],p=i-w*f;
   H[i]=min(H[i],H[i-f]+m,H[p]+m,H[p-1]+m*1.4142,H[p+1]+m*1.4142)
  }
 }
 // Round the transition from the crest to a level forecourt. Do not
 // diffuse raised ground under the track or onto the low quay.
 for(let pass=0;pass<3;pass++){
  const prev=H.slice();
  for(const i of cells)if(prev[i]>.02)
   H[i]=min(prev[i],.4*prev[i]+.15*(prev[i-1]+prev[i+1]+prev[i-w]+prev[i+w]))
 }
}
function buildHeightField(){
 const ids=districtGrid();
 const {w,h,step,x:X,z:Z}=terrainGrid;
 const bank=distanceGrid(islands.flat().map(p=>p.concat([p[0]])),42);
 const rail=distanceGrid([trackLine],58),under=distanceGrid([spine],33);
 const toes=distanceGrid(crossLinks,30);
 const ridge=(x,z,cx,cz,rx,rz)=>grade(1-((x-cx)/rx)**2-((z-cz)/rz)**2);
 for(let v=0;v<h;v++)for(let u=0;u<w;u++){
  const x=X+step*u,z=Z+step*v,i=v*w+u,k=contours[ids[i]-1],r=rail[i],b=bank[i];
  if(!k)continue;
  const bay=bayY-ground;
  let rise=0;
  // Streets in the five middle districts sit on continuous podiums. They open
  // towards the water at bridge landings and along the two level crossings.
  if(k==='F'){
   rise=bay*fade(x,114,189,375,444)*fade(z,256,295,467,553);
   // West forecourt and the inner square are above the rail cut. The
   // waterfront hall stands on the lower quay, below the dry lawn.
   rise*=1-fade(x,278,315,409,425)*ramp(333,349,z);
   rise*=1-.66*fade(x,142,158,185,226)*ramp(370,335,z);
   rise*=1-.57*fade(x,180,202,354,412)*ramp(333,305,z)
  }else if(k==='G'){
   rise=bay*fade(x,467,527,793,867)*fade(z,250,288,452,483);
   rise*=ramp(512,584,x);
   rise=max(rise,6.5*ridge(x,z,541,326,91,72));
   if(x>453&&x<511&&z>359&&z<412)rise=max(rise,1.31*ridge(x,z,481,386,26,19))
  }else if(k==='D'){
   rise=bay*fade(x,402,476,739,801)*fade(z,501,561,713,765);
   rise*=ramp(552,603,z+max(0,x-484)*.94)
  }else if(k==='C'){
   rise=bay*fade(x,790,857,1041,1109)*fade(z,565,625,708,759)
  }else if(k==='H'){
   rise=bay*fade(x,836,892,978,1019)*fade(z,434,490,528,564);
   rise*=ramp(532,503,z)+ramp(503,532,z)*ramp(865,902,x)
  }else if(k==='E'){
   // Two falling shoulders flank the forest station and the low sawtooth hall.
   rise=(5.35+7.15*ridge(x,z,179,687,154,120)+2.25*ridge(x,z,214,615,69,64))
       *fade(x,96,155,328,397)*fade(z,532,608,711,764);
   rise*=1-.82*fade(x,254,277,352,375)*ramp(693,609,z)
  }else if(k==='B'){
   // Leave the islands and canal lane at the low datum. A second artificial
   // hillside covers the long service building at the back of the town.
   if(x<1215&&z<639)continue;
   const rear=ridge(x,z,1406,670,106,71);
   rise=(bay+7.8*rear)*fade(x,1117,1179,1448,1525)*fade(z,454,510,696,743);
   rise*=ramp(4,44,min(x-1117,897-x+z));
   rise*=max(ramp(1215,1282,x),ramp(639,705,z));
   if(z>710&&x>1320)rise*=ramp(721,708,z)
  }else if(k==='A'){
   // A high centre falls on all sides. The south court descends to the
   // separate station roof. The vertical cut at the track is retained below.
   const side=fade(x,960,1007,1194,1248);
   const north=ramp(267,316,z);
   // Five metre landings are left at the foot of the stair by the parterre.
   const level=mix(summitY-ground,hillY-ground,clamp((z-404)/14,0,1));
   rise=side*north*level*ramp(438,399,z);
   if(x>=1040&&x<=1202&&z>=400&&z<=432){
    const mouth=fade(x,1040,1074,1168,1202);
    rise=mix(rise,level,mouth)
   }
   if(z>=434)rise=0
  }
  const throat=k==='A'&&z>=400&&z<=432&&x>=1074&&x<=1168;
  if(!throat){
   const north=k==='F'||k==='G';
   const rampRun=north||k==='E'?41:k==='A'?36:k==='B'?32:24;
   const raw=rise;
   rise*=min(ramp(3.15,north?30:k==='A'?22:18,b),ramp(north?4.75:7.45,rampRun,r),
             ramp(6.6,26,under[i]),k==='A'?ramp(3.8,12,toes[i]):ramp(5.4,24,toes[i]));
   if(k==='A'&&z>=400&&z<=432){
    const wing=fade(x,1040,1074,1168,1202);
    rise=mix(rise,raw,wing)
   }
  }
  // The round forecourt below the clock tower has a level turning surface.
  // A retaining edge takes most of the fall. Ground still slopes to the rail.
  if(k==='A'&&x>979&&x<1085&&z>=388&&z<=434){
   const lip=fade(x,979,1028,1068,1085)*ramp(388,402,z);
   const bench=mix(summitY-ground,8.25,ramp(422,424,z))*ramp(434,424,z);
   rise=max(rise,lip*bench)
  }
  for(const f of flights){
   const a=x-f.x,c=z-f.z,s=a*f.dx+c*f.dz,d=abs(a*f.dz-c*f.dx);
   if(d>f.w*.5+8||s< -3||s>f.len+3)continue;
   const weight=ramp(f.x===1187?6.5:f.w*.5+7,f.w*.5+1,d)*fade(s,-3,0,f.len,f.len+3);
   rise=mix(rise,f.profile(s)-ground,weight)
  }
  // Along the E promenade, water spills across a sequence of shallow basins.
  if(k==='E'&&z>=562&&z<=606&&x>=218&&x<=230){
   const channel=fade(x,218,221,226,230)*fade(z,562,568,596,605);
   rise=mix(rise,flights[2].profile(z-564)-ground-.48,channel)
  }
  if(k==='F'){
   // The stairwell is below the plaza. Keep it clear up to the rear wall.
   const hall=fade(z,364,379,403,418);
   if(x<155)rise*=1-hall;
   if(x>=154&&x<310)rise=mix(rise,plazaRise(x),fade(z,363,382,404,431)*ramp(308,281,x));
  }
  // The A3 gallery occupies a shallow bench along the hillside. Blend the
  // uphill and downhill verges into it without lifting the grass track.
  if(k==='A'&&z>=420&&z<=434&&x>1163&&x<1226){
   const weight=fade(z,420,424,428,434)*fade(x,1187,1189,1214,1226);
   rise=mix(rise,2.43,weight)
  }
  gridHeights[i]=rise<.006?0:rise
 }
 gradeWalks(ids);
 // High and low routes pass very close in plan. A retaining shoulder and
 // the actual flight profiles separate them instead of smoothing across them.
 for(let z=278;z<=432;z+=step)for(let x=948;x<=1256;x+=step){
  const i=(z-Z)/step*w+(x-X)/step;
  if(contours[ids[i]-1]!=='A')continue;
  const court=fade(x,985,1007,1195,1223)*fade(z,281,308,401,423)*ramp(884,857,x-z);
  let h=gridHeights[i];
  if(z<=404)h=max(h,court*(summitY-ground));
  if(z>=402&&z<=420&&x>=1074&&x<=1166){
   const bench=mix(summitY,hillY,clamp((z-406)/12,0,1));
   h=mix(h,bench-ground,fade(x,1074,1088,1157,1166));
   const ledge=fade(x,1136,1154,1161,1168)*ramp(418,410,z);
   h=mix(h,summitY-ground,ledge)
  }
  for(const f of [flights[0],flights[1],flights[3]]){
   const s=(x-f.x)*f.dx,weight=ramp(f.w*.5+9,f.w*.5,abs(z-f.z))*fade(s,-5,0,f.len,f.len+3);
   if(weight>0)h=mix(h,f.profile(s)-ground,weight)
  }
  if(x>=1187&&x<=1232&&z>=406&&z<=432){
   const gallery=2.43*clamp((1226-x)/36,0,1)+max(424-z,0)*.098;
   const back=mix(420,406,ramp(1205,1218,x));
   h=mix(h,gallery,fade(z,back,424,428,434)*ramp(1232,1216,x))
  }
  gridHeights[i]=h
 }
 // The upper stream and the white bridge land on one shelf. The two
 // stepped paths rise independently, with a rolling meadow behind them.
 for(let z=554;z<=684;z+=step)for(let x=164;x<=273;x+=step){
  const i=(z-Z)/step*w+(x-X)/step;
  if(contours[ids[i]-1]!=='E')continue;
  const west=flights[2],east=flights[5];
  const verge=fade(x,200,212,232,244)*ramp(554,563,z);
  const lo=mix(west.profile(z-west.z),east.profile(z-east.z),ramp(225,229,x));
  const pool=.48*fade(x,218,221,226,229)*fade(z,562,568,596,605);
  const shelf=west.hi-ground;
  const apron=shelf-.094*hypot(max(0,207-x,x-230),max(0,z-612));
  const roll=apron*fade(x,157,202,230,259)*ramp(578,605,z);
  const h=max(gridHeights[i],roll);
  const landing=.36+.084*max(210-x,0);
  const head=mix(h,lo-ground-pool,verge*ramp(618,608,z));
  const field=mix(head,landing,fade(x,183,202,210,215)*fade(z,550,561,568,576));
  // Reapply the rail cut after shaping the new eastern stair shoulder.
  gridHeights[i]=field*ramp(4.75,15.5,rail[i])
 }
 // Fix the podiums to the landing levels after limiting the approaches.
 for(let z=330;z<=478;z+=step)for(let x=154;x<=696;x+=step){
  const i=(z-Z)/step*w+(x-X)/step;
  const k=contours[ids[i]-1];
  if(k==='F'&&x<310){
   const court=fade(z,355,382,404,441)*ramp(304,282,x)*ramp(149,156,x);
   gridHeights[i]=mix(gridHeights[i],plazaRise(x),court)
  }
  if(k==='G'){
   const apron=fade(x,629,655,668,705)*fade(z,330,355,364,382);
   const bridge=fade(x,608,625,638,656);
   gridHeights[i]=mix(gridHeights[i],6.26,apron);
   const approach=clamp((z-393)/58,0,1);
   const rise=6.5*min(approach,clamp((476-z)/22,0,1));
   gridHeights[i]=mix(gridHeights[i],rise,bridge*ramp(390,402,z))
  }
 }
}
buildHeightField();
// Split every grid square along the same diagonal for rendering, surface
// placement and foot contact. Bilinear interpolation would round the steps.
function surfaceY(x,z){
 const {w,h,step,x:X,z:Z}=terrainGrid,fx=(x-X)/step,fz=(z-Z)/step;
 const u=floor(fx),v=floor(fz);
 if(u<0||v<0||u>=w-1||v>=h-1)return ground;
 const i=v*w+u,dx=fx-u,dz=fz-v,H=gridHeights;
 return ground+H[i]*(1-max(dx,dz))+H[i+w+1]*min(dx,dz)+(dx>dz?H[i+1]*(dx-dz):H[i+w]*(dz-dx))
}
function terrainMesh(){
 const {w,h,step,x:X,z:Z}=terrainGrid,xyz=[],idx=[],refs=new Int32Array(w*h).fill(-1);
 const at=i=>{
  if(refs[i]>=0)return refs[i];
  refs[i]=xyz.length/3;
  xyz.push(X+(i%w)*step,ground+(gridHeights[i]||-.006),Z+floor(i/w)*step);
  return refs[i]
 };
 for(let v=0;v<h-1;v++)for(let u=0;u<w-1;u++){
  const i=v*w+u,H=gridHeights;
  if(H[i]+H[i+w]+H[i+w+1]>0)idx.push(at(i),at(i+w),at(i+w+1));
  if(H[i]+H[i+w+1]+H[i+1]>0)idx.push(at(i),at(i+w+1),at(i+1))
 }
 surface(xyz,idx,0x7a964b,grass,true)
}
terrainMesh();


// Cut a paving strip against each underlying terrain triangle. Shared edges
// and the same interpolation as surfaceY avoid floating paths on steep banks.
function slicePoly(p,a,b,c){
 const out=[];
 let prev=p[p.length-1],d=prev[0]*a+prev[1]*b-c;
 for(const point of p){
  const f=point[0]*a+point[1]*b-c;
  if((f<0)!==(d<0)){
   const k=d/(d-f);
   out.push(prev.map((value,i)=>mix(value,point[i],k)))
  }
  if(f>=0)out.push(point);
  prev=point;d=f
 }
 return out
}
function gradePatch(poly,col,mat,dy=.043,upper=false){
 const key=col+'|'+mat.uuid;
 if(!gradedSurfaces.has(key))gradedSurfaces.set(key,{xyz:[],idx:[],col,mat});
 const {xyz,idx}=gradedSurfaces.get(key);
 clipToGround(poly,fan);
 function fan(p){
  if(p.length<3)return;
  const i=xyz.length/3;
  for(const [x,z] of p)xyz.push(x,(upper&&z>=432&&x>=1078&&x<=1164?hillY:surfaceY(x,z))+dy,z);
  for(let j=2;j<p.length;j++)idx.push(i,i+j,i+j-1)
 }
}
function clipToGround(poly,fan){
 const s=terrainGrid.step,[,t,,b]=bounds(poly);
 for(let z=floor(t/s)*s;z<b;z+=s){
  let row=slicePoly(poly,0,1,z);
  if(row.length<3)continue;
  row=slicePoly(row,0,-1,-z-s);
  if(row.length<3)continue;
  const [l,,r]=bounds(row);
  for(let x=floor(l/s)*s;x<r;x+=s){
   let p=slicePoly(row,1,0,x);
   if(p.length<3)continue;
   p=slicePoly(p,-1,0,-x-s);
   if(p.length<3)continue;
   fan(slicePoly(p,-1,1,z-x));fan(slicePoly(p,1,-1,x-z))
  }
 }
}
function gradePath(a,b,w,col,mat,dy,upper=false){
 if(mat===paving&&w>=1.5)return promenade([a,b],w,col,dy,upper);
 const dx=b[0]-a[0],dz=b[1]-a[1],length=hypot(dx,dz);
 if(length<.005)return;
 const x=-dz*w*.5/length,z=dx*w*.5/length;
 const p=(q,s)=>[q[0]+x*s,q[1]+z*s];
 gradePatch([p(a,-1),p(b,-1),p(b,1),p(a,1)],col,mat,dy,upper)
}
function gradeCorner(x,z,r){
 gradePatch(Array.from({length:14},(_,k)=>[x+r*cos(k*TAU/14),z+r*sin(k*TAU/14)]),0xd7cdba,paving,.034)
}
function flushGrading(){
 for(let {xyz,idx,col,mat} of gradedSurfaces.values())if(idx.length)surface(xyz,idx,col,mat,false);
 gradedSurfaces.clear()
}
function padLevel(p){
 let h=ground;
 for(let i=0;i<p.length;i++){
  const [a,b]=p[i],[c,d]=p[(i+1)%p.length];
  const n=Math.ceil(hypot(a-c,b-d)/1.65);
  for(let j=0;j<n;j++)h=max(h,surfaceY(mix(a,c,j/n),mix(b,d,j/n)))
 }
 return Math.round(h*20)*.05
}
for(let [id,p] of Object.entries(plots))siteLevel[id]=padLevel(p);
grounds();

function flatLand(x,z,d){
 const a=hillAt(x,z);
 return abs(hillAt(x-d,z)-a)<.16&&abs(hillAt(x+d,z)-a)<.16&&abs(hillAt(x,z+d)-a)<.16&&abs(hillAt(x,z-d)-a)<.16
}

// Exposed edges, nosings and balustrades are separate solids so the slope
// also reads when viewed across the lake, from below or in the evening.
function buildFlights(){
 for(const {x,z,len,w,part,tread,n,runs,profile,point,dx} of flights){
  const pt=(k,d,dy)=>{const [X,Z]=point(k,d);return [X,profile(k)+dy,Z]};
  const rotation=dx?PI/2:0;
  const forest=x===216||x===230;
  const hue=forest?0xb59876:0xeadac0;
  for(let j=0;j<runs;j++){
   const u=part*j,v=u+tread*n,end=u+part;
   for(let k=0;k<=n;k++){
    const a=u+k*tread,b=k===n?end:a+tread;
    const [X,Z]=point((a+b)*.5),h=profile(b)+.115;
    box(X,h-.36,Z,w,.72,b-a+.012,hue,paving,rotation);
    if(k!==n){
     const [xx,zz]=point(a+.038);
     box(xx,h+.008,zz,w-.4,.022,.062,forest?bronze:0xb49e79,solid,rotation,false)
    }
   }
   for(let side of [-1,1]){
    const d=side*(w/2-.12);
    for(const [a,b] of [[u,v],[v,end]]){
     bar(pt(a,d,.13),pt(b,d,.13),.32,.58,limestone);
     bar(pt(a,d,.413),pt(b,d,.413),.44,.091,ivory);
     bar(pt(a,d,1.12),pt(b,d,1.12),.086,.079,bronze,metal);
     bar(pt(a,d,.771),pt(b,d,.771),.048,.048,iron);
     bar(pt(a,d-side*.17,.229),pt(b,d-side*.17,.229),.073,.087,cream,trimLight,false);
     const m=Math.ceil((b-a)/1.55);
     for(let i=0;i<m;i++){
      const k=mix(a,b,i/m);
      rod(pt(k,d,.41),pt(k,d,1.12),.062,.062,bronze)
     }
    }
    if(j%2===0){
     const [X,Y,Z]=pt(v,d,.68);
     box(X,Y,Z,.39,1.17,.39,ivory);box(X,Y+.61,Z,.44,.138,.44,bronze);
     box(X,Y+.42,Z,.398,.162,.398,cream,lightMat)
    }
    if(j===runs-1)rod(pt(end,d,.4),pt(end,d,1.13),.094,.094,bronze)
   }
  }
 }
 // Landing between the three flights and the upper reflecting pool.
 path([1098,405],[1141,405],2.08,0xe7d9bf,paving,2.473);
 path([1092,418.4],[1146,418.4],1.3,0xe7d9bf,paving,2.471);
 for(let x of [1106,1119.5,1133])path(summitPoint(x,408.4),[x,405],2.53,ivory,paving,2.477)
}
buildFlights();

// Stone parapet along the south lip of the upper motor court.
function hillParapet(){
 const start=995,end=1074;
 for(let x=start;x<end;x++){
  const a=surfaceY(x,422),b=surfaceY(x+1,422);
  const point=(t,d)=>[x+t,mix(a,b,t)+d,423.93];
  bar(point(0,-5.62),point(1,-5.62),.57,11.25,0xd7c8b0,paving);
  bar(point(0,-.036),point(1,-.036),4.16,.38,limestone,paving);
  bar(point(0,.26),point(1,.26),.62,.53,ivory);
  bar(point(0,-.47),point(1,-.47),.67,.125,cream,trimLight);
  bar(point(0,1.29),point(1,1.29),.075,.085,bronze);
  bar(point(0,.884),point(1,.884),.053,.063,iron);
  rod(point(0,.52),point(0,1.31),.073,.074,bronze)
 }
 block(1034.5,423.94,79,.57,0,summitY+1.36)
}
hillParapet();

// Return walls where the railway cuts through the two sides of the podium.
// Their caps follow the terrain above the track, independently of train height.
for(const [start,end] of [[1051,1079],[1163,1190]]){
 for(let x=start;x<end;x++){
  const top=surfaceY(x+.5,432);
  if(top<ground+.68)continue;
  box(x+.5,top*.5,433.87,1.01,top,.45,0xcabb9d,paving);
  const cap=(dx,dz,y)=>[x+dx,surfaceY(x+dx,432)+y,433.87+dz];
  bar(cap(0,-.88,.06),cap(1,-.88,.06),2.21,.23,ivory);
  bar(cap(0,.23,-.27),cap(1,.23,-.27),.16,.11,cream,trimLight);
  if(x%4===1)box(x+.5,(top+ground)*.5,434.1,.22,top-ground,.22,0xe8d9c1);
  block(x+.5,433.87,1,.5,0,top+.12)
 }
}
