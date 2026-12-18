import * as T from './three.module.min.js';
import {V,pi,rand,solid,portals,batch,steel,rust,cube,cylinder,ring,sphere,parent,makeMat,clamp} from './core.js';
const glass=makeMat(0x39717a,{metalness:.48,roughness:.27,transparent:true,opacity:.68,side:T.DoubleSide});
const fixed=batch('Coamings');
const pieces=[],mat=new T.Matrix4(),v=V(),s=V(),q=new T.Quaternion(),m=new T.Matrix4();
export function portal(x,y,z,w,h,axis='z',kind='door',label){
 const a=axis==='x'?pi/2:axis==='y'?0:axis==='z'?0:axis;
 const ang=axis==='y'?-pi/2:0,rot=new T.Quaternion().setFromEuler(new T.Euler(ang,a,0,'YXZ')),p=V(x,y,z);
 const ramp=kind==='ramp',isGlass=kind==='glass',d=ramp?.35:isGlass?.05:.096,fr=ramp?.33:isGlass?.042:.076;
 const gate={kind,p,rot,w,h,open:0,opening:false,label:label||(isGlass?'Bridge window':ramp?'Loading ramp':kind==='hatch'?'Access hatch':'Steel door'),parts:[]};
 const block=solid(x,y,z,w,h,d,a,ang,0,{gate});gate.block=block;
 const part=(x,y,z,dx,dy,dz,color,material=steel,geo=cube,fix=false,rz=0)=>{
  const vec=V(x,y,z),scale=V(dx,dy,dz),ori=new T.Quaternion().setFromEuler(new T.Euler(0,0,rz));
  if(fix){vec.applyQuaternion(rot).add(p);fixed.elem(geo,vec.x,vec.y,vec.z,dx,dy,dz,color,material,0,0,0,rot.clone().multiply(ori));return}
  pieces.push({gate,color,geo,material,local:new T.Matrix4().compose(vec,ori,scale)});
 };
 for(let i of [-1,1]){
  part(0,i*(h+fr)/2,0,w+fr*2,fr,d+.11,0x524c42,rust,cube,true);
  part(i*(w+fr)/2,0,0,fr,h,d+.11,0x655f53,rust,cube,true)
 }
 if(isGlass){
  part(0,0,0,w,h,d,0xffffff,glass);
  part(-.23*w,-.16*h,d*.6,.024*w,.58*h,.009,0x899999,steel,cube,false,.06);
 }else if(ramp){
  part(0,0,0,w,h,d,0x858f8e,rust);
  const n=Math.floor(w/.94);
  for(let i=0;i<=n;i++)part((i/n-.5)*(w-.15),0,.28,.16,h,.56,i%4?0x525a5a:0xa99e87,rust);
  for(let i=-1;i<=1;i++)part(0,i*h*.43,.5,w,.26,.4,0x7d8179,rust);
  for(let i=0;i<Math.floor(w*1.25);i++)part(-w/2+.4+i*.8,-h*.455,.61,.41,.19,.04,0xc79950,steel,cube,false,-.56);
  for(let side of [-1,1]){
    part(side*(w*.5+.4),.15,.42,.54,h+1,.98,0xafab9b,rust,cube,true);
    for(let i=-1;i<=1;i++)part(side*(w*.5+.4),i*h*.41,.93,.8,.42,.24,0x625e55,steel,cube,true);
  }
 }else{
  part(0,0,0,w,h,d,kind==='hatch'?0x928779:0xa5885d,rust);
  for(let a of [-1,1]){
   part(0,0,a*(d/2+.009),w*.82,h*.82,.027,0x7a807b,rust);
   part(0,0,a*(d/2+.066),.29,.29,.26,0x973b1f,steel,ring);
   part(0,0,a*(d/2+.066),.29,.026,.03,0x98422b);
   part(0,0,a*(d/2+.066),.026,.29,.03,0x98422b);
   for(let j of [-1,1])part(-.48*w,h*.33*j,.01,.063,.17,.165,0x565652,steel,cylinder);
  }
 }
 portals.push(gate);return gate
}
let cached=[];
export function finishGates(){
 fixed.end();
 const groups=new Map();
 for(const part of pieces){const key=part.geo.id+'_'+part.material.id;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(part)}
 for(const parts of groups.values()){
  const mesh=new T.InstancedMesh(parts[0].geo,parts[0].material,parts.length);mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  parts.forEach((part,i)=>{mesh.setColorAt(i,new T.Color(part.color));part.gate.parts.push({i,mesh,local:part.local})});cached.push(mesh);parent.add(mesh)
 }
 for(const g of portals)drawGate(g)
}
function drawGate(g){
 const r=g.open*g.open*(3-2*g.open),isRamp=g.kind==='ramp';
 v.set(isRamp?0:r*g.w*1.03,isRamp?g.h*.45*r:0,isRamp?r*.22:0).applyQuaternion(g.rot).add(g.p);
 s.set(g.open===1&&!isRamp?.00001:1,isRamp?1-.90*r:1,1);
 if(g.kind==='glass'&&r>0){v.copy(g.p);s.setScalar(Math.max(.00001,1-1.6*r))}
 mat.compose(v,g.rot,s);
 for(const part of g.parts){part.mesh.setMatrixAt(part.i,m.multiplyMatrices(mat,part.local));part.mesh.instanceMatrix.needsUpdate=true}
}
export function updateGates(dt){
 fragments(dt);
 for(const g of portals)if(g.opening&&g.open<1){
  g.open=clamp(g.open+dt*(g.kind==='glass'?3.3:g.kind==='ramp'?.62:1.55),0,1);
  if(g.open>.84)g.block.disabled=true;
  drawGate(g)
 }
}


// Slivers, oxide flakes and suspended grit travel out from a released seam.
const shardShape=new T.TetrahedronGeometry(1),slivers=new T.InstancedMesh(shardShape,makeMat(0xffffff,{roughness:.36,metalness:.44}),120);
slivers.frustumCulled=false;slivers.visible=false;parent.add(slivers);
const burst=[],body=new T.Object3D();
export function release(g,origin){
 g.opening=true;
 const glass=g.kind==='glass',normal=V(0,0,1).applyQuaternion(g.rot),side=Math.sign(origin.clone().sub(g.p).dot(normal));
 const count=glass?67:g.kind==='ramp'?94:31;
 for(let i=0;i<count;i++){
  const u=(rand()-.5)*g.w,v=(rand()-.5)*g.h;
  let p=V(u,glass?v:(i%2?.5:-.5)*g.h,.11*side).applyQuaternion(g.rot).add(g.p);
  let speed=V((rand()-.5)*.8,(rand()-.45)*.7,(.24+rand()*.83)*side).applyQuaternion(g.rot);
  burst.push({p,speed,a:rand()*7,b:rand()*5,life:1.75+rand()*2.2,r:(glass?.071:.038)*rand()+.005,color:new T.Color(glass?(i%2?0xaacbcc:0x507684):(i%3?0x945639:0x838775))})
 }
 if(burst.length>120)burst.splice(0,burst.length-120);
}
function fragments(dt){
 let k=0;
 for(let i=burst.length-1;i>=0;i--){
  const f=burst[i];f.life-=dt;if(f.life<=0){burst.splice(i,1);continue}
  f.p.addScaledVector(f.speed,dt);f.speed.multiplyScalar(Math.exp(-dt*1.35));f.speed.y-=dt*.34;
  f.a+=dt*.92;f.b+=dt*1.33;
  const r=f.r*Math.min(f.life,1);
  body.position.copy(f.p);body.rotation.set(f.a,f.b,2*f.a);body.scale.set(r*.72,r*.17,r*1.32);body.updateMatrix();
  slivers.setMatrixAt(k,body.matrix);slivers.setColorAt(k++,f.color)
 }
 slivers.visible=k>0;slivers.count=k;
 if(k){slivers.instanceMatrix.needsUpdate=true;slivers.instanceColor.needsUpdate=true}
}

