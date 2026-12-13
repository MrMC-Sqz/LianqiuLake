'use strict';
// Local walkers use the painted crossings. A person approaching from either
// verge waits for a vehicle that is already too close to stop comfortably.
const walkers=[[0,1,2,1.32],[0,2,8.2,1.19],[1,0,1.55,1.27],[1,1,4.2,1.38],[1,3,7.6,1.23]].map(([id,idx,wait,pace],i)=>{
 const car=traffic[id],s=car.line.halts[idx];
 const path=[[-.9,-.82],[-.9,-6.21],[5.12,-6.21],[5.12,-5.13]].map(([r,q])=>{
  const x=s.x+r*cos(s.angle)+q*sin(s.angle),z=s.z-r*sin(s.angle)+q*cos(s.angle);
  return {x,z}
 });
 const pos=i%2?3:0;
 const {x,z}=path[pos];
 return {i,car,path,x,z,y:surfaceY(x,z)+.095,angle:s.angle+(pos?0:PI),pos,sign:pos?-1:1,
         wait,pace,stride:0,motion:0,crossing:laneNearest(car.line,path[1].x,path[1].z)}
});
function moveWalkers(dt){
 for(const w of walkers){
  const {path,car,pos,sign}=w,dest=pos+sign,b=path[dest];
  const dx=b.x-w.x,dz=b.z-w.z,r=hypot(dx,dz),v=w.pace*dt;
  const target=Math.atan2(dx,dz);
  w.angle+=clamp(Math.atan2(sin(target-w.angle),cos(target-w.angle)),-dt*5,dt*5);
  w.wait=max(0,w.wait-dt);
  const gap=laneDelta(car.line,w.crossing,car.d);
  const onVerge=(pos===1&&sign===1)||(pos===2&&sign===-1);
  const entering=onVerge&&hypot(w.x-path[pos].x,w.z-path[pos].z)<.1;
  const tooClose=gap> -car.line.length*.5-1.25&&gap<max(car.line.length*.5+1.5,car.speed*car.speed/4.3+car.line.length*.5+2);
  const player=cam.position;
  const blocked=mode==='walk'&&hypot(player.x-w.x,player.z-w.z)<.87&&
    (player.x-w.x)*dx+(player.z-w.z)*dz>0&&abs(player.y-w.y-1.7)<1;
  const step=w.wait||entering&&tooClose||blocked?0:min(v,r);
  w.motion=mix(w.motion,step?1:0,min(1,dt*7));
  if(!step)continue;
  w.x+=dx*step/r;w.z+=dz*step/r;w.y=surfaceY(w.x,w.z)+.095;
  w.stride+=step*TAU/1.38;
  if(step>=r){
   w.pos=dest;
   if(!dest||dest===3){w.sign*=-1;w.wait=3.34+1.23*w.i}
   else if((dest===1&&sign===1)||(dest===2&&sign===-1))w.wait=.52
  }
 }
}
// Articulated limbs are instanced together, including all five silhouettes.
// Their progress depends on simulation time, independent of visibility.
const drawWalkers=(()=>{
 const crowd=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshLambertMaterial(),walkers.length*52);
 crowd.frustumCulled=false;crowd.receiveShadow=true;crowd.count=0;
 crowd.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(crowd);
 const person=new T.Object3D(),part=new T.Object3D(),pose=new T.Matrix4(),color=new T.Color();
 const coats=[0x354965,0xc3a282,0x3d5865,0xd1c5a8,0x455267];
 const skin=0xd5a078,hair=0x211c1d,jeans=0x222933,sole=0x241f1d;
 let n;
 function oval(x,y,z,rx,ry,rz,tone,tilt=0){
  part.position.set(x,y,z);part.scale.set(rx,ry,rz);part.rotation.set(tilt,0,0);part.updateMatrix();
  crowd.setMatrixAt(n,pose.multiplyMatrices(person.matrix,part.matrix));
  crowd.setColorAt(n++,color.set(tone))
 }
 function limb(x,y,z,Y,Z,r,c){
  oval(x,(y+Y)/2,(z+Z)/2,r,hypot(y-Y,z-Z)*.58,r,c,Math.atan2(Z-z,Y-y))
 }
 return ()=>{
  n=0;
  for(const w of walkers){
   const range=hypot(w.x-cam.position.x,w.z-cam.position.z,w.y-cam.position.y);
   if(range>94)continue;
   const t=w.stride,m=w.motion,bob=.027*m*cos(t*2),i=w.i,coat=coats[i],height=[1,.95,1.018,.979,1.04][i];
   person.position.set(w.x,w.y,w.z);person.rotation.y=w.angle;
   person.scale.setScalar(height);person.updateMatrix();
   oval(0,.894+bob,0,.174,.15,.125,jeans);
   oval(0,1.158+bob,0,.183,.35,.126,coat,.07);
   oval(0,1.364+bob,.016,.224,.124,.118,coat);
   oval(0,1.471+bob,.012,.062,.104,.065,skin);
   oval(0,1.611+bob,.026,.091,.129,.104,skin,.1);
   oval(0,1.682+bob,.007,.104,.083,.119,hair);
   oval(0,1.612+bob,-.033,.1,.11,.072,hair);
   if(i===1||i===3)oval(.007,1.53+bob,-.095,.071,.144,.058,hair,-.23);
   if(range<28){
    oval(0,1.601+bob,.122,.019,.025,.018,skin);
    oval(0,1.234+bob,.13,.046,.072,.01,0xe1ecf3);
    oval(0,1.272+bob,.141,.045,.019,.007,0x416383);
    for(const s of [-1,1]){
     oval(.04*s,1.636+bob,.119,.012,.006,.008,hair);
     oval(.092*s,1.61+bob,.004,.015,.029,.023,skin);
     oval(.044*s,1.377+bob,.123,.009,.116,.006,0x283349)
    }
   }
   for(const s of [-1,1]){
    const phase=t+(s>0?0:PI),swing=sin(phase)*m,lift=max(0,cos(phase))*m;
    const toe=.309*swing,ankle=.108+lift*.121,knee=.169*swing+.14*lift+.019;
    const h=.504+lift*.055+bob*.5;
    limb(s*.094,.904+bob,0,h,knee,.087,jeans);
    limb(s*.094,h,knee,ankle,toe,.064,jeans);
    oval(s*.094,h,knee,.072,.081,.07,jeans);
    oval(s*.094,ankle-.049,toe+.052,.068,.056,.133,sole,lift*.32);
    const elbow=-.117*swing-.049,hand=-.218*swing+.04;
    limb(s*.2,1.382+bob,0,1.107+bob,elbow,.062,coat);
    limb(s*.21,1.125+bob,elbow,.886+bob,hand,.051,coat);
    oval(.211*s,.846+bob,hand,.04,.071,.045,skin)
   }
  }
  crowd.visible=!!n;crowd.count=n;
  if(n){crowd.instanceMatrix.needsUpdate=true;crowd.instanceColor.needsUpdate=true}
 }
})();
