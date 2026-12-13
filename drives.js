'use strict';
// Two independent guest circuits. Use the same fillets for the paving,
// the moving vehicles and the map. Distances below are in model metres.
const drives=[
 {name:'迈巴赫',district:'D',color:'#70dcde',width:4.75,length:5.47,half:.971,wheelbase:3.396,axle:.077,
  points:[[711,618.4],[660.4,618.3],[647.1,614.4],[631.1,602.3],[620.2,597.4],[612.3,596.2],[585.5,596.2],[574.1,598.6],[564,604.4],[539.1,629.2],[535.2,637.4],[535.7,646.3],[539.1,652.7],[549.1,662.1],[559.8,666.5],[691.2,667.2],[702.9,668.6],[716.1,672.3],[733.4,681.2],[750,697.3],[775.3,697.3],[775.6,618.5],[711,618.4]],
  stops:[['学院东庭',708,618.4],['弧形楼',598,596.2],['林荫路',626,666.8],['滨水路',762,697.3]]},
 {name:'考斯特',district:'G',color:'#ffbd66',width:5.05,length:7.005,half:1.03,wheelbase:3.935,axle:.36,
  points:[[564.5,353.1],[564.5,334.6],[634.9,334.6],[650,360.45],[684.5,360.45],[699.6,334.6],[777.5,334],[777.5,370.4],[796.4,400.7],[796.4,435.5],[826.3,435.5],[834.1,446.5],[853.1,466.25],[818.5,502.9],[804,494.04],[789.4,487.2],[774,482.7],[759,480.72],[741.6,480.05],[681.35,480.05],[684.1,458.4],[684.1,435.5],[629.2,435.5],[617.8,433.2],[608.1,426.7],[573.2,391.8],[568.4,385.6],[565.4,378.4],[564.5,372.6],[564.5,353.1]],
  stops:[['红豆站',669,360.45],['东庭',740,334.2],['湖滨长廊',721,480.05],['街心花园',653,435.5]]}
];
for(const line of drives){
 line.path=promenade(line.points,line.width);
 line.total=line.path.at(-1).s;
}
// Keep roadside furnishings out of the turning envelope.
function nearDrive(x,z,pad=0){
 const edges=pathCells.get(floor(x/12)*200+floor(z/12));
 if(!edges)return false;
 for(const e of edges){
  if(!drives.some(d=>d.path===e.walk.curve))continue;
  const u=x-e.x,v=z-e.z,t=clamp((u*e.dx+v*e.dz)*e.inv,0,1);
  if((u-t*e.dx)**2+(v-t*e.dz)**2<(e.walk.w*.5+pad)**2)return true
 }
 return false
}
const levelGates=[[788.46,387.96],[569.63,387.07]];
function roadCrossing(x,z){return levelGates.some(([a,b])=>abs(x-a)<5.7&&abs(z-b)<4.4)}


// Tables are sampled once on load, including transverse slope. The road
// tangent comes from the two axles, not the next vertex of the polyline.
function lanePoint(line,d){
 const pts=line.path;
 d=(d%line.total+line.total)%line.total;
 let a=0,b=pts.length-1;
 while(b-a>1){const i=(a+b)>>1;if(pts[i].s<=d)a=i;else b=i}
 const p=pts[a],q=pts[b],t=(d-p.s)/(q.s-p.s);
 return [mix(p.x,q.x,t),mix(p.z,q.z,t)]
}
function laneNearest(line,x,z){
 let best=Infinity,d=0;
 for(let i=1;i<line.path.length;i++){
  const a=line.path[i-1],b=line.path[i],u=b.x-a.x,v=b.z-a.z;
  const k=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v),0,1),r=(x-a.x-u*k)**2+(z-a.z-v*k)**2;
  if(r<best){best=r;d=mix(a.s,b.s,k)}
 }
 return d
}
const laneDelta=(line,to,from)=>(to-from+line.total*1.5)%line.total-line.total*.5;
function roadAt(line,d){
 const a=line.samples,n=a.length,t=((d/line.total)%1+1)%1*n;
 const p=a[floor(t)],q=a[(floor(t)+1)%n],r=t-floor(t);
 return {x:mix(p.x,q.x,r),z:mix(p.z,q.z,r),y:mix(p.y,q.y,r),roll:mix(p.roll,q.roll,r),limit:mix(p.limit,q.limit,r)}
}
function drivePose(line,d){
 const h=line.wheelbase*.5,front=roadAt(line,d+h),rear=roadAt(line,d-h);
 const angle=Math.atan2(front.x-rear.x,front.z-rear.z),pitch=Math.atan2(front.y-rear.y,line.wheelbase);
 const roll=(front.roll+rear.roll)/2;
 const x=(front.x+rear.x)*.5-line.axle*sin(angle),z=(front.z+rear.z)*.5-line.axle*cos(angle);
 return {x,z,y:(front.y+rear.y)*.5-line.axle*sin(pitch),angle,pitch,roll}
}
function roadHeight(x,z){
 const y=surfaceY(x,z)+.093;
 const limit=min(...levelGates.map(([u,v])=>hypot(x-u,z-v)));
 return y+.181*ramp(6.9,3.35,limit)
}
function sampleDrive(line,id){
 const n=Math.ceil(line.total*2);
 const source=Array.from({length:n},(_,i)=>{
  const d=line.total*i/n,[x,z]=lanePoint(line,d),[a,b]=lanePoint(line,d-1.8),[c,e]=lanePoint(line,d+1.8);
  const angle=Math.atan2(c-a,e-b),u=.84*cos(angle),v=-.84*sin(angle);
  const L=roadHeight(x+u,z+v),R=roadHeight(x-u,z-v);
  return {x,z,y:(L+R)*.5,roll:clamp(Math.atan2(L-R,1.68),-.122,.122),angle}
 });
 line.samples=source.map((p,i)=>{
  const at=k=>source[(i+n+k)%n],smooth=k=>(at(-2)[k]+4*at(-1)[k]+6*p[k]+4*at(1)[k]+at(2)[k])/16;
  const turn=abs(sin(at(4).angle-at(-4).angle))/4;
  return {...p,y:smooth('y'),roll:smooth('roll'),limit:min(id?6.8:7.7,sqrt(1.38/max(.001,turn)))}
 });
 line.halts=line.stops.map(([name,x,z])=>{
  const d=laneNearest(line,x,z),p=drivePose(line,d);
  // Local -X is the passenger door side. Keep the landing on the verge.
  const side=2.08,along=id?.96:-.96;
  return {name,d,x:p.x-side*cos(p.angle)+along*sin(p.angle),z:p.z+side*sin(p.angle)+along*cos(p.angle),angle:p.angle}
 });
 line.gates=[];
}
drives.forEach(sampleDrive);

// Find the exact two grade crossings on the curved track. Nothing else
// uses a fixed timetable, so both sets can be moved or held at a station.
for(const [x,z] of levelGates){
 const line=drives[1];
 let d=laneNearest(line,x,z),rail=0;
 for(let i=0;i<trackLine.length;i++){
  const [u,v]=trackLine[i],[a,b]=railPoint(rail);
  if(hypot(x-u,z-v)<hypot(x-a,z-b))rail=i*lengthRail/(trackLine.length-1)
 }
 for(let i=0;i<4;i++){
  const [X,Z]=lanePoint(line,d),[a,b]=lanePoint(line,d+.05),[A,B]=railPoint(rail),[c,e]=railPoint(rail+.05);
  const dx=X-A,dz=Z-B,det=(a-X)*(e-B)-(b-Z)*(c-A);
  d+=.05*((c-A)*dz-(e-B)*dx)/det;
  rail+=.05*((a-X)*dz-(b-Z)*dx)/det
 }
 line.gates.push({d,rail});
}
function paintDrives(){
 for(const line of drives){
  for(const g of line.gates){
   const edge=(s,k)=>{
    const p=drivePose(line,g.d+s+line.axle);
    return [p.x+k*2.55*cos(p.angle),surfaceY(p.x,p.z)+.085+.156*ramp(6.6,2.9,abs(s)),p.z-k*2.55*sin(p.angle)]
   };
   ribbon(Array.from({length:33},(_,i)=>[-1,1].map(k=>edge((i-16)*.43,k))),0xc5bdae,paving);
   for(const s of [-1,1]){
    const p=drivePose(line,g.d+s*8.85);
    const x=p.x+s*2.93*cos(p.angle),z=p.z-s*2.93*sin(p.angle),y=surfaceY(x,z);
    cyl(x,y+1.12,z,.058,2.25,iron);
    for(const sign of [-1,1]){
     const pt=(k)=>[x+k*cos(p.angle),y+2.12+k*sign,z-k*sin(p.angle)];
     bar(pt(-.345),pt(.345),.095,.095,ivory);
     for(const k of [-1,1])bar(pt(k*.24),pt(k*.34),.109,.109,0xb73526)
    }
    block(x,z,.16,.16,y,y+2.46)
   }
  }
  for(const stop of line.halts){
   const {x,z,angle}=stop,ax=sin(angle),az=cos(angle);
   const point=(r,s)=>[x+r*az+s*ax,z-r*ax+s*az];
   // Flare the verge at each bay, with a paved landing across the stripes.
   // Keep the pole and seats clear of the covered lakeside walkway.
   promenade([point(-.09,-8.42),point(-.77,-6.55),point(-.77,3.12),point(-.09,4.26)],1.96);
   promenade([point(3.89,-8.31),point(4.97,-7.31),point(4.97,-5.14),point(3.89,-4.05)],1.9);
   const [X,Z]=stop.name==='湖滨长廊'?point(-1.17,3.41):point(-1.18,2.46),y=hillAt(X,Z);
   cyl(X,y+.99,Z,.046,1.97,iron);
   box(X,y+1.92,Z,.1,.63,1.28,0x1b3941,solid,angle);
   box(X,y+2.256,Z,.12,.053,1.32,gilt,metal,angle);
   for(const k of [-1,1])textPanel(stop.name+' · '+line.name,X+.062*k*az,y+1.93,Z-.062*k*ax,1.23,.29,angle+k*PI/2,'#19363c','#f4deb4');
   block(X,Z,.21,.21,y,y+2.22);
   const mark=(s,t,u,v,color)=>gradePatch([point(s,u),point(t,u),point(t,v),point(s,v)],color,solid,.097);
   mark(-.27,-.18,-4.7,4.7,0xf0ce84);
   for(let k=0;k<2;k++)mark(-.24,.32,k?4.61:-4.7,k?4.7:-4.61,0xf0ce84);
   for(let k=0;k<7;k++)mark(.24,3.94,-7.8+k*.471,-7.55+k*.471,0xf3f0df)
  }
 }
}
paintDrives();
