'use strict';
const ground=2.4;
const crossings=[],infill=[];
const slate=0x546270,ivory=0xf3e6cb,limestone=0xd7cabc,bronze=0x61442f,iron=0x344345,gilt=0xe6b774,cream=0xffe5ad,redwood=0x813e28;
const obstacles=[],footprints=[],walkways=[],streets=[],treePlan=[],flowerPlan=[];
// Window seats, railings and trees add thousands of small colliders.
// During a walk only test the cells touched by the player's footprint.
const obstacleCells=new Map();
function registerObstacle(o){
 obstacles.push(o);
 for(let u=floor((o.x-o.w)/20);u<=floor((o.x+o.w)/20);u++)
  for(let v=floor((o.z-o.d)/20);v<=floor((o.z+o.d)/20);v++){
   const key=u*256+v;
   if(!obstacleCells.has(key))obstacleCells.set(key,[]);
   obstacleCells.get(key).push(o)
  }
}
function block(x,z,w,d,base=0,top=80){
 registerObstacle({x,z,w:w/2,d:d/2,base,top})
}
function platform(x,z,w,d,y=ground,mat=paving,col=limestone){
 box(x,y-.3,z,w,.6,d,col,mat);
 walkways.push({x,z,w:w/2,d:d/2,y})
}
// The terrain, map and collision tests all use the same polygon rings.
const districts=[],bridges=[],terrace=[[971,337],[992,290],[1190,290],[1226,330],[1226,411],[1218,425],[1166,425],[1166,433],[1076,433],[1076,421],[999,421],[971,383]];
const hillY=14.7;
// The garden paving and structural slabs share the opening above the escalators.
const galleryOpening={west:1100.25,roofWest:1108.72,east:1115.73,north:433.99,south:436.62};
function contains(loop,x,z){
 let inside=false;
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  let [a,b]=loop[i],[c,d]=loop[j];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
 }
 return inside
}
function bounds(loop){
 const xs=loop.map(p=>p[0]),zs=loop.map(p=>p[1]);
 return [min(...xs),min(...zs),max(...xs),max(...zs)]
}
function distToSegment(x,z,[a,b],[c,d]){
 const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);
 return hypot(x-a-u*t,z-b-v*t)
}
function nearby(loop,x,z,r){
 if(contains(loop,x,z))return true;
 return loop.some((a,i)=>distToSegment(x,z,a,loop[(i+1)%loop.length])<r)
}
function polyBlock(poly,base,top){
 const [a,b,c,d]=bounds(poly);registerObstacle({poly,x:(a+c)/2,z:(b+d)/2,w:(c-a)/2,d:(d-b)/2,base,top})
}
function obstructed(x,y,z,r=.38){
 for(let u=floor((x-r)/20);u<=floor((x+r)/20);u++)
  for(let v=floor((z-r)/20);v<=floor((z+r)/20);v++){
   const items=obstacleCells.get(u*256+v);
   if(!items)continue;
   for(const o of items)
    if(abs(o.x-x)<o.w+r&&abs(o.z-z)<o.d+r&&y>o.base&&y<o.top&&(!o.poly||nearby(o.poly,x,z,r)))return true
  }
 return false
}
function landHere(x,z){
 return infill.some(p=>x>757&&x<937&&contains(p,x,z))||districts.some(({bounds:[a,b,c,d],loops})=>x>=a&&x<=c&&z>=b&&z<=d&&contains(loops[0],x,z)&&!loops.slice(1).some(h=>contains(h,x,z)))
}
function onLake(x,z){return !landHere(x,z)}
// Cross-sections of the low, planted headlands at either end of the lake arcade.
// Keep the same height function for the walkable surface and the grass mesh.
const lakeBanks=[[1047,451.9,30,5.99,3.68],[1176.8,467.8,18,13,3.9]];
function bankHeight(x,z,[cx,cz,rx,rz,h]){
 const d=((x-cx)/rx)**2+((z-cz)/rz)**2;
 return ground+h*max(0,1-d)**1.36
}
function hillAt(x,z){
 if(z>442&&z<482&&x>1012&&x<1195)return max(bankHeight(x,z,lakeBanks[0]),bankHeight(x,z,lakeBanks[1]));
 return surfaceY(x,z)
}
const gardenDecks=[],clearBeds=[];
function gardenFloor(x,z,eye){
 for(const d of gardenDecks){
  if(x>=d.l&&x<=d.r&&z>=d.b&&z<=d.f){
   const h=d.height(x,z,eye);
   if(h!==undefined)return h
  }
 }
}
function gardenDeck(x,z,w,d,height){
 gardenDecks.push({l:x-w/2,r:x+w/2,b:z-d/2,f:z+d/2,height})
}
function gardenClear(x,z,margin=0){
 return clearBeds.some(([u,v,w,d])=>abs(x-u)<w+margin&&abs(z-v)<d+margin)||
  hypot(x-322.75,z-386.36)<3.9+margin||
  gardenDecks.some(d=>x>=d.l-margin&&x<=d.r+margin&&z>=d.b-margin&&z<=d.f+margin)
}
function floorAt(x,z,eye=0){
 const garden=gardenFloor(x,z,eye);if(garden!==undefined)return garden;
 const station=stationFloor(x,z,eye);
 if(station!==undefined)return station;
 if(z>432&&z<434.04&&((x>=1051&&x<=1079)||(x>=1163&&x<=1190)))return surfaceY(x,432)+.12;
 if(x>=995&&x<=1074&&z>=422&&z<423.96)return surfaceY(x,422)+.15;
 // The terrace ends above the train. Keep the two routes at independent heights.
 if(eye>13&&x>=1078.6&&x<=1163&&z>432&&z<445.06)return hillY+.09;
 if(abs(x-1031)<21&&abs(z-520)<21&&hypot((x-1031)/20,(z-520)/18.94)<1)return 2.43;
 const stair=stairAt(x,z);if(stair!==undefined)return stair;
 if(eye>0){const deck=bridgeFloor(x,z,eye);if(deck!==undefined)return deck}
 if(x<80||x>1577||z<253||z>759||x-z>902)return null;
 for(const b of bridges){
  if(x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ&&distToSegment(x,z,b.a,b.b)<b.w*.5-.27)return b.y
 }
 if(!landHere(x,z))return westShoreLevel(x,z);
 return hillAt(x,z)
}
function shapeFloor(poly,y,col,mat=solid,holes=[]){
 const pts=l=>l.map(([x,z])=>new T.Vector2(x,-z));
 const ring=pts(poly),inner=holes.map(pts);
 const idx=T.ShapeUtils.triangulateShape(ring,inner);
 const vertices=[];
 for(const loop of [ring,...inner])for(const pt of loop)vertices.push(pt.x,y,-pt.y);
 surface(vertices,idx.flat(),col,mat,false)
}
function outline(poly,y,w,h,color,mt=solid){
 poly.forEach(([x,z],i)=>{
  const [a,b]=poly[(i+1)%poly.length];
  bar([x,y,z],[a,y,b],w,h,color,mt,h>.25)
 })
}
function link(a,b,w,y=2.52,col=limestone,mat=paving){
 bar([a[0],y-.28,a[1]],[b[0],y-.28,b[1]],w,.56,col,mat);
 registerBridge(a,b,w,y)
}
function registerBridge(a,b,w,y){
 bridges.push({a,b,w,y,minX:min(a[0],b[0])-w,maxX:max(a[0],b[0])+w,minZ:min(a[1],b[1])-w,maxZ:max(a[1],b[1])+w})
}
function path(a,b,w=4,col=0xd3caba,mat=paving,y=ground+.035){
 streets.push([a,b,w,col]);
 gradePath(a,b,w,col,mat,y-(y>10?hillY:ground),y>10)
}
function edgeRail(a,b,y,height=1,col=iron,gap=2.7){
 const len=hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/gap);
 for(let j=0;j<=n;j++){
  let x=mix(a[0],b[0],j/n),z=mix(a[1],b[1],j/n);
  box(x,y+height/2,z,.083,height,.083,col);
  if(j%4===0)box(x,y+height+.025,z,.124,.08,.124,gilt)
 }
 for(let k of [.28,.58,1]){
  const r=k===1?.092:.035;
  bar([a[0],y+k*height,a[1]],[b[0],y+k*height,b[1]],r,r,k===1?bronze:col,solid,k===1)
 }
}
const warmLights=[];
// Dark twin-lantern standards beside the hillside walks.
function twinLamp(x,y,z,h){
 const top=y+h-.27;
 cyl(x,top+.34,z,.084,1.06,iron);
 cyl(x,top+.876,z,.139,.091,bronze);
 ball(x,top+.993,z,.084,.114,.084,bronze);
 for(let s of [-1,1]){
  const X=x+s*.509;
  rod([x,top-.08,z],[X,top+.366,z],.061,.062,bronze);
  bar([x,top+.367,z],[X,top+.367,z],.068,.082,iron);
  cyl(X,top+.405,z,.157,.124,iron);
  cyl(X,top+.685,z,.152,.49,cream,lightMat);
  cyl(X,top+.914,z,.209,.076,iron);
  cyl(X,top+.989,z,.126,.084,bronze);
  for(let j=0;j<4;j++){
   const a=(j+.5)*PI/2;
   box(X+.144*cos(a),top+.685,z+.144*sin(a),.025,.49,.025,iron)
  }
  warmLights.push([X,top+.68,z])
 }
}
function lamp(x,z,h=4.3){
 if(inStation(x,z,.61)||onStationPath(x,z,.46)||gardenClear(x,z,.68))return;
 const y=hillAt(x,z)+.04,area=regionAt(x,z);
 cyl(x,y+.14,z,.23,.28,slate);cyl(x,y+.47,z,.144,.47,iron);cyl(x,y+h*.5,z,.07,h,iron);
 shade(x,y,z,1.65);block(x,z,.19,.19,0,h+y+.7);
 if(area==='A'||area==='E')return twinLamp(x,y,z,h);
 warmLights.push([x,y+h+.32,z]);
 for(let a of [h-.6,h])cyl(x,y+a,z,.165,.085,gilt);
 cyl(x,y+h+.32,z,.198,.65,cream,lightMat);cyl(x,y+h+.68,z,.287,.08,iron);
 for(let a=0;a<4;a++)box(x+.19*cos(a*PI/2),y+h+.3,z+.19*sin(a*PI/2),.023,.65,.024,iron);
 ball(x,y+h+.765,z,.13,.09,.13,gilt)
}
function bench(x,z,side=1){
 for(let i=-2;i<=2;i++)box(x,2.94,z+i*.126,2.62,.086,.108,0xa06039);
 for(let s of [-1,1]){
  box(x+s*.97,2.7,z,.094,.46,.59,iron);
  box(x+s*.97,3.12,z+side*.32,.06,.89,.075,iron)
 }
 for(let i=0;i<3;i++)box(x,3.14+i*.171,z+side*.32,2.61,.14,.062,0xb07743);
 shade(x,2.45,z,4,1.45);block(x,z,2.55,.65,0,4.35)
}

function grounds(){
 // Green belt and perimeter roads outside the triangular site.
 box(790,-3.1,506,4200,3,3200,0x7f9950,grass,0,false);
 for(const [x,z,w,d] of [[790,19,3050,465],[790,1024,3050,526],[-201,506,560,512],[2050,506,940,512]]){
  box(x,1.04,z,w,2.69,d,0x819753,grass,0,false)
 }
 shapeFloor([[1158,251],[1585,678],[1585,251]],2.4,0x819753,grass);
 for(const [a,b] of [[[-360,240],[1170,240]],[[1170,240],[1790,860]],[[-360,772],[2160,772]],[[65,-220],[65,1110]]]){
  const y=a[1]===240&&a[0]>0?2.804:2.782;
  bar([a[0],y-.38,a[1]],[b[0],y-.38,b[1]],20,.76,slate);
  const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);
  for(const k of [-9.21,9.21]){
   const x=k*dz/l,z=-k*dx/l;
   bar([a[0]+x,y+.013,a[1]+z],[b[0]+x,y+.013,b[1]+z],.18,.03,ivory,solid,false)
  }
  bar([a[0],y,a[1]],[b[0],y,b[1]],1.4,.28,0xa6a97c);
  if(b[0]===1170)cyl(1170,y-.2,240,10,.4,slate)
 }
 for(let loops of islands){
  shapeFloor(loops[0],ground,0x789548,grass,loops.slice(1));
  for(let loop of loops){
   outline(loop,1.1,.51,2.62,0x9a9283,paving);outline(loop,2.37,.75,.25,0xdac8ad);
   outline(loop,.21,.63,.67,0x5e6257)
  }
 }
 for(const points of avenues)avenue(points);
 // Join both banks to the two F–G crossings, leaving the channel open.
 avenue([[439.7,291.65],[448.31,291.65]],8.04);
 avenue([[471.5,291.65],[480.5,291.65]],8.04);
 avenue([[388.4,340.8],[399.1,337.9],[408.2,333],[414.6,330.9],[420.9,331.2],[426.8,333.9],[433.3,337.4],[436,338.85]],4.9);
 avenue([[458.7,351],[462,352.7],[480.3,360.71]],4.9);
 // From the bean hall around the light well, crossing to the G19 promenade.
 avenue([[546.2,413.1],[545,406.8],[542.51,399.64],[542.18,394.46],[544.62,389.67],[550.47,385.52],[553.6,379.8]],2.79);
 avenue([[542.32,399.25],[536.65,398.84],[531.12,397.64],[525.26,395.21],[522.26,392.36],[521.43,389.09],[523.34,384.02],[527.74,380.22],[532.68,372.5]],2.42);
 for(let [a,b,w] of [[[277,546],[277,593],6],[[148,508],[124,532],5],[[1101,678],[1127,678],7],[[388,618],[417,618],7],[[969,412],[969,464],6],[[845,476],[882,512],5],[[1128,673],[1130,624],5],[[1311,400],[1340,429],7]]){
  link(a,b,w)
 }
 // Cross-links under the raised garden path on both banks.
 for(let [x,z,w] of [[788,679,40],[908,286,44],[879,446,88],[944,358,34]]){
  link([x-w/2,z],[x+w/2,z],5.6)
 }
 // Above the rail cut, the terrace is reached by two hillside walks and the central stairs.
 avenue([[946,358],[964,358],[956,338],[1020,338]],4.85,ivory,.064);
 path([1225,362],[1252,362],5.2,ivory,paving,2.464);
 avenue([[216,556],[216,613],[221,615]],4.1,limestone,.044);
 for(let [a,b,w] of [[[1013,358],[1020,358],7],[[1020,358],[1020,339],7],[[1020,339],[1146,339],6],[[1146,339],[1146,362],6],[[1147,362],[1225,362],8],[[1020,358],[1020,411],6],[[1020,405],[1098,405],3.4],[[1141,405],[1217,405],3.4],[[1073,338],[1073,413],6],[[1166,358],[1166,422],6],[[1120,328],[1120,344],10]]){
  path(a,b,w,0xddd0b7,paving,hillY+.04)
 }
 const {roofWest,east,north,south}=galleryOpening;
 const paveTerrace=(l,r,b,f)=>box((l+r)/2,hillY-.11,(b+f)/2,r-l,.3,f-b,0xded1ba,paving);
 paveTerrace(1077,roofWest,421.5,448.5);
 paveTerrace(east,1167,421.5,448.5);
 paveTerrace(roofWest,east,421.5,north);
 paveTerrace(roofWest,east,south,448.5);
 for(let x of [1099,1139])path([x,371],[x,416],4.8,limestone,paving,hillY+.06);
 // The reflecting pool is inset between two paved axes.
 box(1119.5,summitY+.07,398,22,.18,12.8,0x375972,glass);
 outline([[1108.5,391.6],[1130.5,391.6],[1130.5,404.4],[1108.5,404.4]],summitY+.18,.49,.36,ivory);
 for(let x of [1106,1133])path([1119.5,371],[x,390],2.43,ivory,paving,hillY+.08);
 for(let x of [1093,1106,1119.5,1133,1146])path([x,418],[x,439],2.62,ivory,paving,hillY+.13);
 for(let z of [424.5,438.3])path([1079,z],[1163,z],2.64,limestone,paving,hillY+.125);
 avenue(Array.from({length:65},(_,i)=>[1051+16*cos(i*TAU/64),410+7*sin(i*TAU/64)]),5.5,0xe5ba95,.064,true);
 path([1048,410],[1055,410],6,0x718342,grass,hillY+.09);
 // Service wing and winding garden paths in the south-east corner.
 const loop=[[1330.21,727],[1330.21,721.59],[1331.47,718.05],[1333.68,716.75],[1339.19,715.65],[1345.94,711.41],[1358,701],[1380,701],[1401,686],[1418,694],[1445,684],[1453,659],[1439,646],[1419,659],[1415,678],[1401,686]];
 avenue(loop,2.1,0xc5ba92);
 path([1460,633],[1456,727],4.4);
 avenue([[1303.28,725.62],[1309.82,726.84],[1317,727],[1462,727]],4.4)
}
