'use strict';
// F: the square-side entrance is reached from the upper landing, behind the tracks.
function plazaEntrance(st){
 const {at,beam,upper:y,top,back,part,rect,panel,wall}=st;
 const v=15.68,pale=0xf0e1ca,width=22.8;
 // A short flight of four shallow steps links the arcade with the paved square.
 const descent=t=>.16*clamp(floor((t-16.86)/.36)+1,0,4);
 const level=(u,t)=>{
  const [x,,z]=at(u,0,t);
  const factor=clamp((25-abs(u))/11,0,1)*clamp((35.6-t)/8.2,0,1);
  return mix(hillAt(x,z)+.078,y-.64+.085*ramp(18,24,t),factor)
 };
 st.forecourt=(u,t)=>t<17.95&&abs(u)<=13?y-descent(t):level(u,t);
 const mesh=(a,b,p,q,n,m,c,mat)=>skinGrid(n,m,(i,j)=>{
  const u=mix(a,b,i),v=mix(p,q,j);
  return at(u,level(u,v),v)
 },c,mat);
 mesh(-13,13,17.93,27.4,13,7,0xe0d4c6,paving);
 mesh(-13,13,27.4,35.6,13,10,0xcebdab,paving);
 for(const k of [-1,1]){
  mesh(13*k,25*k,12,35.6,12,24,0x87a25b,grass);
  for(let i=13;i<25;i++){
   const h=level(i+.5,12);
   part((i+.5)*k,(h+2.23)/2,12,1.03,h-2.23,.19,limestone,paving)
  }
  for(let i=0;i<7;i++){
   const X=k*12.47,z=18.8+i*1.27,h=y-.64;
   part(X,h+.24,z,1.03,.47,1.31,limestone,paving);
   ball(...at(X,h+.61,z),.64,.58,.79,0x537431,grass);
   ball(...at(X,h+.82,z),.47,.54,.62,0x789443,grass)
  }
  polyBlock(rect(k*12.47,22.55,1.02,9.02),y-.7,y+1.58);
  part(k*12.17,(y+ground)/2,14.29,1.68,y-ground,5.14,limestone,paving);
  part(k*11.31,y+2.68,13.85,.24,5.36,4.01,wall,masonry,true)
 }
 part(0,(y+ground)/2,14.33,22.83,y-ground,5.06,0xc7b8a4,paving);
 polyBlock(rect(0,14.37,25.9,5.02),ground-.5,y-.02);
 for(let i=0;i<4;i++){
  const z=17.04+i*.36,h=y-.16*(i+1);
  part(0,h-.39,z,26,.78,.36,limestone,paving);
  part(0,h-.046,z+.173,26,.071,.049,ivory)
 }
 // The arch reveals are real voids. Brick fills the spandrels above the curves.
 const arch=(x,base,r,h,high,window=false)=>{
  const spring=base+h;
  if(window)part(x,base+.5*(h+r),v-.28,r*2,h+r,.067,0x526675,lakeGlass,true);
  const nodes=[],trim=window?.114:.157;
  for(let i=0;i<=20;i++){
   const a=i*PI/20,X=x-r*cos(a),Y=spring+r*sin(a);
   nodes.push([at(X,Y,v+.164),at(X,high,v+.164)]);
   if(i)bar(nodes[i-1][0],nodes[i][0],window?.42:.69,trim,pale);
   if(!window&&i){
    const point=t=>at(x-(r+.202)*cos(t),spring+(r+.202)*sin(t),v+.197);
    bar(point((i-1)*PI/20),point(a),.27,.162,pale)
   }
  }
  ribbon(nodes,wall,masonry);
  for(const k of [-1,1]){
   part(x+k*r,base+h*.5,v+.15,trim,h+.04,window?.4:.69,pale,paving);
   if(!window)part(x+k*(r+.202),base+h*.5,v+.19,.16,h+.11,.27,pale);
   else part(x,base+h*.8,v-.16,r*2,.046,.075,iron,metal)
  }
  if(window)part(x,base-.024,v+.18,r*2+.16,.14,.356,ivory)
 };
 const course=(base,high,arches)=>{
  let x=-11.4;
  for(const [u,r,h,glazing] of arches){
   const w=u-r-x;
   part(x+w*.5,(base+high)*.5,v,w,high-base,.32,wall,masonry,true);
   arch(u,base,r,h,high,glazing);x=u+r
  }
  part((11.4+x)*.5,(base+high)*.5,v,11.4-x,high-base,.32,wall,masonry,true)
 };
 course(y,top,[[-9.49,1.03,2.87],[-4.41,3.05,1.97],[.82,.985,2.87],[7.59,2.06,2.44,true]]);
 const crown=top+4.48;
 const windows=[-10.19,-8.5,-6.81,-4.46,-2.12,-.43,1.26,4.3,6.18,8.06,9.94];
 course(top,crown,windows.map(u=>[u,.72,3.08,true]));
 part(0,top+.034,v+.21,width+.16,.187,.37,ivory);
 part(0,crown+.125,10.06,width+.65,.26,12.39,ivory);
 part(0,crown+.285,10.06,width+.24,.139,11.87,slate);
 for(const k of [-1,1])part(k*11.28,top+2.24,10,.262,4.48,11.62,wall,masonry);
 part(0,top+2.24,4.29,width,4.48,.28,wall,masonry);
 for(let u of windows)part(u,top+2.23,4.12,1.42,3.25,.11,0x475a6a,glass);
 part(0,top-.1,(back+v)/2,width,.21,v-back,cream,paving);
 for(let x of [2.47,2.92,3.33])part(x,y+5.04,v+.24,.165,10.08,.34,wall,masonry);
 for(let u of [-8.16,-.54]){
  part(u,y+4.19,v+.21,.276,1.6,.15,bronze);
  part(u,y+4.19,v+.293,.195,1.51,.069,0xffe0a0,lightMat)
 }
 const name=-4.41;
 part(name,y+3.44,v-.28,2.86,.6,.11,0x263248);
 panel('F 区 广 场 站',name,y+3.47,v-.218,2.74,.56,null,'#fff7e3',true);
 panel('广场出口  ↑',name,y+3.48,v-.35,2.77,.53);
 for(let k of [-1,1]){
  part(name+1.39*k,y+3.91,v-.28,.047,1.52,.058,gilt,metal);
  beam(name+k*1.39,y+3.19,v-.27,name,y+4.7,v-.27,.042,.044,gilt,metal)
 }
 // Terrace tables and cream umbrellas, with clear pedestrian space in the middle.
 for(const u of [2.41,8.34]){
  const z=16.42;
  cyl(...at(u,y+1.28,z),.043,2.56,bronze);
  cyl(...at(u,y+.75,z),.538,.061,0xb79169);
  skinGrid(12,1,(t,k)=>at(u+1.53*k*cos(t*TAU),y+2.85-k*.33,z+1.53*k*sin(t*TAU)),ivory);
  for(const a of [-.9,.9]){
   cyl(...at(u+a,y+.447,z),.31,.076,0x9b6941);
   cyl(...at(u+a,y+.208,z),.058,.417,iron);
   part(u+a*1.27,y+.627,z,.062,.57,.51,0x875932)
  }
  polyBlock(rect(u,z,2.81,.83),y-.04,y+2.22)
 }
}
// E: orange Y-shaped steel bents cover the narrow platform. The wider
// pedestrian lane and glass gables of the forest hall stay separate.
function forestPlatform(st){
 const {at,beam,part,panel}=st;
 const steel=0xb95728,amber=0xf79a4c,Y=7.63;
 part(0,2.488,8.72,27,.23,5.79,0xd9d1c2,paving);
 part(0,2.56,5.9,28,.21,.33,ivory);
 for(let i=-3;i<=3;i++){
  const u=4.36*i;
  cyl(...at(u,4.05,3.97),.246,2.8,steel,metal);
  cyl(...at(u,5.46,3.97),.271,.15,iron);
  polyBlock(st.rect(u,3.97,.48,.48),2.36,5.61);
  const peak=at(u,Y+.42,3.09);
  for(const k of [-1,1]){
   const end=at(u,Y,3.09+3.47*k);
   rod(at(u,5.46,3.97),end,.166,.166,steel,solid,cylinder);
   bar(peak,end,.22,.219,steel,metal);
   if(i<3)beam(u,Y,3.09+3.47*k,u+4.36,Y,3.09+3.47*k,.191,.23,steel,metal)
  }
  rod(at(u,5.52,3.97),peak,.075,.077,iron,solid,cylinder);
  cyl(...at(u,Y+.31,3.09),.37,.078,cream,lightMat)
 }
 for(let i=-3;i<3;i++){
  const u=i*4.36,m=u+2.18;
  for(let k of [-1,1]){
   const corners=[at(u,Y,3.09+k*3.47),at(u,Y+.42,3.09),at(m,Y-.17,3.09+k*3.73),at(m,Y+.31,3.09),at(u+4.36,Y,3.09+k*3.47),at(u+4.36,Y+.42,3.09)];
   surface(corners.flat(),[0,1,3,3,2,0,2,3,4,4,3,5],0xc86b36,metal);
   for(let j of [0,4])bar(corners[j],corners[2],.105,.112,amber);
   bar(corners[2],corners[3],.052,.052,bronze)
  }
 }
 for(const u of [-9,9]){
  part(u,2.78,6.16,5.08,.66,.96,limestone,paving,true);
  for(let j=-3;j<=3;j++)ball(...at(u+j*.694,3.22,6.16),.543,.411,.476,0x5d7639,grass)
 }
 for(const u of [-6.53,6.53]){
  part(u,6.21,3.76,3.37,.811,.147,0x163131);
  for(let k of [-1,1]){
   part(u+k*1.25,7.01,3.76,.04,1.67,.04,bronze);
   panel('E 区 春 笋 站',u,6.24,3.76+k*.078,3.29,.68,null,undefined,k>0)
  }
 }
 for(let k of [-1,1])part(-2.19+k*1.407,3.51,5.17,.064,1.78,.084,steel,metal)
}
