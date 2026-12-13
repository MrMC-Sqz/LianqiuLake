"""Smoke-test in Chrome against a local copy or a published Pages URL."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECK = """() => {
 const expect=(ok,msg)=>{if(!ok)throw new Error(msg)};
 const patches = pavingPlan.shapes.map(([coords, ends]) => {
   let start = 0;
   return ends.map(end => {
     const ring = [];
     for (; start < end; start++) ring.push([coords[start*2]/100,coords[start*2+1]/100]);
     return {ring, rect: bounds(ring)};
   });
 });
 const paved = (x,z) => patches.some(p => p.reduce((inside,{ring,rect:[l,t,r,b]}) =>
     x>=l && x<=r && z>=t && z<=b && contains(ring,x,z) ? !inside : inside, false));

 for(const w of walkers){Object.assign(w,w.path[w.pos]);w.wait=1.45}
 const dt=.07, bus=traffic[1], gates=bus.line.gates;
 let count=0, boards=0;
 const park=(c,d,idx,hold=0,speed=0)=>{
  Object.assign(c,{d,idx,hold,speed,reason:'',pose:drivePose(c.line,d)});
  placeMotorcar(c)
 };
 for(const c of traffic){
  const L=c.line;
  for(let d=0;d<L.total;d+=.31){
   const p=drivePose(L,d),ax=sin(p.angle),az=cos(p.angle);
   for(const side of [-1.12,0,1.12])for(let j=-5;j<=5;j++){
    const s=j*L.length/10,x=p.x+ax*s+az*side,z=p.z+az*s-ax*side;
    const y=p.y+s*sin(p.pitch)+side*sin(p.roll);
    expect(landHere(x,z),L.name+' in water at '+d);
    for(const h of [.22,1.28,c.id?2.56:1.46])
     expect(!obstructed(x,y+h,z,.28),L.name+' blocked at '+[d,x,z]);
    if(j===0)expect(paved(x,z),L.name+' off pavement at '+[d,x,z]);
    count++
   }
  }
  for(const [i,s] of L.halts.entries()){
   park(c,s.d,i,4.3);
   if(c.id)expect(c.sliding.position.z<-.87,'passenger door closed at stop');
   waitAtStop(c.id);
   expect(atCurb()===c && paved(s.x,s.z),s.name+' curb');
   board();
   expect(mode==='car' && guestCar()===c && !seatView,s.name+' boarding');
   for(let view=1;view<=4;view++){
    rideSwitch();
    expect(seatView===view%4 && cam.position.toArray().every(Number.isFinite),'seat '+view)
   }
   board();
   const {x,y,z}=cam.position;
   expect(mode==='walk' && hypot(s.x-x,s.z-z)<.1 && !inTraffic(x,y,z) &&
          abs(y-footing(x,z,y)-1.72)<.04,s.name+' landing '+[x,y,z]);
   if(c.id && !i){
    const st=stops[6],[X,,Z]=st.at(st.exit,0,st.link+.83);
    let previous=y-1.72;
    for(let j=1;j<=80;j++){
     const r=mix(x,X,min(1,j/70)),q=mix(z,Z,min(1,j/70))+max(0,j-70)*.16;
     const f=footing(r,q,previous+1.72);
     expect(f!==null&&abs(f-previous)<.29&&!inTraffic(r,f+1.72,q),'Hongdou transfer');
     previous=f
    }
    expect(inStation(X,Z+1.6)?.st===st,'Hongdou concourse')
   }
   // A waiting passenger on the verge must not prevent departure.
   c.hold=.01;
   for(let k=0;k<60;k++)driveStep(c,dt);
   placeMotorcar(c);
   if(c.id)expect(c.sliding.position.z===0,'passenger door during trip');
   expect(laneDelta(L,c.d,s.d)>4,s.name+' pull away '+c.reason);
   boards++
  }
  // Walking players have priority even on curved sections.
  const start=L.halts[0].d+9;
  park(c,start,1,0,5);
  const foot=drivePose(L,start+16);
  cam.position.set(foot.x,foot.y+1.72,foot.z);
  for(let k=0;k<90;k++)driveStep(c,dt);
  const [side,front]=carLocal(c,foot.x,foot.z);
  expect(c.speed===0 && c.reason==='礼让行人' && front>L.length*.5+.4 &&
         !inTraffic(...cam.position.toArray()),'failed to yield to player '+[side,front,c.reason]);
  cam.position.z+=30;
  for(let k=0;k<50;k++)driveStep(c,dt);
  expect(c.speed>1,'restart');
  takeCar(c.id);
  board();expect(dropOff,'request');board();expect(!dropOff,'cancel');board();
  for(let i=0;i<800 && mode==='car';i++){
   driveStep(c,dt);placeMotorcar(c);updateMotion(dt)
  }
  expect(mode==='walk' && atCurb()===c && c.idx===1,'request stop');
  park(c,L.halts[0].d,0,6.4)
 }
 switchMode('fly',true);
 const trainAt=(t,d)=>{
  const i=stops.findIndex(st=>st.d>d);
  Object.assign(t,{distance:d,hold:0,speed:11,idx:i<0?0:i})
 };
 const safe=()=>{
  for(const g of gates)if(abs(laneDelta(bus.line,g.d,bus.d))<8){
   for(const t of fleet){
    const r=turnDistance(g.rail,t.distance);
    expect(r < -22 || r>9,'train overlap '+[g.d,bus.d,r])
   }
  }
 };
 const run=(n,fn=()=>{})=>{
  for(let j=0;j<n;j++){
   moveTrain(dt);moveWalkers(dt);
   for(const w of walkers){
    expect(paved(w.x,w.z)&&footing(w.x,w.z,w.y+1.72)!==null,'pedestrian walkway '+[w.i,w.x,w.z]);
   }
   for(const c of traffic)driveStep(c,dt);
   safe();
   for(const w of walkers)expect(!inTraffic(w.x,w.y+1.72,w.z),'pedestrian overlap '+[w.i,w.x,w.z]);
   fn()
  }
 };
 expect(gates.length===2,'gates');
 for(const g of gates){
  const next=bus.line.halts.findIndex(s=>s.d>g.d);
  park(bus,g.d-27,next<0?0:next,0,6);
  trainAt(fleet[0],g.rail-63);
  trainAt(fleet[1],wrapRail(g.rail+lengthRail*.5));
  let waited=false;
  run(360,()=>{if(bus.reason==='礼让列车' && bus.speed===0)waited=true});
  expect(waited && laneDelta(bus.line,bus.d,g.d)>12,'priority '+g.d);
  // A passenger steps out on the far side while the bus is already on the tracks.
  park(bus,g.d,next<0?0:next);
  trainAt(fleet[0],g.rail-43);
  switchMode('walk',true);
  const q=drivePose(bus.line,g.d+4.2);
  cam.position.set(q.x,q.y+1.72,q.z);
  run(145);
  const gap=turnDistance(g.rail,fleet[0].distance);
  expect(bus.speed===0 && gap>11 && gap<16,'blocked crossing '+gap);
  switchMode('fly',true);run(180);
  expect(turnDistance(g.rail,fleet[0].distance)<-22,'restart train')
 }
 let yielding=0;
 const stopsSeen=traffic.map(c=>c.line.halts.map(()=>0)),prev=traffic.map(c=>c.hold);
 run(8600,()=>{
  for(const c of traffic){
   if(c.reason==='礼让行人' && !c.speed)yielding++;
   if(!prev[c.id]&&c.hold)stopsSeen[c.id][c.idx]++;
   prev[c.id]=c.hold;
   expect(Number.isFinite(c.pose.y) && c.speed>=0 && c.speed<=7.71,'speed or position')
  }
 });
 expect(stopsSeen.flat().every(n=>n>=2),'incomplete loops '+JSON.stringify(stopsSeen));
 expect(yielding>0,'no yielding events');
 return {envelopePoints:count,boards,stopsSeen,gates:gates.length,yielding}
}"""

def check(url):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page(offline=url.startswith("file:"), viewport={"width": 1280, "height": 720})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.goto(url + "#maybach")
        page.wait_for_function("document.getElementById('loading').hidden", timeout=60000)
        ev = page.evaluate
        assert ev("mode==='car' && guestId===0 && !seatView")
        for key, state in [("c", [0, 1]), ("x", [1, 1]), ("4", [0, 0]), ("5", [1, 0])]:
            page.keyboard.press(key)
            assert ev("[guestId,seatView]") == state, key
        page.keyboard.press("v")
        page.keyboard.press("v")
        assert ev("mode==='car' && guestId===1")
        page.locator("#mapButton").click()
        page.locator("#motorMark0").click()
        assert ev("mode==='car' && guestId===0 && !$('guide').open")
        page.set_viewport_size({"width": 375, "height": 720})
        page.locator("#car").click()
        assert ev("document.querySelectorAll('#guestMenu img').length===2 && "
                  "[...document.querySelectorAll('#guestMenu img')].every(img=>img.naturalWidth>0)")
        assert ev("$('guestMenu').scrollWidth===$('guestMenu').clientWidth")
        page.locator(".guestRide").first.click()
        page.locator("#otherTrain").click()
        page.locator("#rideCam").click()
        assert ev("mode==='car' && guestId===1 && seatView===1 && "
                  "document.querySelector('nav').getBoundingClientRect().left>=0")
        page.locator("#car").click()
        page.locator(".guestWait").first.click()
        assert ev("mode==='walk'")
        page.set_viewport_size({"width": 1280, "height": 720})
        page.goto(url + "#coaster-follow")
        page.wait_for_function("mode==='car' && guestId===1 && seatView===3")
        print(ev(CHECK))
        assert not errors, errors[:2]
        browser.close()


if __name__ == "__main__":
    check(sys.argv[1] if len(sys.argv)>1 else (Path(__file__).resolve().parents[1]/"index.html").as_uri())
