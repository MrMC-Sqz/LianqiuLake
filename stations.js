'use strict';
// u runs along the train, v points inland from the centre of the track.
// Upper exits are graded to meet the actual terrain at the far end of the link.
const platformY=2.67;
// The high side, landing and direction of each bank follow its own site.
// s grows uphill. A negative run leads towards the arriving end of the train.
// Detailed indoor positions are reconstructions. See STATIONS.md for references.
const stationPlans={
 孔桥站:{style:'gallery',back:5.56,upper:hillY+.09,exit:8.5,destination:'屋顶花园',wall:ivory,frame:bronze},
 水镇站:{style:'canal',back:9.64,upper:7.44,exit:8.65,link:24,width:3.56,run:[-4.72,1,7.22],destination:'水镇巷口',wall:0xf2eade,frame:0x6d3521},
 中央站:{style:'central',back:8.62,upper:8.36,exit:7.46,link:16.2,width:5.68,run:[-6.47,1,6.39],destination:'C5 前庭',wall:0xe2d4bc,frame:0x685341},
 彩虹桥站:{style:'college',back:8.6,upper:8.92,exit:3.36,link:23.8,width:4.34,run:[-10.24,1,6.27],frontExit:true,destination:'桥面与学院',wall:0xd08755,frame:0x744931},
 春笋站:{style:'forest',back:11.65,wall:0xab5732,frame:0x593223},
 广场站:{style:'square',trackSide:-1,back:11.8,upper:7.48,exit:-6.46,destination:'广场出口',wall:0xa95240,frame:0x3a4d4a},
 红豆站:{style:'urban',back:8.55,upper:8.72,exit:-8.42,link:23.8,width:4.8,run:[6.25,-1,6.14],destination:'G15 街角',wall:0xd29971,frame:0x854830},
 贝壳站:{style:'shell',back:7.73,upper:8.54,exit:6.94,link:23.8,width:3.92,run:[-7.39,1,5.8],trackSide:-1,destination:'H 区连廊',wall:0xf1ede0,frame:0x596464}
};
function stationFrame(st){
 const pose=trainPose(st.centre),gallery=st.style==='gallery';
 const x=gallery?1111:pose.x,z=gallery?439.55:pose.z,angle=gallery?0:pose.angle-PI/2+(st.trackSide===-1?PI:0);
 const c=cos(angle),s=sin(angle);
 const at=(u,y,v)=>[x+u*c-v*s,y,z-u*s-v*c];
 const local=(X,Z)=>({u:(X-x)*c-(Z-z)*s,v:-(X-x)*s-(Z-z)*c});
 const rect=(u,v,w,d)=>{const [X,,Z]=at(u,0,v);return rectPoly(X,Z,w,d,angle)};
 const part=(u,y,v,w,h,d,col,m=solid,barrier=false)=>{
  box(...at(u,y,v),w,h,d,col,m,angle);
  if(barrier)polyBlock(rect(u,v,w,d),y-h/2,y+h/2)
 };
 const beam=(u,y,v,U,Y,V,w,h,col,m)=>bar(at(u,y,v),at(U,Y,V),w,h,col,m);
 const panel=(txt,u,y,v,w,h,bg=null,ink,reverse=false)=>textPanel(txt,...at(u,y,v),w,h,angle+(reverse?PI:0),bg,ink);
 const left=st.style==='college'?-12.88:-11.4,right=st.style==='college'?5.59:11.4;
 const front=st.style==='shell'?2.81:2.95;
 const begin=gallery?-27:-14;
 Object.assign(st,{x,z,at,local,angle,rect,part,beam,panel,front,left,right,begin});
 if(st.upper)planEscalators(st);
 if(st.link){
  const [X,,Z]=at(st.exit,0,st.link),end=st.style==='central'?st.upper:hillAt(X,Z)+.045;
  st.level=v=>mix(st.upper,end,clamp((v-st.back)/(st.link-st.back),0,1))
 }
}
function inStation(x,z,margin=0){
 for(const st of stops){
  if(abs(x-st.x)>43||abs(z-st.z)>43)continue;
  const {u,v}=st.local(x,z);
  const byHall=u>st.begin-.3-margin&&u<14.3+margin&&v>st.edgeAt(u)-.08-margin&&v<st.back+.2+margin;
  const byLink=st.link&&abs(u-st.exit)<st.width/2+margin&&v>=st.back&&v<st.link+margin;
  if(byHall||byLink||st.forecourt&&abs(u)<=25&&v>=st.back&&v<=35.6)return {st,u,v}
 }
}
function stationFloor(x,z,eye){
 const plaza=transferFloor(x,z,eye);
 if(plaza!==undefined)return plaza;
 const here=inStation(x,z);
 if(!here)return;
 const {st,u,v}=here;
 if(st.forecourt&&v>=st.back)return st.forecourt(u,v);
 if(st.upper&&eye>st.upper+.36){
  if(st.style==='gallery')return;
  if(st.link&&v>=st.back&&v<=st.link&&abs(u-st.exit)<st.width/2+.02)return st.level(v);
  if(v>st.front-.22&&v<st.back+.14&&u>st.left-.12&&u<st.right+.12)return st.upper
 }else if(u>=st.begin&&u<=14&&v>=st.edgeAt(u)){
  const hall=u>=st.left-.19&&u<=st.right+.19;
  if(v<=(hall?st.back+.065:5.73))return platformY
 }
}
function stationBase(st){
 const {at,part,style,left,right,back,front,upper,begin,rect}=st;
 const y=platformY,len=right-left,m=(right+left)/2;
 // Follow the rails at the edge while the building sits on straight foundations.
 const edge=(u,h,v)=>{
  const side=st.trackSide||1;
  const {x,z,angle:a}=trainPose(st.centre+u*side);
  v*=side;
  return [x+v*cos(a),h,z-v*sin(a)]
 };
 const groundStrip=[];
 for(let j=begin;j<=14;j++){
  const b=at(j,y,5.73);
  groundStrip.push([edge(j,y,2.08),b]);
  if(j===14)continue;
  for(const [v,h,w,H,color] of [[2.135,y-.14,.16,.31,ivory],[2.44,y+.022,.235,.036,0xf2bb51],[2.75,y+.01,.035,.02,bronze]])
   bar(edge(j,h,v),edge(j+1,h,v),w,H,color);
  for(const k of [0,.25,.5,.75])bar(edge(j+k,y+.046,2.44),edge(j+k+.105,y+.046,2.44),.174,.016,0xffda72)
 }
 const lip=groundStrip.map(([[x,,z]])=>st.local(x,z));
 st.edgeAt=u=>{
  const i=clamp(floor(u-begin),0,lip.length-2),a=lip[i],b=lip[i+1];
  return mix(a.v,b.v,clamp((u-a.u)/(b.u-a.u),0,1))
 };
 ribbon(groundStrip,0xd4c8b5,paving);
 for(const k of [0,groundStrip.length-1])ribbon(groundStrip[k].map(([x,h,z])=>[[x,h,z],[x,h-.34,z]]),limestone,paving);
 part((begin+14)/2,y-.18,5.58,14-begin,.347,.3,limestone,paving);
 if(style==='gallery')return;
 footprints.push({poly:rect(m,(front+back)/2,len,back-front),col:'#dbc6a2'});
 part(m,y-.184,(5.73+back+.05)/2,len+.4,.368,back+.05-5.73,0xd4c8b5,paving);
 if(style==='forest'){st.top=8.13;return}
 const top=upper+(style==='square'?5.65:style==='central'?4.85:3.92);st.top=top;
 // Continue the paving beyond the door thresholds, conforming to the slope.
 const apron=(u,v,U,V,w)=>{
  const [x,,z]=at(u,0,v),[X,,Z]=at(U,0,V);
  gradePath([x,z],[X,Z],w,0xe1d5bf,paving,.04)
 };
 apron(m,back-.05,m,back+1.61,len+.36);
 if(st.link){
  const end=style==='central'?1.75:6;
  apron(st.exit,st.link-.35,st.exit,st.link+end,st.width)
 }
 // Leave a continuous headroom opening above both inclined tracks.
 if(upper){
  const {u,cut,end,mid,half}=st.es;
  const a=min(u(cut),u(end)),b=max(u(cut),u(end));
  const slab=(l,r,v,V)=>{
   part((l+r)/2,upper-.185,(v+V)/2,r-l,.37,V-v,0xe4d5bd,paving);
   polyBlock(rect((l+r)/2,(V+v)/2,r-l,V-v),upper-.48,upper)
  };
  slab(left-.21,a,front-.24,back+.18);
  slab(b,right+.21,front-.24,back+.18);
  slab(a,b,front-.24,mid-half);
  slab(a,b,mid+half,back+.18)
 }
 polyBlock(rect(m,(front+back)/2,len,back-front),top-.23,top+.32);
 part(m,top-.06,(front+back)/2,len+.66,.22,back-front+.64,ivory);
 const trim=style==='canal'?0x5d3928:st.frame;
 for(let u=left+1.4;u<right;u+=2.85){
  for(let h of upper?[upper-.45,top-.23]:[top-.23]){
   part(u,h,front+1.37,1.96,.09,.23,0xffedbd,lightMat);
   if(!st.es||h>upper||st.es.dir*(u-st.es.start)<st.es.cut-1.04||st.es.dir*(u-st.es.start)>st.es.length+1.04)part(u,h,back-1.05,1.96,.09,.19,0xffedbd,lightMat)
  }
 }
 for(const h of upper?[upper-.32,top-.24]:[top-.24]){
  part(m,h,front-.27,len+.84,.42,.48,trim,metal);
  part(m,h-.19,front-.53,len+.96,.06,.086,cream,trimLight);
  part(m,h+.19,front-.27,len+.89,.067,.62,gilt,metal)
 }
}
// Recessed window walls, deep reveals, covered platform and station-specific roofs.
function stationHall(st){
 const {at,part,beam,panel,angle,upper,back,front,left,right,wall,frame,top,style,exit}=st;
 const y=platformY,m=(left+right)/2,L=right-left,D=back-front,mid=(front+back)/2;
 const modern=style==='shell'||style==='urban',brick=style==='square'||style==='college';
 const accent=style==='canal'?0x6d3322:modern?frame:0xead1a4;
 const stone=brick?masonry:paving;
 const floors=upper?[[y,upper-.45],[upper,top-.18]]:[[y,top-.25]];
 for(const [base,ceiling] of floors){
  const H=ceiling-base,M=(base+ceiling)/2;
  const pier=(u,v,w,d)=>{
   part(u,M,v,w,H,d,style==='square'&&base===y?0xe7dac5:wall,style==='square'&&base===y?solid:stone,true);
   part(u,base+.23,v,w+.11,.46,d+.11,limestone,paving);
   part(u,ceiling-.28,v,w+.16,.23,d+.17,accent);
   part(u,ceiling-.105,v,w+.26,.12,d+.23,accent)
  };
  // Front bays are open at track level and glazed above the platform.
  function bay(a,b,v,open,outer){
   const w=b-a,u=(a+b)/2,sgn=outer?1:-1,h=open?2.64:.46;
   if(outer&&style==='square'&&base===y){
    part(u,M,v,w,H,.26,0xefe1cd,solid,true);
    part(u,base+.18,v-.08,w,.36,.27,0x413632,paving);
    for(const U of [-8.7,8.7]){
     part(U,M+.08,v-.211,2.01,1.45,.08,0x624f3a);
     part(U,M+.08,v-.264,1.84,1.28,.033,0x5e716d);
     part(U,M-.16,v-.29,1.79,.69,.012,0x86725b)
    }
    part(u,ceiling-.28,v-.13,w,.18,.29,ivory);
    for(let x=-10.86;x<=11;x+=2.71){
     part(x,M,v-.147,.241,H,.162,ivory,paving);
     part(x,M+.279,v-.24,.128,1.44,.048,cream,lightMat)
    }
    return
   }
   if(outer&&base===y&&!open&&['college','central','shell'].includes(style)){
    // Back the recessed ground level with stone. The rising lawn is outside.
    part(u,M,v+.07,w,H,.085,style==='college'?0xe9d5b7:ivory,paving);
    const count=Math.ceil(w/2.95);
    for(let j=0;j<count;j++){
     const X=a+(j+.5)*w/count;
     part(X,M,v-.064,w/count-.21,H-.68,.073,style==='college'?0xa19280:0x889b99,glass);
     part(X,M+.61,v-.133,w/count-.16,.055,.075,frame,metal);
     part(X,M,v-.132,.063,H-.66,.072,frame,metal)
    }
   }
   if(!open){
    part(u,base+.25,v,w,.5,.28,wall,stone);
    part(u,base+.5,v,w,.098,.44,accent);
    polyBlock(st.rect(u,v,w,.13),base,ceiling)
   }
   if(H>h){
    part(u,base+(H+h)/2,v,w,H-h,.049,0xc7e2e7,safetyGlass);
    let n=Math.ceil(w/1.44);
    if(a<0&&b>0&&n%2===0)n++;
    for(let i=0;i<=n;i++)part(a+i*w/n,base+(H+h)/2,v,.062,H-h,.103,frame,metal);
    for(let k of [h,H-.68,H])if(!(open&&base===upper&&k===h))part(u,base+k,v,w,.068,.112,frame,metal)
   }
   if(!open)part(u,base+1.11,v+.12*sgn,w,.065,.074,frame,metal)
  }
  const frontPiers=style==='college'?[left,-6.64,-2.14,1.14,right]:style==='central'||style==='square'?[left,-6.87,-2.51,2.51,6.87,right]:[left,-5.7,5.7,right];
  for(let i=1;i<frontPiers.length;i++){
   const a=frontPiers[i-1],b=frontPiers[i];
   if(base===upper)bay(a,b,front,!!st.frontExit&&a<exit&&exit<b,false);
   if(!modern&&style!=='canal'&&style!=='central'&&style!=='college'){
    const radius=(b-a-.56)/2,cy=ceiling-1.12;
    let prev;
    for(let k=0;k<=18;k++){
     const t=k*PI/18,X=(a+b)/2-radius*cos(t),Y=cy+.94*sin(t),point=at(X,Y,front-.18);
     if(prev)bar(prev,point,.35,.23,accent);
     if(k>0&&k<18&&k%2===0)part(X,(Y+ceiling)/2,front-.18,.051,ceiling-Y,.064,frame);
     prev=point
    }
    part((a+b)/2,ceiling-.18,front-.33,.32,.42,.26,ivory)
   }
  }
  for(const u of frontPiers){
   const w=modern?.28:style==='canal'?.32:.53;
   pier(u,front,w,w)
  }
  const doors=base===y?(style==='square'?[]:style==='college'?[-10.61]:[-8.18,8.18]):exit?[exit]:[];
  let start=left;
  for(const u of doors){
   bay(start,u-1.68,back,false,true);
   bay(u-1.68,u+1.68,back,true,true);
   for(const k of [-1.68,1.68])pier(u+k,back,.29,.35);
   start=u+1.68
  }
  bay(start,right,back,false,true);
  for(const u of [left,right]){
   pier(u,back,.46,.48);
   const f=base===y?front+2.45:front;
   const v=(f+back)/2,d=back-f;
   part(u,M,v,.11,H,d,0xb5d9da,safetyGlass,true);
   part(u,base+.33,v,.32,.66,d,wall,stone);
   part(u,base+.65,v,.48,.092,d,accent);
   part(u,ceiling-.52,v,.17,.091,d,frame);
   const n=Math.ceil(d/1.22);
   for(let i=0;i<n;i++)part(u,M,f+i*d/n,.167,H,.1,frame,metal);
   if(base===y)pier(u,f,.4,.42);
   if(style==='canal'||style==='urban'){
    for(let j=0;j<=6;j++)part(u+(u===left?-.18:.18),M+.21,f+j*d/6,.18,H-.56,.1,frame)
   }
  }
  // Recess the seating into the ends, keeping both comb plates accessible.
  for(const side of [-1,1]){
   if(style==='college')continue;
   const x=(side===1?right:left)-side*.73,v=back-1.83;
   polyBlock(st.rect(x,v,.68,2.17),base,base+2.03);
   for(let k=0;k<4;k++)part(x-.24+.155*k,base+.485,v,.129,.073,2.16,0xb06a39,planks);
   for(let k=0;k<3;k++)part(x+side*.243,base+.67+k*.151,v,.061,.128,2.16,0xab5d30,planks);
   for(const a of [-.87,.87]){
    part(x,base+.23,v+a,.48,.46,.105,iron,metal);
    part(x+side*.28,base+.72,v+a,.079,.67,.06,frame);
    part(x,base+.69,v+a,.58,.054,.087,frame)
   }
  }
  for(let v of [front+.61,back-.45])part(m,base+.009,v,L,.016,.085,frame);
  for(const u of [-7.15,-4.25,4.25,7.15])if(u<right){
   const e=st.es,s=e?(u-e.start)*e.dir:0;
   const depth=base===upper&&s>e.cut&&s<e.end?e.mid-e.half-front:D;
   part(u,base+.01,front+depth/2,.069,.012,depth,bronze)
  }
 }
 if(upper){
  for(let side of [-1,1]){
   const v=side===-1?front-.26:back+.26;
   part(m,upper-.03,v,L+.97,.18,.43,accent);
   part(m,upper-.43,v,L+.88,.081,.39,gilt,metal)
  }
  for(const u of [left,right])part(u,upper-.15,mid,.68,.39,D+.8,frame)
 }
 if(style==='central'||style==='college'){
  // Flat roof next to the taller faculty and office buildings.
  part(m,top+.06,mid,L+1.02,.29,D+.8,ivory,paving);
  part(m,top+.24,mid,L+.37,.07,D+.15,0x8c955b,grass)
 }else if(style==='square'){
  part(m,top+.09,mid,L+1.64,.21,D+1.71,accent);
  plazaEntrance(st)
 }else if(style==='canal'){
  // White walls, layered eaves and upturned tile courses echo the water town.
  for(const [a,b,y0,w] of [[left-.96,right+.96,top+.07,D*.5+1.28],[-4,4,top+1.91,D*.5+.18]]){
   for(const side of [-1,1]){
    const tile=(t,r)=>at(mix(a,b,t),y0+1.71*(1-r)**2+.76*abs(t*2-1)**7*r,mid+r*w*side);
    skinGrid(40,10,tile,0x333941,metal);
    for(let i=0;i<40;i++)bar(tile(i/40,1),tile((i+1)/40,1),.25,.22,0x252c32);
    for(let i=0;i<=60;i++)for(let j=0;j<4;j++)bar(tile(i/60,j/4),tile(i/60,(j+1)/4),.044,.049,0x4d5154)
   }
   part((a+b)/2,y0+1.77,mid,b-a+.52,.28,.31,0x30343b)
  }
  part(0,top+1.01,mid,6.41,1.91,D*.87,ivory,paving);
  for(let j of [-1,1])for(let k of [-1,1]){
   const u=j*5.7+k*.83,v=front-.42;
   cyl(...at(u,upper-.98,v),.25,.66,0xbe381d,trimLight);
   part(u,upper-1.32,v,.24,.13,.23,gilt);
   part(u,upper-.61,v,.063,.31,.063,bronze)
  }
 }else if(style==='shell'){
  const roof=(t,r)=>at((t-.5)*(L+2.78),top+.14+1.48*sin(PI*r)+.61*sin(PI*t),front-.97+r*(D+1.92));
  skinGrid(24,18,roof,0xf6f5ed,metal);
  for(let k of [0,1])for(let i=0;i<24;i++){
   bar(roof(i/24,k),roof((i+1)/24,k),.46,.37,ivory);
   bar(roof(k,i/24),roof(k,(i+1)/24),.46,.32,ivory)
  }
  for(let j=0;j<=12;j++)for(let i=0;i<12;i++)bar(roof(j/12,i/12),roof(j/12,(i+1)/12),.09,.098,0xc3d1d3);
  for(let k=0;k<=6;k++)part(m,top-.36-k*.145,front-.2,L+.45,.062,.36,ivory,metal)
 }else{
  for(const side of [-1,1]){
   part(side*9.13,top+.53,mid,4.78,1.24,D+.26,wall,masonry);
   part(side*9.13,top+1.21,mid,5.07,.18,D+.58,frame,metal);
   for(let i=0;i<8;i++)part(side*(7.02+i*.61),top-1.44,front-.26,.1,5.11,.36,0xb46332,metal)
  }
  for(let k=0;k<3;k++)part(0,top+k*.24+.07,mid,14-k*.76,.22,D+.51-k*.42,ivory)
 }
}
function stationSigns(st){
 const {at,part,panel,angle,style,upper,front,back}=st;
 const y=platformY,gallery=style==='gallery',mount=gallery?9.69:(upper||st.top)-.48;
 const v=gallery?3.45:front-.63;
 const u=style==='college'?-4.51:gallery?8.11:4.34;
 const h=gallery?6.67:mount-.76;
 const plate=(U,Y,V,width,height)=>{
  const tone=style==='canal'?0x512c22:0x123a3b;
  part(U,Y,V,width,height,.159,tone);
  for(const s of [-1,1]){
   part(U,Y+s*(height*.5-.042),V-.095,width-.099,.024,.026,gilt,trimLight);
   part(U+s*(width*.5-.06),Y,V-.095,.021,height-.09,.026,gilt,trimLight)
  }
  panel(st.name,U,Y,V-.089,width*.85,height*1.12)
 };
 if(!gallery){
  if(style!=='college')plate(0,(upper||st.top)-.36,front-.69,5.03,1.22);
  if(style!=='square'){
   plate(0,(upper||st.top)-.16,back+.42,4.96,1.14);
   panel(st.name,0,(upper||st.top)-.16,back+.52,4.71,1.24,null,undefined,true)
  }
 }else{
  for(const u of [9.45,-24.74]){
   part(u,4.01,5.13,4.97,2.68,.52,0x6c5c4a,paving,true);
   plate(u,4.46,4.85,4.51,1.19);
   for(let i=-2;i<3;i++)part(u+i*.91,3.38,4.84,.74,.81,.04,0x4c3930,planks);
   for(let k=0;k<4;k++)part(u,y+.48,4.24+.15*k,4.21,.076,.127,0x995835,planks);
   for(let k of [-1,1])part(u+1.8*k,y+.22,4.52,.19,.48,.56,bronze)
  }
 }
 // Double-sided station blade, readable from either end of the platform.
 const mark=gallery?2.85:v+.78;
 for(const side of [-1,1]){
  const [X,Y,Z]=at(u+side*.082,h,mark);
  textPanel(st.name,X,Y,Z,2.04,.58,angle+side*PI/2,'#133639')
 }
 part(u,h,mark,.153,.61,2.09,0x143639);
 for(const k of [-.69,.69])part(u,(h+mount)/2,mark+k,.04,mount-h,.04,bronze);
}
// Route boards share the clockwise stop order and light up the current stop.
function stationBoard(st){
 const {at,part,back,style,angle}=st,idx=stops.indexOf(st);
 const u=style==='gallery'?4.72:style==='college'?2.33:style==='square'?4.05:style==='forest'?-2.19:-4.3;
 const v=style==='gallery'?5.13:style==='forest'?5.17:style==='square'?back-.33:back-.21;
 const cn=document.createElement('canvas');cn.width=1152;cn.height=384;
 const c=cn.getContext('2d');
 const label=(text,x,y,size,tone,align='center')=>{
  c.font='600 '+size+'px "Microsoft YaHei",sans-serif';c.textAlign=align;c.fillStyle=tone;c.fillText(text,x,y)
 };
 c.fillStyle='#f5efe0';c.fillRect(0,0,1152,384);c.fillStyle='#183937';c.fillRect(0,0,1152,98);
 label(st.name,42,68,52,'#ffe1a9','left');label('环 湖 线     /     LAKE  LOOP',1106,60,28,'#f5eddb','right');
 c.lineWidth=12;c.strokeStyle='#b1432e';c.beginPath();c.moveTo(0,215);c.lineTo(1152,215);c.stroke();
 for(let j=0;j<stops.length;j++){
  const current=idx===j,x=(j+.5)*144;
  c.fillStyle='#b1432e';c.beginPath();c.arc(x,215,current?26:17,0,TAU);c.fill();
  c.fillStyle=current?'#ffe0a3':'#fff';c.beginPath();c.arc(x,215,9,0,TAU);c.fill();
  label(stops[j].name,x,177,27,current?'#b1432e':'#143736');
  if(j<7)label('›',x+71,225,35,'#fff')
 }
 label('本站  '+st.name,48,322,32,'#a33426','left');
 label('下一站    '+stops[(idx+1)%stops.length].name+'   →',1103,322,34,'#183937','right');
 const tex=new T.CanvasTexture(cn);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const route=new T.Mesh(quad,new T.MeshBasicMaterial({map:tex}));
 route.scale.set(2.813,.94,1);route.rotation.y=angle;
 route.position.set(...at(u,platformY+1.956,v-.072));scene.add(route);
 part(u,platformY+1.956,v,2.91,1.03,.14,bronze,metal);
 part(u,platformY+2.49,v-.024,3.05,.04,.24,0xffe9c2,lightMat)
}
function stationInterior(st){
 const {at,beam,upper,exit,back,part,style}=st;
 stationBoard(st);
 if(upper&&exit){
  const y=upper+.037,v=style==='gallery'?4.02:back-1.52;
  for(let j=0;j<3;j++){
   const z=st.frontExit?st.front+1.47-j*.49:v+j*.49;
   for(let k of [-1,1])beam(exit+.21*k,y,z+(st.frontExit?.15:-.15),exit,y,z+(st.frontExit?-.028:.028),.065,.014,0xc08e45,metal)
  }
 }
 if(style==='gallery'||style==='college')return;
 for(const base of upper?[platformY,upper]:[platformY]){
  for(const u of [st.left+.66,st.right-.66]){
   const v=back-.53;
   cyl(...at(u,base+.29,v),.316,.58,0xb2956f,paving);
   cyl(...at(u,base+.583,v),.339,.062,gilt,metal);
   cyl(...at(u,base+.618,v),.31,.018,0x473828);
   polyBlock(st.rect(u,v,.5,.5),base,base+2.32);
   for(let i=0;i<12;i++){
    const a=i*2.399,k=i/12,h=.97-.53*k;
    const end=at(u+.53*k*sin(a),base+.61+h,v+.53*k*cos(a));
    const stem=at(u,base+.61,v);
    rod(stem,end,.024,.021,0x415928);
    rod(stem.map((x,j)=>mix(x,end[j],.61)),end,.078,.136,[0x6d8c3a,0x4c7237,0x36623b][i%3],solid,low)
   }
  }
 }
}
for(const st of stops){
 Object.assign(st,stationPlans[st.name]);stationFrame(st);stationBase(st);
 if(st.style==='forest'){forestPlatform(st);stationBoard(st);forestWalk(st);continue}
 if(st.style!=='gallery')stationHall(st);
 if(st.upper)buildEscalators(st);
 stationSigns(st);stationLink(st);stationInterior(st);stationSetting(st)
}
