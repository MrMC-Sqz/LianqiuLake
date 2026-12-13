'use strict';
const zenith={value:C(0x377dcb)},haze={value:C(0xffeee1)},cloud={value:C(0xffffff)};
const sky=new T.Mesh(new T.SphereGeometry(2760,40,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{...common,zenith,haze,cloud},
 vertexShader:`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:head+`
 varying vec3 ray;
 uniform vec3 zenith,haze,cloud;
 float fbm(vec2 p){
   vec4 a=texture2D(uNoise,p),b=texture2D(uNoise,p*2.07);
   return dot(a,vec4(.45,.19,.07,.02))+dot(b,vec4(.17,.07,.025,.005));
 }
 void main(){
   vec3 d=normalize(ray);
   float elevation=max(.0001,d.y);
   float s=max(0.,dot(d,uSun));
   vec3 base=mix(haze,zenith,smoothstep(.0,1.,pow(elevation,.53)*1.46));
   vec2 p=d.xz/(.07+elevation)*vec2(.075,.132)+vec2(uTime*.00054,-uTime*.00021);
   float fsum=fbm(p+fbm(p*.63)*.08);
   float mask=smoothstep(.495,.71,fsum)*smoothstep(.006,.2,elevation);
   base=mix(base,cloud*(.66+.34*fsum),mask*.88);
   base+=uGold*(.21*pow(s,5.)+.45*pow(s,45.)+.52*pow(s,360.)+1.6*pow(s,2400.));
   base+=uGold*3.*smoothstep(.99983,.99990,s);
   vec2 star=d.xz/(.55+d.y)*85.;
   base+=vec3(.6)*step(.98,texture2D(uNoise,(floor(star)+.5)/256.).a)*(1.-smoothstep(.0,.135,length(fract(star)-.5)))*smoothstep(.0,.6,elevation)*uNight*uNight;
   gl_FragColor=vec4(base,1.);
   #include <colorspace_fragment>
 }`
}));
// Draw the sky last among opaque objects so hidden clouds skip shading.
sky.frustumCulled=false;sky.renderOrder=40;scene.add(sky);
const mirror=new T.PerspectiveCamera(), reflected=new T.WebGLRenderTarget(2,2,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType});
const mirrorVP={value:new T.Matrix4()};
const water=new T.Mesh(new T.PlaneGeometry(1590,510),new T.ShaderMaterial({
 uniforms:{...common,mirrorVP,lake:{value:reflected.texture},haze},
 vertexShader:`
 uniform mat4 mirrorVP;
 varying vec4 projected;
 varying vec3 wPos;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  wPos=p.xyz;projected=mirrorVP*p;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`,
 fragmentShader:head+`
 uniform vec3 haze;
 uniform sampler2D lake;
 varying vec4 projected;
 varying vec3 wPos;
 float ripple(vec2 uv){
  vec2 a=vec2(uv.x*.093+uv.y*.043,uv.y*.38);
  vec4 f=texture2D(uNoise,a*.14+vec2(uTime*.012,uTime*.026));
  vec4 g=texture2D(uNoise,uv*vec2(.013,.038)+vec2(.015,-.021)*uTime);
  return dot(f.rg,vec2(.49,.105))+dot(g.rg,vec2(.32,.085));
 }
 void main(){
  vec3 v=cameraPosition-wPos;
  float dist=length(v);v=normalize(v);
  vec2 p=wPos.xz;
  float a=ripple(p);
  vec2 slope=vec2(a-ripple(p+vec2(.09,0.)),a-ripple(p+vec2(0.,.08)));
  vec3 normal=normalize(vec3(slope.x*.64,1.,slope.y*.48));
  float fresnel=pow(1.-max(0.,dot(normal,v)),3.);
  vec2 uv=.5+.5*projected.xy/projected.w;
  uv+=vec2(slope.x*.15,slope.y*.115)*(1.4-.8*smoothstep(25.,220.,dist));
  vec3 reflected=texture2D(lake,clamp(uv,.001,.999)).rgb;
  float gleam=pow(max(.0,dot(reflect(-v,normal),uSun)),520.);
  float west=abs(p.x-629.4+.354*(p.y-453.))*.943;
  float contact=smoothstep(0.,7.,min(abs(p.x-969.),max(west,abs(p.y-506.)-26.)));
  vec3 deep=vec3(.015,.142,.163)*(.57+.53*a)*(.48+.52*contact)*(1.-.96*uNight);
  vec3 color=mix(deep,reflected*vec3(.81,.9,.98),.38+.54*fresnel)+uGold*gleam*1.75;
  color=mix(color,haze,smoothstep(200.,990.,dist)*.56*(1.-.94*smoothstep(150.,480.,cameraPosition.y)));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`
}));
water.rotation.x=-PI/2;water.position.set(790,0,506);scene.add(water);
// Depth-test the lake after opaque land and walls. A pending GPU result
// never blocks a frame. Only skip the reflection for the very same view,
// and refresh periodically in case a passing train uncovered the water.
water.renderOrder=30;
const lakeVisibility=(()=>{
 const gl=renderer.getContext();
 if(!renderer.capabilities.isWebGL2)return ()=>true;
 let pending=null,previous=null,recording=false;
 const world=new T.Matrix4(),projection=new T.Matrix4();
 const sameView=()=>world.equals(cam.matrixWorld)&&projection.equals(cam.projectionMatrix);
 const target=gl.ANY_SAMPLES_PASSED_CONSERVATIVE;
 let refresh=0;
 water.onBeforeRender=(renderer,scene,camera)=>{
  if(camera!==cam||pending||clockU.value<refresh&&sameView())return;
  pending=gl.createQuery();
  if(!pending)return;
  world.copy(cam.matrixWorld);projection.copy(cam.projectionMatrix);
  previous=null;recording=true;gl.beginQuery(target,pending)
 };
 water.onAfterRender=()=>{
  if(recording){gl.endQuery(target);recording=false}
 };
 canvas.addEventListener('webglcontextrestored',()=>{pending=previous=null;recording=false;refresh=0});
 return ()=>{
  if(pending&&gl.getQueryParameter(pending,gl.QUERY_RESULT_AVAILABLE)){
   previous=!!gl.getQueryParameter(pending,gl.QUERY_RESULT);
   gl.deleteQuery(pending);pending=null;refresh=clockU.value+.2
  }
  return previous!==false||!sameView()||clockU.value>=refresh||renderer.shadowMap.needsUpdate
 }
})();
function reflectLake(){
 cam.updateMatrixWorld();
 if(!lakeVisibility())return;
 // Reflect the eye and crop all geometry below the water with an oblique near plane.
 const dir=cam.getWorldDirection(V());dir.y*=-1;
 mirror.position.copy(cam.position);mirror.position.y*=-1;mirror.up.set(0,-1,0);
 mirror.lookAt(dir.add(mirror.position));mirror.updateMatrixWorld();
 const p=mirror.projectionMatrix.copy(cam.projectionMatrix),e=p.elements;
 const cut=new T.Plane(up.clone(),0).applyMatrix4(mirror.matrixWorldInverse);
 const clip=new T.Vector4(...cut.normal.toArray(),cut.constant);
 const q=new T.Vector4((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
 clip.multiplyScalar(2/clip.dot(q));e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w;
 mirrorVP.value.multiplyMatrices(p,mirror.matrixWorldInverse);
 water.visible=false;
 cullScenery(mirror,reflected.height);
 renderer.setRenderTarget(reflected);renderer.render(scene,mirror);
 renderer.setRenderTarget(null);water.visible=true
}
const times=[
 // sun direction, sky, mist, cloud, light, intensity, sky bounce, ground bounce, indirect, windows, sun glow
 [[-.68,.74,.49],0x2879ce,0xe0ecf3,0xfffdf6,0xffedcf,2.76,0xdcecff,0xd6c2b9,2.04,.045,0xffead0],
 [[-.96,.119,.038],0x305f9e,0xffc998,0xffdfca,0xffbc79,3.22,0xd6e0ff,0xebb099,1.31,.48,0xffa656],
 [[-.72,.38,.49],0x071535,0x566d99,0x334975,0x92b3fa,.59,0x99baff,0xb0a1ac,.92,1,0x435580]
];
let timeId=0;
function setTime(id){
 timeId=id;
 const [dir,z,h,c,s,p,skyLight,ground,bounce,lit,gold]=times[id];
 sunDir.value.set(...dir).normalize();sun.target.position.set(824,0,506);sun.position.copy(sunDir.value).multiplyScalar(1180).add(sun.target.position);
 ambient.color.set(skyLight);ambient.groundColor.set(ground);ambient.intensity=bounce;
 sun.color.set(s);sun.intensity=p;
 zenith.value.set(z);haze.value.set(h);cloud.value.set(c);
 scene.fog.color.set(h);scene.fog.density=[.00128,.00155,.00174][id];
 skyTint.value.set(z).lerp(haze.value,.41);glint.value.set(gold);
 night.value=lit;renderer.shadowMap.needsUpdate=true
}
setTime(0);
