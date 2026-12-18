import * as T from './three.module.min.js';
import {V,pi,ground,rand,heights,parent,clamp,solid,surface,tiles,batch,hull,rust,steel,floorMat,cube,cylinder,sphere,ring,sign,makeMat,buckets} from './core.js';
import {portal} from './gates.js';
const B=16.13,Z=99.99,C=5.14;
const seq=(a,b,step)=>Array.from({length:Math.floor((b-a)/step)+1},(_,i)=>a+i*step);
const zip=(u,U,v,W)=>[[u,v],[U,v],[U,W],[u,W]];
const smooth=(a,b,v)=>clamp((v-a)/(b-a),0,1);
export const shafts=[[-8,56,2,3],[8,-48,2,3]],ramp=n=>[n%2?7.3:-7.3,n%2?-21:21,4.35,20];

export function buildDecks(){
 const utility=batch('Fire boundaries'),{box,rod}=utility;
 const wall=(x,y,z,w,h,d,c=0x817765)=>{box(x,y,z,w,h,d,c,rust);solid(x,y,z,w,h,d)};
 for(let n=0;n<heights.length;n++){
  const y=heights[n],ceil=heights[n-1]||y+1,dy=ceil-y;
  const group=batch('Deck '+n),d=group.box;
  let holes=n>8?[shafts[1]]:[...shafts];
  if(n>0&&n<11)holes.push(ramp(n));
  let fwd=n>8?-72:-73,aft=n>8?52:89;
  let floor=surface(floorMat);
  function face(p){
   const ps=p.map(([x,z])=>[x,y,z]);
   const colors=p.map(([x,z])=>{
    let burn=n?Math.min(.94,Math.exp(-((z-42)**2/680+(x+3)**2/160+(n-1)*.52))):0;
    let c=new T.Color(n===0?0x879886:0xd9ded8);
    return c.multiplyScalar((1-burn)*(.83+rand()*.16))
   });
   floor.quad(ps,p.map(([x,z])=>[x/2.22+.5,z/5.33]),colors)
  }
  tiles(-B,B,fwd,aft,holes,(x,X,z,Z)=>{
   face([[x,z],[x,Z],[X,Z],[X,z]]);
   solid((x+X)/2,y-.087,(z+Z)/2,X-x,.174,Z-z)
  },[],[...seq(-72,88,10.66)]);
  if(n<=8){
   for(let i=0;i<32;i++){
    let z=-73-26.99*Math.sin(pi*i/64),Z=-73-26.99*Math.sin(pi*(i+1)/64);
    let u=B*Math.cos(pi*i/64),v=B*Math.cos(pi*(i+1)/64);
    face([[-u,z],[u,z],[v,Z],[-v,Z]]);solid(0,y-.08,(z+Z)/2,u+v,.16,z-Z)
   }
   for(let i=0;i<11;i++){
    const u=i*.999,v=u+.999;
    face([[-B,89+u],[-B,89+v],[B-v,89+v],[B-u,89+u]]);
    solid(-(u+v)/4,y-.08,89+(u+v)/2,B*2-(u+v)/2,.16,.999)
   }
  }else{
   wall(0,y+dy/2,-72,32.26,dy,.16);
  }
  floor.finish();
  if(n===0){
   for(let [x,z,w,h] of shafts)portal(x,y,z,w,h,'y','hatch',x>0?'Forward ladder':'Machinery ladder');
   continue
  }
  // Alternate ramp runs leave a clear vertical route between decks.
  if(n<11){
   const [x,z,w,len]=ramp(n),rise=y-heights[n+1],angle=Math.atan2(rise,len);
   const length=Math.hypot(len,rise),cy=y-rise/2;
   d(x,cy-.067,z,w,.134,length,0x737472,rust,0,angle);
   solid(x,cy-.067,z,w,.14,length,0,angle);
   for(let j of [-1,1]){
    d(x+j*(w/2-.08),cy+.1,z,.17,.22,length,0xc49749,rust,0,angle);
    for(let i=0;i<12;i++){
     d(x+j*(w/2-.24),cy+.042-(i-5.5)*rise/12,z+(i-5.5)*len/12,.15,.025,.77,0xebae4e,steel,0,angle)
    }
   }
  }
  for(const [x,z,w,h] of (n>8?[shafts[1]]:shafts)){
   for(let s of [-1,1]){
    d(x+s*.36,y+dy*.5,z-h*.5+.14,.053,dy,.06,0xbda354);
    d(x+s*(w/2+.03),y+dy*.5,z-h*.5,.13,dy,.13,0x808784)
   }
   for(let v=.15;v<dy;v+=.32)d(x,y+v,z-h*.5+.14,.78,.041,.046,0xac974f);
   for(let s of [-1,1])d(x+s*w/2,y+.06,z,.09,.12,h,0xd3a658);
  }
  // Framed holds and red foam mains, overhead stiffeners and transverse beams.
  for(let z=-68.6;z<aft;z+=2.665){
   if(Math.abs(z+48)<1.9||Math.abs(z-56)<1.9||Math.abs(z-ramp(n-1)[1])<10.5)continue;
   d(0,ceil-.22,z,32,.136,.11,0x777b72);
   d(0,ceil-.297,z,32,.035,.23,0x9ba095)
  }
  for(let x of [-15.69,15.69,-.88,.88]){
   for(let z=-69;z<aft-4;z+=10.66){
    d(x,ceil-.289,z+.2,.087,.11,10.66,Math.abs(x)>1?0x802d22:0x958975);
    d(x,ceil-.25,z,.17,.2,.08,0x55544d)
   }
  }
  for(const z of [-71.955,-39.975,2.665,45.305,77.285]){
   if(z>aft)continue;
   for(let s of [-1,1]){
    const x=s*7.25;
    d(x,y+dy/2,z,.24,dy,.18,0x928770);
    d(x,y+.51,z,.25,.36,.19,0xc69532);
    d(x,ceil-.27,z,1.4,.32,.21,0x978c7a);
    if(Math.abs(z-45)<1||z<-39){
     for(let q of [-1,1]){
      const m=sign(String(n).padStart(2,'0'),.9,.61,'#ebdfce','#344d4f');
      m.position.set(s*1.6,ceil-.54,z+q*.17);m.rotation.y=q>0?0:pi;group.obj.add(m)
     }
     d(s*1.6,ceil-.42,z,.053,.5,.065,0x696b64)
    }
   }
  }
  for(let z=-67;z<aft-1;z+=5.33){
   for(const s of [-1,1]){
    if([34,49,20,-7,7,-33,52,84,46,-2,-52,72,-58,-65].some(a=>Math.abs(a-z)<2))continue;
    d(s*15.94,y+dy*.5,z,.24,dy,.16,0x868379)
   }
   d(.21,ceil-.305,z,.31,.06,1.41,0x938f82);
  }
  // Soot and ruptured ventilation ducting near frame 50.
  if(n<=3){
   for(let i=0;i<24;i++){
    const z=34+rand()*22,x=-13+rand()*16;
    d(x,ceil-.53,z,.046,.09,1+rand()*3,0x37302a,rust,rand()*.4,rand()*.81-.45);
   }
   for(let x of [-14.45,14.45]){
    d(x,ceil-.54,48,1.4,.89,2.3,0x57534c,rust);
    for(let i=0;i<8;i++)d(x,ceil-.86+i*.093,46.84,1.35,.04,.06,0x292720)
   }
  }
  group.end();buckets.push([group.obj,new T.Box3(V(-16,y,-93),V(16,ceil,aft)),n===7?16:7.8])
 }
 // Watertight boundaries around machinery and steering gear.
 function boundary(z,y0,y1,b,entries){
  tiles(-b,b,y0,y1,entries,(x,X,y,Y)=>wall((x+X)/2,(y+Y)/2,z,X-x,Y-y,.19));
  for(let [x,y,w,h] of entries)portal(x,y,z,w,h,'z','door',z===52?'Engine room':z===81?'Steering gear':'Emergency exit')
 }
 boundary(52,2.2,12,B,[[-8,9.81,1.8,1.55],[8,9.81,1.8,1.55],[0,4.55,1.8,2.07]]);
 boundary(81,2.2,12,10,[[-6,8.5,1.75,2.24],[6,8.5,1.75,2.24]]);
 boundary(91,5,12,8,[]);
 wall(0,2.1,66.5,20,.2,29);wall(0,4.92,86,16,.16,10);
 for(let s of [-1,1]){
  wall(10*s,7.1,66.5,.14,9.8,29);
  wall(8*s,8.5,86,.14,7,10)
 }
 // Aft stair landing and fire door referenced in the casualty account.
 wall(13.13,33.135,49,.09,2.55,3.8,0x58514a);
 wall(14.55,33.135,47.1,2.94,2.55,.09,0x58514a);
 for(const x of [13.32,15.85])wall(x,33.135,50.9,.52,2.55,.08);
 portal(14.59,33.135,50.9,2,2.53,'z','door','Deck 01 · Fire door');
 utility.end()
}



export function buildShell(){
 const surf=surface(hull),ext=batch('Shell fittings'),{box,rod,elem}=ext,band=0x235b61;
 const col=(x,y,z,paint)=>{
  const t=new T.Color(paint||0xfbf9f0);
  const wave=Math.sin(z*.7+x*.63+y*.27)*.11+.17*Math.sin(z*.33+y*.16+x*.67)+.12*Math.cos(x*3.1+y*.4+z*.87);
  let dark=clamp(.24+wave+.6*Math.exp(-(((z-42)/35)**2))+.32*Math.exp(-(((z-87)/17)**2)),0,.94);
  if(!paint)dark*=smooth(13,23,y)*(.74+smooth(27,34,y)*.42);
  else dark=dark*.31;
  return t.multiplyScalar(Math.max(.053,1-dark)*(.69+rand()*.31))
 };
 function plate(ps,uv,paint){surf.quad(ps,uv,ps.map(p=>col(...p,paint)))}
 function wall(point,from,to,bot,top,holes,paint,axis){
  tiles(from,to,bot,top,holes,(u,U,v,W)=>{
   const coords=zip(u,U,v,W);
   plate(coords.map(([a,b])=>point(a,b)),coords.map(([a,b])=>[a/15,b/15]),paint);
   solid(...point((u+U)/2,(v+W)/2),U-u,W-v,.15,axis);
  },seq(from,to,3),seq(bot,top,2.55));
 }
 for(let side of [-1,1]){
  const end=side>0?89:Z,fn=(u,v)=>[side*B,v,u];
  const gates=side>0?[[-7,16.58,10,3.86,'ramp','Side loading ramp'],[49,33.02,1.15,1.97,'door','Aft fire stair'],[72,22.43,1.65,1.76,'door','Service door · 05'],[-52,27.98,1.43,1.74,'door','Inspection door · 03'],[20,13.3,1.44,1.83,'hatch','Side hatch · 08']]:[[34,15.92,1.76,2.37,'door','Port access · 07'],[-33,22.47,1.47,1.91,'door','Port access · 05'],[52,32.98,1.63,1.86,'hatch','Fire zone · 01'],[-58,13.26,1.5,1.77,'door','Port hatch · 08'],[84,25.39,1.6,1.76,'hatch','Aft access · 04']];
  const breaches=side>0?[[34,20.36,5.4,2.42],[7,30.52,6,2.42]]:[[-2,25.48,5,2.42],[46,28.01,6.6,2.39],[-65,17.05,4.2,3.2]];
  wall(fn,-73,end,12,14.65,gates,band,side*pi/2);
  wall(fn,-73,end,14.65,34.41,[...gates,...breaches],null,side*pi/2);
  for(const [u,y,w,h,kind,name] of gates)portal(...fn(u,y),w,h,side*pi/2,kind,name);
  for(const [u,y,w,h] of breaches){
   for(let j=0;j<20;j++){
    box(side*(B+.11),y+(j%2?1:-1)*h/2,u+(rand()-.5)*w,.056,rand()*.81+.18,.5+rand()*.64,0x604636,rust,0,rand()*.41,rand()*1.5-.75)
   }
  }
  for(const y of [14.68,24.22,34.4])box(side*(B+.065),y,(end-73)/2,.155,.099,end+73,0x777e76,rust);
  for(let u=-71;u<end;u+=10.5){
   const x=side*(B+.045);
   box(x,29.3,u,.075,9.87,.052,0x695850);
   for(let yy of [26.11,31.72])box(x,yy,u,.093,.22,.21,0x858681)
  }
  for(let j=0;j<5;j++)box(side*(B+.04),18.64,-22+j*.84,.045,2.5,1.24,j===2?0xa13d21:0xcf8937,steel,0,-.52);
  for(let [a,b] of [[-71,-59],[60,86]])for(let z=a;z<=b;z+=3.8){
    elem(sphere,side*(B+.045),16.33,z,.18,.77,1.51,0x101915);
    rod([side*(B+.055),15.89,z-.68],[side*(B+.055),15.89,z+.68],.07,0x654e3a)
  }
 }
 const rear=(u,v)=>[u,v,Z],holes=[[-4.8,15.95,1.8,2.4],[-12.6,28,1.2,1.85]];
 wall(rear,-B,C,12,14.65,[],band,0);
 wall(rear,-B,C,14.65,34.41,holes,null,0);
 for(let [x,y,w,h] of holes)portal(x,y,Z,w,h,0,'door','Stern access · '+(y>20?'03':'07'));
 const diagonal=Math.hypot(B-C,10.99),at=(u,y,off=0)=>[C+(u+off)*Math.SQRT1_2,y,Z+(-u+off)*Math.SQRT1_2];
 wall(at,0,diagonal,12,14.65,[],band,pi/4);
 const span=11.8;wall(at,0,diagonal,14.65,34.41,[[diagonal/2,23.5,span,17.7]],null,pi/4);
 portal(...at(diagonal/2,23.5,.14),span,17.7,pi/4,'ramp','Quarter ramp · Deck 07');
 for(let i of [1.01,diagonal-1.01]){
  box(...at(i,24.32,.68),.7,21.5,1.12,0xbbad97,rust,pi/4);
  box(...at(i,34.83,.74),1.25,1.66,1.5,0x70695e,rust,pi/4);
  elem(cylinder,...at(i,35.27,1.39),.72,1.16,.72,0x5d503b,steel,pi/4,0,pi/2);
  for(let a of [-.23,.23]){
   rod(at(i+a,35,1.8),at(i+a,20.65,2.3),.055,0x2d302a);
   rod(at(i+a,20.65,2.3),at(i+a,15.2,.85),.055,0x313227)
  }
  for(let y=15;y<35;y+=2.2)box(...at(i,y,1.22),1,.25,.33,0x625e58,steel,pi/4);
 }
 box(...at(diagonal/2,14.43,1.13),diagonal,.64,2.44,0x605a55,rust,pi/4);
 box(...at(diagonal/2,32.64,.54),span,.5,1.12,0x958470,rust,pi/4);
 for(const y of [14.67,25.66,34.38])box((C-B)/2,y,Z+.08,B+C,.14,.21,0x67665b,rust);
 for(const [t,y,w,h] of [['FELICITY ACE',29.89,16.4,2.37],['PANAMA',27.62,7.2,1.48],['IMO 9293911',19.85,4.02,.58]]){
  const m=sign(t,w,h,'#101715');m.position.set(-5.65,y,Z+.025);parent.add(m)
 }
 for(const x of [-14,-10,-1,2.75]){
  elem(sphere,x,16.51,Z+.04,1.62,.92,.19,0x0d110e);
  box(x,16.03,Z+.15,1.75,.15,.46,0x685748,rust)
 }
 for(const x of [-15.6,4.52]){
  rod([x,13.7,Z+.16],[x,34.41,Z+.16],.15,0x8e8477,rust);
  for(let y=14;y<34;y+=1.38)box(x,y,Z+.11,.47,.12,.43,0x67655e)
 }
 for(let a of [-.35,.35])rod([-13.5+a,12.7,Z+.23],[-13.5+a,25.7,Z+.23],.038,0x656861);
 for(let y=12.83;y<25.7;y+=.33)rod([-13.87,y,Z+.23],[-13.13,y,Z+.23],.031,0x625f56);
 // Bow: rounded upper stem and anchor pockets.
 for(let side of [-1,1]){
  const pt=(a,y)=>[side*B*Math.cos(a),y,-73-26.99*Math.sin(a)];
  for(let i=0;i<20;i++){
   let a=i*pi/40,b=(i+1)*pi/40;
   for(let n=0;n<8;n++){
    let y=heights[n+1],top=heights[n],points=[pt(a,y),pt(b,y),pt(b,top),pt(a,top)];
    const e=V(...points[1]).sub(V(...points[0])),m=V(...points[0]).lerp(V(...points[2]),.5),theta=Math.atan2(-e.z,e.x);
    if(n===6&&i===10){portal(...m.toArray(),e.length(),top-y,theta,'hatch','Forepeak · Deck 07');continue}
    plate(points,zip(a*1.6,b*1.6,y/15,top/15),y<14?band:null);
    solid(...m.toArray(),e.length()+.01,top-y,.18,theta)
   }
  }
  const nm=sign('FELICITY ACE',11.8,1.76);nm.rotation.y=side*(pi/2+.033);nm.position.set(side*(B+.24),26.8,-73.4);parent.add(nm);
  const A=pt(1,16);A[0]+=side*.12;
  elem(sphere,...A,1.4,2.12,2.35,0x141718,steel,side*.6);
  rod(A,[A[0]+side*1,12,A[2]],.25,0x716356);
  box(A[0]+side,12,A[2],.66,.59,3.5,0x504637,rust,side*.55);
  for(let s of [-1,1])box(A[0]+side*1.14+s*.88,12.6,A[2]+s*1.38,.8,1.7,.76,0x4a3e34,rust,side*.55,-s*.44);
 }
 // Underbody, flared transom, a clear propeller well.
 const section=(k,y,side)=>{
  const a=smooth(0,12,y),b=smooth(0,10,y);
  let z=k<-73?-73+(k+73)*(19+7.99*a)/27:k>70?70+(k-70)*(10+19.99*b)/30:k;
  let w=B*(1-.18*(1-smooth(0,4,y)));
  if(k<-73)w*=Math.sqrt(Math.max(0,1-((k+73)/27)**2));
  if(k>50)w*=1-smooth(50,96,k)**2*(1-a)*.86;
  if(side>0&&z>89)w=Math.min(w,B-(z-89)*smooth(8,12,y));
  return [side*w,y,z]
 };
 const levels=[0,2.2,3.4,5,6.2,8,9.725,12];
 for(let side of [-1,1]){
  const pt=(u,y)=>section(u,y,side);
  for(let n=1;n<levels.length;n++){
   let y=levels[n-1],v=levels[n],paint=v>9.73?band:0x813a2d;
   for(let i=-100;i<100;i+=2){
    let a=i,b=i+2,ps=[pt(a,y),pt(b,y),pt(b,v),pt(a,v)];
    plate(ps,ps.map(([x,y,z])=>[(z+x*.23)/13,y/13]),paint);
    const e=V(...ps[1]).sub(V(...ps[0])),m=V(...ps[0]).lerp(V(...ps[2]),.5);
    solid(...m.toArray(),e.length()+.15,v-y,.31,Math.atan2(-e.z,e.x));
   }
   const a=pt(100,y),b=pt(100,v),patch=[[0,y,a[2]],a,b,[0,v,b[2]]];
   plate(patch,patch.map(([x,y,z])=>[x/12,(y+z*.6)/12]),paint);
   let slope=Math.atan2(b[2]-a[2],v-y);solid((a[0]+b[0])/4,(y+v)/2,(a[2]+b[2])/2,Math.abs(a[0]+b[0])/2,Math.hypot(v-y,b[2]-a[2]),.24,0,slope)
  }
 }
 elem(sphere,0,2.62,-89.3,6.1,5.93,19.4,0x804034,rust);solid(0,3,-92,5,5,11);
 rod([0,4.38,78],[0,4.38,92.65],.39,0x726752);
 elem(sphere,0,4.38,90.68,1.6,1.6,3.8,0xc0a067,rust);
 for(let i=0;i<5;i++){let a=2*pi*i/5;elem(sphere,2.03*Math.sin(a),4.38+2.03*Math.cos(a),90.6,1.46,3.65,.44,0xad8550,rust,.43,.01,-a-.31)}
 solid(0,4.38,90.6,6.5,7.2,.93);
 rod([0,1,95.46],[0,11.8,95.46],.39,0x57524b);
 box(0,4.66,96.45,1.15,7.94,4.79,0x833d2e,rust,-.07);solid(0,4.66,96.45,1.15,7.94,4.79);
 surf.finish();ext.end()
}

