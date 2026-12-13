'use strict';
// Each end has its own approach. Distances along a flight are measured horizontally.
let escalatorRide=null,alightAt=null;
function stationLanding(st,fromTrain=false){
 const h=platformY+1.72,es=st.es,portrait=cam.aspect<.8;
 const distance=st.style==='college'?2.07:st.style==='gallery'?3.56:st.style==='shell'?2.46:3.18;
 const u=es?es.u(-distance):2.18;
 // The narrow view keeps both the hanging sign and the green comb in frame.
 const v=es?(portrait?es.mid-.347*es.laneSign:max(st.front+.81,es.center(false)-(fromTrain?1.18:.56))):3.11;
 const [x,,z]=st.at(u,h,v);
 land(x,z,false,h);
 // Aim through the centre of the comb, including when arriving off-axis by train.
 const approachV=es&&!portrait?es.center(false)+(es.center(false)-v)*.51/distance:v;
 const [X,,Z]=es?es.point(0,h,approachV):st.at(2.18,h,9.24);
 aim(...cam.position.toArray(),X,h+(es ? .18 : -.15),Z);
 zoomFov=es?(portrait?78:72):71;
 previousView=null;lastPOI=-1;release()
}
function enterStation(st,fromTrain=false){
 switchMode('walk',true);
 $('toast').classList.remove('active');
 stationLanding(st,fromTrain);
 updateMode();updatePlace();drawMaps();compass()
}
function atPlatform(){
 if(mode!=='walk'||escalatorRide)return;
 const {x,z,y}=cam.position,p=inStation(x,z,.26);
 if(!p)return;
 p.up=!!p.st.upper&&abs(y-p.st.upper-1.72)<.72;
 if(!p.up&&abs(y-platformY-1.72)>.7)return;
 return p
}
function entrance(p){
 if(!p||!p.st.es)return;
 const {st,up,u,v}=p,e=st.es;
 const s=(u-e.start)*e.dir,dist=up?s-e.length:-s;
 const across=v-e.center(up);
 if(dist<.42||dist>4.37||abs(across)>2.87||hypot(dist,across)>4.56)return;
 // Keep the path to the correct lane on the landing, ahead of the curved ends.
 const side=up?1:-1,edge=up?e.length:0;
 for(let i=1;i<=6;i++){
  const a=i/6;
  const [x,y,z]=e.point(edge+side*mix(dist,.88,a),(up?st.upper:platformY)+1.6,mix(v,e.center(up),a));
  if(obstructed(x,y,z,.21))return
 }
 return {st,down:up,dist,across}
}
function stoppedTrain(p){
 if(p&&!p.up&&p.v<p.st.back-.17)return fleet.find(t=>t.hold>0&&stops[t.idx]===p.st)
}
function board(){
 if(mode==='car'||atCurb()){guestAction();return}
 if(escalatorRide)return;
 if(mode==='ride'){
  const t=riding();
  if(t.hold>0){enterStation(stops[t.idx],true);return}
  alightAt=alightAt?null:stops[t.idx];
  updatePlace();return
 }
 const train=stoppedTrain(atPlatform());
 if(train){rideIndex=train.id;go(2)}
}
function resetTransit(){
 alightAt=null;
 if(escalatorRide){
  const {st,down,origin}=escalatorRide;
  const x=st.approach(down),y=(down?st.upper:platformY)+1.72;
  cam.position.set(...st.at(x,y,st.es.center(down)));
  yaw=origin;pitch=0;escalatorRide=null;release()
 }
}
function startEscalator(entry=entrance(atPlatform())){
 if(!entry||escalatorRide)return;
 const {st,down,dist,across}=entry,e=st.es;
 const heading=e.dir*(down?-1:1)*PI/2-st.angle;
 const delta=Math.atan2(sin(heading-yaw),cos(heading-yaw));
 velocity.set(0,0,0);lastPOI=-1;
 escalatorRide={st,down,dist,across,origin:yaw,delta,tilt:pitch,t:0,progress:0,dx:0,dy:0,
  approach:max(.69,hypot(dist,across)/2.83,abs(delta)*.385)};
 updatePlace()
}
function stepOnEscalator(){
 const p=atPlatform();
 if(!p?.st.es)return;
 const r=entrance(p);
 if(!r||r.dist>.815||abs(r.across)>.405)return;
 const e=r.st.es;
 // Only step on when actually walking into the green entrance.
 if((velocity.x*cos(r.st.angle)-velocity.z*sin(r.st.angle))*e.dir*(r.down?-1:1)>.25)startEscalator(r)
}
function inclineFactor(d,L){return ramp(0,2.4,d)*ramp(L,L-2.4,d)}
function moveEscalator(dt){
 const r=escalatorRide,{st,down,dist,across,origin,delta,tilt,approach}=r;
 const e=st.es,sign=down?-1:1,L=e.length;
 r.t+=dt;
 const align=ramp(0,approach,r.t);
 const walk=keys.has('KeyW')||keys.has('ArrowUp')||joy.y<-.31;
 const fast=keys.has('ShiftLeft')||keys.has('ShiftRight');
 const speed=fast?4.46:walk?2.21:beltSpeed;
 if(r.t>approach)r.progress+=speed*min(dt,r.t-approach);
 const exitTime=r.progress<L?0:(r.exitTime=min(1,(r.exitTime||0)+dt/1.05));
 const landing=down?st.approach(false):st.approach(true);
 const toward=st.exit&&!down?st.exit:landing;
 const extra=abs(toward-e.u(down?0:L));
 const d=mix(-dist,0,align)+min(r.progress,L)+extra*grade(exitTime);
 const s=down?L-d:d;
 const v=e.center(down)+across*(1-ramp(0,approach*.72,r.t));
 const h=e.height(s)+1.72+.032*inclineFactor(d,L);
 cam.position.set(...e.point(s,h,v));
 // Keep the passenger on the moving steps and leave the mouse free to look around.
 const incline=inclineFactor(d,L);
 const towardExit=down||st.frontExit?-1:1;
 yaw=origin+delta*align-e.dir*sign*towardExit*PI*.5*ramp(.08,1,exitTime)+r.dx;
 pitch=clamp(mix(tilt,-.18,align)+incline*(down?-.43:.334)+.131*exitTime+r.dy,-1.44,1.44);
 if(exitTime>=1){
  escalatorRide=null;release();updatePlace()
 }
}
function stationStatus(){
 const p=atPlatform(),t=stoppedTrain(p),stairs=$('escalatorAction'),ride=$('boardAction');
 const action=(b,key,label,kind)=>{
  b.hidden=!label;
  if(!label||b.dataset.caption===label)return;
  b.dataset.caption=label;
  b.innerHTML=(key&&!mobile?'<kbd>'+key+'</kbd>':icon(kind))+'<span>'+label+'</span>'
 };
 let name='';
 if(escalatorRide){
  const {down,st,progress}=escalatorRide;
  const where=down?'1F 站台':'2F '+st.destination;
  const title=progress>=st.es.length?'离开扶梯':(down?'下行 ↓  ':'上行 ↑  ')+where;
  action(stairs,'',title,'escalator');name=st.name+' · 扶梯'
 }else if(p){
  const {up,st}=p;
  name=st.name+' · '+(up?'2F':'1F');
  action(stairs,'E',entrance(p)?(up?'乘扶梯回站台':'乘扶梯到'+st.destination):'','escalator')
 }else stairs.hidden=true;
 stairs.disabled=!!escalatorRide;
 const trainCaption=mode==='ride'?(riding().hold>0?'在'+stops[riding().idx].name+'下车':alightAt?'取消在'+alightAt.name+'下车':'下一站下车'):t?'搭乘 0'+(t.id+1)+' 号列车':'';
 const waiting=atCurb();
 const caption=mode==='car'?(guestCar().hold?'在'+curbStop(guestCar()).name+'下车':dropOff?'取消在'+curbStop(guestCar()).name+'下车':'下一站下车'):waiting?'乘坐'+waiting.line.name:trainCaption;
 action(ride,'G',caption,mode==='car'||waiting?'car':'ride');
 $('stationActions').hidden=stairs.hidden&&ride.hidden;
 return mode==='car'?carStatus():name
}
$('escalatorAction').onclick=()=>startEscalator();
$('boardAction').onclick=board;
for(const st of stops){
 const btn=document.createElement('button');
 btn.innerHTML=st.name+(st.es?icon('escalator'):icon('ride'));
 btn.title=st.es?'进入'+st.name+'，乘扶梯前往'+st.destination:'进入'+st.name+'候车厅';
 btn.onclick=()=>{$('guide').close();enterStation(st)};
 $('stationList').appendChild(btn)
}
