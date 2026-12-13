'use strict';
flushGrading();paveWalks();bake();cacheScenery();prepareForest();
let lastPOI=-1,mode='fly',yaw=0,pitch=0,zoomFov=58,chase=false,windowSide=0,lookOffset=0,elapsed=0;
let travel=0,last=0,uiTimer=0,drag=null,stickId=null,stepPhase=0;
const keys=new Set(),joy={x:0,y:0},velocity=V();
function release(){
 keys.clear();joy.x=joy.y=0;stickId=null;drag=null;velocity.set(0,0,0);
 $('stick').firstElementChild.style.transform=''
}
function aim(x,y,z,tx,ty,tz){
 cam.position.set(x,y,z);
 yaw=Math.atan2(tx-x,z-tz);pitch=Math.atan2(ty-y,hypot(tx-x,tz-z));
}
function footing(x,z,eye=0){
 const floor=floorAt(x,z,eye);
 return floor!==null&&!obstructed(x,floor+1.56,z,.41)?floor:null
}
function land(x,z,forward=false,eye=0){
 x=clamp(x,102,1560);z=clamp(z,263,747);x=min(x,z+901);
 // Search from the projected camera position out towards the nearest walkable surface.
 for(let r=0;r<134;r+=.84){
  const n=1+Math.ceil(r*2.4);
  for(let j=0;j<n;j++){
   const a=j*TAU/n,X=x+r*cos(a),Z=z+r*sin(a),y=footing(X,Z,eye);
   if(y===null||inTraffic(X,y+1.72,Z))continue;
   if(forward&&r<95){
    if([1,2.5,4.5,7].some(d=>footing(X+d*sin(yaw),Z-d*cos(yaw),eye)===null))continue
   }
   cam.position.set(X,y+1.72,Z);return
  }
 }
 cam.position.set(969,4.2,609)
}
// A portrait viewport needs a little more distance to keep the entire lakefront in frame.
const uprightViews={
 3:[1082,8.7,586,1031,8.8,520],
 4:[1186,46,615,943,11,534],
 17:[545,12,498,517,8.94,423],
 24:[308,12,449,405,12,528],
 25:[452,142,485,452,2,352],
 19:[351,47,432,735,9,478]
};
function nearView(p,view){return abs(p.x-view[0])<1&&abs(p.z-view[2])<1}
function switchMode(next,silent=false){
 if(next===mode&&!silent)return;
 if(mode==='car'&&next==='walk'&&!silent){
  if(!dropOff||guestCar().hold)guestAction();
  return
 }
 if(next!=='car')dropOff=false;
 if(next==='ride'&&!silent){
  const t=stoppedTrain(atPlatform());
  if(t)rideIndex=t.id
 }
 resetTransit();
 if(!silent)lastPOI=-1;
 const previous=mode;release();mode=next;
 const p=cam.position;
 if(next==='walk'){
  if(!silent){
   if(previous==='ride'){
    if(riding().hold>0)stationLanding(stops[riding().idx],true);
    else{
     const {x,z,angle}=trainPose(riding().distance);
     land(x-3.65*cos(angle),z+3.65*sin(angle));
     yaw=PI-angle;pitch=-.033
    }
   }else if(nearView(p,places[4][3])||nearView(p,uprightViews[4])){
    aim(...places[0][3]);land(places[0][3][0],places[0][3][2],false,places[0][3][1])
   }else land(p.x,p.z,footing(p.x,p.z,p.y)===null,p.y)
  }
  pitch=clamp(pitch,-.36,.37);zoomFov=69
 }else if(next==='fly'){
  if(!silent){
   const st=inStation(p.x,p.z)?.st;
   p.y=max(p.y,st?(st.top||st.upper)+4.5:10.6);
   while(obstructed(p.x,p.y,p.z,.65)&&p.y<148)p.y+=1;
   pitch=min(pitch,-.09)
  }
  zoomFov=58
 }else if(next==='car'){
  chase=false;windowSide=0
 }else{
  lookOffset=0;pitch=-.035;zoomFov=78;chase=false;windowSide=0;
  rideView()
 }
 updateMode();
 if(!silent)notice({walk:'步行 · '+(mobile?'左侧摇杆移动':'按 W A S D 移动'),fly:'自由飞行 · '+(mobile?'按住 ＋ / − 升降':'按 Q / E 升降'),ride:'环湖列车 · 拖动观察沿途风景'}[mode])
}
let previousView=null;
function fitOverview(){
 const vertical=cam.aspect<.9;
 const range=vertical?max(1660,650/cam.aspect):max(736,1620/cam.aspect);
 cam.position.set(822,range*.59,507);yaw=vertical?PI*.5:0;pitch=-1.566;
 zoomFov=81-clamp((1.22-cam.aspect)*25,0,19)
}
function toggleOverview(){
 resetTransit();
 if(lastPOI!==14){
  previousView={position:cam.position.clone(),mode,lastPOI,yaw,pitch,zoomFov,chase,windowSide,lookOffset,guestId,seatView,dropOff};
  go(14);return
 }
 if(!previousView){go(4);return}
 const saved=previousView;previousView=null;
 lastPOI=saved.lastPOI;
 switchMode(saved.mode,true);
 ({yaw,pitch,zoomFov,chase,windowSide,lookOffset,guestId,seatView,dropOff}=saved);
 if(mode==='ride')rideView();
 else if(mode==='car'){placeMotorcar(guestCar());carView()}
 else cam.position.copy(saved.position);
 updateMode();updatePlace();drawMaps();compass()
}
function go(i){
 resetTransit();
 if(i!==14)previousView=null;
 lastPOI=i;
 let [name,,,view,next]=places[i];
 const portrait=cam.aspect<.91;
 if(portrait&&uprightViews[i])view=uprightViews[i];
 if(view)aim(...view);
 switchMode(next,true);
 if(mode==='walk')land(view[0],view[2],false,view[1]);
 if(i===4)zoomFov=portrait?63:43;
 if(i===14)fitOverview();
 if(i===5)zoomFov=62;
 if(i>=firstGarden)zoomFov=portrait?76:58;
 if(i===19)zoomFov=portrait?54:35;
 if(i===3||i===17)zoomFov=portrait?49:cam.aspect<1.32?43:34;
 if(i===24)zoomFov=portrait?53:cam.aspect<1.32?42:31;
 if(i===25)zoomFov=portrait?73:cam.aspect<1.32?64:53;
 updatePlace();drawMaps();compass()
}
function resetWorld(){
 $('guestMenu').close();
 $('manual').close();$('guide').close();
 go(4);daylight(1)
}
$('home').onclick=resetWorld;
function relocate(x,z){
 resetTransit();
 lastPOI=-1;
 if(mode==='fly'){
  x=clamp(x,60,1582);z=clamp(z,237,769);
  let y=max(cam.position.y,38);
  while(y<140&&obstructed(x,y,z,.81))y+=1;
  aim(x,y,z,x>824?1040:577,3,515)
 }else{
  switchMode('walk',true);land(x,z);
  let p=cam.position;aim(p.x,p.y,p.z,p.x>824?1040:577,5,515)
 }
 release()
}
let chaseTilt=0;
function rideView(){
 if(chase){
  // Descend behind the last car before either the camera or train enters a roof.
  const distance=riding().distance;
  let outside=1;
  for(const st of stops){
   const along=wrapRail(distance-20-st.centre+lengthRail/2)-lengthRail/2;
   const covered=st.style==='gallery'?62:st.frontExit?45:34;
   outside=min(outside,ramp(covered,covered+25,abs(along)))
  }
  const tail=trainPose(distance-17),target=trainPose(distance-mix(16.2,8.2,outside));
  const arch=min(outside,clamp((abs(tail.x-(tail.z>500?805:869))-60)/24,0,1));
  const a=tail.angle+(lookOffset*.71+.34)*arch;
  const height=mix(6.89,12.7+pitch*10,arch);
  const base=trainPose(distance-mix(29,35,arch));
  cam.position.set(base.x-10*(sin(a)-sin(tail.angle)),height,base.z-10*(cos(a)-cos(tail.angle)));
  yaw=Math.atan2(target.x-cam.position.x,cam.position.z-target.z);
  chaseTilt=-Math.atan2(height-4.96,hypot(target.x-cam.position.x,target.z-cam.position.z));
 }else{
  const car=riding().cars[0],a=car.rotation.y;
  // The side panes face outwards. Sit just inside the second passenger
  // window so the actual reveals and sill enter the view when turning.
  const along=windowSide?.034:5.584,across=windowSide?-.866*windowSide:.825;
  cam.position.set(car.position.x+along*sin(a)+across*cos(a),windowSide?4.91:5.067,car.position.z+along*cos(a)-across*sin(a));
  yaw=PI-a+lookOffset+windowSide*PI/2
 }
}
function rideSwitch(){
 if(mode==='car'){setCarSeat((seatView+1)%4);return}
 if(mode!=='ride')return;
 if(chase)chase=false;
 else if(windowSide===-1){windowSide=0;chase=true}
 else windowSide=windowSide?-1:1;
 lookOffset=0;pitch=chase?.15:windowSide?.037:-.035;
 zoomFov=chase?65:windowSide?67:78;rideView();updateMode()
}
$('rideCam').onclick=rideSwitch;
function nextTrain(){
 if(mode==='car'){takeCar(1-guestId,seatView);return}
 if(mode!=='ride')return;
 alightAt=null;rideIndex=1-rideIndex;
 rideView();updateMode();updatePlace();drawMaps();
 notice('已换乘 0'+(rideIndex+1)+' 号列车')
}
$('otherTrain').onclick=nextTrain;
function look(dx,dy,speed){
 const k=speed*zoomFov/60;
 if(escalatorRide){
  escalatorRide.dx+=dx*k;escalatorRide.dy=clamp(escalatorRide.dy-dy*k,-1.2,1.28);return
 }
 if(mode==='car'){
  lookOffset+=dx*k;pitch=clamp(pitch-dy*k,seatView===3?-.07:-.8,seatView===3?.65:.7)
 }else if(mode==='ride'){
  lookOffset=clamp(lookOffset+dx*k,-1.33,1.33);
  pitch=clamp(pitch-dy*k,chase?0:-.46,chase?.56:.43)
 }else{
  yaw+=dx*k;pitch=clamp(pitch-dy*k,-1.51,1.49)
 }
}
canvas.addEventListener('pointerdown',e=>{
 if(document.pointerLockElement){document.exitPointerLock();return}
 if(e.button!==0)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,amount:0};
 canvas.setPointerCapture(e.pointerId)
});
canvas.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id||document.pointerLockElement)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 drag.x=e.clientX;drag.y=e.clientY;drag.amount+=hypot(dx,dy);
 look(dx,dy,e.pointerType==='touch'?.0051:.0037)
};
canvas.onpointerup=async e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const lock=e.pointerType==='mouse'&&drag.amount<4;drag=null;
 if(lock&&canvas.requestPointerLock){
  try{await canvas.requestPointerLock()}catch(e){notice('拖动鼠标即可转动视角')}
 }
};
canvas.onpointercancel=()=>drag=null;
document.addEventListener('pointerlockchange',()=>{
 document.body.classList.toggle('locked',!!document.pointerLockElement);
 drag=null;updateMode();
 if(document.pointerLockElement)notice('鼠标已锁定 · 按 Esc 或再次单击释放')
});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas)look(e.movementX,e.movementY,.0022)});
canvas.onwheel=e=>{e.preventDefault();zoomFov=clamp(zoomFov+e.deltaY*.047,20,87)};
const stick=$('stick');
function steer(e){
 if(e.pointerId!==stickId)return;
 const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const length=max(33,hypot(x,y));
 joy.x=x/length;joy.y=y/length;
 stick.firstElementChild.style.transform='translate('+joy.x*31+'px,'+joy.y*31+'px)'
}
stick.onpointerdown=e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);steer(e)};
stick.onpointermove=steer;
stick.onpointerup=stick.onpointercancel=e=>{if(stickId===e.pointerId){joy.x=joy.y=0;stickId=null;stick.firstElementChild.style.transform=''}};
for(let [id,key] of [['rise','KeyE'],['sink','KeyQ']]){
 $(id).onpointerdown=e=>{$(id).setPointerCapture(e.pointerId);keys.add(key)};
 $(id).onpointerup=$(id).onpointercancel=()=>keys.delete(key)
}
const shortcuts={
 Digit4:()=>takeCar(0),Digit5:()=>takeCar(1),
 Digit1:()=>switchMode('walk'),Digit2:()=>switchMode('fly'),Digit3:()=>switchMode('ride'),
 KeyV:toggleOverview,KeyR:resetWorld,KeyC:rideSwitch,KeyX:nextTrain,KeyT:$('time').onclick,KeyH:$('hide').onclick,KeyM:$('mapButton').onclick,
 KeyF:$('fullscreen').onclick,Slash:$('help').onclick
};
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(document.querySelector('dialog[open]')&&e.code!=='KeyM'&&e.code!=='Slash')return;
 if(e.code==='Escape'){document.body.classList.remove('clean');release();return}
 if(e.code==='KeyE'&&mode==='walk'||e.code==='KeyG'){
  e.preventDefault();
  if(!e.repeat)(e.code==='KeyG'?board:startEscalator)();
  return
 }
 if(shortcuts[e.code]){e.preventDefault();if(!e.repeat)shortcuts[e.code]();return}
 if(/^(Key[WASDQE]|Shift|Arrow|Space)/.test(e.code)){e.preventDefault();keys.add(e.code)}
});
window.onkeyup=e=>keys.delete(e.code);
window.onblur=release;
function updateMotion(dt){
 if(mode==='car'){
  if(dropOff&&guestCar().hold>0)leaveCar();
  else carView();
  return
 }
 if(escalatorRide){moveEscalator(dt);return}
 if(mode==='ride'&&alightAt&&riding().hold>0&&stops[riding().idx]===alightAt){
  enterStation(alightAt,true);return
 }
 const down=(...list)=>list.some(k=>keys.has(k))?1:0;
 if(mode==='ride'){rideView();return}
 const strafe=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joy.x;
 const fore=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')-joy.y;
 const rise=down('KeyE','Space')-down('KeyQ');
 const fast=down('ShiftLeft','ShiftRight'),fly=mode==='fly';
 const speed=fly?(fast?82:25):(fast?10.8:mobile?6.1:4.6);
 const f=fore*(fly?cos(pitch):1);
 const direction=V(sin(yaw)*f+cos(yaw)*strafe,fly?rise+fore*sin(pitch):0,-cos(yaw)*f+sin(yaw)*strafe);
 // When looking along the S-curve, walk with its tangent. Strafing and looking aside remain free.
 if(!fly&&fore&&!strafe&&cam.position.y>9&&cam.position.z>355&&cam.position.z<665){
  const p=cam.position,west=crossings[0];
  const bridge=p.z>=west.first&&p.z<=west.last&&p.x<660?west:crossings[1];
  const deck=bridge.atZ(p.z),diff=p.x-deck.x;
  if(abs(diff)<4.1&&abs(sin(yaw)*deck.sin-cos(yaw)*deck.cos)>.888){
   const s=Math.sign(direction.z);
   direction.x=(s*deck.sin-clamp(diff*.18,-.38,.38))*abs(fore);
   direction.z=s*deck.cos*abs(fore)
  }
 }
 if(direction.lengthSq()>1)direction.normalize();
 // Keep walking speed tied to the slope distance and shorten the stride uphill.
 if(!fly&&direction.lengthSq()>.001){
  const {x,y,z}=cam.position;
  const level=floorAt(x,z,y),next=floorAt(x+direction.x,z+direction.z,y);
  if(level!==null&&next!==null){
   const slope=clamp(next-level,-.88,.88);
   direction.multiplyScalar(1/(sqrt(1+slope*slope)*(1+.34*max(0,slope))))
  }
 }
 velocity.lerp(direction.multiplyScalar(speed),1-Math.exp(-dt*(fly?9:15)));
 if(velocity.lengthSq()<.0002)velocity.set(0,0,0);
 const p=cam.position,x=p.x,z=p.z;
 // Small substeps and axis-separated collisions allow sliding along a wall.
 const steps=Math.ceil(velocity.length()*dt/.29);
 for(let i=0;i<steps;i++){
  for(const axis of (fly?['y','x','z']:['x','z'])){
   const old=p[axis],before=fly?null:floorAt(p.x,p.z,p.y);
   p[axis]+=velocity[axis]*dt/steps;
   if(fly){
    p.y=clamp(p.y,(floorAt(p.x,p.z,p.y)??floorAt(p.x,p.z)??0)+1.5,1390);
    if(p.x<31||p.x>1611||p.z<165||p.z>913||obstructed(p.x,p.y,p.z,.61))p[axis]=old
   }else{
    const floor=footing(p.x,p.z,p.y);
    const change=before===null?0:abs(floor-before);
    if(floor===null||inTraffic(p.x,p.y,p.z)||abs(floor-(p.y-1.72))>1.22||change>.29+abs(p[axis]-old)*.92)p[axis]=old
   }
  }
 }
 if(!fly){
  if(p.y<8)for(const car of cars){
   const dx=p.x-car.position.x,dz=p.z-car.position.z,ax=sin(car.rotation.y),az=cos(car.rotation.y);
   const side=dx*az-dz*ax;
   if(abs(dx*ax+dz*az)<6.67&&abs(side)<1.8){
    const shift=(side<0?-2.19:2.19)-side;
    land(p.x+az*shift,p.z-ax*shift);break
   }
  }
 }
 const walked=hypot(p.x-x,p.z-z);
 if(!fly){
  stepOnEscalator();
  const stair=stairAt(p.x,p.z)!==undefined;
  travel+=walked;stepPhase+=walked*(stair?1.16:1);
  if(stepPhase>.96){stepPhase=0;stepSound()}
  const bob=sin(travel*6.55)*min(.035,velocity.length()*.008);
  const eye=(floorAt(p.x,p.z,p.y)??ground)+1.72;
  p.y=clamp(mix(p.y,eye+bob,1-Math.exp(-dt*20)),eye-.18,eye+.24)
 }
}
let audioCtx,rumble,buffer,cascadeSound,escalatorSound;
function stepSound(){
 if(!audioCtx||audioCtx.state!=='running')return;
 const t=audioCtx.currentTime,g=audioCtx.createGain(),filter=audioCtx.createBiquadFilter(),src=audioCtx.createBufferSource();
 src.buffer=buffer;filter.type='lowpass';filter.frequency.value=530;g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);
 src.connect(filter).connect(g).connect(audioCtx.destination);src.start(t,rnd(0,4),.14)
}
function chirp(){
 if(audioCtx.state!=='running'||timeId===2||mode==='ride'||document.hidden)return;
 for(let i=0;i<3;i++){
  const osc=audioCtx.createOscillator(),vol=audioCtx.createGain(),t=audioCtx.currentTime+i*.145;
  osc.frequency.setValueAtTime(1740+i*138,t);osc.frequency.exponentialRampToValueAtTime(rnd(2470,2850),t+.056);
  osc.frequency.exponentialRampToValueAtTime(1800,t+.116);
  vol.gain.setValueAtTime(.0001,t);vol.gain.linearRampToValueAtTime(.013,t+.03);vol.gain.exponentialRampToValueAtTime(.0001,t+.114);
  osc.connect(vol).connect(audioCtx.destination);osc.start(t);osc.stop(t+.12)
 }
}
$('audio').onclick=async()=>{
 if(!audioCtx){
  audioCtx=new AudioContext();
  buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*6,audioCtx.sampleRate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=rnd(-1,1);
  for(const hz of [110,420,1100]){
   let src=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain(),wave=audioCtx.createOscillator(),depth=audioCtx.createGain();
   src.buffer=buffer;src.loop=true;filter.type='bandpass';filter.frequency.value=hz;gain.gain.value=hz===110?0:hz===420?.095:.037;
   if(hz===110)rumble=gain;
   wave.frequency.value=hz===110?4.2:hz===420?.11:.19;depth.gain.value=hz===110?.017:gain.gain.value*.49;
   wave.connect(depth).connect(gain.gain);wave.start();src.connect(filter).connect(gain).connect(audioCtx.destination);src.start()
  }
  cascadeSound=audioCtx.createGain();cascadeSound.gain.value=0;
  for(let hz of [670,2280]){
   const stream=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter();
   stream.buffer=buffer;stream.loop=true;
   filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.64;
   stream.connect(filter).connect(cascadeSound);stream.start(0,hz===670?.7:2)
  }
  cascadeSound.connect(audioCtx.destination);
  escalatorSound=audioCtx.createGain();escalatorSound.gain.value=0;
  for(const hz of [136,740]){
   const source=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter();
   source.buffer=buffer;source.loop=true;
   filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=hz===136?2.1:5.6;
   source.connect(filter).connect(escalatorSound);source.start()
  }
  escalatorSound.connect(audioCtx.destination);
  await audioCtx.resume();setInterval(chirp,7600)
 }else if(audioCtx.state==='running')await audioCtx.suspend();else await audioCtx.resume();
 const on=audioCtx.state==='running';$('audio').innerHTML=icon(on?'audio':'mute');$('audio').title=on?'关闭环境音':'开启环境音'
};
function resize(){
 const w=innerWidth,h=innerHeight,ratio=min(devicePixelRatio,mobile?1.25:1.65,sqrt(3200000/(w*h)));
 renderer.setPixelRatio(ratio);renderer.setSize(w,h);
 reflected.setSize(floor(w*ratio*.81),floor(h*ratio*.81));
 const flip=(cam.aspect<.91)!==(w/h<.91);
 cam.aspect=w/h;cam.updateProjectionMatrix();
 if(flip&&uprightViews[lastPOI]&&(nearView(cam.position,places[lastPOI][3])||nearView(cam.position,uprightViews[lastPOI])))go(lastPOI);
 if(lastPOI===14&&pitch< -1.55)fitOverview();
 if($('guide').open)drawMaps(true)
}
window.addEventListener('resize',resize);resize();
// A shared ride link starts the lead set at a particular platform. Keep
// the second one half a circuit away, with its own next stop and dwell.
function followStationLink(){
 $('guestMenu').close();
 const guest=location.hash.toLowerCase().match(/^#(maybach|coaster)(?:-(right|left|follow|stop))?$/);
 if(guest){
  const id=Number(guest[1]==='coaster');
  $('manual').close();$('guide').close();daylight(0);
  if(guest[2]==='stop')waitAtStop(id);
  else takeCar(id,[undefined,'right','left','follow'].indexOf(guest[2]));
  return true
 }
 const shore={'#shell':3,'#bean':17,'#white':24,'#fg':25,'#moon':0,'#town':7,'#lane':15,'#hill':6,'#forest':10,'#crescent':9,'#axis':8,'#bay':13,'#city':12,'#square':11,'#clock':16}[location.hash.toLowerCase()];
 if(shore!==undefined){
  $('manual').close();$('guide').close();go(shore);daylight(0);return true
 }
 const garden=gardenStops.findIndex(([key])=>location.hash.toLowerCase()==='#garden-'+key);
 if(garden>=0){
  $('manual').close();$('guide').close();go(firstGarden+garden);daylight(0);return true
 }
 const from=location.hash.match(/^#ride-([A-H])(?:-(right|left))?$/i);
 if(from){
  $('manual').close();$('guide').close();
  const idx=from[1].toUpperCase().charCodeAt(0)-65;
  rideIndex=0;
  const d=stops[idx].d,other=wrapRail(d+lengthRail/2);
  const next=stops.findIndex(s=>s.d>other);
  Object.assign(fleet[0],{idx,distance:d,speed:0,hold:2.5});
  Object.assign(fleet[1],{idx:next===-1?0:next,distance:other,speed:10,hold:0});
  moveTrain(0);go(2);daylight(0);
  if(from[2]){
   rideSwitch();
   if(from[2].toLowerCase()==='left')rideSwitch()
  }
  return true
 }
 const match=location.hash.match(/^#station-([A-H])$/i);
 if(!match)return false;
 $('manual').close();$('guide').close();
 const index=match[1].toUpperCase().charCodeAt(0)-65;
 enterStation(stops[index]);daylight(0);return true
}
resetWorld();followStationLink();
window.addEventListener('hashchange',followStationLink);
let started=false;
function render(ms){
 const dt=last?min(.071,(ms-last)/1000):0;last=ms;
 const modalOpen=!!document.querySelector('dialog[open]');
 if(!modalOpen){
  elapsed+=dt;moveTrain(dt);moveWalkers(dt);moveTraffic(dt);flyBirds(elapsed);
  updateMotion(dt);drawWalkers();advanceEscalators(elapsed)
 }
 if(rumble)rumble.gain.value=mode==='ride'?.06+.44*riding().speed/12:mode==='car'?.026+.011*guestCar().speed:.25*max(0,1-min(...cars.map(c=>c.position.distanceTo(cam.position)))/44);
 if(cascadeSound&&audioCtx.state==='running'){
  const {x,y,z}=cam.position,u=clamp(z,563,599);
  const here=inStation(x,z,2.4),belt=here?.st.es;
  let motorDistance=12;
  if(belt){
   const s=clamp((here.u-belt.start)*belt.dir,0,belt.length);
   motorDistance=hypot(here.v-belt.mid,here.u-belt.u(s),y-belt.height(s)-1.5)
  }
  const pulse=(.5+.5*cos(TAU*elapsed*beltSpeed/treadPitch))**9;
  const gain=modalOpen?0:ramp(8,1,motorDistance)*(.063+.061*pulse);
  escalatorSound.gain.setTargetAtTime(gain,audioCtx.currentTime,.061);
  const distance=hypot(x-223,z-u,y-hillAt(223,u));
  cascadeSound.gain.setTargetAtTime(.089*(.92+.08*sin(elapsed*1.54))*ramp(43,4,distance),audioCtx.currentTime,.12)
 }
 clockU.value=elapsed;
 scene.fog.density=[.00128,.00155,.00174][timeId]*mix(1,.177,clamp((cam.position.y-125)/390,0,1));
 cam.rotation.set(mode==='car'||mode==='ride'&&chase?chaseTilt:pitch,-yaw,0,'YXZ');
 const desired=zoomFov+clamp((1.22-cam.aspect)*25,0,19);
 // Grow the near plane above the tallest tower so paths remain visible at aerial scale.
 const near=mode==='car'&&seatView!==3?.036:.15+max(0,cam.position.y-60)*.14;
 if(abs(cam.fov-desired)>.04||abs(near-cam.near)>.003){
  cam.near=near;
  cam.fov=started?mix(cam.fov,desired,1-Math.exp(-dt*15)):desired;cam.updateProjectionMatrix()
 }
 uiTimer-=dt;
 if(uiTimer<=0&&!modalOpen){
  uiTimer=.048;updateDeparture();drawMaps(false);compass();updatePlace()
 }
 if(!modalOpen||!started){
  reflectLake();cullScenery(cam,canvas.height);renderer.render(scene,cam)
 }
 if(!started){
  started=true;$('loading').style.opacity='0';setTimeout(()=>$('loading').hidden=true,480)
 }
 requestAnimationFrame(render)
}
requestAnimationFrame(render);
