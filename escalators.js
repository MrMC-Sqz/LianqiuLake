'use strict';
// Local s is the horizontal distance along a flight, always measured uphill.
// The same rounded profile drives the treads, balustrades and passenger motion.
const treadPitch=.36, beltSpeed=.76;
const escalatorBanks=[];
function planEscalators(st){
 const gallery=st.style==='gallery',dir=st.run?.[1]??(st.style==='square'?-1:1);
 const rise=st.upper-platformY;
 const count=gallery?61:st.style==='college'?33:Math.round((rise*1.68+2.26)/treadPitch);
 const length=count*treadPitch;
 const start=st.run?.[0]??(gallery?5.08-length:-dir*length*.5);
 const lane=gallery?1.155:1.315;
 const mid=st.run?.[2]??(gallery?4.245:7.21);
 if((st.exit-start)*dir-length<1.22||mid+lane+.154>st.back)throw Error(st.name+' landing clearance');
 const flat=.75,bend=.82,slope=rise/(length-2*flat-bend);
 // A flat run at each comb plate lets successive horizontal treads interlock.
 const riseAt=s=>{
  const t=max(0,s-flat);
  return slope*(t<bend?t*t/(2*bend):t-bend*.5)
 };
 const height=s=>s<length*.5?platformY+riseAt(s):st.upper-riseAt(length-s);
 // Opposite approaches in G put the ascending flight on the street side.
 const laneSign=st.style==='urban'?-1:1;
 const u=s=>start+dir*s,center=down=>mid+(down?.5:-.5)*lane*laneSign;
 const point=(s,h,v)=>st.at(u(s),h,v);
 const cut=gallery?galleryOpening.roofWest-st.x-start:length-(3.53/slope+flat+bend*.5);
 const half=lane+.154;
 const end=length-.35;
 st.es={length,count,start,dir,mid,lane,laneSign,u,center,point,height,slope,cut,half,end};
 st.approach=down=>u(down?length+1.63:-1.63)
}

// Grooves and yellow step boundaries are attached to each moving metal tread.
const stepFinish=new T.MeshPhongMaterial({color:0xffffff,shininess:23,specular:0x454c50});
stepFinish.onBeforeCompile=shader=>{
 shader.uniforms.stepNight=night;
 shader.vertexShader='varying vec3 localStep;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalStep=position;');
 shader.fragmentShader='varying vec3 localStep; uniform float stepNight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  float x=abs(localStep.x),z=abs(localStep.z);
  float stripe=localStep.z*71.;
  float cut=smoothstep(.22,.42,abs(fract(stripe)-.5));
  float groove=mix(cut,.36,smoothstep(.15,.87,fwidth(stripe)));
  float top=step(.495,localStep.y);
  vec3 steel=mix(vec3(.092,.109,.121),vec3(.35,.396,.408),top);
  float paint=max(step(.464,z),step(.43,x))*top;
  vec3 tread=mix(steel,vec3(1.,.648,.053),paint)*(1.-.69*groove);
  diffuseColor.rgb=tread;
 `).replace('#include <opaque_fragment>','outgoingLight+=tread*(.132+stepNight*.32);\n#include <opaque_fragment>')
};
function movingSteps(st){
 const {count,dir,mid,point,lane,length,height}=st.es;
 const treads=new T.InstancedMesh(unit,stepFinish,2*count);
 const width=lane-.222,depth=.308;
 const m=new T.Matrix4().makeScale(treadPitch-.003,depth,width);
 treads.position.set(...point(0,0,mid));treads.rotation.y=st.angle;
 treads.instanceMatrix.setUsage(T.DynamicDrawUsage);
 treads.receiveShadow=true;
 treads.boundingSphere=new T.Sphere(V(dir*length/2,(st.upper+platformY)/2,0),length*.73+1);
 scene.add(treads);
 const update=time=>{
  const phase=time*beltSpeed%treadPitch;
  for(let d=0;d<2;d++){
   const offset=d?(treadPitch-phase)%treadPitch:phase;
   for(let i=0;i<count;i++){
    const s=i*treadPitch+offset;
    m.setPosition(dir*s,height(s)-depth*.5+.031,(.5-d)*lane*st.es.laneSign);
    treads.setMatrixAt(i+d*count,m)
   }
  }
  treads.instanceMatrix.needsUpdate=true
 };
 update(0);escalatorBanks.push({st,update})
}
function advanceEscalators(time){
 for(const {st,update} of escalatorBanks){
  if(abs(cam.position.x-st.x)<110&&abs(cam.position.z-st.z)<110&&cam.position.y<68)update(time)
 }
}
function buildEscalators(st){
 const {part,rect,es,upper,style}=st;
 const {u,point:p,mid,lane,length:L,center,dir,cut,height:H,half,end}=es;
 const gallery=style==='gallery',trim=style==='canal'||style==='square'?0x936f48:0x8d9394;
 const gum=0x1c2529,steel=0x4c5b63,edge=0xf3bc36;
 const line=(a,b,w,h,c,m=solid)=>bar(a,b,w,h,c,m,false);
 const segment=(s,z,v,S,Z,V,w,h,c,m)=>line(p(s,z,v),p(S,Z,V),w,h,c,m);
 const span=(a,b,v,w,lo,hi)=>polyBlock(rect(u((a+b)/2),v,b-a,w),lo,hi);
 // Leave usable floor above the low end and protect the opening on the mezzanine.
 span(-.11,L+.11,mid,half*2-.076,platformY-.1,upper+.05);
 span(cut-.03,L+.11,mid,half*2,upper-.08,upper+2.42);
 const stations=[0,.75,1.03,1.31,1.57,L-1.57,L-1.31,L-1.03,L-.75,L];
 for(let j=1;j<stations.length;j++){
  const a=stations[j-1],b=stations[j],h=H(a),k=H(b);
  segment(a,h-.41,mid,b,k-.41,mid,lane*2+.09,.64,0x465763,metal);
  for(const side of [-1,1]){
   const v=mid+lane*side;
   segment(a,h-.293,v,b,k-.293,v,.164,.77,trim,metal);
   segment(a,h-.48,v+side*.087,b,k-.48,v+side*.087,.023,.086,steel,metal);
   segment(a,h-.625,v+side*.084,b,k-.625,v+side*.084,.032,.032,cream,trimLight)
  }
 }
 // Three glass balustrades separate two independent, counter-running flights.
 for(const j of [-1,0,1]){
  const v=mid+lane*j;
  const skirt=(s,h)=>p(s,H(s)+h,v);
  ribbon(stations.map(s=>[skirt(s,.135),skirt(s,.908)]),0xb1d9dd,safetyGlass,false);
  for(let i=1;i<stations.length;i++){
   let a=stations[i-1],b=stations[i];
   for(const [z,w,h,c,m] of [[.085,.196,.221,steel,metal],[.185,.197,.048,trim,metal],[.219,.13,.024,0xffedaf,lightMat],[.91,.093,.054,trim,metal]])
    line(skirt(a,z),skirt(b,z),w,h,c,m);
   for(const q of j===0?[-.058,.058]:[0]){
    segment(a,H(a)+.978,v+q,b,H(b)+.978,v+q,.108,.093,gum);
    segment(a,H(a)+1.021,v+q,b,H(b)+1.021,v+q,.052,.012,0x353838)
   }
  }
  for(let i=.72;i<L-.5;i+=1.48){
   part(u(i),H(i)+.568,v,.018,.701,.038,trim,metal)
  }
  for(const side of [-1,1]){
   const s=side<0?0:L,y=H(s),x=u(s);
   const loop=(a,v)=>p(s+side*.314*sin(a),y+.663+.315*cos(a),v);
   const flanks=[];
   for(let k=0;k<=14;k++){
    const a=k*PI/14;
    flanks.push([loop(a,v),p(s,y+.663+.315*cos(a),v)]);
    if(!k)continue;
    for(const q of j===0?[-.058,.058]:[0]){
     rod(loop(a-PI/14,v+q),loop(a,v+q),.107,.107,gum,solid,cylinder,false)
    }
   }
   ribbon(flanks,0xaac5c1,safetyGlass,false);
   part(x,y+.271,v,.42,.413,.195,steel,metal);
   part(x,y+.472,v,.433,.046,.202,trim,metal);
   part(x+dir*side*.209,y+.231,v,.028,.416,.192,0x16272c);
   if(j){
    const go=(j*es.laneSign<0)===(side<0),U=s+side*.236,c=go?0x63f9a3:0xff4032;
    rod(p(U,y+.283,v),p(U+side*.016,y+.283,v),.075,.075,c,lightMat,cylinder,false);
    const a=U+side*.021;
    if(go){
     for(let k of [-1,1])rod(p(a,y+.309,v),p(a,y+.26,v+k*.04),.016,.017,0x143c34)
    }else line(p(a,y+.28,v-.052),p(a,y+.28,v+.052),.013,.021,ivory,lightMat)
   }
  }
 }
 // Fixed comb plates hide the step return, with raised tactile warning strips.
 for(let side of [-1,1]){
  const s=side<0?0:L,y=H(s);
  for(const down of [false,true]){
   const v=center(down);
   part(u(s+side*.222),y+.025,v,1.022,.055,lane-.178,0x9da8aa,metal);
   part(u(s-side*.271),y+.058,v,.074,.013,lane-.194,edge,trimLight);
   for(let i=-11;i<=11;i++)part(u(s+side*.238),y+.056,v+i*(lane-.23)/23,.86,.009,.011,steel);
   part(u(s+side*.727),y+.03,v,.057,.013,lane-.217,0x313e41);
   const ok=down===(side>0);
   const h=y+.068,at=(a,b)=>p(s+side*a,h,v+b);
   if(ok){
    for(let k of [-1,1])line(at(.097,0),at(.323,k*.141),.041,.014,0x4bff98,lightMat)
   }else line(at(.238,-.14),at(.238,.14),.06,.014,0xff3d27,lightMat)
  }
  part(u(s+side*1.026),y+.015,mid,.298,.027,2*lane+.09,0xdbad51,paving);
  for(let i=-12;i<=12;i++)for(let k of [-1,1]){
   cyl(...p(s+side*(1.026+k*.06),y+.039,mid+i*lane/12.45),.027,.018,0xf4cb77)
  }
 }
 const top=upper+.035;
 for(let k of [-1,1]){
  const v=mid+half*k;
  for(const [Y,h,w,c,m] of [[.087,.15,.112,steel,metal],[.63,.964,.03,0xc3e1eb,safetyGlass],[1.146,.072,.096,trim,metal]])
   segment(cut,top+Y,v,end,top+Y,v,w,h,c,m);
  for(let i=cut;i<end;i+=1.24)part(u(i),top+.617,v,.052,1.04,.046,steel,metal);
  part(u(end),top+.617,v,.052,1.04,.046,steel,metal)
 }
 part(u(cut),top+.58,mid,.058,1.11,half*2,0xc1dcdc,safetyGlass);
 part(u(cut),top+1.147,mid,.105,.08,half*2+.1,trim,metal);
 // Only the exposed section of the gallery has a surrounding roof terrace.
 if(gallery){
  const lo=galleryOpening.west-st.x;
  for(let k of [-1,1]){
   const v=mid+half*k;
   segment(lo-es.start,9.82,v,cut,9.82,v,.092,.16,cream,lightMat);
   for(let s=lo-es.start;s<end;s+=2.1){
    const h=H(s);
    part(u(s),12.18,v,.081,4.44,.075,steel,metal);
    if(h<9)part(u(s),9.61,v,.66,.051,.07,cream,lightMat)
   }
  }
  part((lo+u(cut))/2,14.4,mid,u(cut)-lo,.078,1.27,ivory,lightMat)
 }
 movingSteps(st);
 escalatorSigns(st)
}
function escalatorSigns(st){
 const {es,style,upper,angle,part}=st;
 const {point:p,dir,u,mid,length:L}=es;
 for(const top of [false,true]){
  const gallery=style==='gallery',s=top?L:(style==='college'?.8:.38),f=top?1:-1;
  const y=top?upper:platformY,roof=gallery?9.75:top?st.top-.23:upper-.45;
  const sign=top?'↓  1F   环湖站台':'↑  2F   '+st.destination;
  const turn=angle+dir*f*PI/2,v=mid+es.laneSign*(top?.12:-.21),Y=y+2.87;
  const arch=top&&gallery;
  part(u(s),Y,v,.11,.535,2.38,0x193332,metal);
  part(u(s),Y-.26,v,.132,.041,2.41,gilt,trimLight);
  textPanel(sign,...p(s+f*.061,Y,v),2.28,.466,turn,null);
  textPanel(st.name,...p(s-f*.061,Y,v),2.22,.466,turn+PI,null);
  for(let k of [-1,1]){
   if(arch)part(u(s),y+1.423,mid+k*es.half,.077,2.91,.063,iron,metal);
   else part(u(s),(Y+roof)/2,mid+k*.872,.037,roof-Y,.037,bronze,metal)
  }
 }
}
