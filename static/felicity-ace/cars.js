import * as T from './three.module.min.js';

// The 3,965 units and 574 electrics are from Panama MA R-013-2022-DIAM §3.2.
// Model names follow the ImportInfo lines transcribed by Carscoops, 5 April
// 2022. Those lines do not resolve every vehicle. Counts here are *scene*
// allocations. Factory-only Porsches and unmatched units use proxy shapes.
// Dimensions and wheelbases are representative of the respective variants.
const type = (name,count,length,width,height,base,profile,face,representative=false,electric=false) =>
  ({name,count,length,width,height,base,profile,face,representative,electric});
export const models = [
 type('Lamborghini Aventador Ultimae',15,4.868,2.098,1.136,2.70,'wedge','aventador'),
 type('Lamborghini Huracán',20,4.520,1.933,1.165,2.62,'huracan','aventador'),
 type('Lamborghini Urus',50,5.112,2.016,1.638,3.00,'sportSUV','urus'),
 type('Honda Prelude SiR · 1996',1,4.520,1.750,1.315,2.585,'prelude','prelude'),
 type('Volkswagen ID.4',197,4.584,1.852,1.640,2.766,'ev','vwEV',false,true),
 type('Porsche 718 Boxster GTS 4.0',1,4.391,1.801,1.262,2.475,'spyder','porsche'),
 type('Bentley Continental GT',38,4.850,1.966,1.405,2.851,'gt','bentley'),
 type('Audi e-tron GT',1,4.989,1.964,1.414,2.900,'fastback','audi',false,true),
 type('Porsche 718 Spyder',1,4.430,1.801,1.258,2.475,'spyder','porsche'),
 type('Audi Q3',418,4.485,1.856,1.585,2.68,'suv','audi'),
 type('Volkswagen Golf',199,4.284,1.789,1.456,2.636,'hatch','vw'),
 type('Porsche Taycan',115,4.963,1.966,1.395,2.9,'taycan','taycan',true,true),
 type('Bentley Continental GTC',49,4.850,1.964,1.399,2.851,'gtc','bentley'),
 type('Bentley Flying Spur',25,5.316,1.978,1.484,3.194,'limo','bentley'),
 type('Bentley Bentayga',77,5.125,1.998,1.728,2.995,'suv','bentley'),
 type('Audi A5 Cabriolet',84,4.697,1.846,1.384,2.765,'gtc','audi'),
 type('Audi A5 Coupé',33,4.697,1.846,1.371,2.764,'gt','audi'),
 type('Audi A5 Sportback',147,4.757,1.843,1.386,2.824,'fastback','audi'),
 type('Audi e-tron',91,4.901,1.935,1.616,2.928,'suv','audi',false,true),
 type('Audi e-tron Sportback',30,4.901,1.935,1.616,2.928,'sportSUV','audi',false,true),
 type('Audi Q2',1,4.208,1.794,1.508,2.6,'suv','audi'),
 type('Audi Q3 Sportback',23,4.500,1.843,1.567,2.680,'sportSUV','audi'),
 type('Audi TT',7,4.191,1.832,1.353,2.505,'round','audi'),
 type('Audi TT Roadster',1,4.191,1.832,1.355,2.505,'spyder','audi'),
 type('Porsche Cayenne · 2015',1,4.855,1.939,1.705,2.895,'suv','porsche'),
 type('Porsche Cayenne',355,4.918,1.983,1.696,2.895,'suv','porsche',true),
 type('Porsche Macan',321,4.726,1.922,1.621,2.807,'sportSUV','porsche',true),
 type('Porsche Panamera',153,5.049,1.937,1.423,2.950,'fastback','porsche',true),
 type('Porsche · sports coupé',170,4.519,1.852,1.298,2.450,'round','porsche',true),
 type('Volkswagen Caddy',47,4.5,1.855,1.832,2.755,'van','vw'),
 type('Volkswagen Transporter T6',116,4.904,1.904,1.99,3.0,'van','vw'),
 type('Volkswagen Jetta · 2017',1,4.659,1.778,1.453,2.651,'sedan','vw'),
 type('Volkswagen Taigo',1,4.266,1.757,1.515,2.554,'sportSUV','vw'),
 type('BMW 750i · 2007',1,5.039,1.902,1.491,2.990,'limo','bmw'),
 type('Ford Mustang · 2015',1,4.784,1.916,1.381,2.720,'mustang','mustang'),
 type('Kia Soul · 2014',1,4.14,1.8,1.6,2.57,'box','compact'),
 type('Land Rover Santana · 1977',1,4.445,1.68,2.06,2.769,'land','land'),
 type('MINI Countryman · 2019',1,4.299,1.822,1.557,2.67,'box','mini'),
 type('Nissan Versa Note · 2018',1,4.15,1.695,1.536,2.60,'hatch','compact'),
 type('SEAT Ateca',3,4.381,1.841,1.615,2.638,'suv','compact'),
 type('Fendt tractor',12,4.8,2.35,2.98,2.76,'tractor','fendt'),
 type('MAN TGM 18.250',1,7.50,2.50,3.20,4.05,'truck','man'),
 type('Audi · electric crossover',140,4.90,1.93,1.63,2.93,'ev','audi',true,true),
 type('Audi · crossover',484,4.48,1.85,1.58,2.68,'suv','audi',true),
 type('Audi · fastback',484,4.76,1.84,1.39,2.8,'fastback','audi',true),
 type('Unidentified vehicle',46,4.59,1.82,1.46,2.72,'sedan','compact',true)
];

// Longitudinal stations as fractions of length. The belt and hood are 
// fractions of height. Wheel radius is in metres.
const profiles = {
//       glazing      roof end,glass end  belt, hood, radius, axle offset, roof width
 wedge:  [-.271,-.023,.098,.325,.69,.455,.355,.020,.700],
 huracan:[-.250,-.022,.135,.356,.684,.465,.343,.020,.719],
 sportSUV:[-.213,-.04,.195,.431,.67,.579,.382,0,.757],
 prelude:[-.169,-.005,.177,.289,.626,.538,.305,.008,.755],
 ev:     [-.261,-.075,.268,.458,.646,.553,.372,-.009,.774],
 spyder: [-.218,-.044,.092,.230,.661,.505,.338,.017,.716],
 gt:     [-.152,.008,.146,.349,.668,.561,.356,-.009,.745],
 gtc:    [-.152,.008,.159,.299,.655,.548,.356,-.009,.743],
 fastback:[-.192,-.027,.148,.379,.662,.532,.348,-.012,.749],
 taycan: [-.208,-.034,.118,.361,.647,.49,.352,-.010,.743],
 suv:    [-.218,-.052,.268,.436,.654,.591,.368,-.01,.783],
 hatch:  [-.222,-.039,.308,.461,.634,.558,.323,-.012,.773],
 limo:   [-.18,-.034,.195,.335,.656,.577,.362,-.018,.759],
 round:  [-.214,-.036,.084,.368,.637,.464,.338,.005,.721],
 van:    [-.327,-.167,.402,.484,.593,.508,.343,-.010,.855],
 sedan:  [-.204,-.034,.163,.327,.644,.554,.321,-.01,.771],
 mustang:[-.135,.025,.140,.372,.67,.586,.354,-.013,.746],
 box:    [-.23,-.098,.305,.456,.645,.565,.344,-.015,.807],
 land:   [-.16,-.121,.425,.480,.626,.614,.386,-.011,.888],
 tractor:[-.10,-.041,.234,.293,.534,.517,.681,-.002,.668],
 truck:  [-.481,-.404,-.26,-.254,.584,.518,.508,-.018,.880]
};

function dimensions(m) {
 const L=m.length, W=m.width/2,H=m.height;
 const [a,b,c,d,bl,hh,r,off,rw]=profiles[m.profile];
 return {L,W,H,A:a*L,B:b*L,C:c*L,D:d*L,bl:bl*H,hh:hh*H,r,rw,
   front:off*L-m.base/2,rear:off*L+m.base/2,
   soft:['gtc','spyder'].includes(m.profile),supercar:m.face==='aventador',
   coupe:['gt','prelude','gtc','round','spyder','mustang','wedge','huracan'].includes(m.profile)};
}
export function anchor(modelIndex,spot) {
 const {L,W,H,A,B,C,D,bl,hh,r,front}=dimensions(models[modelIndex]);
 switch (spot) {
  case 'roof':return {x:0,y:H,z:(B+C)/2};
  case 'window':return {x:.855*W,y:bl+(H-bl)*.4,z:(A+B)/4+.06*L};
  case 'seat':return {x:.418*W,y:bl-.035,z:B+.064*L};
  case 'tire':return {x:.995*W,y:r,z:front};
  case 'trunk':return {x:0,y:bl+.025,z:.5*(D+.48*L)};
  default:return {x:.31*W,y:.605*hh+.395*bl+.012,z:-.325*L+.35*A};
 }
}

// Indexed strips form curved, smooth metal panels, with separate sharp 
// normals along the hard folds. Coloured trim shares the paint draw call.
const PAINT=-1,BLACK=0x14181b,STEEL=0x879293,CHROME=0xd4d7cc,GLASS=0x293d45,
  RUBBER=0x222526,DARK=0x353c3e,LAMP=0xd5e4de,TAIL=0xb12216,SEAT=0x464644;
const palette=new Map();
function material(code) {
 if(!palette.has(code)){
  const c = new T.Color(code<0?0xffffff:code);
  palette.set(code, [c.r,c.g,c.b,code<0?1:code===GLASS?2:code===CHROME||code===LAMP||code===STEEL?3:0]);
 }
 return palette.get(code);
}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const TAU=Math.PI*2;
class Panels {
 constructor(){this.p=[];this.c=[];this.i=[]}
 v(c,p){this.p.push(...p);this.c.push(...material(c));return this.p.length/3-1}
 grid(c,rows) {
  let prev;
  for (const row of rows){
   const cur=row.map(p=>this.v(c,p));
   if(prev)for(let k=1;k<cur.length;k++)this.i.push(prev[k-1],prev[k],cur[k],cur[k],cur[k-1],prev[k-1]);
   prev=cur;
  }
 }
 q(c,a,b,d,e){this.grid(c,[[a,b],[e,d]])}
 tri(c,a,b,d){this.i.push(this.v(c,a),this.v(c,b),this.v(c,d))}
 box(c,x,y,z,w,h,d,lean=0) {
  const ring=(v)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y+v*h/2,z+j*d/2+lean*v]);
  const a=ring(-1),b=ring(1);
  this.q(c,...a); this.q(c,...b);
  for(let n=0;n<4;n++){let j=(n+1)%4;this.q(c,a[n],a[j],b[j],b[n])}
 }
 bar(c,a,b,w) {
  let dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
  let right=new T.Vector3(0,1,0);if(Math.abs(dir.y)>.9)right.set(1,0,0);
  right.cross(dir).normalize().multiplyScalar(w*.5);
  let up=new T.Vector3().crossVectors(dir,right);
  let outline=p=>[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>[p[0]+right.x*i+up.x*j,p[1]+right.y*i+up.y*j,p[2]+right.z*i+up.z*j]);
  this.grid(c,[outline(a),outline(b)]);
 }
 disk(c,x,y,z,w,h,n=12,depth=0){
  let ring=[];
  for(let i=0;i<n;i++){let t=TAU*i/n;ring.push(this.v(c,[x+w*Math.cos(t),y+h*Math.sin(t),z+depth*Math.sin(t)]))}
  for(let i=2;i<n;i++)this.i.push(ring[0],ring[i-1],ring[i]);
 }
 geometry(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
  g.setAttribute('finish',new T.Float32BufferAttribute(this.c,4));
  g.setIndex(this.i);g.computeVertexNormals();return g;
 }
}

function wheel(g,level,W,z,r,s,tractor=false,wide=false) {
 const detail=level===2,n=detail?22:level===1?10:7;
 const t=(tractor?.235:wide?.136:.11);
 const edge=W-.003, x=(a)=>s*(edge-a);
 const point=(a,d,theta)=>[x(a),r*(1+d*Math.cos(theta)),z+d*r*Math.sin(theta)];
 function shell(c,profile) {
  g.grid(c,profile.map(([a,d])=>Array.from({length:n+1},(_,k)=>point(a,d,TAU*k/n))));
 }
 if(!level){
  shell(RUBBER, [[t*1.65,.99],[0,.99],[0,.61]]);
  shell(STEEL,[[.002,.61],[.002,0]]);
  return;
 }
 const inner=tractor?.48:.705;
 shell(RUBBER, detail?[[2*t,.86],[1.84*t,.98],[1.6*t,1],[.35*t,1],[.06*t,.955],[0,.864],[.008,inner]]:[[1.8*t,1],[0,1],[.004,inner]]);
 shell(DARK,[[.007,inner],[.02,0]]);
 const spokes=tractor?6:wide?5:7;
 if(!detail) {
  shell(tractor?0x922714:STEEL,[[.003,inner],[.002,.22]]);
  return;
 }
 shell(CHROME, [[.014,inner],[.005,inner+.006],[.002,inner-.035],[.041,inner-.035]]);
 if(tractor){
  shell(0x992d21,[[0,.44],[-.016,.26],[-.058,.16],[0,0]]);
  for(let i=0;i<n;i++) {
   let a=TAU*i/n;
   g.q(RUBBER,point(.01,.95,a),point(.25,1.04,a+.08),point(.25,1.04,a+.21),point(0,.95,a+.11));
  }
 }else{
  shell(STEEL,[[.017,.50],[.017,.22]]);
  shell(BLACK,[[.015,.4],[.012,.38]]);
  g.box(0x943124,x(.012),r,z-.43*r,.024,.185,.054);
 }
 for(let i=0;i<spokes;i++){
  const a=TAU*i/spokes;
  if(!tractor){
   for(const k of (wide?[1,-1]:[1])){
    let b=a+k*(wide?.137:.055);
    g.q(STEEL,point(-.001,.145,a-.28),point(-.001,.145,a+.22),point(0,.675,b+.063),point(.003,.675,b-.071));
    g.q(CHROME,point(-.002,.145,a-.26),point(-.003,.145,a-.16),point(-.002,.68,b-.034),point(-.002,.68,b-.073));
   }
  }
  g.tri(CHROME,point(-.008,.123,a-.13),point(-.008,.123,a+.13),point(-.008,.188,a));
 }
 shell(tractor?DARK:STEEL,[[-.003,.162],[-.006,.115],[-.006,0]]);
 if(!tractor)shell(BLACK,[[-.008,.086],[-.008,0]]);
}

// Far deck proxies fit the same wheelbase and roof line, but skip minor
// trim, arches, interiors and fractured glazing.
function proxy(g,m,d){
 const {L,W,H,A,B,C,D,bl,hh,r,rw,front,rear}=d;
 const lo=d.supercar?.115:.16;
 const ring=(z,w,y)=>[[-w*.94,lo,z],[-w,y-.06,z],[0,y,z],[w,y-.06,z],[w*.94,lo,z]];
 const a=ring(-L*.499,W*.862,hh),b=ring(A,W,bl),c=ring(D,W,bl+.03),e=ring(L*.498,W*.913,bl-.016);
 g.grid(PAINT,[a,b,c,e]);g.q(PAINT,a[0],a[1],a[3],a[4]);g.q(PAINT,e[0],e[1],e[3],e[4]);
 const roof=(z)=>[[-W*rw,H-.02,z],[W*rw,H-.02,z]];
 const f=roof(B),k=roof(C);
 g.grid(GLASS,[[b[1],b[3]],f]);g.grid(GLASS,[k,[c[1],c[3]]]);g.grid(d.soft?BLACK:PAINT,[f,k]);
 for(const s of [-1,1]){
  g.q(GLASS,[s*W,bl-.06,A],[s*W*rw,H-.02,B],[s*W*rw,H-.02,C],[s*W,bl-.03,D]);
  for(const z of [front,rear])wheel(g,0,W,z,r,s);
  const x=s*W*.66;
  g.q(LAMP,[x-.16,hh-.078,-L*.501],[x+.16,hh-.078,-L*.501],[x+.16,hh-.158,-L*.501],[x-.16,hh-.158,-L*.501]);
  g.q(TAIL,[x-.17,bl-.08,L*.501],[x+.17,bl-.08,L*.501],[x+.17,bl-.165,L*.501],[x-.17,bl-.165,L*.501]);
 }
 g.q(BLACK,[-W*.6,lo,-L*.501],[W*.6,lo,-L*.501],[W*.6,lo+.21,-L*.501],[-W*.6,lo+.21,-L*.501]);
}

// The lower side uses the actual wheel arcs as panel boundaries, leaving
// open wheel wells. Large flared rear shoulders distinguish the sports cars.
function passenger(g,m,d,level) {
 const {L,W,H,A,B,C,D,bl,hh,r,rw,front,rear,soft,supercar,coupe}=d;
 const detail=level===2,low=supercar||m.profile==='spyder'||m.profile==='round',
  tall=H>1.55,van=m.profile==='van',porsche=m.face==='porsche'||m.face==='taycan',
  bentley=m.face==='bentley',wide=low||bentley||m.face==='urus';
 const nose=-L*.498,tail=L*.498,lo=low?.115:tall?.190:.143;
 const arch=r+(tall?.058:.036);
 const belt=z=>{
  if(z<A)return hh+(bl-hh)*Math.pow(Math.max(0,(z-nose)/(A-nose)),.76);
  return bl+.052*(z-A)/(tail-A) - .064*Math.max(0,(z-.451*L)/(.047*L));
 };
 const width=z=>W*(.986-(supercar?.151:.128)*Math.pow(Math.max(0,(-z/L-.394)/.104),1.86)
   -.089*Math.pow(Math.max(0,(z/L-.414)/.084),1.7)
   +.014*Math.cos((z-front)/(rear-front)*TAU));
 const shoulder=z=>Math.max(belt(z)-.016,r+Math.sqrt(Math.max(0,arch*arch-Math.min((z-front)**2,(z-rear)**2)))+.054);
 const zs=[nose,nose+.046,nose+.132,nose+.233,tail-.156,tail-.24];
 const notch=new Map();
 for(const hub of [front,rear]){
  const n=detail?12:6,ang=Math.PI*.5;
  for(let side of [-1,1]){const edge=hub+side*(arch+.006);zs.push(edge);notch.set(edge,lo)}
  for(let k=0;k<=n;k++){
   let t=-ang+2*ang*k/n,z=hub+arch*Math.sin(t);
   if(z<nose||z>tail)continue;
   zs.push(z);notch.set(z,r+arch*Math.cos(t));
  }
 }
 zs.push(A,(A+D)*.5,D,tail-.047,tail);
 const Z=Array.from(new Set(zs)).sort((a,b)=>a-b);
 function bottom(z){
  if(notch.has(z))return notch.get(z);
  const diff=Math.min(Math.abs(z-front),Math.abs(z-rear));
  return diff<arch-.002?r+Math.sqrt(arch*arch-diff*diff):lo;
 }
 // Caps use five to nine longitudinal control points across each width.
 function cap(z) {
  let w=width(z),h=belt(z),f=shoulder(z);
  return [[-w*.982,f-.022,z],[-w*.888,f+.017,z],[-w*.651,h+.018,z],[0,h+.033,z],
   [w*.651,h+.018,z],[w*.888,f+.017,z],[w*.982,f-.022,z]];
 }
 for(const s of [-1,1]) {
  const panel=z=>{
   let w=s*width(z),h=shoulder(z),b=bottom(z);
   const dip=Math.min(1,Math.max(0,(z-front-arch)*2),Math.max(0,(rear-arch-z)*2));
   return [[w*(.974-.032*dip),b,z],[w*(.993-.016*dip),b+(h-b)*.191,z],
    [w*(.996-.021*dip),b+(h-b)*.686,z],[w,b+(h-b)*.831,z],
    [w*.996,b+(h-b)*.858,z],[w*.982,h-.022,z]];
  };
  g.grid(PAINT,Z.map(panel));
  for (const hub of [front,rear]) {
   const cut=Z.filter(z=>Math.abs(z-hub)<arch+.0061);
   const inner=cut.map(z=>[[width(z)*.974*s,bottom(z),z],[s*W*.689,bottom(z),z]]);
   if(inner.length>1)g.grid(BLACK,inner);
   if(detail&&inner.length>1){
    const lip=inner.map(([p])=>[p,[p[0]+s*.008,p[1]+.014*(p[1]-r)/arch,p[2]+.014*(p[2]-hub)/arch]]);
    g.grid(tall?BLACK:PAINT,lip);
   }
   wheel(g,level,W,hub,r,s,false,wide);
  }
  const sillA=front+arch,sillB=rear-arch;
  g.box(tall||low?BLACK:PAINT,s*W*.95,lo+.032,(sillA+sillB)*.5,.073,.092,sillB-sillA);
  // Upper shoulder ledge between door skin and window seal.
  g.grid(PAINT,Z.filter(z=>z>=A&&z<=D).map(z=>[[s*width(z)*.982,shoulder(z)-.022,z],[s*width(z)*.892,shoulder(z)+.017,z],[s*width(z)*.897,belt(z)+.013,z]]));
 }
 g.box(BLACK,0,lo+.036,0,W*1.63,.085,L*.946);
 g.grid(PAINT,Z.filter(z=>z<=A).map(cap));
 g.grid(PAINT,Z.filter(z=>z>=D).map(cap));
 for (const z of [nose,tail]) {
  const sign=Math.sign(z), top=cap(z),w=width(z);
  g.grid(PAINT,[top,top.map(([x,y])=>[x*1.015,y-.082,z+sign*.007]),top.map(([x,y])=>[x*1.01,lo+.082,z]),top.map(([x])=>[x*.99,lo,z-sign*.035])]);
  g.box(BLACK,0,lo+.012,z-sign*.085,w*1.99,.052,.198);
 }
 const ply=H-.045;
 const rim=(z,h,w,bend=0)=>[[-w,h,z],[-w*.82,h+.027,z+bend*.55],[0,h+.045,z+bend],[w*.82,h+.027,z+bend*.55],[w,h,z]];
 const f=rim(A,bl+.012,width(A)*.897,-.07),u=rim(B,ply-.029,W*rw,-.046);
 const v=rim(C,ply-.023,W*rw,.033),k=rim(D,belt(D)+.013,width(D)*.897,.065);
 g.grid(soft?RUBBER:PAINT,[u,rim((B+C)*.5,ply,W*(rw+.013)),v]);
 // Panes can be fractured. Small radial triangles leave openings onto seats.
 const pane=(a,b,c,e,broken)=>{
  if(!broken||!detail){g.q(GLASS,a,b,c,e);return}
  let centre=mix(mix(a,c,.48),mix(b,e,.54),.5);
  const edge=[a,b,c,e,a];
  for(let i=0;i<4;i++){
   let last=edge[i],next=edge[i+1];
   const p=mix(last,next,.44),q=mix(last,next,.71);
   g.tri(GLASS,last,p,mix(last,centre,.27+(i%3)*.125));
   g.tri(GLASS,p,q,mix(q,centre,.112+(i%2)*.201));
   g.tri(GLASS,q,next,mix(next,centre,.395));
  }
 };
 if(detail&&m.face!=='land'){
  g.grid(GLASS,[[f[0],f[1]],[u[0],u[1]]]);g.grid(GLASS,[[f[3],f[4]],[u[3],u[4]]]);
  pane(f[1],u[1],u[3],f[3],true);
 }else g.grid(GLASS,[f,u]);
 g.grid(soft?RUBBER:GLASS,[v,k]);
 if(detail&&soft){
  const pp=(i,t)=>mix(v[i],k[i],t).map((a,j)=>j===1?a+.011:a);
  g.q(GLASS,pp(1,.17),pp(3,.17),pp(3,.73),pp(1,.73));
 }
 for(const s of [-1,1]) {
  const j=s<0?0:4;
  const a=f[j],b=u[j],c=v[j],e=k[j];
  const cut=mix(c,e,coupe?.74:.84),tailP=mix(a,e,coupe?.814:.887);
  const bp=mix(a,e,coupe?.622:.43),tp=mix(b,c,coupe?.825:.416);
  pane(a,b,tp,bp,true);
  pane(bp,tp,cut,tailP,s===1);
  g.tri(soft?RUBBER:PAINT,tailP,cut,e);
  g.tri(GLASS,tp,c,cut);
  g.tri(soft?RUBBER:PAINT,c,cut,tailP);
  g.bar(PAINT,a,b,supercar?.064:.079);
  g.bar(soft?RUBBER:PAINT,c,e,van?.118:.095);
  g.bar(soft?RUBBER:PAINT,c,tailP,van?.092:.074);
  g.bar(BLACK,bp,tp,coupe?.042:.076);
  g.bar(soft?RUBBER:PAINT,b,c,.051);
  g.bar(bentley?CHROME:BLACK,a,e,.034);
  const mirrorBase=mix(a,b,.18);
  g.bar(BLACK,mirrorBase,[W*1.028*s,bl+.152,mirrorBase[2]+.079],.039);
  g.box(PAINT,W*1.027*s,bl+.163,mirrorBase[2]+.085,.183,.09,.107,.026);
  if(!detail)continue;
  g.box(STEEL,W*1.03*s,bl+.165,mirrorBase[2]+.141,.138,.059,.011);
  if(tall&&!supercar&&!van)g.bar(DARK,[s*W*(rw-.046),ply+.052,B+.052],[s*W*(rw-.046),ply+.052,C-.052],.036);
  const crease=(z,h)=>[s*(width(z)*1.002),h,z];
  const lineZ=[front+arch+.014,bp[2],rear-arch-.012];
  for(let i=0;i<lineZ.length;i++){
   let z=lineZ[i];if(coupe&&i===1)continue;
   let high=crease(z,belt(z)-.024),mid=crease(z,belt(z)-.157),ls=crease(z,lo+.145);
   g.bar(BLACK,high,mid,.011);g.bar(BLACK,mid,ls,.012);
   if(i>0){
    g.box(BLACK,s*width(z)*1.003,belt(z)-.104,z-.134,.018,.036,.158);
    g.box(bentley?CHROME:PAINT,s*width(z)*1.017,belt(z)-.101,z-.134,.027,.023,.131);
   }
  }
  g.bar(DARK,crease(front+arch+.028,lo+.124),crease(rear-arch-.028,lo+.124),.012);
  if(supercar||m.profile==='spyder') {
   const x=s*W*1.008,z=rear-arch;
   g.q(BLACK,[x,lo+.097,z-.454],[x,lo+.084,z-.075],[x,bl-.028,z+.048],[x,bl-.172,z-.178]);
   g.bar(PAINT,[x,lo+.086,z-.45],[x,bl-.143,z-.171],.041);
  }
 }
 if(detail){
  cabin(g,m,d);
  // Pressed hood seams and the boot-lid seam continue around the fenders.
  for(const s of [-1,1]){
   const pt=z=>[s*width(z)*.651,belt(z)+.021,z];
   const frontZ=Z.filter(z=>z<=A+.01);
   for(let j=1;j<frontZ.length;j++)g.bar(DARK,pt(frontZ[j-1]),pt(frontZ[j]),.006);
   if(!supercar&&D<tail-.11)g.bar(DARK,pt(D),pt(tail),.007);
  }
  g.bar(BLACK,[-W*.529,belt(tail)+.027,tail-.046],[W*.529,belt(tail)+.027,tail-.046],.013);
  if(!coupe&&H>1.55){
   g.box(PAINT,0,H-.051,C+.034,W*1.508,.046,.183);
   g.box(TAIL,0,H-.056,C+.126,.446,.016,.006);
  }
  if(supercar){
   g.box(PAINT,0,bl+.063,tail-.117,W*1.526,.054,.233,.021);
   g.box(BLACK,0,bl+.045,tail-.047,W*1.32,.031,.129);
   for(let j=1;j<=6;j++){
    const t=j/7;
    const a=mix(v[0],k[0],t),b=mix(v[4],k[4],t);
    g.bar(RUBBER,[a[0],a[1]+.047,a[2]],[b[0],b[1]+.047,b[2]],.063);
   }
  }
  if(m.profile==='prelude'){
   for(let s of [-1,1])g.box(PAINT,s*.51,bl+.109,tail-.19,.042,.163,.104);
   g.box(PAINT,0,bl+.189,tail-.166,W*1.88,.038,.176);
  }
 }
 fascia(g,m,d,nose,tail,lo,detail);
}

function cabin(g,m,d){
 const {L,W,H,A,B,C,D,bl,hh,r,rw,front,rear,soft,supercar,coupe}=d;
 const mid=B+L*.064;
 // The silver, right-hand-drive Prelude was described by its owner as
 // silver over red in The Drive, 28 April 2022.
 const upholstery=m.profile==='prelude'?0x983229:SEAT;
 g.box(DARK,0,bl-.09,A+.134,W*1.76,.165,.30,.042);
 g.box(BLACK,0,bl-.14,mid,W*.25,.26,.69);
 g.bar(STEEL,[0,bl-.035,mid-.158],[0,bl+.022,mid-.196],.023);
 g.box(RUBBER,0,bl+.035,mid-.196,.058,.056,.067);
 g.box(RUBBER,0,.291,.1,W*1.81,.092,L*.398);
 for(const s of [-1,1]){
  const x=s*W*.427;
  g.box(upholstery,x,bl-.254,mid,.434,.117,.417);
  g.box(upholstery,x,bl-.074,mid+.172,.395,.48,.088,.061);
  for(const k of [-1,1]){
   g.box(DARK,x+k*.193,bl-.071,mid+.119,.068,.465,.143,.07);
   g.bar(STEEL,[x+.066*k,bl+.164,mid+.231],[x+.066*k,bl+.237,mid+.24],.012);
  }
  g.box(m.profile==='prelude'?upholstery:RUBBER,x,bl+.227,mid+.229,.249,.129,.114,.01);
  g.box(DARK,s*W*.852,bl-.161,(A+D)*.5,.084,.307,D-A-.136);
 }
 if(!coupe)g.box(SEAT,0,bl-.093,C-.05,W*1.37,.472,.163,.088);
 const swX=W*.423*(m.profile==='prelude'?1:-1);
 let a;
 for(let i=0;i<=14;i++){
  const t=TAU*i/14;
  const pt=[swX+.164*Math.cos(t),bl+.143*Math.sin(t),A+.43-.074*Math.sin(t)];
  if(i)g.bar(RUBBER,a,pt,.025);
  if(i%5===0)g.bar(DARK,pt,[swX,bl,A+.43],.04);
  a=pt;
 }
 g.box(BLACK,swX,bl,A+.427,.108,.089,.057);
 g.box(BLACK,0,H-.175,B+.033,.209,.071,.036);
 g.bar(RUBBER,[0,H-.165,B+.033],[0,H-.058,B+.049],.019);
 // Wiper arms left hanging at the windscreen sill
 for(const x of [-.42,.24])g.bar(BLACK,[x-.26,bl+.055,A-.063],[x+.21,bl+.088,A-.041],.013);
}

function fascia(g,m,d,nose,tail,lo,detail){
 const {L,W,H,A,B,C,D,bl,hh,r,rw,front,rear,soft,supercar,coupe}=d;
 const urn=m.face==='urus',lamb=supercar||urn,bent=m.face==='bentley',
  round=m.face==='porsche'||m.face==='mini'||m.face==='land',
  audi=m.face==='audi',vw=m.face==='vw'||m.face==='vwEV',
  strip=m.face==='taycan'||m.face==='vwEV'||m.face==='porsche';
 const f=nose-.014,t=tail+.014,h=hh-.108;
 // End elevations, expressed as normalized coordinates across each fascia.
 const stripFace=(col,x0,x1,y0,x2,x3,y1,z)=>{
  const n=Math.max(1,Math.ceil(Math.abs(x0-x1)/.213));
  const row=(start,end,y)=>Array.from({length:n+1},(_,i)=>[W*(start+(end-start)*i/n),y,z+Math.sign(z)*.006]);
  g.grid(col,[row(x0,x1,y0),row(x2,x3,y1)]);
 };
 const mask=(col,x1,y1,x2,y2,z)=>stripFace(col,x1,x2,y1,x1,x2,y2,z);
 const vent=(col,x,y,w,height,z,squeeze=.073)=>{
  const sl=x-w+squeeze,sr=x+w-squeeze,l=x-w,r=x+w,cy=y+height*.31;
  stripFace(col,sl,sr,y+height,l,r,cy,z);
  stripFace(col,l,r,cy,sl,sr,y-height,z);
 };
 if(lamb){
  vent(BLACK,0,(lo+hh)*.5-.025,.39,(hh-lo)*.298,f);
  if(urn)vent(BLACK,0,h-.136,.514,.194,f-.004);
 }else if(bent||audi||m.face==='mustang'||m.face==='land'){
  const bound=bent?.346:.491,grheight=(hh-lo)*(bent?.59:.802),gy=hh-.067-grheight/2;
  vent(bent||audi?CHROME:STEEL,0,gy,bound,grheight/2,f,bent?.021:.092);
  vent(BLACK,0,gy,bound-.022,grheight/2-.021,f-.003,bent?.018:.087);
  if(detail){
   if(bent)for(let j=-10;j<=10;j++)mask(STEEL,.029*j-.004,gy-grheight*.446,.029*j+.004,gy+grheight*.435,f-.009);
   else for(let j=-3;j<=3;j++)mask(DARK,-bound+.073,gy+grheight*.117*j,bound-.073,gy+grheight*.117*j+.013,f-.009);
   if(audi)for(let j=0;j<4;j++){
    g.disk(CHROME,(j-1.5)*.064,gy+grheight*.18,f-.035,.046,.039,12);
    g.disk(BLACK,(j-1.5)*.064,gy+grheight*.18,f-.037,.038,.03,12);
   }
  }
 }else{
  vent(BLACK,0,lo+.139,.521,.096,f-.004);
  if(!round)mask(m.face==='vwEV'?DARK:BLACK,-.474,h-.05,.474,h+.031,f);
  if(m.face==='bmw'){
   for(let s of [-1,1]){
    vent(STEEL,s*.147,h-.054,.138,.143,f-.006,.026);
    vent(BLACK,s*.147,h-.054,.118,.123,f-.009,.021);
   }
  }
  if(vw){
   g.disk(CHROME,0,h,f-.019,.065,.065);
   g.disk(BLACK,0,h,f-.024,.055,.055);
   for(let s of [-1,1]){
    g.bar(CHROME,[s*.025,h+.05,f-.026],[0,h-.006,f-.026],.011);
    g.bar(CHROME,[s*.053,h+.017,f-.026],[s*.022,h-.041,f-.026],.009);
    g.bar(CHROME,[s*.022,h-.041,f-.026],[0,h-.011,f-.026],.009);
   }
  }
 }
 // Lower bumper with recesses, reflector lenses and a ribbed diffuser.
 const fasciaY=lo+(supercar?.184:.138);
 vent(BLACK,0,lo+.064,supercar?.857:.786,supercar?.165:.109,t+.004,.096);
 if(supercar){
  vent(BLACK,0,lo+.342,.865,.141,t+.012,.118);
  mask(BLACK,-.717,bl-.158,.717,bl-.054,t+.006);
 }
 if(detail){
  if(supercar||m.face==='porsche'||m.face==='urus')for(let i=-3;i<=3;i++)g.box(DARK,i*.136,lo+.061,t+.025,.018,.128,.083,-.028);
  for(const s of [-1,1])mask(TAIL,s*.646,fasciaY,s*.791,fasciaY+.027,t+.009);
 }
 mask(BLACK,-.24,bl-.305,.24,bl-.161,t);
 mask(STEEL,-.207,bl-.279,.207,bl-.182,t+.015);
 if(strip||lamb)mask(lamb?BLACK:TAIL,-.722,bl-.126,.722,bl-.09,t+.003);
 if(strip&&detail)mask(0xe95935,-.715,bl-.112,.715,bl-.104,t+.005);
 for (const s of [-1,1]){
  if(bent||round){
   const rad=bent?.109:.122,x=W*s*(bent?.527:.651),dy=bent?h-.056:h+.003;
   g.disk(BLACK,x,dy,f-.018,rad+.013,rad+.016,16,.037);
   g.disk(LAMP,x,dy,f-.023,rad,rad,16,.037);
   if(detail) {
    g.disk(STEEL,x,dy,f-.026,rad*.754,rad*.761,16,.037*.761);
    g.disk(GLASS,x,dy,f-.029,rad*.47,rad*.471,12,.037*.471);
    g.disk(CHROME,x+.021,dy+.009,f-.044,.021,.021);
   }
   if(bent){
    g.disk(CHROME,W*.748*s,h-.023,f-.018,.075,.075,14,.021);
    g.disk(DARK,W*.748*s,h-.023,f-.021,.053,.053,14,.013);
   }
  }else if(lamb){
   const lamp=[[.422,h+.025,.0],[.767,h-.028,0],[.852,hh+.133,.244],[.589,hh+.073,.055]].map(([x,y,dz])=>[x*s*W,y,f+dz-.007]);
   g.q(BLACK,...lamp);
   const elbow=[s*.658*W,h+.022,f-.021];
   g.bar(LAMP,elbow,[s*.463*W,h+.04,f-.022],.017);
   g.bar(LAMP,elbow,[s*.753*W,h+.04,f-.022],.018);
   g.bar(LAMP,elbow,[s*.836*W,hh+.137,f+.206],.021);
   g.q(GLASS,[s*.512*W,h+.047,f-.011],[s*.756*W,h+.029,f-.015],
    [s*.852*W,hh+.147,f+.229],[s*.569*W,hh+.083,f+.044]);
   if(detail)g.disk(CHROME,s*.685*W,h+.074,f-.026,.055,.032,10,.014);
  }else{
   const width=m.face==='prelude'?.507:.436;
   const x0=s*width*W,x1=.834*s*W;
   const dy=m.face==='prelude'?.17:.092;
   g.q(GLASS,[x0,h+.05,f],[x1,h+.096,f],[x1,h-.075,f],[x0,h-dy,f]);
   g.q(LAMP,[x0,h+.023,f-.009],[x1,h+.064,f-.009],[x1,h-.027,f-.009],[x0,h-dy+.028,f-.009]);
   g.q(STEEL,[x1,h+.064,f-.009],[.943*s*W,h+.087,f+.149],[.943*s*W,h-.012,f+.158],[x1,h-.027,f-.009]);
   if(detail){
    if(m.face==='prelude'){
     g.disk(STEEL,s*.761*W,h-.024,f-.019,.053,.06);
     g.disk(GLASS,s*.765*W,h-.034,f-.021,.042,.043);
     mask(0xe38d2c,s*.803,h-.093,s*.854,h+.052,f-.015);
    }
    g.disk(GLASS,s*.651*W,h-.011,f-.014,.052,.044);
    g.disk(CHROME,s*.642*W,h-.002,f-.019,.028,.023);
    g.bar(CHROME,[x0,h+.014,f-.017],[x1,h+.049,f-.017],.012);
   }
  }
  if(lamb){
   g.q(BLACK,[s*W*.311,lo+.081,f],[s*W*.519,h-.014,f],[s*W*.824,h-.036,f],[s*W*.857,lo+.046,f]);
   g.bar(PAINT,[s*W*.513,h-.021,f-.011],[s*W*.295,lo+.058,f-.011],.033);
  }else{
   vent(BLACK,.669*s,lo+.141,.153,.081,f);
   if(detail)for(let j=-1;j<2;j++)mask(DARK,s*.545,lo+.135+j*.038,s*.782,lo+.145+j*.038,f-.012);
  }
  if(m.face==='mustang'){
   for(let j=0;j<3;j++)mask(TAIL,s*(.428+j*.142),bl-.192,s*(.519+j*.142),bl-.051,t);
  }else if(bent&&H<1.5){
   g.disk(TAIL,s*.609*W,bl-.123,t,.146,.069);
  }else{
   const y=bl-.133;
   g.q(TAIL,[s*W*.341,y+.026,t+.008],[s*W*.861,y+.063,t+.008],[s*W*.861,y-.061,t+.008],[s*W*.358,y-.047,t+.008]);
   g.q(TAIL,[s*W*.861,y+.063,t+.008],[s*W*.975,y+.084,t-.244],[s*W*.981,y-.043,t-.240],[s*W*.861,y-.061,t+.008]);
   if(detail){
    if(lamb){
     g.bar(0xdc4b32,[s*W*.347,y+.004,t+.014],[s*W*.682,y+.003,t+.014],.019);
     for(const dy of [-1,1])g.bar(0xdc4b32,[s*W*.68,y+.003,t+.014],[s*W*.797,y+dy*.038,t+.014],.017);
    }else mask(0xe35338,s*.418,y+.002,s*.829,y+.016,t+.012);
   }
  }
  if(!m.electric&&detail){
   const x=s*W*(supercar?.151:.638);
   g.disk(STEEL,x,lo+.045,t+.021,.094,.047);
   g.disk(BLACK,x,lo+.045,t+.026,.079,.034);
  }
 }
}

function industrial(g,m,d,level) {
 const truck=m.profile==='truck', {L,W,H,front,rear}=d;
 const x=truck?1.13:.77,z=truck?-2.62:.456;
 if(truck) {
  g.box(DARK,0,.749,.21,1.52,.40,L-.41);
  g.box(PAINT,0,1.32,z,2.38,1.10,2.24);
  g.box(BLACK,0,1.32,z-1.134,1.72,.781,.04);
  for(let i=0;i<5;i++)g.box(STEEL,0,1.03+.126*i,z-1.162,1.64,.046,.027);
  g.box(STEEL,0,1.159,.981,2.45,.162,5.417);
  for(const s of [-1,1]){
   g.box(LAMP,s*.954,.795,z-1.134,.286,.162,.042);
   g.box(PAINT,s*1.204,1.48,1.015,.075,.597,5.35);
  }
 }else{
  g.box(DARK,0,.617,0,1.004,.482,L-.284);
  g.box(PAINT,0,1.246,-1.082,1.162,.694,2.455);
  g.box(BLACK,0,1.282,-2.324,.846,.514,.036);
  g.box(DARK,.593,1.975,-.694,.148,1.790,.162);
  for(const s of [-1,1]){
   g.box(PAINT,s*.930,1.984,rear,.49,.121,1.412);
   g.box(LAMP,s*.421,1.472,-2.328,.197,.09,.045);
  }
 }
 g.box(GLASS,0,H-.672,z,x*2,1.18,truck?2.16:1.518,.055);
 g.box(PAINT,0,H-.071,z+.074,x*2+.06,.142,truck?2.21:1.695);
 for(const s of [-1,1]){
  for(const n of [-1,1])g.box(BLACK,s*x,H-.651,z+n*(truck?1.068:.771),.089,1.253,.101,.063);
  wheel(g,level,W,front,truck?.511:.708,s,!truck,true);
  wheel(g,level,W,rear,truck?.511:.936,s,!truck,true);
 }
}

// Periodic multiscale noise for paint loss, pitting, oxide and sediment.
// A shared tile stays fixed to each vehicle, even when LOD changes.
function weatherTexture(){
 const size=256, pixels=new Uint8Array(size*size*4);
 let state=28181;
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const noise=Float32Array.from({length:size*size},rnd);
 const ease=t=>t*t*(3-2*t);
 function value(x,y,n){
  let x0=Math.floor(x),y0=Math.floor(y),u=ease(x-x0),v=ease(y-y0),i=x0%n,j=y0%n,a=(x0+1)%n,b=(y0+1)%n;
  return (noise[j*size+i]*(1-u)+noise[j*size+a]*u)*(1-v)+(noise[b*size+i]*(1-u)+noise[b*size+a]*u)*v;
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4;
  let p=0,q=0;
  for(let f=4,k=.42;f<=size;f*=2,k*=.596){
   p+=k*value(x*f/size,y*f/size,f);
   q+=k*value(y*f/size,x*f/size,f);
  }
  pixels[i]=Math.min(255,255*p);
  pixels[i+1]=Math.min(255,255*q);
  pixels[i+2]=255*rnd();
  pixels[i+3]=255;
 }
 const tex=new T.DataTexture(pixels,size,size);
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;
 tex.generateMipmaps=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;
 return tex;
}
function fleetSurface(){
 const mat=new T.MeshStandardMaterial({roughness:.56,metalness:.22,side:T.DoubleSide});
 const tex=weatherTexture();
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uPatina={value:tex};
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
    attribute vec4 finish;
    attribute vec4 coat;
    varying vec4 vTrim;
    varying vec4 vPaint;
    varying vec3 vWear;
    varying float vUp;
   `).replace('#include <begin_vertex>',`#include <begin_vertex>
    vTrim=finish;
    vPaint=coat;
    vWear=position;
    vUp=abs(normal.y);
   `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
    uniform sampler2D uPatina;
    varying vec4 vTrim;
    varying vec4 vPaint;
    varying vec3 vWear;
    varying float vUp;
   `).replace('#include <color_fragment>',`#include <color_fragment>
    vec2 uv0=vec2(vWear.x*.78+vWear.z*.61,vWear.y+.54*vWear.x-.56*vWear.z);
    uv0+=vec2(vPaint.a*2.9,vPaint.g);
    vec3 n1=texture2D(uPatina,uv0*.53).rgb;
    vec3 n2=texture2D(uPatina,uv0*vec2(4.3,1.61)).rgb;
    float paint=1.-step(.3,abs(vTrim.a-1.));
    float glass=1.-step(.3,abs(vTrim.a-2.));
    float metal=step(2.5,vTrim.a);
    float burn=clamp(vPaint.a,0.,1.);
    float oxide=smoothstep(.552,.688,n1.r*.67+n2.r*.31+.083*n2.b+.158*burn)*(paint+.23*metal);
    float soot=smoothstep(.69,1.23,.90*burn+.55*n1.g+.17*n2.g);
    vec3 base=mix(vTrim.rgb,vPaint.rgb,paint);
    vec3 rust=mix(vec3(.073,.026,.008),vec3(.368,.151,.044),n2.g*.7+.29*n2.b);
    base=mix(base,rust,oxide);
    base=mix(base,vec3(.032,.030,.026),soot*.936);
    float dust=smoothstep(.36,.79,n1.g*.66+n2.r*.29+n2.b*.12)*(.071+.405*vUp*vUp);
    base=mix(base,vec3(.367,.335,.268),dust);
    base*=.664+.369*n2.r+.212*n1.b;
    base*=mix(.48,1.,smoothstep(.07,.53,vWear.y));
    diffuseColor.rgb*=base;
   `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(.809-.425*paint-.612*glass-.492*metal+.452*oxide+.265*soot+.24*dust+.105*(n2.b-.5),.18,1.);
   `).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    metalnessFactor=(.20*paint+.454*metal+.18*glass)*(1.-.91*oxide)*(1.-.72*soot);
   `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(normal+vec3(n2.gb-.5,n1.b-.5)*(.027+.23*oxide+.102*dust));
   `);
 };
 mat.customProgramCacheKey=()=> 'felicity-fleet-01';
 return mat;
}

const paints=[0xabb4b8,0x535f68,0x48464a,0xe8e5d8,0x59748f,0x941b19,0x283544,0x4a4b4d,0xc0caca,0x777e81,0xd3cbbd,0x2d3536,0xb25438,0x33515a];
const lambo=[0xf58818,0xc9cd39,0xda3121,0x567b39,0xf5c82a,0x32849c,0xd7d5ce];
// Pull the extremities into an arc in plan and tuck the lower bumper in
// under the shoulder. This also curves the lights, trim and cooling grilles.
function formEnds(g,m,d) {
 const {L,W,H,bl,hh,front,rear,r,supercar}=d;
 const round=m.face==='porsche'||m.face==='taycan',van=m.profile==='van'||m.profile==='land';
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 for(let i=0;i<g.p.length;i+=3){
  let x=g.p[i],y=g.p[i+1],z=g.p[i+2];
  const a=Math.abs(x/W), u=Math.abs(z/L), end=ease((u-.391)/.104);
  const nose=z<0;
  let yMid=nose?hh:bl;
  let slope=ease((y/yMid-.48)/.54);
  let edge=nose?(round?.203:supercar?.244:van?.085:.167):(van?.069:.133);
  g.p[i+2]=z-Math.sign(z)*end*(edge*a**2.67+.066*(1-slope)**2+(round?.097:.054)*slope**2);
  g.p[i+1]=y+end*((nose?-.060:-.026)*slope*(.9-a*.66)+.038*(1-slope)**2);
  g.p[i]=Math.sign(x)*Math.min(1.084,Math.abs(x*(1-end*(.051*(1-slope)**2+.013*slope))));
 }
}
const generation=(m,lod)=>{
 const g=new Panels(),d=dimensions(m);
 if(m.profile==='truck'||m.profile==='tractor')industrial(g,m,d,lod);
 else if(lod===0)proxy(g,m,d);
 else {passenger(g,m,d,lod);formEnds(g,m,d);}
 return g.geometry();
};
// A smooth occlusion footprint, strongest directly under the tires, on the
// flat interior decks. Exterior vehicles rest instead on an irregular bed.
function footprints(count){
 const w=64,h=128,rgba=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=Math.abs((x+.5)/w-.5)*2.84,v=Math.abs((y+.5)/h-.5)*2.48;
  const bed=.69*Math.exp(-.718*(u**4+v**6));
  const contact=.68*Math.exp(-((u-.865)**2*30+(v-.602)**2*81));
  rgba[4*(y*w+x)+3]=Math.min(239,(bed+contact)*255);
 }
 const tex=new T.DataTexture(rgba,w,h);
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 const flat=new T.MeshBasicMaterial({map:tex,color:0x030605,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const geom=new T.PlaneGeometry(1,1).rotateX(-Math.PI*.5);
 const shadow=new T.InstancedMesh(geom,flat,count);shadow.frustumCulled=false;shadow.count=0;
 shadow.instanceMatrix.setUsage(T.DynamicDrawUsage);shadow.renderOrder=-2;shadow.name='Underbody occlusion';
 return shadow;
}

const floorHeights=[34.41,31.86,29.31,26.76,24.21,21.17,18.55,14.65,12,9,6.2,3.4];
export function createFleet(parent,placements) {
 const mat=fleetSurface(),group=new T.Group();
 group.name='Vehicle cargo';parent.add(group);
 const ao=footprints(placements.length);group.add(ao);
 const chunks=[],counts=new Uint16Array(models.length);
 const records=placements.map((p,i)=>{
  const idx=p.model,m=models[idx];
  counts[idx]++;
  let seed=p.seed??i;
  const r=Math.abs(Math.sin(seed*128.25+3.474)*3911.839)%1;
  const paint=m.face==='aventador'?lambo:paints;
  const color=p.color??(m.profile==='tractor'?0x497444:idx===3?0xc7cace:idx===8?0xb9899b:paint[Math.floor(r*paint.length)]);
  const rgb=new T.Color(color);
  const matrix=new T.Matrix4().compose(
   new T.Vector3(p.x,p.y,p.z),
   new T.Quaternion().setFromEuler(new T.Euler(p.pitch||0,p.yaw||0,p.roll||0,'YXZ')),
   new T.Vector3(1,1,1));
  const burn=T.MathUtils.clamp((p.burn??.2)+r*.11-.04,.019,1);
  const footprint=p.deck&&!p.exterior?new T.Matrix4().makeRotationY(p.yaw||0)
    .scale(new T.Vector3(m.width*1.42,1,m.length*1.24)).setPosition(p.x,p.y+.004,p.z):null;
  return {idx,deck:p.exterior?0:p.deck||0,x:p.x,y:p.y+m.height*.5,z:p.z,matrix,footprint,rgba:[rgb.r,rgb.g,rgb.b,burn]};
 });
 function fresh(idx,lod){
  const geom=generation(models[idx],lod);
  const rgba=new T.InstancedBufferAttribute(new Float32Array(counts[idx]*4),4);
  rgba.setUsage(T.DynamicDrawUsage);
  geom.setAttribute('coat',rgba);
  const mesh=new T.InstancedMesh(geom,mat,counts[idx]);mesh.name=models[idx].name;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;
  mesh.frustumCulled=false;group.add(mesh);
  return {mesh,rgba};
 }
 const last=new T.Vector3(1e6,0,0),aim=new T.Vector3();
 return (cam,time,forward)=>{
  if(last.distanceToSquared(cam)<.09&&(!forward||aim.distanceToSquared(forward)<.0016))return;
  last.copy(cam);if(forward)aim.copy(forward);ao.count=0;
  const nearShip=Math.abs(cam.x)<15.9&&Math.abs(cam.z)<99&&cam.y>2.9&&cam.y<34.75;
  for(const part of chunks)if(part)part.mesh.count=0;
  for(const p of records){
   const deck=p.deck;
   if(deck){
    // Within a deck, adjacent levels are visible through ramps & hatches.
    const delta=Math.max(0,cam.y-floorHeights[deck-1],floorHeights[deck]-cam.y);
    if(delta>(nearShip?2.36:5.6))continue;
    if(nearShip&&delta>.36&&Math.abs(cam.z-p.z)>13.5)continue;
   }
   const dx=cam.x-p.x,dy=cam.y-p.y,dz=cam.z-p.z;
   const d2=dx*dx+dy*dy+dz*dz;
   if(d2>(deck?46*46:102*102))continue;
   // Conservative angular test leaves room for half a car length and a
   // sub's movement between visibility updates.
   if(forward&&dx*forward.x+dy*forward.y+dz*forward.z>4.5-.284*Math.sqrt(d2))continue;
   const verticallyVisible=!deck||(cam.y>=floorHeights[deck]-.36&&cam.y<=floorHeights[deck-1]+.36);
   const lod=d2<(verticallyVisible?(deck?11*11:16*16):4.8*4.8)?2:d2<(verticallyVisible?(deck?19*19:28*28):10*10)?1:0;
   const key=p.idx*3+lod;
   const {mesh,rgba}=chunks[key]??(chunks[key]=fresh(p.idx,lod));
   if(p.footprint&&d2<30*30&&cam.y>floorHeights[deck])ao.setMatrixAt(ao.count++,p.footprint);
   const k=mesh.count++;
   mesh.setMatrixAt(k,p.matrix);rgba.array.set(p.rgba,4*k);
  }
  ao.visible=ao.count>0;
  if(ao.visible){
   ao.instanceMatrix.clearUpdateRanges();ao.instanceMatrix.addUpdateRange(0,ao.count*16);
   ao.instanceMatrix.needsUpdate=true;
  }
  for(const part of chunks)if(part){
   const {mesh,rgba}=part;
   mesh.visible=mesh.count!==0;
   if(mesh.visible){
    mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);
    rgba.clearUpdateRanges();rgba.addUpdateRange(0,mesh.count*4);
    mesh.instanceMatrix.needsUpdate=true;rgba.needsUpdate=true;
   }
  }
 };
}
