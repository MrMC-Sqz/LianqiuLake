'use strict';
const icons={
 escalator:'M3 17h4L17 7h4a2 2 0 0 1 0 4h-3l-10 10H3a2 2 0 0 1 0-4ZM4 11l7-7M5 4h6v6',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M19 5l-1.5 1.5m-11 11L5 19m14 0-1.5-1.5',
 sunset:'M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v4M5 7l2 2m12-2-2 2M1 12l2 1m20-1-2 1',
 moon:'M20.8 14A9 9 0 1 1 10 3.25a7.8 7.8 0 0 0 10.8 10.75ZM18 2v6m-3-3h6',
 fullscreen:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 help:'M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14M12 17v.25',
 hide:'M2 12Q12-4 22 12Q12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',audio:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
 close:'M6 6l12 12M18 6L6 18',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
 slope:'M2 19 9 5l5 9 3-5 5 10H2ZM6.8 10l2.1 2 2-2',
 pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',
 fly:'M21 3 3 10l8 3 3 8zM11 13 21 3',
 walk:'M14.5 4a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 1 1 3.5 0M5 12l2-3 5-1.8 3.2 4.4 4 1.4M12 7.5 10.4 14 15 17l1 5M10.5 14 9 18l-4 3',
 car:'M3 11l2.5-6h13l2.5 6v8h-3v-2H6v2H3zM3 11h18M6 14h2m8 0h2M2 9h1m18 0h1',
 ride:'M5 6q0-3 7-3t7 3v10q0 3-3 3H8q-3 0-3-3zM6 7h12M6 13h12M12 7v6M8 16h1m6 0h1M8 19l-2 3m10-3 2 3',
 view:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
};
const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
for(const id of ['fullscreen','help'])$(id).innerHTML=icon(id);
$('audio').innerHTML=icon('mute');
$('restore').innerHTML=icon('hide');
$('mapButton').innerHTML=icon('map')+'园区地图 <kbd>M</kbd>';
document.querySelectorAll('.close').forEach(b=>{b.innerHTML=icon('close');b.onclick=()=>b.closest('dialog').close()});
const modeNames={walk:'步行',fly:'飞行',ride:'列车',car:'接待车'};
for(const [id,label] of Object.entries(modeNames)){
 $(id).innerHTML=icon(id)+label;
 $(id).onclick=id==='car'?()=>openGuestPicker():()=>switchMode(id)
}
function openGuestPicker(){
 document.querySelectorAll('.guestChoices article').forEach((card,id)=>{
  const s=curbStop(traffic[id]),wait=card.querySelector('.guestWait');
  card.querySelector('.guestRide').onclick=()=>{$('guestMenu').close();takeCar(id)};
  wait.textContent='到'+s.name+'候车';
  wait.onclick=()=>{$('guestMenu').close();waitAtStop(id)}
 });
 modal('guestMenu')
}
function updateMode(){
 const passenger=mode==='ride'||mode==='car';
 for(const id in modeNames)$(id).setAttribute('aria-pressed',mode===id?'true':'false');
 $('rideCam').hidden=!passenger;$('stick').hidden=passenger;$('altitude').hidden=mode!=='fly';
 $('otherTrain').hidden=!passenger;
 $('otherTrain').title=mode==='car'?'换乘另一辆接待车 X':'换乘另一列车 X';
 $('otherTrain').innerHTML=mode==='car'?icon('car')+'换乘'+drives[1-guestId].name:icon('ride')+'换乘 0'+(2-rideIndex)+' 号';
 $('rideCam').innerHTML=mode==='car'?icon('view')+['看右侧窗','看左侧窗','跟车视角','切至前排'][seatView]:icon('view')+(chase?'切至前排':windowSide===1?'看左侧窗':windowSide===-1?'跟车视角':'看右侧窗');
 const keys=seq=>'<div>'+seq.split(' ').map(k=>'<kbd>'+k+'</kbd>').join('')+'</div>';
 $('keys').innerHTML=(passenger?keys('C')+'<span>切换视角</span>':keys('W A S D')+'<span>移动</span>')+
 '<div>'+icon('mouse')+'</div><span>'+(document.pointerLockElement?'转向':'拖动视角')+'</span>'+
 (mode==='fly'?keys('Q E')+'<span>下降 / 上升</span>'+keys('V')+'<span>'+(lastPOI===14?'返回原处':'全园俯瞰')+'</span>':mode==='walk'?keys('Shift')+'<span>加速</span>':'')
}
function daylight(id){
 setTime(id);
 $('time').innerHTML=icon(['sun','sunset','moon'][id])+'<span>'+['晴日','黄昏','夜景'][id]+'</span>'
}
$('time').onclick=()=>daylight((timeId+1)%3);
let msgTimer;
function notice(s){
 clearTimeout(msgTimer);
 $('toast').textContent=s;$('toast').classList.add('active');
 msgTimer=setTimeout(()=>$('toast').classList.remove('active'),2180)
}
function modal(id){
 if($(id).open){$(id).close();return}
 if(document.pointerLockElement)document.exitPointerLock();
 release();
 document.querySelector('dialog[open]')?.close();
 if(id==='guide'){
  $('overview').innerHTML=icon('view')+(lastPOI===14?'返回原处':'全园俯瞰');
 }
 $(id).showModal();
 if(id==='guide')drawMaps(true);
 if(id==='guide')$('atlas').scrollLeft=mapX(cam.position.x)*$('map').clientWidth/MW-$('atlas').clientWidth*.5
}
for(const d of document.querySelectorAll('dialog')){
 d.onclick=e=>{if(e.target===d&&(e.offsetX<0||e.offsetY<0||e.offsetX>d.clientWidth||e.offsetY>d.clientHeight))d.close()}
}
$('mapButton').onclick=$('radar').onclick=()=>modal('guide');
$('help').onclick=()=>modal('manual');
$('overview').onclick=()=>{$('guide').close();toggleOverview()};
$('fullscreen').onclick=async()=>{
 try{
 if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()
 }catch(e){notice('当前浏览器不支持全屏，可按 H 隐藏界面')}
};
$('hide').onclick=$('restore').onclick=()=>{
 $('manual').close();
 document.body.classList.toggle('clean');
 if(document.body.classList.contains('clean'))notice('按 H 或点右下角恢复界面');else $('toast').classList.remove('active')
};
// A single orthographic map is drawn from the same polygons and track as the world.
const places=[
 ['月亮桥',moonX(505),505,[moonX(530),10.66,530,moonX(468),11.52,468],'walk'],
 ['彩虹桥',810,536,[804.96,12.42,557,840,16,501],'walk'],
 ['环湖列车',415,598,null,'ride'],
 ['贝壳厅',1031,520,[1074,6.6,571,1031,8.66,520],'fly'],
 ['练秋湖',1132,570,[1158,37,606,952,7,556],'fly'],
 ['临湖长廊',1140,435,[1119.5,hillY+1.81,444.15,1028,6,519],'walk'],
 ['A 山顶聚落',1109,314,[1170,136,531,1100,23,359],'fly'],
 ['B 水镇',1304,565,[1070,125,495,1184,3.1,578],'fly'],
 ['C 经典轴线',962,692,[1152,101,575,921,8,641],'fly'],
 ['D 大学院落',616,676,[756,151,455,598,4,616],'fly'],
 ['E 森林小镇',242,658,[295,134,506,224,11,653],'fly'],
 ['F 广场小镇',258,375,[376,103,523,252,9,387],'fly'],
 ['G 城市街区',660,337,[677,131,559,672,5,382],'fly'],
 ['H 湖岸街区',884,459,[1072,98,641,932,5,513],'fly'],
 ['全园俯瞰',822,507,[822,766,507,822,1,506],'fly'],
 ['水镇漫步',1169,636,[1131,4.2,622,1152,5,619],'walk'],
 ['钟楼庭院',1026,377.6,[1026,hillAt(1026,377.6)+1.72,377.6,1048,43,323],'walk'],
 ['红豆厅',517,423,[540,8.2,480,517,8.53,423],'fly'],
 ['拱桥',967,582,[978,10.62,616,968,7.8,538],'walk'],
 ['三桥远眺',377,491,[351,47,432,735,3,520],'fly'],
 ['西坡登高',929,310,[956,4.12,338,1017,30,338],'walk'],
 ['阶梯花园',1171,374,[1119.5,summitY+1.72,403.8,1119.5,10,448],'walk'],
 ['溪瀑步道',212,552,[216,4.12,557,216,14.7,600],'walk'],
 ['水镇坡道',1304,465,[1281,hillAt(1281,543)+1.72,543,1229,3.2,543.8],'walk'],
 ['湖心白宫',courtX,courtZ,[332,7.6,468,403,13.2,525],'fly'],
 ['F·G 水道',456,332,[449,106,478,449,2,364],'fly']
];
const gardenStops=[
 ['bend','湖岸弯道',1000,440,[1000,4.12,440,1028,3.31,437]],
 ['pier','临湖水榭',1156.6,577.67,[1162,4.25,586.7,1156.7,5.23,577.7]],
 ['canal','水巷拱桥',1229,565.5,[1214,4.12,565.5,1235,5,565.5]],
 ['creek','溪上白桥',223,608,[216,15.33,607.9,226,14.23,607.9]],
 ['grove','林间小院',201.6,619.6,[213,15.85,623.2,201.6,15.2,619.6]],
 ['silver','银色雕塑',322.75,386.36,[327,4.12,393.7,322.75,4.3,386.36]],
 ['bean','红豆厅岸线',540,414,[546.65,4.23,425.96,526,5.77,413.5]],
 ['quay','桥下栈道',823,575,[827,4.228,579,801,5.6,556]],
 ['oval','椭圆小院',670,639,[663,10.62,626.6,669.6,13.8,637]],
 ['terrace','水上露台',855.37,547.72,[850.797,4.285,549.559,841.871,7.2,541.995]],
 ['gate','坡下双亭',1249.33,362,[1258,4.12,362,1247,5.6,362]],
 ['gallery','玻璃花廊',1201,426.6,[1216,hillAt(1216,426.6)+1.72,426.6,1195,6.2,426.6]],
 ['fg','轨道桥旁',433.3,337.4,[428,4.12,334.5,462,4.79,352.7]],
 ['square','广场中轴',289,394,[289.45,hillAt(289.45,394)+1.72,394,211,8.6,393.6]],
 ['g-slope','街区草坡',567,377,[570.6,hillAt(570.6,388.5)+1.72,388.5,562,7.35,362.6]],
 ['steps','月亮桥北阶',635.32,464,[635.32,4.12,480.7,635.32,10.5,453.9]],
 ['court','花树广场',1116,399.5,[1116,summitY+1.72,399.5,1096,32,355]],
 ['vault','西岸弧顶厅',470.7,595.8,[464,hillAt(464,603)+1.72,603,489,11.3,583]],
 ['brook','溪谷东阶',230,608,[230,hillAt(230,608)+1.72,608,216,12.8,580]]
];
const firstGarden=places.length;
for(const [,name,x,z,view] of gardenStops)places.push([name,x,z,view,'walk']);
const mapBase=document.createElement('canvas'),MW=mapBase.width=2000,MH=mapBase.height=760,unitMap=1.27;
const mapX=x=>MW/2+(x-827)*unitMap,mapZ=z=>MH/2+(z-505)*unitMap;
// Analytic hill shade and hypsometric colours, using the actual walk mesh.
function relief(c){
 const {w,h,x,z,step}=terrainGrid,H=gridHeights;
 const tile=document.createElement('canvas');
 tile.width=w;tile.height=h;
 const brush=tile.getContext('2d'),pixels=brush.createImageData(w,h);
 const tones=[[190,213,167],[155,186,123],[204,187,121],[246,223,169]];
 for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
  const k=j*w+i,y=H[k];
  if(y<.01)continue;
  const dx=(H[k+1]-H[k-1])/(2*step),dz=(H[k+w]-H[k-w])/(2*step);
  const light=clamp((1+.52*dx+.67*dz)/sqrt(1+dx*dx+dz*dz),.56,1.18);
  const line=floor(y/3)!==floor(min(H[k+1],H[k+w],H[k-1],H[k-w])/3);
  const b=clamp(y/6.5,0,3),t=min(2,floor(b));
  for(let q=0;q<3;q++)pixels.data[4*k+q]=mix(tones[t][q],tones[t+1][q],b-t)*light*(line?.86:1);
  pixels.data[4*k+3]=245
 }
 brush.putImageData(pixels,0,0);c.drawImage(tile,x-step/2,z-step/2,step*w,step*h)
}
function plan(){
 const c=mapBase.getContext('2d');
 c.fillStyle='#adc697';c.fillRect(0,0,MW,MH);
 c.translate(mapX(0),mapZ(0));c.scale(unitMap,unitMap);
 function draw(line){
  c.moveTo(...line[0]);for(const [x,z] of line)c.lineTo(x,z)
 }
 const path2=(points,color,w=0)=>{
  c.beginPath();draw(points);
  if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  else{c.fillStyle=color;c.fill()}
 };
 path2([[77,252],[1159,252],[1581,674],[1581,760],[77,760]],'#397e90');
 for(let loops of islands){
  c.beginPath();for(let line of loops){draw(line);c.closePath()}
  c.fillStyle='#bfd5a8';c.fill('evenodd')
 }
 c.lineCap='round';
 for(let p of infill)path2(p,'#bfd5a8');
 relief(c);
 for(const {curve,w} of promenades)path2(curve.map(p=>[p.x,p.z]),'#f5eed9',w);
 for(const f of flights){
  path2([f.point(0),f.point(f.len)],'#fff6db',f.w);
  for(let k=0;k<f.len;k+=2.4)path2([f.point(k,-f.w*.49),f.point(k,f.w*.49)],'#926e4c',.85)
 }
 path2([[223,563],[224,576],[222,589],[224,599],[223,611.5]],'#5a9fac',4);
 path2([[217.6,607.9],[229.2,607.9]],'#fdf9f1',2.9);
 path2([[1218,565.5],[1238.75,565.5]],'#fdf9f1',3.9);
 for(const {a,b,w} of bridges)path2([a,b],'#e8cb9a',w);
 for(const {poly,col} of footprints){
  path2(poly.map(([x,z])=>[x+2,z+3]),'#48624478');
  path2(poly,col);c.closePath();c.strokeStyle='#fff7e5';c.lineWidth=1.4;c.stroke()
 }
 for(let [x,z,r] of treePlan){
  c.beginPath();c.arc(x,z,r*1.2,0,TAU);c.fillStyle='#63815599';c.fill()
 }
 for(const {pts,w} of crossings){path2(pts,'#a49889',w+2);path2(pts,'#f9e8c2',w)}
 path2(trackLine,'#ffeacf',5.7);
 c.setLineDash([7,3]);path2(trackLine,'#b46436',2.75);c.setLineDash([]);
 for(const st of stops){
  c.beginPath();c.arc(st.x,st.z,5.4,0,TAU);
  c.fillStyle='#fff3ce';c.fill();c.lineWidth=2.6;c.strokeStyle='#a4402c';c.stroke()
 }
 for(const [i,[title,x,z]] of places.entries()){
  if(i===14)continue;
  if(i>=firstGarden){
   const button=document.createElement('button');
   button.innerHTML=icon('pin')+title;
   button.onclick=()=>{$('guide').close();go(i)};
   $('gardenList').appendChild(button);
   c.beginPath();c.arc(x,z,4.96,0,TAU);c.fillStyle='#986626';c.fill();
   c.strokeStyle='#fff2c7';c.lineWidth=1.99;c.stroke();
   continue
  }
  const button=document.createElement('button');button.className='poi';
  button.innerHTML=icon(i===2?'ride':i>=20&&i<=23?'slope':'pin')+title;
  if(i>=20&&i<=23)button.classList.add('slopePlace');
  button.style.left=100*mapX(x)/MW+'%';button.style.top=100*mapZ(z)/MH+'%';
  button.onclick=()=>{$('guide').close();go(i)};
  $('layoutMap').appendChild(button)
 }
}
plan();
function arrow(c,x,y,a,k){
 c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
 const gradient=c.createRadialGradient(0,0,3,0,0,87);
 gradient.addColorStop(0,'#fff7cfb8');gradient.addColorStop(1,'#fff7cf00');
 c.beginPath();c.moveTo(0,0);c.arc(0,0,87,-2.21,-.93);c.fillStyle=gradient;c.fill();
 c.shadowBlur=7;c.shadowColor='#13304c';
 c.fillStyle='#ffc555';c.strokeStyle='#fff';c.lineWidth=2.1;
 c.beginPath();c.moveTo(0,-16);c.lineTo(-10,11);c.lineTo(0,6);c.lineTo(10,11);c.closePath();c.fill();c.stroke();
 c.restore()
}
function carDot(c,x,y,a,k){
 c.save();c.translate(x,y);c.rotate(-a);c.scale(k,k);c.fillStyle='#d54334';c.strokeStyle='#fff6dd';c.lineWidth=2;
 c.beginPath();c.roundRect(-6,-12,12,24,4);c.fill();c.stroke();c.restore()
}
// Reuse the projected centre lines on both maps. Only the vehicle markers move.
const motorPaths=drives.map(line=>{
 const path=new Path2D();
 line.path.forEach(({x,z},i)=>path[i?'lineTo':'moveTo'](mapX(x),mapZ(z)));
 path.closePath();return path
});
function paintMotorRoutes(c,large){
 c.save();c.lineJoin='round';
 for(const {line,id,pose} of traffic){
  const path=motorPaths[id];
  c.strokeStyle='#173445bd';c.lineWidth=large?8:4;c.stroke(path);
  c.strokeStyle=line.color;c.lineWidth=large?4.5:2;c.stroke(path);
  c.strokeStyle='#123143';c.lineWidth=large?2:1;
  for(const s of line.halts){
   c.beginPath();c.arc(mapX(s.x),mapZ(s.z),large?6:3,0,TAU);
   c.fillStyle='#fff4dc';c.fill();c.stroke()
  }
  if(!large&&mode==='car'&&id===guestId)continue;
  c.save();c.translate(mapX(pose.x),mapZ(pose.z));c.rotate(-pose.angle);
  const k=large?1.8:.76;
  c.scale(k,k);
  c.fillStyle=line.color;c.lineWidth=1.75;
  c.beginPath();c.moveTo(0,11);c.lineTo(-6,4);c.lineTo(-6,-8);c.lineTo(6,-8);c.lineTo(6,4);c.closePath();
  c.fill();c.stroke();c.fillStyle='#163549';c.fillRect(-4,0,8,4);c.restore()
 }
 c.restore()
}
function drawMaps(large=false){
 const x=mapX(cam.position.x),z=mapZ(cam.position.z);
 const dots=fleet.map(({distance})=>{const t=trainPose(distance-6);return [mapX(t.x),mapZ(t.z),t.angle]});
 if(large){
  const c=$('map').getContext('2d');c.drawImage(mapBase,0,0);paintMotorRoutes(c,true);
  // Keep selectors clear of district labels and other vehicles.
  const k=($('map').clientWidth||940)/MW;
  const fixed=Array.from($('layoutMap').querySelectorAll('.poi'),p=>[
   parseFloat(p.style.left)/100*MW*k,parseFloat(p.style.top)/100*MH*k,
   (p.offsetWidth||95)/2+25,(p.offsetHeight||29)/2+15
  ]);
  const markers=dots.map(([tx,tz,a],i)=>({tx,tz,a,i}));
  for(const car of traffic)markers.push({tx:mapX(car.pose.x),tz:mapZ(car.pose.z),car,i:car.id});
  for(const {tx,tz,a,i,car} of markers){
   const pad=car?13:0;
   let u=tx*k,v=tz*k;
   const free=(x,y)=>x>=24+pad&&x<=MW*k-24-pad&&y>=16&&y<=MH*k-16&&fixed.every(([X,Y,w,h])=>abs(x-X)>w+pad||abs(y-Y)>h);
   search:for(let r=0;r<=148;r+=8)for(let j=0;j<16;j++){
    const x=tx*k+sin(j*PI/8)*r,y=tz*k+cos(j*PI/8)*r;
    if(free(x,y)){u=x;v=y;break search}
   }
   if(abs(u-tx*k)+abs(v-tz*k)>10){
    c.strokeStyle=car?'#183237':'#ad3425';c.lineWidth=2.8;c.beginPath();c.moveTo(tx,tz);c.lineTo(u/k,v/k);c.stroke()
   }
   if(!car)carDot(c,tx,tz,a,1.49);
   const id=(car?'motorMark':'trainMark')+i;
   let b=$(id);
   if(!b){
    b=document.createElement('button');b.id=id;
    if(car){
     b.className='motorMark';b.style.background=car.line.color;
     b.innerHTML=icon('car')+car.line.name;
     b.onclick=()=>{$('guide').close();takeCar(i)}
    }else{
     b.className='trainMark';b.innerHTML=icon('ride')+'0'+(i+1);
     b.onclick=()=>{rideIndex=i;$('guide').close();go(2)}
    }
    $('layoutMap').appendChild(b)
   }
   b.title=car?'乘坐'+car.line.name:'乘坐 0'+(i+1)+' 号列车';
   b.style.left=u*100/(MW*k)+'%';b.style.top=v*100/(MH*k)+'%';
   fixed.push([u,v,48+pad,26]);
  }
  arrow(c,x,z,yaw,1.68)
 }
 if($('radar').offsetWidth){
  const c=$('mini').getContext('2d'),scale=mode==='fly'?clamp(56/(cam.position.y+62),.28,1.08):2.2;
  c.fillStyle='#97ac87';c.fillRect(0,0,350,350);
  c.drawImage(mapBase,175-x*scale,175-z*scale,MW*scale,MH*scale);
  c.fillStyle='#10263542';c.fillRect(0,0,350,350);
  c.save();c.translate(175-x*scale,175-z*scale);c.scale(scale,scale);
  paintMotorRoutes(c,false);c.restore();
  dots.forEach(([tx,tz,a],i)=>{if(mode!=='ride'||i!==rideIndex)carDot(c,175+(tx-x)*scale,175+(tz-z)*scale,a,1.38)});
  arrow(c,175,175,yaw,1.82)
 }
}
$('map').onclick=e=>{
 const rect=$('map').getBoundingClientRect();
 const x=827+(e.clientX-rect.left-rect.width*.5)/rect.width*MW/unitMap,z=505+(e.clientY-rect.top-rect.height*.5)/rect.height*MH/unitMap;
 $('guide').close();
 const car=traffic.find(q=>hypot(q.pose.x-x,q.pose.z-z)<13);
 if(car)takeCar(car.id);else relocate(x,z)
};
function compass(){
 const ctx=$('compass').getContext('2d'),degrees=yaw*180/PI;
 ctx.clearRect(0,0,640,102);ctx.fillStyle='white';ctx.textAlign='center';
 for(let k=floor(degrees/5)-12;k<=floor(degrees/5)+12;k++){
  const dx=(k*5-degrees)*5.38;
  ctx.globalAlpha=clamp(1-abs(dx/320)**2,0,1);
  ctx.fillRect(320+dx,32,k%3===0?2.6:2,k%3===0?18:9);
  if(k%9===0){
   ctx.font='600 23px Arial';ctx.fillText(['N','NE','E','SE','S','SW','W','NW'][((k/9)%8+8)%8],320+dx,82)
  }
 }
 ctx.globalAlpha=1;ctx.fillStyle='#ffdc96';ctx.beginPath();ctx.moveTo(311,7);ctx.lineTo(329,7);ctx.lineTo(320,24);ctx.fill()
}
function updatePlace(){
 const {x,z,y}=cam.position;
 const district={A:'山顶聚落',B:'江南水镇',C:'经典轴线',D:'大学院落',E:'森林小镇',F:'广场小镇',G:'城市街区',H:'湖岸街区'}[regionAt(x,z)]||'练秋湖畔';
 const slopeView=mode==='walk'&&lastPOI>=20&&((lastPOI===20&&abs(z-338)<4&&x>=953&&x<=1014)||(lastPOI===21&&abs(x-1119.5)<4&&z>=403&&z<=443)||(lastPOI===22&&abs(x-218)<8&&z>=555&&z<613)||(lastPOI===23&&abs(z-543)<5&&x>=1244&&x<=1285));
 const bay=waitingBay();
 const name=stationStatus()||(bay?bay.s.name+' · '+bay.car.line.name:slopeView?places[lastPOI][0]:mode!=='ride'&&lastPOI>=0&&lastPOI!==14&&places[lastPOI][3]&&cam.position.distanceTo(V(...(cam.aspect<.91&&uprightViews[lastPOI]||places[lastPOI][3]).slice(0,3)))<2?places[lastPOI][0]:mode==='ride'?'0'+(rideIndex+1)+' · '+(riding().hold>0?'已到 ':'前往 ')+stops[riding().idx].name:y>360?'园区全景':abs(x-crossings[2].atZ(z).x)<5&&z>=553&&z<=648&&y>crossings[2].atZ(z).y?'拱桥':abs(x-moonX(z))<5&&z>=moonAxis.north&&z<=moonAxis.south&&y>8?'月亮桥':abs(x-crossings[1].atZ(z).x)<6&&z>456&&z<593&&y>=10?'彩虹桥':abs(x-517)<32&&abs(z-423)<16?'红豆厅':abs(x-1031)<26&&abs(z-520)<24?'贝壳厅':abs(x-1123)<45&&abs(z-441)<13?'临湖长廊':onLake(x,z)?'练秋湖':district);
 if($('where').textContent!==name)$('where').textContent=name;
 const gauge=$('gradeInfo');
 gauge.hidden=mode!=='walk'&&mode!=='car';
 if(mode==='car'){
  const car=guestCar();
  const label=car.hold?Math.ceil(car.hold)+' 秒后发车':Math.round(car.speed*3.6)+' km/h';
  if(gauge.textContent!==label)gauge.textContent=label
 }else if(bay){
  const label=atCurb()?'已停靠 · '+Math.ceil(bay.car.hold)+' 秒后发车':'距本站 '+bay.metres+' m';
  if(gauge.textContent!==label)gauge.textContent=label
 }else if(!gauge.hidden){
  const rise=max(0,(escalatorRide?y-1.72:floorAt(x,z,y)??ground)-ground);
  const label='相对湖岸  +'+rise.toFixed(1)+' m';
  if(gauge.textContent!==label)gauge.textContent=label
 }
}
