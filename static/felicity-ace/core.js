import * as T from './three.module.min.js';
export const V=(...a)=>new T.Vector3(...a), pi=Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
let s=335104;
export const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
export const parent=new T.Group(), heights=[34.41,31.86,29.31,26.76,24.21,21.17,18.55,14.65,12,9,6.2,3.4];
export const ground=(x,z)=>-.36+(.27*Math.sin(.11*x+.13*z)+.48*Math.sin(.078*z-.043*x)+.07*Math.cos(.42*x+.25*z)+.07*Math.sin(.91*x-.51*z))*(.55+clamp((Math.abs(x)-18)*.048,0,2.7))+Math.max(0,Math.abs(x)-65)*.11*(2+Math.sin(z*.09));
export const leaks=[{x:22,y:.65,z:107,radius:8},{x:-2.2,y:32.3,z:43,radius:4},{x:19,y:1,z:-15,radius:9},{x:-22,y:.65,z:37,radius:10},{x:5.8,y:5.9,z:84,radius:3.2},{x:1.55,y:12.45,z:-15.9,radius:3.8}];
export const deckAt=y=>heights.findIndex(h=>h<=y+.005);
export const cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(.5,.5,1,9),ring=new T.TorusGeometry(.45,.05,6,16),sphere=new T.SphereGeometry(.5,12,9);
const loader=new T.TextureLoader();
function texture(n){const t=loader.load('./'+n+'.webp'); t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4; if(!n.endsWith('-n'))t.colorSpace=T.SRGBColorSpace;return t}
export const oxide=texture('oxide'), normal=texture('oxide-n');
export const makeMat=(color=0xffffff,opts={})=>new T.MeshStandardMaterial({color,roughness:.76,metalness:.22,...opts});
export const steel=makeMat(),rust=makeMat(0xffffff,{map:oxide,normalMap:normal,normalScale:new T.Vector2(.65,.65)}),
hull=makeMat(0xffffff,{map:oxide,normalMap:normal,vertexColors:true,side:T.DoubleSide,normalScale:new T.Vector2(.62,.62)}),
floorMat=makeMat(0xffffff,{map:texture('lane'),normalMap:texture('lane-n'),side:T.DoubleSide,vertexColors:true,metalness:.33,roughness:.7}),
bottom=makeMat(0xffffff,{map:texture('silt'),normalMap:texture('silt-n'),metalness:0,roughness:.98,vertexColors:true});
export const buckets=[],portals=[],fleet=[],colonies=[];
export function batch(name,near=999) {
 const entries=new Map(),obj=new T.Group(); obj.name=name;
 const elem=(geo,x,y,z,w,h,d,col,mat=steel,yaw=0,rx=0,rz=0,q=null)=>{
  const matrix=new T.Matrix4().compose(V(x,y,z),q||new T.Quaternion().setFromEuler(new T.Euler(rx,yaw,rz,'YXZ')),V(w,h,d));
  const k=geo.id+'_'+mat.id;
  if(!entries.has(k))entries.set(k,{geo,mat,items:[]});
  entries.get(k).items.push([matrix,col])
 };
 const box=(...a)=>elem(cube,...a);
 const rod=(a,b,r,col,mat=steel)=>{const v=V(...b).sub(V(...a)),l=v.length();if(!l)return; const p=V(...a).lerp(V(...b),.5);elem(cylinder,...p.toArray(),r*2,l,r*2,col,mat,0,0,0,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))};
 const end=()=>{
  for(const {geo,mat,items} of entries.values()){
   const m=new T.InstancedMesh(geo,mat,items.length);items.forEach(([mt,color],i)=>{m.setMatrixAt(i,mt);m.setColorAt(i,new T.Color(color))});m.computeBoundingSphere();obj.add(m)
  }
  parent.add(obj);entries.clear();if(near<900)buckets.push([obj,new T.Box3().setFromObject(obj),near]);
  return obj
 };
 return {box,rod,elem,end,obj}
}
export function surface(material) {
 const p=[],t=[],c=[],i=[];
 const quad=(points,uvs,colors)=>{
  const a=p.length/3;
  for(let j=0;j<4;j++){p.push(...points[j]);t.push(...uvs[j]);let col=colors[j];if(!col?.isColor)col=new T.Color(col);c.push(col.r,col.g,col.b)}
  i.push(a,a+1,a+2,a,a+2,a+3)
 };
 const finish=(obj=parent)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);g.computeVertexNormals();let m=new T.Mesh(g,material);obj.add(m);return m
 };return {quad,finish}
}
// Spatial hash and oriented convex contacts for the 32 cm sub.
const hash=new Map(),cell=v=>Math.floor(v/6),key=(i,j,k)=>(i+256)*1048576+(j+256)*1024+k+256;
const ident=new T.Quaternion();
export function solid(x,y,z,w,h,d,yaw=0,pitch=0,roll=0,extra={}){
 let q=yaw||pitch||roll?new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')):ident;
 const half=V(w,h,d).multiplyScalar(.5),center=V(x,y,z),b={center,half,q,inv:q===ident?q:q.clone().invert(),...extra};
 const ext=q===ident?half.clone():new T.Box3(half.clone().negate(),half.clone()).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)).max;
 ext.addScalar(.25);
 for(let i=cell(x-ext.x);i<=cell(x+ext.x);i++)for(let j=cell(y-ext.y);j<=cell(y+ext.y);j++)for(let k=cell(z-ext.z);k<=cell(z+ext.z);k++){
  let a=key(i,j,k);if(!hash.has(a))hash.set(a,[]);hash.get(a).push(b)
 }
 return b
}
const at=p=>hash.get(key(cell(p.x),cell(p.y),cell(p.z)))||[],temp=V(),diff=V(),r=.16;
export function resolve(p,v){
 const floor=ground(p.x,p.z)+.32;if(p.y<floor){p.y=floor;v.y=Math.max(v.y,0)}
 p.y=Math.min(105,p.y);p.x=clamp(p.x,-181,181);p.z=clamp(p.z,-235,235);
 for(const b of at(p)){
  if(b.disabled)continue;
  const h=b.half;temp.subVectors(p,b.center);if(b.q!==ident)temp.applyQuaternion(b.inv);
  if(Math.abs(temp.x)>h.x+r||Math.abs(temp.y)>h.y+r||Math.abs(temp.z)>h.z+r)continue;
  diff.set(temp.x-clamp(temp.x,-h.x,h.x),temp.y-clamp(temp.y,-h.y,h.y),temp.z-clamp(temp.z,-h.z,h.z));
  const ds=diff.length();if(ds>=r)continue;
  if(ds<.00001){let u=h.x-Math.abs(temp.x),w=h.y-Math.abs(temp.y),f=h.z-Math.abs(temp.z);let axis=u<w&&u<f?'x':w<f?'y':'z';diff[axis]=Math.sign(temp[axis])||1}
  else diff.divideScalar(ds);
  if(b.q!==ident)diff.applyQuaternion(b.q);p.addScaledVector(diff,r-ds+.0002);v.addScaledVector(diff,-Math.min(0,v.dot(diff)))
 }
}
const ray=new T.Ray(),hit=V(),bounds=new T.Box3(),probe=V(),seen=new Set();
export function trace(p,dir,max=16){
 seen.clear();let best=max,obj=null;
 for(let dist=0;dist<best+1;dist+=1.2){
  probe.copy(p).addScaledVector(dir,dist);
  for(const b of at(probe)){
   if(b.disabled||seen.has(b))continue;seen.add(b);
   ray.origin.subVectors(p,b.center).applyQuaternion(b.inv);ray.direction.copy(dir).applyQuaternion(b.inv);
   bounds.min.copy(b.half).negate();bounds.max.copy(b.half);
   if(ray.intersectBox(bounds,hit)){
    let len=hit.distanceTo(ray.origin);if(len<best){best=len;obj=b}
   }
  }
 }
 return {dist:best,obj}
}
export function tiles(x0,x1,y0,y1,holes,paint,xs=[],ys=[]){
 const split=(a,b,set)=>[a,...new Set(set.filter(n=>n>a+.0001&&n<b-.0001).sort((a,b)=>a-b)),b];
 const us=split(x0,x1,[...xs,...holes.flatMap(([x,y,w,h])=>[x-w/2,x+w/2])]),vs=split(y0,y1,[...ys,...holes.flatMap(([x,y,w,h])=>[y-h/2,y+h/2])]);
 for(let i=0;i<us.length-1;i++)for(let j=0;j<vs.length-1;j++){
  const u=us[i],v=vs[j],U=us[i+1],V=vs[j+1];
  if(!holes.some(([x,y,w,h])=>Math.abs((u+U)/2-x)<w/2&&Math.abs((v+V)/2-y)<h/2))paint(u,U,v,V)
 }
}
export function sign(txt,width,height,fg='#101416',bg=null,weight='700',style='sans-serif'){
 const c=document.createElement('canvas');c.width=1024;c.height=Math.ceil(1024*height/width);const ctx=c.getContext('2d');
 if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,1024,c.height)}
 ctx.font=weight+' '+Math.round(c.height*.86)+'px '+style;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.fillText(txt,512,c.height*.54,1000);
 ctx.globalCompositeOperation='destination-out';for(let j=0;j<c.width*c.height*.021;j++){ctx.fillStyle='rgba(0,0,0,'+rand()*.83+')';ctx.fillRect(rand()*1024,rand()*c.height,1+rand()*3,rand()*5)}
 const t=new T.CanvasTexture(c);t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;let m=makeMat(0xffffff,{map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});return new T.Mesh(new T.PlaneGeometry(width,height),m)
}

