'use strict';
// Coachwork is built in local metres. +Z faces forward and -X is the
// passenger side. Combine the fixed pieces of each moving part by finish.
function buildMotorcar(line,id){
 const bus=id===1,root=new T.Group(),salon=new T.Group(),shell=new T.Group();
 root.add(shell,salon);scene.add(root);
 const sliding=bus?new T.Group():null,doorA=.956,doorB=1.843;
 if(sliding)root.add(sliding);
 // Carry the same door opening through the fender, glazing and interior trim.
 const spans=(s,a,b)=>bus&&s<0&&a<doorA&&b>doorB?[[a,doorA],[doorB,b]]:[[a,b]];
 const tyre=0x181c22,black=0x101821,ink=0x232938,chrome=0xc5cbd0,gold=0xb59769,
       cream=0xe3c8a5,wood=0x65402e,leather=bus?0xb99671:0xb67c4c,pearl=0xe6dfce;
 const finish=(color,shininess)=>new T.MeshPhongMaterial({color,vertexColors:true,side:T.DoubleSide,shininess});
 const trim=finish(0xffffff,17),paint=finish(0xffffff,78),plating=finish(0xffffff,105);
 const glassPane=finish(0xddeaff,42);
 Object.assign(glassPane,{transparent:true,opacity:.32,depthWrite:false,forceSinglePass:true});
 const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const brake=new T.MeshBasicMaterial({color:0x8a1013,side:T.DoubleSide});
 // A narrow reflection of the sky and horizon follows the curved shoulders.
 for(const [i,mat] of [paint,plating,glassPane].entries()){
  mat.customProgramCacheKey=()=> 'motor-finish-'+i;
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{uSky:skyTint,uNight:night});
   s.fragmentShader='uniform vec3 uSky; uniform float uNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 rv=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float horizon=smoothstep(-.06,.16,rv.y);
    vec3 env=mix(vec3(.035,.049,.045),uSky*.87,horizon);
    float glint=pow(max(0.,1.-abs(rv.y-.19)),18.);
    outgoingLight=outgoingLight*${[.87,.44,.16][i]}+${[.125,.74,.46][i]}*(env+glint*.65)*(1.-.53*uNight);
    #include <opaque_fragment>`)
  }
 }
 const bins=new Map(),matrix=new T.Matrix4(),nm=new T.Matrix3(),vec=V(),rot=new T.Quaternion();
 const pipe=new T.CylinderGeometry(1,1,1,9),disk=new T.CylinderGeometry(1,1,1,36),orb=new T.SphereGeometry(1,12,8);
 let group=shell;
 function add(geo,tone,mat,x=0,y=0,z=0,w=1,h=1,d=1,q){
  const key=group.id+'-'+mat.id;
  if(!bins.has(key))bins.set(key,{group,mat,xyz:[],normal:[],colors:[],idx:[]});
  const b=bins.get(key),offset=b.xyz.length/3,c=C(tone);
  matrix.compose(V(x,y,z),q||rot.identity(),V(w,h,d));nm.getNormalMatrix(matrix);
  const {position:p,normal:n}=geo.attributes;
  for(let i=0;i<p.count;i++){
   vec.fromBufferAttribute(p,i).applyMatrix4(matrix);
   b.xyz.push(vec.x,vec.y,vec.z);
   vec.fromBufferAttribute(n,i).applyNormalMatrix(nm);
   b.normal.push(vec.x,vec.y,vec.z);b.colors.push(c.r,c.g,c.b)
  }
  if(geo.index)for(const i of geo.index.array)b.idx.push(i+offset);
  else for(let i=0;i<p.count;i++)b.idx.push(offset+i)
 }
 const Q=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
 const cube=(x,y,z,w,h,d,c,m=trim,q)=>add(unit,c,m,x,y,z,w,h,d,q);
 const ell=(x,y,z,w,h,d,c,m=trim,q)=>add(orb,c,m,x,y,z,w,h,d,q);
 const tube=(a,b,r,c=chrome,m=plating)=>{
  const dir=V(...b).sub(V(...a)),L=dir.length();
  if(L<.00001)return;
  add(pipe,c,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,L,r,rot.setFromUnitVectors(up,dir.normalize()))
 };
 function grid(n,m,fn,c,material=paint){
  const xyz=[],idx=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const v=xyz.length/3;
   xyz.push(...fn(i/n,j/m));
   if(j&&i)idx.push(v-n-2,v-n-1,v,v-n-2,v,v-1)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setIndex(idx);g.computeVertexNormals();add(g,c,material)
 }
 function lineTube(n,fn,r,c,m=plating){for(let k=0;k<n;k++)tube(fn(k/n),fn((k+1)/n),r,c,m)}
 function frame(a,b,c,d,tone,mat=paint){
  grid(1,1,(u,v)=>a.map((p,i)=>mix(mix(p,b[i],u),mix(d[i],c[i],u),v)),tone,mat)
 }
 const R=bus?.389:.361,axles=[line.axle+line.wheelbase/2,line.axle-line.wheelbase/2],wheels=[];
 // Recessed arches, twin shoulders and sills use shared longitudinal stations.
 function fenders(zmin,zmax,width,top,tone){
  const zs=[zmin,zmax];
  for(let i=1;i<34;i++)zs.push(mix(zmin,zmax,i/34));
  for(const z of axles)for(let j=0;j<=30;j++)zs.push(z+(R+.045)*cos(j*PI/30));
  zs.sort((a,b)=>a-b);
  for(let side of [-1,1]){
   function sill(z){
    const k=min(...axles.map(a=>abs(a-z)));
    return k>R+.045?.205:R+sqrt(max(0,(R+.045)**2-k*k))
   }
   for(const [a,b] of spans(side,zmin,zmax)){
    const strip=[a,...zs.filter(z=>z>a&&z<b),b];
    grid(strip.length-1,6,(u,v)=>{
     const z=strip[Math.round(u*(strip.length-1))],y=mix(sill(z),top(z),v);
     return [side*(width(z)-.029*(1-v)**4+.014*sin(PI*v)),y,z]
    },tone)
   }
   for(const z of axles){
    const ring=t=>[side*(width(z+(R+.046)*cos(t))+.006),R+(R+.046)*sin(t),z+(R+.046)*cos(t)];
    lineTube(22,t=>ring(t*PI),.014,bus?gold:ink,trim);
    grid(22,1,(u,v)=>{const p=ring(u*PI);p[0]-=side*.26*v;return p},black,trim)
   }
   for(const [a,b] of spans(side,axles[1]+R+.06,axles[0]-R-.06))cube(side*(width(0)-.035),.219,(a+b)/2,.062,.05,b-a,chrome,plating)
  }
  cube(0,.283,0,1.48,.15,zmax-zmin-.15,black)
 }
 function wheel(side,z){
  const pivot=new T.Group(),spin=new T.Group();
  root.add(pivot);pivot.add(spin);group=spin;
  pivot.position.set(side*(bus?.878:.825),R,z);
  const face=(x,r,thick,c,m=trim)=>add(disk,c,m,side*x,0,0,r,thick,r,Q(0,0,PI/2));
  face(0,R,.232,tyre);face(.116,R*.918,.018,0x282b30);
  face(.126,R*(bus?.628:.745),.017,chrome,plating);
  face(.135,R*(bus?.568:.686),.01,0x3b4146);
  const N=bus?8:18;
  for(let i=0;i<N;i++){
   const t=i*TAU/N;
   cube(side*.142,.15*cos(t),.15*sin(t),.018,bus?.131:.182,bus?.061:.026,chrome,plating,Q(t))
  }
  face(.143,bus?.141:.114,.037,bus?chrome:0xc3c1ba,plating);
  face(.164,.054,.026,ink);face(.179,.032,.009,chrome,plating);
  wheels.push({pivot,spin,front:z>0,side});group=shell
 }

 function sedan(){
  const navy=0x102636,silver=0xc1b6a0;
  const endAt=(e,x)=>e*((e>0?2.697:2.705)-.38*(abs(x)/.935)**8);
  const width=z=>min(.958-.024*(abs(z)/2.39)**2,.935*max(.0001,((z>0?2.697:2.705)-abs(z))/.38)**.125);
  const belt=z=>.89+.048*ramp(.3,-2,z)-.085*ramp(1.69,2.75,z);
  fenders(-2.325,2.317,width,belt,navy);
  // Crown the hood and trunk independently. The upright fluted grille
  // sits proud of the bumper, between split, swept-back light units.
  for(const e of [1,-1]){
   grid(20,18,(u,t)=>{
    const x=2*u-1,z=mix(e>0?1.18:-1.966,endAt(e,x*.935),t);
    return [x*mix(width(z),.935,t),belt(z)+(.087-.044*t)*(1-x*x),z]
   },silver);
   grid(96,9,(u,v)=>{
    const x=2*u-1,z=endAt(e,x*.935);
    return [x*(.935-.042*(1-v)**4+.011*sin(PI*v)),mix(.205,belt(z)+.043*(1-x*x),v),z+e*.014*sin(v*PI)]
   },navy);
   for(const [y,r] of [[.254,.021],[e>0?.542:.833,.009]])lineTube(36,t=>{
    const x=(t*2-1)*.917;
    return [x,y,endAt(e,x)+e*.022]
   },r,chrome)
  }
  for(const s of [-1,1]){
   lineTube(23,t=>{let z=mix(-2.325,2.317,t);return [s*width(z),belt(z),z]},.016,chrome);
   lineTube(10,t=>[s*mix(.667,.368,t),mix(.933,.861,t),mix(1.22,2.658,t)],.007,0xe2d9c5);
   for(let z of [-1.38,-.061]){
    cube(s*.965,.81,z,.037,.041,.205,chrome,plating);
    cube(s*.962,.755,z,.019,.007,.24,0xe5dbbc,light)
   }
   for(let z of [-1.998,-.204,1.065]){
    const end=abs(z)>1.5||z>1?.793:.254;
    tube([s*width(z),belt(z),z],[s*(width(z)+.006),end,z],.008,black,trim)
   }
   tube([s*.869,.932,.915],[s*1.025,1.008,.918],.037,navy,paint);
   ell(s*1.035,1.032,.895,.139,.063,.099,silver,paint);
   ell(s*1.04,1.03,.84,.116,.05,.055,0x426072,plating);
   for(let end of [-1,1]){
    const point=(u,v)=>{
     const x=mix(end>0?.466:.196,.928,u);
     return [s*x,mix(end>0?.595:.667,end>0?.79:.896,v)+u*(v-.22)*.032+.093*u*(1-v),endAt(end,x)+end*.043]
    };
    grid(28,2,point,end>0?0x243242:0x750912,trim);
    for(let k=0;k<2;k++)lineTube(28,t=>point(t,k?.79:.49),k?.016:.009,end>0?0xe3f8ff:0xff3524,end>0?light:brake);
    grid(12,2,(u,v)=>{const x=mix(.454,.857,u);return [s*x,.312+.159*v+.035*u,endAt(end,x)+end*.022]},black,trim);
    lineTube(10,t=>{const x=mix(.49,.83,t);return [s*x,.341+.025*t,endAt(end,x)+end*.035]},.013,chrome);
   }
  }
  for(let e of [-1,1]){
   const z=e>0?2.663:-2.669;
   lineTube(40,t=>{
    const x=mix(-.862,.862,t);
    return [x,.278,endAt(e,x)+e*.018]
   },.022,chrome);
   cube(0,.383,z+e*.052,.886,.132,.038,black);
   cube(0,.518,z+e*.071,.334,.096,.02,0x29445c);
   if(e<0){
    cube(0,.839,z-.01,.38,.188,.08,navy,paint);
    cube(0,.768,z-.062,1.28,.023,.027,chrome,plating)
   }
  }
  cube(0,.632,2.688,.959,.406,.068,chrome,plating);
  cube(0,.634,2.724,.894,.359,.018,0x0b1119);
  for(let j=-13;j<=13;j++)cube(j*.0325,.637,2.737,.012,.354,.016,chrome,plating);
  cube(0,.524,2.75,.381,.1,.019,0x1a334b);
  tube([0,.845,2.57],[0,.918,2.57],.011);
  lineTube(18,t=>[.046*cos(t*TAU),.955+.046*sin(t*TAU),2.57],.006,chrome);
  for(let j=0;j<3;j++)tube([0,.955,2.57],[.043*sin(TAU*j/3),.955+.043*cos(TAU*j/3),2.57],.005);
  const cabin=(s,z,t)=>[s*mix(width(z)-.041,.71,t),mix(belt(z)+.019,1.44-.045*(z+.38)**2,t),z];
  // Gently bowed front and rear glass. Roof rails terminate at the pillars.
  for(const e of [1,-1]){
   const point=(u,t)=>{
    const z=e===1?mix(1.18,.393,t):mix(-1.966,-1.245,t);
    const p=cabin(2*u-1,z,t);p[2]+=e*.058*(1-(2*u-1)**2);p[1]+=.04*sin(u*PI);return p
   };
   grid(14,4,point,0xa9c3cd,glassPane);
   lineTube(15,u=>point(u,1),.037,silver);
   lineTube(15,u=>point(u,0),.029,ink,trim);
   for(const s of [-1,1]){
    const lo=e>0?1.18:-1.966,hi=e>0?.393:-1.245;
    const top=cabin(s,hi,1),toe=cabin(s,lo,0),inside=cabin(s,lo-e*(e>0?.089:.369),0);
    frame(toe,inside,[top[0],top[1],top[2]-.043*e],top,silver);
    tube(toe,top,.048,silver);tube(inside,top,.019,chrome)
   }
  }
  for(const s of [-1,1]){
   const at=(u,t)=>cabin(s,mix(mix(-1.597,-1.245,t),mix(1.091,.393,t),u),t);
   grid(17,3,at,0x7ba1ad,glassPane);
   for(let t of [0,1])lineTube(18,u=>at(u,t),.026,chrome);
   for(const z of [-.224,-1.232])for(let k of [-1,0,1]){
    const dz=z<-.9?.015:.029;
    tube(cabin(s,z+k*dz,0),cabin(s,z+k*dz,1),dz+.01,black,trim)
   }
  }
  const roof=(u,v)=>{
   const x=2*u-1,z=mix(-1.245,.393,v);
   return [.712*x,1.44-.045*(z+.38)**2+.067*(1-x*x),z]
  };
  grid(18,9,roof,silver);
  grid(12,6,(u,v)=>{let p=roof(.126+.748*u,.09+.815*v);p[1]+=.005;return p},0x132838,paint);
  for(const side of [-1,1])wheel(side,axles[0]),wheel(side,axles[1])
 }

 function coaster(){
  const champagne=0xc1a57b,outline=0x14202a;
  const width=z=>1.013-.125*ramp(3.15,3.47,abs(z));
  fenders(-3.469,3.463,width,()=>1.19,champagne);
  const pane=(s,u,v)=>[s*(1.007-.054*v),1.19+1.096*v,mix(-3.31,3.313-.206*v,u)];
  for(const s of [-1,1]){
   for(const [a,b] of spans(s,-3.31,3.313))grid(16,3,(u,v)=>{
    const p=pane(s,u,v);p[2]=mix(a,b>3?b-.206*v:b,u);return p
   },0x668792,glassPane);
   grid(26,7,(u,v)=>{
    const f=v*PI/2;
    return [s*(.725+.23*cos(f)),2.26+.268*sin(f),mix(-3.415+.18*v,3.237-.24*v,u)]
   },pearl);
   for(const z of [-3.331,-2.314,-1.18,-.035,s<0?doorA:1.106,s<0?doorB:2.255,3.249]){
    const door=z===doorA||z===doorB;
    cube(.982*s,1.721,z, .058,1.149,door?.122:.09,outline,trim,Q(0,0,s*.048));
    if(z<-3||z>3)cube(.912*s,1.738,z,.096,1.19,.203,pearl,paint)
   }
   for(const [y,h,c] of [[2.272,.096,outline],[2.34,.038,gold],[1.19,.124,outline],[1.06,.019,chrome],[.991,.059,0x8f6942],[.934,.02,pearl]]){
    for(const [a,b] of spans(y>2?1:s,-3.32,3.24))cube(s*(y>2?.96:y>1.1?1.007:1.018),y,(a+b)/2,.031,h,b-a,c,paint)
   }
   for(const [a,b] of [[-3.31,axles[1]-.45],[axles[1]+.45,axles[0]-.45],[axles[0]+.45,3.29]]){
    for(const [l,r] of spans(s,a,b))cube(s*1.009,.239,(l+r)/2,.038,.086,r-l,0x7d725f,paint)
   }
   for(const z of [-2.98,-.7,.49,2.989])cube(1.025*s,.574,z,.021,.061,.129,0xfab052,light);
   // Large folding mirrors with a lower convex lens and twin support arms.
   for(let h of [1.51,2.04])tube([s*.967,h,3.13],[s*1.182,h,3.38],.035,black,trim);
   cube(s*1.19,1.773,3.372,.238,.547,.132,outline,trim,Q(0,-s*.2));
   for(let j=0;j<2;j++)cube(s*1.21,1.633+j*.241,3.296,.199,j?.277:.17,.036,0x638293,plating,Q(0,-s*.22));
   for(const z of axles)wheel(s,z)
  }
  for(const z of [doorA,doorB])cube(-.984,.687,z,.076,.984,.055,outline);
  for(let i=0;i<3;i++){
   const x=-.944+i*.155,y=.248+.174*i;
   cube(x,y,1.4,.165,.173,.843,0x4a4943);
   cube(x,y+.091,1.4,.16,.014,.843,0x969084);
   cube(x-.069,y+.1,1.4,.018,.007,.843,0xffdb8d,light)
  }
  group=sliding;
  for(const z of [.991,1.808])cube(-1.029,1.202,z,.051,2.014,.056,black);
  cube(-1.029,.671,1.399,.043,.955,.786,champagne,paint);
  cube(-1.056,.891,1.399,.016,.437,.718,outline,paint);
  cube(-1.059,1.191,1.399,.054,.104,.806,black);
  cube(-1.029,1.721,1.399,.015,.997,.777,0x7395a1,glassPane);
  cube(-1.064,1.087,1.723,.042,.037,.129,chrome,plating);
  group=shell;
  for(const e of [-1,1]){
   cube(0,.72,e*3.435,1.799,.954,.095,champagne,paint);
   cube(0,.385,e*3.457,1.907,.292,.096,0x948574,paint);
   cube(0,.258,e*3.483,1.881,.036,.036,chrome,plating);
   cube(0,2.35,e*(e<0?3.369:3.176),1.808,.238,.139,pearl,paint);
   const windowAt=(u,t)=>[(u-.5)*1.82,1.168+1.117*t,e*(3.435+.044*sin(PI*u)-(e>0?.23:.051)*t)];
   grid(19,5,windowAt,e<0?0x708c94:0xa3bfc5,glassPane);
   for(const t of [0,1])lineTube(16,u=>windowAt(u,t),.039,black,trim);
   for(let k of [0,1]){
    const s=k?1:-1;
    tube(windowAt(k,0),windowAt(k,1),.088,outline,trim);
    tube([s*.972,1.132,3.272*e],[s*.894,2.287,e*(e>0?3.108:3.29)],.099,pearl,paint);
    cube(.743*s,.786,e*3.489,.363,.28,.043,black,trim);
    if(e===1){
     for(let j=0;j<2;j++)ell((.66+.149*j)*s,.806,3.512,.069,.072,.022,0xe6f6ff,light);
     cube(.74*s,.688,3.52,.315,.042,.018,0xe6b260,light);
     tube([s*.415,1.218,3.493],[s*.39-.216,1.409,3.467],.012,black,trim);
     tube([s*.39-.346,1.409,3.467],[s*.39+.27,1.417,3.467],.013,black,trim)
    }else{
     cube(s*.753,.801,-3.53,.273,.17,.037,0xff3325,brake);
     cube(s*.753,.698,-3.529,.272,.047,.036,0xe8a74e,light)
    }
    cube(s*.755,2.391,e*(e>0?3.26:3.45),.204,.064,.04,0xf1b452,light)
   }
   cube(0,.461,3.516*e,.412,.146,.03,0x36596a,trim)
  }
  cube(0,.834,3.502,1.081,.3,.025,outline);
  for(let k=0;k<5;k++)cube(0,.719+k*.058,3.523,1.08,.022,.024,chrome,plating);
  ell(0,.852,3.531,.11,.078,.023,chrome,plating);
  ell(0,.852,3.554,.078,.052,.014,black);
  lineTube(20,t=>[.029*cos(TAU*t),.852+.051*sin(TAU*t),3.573],.006,chrome);
  grid(12,3,(u,v)=>[1.47*(u-.5),2.528+.044*sin(PI*u),mix(-3.38,3.143,v)],pearl);
  cube(0,2.569,-.241,1.45,.116,3.46,pearl,paint);
  for(let j=0;j<15;j++)cube(0,2.634,-1.739+j*.068,1.057,.01,.034,ink);
  for(let z of [1.95,-2.65])cube(0,2.569,z,.84,.131,.609,pearl,paint)
 }

 function seat(x,y,z,w,h,tone){
  const rear=z-.24,top=y+h;
  cube(x,y-.161,z,w*.788,.29,.386,ink);
  ell(x,y,z,w*.52,.117,.322,tone);
  cube(x,y+h*.428,rear,w*.86,h*.866,.127,tone,trim,Q(-.122));
  for(const s of [-1,1]){
   const X=x+s*w*.407;
   ell(X,y+h*.44,rear,.06,h*.424,.101,tone,trim,Q(-.122));
   tube([X,y+.07,rear+.073],[X,top-.166,rear+.034],.007,cream,trim);
   tube([x+s*.084,top-.184,rear-.05],[x+s*.084,top-.019,rear-.05],.012);
   cube(X,y+.132,z-.053,.066,.064,.34,tone)
  }
  ell(x,top-.045,rear-.036,w*.372,.118,.109,tone);
  if(!bus){
   // Wood seat backs with inset displays and reading lights.
   cube(x,top-.367,rear-.127,w*.704,.226,.036,wood,trim,Q(-.12));
   cube(x,top-.346,rear-.151,.286,.166,.023,ink,trim,Q(-.12));
   cube(x,top-.346,rear-.164,.251,.132,.008,0x204156,light,Q(-.12));
   for(let i=-2;i<=2;i++)cube(x+i*.041,top-.343,rear-.173,.019,.023,.006,i===0?0xf1d39c:0x79a8bd,light)
  }
 }
 function interior(){
  group=salon;
  const w=bus?.965:.875,lo=bus?.635:.269,hi=bus?1.158:.89,front=bus?3.362:1.264;
  if(bus){
   cube(.079,lo,0,1.216,.092,6.784,0x352e28);
   for(const [a,b] of spans(-1,-3.392,3.392))cube(-.691,lo,(a+b)/2,.332,.092,b-a,0x352e28)
  }else cube(0,lo,0,1.51,.092,3.83,0x352e28);
  for(const s of [-1,1]){
   const x=s*w;
   for(const [a,b] of spans(s,bus?-3.28:-1.67,bus?3.19:1.25)){
    const z=(a+b)/2,len=b-a;
    cube(x,(hi+lo)/2,z,.086,hi-lo,len,bus?cream:leather);
    cube(x-s*.05,hi-.059,z,.039,.099,len,wood);
    cube(x-s*.073,hi-.042,z,.014,.013,len,bus?0xf4dbad:0x80cbee,light);
    cube(x-s*.069,hi-.23,z,.099,.078,len,cream)
   }
   if(bus){
    cube(s*.737,2.29,-.361,.361,.089,5.67,cream);
    cube(s*.557,2.324,-.361,.031,.113,5.67,gold);
    cube(s*.604,2.239,-.361,.017,.014,5.54,0xffdda7,light);
    for(let z of [-2.285,-1.172,-.039,1.099]){
     for(let j=0;j<5;j++)cube(s*.934,1.714,z+.021*j,.064+.042*(j%2),1.061,.024,j%2?0x82644f:0xc5a67a);
     cube(.926*s,1.641,z+.048,.113,.066,.139,wood)
    }
   }
  }
  if(bus){
   for(let z of [1.08,.062,-.961,-1.998,-2.958]){
    seat(.545,.982,z,.562,.849,leather);
    if(z<1)seat(-.54,.982,z,.562,.849,cream)
   }
   seat(.498,.91,2.446,.548,.907,ink);
   cube(0,2.465,-.119,1.578,.075,6.28,0xdfc9ad);
   for(let z of [-2.35,-1.271,-.193,.894,2.4]){
    cube(0,2.406,z,.35,.031,.552,chrome,trim);
    cube(0,2.38,z,.274,.021,.471,0xffedce,light)
   }
   cube(0,2.283,2.567,.752,.409,.119,ink);
   cube(0,2.28,2.499,.691,.339,.025,0x12252e,light);
   for(let j=0;j<4;j++){
    const x=-.232+j*.154;
    ell(x,2.287,2.461,.029,.029,.018,j===0?0xffb451:0x88bac8,light);
    if(j<3)cube(x+.078,2.287,2.47,.147,.014,.012,0x80bdbc,light)
   }
   for(let z of [doorA,doorB]){
    tube([-.805,.697,z],[-.805,1.57,z],.024,gold);
    tube([-.805,1.57,z],[-.56,1.57,z],.024,gold)
   }
   cube(-.745,.962,doorA,.425,.681,.062,wood);
   cube(-.738,1.334,doorA,.457,.077,.092,cream)
  }else{
   for(let s of [-1,1]){
    seat(.433*s,.429,.422,.527,.739,leather);
    seat(.441*s,.451,-.978,.548,.737,cream);
    cube(0,.491,-.36,.254,.315,2.241,leather)
   }
   cube(0,.656,-.36,.232,.021,1.87,wood);
   for(let z of [.186,-.731]){
    cube(0,.675,z,.226,.016,.304,ink);
    for(let k of [-1,1])cube(.081*k,.69,z,.012,.012,.245,chrome,plating)
   }
   cube(0,.879,-1.73,1.588,.063,.43,ink);
   cube(0,1.398,-.41,1.378,.046,1.611,0xd9c3a6);
   cube(0,1.368,-.405,1.157,.017,1.301,0x344655)
  }
  // Continuous dashboard fascia, footwells, vents and instrument cluster.
  const dash=front-(bus?.252:.224),t=hi+.013;
  cube(0,t-.226,dash,w*2,.41,.413,bus?0x463e39:wood);
  cube(0,t-.045,dash,w*2,.076,.449,ink);
  for(const x of [-.567,.571]){
   cube(x,t-.005,dash+.069,.355,.009,.056,black);
   for(let j=-2;j<=2;j++)cube(x+.057*j,t+.001,dash+.069,.009,.006,.051,0x535660)
  }
  cube(0,t-.079,dash-.222,w*1.992,.014,.022,chrome,plating);
  cube(0,t-.108,dash-.219,w*1.94,.009,.012,bus?0xfbd296:0x77cfea,light);
  for(const x of [-.687,-.247,.137,.721]){
   cube(x,t-.157,dash-.218,.152,.065,.023,black);
   for(let i=-1;i<=1;i++)cube(x,t-.157+i*.018,dash-.234,.141,.005,.01,chrome,plating)
  }
  const x=bus?.499:.431,Y=t-.016,Z=dash-.371;
  cube(x,t-.014,dash-.207,.385,.16,.055,black);
  for(let k of [-1,1]){
   const X=x+k*.088;
   lineTube(23,v=>[X+.057*cos(v*TAU),t-.01+.057*sin(v*TAU),dash-.243],.005,0xb8deed,light);
   cube(X,t-.009,dash-.25,.056,.006,.006,0xe6ac74,light,Q(0,0,.52*k))
  }
  lineTube(36,v=>[x+.174*cos(TAU*v),Y+.155*sin(TAU*v),Z+.071*sin(TAU*v)],.017,black,trim);
  for(let i=0;i<3;i++){
   const a=PI*(i===2?1.5:i);
   tube([x,Y,Z],[x+.168*cos(a),Y+.157*sin(a),Z+.07*sin(a)],.017,chrome)
  }
  ell(x,Y,Z,.075,.057,.046,ink);
  ell(x,Y,Z-.044,.026,.026,.006,chrome,plating);
  cube(0,t-.165,dash-.246,.224,.292,.064,ink,trim,Q(.184));
  cube(0,t-.163,dash-.281,.201,.262,.012,0x153449,light,Q(.184));
  for(let j=-2;j<=2;j++)cube(.061*sin(j),t-.151+j*.035,dash-.292-j*.006,.054,.011,.005,0x8bb4be,light,Q(.17,0,.28*cos(j)));
  for(let i=-1;i<=1;i++)cube(i*.052,t-.254,dash-.285,.029,.018,.006,i===0?0xf3bd7d:0x85afc7,light);
  // A seated driver, with forearms reaching to the rim and a diagonal belt.
  const base=bus?.967:.492,hip=bus?2.365:.342,coat=0x253041,skin=0xd0a182,hair=0x211e1c;
  const arm=(a,b,r,c)=>{
   const dir=V(...b).sub(V(...a));
   ell((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,dir.length()*.64,r,c,trim,rot.setFromUnitVectors(up,dir.normalize()))
  };
  ell(x,base+.26,hip,.187,.331,.129,coat,trim,Q(-.074));
  ell(x,base+.48,hip-.019,.222,.112,.117,coat);
  ell(x,base+.484,hip+.074,.076,.106,.051,0xe9e5db);
  ell(x,base+.564,hip+.01,.061,.093,.064,skin);
  ell(x,base+.685,hip+.035,.092,.129,.105,skin);
  ell(x,base+.755,hip+.019,.101,.081,.119,hair);
  ell(x,base+.69,hip-.031,.104,.108,.074,hair);
  ell(x,base+.68,hip+.132,.018,.026,.021,skin);
  tube([x+.165,base+.539,hip+.073],[x-.163,base+.072,hip+.164],.02,black,trim);
  for(const s of [-1,1]){
   ell(x+s*.09,base+.682,hip+.037,.015,.026,.025,skin);
   ell(x+s*.039,base+.707,hip+.13,.014,.005,.008,hair);
   const elbow=[x+s*.211,base+.246,hip+.066];
   const hand=[x+s*.144,Y+.088,Z+.037];
   arm([x+s*.164,base+.471,hip-.019],elbow,.076,coat);
   arm(elbow,hand,.057,coat);
   ell(...hand,.04,.052,.052,skin);
   ell(x+s*.104,base+.05,hip+.186,.083,.09,.246,coat);
   arm([x+s*.107,base+.043,hip+.321],[x+s*.115,lo+.103,hip+.44],.069,coat)
  }
  const mirror=bus?2.052:1.266;
  cube(0,mirror,front-(bus?.449:.661),.256,.084,.045,black);
  cube(0,mirror,front-(bus?.475:.687),.232,.066,.009,0x516879,plating);
  tube([0,mirror,front-(bus?.45:.662)],[0,mirror+.148,front-(bus?.52:.79)],.016,ink,trim);
  group=shell
 }
 if(bus)coaster();else sedan();
 interior();
 for(const b of bins.values()){
  const g=new T.BufferGeometry();
  for(const [name,values] of [['position',b.xyz],['normal',b.normal],['color',b.colors]])
   g.setAttribute(name,new T.Float32BufferAttribute(values,3));
  g.setIndex(b.idx);
  const m=new T.Mesh(g,b.mat);m.receiveShadow=true;b.group.add(m)
 }
 parent=root;
 shade(0,.037,0,3.54,line.length*1.33);
 shade(0,.052,0,2.89,line.length*1.17);
 parent=scene;
 return {root,salon,shell,sliding,wheels,brake,glassPane,R}
}
