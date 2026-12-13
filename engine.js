'use strict';
// Coordinates are metres, +X east, -Z north. Every mesh is generated locally.
const T=THREE, $=id=>document.getElementById(id), V=(...args)=>new T.Vector3(...args), C=c=>new T.Color(c);
const {sin,cos,PI,sqrt,abs,min,max,floor,hypot}=Math, TAU=2*PI;
const clamp=(n,a,b)=>max(a,min(b,n)), mix=(a,b,t)=>a+(b-a)*t;
let seed=98327;
function rnd(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return mix(a,b,seed/4294967296)}
const pick=a=>a[floor(rnd(0,a.length))], tint=(color,n)=>C(color).multiplyScalar(n);
const canvas=$("scene"), scene=new T.Scene(), cam=new T.PerspectiveCamera(63,1,.15,3400);
const mobile=matchMedia('(pointer:coarse)').matches;
let renderer;
try { renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false}) }
catch(error){$('loading').textContent='无法启动 3D 渲染，请用开启硬件加速的 Chrome 或 Edge 打开。';throw error}
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.setClearColor(0xbfd2da);
scene.fog=new T.FogExp2(0xdee6e6,.0025);
const sun=new T.DirectionalLight(0xffe6bb,2.6), ambient=new T.HemisphereLight(0xe5f2ff,0xd1bbaa,2.1);
scene.add(sun,ambient,sun.target);
sun.castShadow=true;
sun.shadow.mapSize.setScalar(min(mobile?2048:4096,renderer.capabilities.maxTextureSize));
Object.assign(sun.shadow.camera,{left:-760,right:760,top:745,bottom:-745,near:5,far:2390});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias=.14;sun.shadow.bias=-.00008;
const clockU={value:0},night={value:0},sunDir={value:V()},skyTint={value:C(0x99c4d5)},glint={value:C(0xffdd9c)};
// Seeded seamless value noise in three bands for stone, lawn and sky.
function field(){
 const n=256,data=new Uint8Array(n*n*4);
 for(let ch=0;ch<4;ch++){
  const size=[8,32,100,256][ch], grid=Float32Array.from({length:size*size},()=>rnd());
  const get=(x,y)=>grid[(x%size)+(y%size)*size],smooth=t=>t*t*(3-2*t);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i/n*size,y=j/n*size,u=floor(x),v=floor(y),a=smooth(x-u);
   data[4*(j*n+i)+ch]=255*mix(mix(get(u,v),get(u+1,v),a),mix(get(u,v+1),get(u+1,v+1),a),smooth(y-v))
  }
 }
 const tex=new T.DataTexture(data,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;return tex
}
const noise={value:field()};
const common={uTime:clockU,uNight:night,uSun:sunDir,uSky:skyTint,uGold:glint,uNoise:noise};
const head=`
 uniform sampler2D uNoise,uTurf;
 uniform float uTime,uNight;
 uniform vec3 uSun,uSky,uGold;
`;
function custom(type,detail='',finish='',settings={}){
 const m=new T.MeshLambertMaterial(settings);
 m.customProgramCacheKey=()=>type;
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,common);
  s.vertexShader='varying vec3 posW;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 place=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     place=instanceMatrix*place;
    #endif
    posW=(modelMatrix*place).xyz;
    #include <project_vertex>`);
  s.fragmentShader=head+'varying vec3 posW;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 N=normalize(cross(dFdx(posW),dFdy(posW)));
    vec2 plane=abs(N.y)>.6?posW.xz:vec2(abs(N.z)>.65?posW.x:posW.z,posW.y);
    float distanceW=length(cameraPosition-posW);
    `+detail).replace('#include <opaque_fragment>',finish+'\n#include <opaque_fragment>')
 };
 return m
}
const solid=custom('mineral',`
 vec4 ns=texture2D(uNoise,plane*.066);
 diffuseColor.rgb*=.935+.08*ns.g+.105*ns.a;
 diffuseColor.rgb*=.76+.24*smoothstep(2.35,4.5,posW.y);
`);
function tiled(id,size,shift=0){
 return custom(id,`
  vec2 p=plane*vec2(${size});
  p.x+=mod(floor(p.y),2.)*${shift.toFixed(2)};
  vec2 edge=abs(fract(p)-.5);
  vec2 grout=smoothstep(vec2(.488)-fwidth(p)*.6,vec2(.501),edge);
  vec4 streak=texture2D(uNoise,plane*.072);
  float tileRandom=texture2D(uNoise,(floor(p)+.5)/256.).a;
  diffuseColor.rgb*=(.74+.16*tileRandom+.1*streak.a+.12*streak.g+.05*streak.r)*(1.-.34*max(grout.x,grout.y)*clamp(1.-distanceW/80.,0.,1.));
 `)
}
const paving=tiled('paving','0.95,1.9',.5),masonry=tiled('wall','2.7,7.1',.5), planks=tiled('timber','0.36,6.',.5);
const grass=custom('lawn',`
 vec2 p=posW.xz;
 vec4 patches=texture2D(uNoise,p*.0138);
 vec4 turf=texture2D(uNoise,p*.129);
 float grain=texture2D(uTurf,p*.285).r;
 float shoots=grain-.5;
 float yellow=patches.r*.39+patches.g*.38+turf.r*.23;
 float stripes=cos(dot(p,vec2(.69,1.27))+.45*patches.r);
 vec3 mixColor=mix(vec3(.67,.81,.92),vec3(1.38,1.15,.94),yellow);
 float light=.964+.025*stripes+.175*(patches.b-.5)+.24*(turf.g-.5)+.244*(turf.b-.5);
 diffuseColor.rgb*=mixColor*(light+.977*shoots);
`);
const glass=custom('curtain', '',`
 vec3 ray=normalize(posW-cameraPosition), R=reflect(ray,N);
 float horizon=smoothstep(-.31,.45,R.y);
 float floorId=floor((posW.y-2.4)/3.95);
 vec2 bay=vec2(floor(plane.x/1.8),floorId);
 vec4 room=texture2D(uNoise,(bay+vec2(127.5,24.5))/256.);
 vec3 env=mix(vec3(.04,.065,.079)*(1.-uNight*.9),uSky,horizon)*(.65+.2*texture2D(uNoise,R.xy*1.2).g);
 vec3 interior=mix(vec3(.019,.035,.041),diffuseColor.rgb,room.a*.55)*(1.-uNight*.84);
 float blind=1.-smoothstep(.45,.47,abs(fract(plane.x*.77)-.5))*.42;
 float lit=smoothstep(.37,.46,room.a)*pow(uNight,1.45);
 float vent=fract((posW.y-2.4)/3.95);
 float slats=smoothstep(.32,.49,abs(fract(posW.y*9.)-.5))*.4;
 float tintWindow=1.-.36*step(.25,room.g)*step(.64+.22*room.a,vent)*(.6+slats);
 float trees=texture2D(uNoise,vec2(R.x+R.z*1.41,R.y)*.47).b;
 env*=.39+.61*smoothstep(-.16,.13,R.y-.08*trees);
 interior*=.58;
 float band=smoothstep(.78,.83,fract((posW.y-2.4)/3.95));
 interior+=lit*vec3(1.,.55+.22*room.g,.23+.28*room.g)*(.34+.37*room.b+band*.4)*blind;
 outgoingLight=interior+env*(.35+.58*pow(1.-abs(dot(N,ray)),2.))+.1*outgoingLight+uGold*pow(max(dot(R,uSun),.0),180.)*.95;
 float seam=smoothstep(.463,.49,abs(fract(plane.x/1.8)-.5));
 outgoingLight*=tintWindow*(1.-.56*seam*clamp(1.2-distanceW/153.,0.,1.))*(.62+.38*smoothstep(.0,.59,1.-vent));
`);
const lightMat=custom('illuminated','',`outgoingLight=diffuseColor.rgb*(.62+uNight*1.4);`);
const trimLight=custom('outline','',`outgoingLight+=diffuseColor.rgb*uNight*1.3;`);
const metal=custom('metal','',`
 vec3 r=reflect(normalize(posW-cameraPosition),N);
 outgoingLight+=.23*uSky*smoothstep(-.35,.6,r.y)+uGold*pow(max(0.,dot(r,uSun)),64.)*.8;
`);
const soft=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`
 varying vec2 coords;
 void main(){coords=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 coords;
 void main(){vec2 e=abs(2.*coords-1.);float a=max(0.,1.-dot(e,e));gl_FragColor=vec4(.02,.025,.04,.39*a*a);}`});
const unit=new T.BoxGeometry(),round=new T.SphereGeometry(1,16,10),dome=new T.SphereGeometry(1,48,24),cylinder=new T.CylinderGeometry(1,1,1,12),quad=new T.PlaneGeometry(),low=new T.IcosahedronGeometry(1,0);
// Keep remote fields and villages in larger cells than walkable streets.
let backdrop=false;
const up=V(0,1,0), tmp=new T.Object3D(), batch=new Map();
// Keep construction buffers contiguous. Avoid retaining a Matrix4, its
// elements array and a Color object per railing, branch and window bar.
const stampColor=new T.Color();
function reserve(buffer){
 const next=new Float32Array(buffer.length*2);
 next.set(buffer);return next
}
let parent=scene,localFrame=null;
function stamp(g,m,color,x,y,z,w,h,d,rot=0,cast=true){
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
 if(typeof rot==='number')tmp.rotation.set(0,rot,0);else tmp.quaternion.copy(rot);
 tmp.updateMatrix();
 if(localFrame)tmp.matrix.premultiply(localFrame);
 const isFixed=parent===scene,e=tmp.matrix.elements;
 const radius=g===round?max(w,h,d):max(w,d);
 const large=g===cylinder&&radius>.39;
 const cell=backdrop?812:g===unit||g===cylinder&&!large?180:238;
 const key=[parent.id,g.id,m.id,cast,large,cell,isFixed?floor(e[12]/cell):0,isFixed?floor(e[14]/cell):0].join(':');
 let list=batch.get(key);
 if(!list){
  list={g,m,parent,cast,radius,count:0,transforms:new Float32Array(16*16),colors:new Float32Array(3*16)};
  batch.set(key,list)
 }
 const i=list.count++;
 if(i*16===list.transforms.length){
  list.transforms=reserve(list.transforms);list.colors=reserve(list.colors)
 }
 list.radius=max(list.radius,radius);
 list.transforms.set(e,i*16);stampColor.set(color??0xffffff).toArray(list.colors,i*3)
}
// Keep independent vertex normals at folds and join only small, opaque,
// static surfaces in the same sector. Transparent panes need depth sorting.
const surfaceBatches=new Map();
// Keep the large pieces at the beginning of a static instance buffer.
// A distant group can then stop before sub-pixel trim, without rebuilding
// buffers or changing the silhouette of broad but very thin wall panels.
function orderDetails(g,matrices,colors,n){
 const sizes=new Float32Array(n),order=new Uint32Array(n);
 for(let i=0;i<n;i++){
  const k=i*16;
  const size=j=>sqrt(matrices[k+j]**2+matrices[k+j+1]**2+matrices[k+j+2]**2);
  const x=size(0)*(g===unit?1:2),z=size(8)*(g===unit?1:2);
  const y=size(4)*(g===round||g===low?2:1);
  sizes[i]=x+y+z-min(x,y,z)-max(x,y,z);
  order[i]=i
 }
 order.sort((a,b)=>sizes[b]-sizes[a]);
 const M=matrices.slice(0,n*16),C=colors.slice(0,n*3),widths=new Float32Array(n);
 for(let i=0;i<n;i++){
  const j=order[i];
  for(let t=0;t<16;t++)matrices[i*16+t]=M[j*16+t];
  for(let t=0;t<3;t++)colors[i*3+t]=C[j*3+t];
  widths[i]=sizes[j]
 }
 return widths
}
function bake(){
 for(const {xyz,indices,colors,mat,cast} of surfaceBatches.values()){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  mesh(g,0xffffff,mat,cast).material.vertexColors=true
 }
 surfaceBatches.clear();
 for(const {g,m,parent,transforms,colors,cast,radius,count} of batch.values()){
  const mesh=new T.InstancedMesh(g,m,count);
  if(parent===scene&&!m.transparent&&count>=40&&[unit,round,low,cylinder,trunk].includes(g)){
   mesh.userData.widths=orderDetails(g,transforms,colors,count)
  }
  mesh.instanceMatrix.array.set(transforms.subarray(0,count*16));
  mesh.instanceColor=new T.InstancedBufferAttribute(colors.slice(0,count*3),3);
  mesh.userData.fixed=parent===scene;mesh.userData.radius=radius;
  mesh.castShadow=cast&&parent===scene;mesh.receiveShadow=m!==soft;parent.add(mesh)
 }
 batch.clear()
}
function box(x,y,z,w,h,d,col,mat=solid,rot=0,cast=true){stamp(unit,mat,col,x,y,z,w,h,d,rot,cast)}
function ball(x,y,z,w,h,d,col,mat=solid,rot=0){stamp(round,mat,col,x,y,z,w,h,d,rot)}
function cyl(x,y,z,r,h,c,m=solid){stamp(cylinder,m,c,x,y,z,r,h,r)}
function rod(a,b,w,d,color,mat=solid,geo=unit,cast=true){
 const delta=V(...b).sub(V(...a)),len=delta.length();
 if(len<.0001)return;
 const rot=new T.Quaternion().setFromUnitVectors(up,delta.normalize());
 stamp(geo,mat,color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,len,d,rot,cast)
}
function bar(a,b,width,h,col,m=solid,cast=true){
 const dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1],len=hypot(dx,dz);
 const rot=new T.Quaternion().setFromEuler(new T.Euler(-Math.atan2(dy,len),Math.atan2(dx,dz),0,'YXZ'));
 stamp(unit,m,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,h,hypot(len,dy)+.01,rot,cast)
}
const flatQ=new T.Quaternion().setFromAxisAngle(V(1,0,0),-PI/2);
function shade(x,y,z,w,d=w){if(parent===scene&&y>2.36&&!flatLand(x,z,min(w,d)*.3))return;stamp(quad,soft,0xffffff,x,y+.017,z,w,1*d,1,flatQ,false)}
function mesh(geo,c,mat=solid,cast=true){
 const m=mat.clone();
 m.onBeforeCompile=mat.onBeforeCompile;m.customProgramCacheKey=mat.customProgramCacheKey;
 m.color.set(c);m.side=T.DoubleSide;
 // These transparent strips have a single surface and no back volume.
 if(m.transparent&&m.isMeshPhongMaterial)m.forceSinglePass=true;
 const obj=new T.Mesh(geo,m);obj.userData.fixed=parent===scene;obj.castShadow=cast;obj.receiveShadow=true;parent.add(obj);return obj
}
function surface(vertices,indices,c,mat=solid,cast=true){
 if(localFrame){
  const p=V();
  for(let i=0;i<vertices.length;i+=3)p.fromArray(vertices,i).applyMatrix4(localFrame).toArray(vertices,i)
 }
 if(parent===scene&&!mat.transparent&&vertices.length>0&&vertices.length<=1800){
  const cell=backdrop?812:232;
  const key=[mat.id,cast,cell,floor(vertices[0]/cell),floor(vertices[2]/cell)].join(':');
  let batch=surfaceBatches.get(key);
  if(!batch){
   batch={xyz:[],indices:[],colors:[],mat,cast};
   surfaceBatches.set(key,batch)
  }
  const offset=batch.xyz.length/3,color=C(c);
  for(const i of indices)batch.indices.push(i+offset);
  batch.xyz.push(...vertices);
  for(let i=0;i<vertices.length;i+=3)batch.colors.push(color.r,color.g,color.b);
  return
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
 return mesh(g,c,mat,cast)
}
function ribbon(lines,col,mat,cast=true){
 const vertices=[],inds=[];
 for(const [left,right] of lines){
  const i=vertices.length/3;
  if(i)inds.push(i-2,i-1,i,i,i-1,i+1);
  vertices.push(...left,...right)
 }
 return surface(vertices,inds,col,mat,cast)
}
function textPanel(label,x,y,z,w,h,rot,bg='#193235',color='#fff2cd',font='sans-serif'){
 const cn=document.createElement('canvas');cn.width=1024;cn.height=256;
 const ctx=cn.getContext('2d');
 if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,1024,256)}
 ctx.fillStyle=color;ctx.font='bold 144px '+font;ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(label,512,138,973);
 const map=new T.CanvasTexture(cn);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const p=new T.Mesh(quad,new T.MeshBasicMaterial({map,transparent:true}));
 p.position.set(x,y,z);p.rotation.y=rot;p.scale.set(w,h,1);p.userData.label=parent===scene;parent.add(p);return p
}
// Static objects only. Use a tight box for frustum rejection before Three's
// sphere test. Shade maps are refreshed from the full, original geometry.
const staticCells=[],simpleShapes=new Map(),clipMatrix=new T.Matrix4(),viewCone=new T.Frustum();
function cacheScenery(){
 // The maximum projected change in the silhouette is bounded by radius *
 // (1-cos(pi/n)), with a margin for the perspective towards the view edges.
 simpleShapes.set(cylinder,[new T.CylinderGeometry(1,1,1,6),.14]);
 simpleShapes.set(trunk,[new T.CylinderGeometry(.49,1,1,5),.20]);
 simpleShapes.set(round,[new T.SphereGeometry(1,8,6),.12]);
 for(const obj of scene.children){
  if(!obj.isMesh||obj===sky||obj===water||!obj.visible)continue;
  // Only the immutable meshes tagged during construction participate.
  if(!obj.userData.fixed&&!obj.userData.label)continue;
  obj.updateMatrix();obj.matrixAutoUpdate=false;
  const geometry=obj.geometry;
  const bounds=obj.isInstancedMesh?obj:geometry;
  bounds.computeBoundingBox();bounds.boundingSphere=bounds.boundingBox.getBoundingSphere(new T.Sphere());
  const box=bounds.boundingBox.clone().applyMatrix4(obj.matrix);
  const entry={obj,box,geometry,widths:obj.userData.widths,label:obj.userData.label};
  if(simpleShapes.has(geometry)){
   const [lite,error]=simpleShapes.get(geometry);
   entry.lite=lite;entry.delta=error*obj.userData.radius
  }
  staticCells.push(entry)
 }
}
function cullScenery(camera,pixels){
 const full=renderer.shadowMap.needsUpdate;
 const p=camera.projectionMatrix;
 const scale=pixels*.5*p.elements[5];
 viewCone.setFromProjectionMatrix(clipMatrix.multiplyMatrices(p,camera.matrixWorldInverse));
 drawForest(camera,scale,full);showBlades(camera);
 for(const cell of staticCells){
  const {obj,box,lite}=cell;
  obj.visible=full||viewCone.intersectsBox(box);
  if(!obj.visible)continue;
  if(cell.label&&obj.scale.y*scale<2.5*box.distanceToPoint(camera.position)){obj.visible=false;continue}
  const widths=cell.widths;
  if(widths){
   const limit=full?0:box.distanceToPoint(camera.position)*.285/scale;
   let a=0,b=widths.length;
   if(widths[b-1]>=limit)a=b;
   while(a<b){
    const mid=(a+b)>>>1;
    if(widths[mid]>=limit)a=mid+1;else b=mid
   }
   obj.count=a;
   if(!a){obj.visible=false;continue}
  }
  if(!lite)continue;
  // Angular error below a fraction of a device pixel. A nearby tree or
  // handrail anywhere in a group keeps that entire group at full detail.
  const distance=box.distanceToPoint(camera.position);
  obj.geometry=!full&&cell.delta*scale<.29*distance?lite:cell.geometry
 }
}
