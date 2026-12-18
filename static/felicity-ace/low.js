import * as T from './three.module.min.js';
import {V,parent,buckets,clamp,oxide} from './core.js';
// A real-time triangle rasterizer is used only when the browser denies WebGL.
export async function makeCPU(canvas){
 const {instance}=await WebAssembly.instantiate(await (await fetch('./raster.wasm')).arrayBuffer());
 const cpu=instance.exports,mem=cpu.memory;
 const ctx=canvas.getContext('2d',{alpha:false}),camera=new T.PerspectiveCamera(61,1,.05,240);
 const textures=new WeakMap(),geo=new WeakMap(),frustum=new T.Frustum(),projection=new T.Matrix4(),local=new T.Matrix4(),m=new T.Matrix4(),tmp=new T.Matrix4(),b=new T.Sphere(),c=new T.Color(),up=V();
 let next=cpu.heap(),W,H,pix,level=1;
 const allocate=n=>{let base=next;next+=(n+15)&~15;if(next>mem.buffer.byteLength)mem.grow(Math.max(128,Math.ceil((next-mem.buffer.byteLength)/65536)));return base};
 const none=[0,0,0];
 function tex(t){
  if(!t?.image||!t.image.width)return none;if(textures.has(t))return textures.get(t);
  const el=document.createElement('canvas'),s=el.getContext('2d',{willReadFrequently:true}),img=t.image;
  const w=el.width=Math.min(img.width,1024),h=el.height=Math.min(img.height,1024);
  if(img.data){if(img.data.length!==w*h*4)return none;s.putImageData(new ImageData(new Uint8ClampedArray(img.data),w,h),0,0)}
  else s.drawImage(img,0,0,w,h);
  const ptr=allocate(w*h*4);
  new Uint8Array(mem.buffer,ptr,w*h*4).set(s.getImageData(0,0,w,h).data);
  const value=[ptr,w,h];textures.set(t,value);return value
 }
 function shape(g){
  if(geo.has(g))return geo.get(g);
  const a=g.attributes,n=a.position.count,l=g.index?.count||n;
  const off=allocate(n*48),idx=allocate(l*4),v=new Float32Array(mem.buffer,off,n*12),ind=new Uint32Array(mem.buffer,idx,l);
  const p=a.position.array,colors=a.finish||a.color,u=a.uv?.array,nrm=a.normal?.array;
  for(let i=0,k=0;i<n;i++,k+=12){
   v[k]=p[i*3];v[k+1]=p[i*3+1];v[k+2]=p[i*3+2];v[k+3]=u?u[2*i]:0;v[k+4]=u?u[2*i+1]:0;
   v[k+5]=colors?Math.sqrt(Math.max(0,colors.getX(i))):1;v[k+6]=colors?Math.sqrt(Math.max(0,colors.getY(i))):1;v[k+7]=colors?Math.sqrt(Math.max(0,colors.getZ(i))):1;
   v[k+8]=nrm?nrm[i*3]:0;v[k+9]=nrm?nrm[3*i+1]:1;v[k+10]=nrm?nrm[i*3+2]:0;v[k+11]=a.finish?a.finish.getW(i):0
  }
  if(g.index)ind.set(g.index.array);else for(let i=0;i<l;i++)ind[i]=i;
  const res={off,n,idx,l};geo.set(g,res);return res
 }
 function resize(q=level){
  level=q;const w=innerWidth,h=innerHeight;const f=Math.min(1,Math.sqrt(Math.min(1450000,990000*q*q)/(w*h)));
  W=canvas.width=Math.floor(w*f);H=canvas.height=Math.floor(h*f);pix=ctx.createImageData(W,H);
  camera.aspect=w/h;camera.fov=w/h<1?75:61;camera.updateProjectionMatrix()
 }
 resize();addEventListener('resize',()=>resize());
 const motes=Array.from({length:2200},()=>[Math.random()*40,Math.random()*40,Math.random()*40,Math.random()]);
 let matBuf;
 function object(o){
  const g=o.geometry,mat=o.material;
  if(!g.boundingSphere)g.computeBoundingSphere();
  const isCar=g.attributes.coat,source=tex(isCar?oxide:mat.map);
  const base=shape(g);let count=o.isInstancedMesh?o.count:1;
  for(let j=0;j<count;j++){
   if(o.isInstancedMesh){o.getMatrixAt(j,local);m.multiplyMatrices(o.matrixWorld,local)}else m.copy(o.matrixWorld);
   b.copy(g.boundingSphere).applyMatrix4(m);
   if(!frustum.intersectsSphere(b)||b.center.distanceTo(camera.position)-b.radius>105)continue;
   tmp.multiplyMatrices(camera.matrixWorldInverse,m);
   if(!matBuf||!matBuf.length)matBuf=new Float32Array(mem.buffer,cpu.mat(),16);
   matBuf.set(tmp.elements);
   let burn=-1;
   if(isCar){c.fromArray(isCar.array,4*j);burn=isCar.array[j*4+3]}
   else if(o.instanceColor){o.getColorAt(j,c);c.multiply(mat.color)}
   else c.copy(mat.color||{r:.43,g:.52,b:.54});
   cpu.draw(base.off,base.n,base.idx,base.l,Math.sqrt(c.r),Math.sqrt(c.g),Math.sqrt(c.b),burn,source[0],source[1],source[2],mat.transparent?1:0,mat.opacity)
  }
 }
 const list=[],trans=[],p=V();
 function draw(t,inside,exposure,lamp,pulse){
  const pos=camera.position;
  for(let [obj,bounds,threshold] of buckets)obj.visible=bounds.distanceToPoint(pos)<=threshold;
  parent.updateMatrixWorld();camera.updateMatrixWorld();projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(projection);
  const power=[0,.55,1,1.52][lamp];
  up.set(-.3,.81,-.5).transformDirection(camera.matrixWorldInverse);
  cpu.start(W,H,camera.projectionMatrix.elements[5]*H*.5,inside,power,exposure,camera.rotation.x,pulse,t,up.x,up.y,up.z);
  list.length=0;trans.length=0;
  parent.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&(!o.frustumCulled||frustum.intersectsObject(o)))(o.material.transparent?trans:list).push(o)});
  for(const o of list)object(o);
  for(const o of trans)object(o);
  cpu.finish();
  for(let pt of motes){
    p.set(pt[0]+t*.068,pt[1]-t*(.013+.018*pt[3]),pt[2]+t*.027).sub(pos);
    for(let i of ['x','y','z'])p[i]=((p[i]+20020)%40)-20;
    const r=p.length();if(r>20)continue;
    p.add(pos).applyMatrix4(camera.matrixWorldInverse);
    cpu.speck(p.x,p.y,-p.z,.011+.016*pt[3],(17+pt[3]*95)*(.26+.78*power)*(1-r/20))
  }
  pix.data.set(new Uint8ClampedArray(mem.buffer,cpu.out(),W*H*4));
  ctx.putImageData(pix,0,0)
 }
 return {draw,resize,camera}
}
