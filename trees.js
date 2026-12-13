'use strict';
// Trees are built once from branching skeletons. All dimensions in a template
// are fractions of tree height. Separate seeds keep planting and geometry stable.
function plantRandom(n){
 let s=n>>>0;
 return (lo=0,hi=1)=>{
  s=(Math.imul(s,1664525)+1013904223)>>>0;
  return mix(lo,hi,s/4294967296)
 }
}

// Individual branchlets, hanging shoots and blossom sprays. The swatch in the
// last cell is opaque so the limbs and leaves can share a single instanced draw.
function twigAtlas(){
 const S=384,paper=document.createElement('canvas');
 paper.width=S*4;paper.height=S*2;
 const ctx=paper.getContext('2d'),rand=plantRandom(49783);
 for(let cell=0;cell<8;cell++){
  ctx.save();ctx.translate((cell%4)*S,floor(cell/4)*S);
  ctx.beginPath();ctx.rect(4,4,S-8,S-8);ctx.clip();
  if(cell===7){
   ctx.fillStyle='#fff';ctx.fillRect(0,0,S,S);ctx.restore();continue
  }
  const veil=cell===3,needle=cell===4,petal=cell===5,clump=cell===6;
  function shoot(x,y,theta,L,w){
   const endX=x+L*cos(theta),endY=y+L*sin(theta);
   ctx.lineCap='round';ctx.lineWidth=w;
   ctx.strokeStyle=needle?'#9e9c89':'#817363';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(endX,endY);ctx.stroke();
   return [endX,endY]
  }
  function leaf(x,y,t,r){
   const L=r*rand(.68,1.24),b=L*(veil||needle?.147:petal?.615:rand(.35,.52));
   const light=floor(rand(petal?162:104,253));
   ctx.fillStyle='rgb('+light+','+light+','+floor(light*rand(.88,1.07))+')';
   ctx.beginPath();ctx.ellipse(x+L*.44*cos(t),y+L*.44*sin(t),L,b,t,0,TAU);ctx.fill()
  }
  const branches=veil?6:needle?5:clump?10:cell===1?4:6;
  for(let j=0;j<branches;j++){
   let x=S*(.48+rand(-.055,.055)),y=S*.954;
   const heading=(j/(branches-1)-.5)*(needle?1.39:2.26);
   const L=(1-.43*abs(heading))*rand(273,339);
   let t=-PI*.5+heading;
   for(let k=0;k<7;k++){
    t+=rand(-.133,.133);
    if(veil&&k>1)t=mix(t,-PI*.5,.56);
    [x,y]=shoot(x,y,t,L/7,2.7-k*.33);
    if(k===0&&cell!==6)continue;
    for(const s of [-1,1]){
     let angle=t+s*rand(.47,1.1);
     const len=rand(32,69)*(1-.09*k);
     const [u,v]=shoot(x,y,angle,len,1.48);
     for(let i=0;i<(needle?14:clump?12:7);i++){
      const f=rand(.09,1.2),d=rand(-8,8);
      const theta=veil?-1.54+rand(-.4,.4):angle+rand(-1.21,1.21);
      leaf(mix(x,u,f)+d,mix(y,v,f)+rand(-7,7),theta,needle?12:veil?23:clump?13.4:cell===1?7.8:9.6)
     }
    }
   }
  }
  ctx.restore()
 }
 const tex=new T.CanvasTexture(paper);
 tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=2;
 return tex
}
// A seamless close-up swatch of short, tilted blades. Generate just once,
// with a separate seed so changing the detail never moves a tree.
function turfTexture(){
 const n=512,shade=new Uint8Array(n*n).fill(128),rand=plantRandom(71835);
 for(let i=0;i<52000;i++){
  const x=rand(0,n),z=rand(0,n),t=rand(-1.18,1.18)+.54*sin(x*.098)*cos(z*.074);
  const length=rand(3,9),dx=sin(t),dz=cos(t),c=rand(-88,75);
  for(let j=0;j<length;j++){
   const k=(floor(x+j*dx)&511)+n*(floor(z+j*dz)&511);
   shade[k]=min(255,max(0,shade[k]*.23+(128+c+48*(j/length-.5))*.77))
  }
 }
 const tex=new T.DataTexture(shade,n,n,renderer.capabilities.isWebGL2?T.RedFormat:T.LuminanceFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4;
 tex.needsUpdate=true;
 return tex
}
common.uTurf={value:turfTexture()};

const sprigs=twigAtlas();
const treeMaterial=custom('leafSprays','',`
 float lit=step(.001,vMapUv.y)* (1.0-step(.75,vMapUv.x)*step(vMapUv.y,.5));
 outgoingLight+=lit*diffuseColor.rgb*.199*(1.0-uNight*.78);
`,{map:sprigs,alphaTest:.345,side:T.DoubleSide,vertexColors:true});
const compileLeaves=treeMaterial.onBeforeCompile;
treeMaterial.onBeforeCompile=s=>{
 compileLeaves(s);
 s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   #ifdef USE_INSTANCING
   vec3 root=instanceMatrix[3].xyz;
   float phase=dot(root.xz,vec2(.225,.124))+uTime*1.27+position.z*5.;
   float tip=position.y*position.y;
   transformed.x+=tip*.006*(sin(phase)+.39*sin(phase*2.2+position.x*7.));
   transformed.z+=tip*.003*cos(phase+position.x*3.);
   #endif
 `)
};

const species={
 sapling: {fork:.315,width:.247,tint:0x8ba44b,shoot:1,count:10},
 avenue:  {fork:.39,width:.237,tint:0x91ae52,shoot:0,count:10},
 spreading:{fork:.298,width:.35,tint:0x779942,shoot:2,count:11},
 laurel:  {fork:.275,width:.332,tint:0x4c7937,shoot:6,count:12},
 blossom: {fork:.214,width:.417,tint:0xf6dfdd,shoot:5,count:11},
 willow:  {fork:.253,width:.399,tint:0x90a84c,shoot:3,count:11},
 conifer: {fork:.157,width:.17,tint:0x4d7446,shoot:4,count:17}
};
function treeTemplate(kind,lod){
 const def=species[kind],{fork,width,tint:green,count}=def;
 const young=kind==='sapling',pine=kind==='conifer',hanging=kind==='willow',flower=kind==='blossom';
 const rand=plantRandom(728+count*115+def.shoot);
 const p=[],n=[],uv=[],rgb=[],index=[];
 function vertex(pos,normal,color,u,v){
  p.push(pos.x,pos.y,pos.z);n.push(normal.x,normal.y,normal.z);
  rgb.push(color.r,color.g,color.b);uv.push(u,v)
 }
 function branch(a,b,r,R,sides){
  const y=b.clone().sub(a).normalize(),x=V(0,0,1).cross(y).normalize(),z=x.clone().cross(y);
  const k=p.length/3;
  const bark=C(kind==='avenue'?0x766855:0x685441);
  for(let i=0;i<sides;i++){
   const phi=i*TAU/sides,w=x.clone().multiplyScalar(cos(phi)).addScaledVector(z,sin(phi));
   const c=bark.clone().multiplyScalar(.76+.25*cos(i*3.7));
   vertex(a.clone().addScaledVector(w,r),w,c,.875,.25);
   vertex(b.clone().addScaledVector(w,R),w,c,.875,.25);
   const l=k+i*2,j=k+(i+1)%sides*2;
   index.push(l,j,l+1,l+1,j,j+1)
  }
 }
 function spray(a,b,w,ang,tone,cell,tilt){
  const k=p.length/3,across=V(cos(ang),tilt,sin(ang)).normalize().multiplyScalar(w*.5);
  const normal=V(b.x*.93,b.y*.67-.201,b.z*.93).normalize();
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   const col=tone.clone().multiplyScalar(v?1.17:.68);
   vertex((v?b:a).clone().addScaledVector(across,2*u-1),normal,col,((cell%4)+u)/4,(1-floor(cell/4)+v)/2)
  }
  index.push(k,k+1,k+2,k,k+2,k+3)
 }
 const foot=V(0,-.028,0),knee=V(.008,.16,-.006),neck=V(-.006,fork,.013);
 const top=pine?V(.003,.982,0):V(.022,.817,-.019);
 const r=young?.013:pine?.0123:flower?.013:.0153;
 if(lod===2)branch(foot,top,r,.002,3);
 else{
  branch(foot,knee,r*1.21,r*.87,lod?5:8);
  branch(knee,neck,r*.91,r*.74,lod?5:8);
  branch(neck,top,r*.78,.002,lod?4:6)
 }
 for(let j=0;j<count;j++){
  const f=j/(count-1),a=j*2.399+rand(-.336,.336);
  const drift=rand(-.38,.38);
  const spread=width*(pine?1-.94*f:sqrt(1-.9*f*f)) *rand(.75,1.05);
  const elevation=pine?mix(.287,.997,f):mix(fork+.254,.971,f)+rand(-.042,.041);
  const start=neck.clone().lerp(top,f*(pine?.921:.757));
  const joint=V(cos(a)*spread*.445,mix(start.y,elevation,rand(.35,.63)),sin(a)*spread*.445);
  const tip=V(cos(a+drift)*spread,elevation,sin(a+drift)*spread);
  if(lod===0){
   branch(start,joint,.0067-f*.003,.0038,5);
   branch(joint,tip,.0041,.00142,4)
  }else if(lod===1||j%2===0)branch(start,tip,.0051,.0009,3);
  const t=rand(.75,1.37);
  let tone=C(green).multiplyScalar(t*(.57+elevation*.519));
  if(t>1.12&&!flower)tone.r*=1.21;
  const tw=plantRandom(617+j*51+count);
  const fans=lod===2?1:lod===1?3:5;
  for(let q=0;q<fans;q++){
   const sign=q%2?-1:1,angle=a+drift+(q?sign*tw(.53,1.36):0);
   const reach=(lod===2?1.52:q>2?.87:1.04)*tw(.72,1.14);
   const d=(pine?.067:flower?.147:.123)*reach;
   const at=joint.clone().lerp(tip,q?tw(.05,.83):.68);
   const end=at.clone().add(V(d*cos(angle),d*tw(.19,1.25),d*sin(angle)));
   if(lod===0&&(young||q<3))branch(at,end,.00257,.00068,3);
   if(!lod&&!pine&&q<2){
    const mid=at.clone().lerp(end,.63);
    const fork=angle+sign*1.072;
    const high=mid.clone().add(V(.092*cos(fork),.095+.054*sin(a),.092*sin(fork)));
    branch(mid,high,.00163,.00043,3);
    spray(mid,high,.142,fork+1.11,tone,flower?5:1,.27)
   }
   const scale=(young?.187:pine?.14:flower?.253:.214)*reach;
   const col=tone.clone().multiplyScalar(tw(.77,1.29));
   if(flower&&tw()<.31)col.copy(C(0x739043));
   const cell=young?(lod===2?0:1):lod===2&&!hanging&&!pine?6:q>=3&&!hanging&&!pine?1:def.shoot;
   const first=lod===2?start:at;
   let apex=end.clone().lerp(tip,.2);
   if(lod===2)apex=tip.clone();
   apex.y+=pine?.059:lod===2?.142:.098;
   const turn=angle+1.44;
   spray(first,apex,scale,turn,col,cell,tw(-.41,.4));
   if(lod===2?j%2===0:q<(young?1:3)){
    const outer=apex.clone().addScaledVector(V(cos(a),-.43,sin(a)),scale*.316);
    spray(first,outer,scale*.9,turn+1.397,col,cell,tw(-.22,.52))
   }
   if(hanging){
    const down=apex.clone().add(V(.054*cos(a),-tw(.19,.378),.064*sin(a)));
    spray(apex,down,scale*.549,turn,col,3,.19)
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [k,v,size] of [['position',p,3],['normal',n,3],['color',rgb,3],['uv',uv,2]])
  g.setAttribute(k,new T.Float32BufferAttribute(v,size));
 g.setIndex(index);
 return g
}

// One mesh per tree type and distance, independent of the number of trees.
// The reflection has its own frustum and pixel scale. Keep all instances for
// the infrequent directional shadow pass when changing the time of day.
const forest=new Map();
function plantModel(kind,x,y,z,height,width,yaw,tone=1){
 if(!forest.has(kind))forest.set(kind,{trees:[]});
 const cosA=cos(yaw),sinA=sin(yaw),w=height*width;
 const matrix=new Float32Array([w*cosA,0,-w*sinA,0,0,height,0,0,w*sinA,0,w*cosA,0,x,y,z,1]);
 const hue=.118*sin(x*7.32+z*1.71);
 forest.get(kind).trees.push({x,y:y+height*.49,z,h:height,r:height*.83,matrix,
  rgb:[tone*(1+hue),tone,tone*(1-.51*hue)],lod:1})
}
function prepareForest(){
 for(const [kind,group] of forest){
  group.levels=[0,1,2].map(lod=>{
   const m=new T.InstancedMesh(treeTemplate(kind,lod),treeMaterial,group.trees.length);
   m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
   m.matrixAutoUpdate=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(group.trees.length*3),3);
   m.instanceColor.setUsage(T.DynamicDrawUsage);m.count=0;
   scene.add(m);return m
  })
 }
}
const treeBound=new T.Sphere();
function drawForest(camera,scale,full){
 const mirrorPass=camera!==cam;
 for(const {trees,levels} of forest.values()){
  for(const m of levels)m.count=0;
  for(const t of trees){
   treeBound.center.set(t.x,t.y,t.z);treeBound.radius=t.r;
   if(!full&&!viewCone.intersectsSphere(treeBound))continue;
   const h=t.h*scale/max(1,treeBound.center.distanceTo(camera.position));
   let level=h>(t.lod===0?84:100)?0:h>(t.lod<2?22:27)?1:2;
   if(mirrorPass)level=h>99?1:2;
   else t.lod=level;
   const m=levels[level],i=m.count++;
   m.instanceMatrix.array.set(t.matrix,i*16);
   m.instanceColor.array.set(t.rgb,i*3)
  }
  for(const m of levels){
   m.visible=m.count>0;
   if(!m.visible)continue;
   m.instanceColor.needsUpdate=m.instanceMatrix.needsUpdate=true
  }
 }
}


// Reuse the fine twig atlas for the understorey. Each fan grows out from
// the same root, with the outer stems bending down towards the verge.
const leaves=custom('lowLeaves','',`
 outgoingLight+=.16*diffuseColor.rgb*(1.-uNight*.75);
`,{map:sprigs,alphaTest:.36,side:T.DoubleSide});
function shrubTemplate(){
 const xyz=[],uv=[],norm=[],idx=[],rand=plantRandom(489327);
 for(let j=0;j<18;j++){
  const a=j*2.4,r=sqrt((j+.5)/18),x=cos(a),z=sin(a);
  const width=rand(.31,.65),h=rand(1.28,1.81)*(1-.55*r*r);
  const normal=V(x*r,.93-r*.38,z*r).normalize();
  for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]){
   const d=r*(t?1.07:.34),u=(2*s-1)*width;
   xyz.push(d*x+u*z,t*h-.08,d*z-u*x);
   uv.push(((j%3?2:1)+s)*.25,(j%3?t:t+1)*.5);
   norm.push(...normal.toArray())
  }
  const k=j*4;idx.push(k,k+1,k+2,k+2,k+3,k)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setIndex(idx);
 return g
}
const crown=shrubTemplate();
function hedge(x,y,z,w,h,d,color){
 stamp(crown,leaves,tint(color,1.38),x,y-h*.7,z,w,h*1.26,d,x+z,false)
}
