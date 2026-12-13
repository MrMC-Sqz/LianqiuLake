'use strict';
// Plan-driven facades. Each edge has its own length, exterior normal and bay rhythm.
const stone=[0xe0c59f,0xeadbc4,0xd2b292,0xf1e6d4], brick=[0xbc6349,0xa05039,0x954934,0x9f5c49];
const levels={
 A:[0,2,6,3,4,3,4,3,5,4],B:[0,4,4,4,4,3,3,5,7,4,6,6,5,2,3,3],
 C:[0,5,6,4,5,7,4],D:[0,5,5,6,6,6,6,2,4,4,4,6,5,3,4],
 E:[0,3,3,4,4,4,4,4,3,2,3,4,3],F:[0,4,5,4,4,5,4,5,2,4,5,5,4,4,4],
 G:[0,4,4,5,6,5,3,6,5,6,6,5,6,7,6,3,5,5,5,4,3,5,4,5,2,4],
 H:[0,7,6,2,5,5,2,7]
};
const skin={
 A:' ppppppppp',B:' papbrpbrbabpppb',C:' bpbpbr',D:' pbbapabpbpbbpp',
 E:' bbrbpbbbrpbr',F:' abppbbrfbppabb',G:' brbrppprmbbmraprgbbpapmrp',H:' pbpbrmp'
};
const roofColors={A4:0xa53832,A6:0x80a9ca,A2:0xd8af79,E8:0x804639,E3:0x724537,B5:0x5b5053,B4:0x874232,G13:0xa74d42,F11:0x935344};
function bulk(poly,y,h,tone,mat=solid){
 outline(poly,y+h/2,.24,h,tone,mat);
 shapeFloor(poly,y+h,tone,mat)
}
function rectPoly(x,z,w,d,rot=0){
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w*.5*cos(rot)+v*d*.5*sin(rot),z-u*w*.5*sin(rot)+v*d*.5*cos(rot)])
}
function hip(x,z,w,d,y,h,tone,rot=0){
 const ridge=max(0,(w-d)*.5);
 const point=(u,b,v)=>[x+u*cos(rot)+v*sin(rot),b,z-u*sin(rot)+v*cos(rot)];
 const verts=rectPoly(x,z,w,d,rot).flatMap(([a,b])=>[a,y,b]);
 verts.push(...point(-ridge,y+h,0),...point(ridge,y+h,0));
 surface(verts,[0,4,1,1,4,5,1,5,2,2,5,3,3,5,4,3,4,0],tone);
 if(ridge>0)bar(point(-ridge,y+h,0),point(ridge,y+h,0),.32,.28,tone)
}
function facade(id,poly,base,count,kind,tower=false){
 const [l,t,r,b]=bounds(poly),h=3.95*count,top=base+h;
 const arc=(kind==='a'&&id!=='D6')||['B1','D5','F1'].includes(id),horizontal=kind==='r'||id==='G2',warm=kind==='b',classic=kind==='p'||arc;
 const localColor={G1:0xc36c36,G25:0xecd7ba,G2:0x5b5143,G15:0xf4edef,D5:0xd99546,D6:0xad683f,H4:0xb76743,B1:0xeccfaa,C5:0xa65939};
 const wall=localColor[id]|| (warm?pick(brick):horizontal?0x675343:classic?pick(stone):0x695e52);
 const trim=id==='G2'?0xe5ad53:id==='D5'?0xeebd77:warm?0xf0cfac:horizontal?0xc19c65:classic?0xffefd4:0xddc9ad;
 const skinMat=warm?masonry:solid;
 const glazing=pick([0x36617a,0x384858,0x345065,0x396577]);
 const cap=roofColors[id];
 const deepPiers=['G25','C2','F10','H1','B1','A9','C5','D6'].includes(id);
 polyBlock(poly,(tower?base:ground)-.52,top+1.02);
 if(!tower)footprints.push({poly,col:warm?'#c58361':horizontal?'#9e8b78':classic?'#e2d2b3':'#97a8ac'});
 shapeFloor(poly,top+.04,cap||pick([0x909f6a,0x90a266,0xb5ada1,0xc0b3a1]),cap?solid:grass);
 let longest=0,door;
 for(let i=0;i<poly.length;i++){
  const [x,z]=poly[i],[X,Z]=poly[(i+1)%poly.length];
  const len=hypot(X-x,Z-z);
  if(len<.12)continue;
  const ux=(X-x)/len,uz=(Z-z)/len,ang=-Math.atan2(uz,ux);
  const pos=(u,y,v)=>[x+ux*u+uz*v,y,z+uz*u-ux*v];
  const band=(u,y,v,w,H,D,tone,mat=solid,cast=true)=>box(...pos(u,y,v),w,H,D,tone,mat,ang,cast);
  const line=(y,v,H,D,tone,mat=solid,cast=true)=>band(len/2,y,v,len+.16,H,D,tone,mat,cast);
  // Level floor slabs on a descending site. A basement is partly exposed
  // on the valley side, while the upper doors meet the court on the other.
  if(!tower&&base>ground+.08){
   const drop=base-ground;
   line(ground+drop/2-.08,-.075,drop+.18,.46,classic?0xc0b09a:0x9b8975,paving);
   line(base-.18,.19,.36,.76,trim);
   const bays=max(1,Math.round(len/4.35)),stride=len/bays;
   for(let j=0;j<bays;j++){
    const u=(j+.5)*stride,[X,,Z]=pos(u,0,.35),low=surfaceY(X,Z);
    if(base-low<.56)continue;
    const tall=base-low;
    band(u,base-tall*.5,.194,stride+.05,tall+.49,.17,classic?0xc2b9a4:0x857462,paving);
    if(tall>2.85&&stride>2.45){
     const count=max(1,floor((tall+.45)/3.65));
     for(let f=0;f<count;f++){
      const y=base-.64-f*3.65;
      const depth=min(2.85,y-low-.07);
      if(depth<=.54)break;
      band(u,y-depth/2,.304,stride-.67,depth,.066,0x374955,glass);
      band(u,y-depth/2,.36,.081,depth,.134,iron);
      band(u,y,.423,stride-.3,.158,.39,trim);
      band(u,y-.11,.55,stride-.74,.039,.056,cream,trimLight,false)
     }
    }else if(stride>1){
     band(u,base-.4,.33,stride-.23,.11,.18,trim)
    }
   }
  }
  line(base+h/2,-.14,h,.23,glazing,glass);
  line(base+.24,.032,.48,.61,0x8e8171,paving);
  line(top-.34,.04,.68,.74,wall,skinMat);
  line(top+.19,.01,.35,1.16,trim);
  line(top-.75,.38,.12,.175,cream,trimLight,false);
  line(top+.237,.598,.114,.08,0xffcb7e,trimLight,false);
  if(cap)line(top+.48,-.53,.51,1.46,cap);
  else line(top+.38,-.37,.24,.41,0xbdb4a5);
  for(let k=1;k<count;k++){
   const y=base+k*3.95;
   let strong=k===1||horizontal||k===count-1;
   if(horizontal){
    line(y+.33,.29,.22,1.23,id==='G2'?0xddad46:0xc19861,metal);
    line(y-.28,.24,id==='G2'?.66:.32,.76,id==='G2'?0xc5902a:0x534336);
    line(y+.51,.65,.09,.15,cream,trimLight,false)
   }
   line(y,.02,strong?.75:.39,strong?.56:.19,classic&&strong?trim:wall,skinMat);
   if(strong&&len>4)line(y-.38,.25,.105,horizontal?.98:.34,trim,k===count-1?trimLight:solid,false);
   if(len>7&&!horizontal)line(y-.96,.01,.073,.096,bronze,solid,false)
  }
  const n=max(1,Math.round(len/(arc?4.92:classic?3.65:horizontal?5.1:3.38))),bay=len/n;
  const width=horizontal?.16:warm?.68:classic?.53:.29;
  for(let j=0;j<n;j++){
   const major=j===0||j%3===0;
   band(j*bay,base+h/2,.1,width*(major?1.34:1),h,.62,wall,skinMat);
   if(major&&len>3){
    band(j*bay,base+1.97,.16,width+.39,3.94,.84,classic?trim:wall);
    band(j*bay,base+3.96,.16,width+.59,.27,1.06,trim);
    band(j*bay,base+h/2,.43,.08,h-.2,.06,trim,trimLight,false)
   }
   if(deepPiers&&bay>2.8){
    band(j*bay,base+h*.48,.485,.48,h*.96,id==='C5'?1.25:1,trim);
    band(j*bay,base+h*.52,.994,.067,h*.87,.037,cream,trimLight,false)
   }
   if(id==='H1'||id==='B1'||id==='C2'||id==='G1'){
    const size=id==='B1'?.58:.42;
    band(j*bay,base+h*.49,.72,size,h*.97,.77,trim);
    band(j*bay,base+1.04,1.1,size*.8,.161,.13,gilt,trimLight)
   }
   if(id==='D5'&&bay>2.21){
    band(j*bay,base+2.18,.37,.39,4.19,.8,ivory);
    band(j*bay,base+h-3.73,.28,.23,6.3,.69,0x632c21)
   }
   if(bay<2.25)continue;
   if(['G15','H1','A9','B11','C2'].includes(id)){
    for(let u of [.24,.76])band((j+u)*bay,base+h*.5,.32,.18,h,.76,trim)
   }
   band((j+.5)*bay,base+h/2,.01,.075,h,.145,0x383c3b,solid,false);
   if(bay>3.4)for(let k of [.20,.80])band((j+k)*bay,base+h/2,.01,.065,h,.17,trim,solid,false);
   if(arc&&bay>3){
    const radius=(bay-width)/2,ey=top-.96-radius;
    const at=k=>pos((j+.5)*bay-radius*cos(k*PI/12),ey+sin(k*PI/12)*radius,.42);
    for(let k=0;k<12;k++)bar(at(k),at(k+1),.52,.46,trim,solid,false);
    band(j*bay,base+(ey-base)/2,.42,.76,ey-base,.39,trim)
   }
  }
  if(len>longest){longest=len;door=band}
 }
 if(longest>13&&!tower){
  const mid=longest*.5;
  door(mid,base+3.48,1.25,7.66,.24,3.25,bronze);
  door(mid,base+3.35,2.81,7.62,.106,.12,cream,trimLight);
  for(let u of [-3.24,3.24])door(mid+u,base+1.72,2.48,.145,3.44,.145,bronze)
 }
 if(!tower&&base<ground+.09&&min(b-t,r-l)>16)shade((l+r)/2,base+.02,(t+b)/2,(r-l)*1.32,(b-t)*1.39);
 return top
}
function roofDetails(id,p,y){
 const [l,t,r,b]=bounds(p),cx=(l+r)/2,cz=(t+b)/2;

 if(id==='D5'){
  const tier=[[604,547],[631,547],[631,563],[583.5,564],[584.7,558],[588,553],[593,549],[598,547.5]];
  bulk(tier,y,3.31,0x466580,lakeGlass);outline(tier,y+3.36,.8,.28,0xe0a956);
  for(let i=0;i<tier.length;i++){
   const [x,z]=tier[i],[a,b]=tier[(i+1)%tier.length],n=Math.ceil(hypot(x-a,z-b)/1.88);
   for(let k=0;k<n;k++)box(mix(x,a,k/n),y+1.63,mix(z,b,k/n),.16,3.3,.28,0xab7941)
  }
  shapeFloor(tier,y+3.48,0x677842,grass);return
 }
 if(id==='A5'){
  box(1122,y+.38,318,29,.55,12,0xe7ded4);
  for(let x of [1110,1118,1126,1134])box(x,y+.71,318,.16,.23,11.9,0xaaaa9f);
  return
 }
 if(id==='B2'){
  const lawn=[[1267,561],[1272.5,550.5],[1299.5,550.5],[1308,567],[1302,569.5],[1299,562.5],[1278,562.5],[1276.5,567]];
  bulk(lawn,y+.08,.39,ivory);shapeFloor(lawn,y+.51,0x6a863f,grass);
  return
 }
 if(id==='A6'){
  hip(1072,304,43,14,y+.46,2.39,0x96bedb);
  for(let X of [1058,1086])hip(X,X===1058?319:322,X===1058?21:27,13.5,y+.52,2.06,0x83b2da,PI/2)
 }
 if(id==='A3'||id==='A7'||id==='A8'||id==='B15'){
  const boxes={
   A3:[[1184,382.5,17,12],[1184,411.5,16,9],[1191.5,398,8,12]],
   A7:[[1022,320,30,15]],A8:[[989,359,13,16],[1001,382,13,31,-.60]],
   B15:[[1474,668,18,31],[1474,702,18,33],[1491,710,7,24]]
  };
  for(const [x,z,w,d,a=0] of boxes[id]){
   const pad=rectPoly(x,z,w,d,a);
   bulk(pad,y,.51,ivory);
   box(x,y+.56,z,w-.43,.19,d-.49,0x73904d,grass,a);
   if(id!=='A3')for(let k=-1;k<=1;k++){
    const u=(w-.8)*k/3;
    box(x+u*cos(a),y+.83,z-u*sin(a),w/3-.54,.48,d-1.45,0x4a6172,metal,a);
    for(let j=-2;j<=2;j++){
     const v=(d-1.65)*j/5;
     box(x+u*cos(a)+v*sin(a),y+1.1,z-u*sin(a)+v*cos(a),w/3-.47,.08,.12,0x96a7a8,solid,a)
    }
   }
  }
  return
 }
 if(id==='A4'){hip(1174,316,41,14,y+.42,2.7,0x9e352e);hip(1187.5,332,23,14,y+.42,2.42,0xab3936,PI/2);hip(1181.5,348,24,12,y+.42,1.87,0x98312f);box(1162.5,y+.65,303.5,15,.4,11,0xe6d9c9)}
 if(id==='B5'){hip(1149,669,32,12,y+.4,2.4,0x6e5a54);hip(1177,664,26,14,y+.4,2.9,0x695247,.18)}
 if(id==='G15'){
  const hex=f=>p.map(([x,z])=>[mix(cx,x,f),mix(cz,z,f)]);
  bulk(hex(.84),y,.57,ivory);bulk(hex(.59),y+.57,.58,0x637e8c,glass);
  for(let [x,z] of hex(.59))rod([x,y+1.19,z],[cx,y+1.22,cz],.22,.22,ivory);
  outline(hex(.58),y+1.23,.39,.19,ivory);return
 }
 if(id==='F11')hip(293.5,374,49,26,y+.47,5.5,0x90402b);
 if(id==='E8'){
  hip(167,720,49,15,y+.47,3.75,0x774031,-PI/4);hip(195,718,44,14,y+.47,3.7,0x88432f,PI/4)
 }
 if(id==='E3')hip(248.5,618.5,40,16,y+.48,3.4,0x6a4335,-PI/4);
 if(roofColors[id])return;
 // A roof unit must be fully on its own wing, clear of the courtyard void.
 const first=p.findIndex(([x,z],i)=>hypot(x-p[(i+1)%p.length][0],z-p[(i+1)%p.length][1])>13);
 if(first<0)return;
 const [a,c]=p[first],[u,v]=p[(first+1)%p.length],angle=-Math.atan2(v-c,u-a);
 const x=(a+u)/2+sin(angle)*6,z=(c+v)/2+cos(angle)*6;
 if(rectPoly(x,z,11,6,angle).every(([X,Z])=>contains(p,X,Z))){
  box(x,y+.68,z,10,1.27,5,0xaca799,solid,angle);
  for(let i=-1;i<=1;i++){
   const X=x+2.97*i*cos(angle),Z=z-2.97*i*sin(angle);
   box(X,y+1.35,Z,2.71,.19,3.88,0x435a6e,metal,angle)
  }
 }
}
function buildCampus(){
 const crowns={
  G2:[712,456,32,21,6,'r'],G8:[770,413,24,19,5,'m'],G18:[512,305,14,15,4,'m'],
  B7:[1205,696,15,17,3,'b'],B10:[1371,618,14,13,3,'r'],C2:[917.5,695,15,32,4,'b'],
  D8:[562,643,18,18,5,'p'],D11:[607,697,32,13,2,'m'],H7:[960,488,23,16,2,'r'],
  F3:[196,415,25,18,2,'b'],C4:[1017,643,34,21,2,'m'],A9:[1032,349.55,12,12,6,'p']
 };
 for(const [id,poly] of Object.entries(plots)){
  if(['H6','A1','G24','F8','H3','B13'].includes(id))continue;
  if(id==='A2'){
   const y=facade(id,rectPoly(1119.5,358,77,24),summitY,6,'p');
   hip(1119.5,358,78,25,y+.47,4.2,0xdab78c);
   // A shallow central roof well with individual skylights behind the hipped eaves.
   const well=rectPoly(1119.5,358,54,5.52);
   bulk(well,y+3.34,1.38,0xccaa88);shapeFloor(well,y+4.74,0xcebcaa);
   outline(well,y+4.84,.31,.3,0xf5ebd8);
   for(let k=-3;k<=3;k++){
    const X=1119.5+7.2*k;
    box(X,y+4.98,358,2.74,.56,4.1,0xdad7ce);
    box(X+.51,y+5.32,358,1.03,.16,3.65,0x586e79,metal)
   }
   for(let x=1083;x<=1156;x+=1.75)for(let s of [-1,1]){
    const r=min(12.18,x-1080.5,1158.5-x);
    if(r>1)bar([x,y+.62,358+s*12.39],[x,y+.62+r*.335,358+s*(12.39-r)],.036,.058,0xcba070,solid,false)
   }
   for(const x of [1088.5,1151]){
    const Y=facade('wing',rectPoly(x,386.75,14,33.38),summitY,x===1151?3:5,'p');
    box(x,Y+.36,386,9,.48,21,0xe6d8c2)
   }
   continue
  }
  const group=id[0],num=Number(id.slice(1)),base=siteLevel[id];
  if(id==='A9'){
   const upper=[[1024,343],[1064,343],[1064,367],[1036,367],[1036,356],[1024,356]];
   const y=facade(id,upper,base,4,'p');
   const lower=facade(id,[[1036,367.2],[1049,367.2],[1049,384],[1064,384],[1064,398],[1036,398]],base,3,'p');
   box(1048,y+.41,355,16,.63,13,0x64853d,grass);
   for(let X of [1041,1060])box(X,y+.36,355,6,.65,20,0x993e35);
   box(1049.5,lower+.36,391,23,.59,10,0xe1cab2);
   const [x,z,w,d,f,k]=crowns[id];clockTower(x,z,facade(id,rectPoly(x,z,w,d),y+.07,f,k,true));continue
  }
  const y=facade(id,poly,base,levels[group][num],skin[group][num]||'m');
  if(crowns[id]){
   const [x,z,w,d,f,k]=crowns[id];
   const plan=rectPoly(x,z,w,d);
   const top=facade(id,plan,y+.06,f,k,true);
   roofDetails(id,plan,top)
  }else roofDetails(id,poly,y)
 }
}
function clockTower(x,z,y){
 box(x,y+1.86,z,12.35,4.4,12.35,ivory);
 for(let s=0;s<4;s++){
  const a=s*PI/2,dx=sin(a),dz=cos(a);
  function at(u,v,r){return [x+dz*u+dx*r,y+1.9+v,z-dx*u+dz*r]}
  rod(at(0,0,6.17),at(0,0,6.34),1.94,1.94,bronze,solid,cylinder);
  rod(at(0,0,6.34),at(0,0,6.4),1.71,1.71,cream,lightMat,cylinder);
  for(let k=0;k<12;k++)rod(at(sin(k*PI/6)*1.31,cos(k*PI/6)*1.31,6.45),at(sin(k*PI/6)*1.56,cos(k*PI/6)*1.56,6.45),.13,.12,bronze);
  for(let [u,v] of [[-.81,.44],[1.05,.73]])rod(at(0,0,6.52),at(u,v,6.52),.12,.12,iron)
 }
 box(x,y+4.2,z,13.28,.32,13.28,bronze);
 box(x,y+4.42,z,12.8,.14,12.8,cream,trimLight);
 box(x,y+4.76,z,11.7,.53,11.7,ivory)
}
function arcade(){
 const left=1084,n=11,span=6.7,x=left+n*span/2,z=444.6;
 footprints.push({poly:plots.A1,col:'#cbc6ae'});
 // The roof garden sits above the panoramic dining room, with the train a level below.
 // Split each layer at its own opening to keep the path through the gallery clear.
 const galleryLayer=(y,w,h,d,tone,m)=>{
  const left=x-w/2,right=x+w/2,back=z-5.1-d/2,front=back+d;
  const {west,east,north,south}=galleryOpening;
  const a=y>14?galleryOpening.roofWest:west;
  const piece=(l,r,b,f)=>{
   box((l+r)/2,y,(b+f)/2,r-l,h,f-b,tone,m);
   block((l+r)/2,(b+f)/2,r-l,f-b,y-h*.5-.03,y+h*.5)
  };
  piece(left,a,back,front);piece(east,right,back,front);
  piece(a,east,back,north);piece(a,east,south,front)
 };
 galleryLayer(10.12,84,.67,13.2,ivory,paving);
 galleryLayer(12.32,83,4.05,12.94,0x648690,lakeGlass);
 galleryLayer(hillY-.15,84,.48,13.2,ivory,paving);
 for(let i=0;i<=56;i++)box(x-41.5+i*83/56,12.38,z+1.39,.052,4.05,.09,0x79878a,metal);
 for(let y of [10.34,hillY-.38])box(x,y,z+1.45,83.2,.14,.21,0x655442);
 box(x,10.5,z+1.43,82,.071,.14,cream,trimLight);
 for(let s of [-1,1])for(let k=0;k<=8;k++)box(x+s*41.53,12.38,z+1.39-k*1.57,.07,4.06,.048,slate);
 for(let [a,b] of [[[1079,445.6],[1162.7,445.6]],[[1079,445.6],[1079,434.4]],[[1162.7,445.6],[1162.7,434.4]]]){
  const A=[a[0],hillY+.42,a[1]],B=[b[0],hillY+.42,b[1]];
  bar(A,B,.51,.68,ivory);edgeRail(a,b,hillY+.76,.52,bronze,2.1)
 }
 for(let i=0;i<=n;i++){
  const a=left+i*span;
  box(a,5.36,z,.92,8,1.62,ivory);
  block(a,z,1,1.65,0,10.5);
  box(a,2.6,z,1.22,.58,1.95,limestone);
  box(a,6.3,z,1.12,.27,1.85,0xdbc4a3);
  if(i===n)break;
  const rows=[];
  for(let j=0;j<=20;j++){
   const t=j*PI/20,ax=a+span/2-(span-.91)*.5*cos(t),ay=6.4+3.07*sin(t);
   rows.push([[ax,ay,z+.804],[ax,10.02,z+.804]]);
   if(j>0)bar(rows[j-1][0],[ax,ay,z+.804],.48,.25,0xf7eddb)
  }
  ribbon(rows,ivory,solid)
 }
 box(x,9.84,z+.9,77,.11,.14,cream,trimLight);
 for(let a of [left-2.2,left+n*span+2.2]){
  box(a,6.3,z,4,7.85,1.6,ivory);
  block(a,z,4,1.7,0,11)
 }
 box(x,9.96,z+1.63,83,.077,.12,cream,trimLight);
 // Recessed platform wall behind the arcade, inside the retaining wall return.
 box(x,6.28,433.56,84,7.78,.23,0x5e5851,paving);
 box(x,3.02,433.72,84,1.14,.25,0x494641);
 box(x,8.62,433.78,84,.093,.27,cream,trimLight);
 block(x,433.63,84,.37,0,9.9);
 for(let j=0;j<11;j++){
  const u=left+span*(j+.5);
  box(u,5.63,433.74,5.37,4.02,.12,0x242e35,glass);
  box(u,9.74,437.53,4.9,.094,.35,cream,lightMat);
  for(let k of [-2,-1,0,1,2])box(u+1.32*k,5.68,433.86,.1,4.11,.119,0x735132);
  if(j%3===1)box(u,4.46,433.86,3.5,.073,.08,cream,trimLight)
 }
}
// The folded, multi-peak canopy is separate from the plaza's brick blocks.
function plazaHall(){
 const p=plots.F8;
 footprints.push({poly:p,col:'#fff4dd'});polyBlock(p,0,16);
 outline(p,ground+.16,.48,.32,0xc6b291,paving);
 // The folded roof is carried out to the front glass rather than peaking over a flat box.
 const front=[[319,379],[336,391],[354,390],[371,389],[387,388],[400,361]];
 const back=[[324,358],[337,356],[352,354],[369,352],[381,350],[400,361]];
 for(let i=0;i<5;i++){
  const [x,z]=front[i],[X,Z]=front[i+1];
  const a=[x,11.94,z],b=[X,11.94,Z],peak=[mix(x,X,.5),16.24+(i%2)*.73,mix(z,Z,.5)];
  const c=[back[i][0],15.21,back[i][1]],d=[back[i+1][0],15.21,back[i+1][1]];
  surface([...a,...peak,...c,...b,...d],[0,1,2,1,4,2,1,3,4],0xf1f1ef,metal);
  const contour=k=>[mix(x,X,k),mix(11.94,peak[1],1-abs(k*2-1)),mix(z,Z,k)];
  skinGrid(2,1,(u,v)=>{const p=contour(u);return [p[0],mix(ground,p[1],v),p[2]]},0x38536e,lakeGlass);
  for(let j=0;j<9;j++){
   const q=contour(j/9);
   rod([q[0],ground,q[2]],q,j?.095:.38,j?.095:.38,j?0xb9c5cc:ivory)
  }
  for(let h of [5.76,9.4])bar([x,h,z],[X,h,Z],.11,.086,0x655849);
  for(const B of [a,b]){
   bar(peak,B,.62,.56,ivory);bar(peak,[B[0],B[1]-.48,B[2]],.24,.11,cream,trimLight)
  }
  for(const [A,B] of i===0?[[a,c],[c,d]]:[[c,d]]){
   bar(A,B,.22,.24,ivory);
   ribbon([[A,[A[0],ground,A[2]]],[B,[B[0],ground,B[2]]]],0x5a7888,lakeGlass);
   for(let k=0;k<=8;k++)rod([mix(A[0],B[0],k/8),ground,mix(A[2],B[2],k/8)],[mix(A[0],B[0],k/8),mix(A[1],B[1],k/8),mix(A[2],B[2],k/8)],.11,.11,ivory)
  }
 }
}
function quay(){
 beanHall();
 // Faceted glass lanterns and a copper dome on the axial buildings.
 for(const [X,Z,R,Y] of [[948,535,8.6,siteLevel.H4+19.86],[742,567,7.35,siteLevel.D3+23.89],[725,311,6.1,siteLevel.G14+23.73]]){
  cyl(X,Y+.45,Z,R,.89,ivory);
  stamp(dome,lakeGlass,0x466676,X,Y+.65,Z,R*.94,R*.72,R*.94);
  for(let i=0;i<20;i++){
   const a=i*PI/10;
   seam(t=>[X+R*.95*cos(a)*cos(t*PI*.5),Y+.66+R*.728*sin(t*PI*.5),Z+R*.95*sin(a)*cos(t*PI*.5)],12,.067,0xd1bf97)
  }
  cyl(X,Y+R*.84,Z,.12,2.45,gilt)
 }
}
buildCampus();arcade();pavilion();plazaHall();quay();

// Western waterside halls, the low island cluster and roof structures.
function waterfront(){
 // Island pavilions, a belvedere and the taller pale arcaded hall.
 for(let [x,z,w,d,a] of [[374,533,37,10,.72],[386,549,40,11,.72],[397,564,32,9,.72],[410,518,22,10,-.78]]){
  const tower=x===374;
  const p=rectPoly(x,z,w,d,a),y=facade('garden',p,ground,tower?3:2,'p');
  hip(x,z,w+.8,d+.7,y+.35,2.87,tower?0xc8b693:0x9f4534,a);
  for(let side of [-1,1])for(let j=-5;j<=5;j++){
   const u=j*w/11,X=x+u*cos(a)+side*(d/2+.89)*sin(a),Z=z-u*sin(a)+side*(d/2+.89)*cos(a);
   cyl(X,ground+(y-ground)/2,Z,.259,y-ground,ivory);
   box(X,y-.17,Z,w/11+.01,.57,1.32,ivory,solid,a)
  }
  if(tower){
   facade('spire',rectPoly(x,z,8,8,a),y,2,'a',true);
   hip(x,z,9,9,y+8.16,2.8,0x937954,a);
   cyl(x,y+11.34,z,1.36,2.1,ivory);
   rod([x,y+12,z],[x,y+21,z],.82,.82,0x92723a,metal,new T.ConeGeometry(1,1,12));
   ball(x,y+21.29,z,.37,.48,.37,gilt,metal)
  }
 }
 // Sloping glass lanterns mark the academic courtyard.
 for(let [x,z,r] of [[663,629,7.3],[679,631,7.5],[670,646,6.8],[701,653,5.5]]){
  let hex=Array.from({length:8},(_,i)=>[x+cos(i*PI/4)*r,z+sin(i*PI/4)*r]);
  facade('lantern',hex,bayY,2,'m');
  for(let i=0;i<8;i++){
   const [a,b]=hex[i],[c,d]=hex[(i+1)%8];
   surface([a,bayY+8.33,b,c,bayY+8.33,d,x,bayY+10.6,z],[0,1,2],i%2?0xe8d3a7:0x7191a6,metal)
  }
 }
 // Roof gardens and inset lanterns vary with the length and orientation of each wing.
 for(let [id,p] of Object.entries(plots)){
  if(id[0]==='A'||['B2','B13','D5','H3','F8','G24','H6','G15','B15','G2','F3','H7','G8','G18','D8','C4','C2','B10','B7','D11'].includes(id)||roofColors[id])continue;
  const height=siteLevel[id]+levels[id[0]][+id.slice(1)]*3.95;
  let placed=[];
  p.forEach(([x,z],i)=>{
   const [X,Z]=p[(i+1)%p.length],L=hypot(X-x,Z-z);
   if(L<18)return;
   const a=-Math.atan2(Z-z,X-x),w=min(L*.63,24),cx=(x+X)/2+7.8*sin(a),cz=(z+Z)/2+7.8*cos(a);
   if(placed.some(([u,v])=>hypot(cx-u,cz-v)<w*.65))return;
   if(!rectPoly(cx,cz,w+3,11,a).every(([u,v])=>contains(p,u,v)))return;
   placed.push([cx,cz]);
   if(id[0]==='E'||id[0]==='F'&&i%2){
    hip(cx,cz,w+3,11,height+.23,2.31,0x6c564b,a);return
   }
   const panel=(u,v,h,W,D,H,c,mat=solid)=>box(cx+u*cos(a)+v*sin(a),height+h,cz-u*sin(a)+v*cos(a),W,H,D,c,mat,a);
   panel(0,0,.6,w,8,1.06,0xb9b5a7);
   if(i%3===0){
    panel(0,0,1.25,w-.8,7.15,.4,0x8f9a7b,grass);
    for(let j=-1;j<=1;j++)panel(j*w*.25,0,1.63,w*.24,5,.55,0x547481,glass)
   }else{
    panel(0,0,1.45,w-.9,6.64,1,0x819092,metal);
    for(let j=1;j<w-1;j+=.81)panel(j-w*.5,0,2,.183,6.23,.11,0x414f57)
   }
  })
 }
}
waterfront();

// A planted service roof and low linear skylights frame the south-east garden.
function eastCourt(){
 const p=[[1333,719],[1457,719],[1457,724],[1333,724]];
 const y=facade('garden',p,ground,1,'b');
 for(let k=0;k<15;k++){
  const x=1338+k*7.85;
  box(x,y+.36,721.5,7.21,.56,4,0x72874c,grass);
  box(x,y+.86,721.5,6.32,.48,1.63,0x9cadb1,metal)
 }
 for(const [x,z,w,d,a] of [[1438,664,15,3.3,.84],[1421,661,16,3.1,.87],[1374,687,13,2.35,.75]]){
  const pad=rectPoly(x,z,w,d,a);
  const sill=padLevel(pad)+.48;
  polyBlock(pad,0,sill+.45);bulk(pad,ground,sill-ground,ivory);
  box(x,sill+.15,z,w-.49,.33,d-.26,0x344f60,glass,a)
 }
}
eastCourt();

// Sloped terraces, projecting white balconies and the two-storey glass pavilion at H3.
function riverHouse(){
 const x=858.6,z=543.9,a=-.703;
 const at=(u,y,v)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)];
 const slab=(u,y,v,W,H,D,color,mat)=>box(...at(u,y,v),W,H,D,color,mat,a);
 const plan=rectPoly(x,z,34.6,9.27,a);
 footprints.push({poly:plan,col:'#e9d3ad'});polyBlock(plan,0,10.7);
 slab(0,1.2,0,35.6,2.41,10,0x988f7f,paving);
 slab(0,6.4,-.9,30.8,7.6,6.82,0x4b6d79,lakeGlass);
 slab(.48,6.29,1,7.7,7.64,4.94,0x9b503d,masonry);
 slab(0,2.44,.45,36,.44,10.79,ivory);
 slab(-4.6,6.24,-.24,23.84,.41,9.84,ivory);
 slab(6.75,10.19,0,19.51,.39,9.99,ivory);
 slab(-8.75,10.19,-.61,11.52,.38,8.05,ivory);
 for(let i=-14;i<=14;i++)if(abs(i)>4)slab(i,6.41,2.56,.057,7.57,.114,iron);
 for(let j=0;j<20;j++){
  const q=-9-j*.34,h=2.68+j*.171;
  slab(q,h,4.26,.352,.32,1.7,0xd0c29b,paving)
 }
 bar(at(-9,2.81,5.2),at(-15.75,6.14,5.2),.29,.51,ivory);
 bar(at(-9,3.88,5.2),at(-15.75,7.21,5.2),.061,.061,iron);
 for(let h of [2.58,6.41,10.39])slab(0,h,3.95,30,.058,.07,cream,trimLight);
}
// The D7 entrance faces the western island. A planted rise wraps a glazed barrel vault.
function gardenVault(){
 const x=485,z=583,a=.797,w=21.4;
 const at=(u,y,v)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)];
 const plan=rectPoly(x,z,2*w,18,a);
 footprints.push({poly:plan,col:'#b1c7bb'});polyBlock(plan,0,12.33);
 const arch=(u,v)=>at(u,3.12+9.15*(1-(u/w)**2),v);
 skinGrid(48,6,(f,r)=>arch((2*f-1)*w,-9+18*r),0x81904f,grass);
 for(let v of [-9,9]){
  skinGrid(48,1,(f,h)=>{const u=(2*f-1)*w;return at(u,mix(2.41,arch(u,v)[1],h),v)},0x345e73,lakeGlass);
  for(let j=0;j<48;j++){
   const u=(j/24-1)*w,U=u+w/24,p=arch(u,v);
   bar(p,arch(U,v),1.53,.72,ivory);
   if(!(j%2))rod(at(u,ground,v),p,.081,.147,0x929999,metal)
  }
  bar(at(-18,5.49,v),at(18,5.49,v),.1,.14,0x93a4aa,metal)
 }
 for(let j=-3;j<=3;j++)bar(arch(j*3,-5.7),arch(j*3,5.7),1.45,.25,0x648897,lakeGlass)
}
// The forest station hall is made from offset rows of steep lantern roofs.
function forestHall(){
 const ridges=[[282,629],[294,632],[306,634.5],[318,636],[330,637],[342,639],[318,648],[330,649]];
 for(const [x,z] of ridges){
  const plan=rectPoly(x,z,11.98,12.13,-.15);
  footprints.push({poly:plan,col:'#a26a4d'});polyBlock(plan,0,19);
  bulk(plan,ground,10.34,0x8b4430,masonry);
  for(let s of [-1,1]){
   const at=(u,y,v)=>[x+u*cos(.15)-v*sin(.15),y,z+u*sin(.15)+v*cos(.15)];
   const peak=[x,18.4,z],q=at(0,16.71,6.09*s);
   const p=at(-6,12.91,6.09*s),r=at(6,12.91,6.09*s);
   surface([...p,...q,...peak,...r],[0,1,2,1,2,3],0x475061,metal);
   surface([...p,...q,...r],[0,1,2],0x9b4c2b,masonry);
   const v=6.23*s;
   for(let j=-3;j<=3;j++){
    const u=j*1.48,y=15.88-abs(u)*.63;
    bar(at(u-.64,8.3,v),at(u+.64,8.3,v),.16,10.55-abs(u)*.52,0x34434f,lakeGlass);
    rod(at(u,ground,v+.12*s),at(u,y,v+.12*s),.114,.119,0xc07a4c)
   }
   for(const pt of [p,r]){
    rod([pt[0],ground,pt[2]],pt,.47,.52,0xab6b44);
    bar(pt,q,.55,.51,0xc07c41);bar(pt,peak,.19,.22,0x7b7774)
   }
   const l=at(s*6,12.91,6.09),h=at(s*6,12.91,-6.09);
   surface([...l,...h,...peak],[0,1,2],0x364553,metal)
  }
  box(x,18.08,z,2.67,1.56,2.67,0x476474,lakeGlass,-.15);
  hip(x,z,3.43,3.43,18.8,1.33,0x36414d,-.15)
 }
}
riverHouse();gardenVault();forestHall();


// Three separate ranges enclose the garden east of the canal.
// Leave passages under the slender gallery roofs between the entrances.
function waterTownCourt(){
 const west=[[1254,582],[1265,567],[1281,579],[1269,594]];
 const south=[[1277,596],[1287,585],[1295,590],[1300,586],[1313,601],[1306,613],[1295,609],[1290,613]];
 const y=facade('B2 west',west,bayY,5,'p');
 const h=facade('B2 south',south,bayY,4,'b');
 const strip=(p,c)=>{
  const a=p[0],b=p[1];
  bar([a[0],bayY+4.58,a[1]],[b[0],bayY+4.58,b[1]],4.19,.53,c);
  for(const s of [-1,1]){
   const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
   const pt=(f,Y)=>[mix(a[0],b[0],f)-1.72*s*sin(ang),Y,mix(a[1],b[1],f)+1.72*s*cos(ang)];
   for(let i=1;i<3;i++){
    const [X,,Z]=pt(i/3,4.64),base=surfaceY(X,Z),H=bayY+4.5-base;
    box(X,base+H/2,Z,.34,H+.25,.34,ivory);block(X,Z,.34,.34,base,bayY+4.46)
   }
   bar(pt(0,bayY+4.27),pt(1,bayY+4.27),.14,.15,bronze)
  }
 };
 strip([[1271,565],[1268,571]],ivory);
 strip([[1308,587],[1304,594]],ivory);
 strip([[1273,587],[1281,594]],ivory);
 box(1267.5,y+.51,580.58,15,.93,14,0xc7beae,solid,.93);
 for(let i=-3;i<=3;i++)box(1267.5+i*1.14,y+1.11,580.58-i*1.54,1.43,.36,11,0x768791,metal,.93);
 for(let [x,z,w,d,a] of [[1291,599.6,18,10,-.67],[1304,599.6,9,9,-.84]]){
  box(x,h+.29,z,w,.43,d,ivory,solid,a);
  box(x,h+.58,z,w-1,.23,d-1,0x6d874d,grass,a)
 }
 gradePatch(Array.from({length:40},(_,i)=>[1289+14*cos(i*TAU/40),578.85+14*sin(i*TAU/40)]),0xe4d6c2,paving,.072);
 const p=Array.from({length:40},(_,i)=>{
  const a=i*TAU/40,r=6.47+1.47*cos(4*a+.24);
  return [1289+r*cos(a),578.85+r*sin(a)]
 });
 shapeFloor(p,bayY+.24,0x557533,grass);outline(p,bayY+.21,.39,.31,ivory);
 cyl(1289,bayY+.28,578.85,2.69,.29,0xceac69,paving);
 for(const [a,b,w] of [[[1289,578],[1304,565],3],[[1298,599],[1334,623],4],[[1248,546],[1266,559],4],[[1241,579],[1254,583],4],[[1264,603],[1289,578],4],[[1233,607],[1298,658],5],[[1217,622],[1275,675],4],[[1195,653],[1242,604],4]]){
  path(a,b,w,0xdfd1bb,paving,2.461)
 }
}
waterTownCourt();
