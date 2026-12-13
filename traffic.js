'use strict';
let guestId=0,seatView=0,dropOff=false;
const traffic=drives.map((line,id)=>{
 const stop=line.halts[0],d=stop.d;
 return {id,line,d,idx:0,hold:6.4,speed:0,reason:'',pose:drivePose(line,d),...buildMotorcar(line,id)}
});
const guestCar=()=>traffic[guestId];
const curbStop=car=>car.line.halts[car.idx];
function carLocal(car,x,z){
 const p=car.pose,u=x-p.x,v=z-p.z;
 return [u*cos(p.angle)-v*sin(p.angle),u*sin(p.angle)+v*cos(p.angle)]
}
function inTraffic(x,y,z){
 for(const car of traffic){
  const p=car.pose;
  if(abs(x-p.x)>5||abs(z-p.z)>5||y<p.y-.16||y>p.y+(car.id?3.91:2.96))continue;
  const [side,ahead]=carLocal(car,x,z);
  if(abs(side)<car.line.half+.41&&abs(ahead)<car.line.length/2+.35)return true
 }
 return false
}
function waitingBay(){
 if(mode!=='walk'||escalatorRide)return;
 const p=cam.position;
 for(const car of traffic)for(const s of car.line.halts){
  if(hypot(p.x-s.x,p.z-s.z)<3.8 && abs(p.y-surfaceY(s.x,s.z)-1.72)<1.44){
   return {car,s,metres:Math.round((s.d-car.d+car.line.total)%car.line.total)}
  }
 }
}
function atCurb(){
 if(mode!=='walk'||escalatorRide)return;
 const p=cam.position;
 return traffic.find(car=>{
  if(!car.hold)return false;
  const s=curbStop(car);
  return abs(p.y-car.pose.y-1.7)<1.44&&hypot(p.x-s.x,p.z-s.z)<3.8
 })
}
// A vehicle waiting for a train stays short of the conflict area. If a
// pedestrian blocks the far side after entry, the approaching train holds.
function railTrafficLimit(t){
 let speed=Infinity;
 for(const car of traffic)for(const gate of car.line.gates){
  if(abs(laneDelta(car.line,gate.d,car.d))>10.5)continue;
  const gap=turnDistance(gate.rail,t.distance);
  if(gap>0&&gap<55)speed=min(speed,sqrt(5.6*max(0,gap-13)))
 }
 return speed
}
function walkerGap(car){
 const p=cam.position;
 let room=mode==='walk'?pedestrianGap(car,p.x,p.y,p.z):Infinity;
 for(const w of walkers)if(w.car===car)room=min(room,pedestrianGap(car,w.x,w.y+1.7,w.z));
 return room
}
function pedestrianGap(car,x,y,z){
 const p=car.pose;
 if(abs(x-p.x)>25||abs(z-p.z)>25||abs(y-p.y-1.72)>3.7)return Infinity;
 const [side,ahead]=carLocal(car,x,z),front=car.line.length*.5;
 if(ahead<-.1)return Infinity;
 // Test a short swept path on bends, so an approaching car sees the
 // pedestrian before its front corner comes round the turn.
 let gap=Infinity;
 if(abs(side)<car.line.half+.72)gap=max(0,ahead-front-.92);
 for(let u=0;u<19&&u<gap;u+=.75){
  const q=drivePose(car.line,car.d+u),dx=x-q.x,dz=z-q.z;
  const v=dx*cos(q.angle)-dz*sin(q.angle),f=dx*sin(q.angle)+dz*cos(q.angle);
  if(abs(v)<car.line.half+.6&&abs(f)<front+.95)gap=max(0,u-.79)
 }
 return gap
}
function driveStep(car,dt){
 const {line}=car;
 if(car.hold>0){
  car.hold=max(0,car.hold-dt);
  if(!car.hold)car.idx=(car.idx+1)%line.halts.length;
  return
 }
 const station=(curbStop(car).d-car.d+line.total)%line.total;
 let room=station,reason='',target=car.id?6.8:7.7;
 for(const gate of line.gates){
  const ahead=laneDelta(line,gate.d,car.d);
  if(ahead<10.75||ahead>39)continue;
  const occupied=fleet.some(t=>{
   const gap=turnDistance(gate.rail,t.distance);
   return gap> -28&&gap<104
  });
  if(occupied&&ahead-12<room){room=max(0,ahead-12);reason='礼让列车'}
 }
 const walk=walkerGap(car);
 if(walk<room){room=walk;reason='礼让行人'}
 for(let k=0;k<=16;k+=2){
  const limit=roadAt(line,car.d+k).limit;
  target=min(target,sqrt(limit*limit+3.65*k))
 }
 target=min(target,sqrt(4.4*room));
 const before=car.speed;
 car.speed=min(before+dt*(car.id?1.48:1.87),max(target,before-dt*3.15));
 const step=min(room,dt*(before+car.speed)/2);
 car.reason=reason&&room<13?reason:'';
 car.d=(car.d+step)%line.total;
 if(room-step<.004){
  car.speed=0;
  if(!reason){
   car.hold=6.4;car.d=curbStop(car).d
  }
 }
 car.spin=(car.spin||0)+step/car.R;
 car.braking=car.speed<before-.006||!car.speed;
 car.pose=drivePose(line,car.d)
}
function placeMotorcar(car){
 const {pose:p,root}=car;
 root.position.set(p.x,p.y,p.z);root.rotation.set(-p.pitch,p.angle,p.roll,'YXZ');
 const distance=cam.position.distanceTo(root.position);
 const inside=mode==='car'&&car===guestCar()&&seatView!==3;
 root.visible=distance<435||inside;
 if(!root.visible)return;
 car.salon.visible=inside||distance<63;
 if(car.sliding){
  const open=grade(clamp(min(6.4-car.hold,car.hold)/.87,0,1));
  car.sliding.position.set(-.104*ramp(0,.21,open),0,-.927*ramp(.11,1,open))
 }
 car.brake.color.set(car.hold||car.braking?0xff2716:0x9c120e);
 car.glassPane.opacity=inside?.057:distance>60?.87:.37;
 const a=roadAt(car.line,car.d-2),b=roadAt(car.line,car.d+2);
 const steering=Math.atan2(b.x-a.x,b.z-a.z);
 const front=roadAt(car.line,car.d+3.8);
 const turn=clamp(1.82*sin(Math.atan2(front.x-b.x,front.z-b.z)-steering),-.51,.51);
 for(const {pivot,spin,front,side} of car.wheels){
  pivot.rotation.y=front?turn:0;spin.rotation.x=car.spin||0;
  if(distance<65){
   const z=pivot.position.z,x=pivot.position.x;
   const h=roadHeight(p.x+z*sin(p.angle)+x*cos(p.angle),p.z+z*cos(p.angle)-x*sin(p.angle));
   pivot.position.y=car.R+clamp(h-p.y-z*sin(p.pitch)-x*sin(p.roll),-.09,.092)
  }else pivot.position.y=car.R
 }
}
function moveTraffic(dt){
 for(const car of traffic){driveStep(car,dt);placeMotorcar(car)}
}

function carView(){
 const car=guestCar(),{pose:p,id}=car;
 if(seatView===3){
  const orbit=p.angle+(id?-.42:.36)+lookOffset,dist=id?10.6:8.5;
  const y=p.y+(id?1.4:.89);
  // Shorten the boom in narrow alleys, under galleries and on uphill turns.
  for(let d=.36;d<=dist+.01;d+=.36){
   const x=p.x-d*sin(orbit),z=p.z-d*cos(orbit);
   const h=max(y+d*(.278+pitch),surfaceY(x,z)+.61);
   if(d>car.line.length*.54&&(inStation(x,z,.65)||obstructed(x,h,z,.29)||obstructed(x,h+1.35,z,.52)))break;
   cam.position.set(x,h,z)
  }
  const aimX=p.x+sin(p.angle)*1.24,aimZ=p.z+cos(p.angle)*1.24;
  yaw=Math.atan2(aimX-cam.position.x,cam.position.z-aimZ);
  chaseTilt=Math.atan2(y-cam.position.y,hypot(cam.position.x-aimX,cam.position.z-aimZ))
 }else{
  const point=(id?[[-.256,1.727,1.835],[-.545,1.695,-.845],[.545,1.695,-.845]]:
                   [[-.342,1.172,.321],[-.409,1.133,-.951],[.418,1.134,-.953]])[seatView];
  cam.position.set(...point).applyQuaternion(car.root.quaternion).add(car.root.position);
  yaw=PI-p.angle+lookOffset+[0,PI/2,-PI/2][seatView];
  chaseTilt=pitch+p.pitch*cos(yaw-PI+p.angle)-p.roll*sin(yaw-PI+p.angle)
 }
}
function setCarSeat(i){
 seatView=i;lookOffset=0;pitch=i===3?.038:i===0?-.097:-.033;
 zoomFov=i===3?54:i===0?83:71;
 placeMotorcar(guestCar());carView();updateMode();updatePlace();drawMaps()
}
function takeCar(id,seat=0){
 guestId=id;dropOff=false;previousView=null;lastPOI=-1;
 switchMode('car',true);setCarSeat(seat)
}
function leaveCar(){
 const car=guestCar(),s=curbStop(car);
 dropOff=false;lastPOI=-1;
 switchMode('walk',true);land(s.x,s.z,false,car.pose.y+1.72);
 if(car.id===1&&car.idx===0){
  // Face the short, level connection to the station's upper concourse.
  const st=stops[6],[x,,z]=st.at(st.exit,0,st.link+.83);
  yaw=Math.atan2(x-cam.position.x,cam.position.z-z)
 }else yaw=PI-car.pose.angle+.39;
 pitch=-.052;
 placeMotorcar(car);updatePlace();drawMaps();
 notice(s.name+(car.id===1&&car.idx===0?' · 前行约 10 米，左转进站':' · 已在路边下车'))
}
function guestAction(){
 if(mode==='car'){
  const car=guestCar();
  if(car.hold>0){leaveCar();return}
  dropOff=!dropOff;updatePlace();
  notice(dropOff?'将在'+curbStop(car).name+'停车后下车':'已取消下车')
 }else{
  const car=atCurb();if(car)takeCar(car.id)
 }
}
function carStatus(){
 const car=guestCar(),stop=curbStop(car);
 const state=car.hold?'已到 '+stop.name:car.reason||'前往 '+stop.name;
 return car.line.name+' · '+state
}
function waitAtStop(id){
 const car=traffic[id],s=curbStop(car);
 switchMode('walk',true);lastPOI=-1;previousView=null;
 land(s.x,s.z,false,car.pose.y+1.72);yaw=PI-s.angle-2.42;pitch=-.083;
 updatePlace();drawMaps();notice(s.name+' · '+car.line.name+(car.hold?'已到站':'停稳后可上车'))
}
