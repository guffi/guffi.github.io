import * as T from './three.module.min.js';
import * as fleet from './cars.js';

// A speculative deep Atlantic community. Invertebrates on exposed steel and
// wreckage are deliberately smaller than the mature colonies in the sediment.
const V = T.Vector3, C = T.Color, { sin, cos, PI, max, min, sqrt, abs } = Math;
const tau=2*PI;
const shade=(color,brightness)=>new C(color).multiplyScalar(brightness);

// Each animal is a single indexed surface assembled from a succession of
// profiles. Colors and pigment patterns are stored in linear vertex space.
class Body {
  p=[]; c=[]; ids=[];
  vertex(x,y,z,color) {
    this.p.push(x,y,z);
    const v=color.isColor ? color : new C(color);
    this.c.push(v.r,v.g,v.b);
  }
  rings(n,m,profile,close=true) {
    const off=this.p.length/3,step=close?n:n+1;
    for(let i=0;i<=m;i++){
      for(let j=0;j<step;j++){
        this.vertex(...profile(i/m,j/n*tau,i,j));
        if(i&&j<n) {
          const a=off+step*(i-1)+j, b=off+step*(i-1)+(j+1)%step;
          this.ids.push(a,b,a+step, b,b+step,a+step);
        }
      }
    }
  }
  oval(x,y,z,w,h,d,c,n=8,m=5){
    this.rings(n,m,(u,t)=>{
      const a=PI*(u-.5),f=cos(a);
      return [x+w*f*cos(t),y+h*f*sin(t),z+d*sin(a),c];
    });
  }
  // Tubular sweep with a parallel-transported cross-section frame.
  tube(path,n=5) {
    const a=path.map(p=>new V(p[0],p[1],p[2])),N=a.length;
    const axis=new V(),v=new V(),u=new V(1,0,0);
    this.rings(n,N-1,(_,t,i,j)=>{
      const p=path[i];
      if(!j){
        axis.subVectors(a[min(i+1,N-1)],a[max(i-1,0)]).normalize();
        v.crossVectors(axis,u);
        if(v.lengthSq()<.0001)v.crossVectors(axis,new V(0,0,1));
        v.normalize(); u.crossVectors(v,axis).normalize();
      }
      const dx=cos(t)*p[3],dy=sin(t)*(p[5]??p[3]);
      return [p[0]+u.x*dx+v.x*dy,p[1]+u.y*dx+v.y*dy,p[2]+u.z*dx+v.z*dy,p[4]];
    });
  }
  skin() {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    g.setIndex(this.ids); g.computeVertexNormals(); return g;
  }
}

// The lit upper and lower surfaces change continuously from the scaled head
// into the tapering tail. No horizontal billboard cutouts are used for fish.
function fish(kind){
  const b=new Body(), rat=kind==='grenadier', eel=kind==='eel';
  const base=rat?0x746e6b:eel?0x474454:0x507684,
        side=rat?0xb7af9f:eel?0x776a69:0xa8bec5,
        belly=rat?0xd9d3bb:eel?0xb8a9a0:0xc2ced0;
  // Distance from snout, midline, half-breadth, half-depth
  const p=rat ?
    [[0,.01,0,0],[.022,.02,.032,.016],[.055,.005,.051,.041],[.10,0,.063,.068],[.16,-.006,.068,.084],[.22,-.012,.063,.083],[.31,-.012,.051,.069],[.41,-.007,.036,.047],[.54,-.003,.023,.031],[.66,.002,.013,.021],[.79,.004,.008,.013],[.9,.005,.005,.008],[1,.006,.0004,.0005]]:
   eel?
    [[0,.015,0,0],[.04,.008,.024,.016],[.079,.004,.032,.025],[.13,.002,.038,.033],[.21,0,.036,.036],[.34,0,.034,.035],[.45,0,.033,.031],[.56,0,.027,.028],[.67,0,.022,.025],[.79,0,.015,.022],[.9,0,.009,.018],[.97,0,.005,.009],[1,0,.001,.001]]:
    [[0,.015,0,0],[.05,0,.048,.048],[.14,0,.073,.098],[.23,0,.074,.133],[.37,.002,.066,.132],[.52,.013,.05,.106],[.66,.02,.026,.067],[.76,.02,.02,.036],[.83,.023,.014,.026],[.86,.023,0,0]];
  const n=rat?16:eel?10:12;
  b.rings(n,p.length-1,(_,t,i,j)=>{
    const [z,y,w,h]=p[i],d=sin(t);
    const f=new C(side).lerp(new C(d>0?base:belly),abs(d));
    const streak=(abs(d-.38)<.06&&i>2)?.76:1;
    return [w*cos(t),y+h*d,z-.35,f.multiplyScalar(streak*(.95+.08*sin(4*i+j*2.7)))];
  });
  const eye=rat?[.063,.014,.102,.023]:eel?[.027,.013,.066,.009]:[.066,.028,.147,.05];
  for(const sign of [-1,1]) {
    const [x,y,z,s]=eye;
    b.oval(sign*x,y,z-.35,s*.48,s,s,0xd1bb93,9,5);
    b.oval(sign*(x+s*.2),y,z-.35,s*.42,s*.83,s*.86,0x101622,9,5);
    b.oval(sign*(x+s*.57),y+.21*s,z-.35-.2*s,s*.08,s*.22,s*.2,0xdfefea,5,3);
    const d=eel?.55:1;
    b.tube([[sign*.012*d,-.003,.018-.35,.002,0x332732],[sign*.045*d,-.014*d,.051-.35,.003,0x484040],[sign*.054*d,-.027*d,.105-.35,.001,0x3e3537]],4);
    b.tube([[sign*.052*d,-.04*d,-.212,.001,base],[sign*.067*d,-.012*d,-.18,.003,base],[sign*.056*d,.033*d,-.187,.001,base]],4);
    // Fanned pectorals
    b.rings(3,5,(u,t,i,j)=>{
      const q=t/tau;
      return [sign*d*(.054+q*(.064+.025*sin(PI*u))),d*(-.022-.032*u+.044*q),-.167+.061*u+.125*q,shade(side, .45+.16*(i%2)+.18*q)];
    },false);
  }
  const ridge=(top,start,finish,height)=>{
    b.rings(2,finish-start,(u,t,i)=>{
      const [z,y,,h]=p[start+i],f=t/tau;
      return [0,y+top*(h*.91 + f*height(u)),z-.35+f*.024*sin(PI*u),shade(base,.65+f*.68+.21*(i%2))];
    },false);
  };
  if(rat) {
    b.tube([[0,-.041,-.279,.0035,side],[0,-.069,-.259,.0022,belly],[0,-.089,-.244,.0004,belly]],4);
    ridge(1,4,7,u=>.11*sin(PI*u)*Math.pow(1-u,.82));
    ridge(1,7,12,u=>.029*(1-u*u));
    ridge(-1,6,12,u=>.033*(1-u*u));
  } else if(eel) {
    ridge(1,4,12,u=>.021*sin(PI*u));
    ridge(-1,5,12,u=>.016*sin(PI*u));
  } else {
    ridge(1,3,6,u=>.091*sin(PI*u)*(1-u));
    ridge(-1,5,7,u=>.034*sin(PI*u));
    for(const s of [-1,1]){
      b.rings(3,3,(u,t,i)=>{
        const f=t/tau;
        return [s*.005*u,.023+s*(.021*u+f*(.041+.078*u)),.449+.023*u+f*(.068+.122*u),shade(side,.43+.36*f+.09*(i%2))];
      },false);
      for(let i=0;i<5;i++)b.oval(s*(.055-i*.006),-.087+i*.013,.002+i*.056,.008,.007,.008,0xb5e7db,4,3);
    }
  }
  return b.skin();
}

function medusa(detail) {
  const b=new Body();
  const ribs=12;
  const bell=(u,t)=>{
    const lat=u*1.72, radius=sin(lat)*(.477+.02*cos(ribs*t)*u*u);
    return [radius*cos(t),cos(lat)*.393+.02*cos(t*ribs)*u*u,radius*sin(t)];
  };
  if(!detail) {
    b.rings(48,10,(u,t,i,j)=>{
      const p=bell(u,t);
      return [...p,shade(i===10?0xd3f8f6:j%4===0?0xc0e4e6:0x829aae,.89+u*.14)];
    });
  } else {
    // Radial canals, inner folded stomach, fine marginal tentacles
    b.oval(0,.15,0,.211,.12,.211,0xb77b76,14,7);
    for(let i=0;i<ribs;i++){
      const a=tau*i/ribs, c=cos(a), s=sin(a);
      b.tube(Array.from({length:10},(_,k)=>[...bell(k/9,a),.0055,0xa0cccf]),4);
      if(i%2===0)b.oval(c*.22,.087,s*.22,.089,.083,.086,0xd89476,9,5);
      const len=.9+.45*sin(i*3+.4);
      for(let h=0;h<2;h++){
        const angle=a+.23*h, r=.466-.013*h;
        b.tube(Array.from({length:13},(_,k)=>{
          const u=k/12, g=angle+u*.14*sin(6*u+i);
          return [r*cos(g)+.035*sin(k*.6+a),-.05-len*u*(1+h*.22),r*sin(g),.008*(1-u*.94),0xc7e2dc];
        }),3);
      }
    }
    for(let a=0;a<tau-.01;a+=PI/2){
      b.rings(3,32,(u,t,i,j)=>{
        const g=a+u*5+.3*sin(u*21+a), r=.14+.032*sin(43*u+a);
        const q=(t/tau-.5)*.136*(1-u*.74);
        return [(r+q)*cos(g),.114-u*(1.9+.38*sin(a))+.027*cos(83*u+t*.5),(r+q)*sin(g),shade(j%3===0?0xebd2b9:0xad837c,.81+.18*sin(63*u))];
      },false);
    }
  }
  return b.skin();
}

function anemone(golden) {
  const b=new Body(),stalk=golden?0xa64c25:0x946560,disc=golden?0xd58036:0xbca296,tip=golden?0xffdda3:0xf9e4d7;
  b.tube([[0,-.025,0,.065,0x493938],[0,.013,0,.049,stalk],[0,.069,0,.037,disc],[0,.094,0,.055,stalk],[0,.101,0,.061,disc],[0,.093,0,.008,stalk]],13);
  for(let i=0;i<36;i++){
    const t=i*2.39996,u=i/36, c=cos(t),s=sin(t);
    const span=.036+.082*u, high=.057+.036*sin(t*4.8)-.023*u;
    const point=(k,r,d)=>{
      const a=.016+.03*u+k*(span+.007*sin(4*k+i));
      return [c*a+.012*k*sin(i+6*k),.095+high*k+.024*sin(k*PI),s*a,r,d];
    };
    b.tube([point(0,.0078,stalk),point(.31,.0066,disc),point(.7,.0049,tip),point(.94,.0028,tip),point(1,.0002,tip)],4);
  }
  return b.skin();
}
function sponges() {
  const b=new Body();
  for(let i=0;i<4;i++){
    const t=2.4*i,r=i===0?0:.123,c=r*cos(t),s=r*sin(t),height=i===0?.285:.125+.072*sin(t*1.6);
    const profile=[[-.12,.3,0x4a4741],[.17,.54,0x9f9076],[.51,.91,0xaba98d],[.84,1,0xc0bda6],[1,.87,0xdddfc5],[1,.67,0xf3ecd1],[.75,.69,0x7d7462],[.53,.61,0x36332b],[.44,.004,0x2d2925]];
    b.rings(13,profile.length-1,(_,a,k,j)=>{
      const [f,w,col]=profile[k],q=w*height*.35*(1+.07*sin(5*a+.5*f));
      return [c*(.69+f*.43)+q*cos(a),f*height+.006*sin(4*a),s*(.69+f*.43)-q*sin(a),shade(col,.86+.13*sin(3.43*j+k*.51))];
    });
  }
  return b.skin();
}
function pen() {
  const b=new Body();
  const stem=u=>[.15*u*u,-.05+u*.91,.06*u*u];
  b.tube(Array.from({length:14},(_,i)=>[...stem(i/13),.017-.011*i/13,i>3?0xcd8271:0xbb8b75]),6);
  for(let i=0;i<21;i++)for(const d of [-1,1]) {
    const u=.26+.034*i+.009*d,[x,y,z]=stem(u);
    const l=.066+.114*sin((i+1)/22*PI);
    b.tube([[x,y,z,.009,0x9c5e55],[x+d*l*.32,y+.012,z+.013,.014,0xd47e61],[x+d*l*.78,y+.045,z+.021,.0094,0xe9a07b],[x+d*l,y+.073,z+.026,.001,0xffddb2]],4);
  }
  return b.skin();
}
function brittle() {
  const b=new Body();
  b.oval(0,.022,0,.045,.02,.045,0xeeb876,10,5);
  for(let j=0;j<5;j++){
    const t=j*tau/5;
    b.tube(Array.from({length:14},(_,k)=>{
      const u=k/13, r=.014+.218*u, a=t+.31*sin(u*5+j);
      return [r*cos(a),.019+.013*sin(5*u),r*sin(a),.014-.013*u,k%2?0xa64925:0xfb9662];
    }),5);
  }
  return b.skin();
}
function shrimp() {
  const b=new Body(),red=0xc8381b,pink=0xf88156,orange=0xe45121;
  const body=[[0,.072,-.106,.001,pink],[0,.056,-.055,.013,orange],[0,.056,-.029,.025,red],[0,.056,.001,.023,orange]];
  for(let j=0;j<6;j++){
    const r=.021-j*.002;
    body.push([0,.058-.0014*j*j,.011+j*.015,r,pink],[0,.057-.0014*j*j,.018+j*.015,r*.89,red]);
  }
  b.tube(body,8);
  for(const d of [-1,1]){
    b.oval(d*.016,.068,-.052,.007,.007,.008,0x2c1817,8,4);
    b.tube([[0,.024,.092,.008,red],[d*.013,.025,.113,.014,pink,.004],[d*.017,.028,.128,.001,red]],5);
    b.tube([[d*.012,.065,-.047,.0023,red],[d*.023,.081,-.103,.0018,orange],[d*.046,.083,-.163,.0011,pink],[d*.088,.055,-.243,.0003,pink]],4);
    for(let i=0;i<6;i++) {
      const z=-.04+i*.013;
      b.tube([[d*.013,.044,z,.003,red],[d*.034,.028,z-.008,.0029,pink],[d*.045,.015,z-.023,.0019,red],[d*.049,.002,z-.016,.0005,pink]],4);
    }
  }
  return b.skin();
}

// Camera-facing, depth-tested wisps with independent billows, eddies and
// droplets. A single tiny noise texture keeps the transparent shader cheap.
function turbidity(parent,leaks,rand) {
  if(!leaks.length)return ()=>{};
  const N=128, data=new Uint8Array(N*N*4);
  const noise=Float32Array.from({length:64*64},rand);
  const at=(x,y)=>noise[(x&63)+(y&63)*64];
  const sm=x=>x*x*(3-2*x);
  function n(x,y) {
    const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j);
    return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;
  }
  for(let i=0;i<N*N;i++){
    const x=(i%N)/N, y=Math.floor(i/N)/N;
    let f=0;
    for(let s=1;s<=16;s*=2)f+=n(x*4*s+.3,y*4*s+.16)/s;
    const edge=max(0,1-4*((x-.5)**2+(y-.5)**2));
    data[i*4]=data[i*4+1]=data[i*4+2]=255;
    data[i*4+3]=min(255,235*edge*edge*max(0,f-.37));
  }
  const map=new T.DataTexture(data,N,N);
  map.magFilter=T.LinearFilter; map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true; map.needsUpdate=true;
  const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide});
  mat.forceSinglePass=true;
  const g=new T.PlaneGeometry(1,1);
  const sources=leaks.map((l,i)=>({
    center:new V(l.x,l.y,l.z),
    inside:abs(l.x)<16.2&&abs(l.z)<100&&l.y>1&&l.y<35,
    scale:min(1.7,max(.55,(l.radius||5)*.16)),
    color:new C([0x969657,0x897043,0x758860,0xaf935e][i%4]),
    a:rand()*1.5-.75,
    flecks:Array.from({length:46},(_,k)=>({phase:(k+rand())/46,spin:rand()*tau,dx:rand()-.5,dz:rand()-.5,rate:.032+rand()*.05,drop:k%2===0}))
  }));
  const mesh=new T.InstancedMesh(g,mat,sources.length*46),tr=new T.Matrix4(), tint=new C();
  const fades=new T.InstancedBufferAttribute(new Float32Array(sources.length*46),1);
  fades.setUsage(T.DynamicDrawUsage);
  g.setAttribute('cloudOpacity',fades);
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float cloudOpacity; varying float cloudAmount;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 mvPosition=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.0);
      cloudAmount=cloudOpacity*smoothstep(.15,.83,-mvPosition.z);
      mvPosition.xy+=mat2(instanceMatrix)*transformed.xy;
      gl_Position=projectionMatrix*mvPosition;
    `);
    shader.fragmentShader='varying float cloudAmount;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      diffuseColor.a*=cloudAmount;
    `);
  };
  mat.customProgramCacheKey=()=> 'drifting-silt';
  mesh.name='Suspended material'; mesh.frustumCulled=false; mesh.visible=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  parent.add(mesh);
  return (cam,time)=>{
    let count=0;
    for(const src of sources){
      const {x,y,z}=src.center, d=cam.distanceToSquared(src.center);
      if(d>900 || (src.inside&&abs(cam.y-y)>5))continue;
      const scale=src.scale,fade=min(1,(900-d)/320);
      for(const f of src.flecks){
        if(f.drop&&d>196)continue;
        const u=(f.phase+time*f.rate)%1, a=src.a+f.spin*.1;
        const adv=(1.45+1.53*u)*u*scale, w=u*scale;
        const x1=x+cos(a)*adv+(f.dx*1.6+.27*sin(f.spin+time*.6))*w,
              y1=y+(src.inside?.55:1.75*scale)*(1-(1-u)**3)+sin(time*.61+f.spin)*w*.16,
              z1=z+sin(a)*adv+(f.dz*1.7+.51*cos(f.spin+time*.44))*w;
        const q=f.drop?.013+.053*f.dz*f.dz:(.87+u*2.88+f.dx*.71)*scale;
        tr.makeRotationZ(f.spin+time*f.dz*.49);
        tr.elements[0]*=q*1.28; tr.elements[1]*=q*1.28;
        tr.elements[4]*=q; tr.elements[5]*=q;
        tr.setPosition(x1,y1,z1); mesh.setMatrixAt(count,tr);
        tint.copy(src.color).multiplyScalar(f.drop?1.64:.35+f.dz*.37);
        mesh.setColorAt(count,tint);
        fades.setX(count,fade*min(1,u*7)*(1-u*u)*(f.drop?2.8:.94));
        ++count;
      }
    }
    mesh.visible=count>0;
    if(count){
      mesh.count=count;
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor.needsUpdate=true;
      fades.needsUpdate=true;
    }
  };
}

export function createLife({parent,ground,cars=[],leaks=[],rand=Math.random,camera=null}) {
  const R=(a,b)=>a+(b-a)*rand();
  const time={value:0}, groups=[];
  const transform=new T.Object3D();
  const mats={};
  function material(label){
    if(mats[label])return mats[label];
    const translucent=label==='bell'||label==='arms';
    const m=new T.MeshPhongMaterial({
      vertexColors:true,side:T.DoubleSide,
      specular:translucent?0x9abdc5:0x282731,shininess:translucent?45:28,
      emissive:translucent?(label==='bell'?0x1e414c:0x203539):0x000000,
      transparent:translucent,opacity:translucent?(label==='bell'?.43:.84):1,
      depthWrite:!translucent
    });
    m.forceSinglePass=true;
    m.onBeforeCompile=shader=>{
      shader.uniforms.lifeTime=time;
      shader.vertexShader='uniform float lifeTime; attribute vec3 flexData;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float bodySeed=dot(instanceMatrix[3].xyz,vec3(.62,.27,.54));
        float angle=lifeTime*flexData.x+bodySeed+flexData.z;
        if(flexData.x < 0.0){
          float pump=sin(lifeTime*2.18+bodySeed);
          transformed.xz*=1.0+.105*pump*clamp(1.0-position.y*2.,0.,1.);
          transformed.y-=pump*.064;
          transformed.x+=flexData.y*(.67*sin(angle)+.85);
          transformed.z+=flexData.y*.67*cos(angle*1.18);
        } else {
          transformed.x+=sin(angle)*flexData.y;
          transformed.z+=cos(angle*1.07)*flexData.y*.1;
        }
      `);
    };
    m.customProgramCacheKey=()=> 'biology-v1';
    return mats[label]=m;
  }
  function batch(name,geometry,range,limit,motion=0,style='shell'){
    const p=geometry.getAttribute('position'), flex=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      if(motion<0)flex.push(-1.39,max(0,-y)*.156,3.8*y+x*.35);
      else if(motion>1.5){
        const body=max(0,z+.31);
        flex.push(motion,.135*body*body+.002,-z*(motion<3.2?10.:6.9));
      } else flex.push(motion, motion*max(0,y-.045)*.115,x*6+z*2-y*3);
    }
    geometry.setAttribute('flexData',new T.Float32BufferAttribute(flex,3));
    const mesh=new T.InstancedMesh(geometry,material(style),limit);
    mesh.name=name; mesh.visible=false; mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parent.add(mesh);
    const group={mesh,centers:[],candidates:[],range,limit};
    groups.push(group);
    return group;
  }
  const ivory=batch('Ivory anemones',anemone(false),10,14,1.31),
        amber=batch('Amber anemones',anemone(true),10,10,1.16),
        glass=batch('Vase sponges',sponges(),12,16),
        quills=batch('Sea pens',pen(),19,14,.58),
        stars=batch('Brittle stars',brittle(),9,9),
        prawns=batch('Deep red shrimp',shrimp(),7,6),
        silver=batch('Small silver fish',fish('silver'),24,16,6.1),
        grenadiers=batch('Grenadiers',fish('grenadier'),31,8,3.34),
        eels=batch('Cutthroat eels',fish('eel'),27,5,2.7),
        bell=batch('Medusa bells',medusa(false),28,4,-1,'bell'),
        arms=batch('Medusa canals and arms',medusa(true),28,4,-1,'arms');
  bell.mesh.renderOrder=2; arms.mesh.renderOrder=1;

  function fix(group,x,y,z,scale,yaw,roll=0,pitch=0,origin=null) {
    transform.position.set(x,y,z);
    transform.rotation.set(pitch,yaw,roll,'YXZ');
    transform.scale.setScalar(scale); transform.updateMatrix();
    const matrix=transform.matrix.clone();
    if(origin)matrix.premultiply(origin);
    group.centers.push({matrix,center:new V().setFromMatrixPosition(matrix),radius:scale*(group===quills?1:.46)});
  }
  // Existing seabed colonies in irregular patches near the hull and runout.
  const beds=[[19,112],[22,115],[14,110],[9,115],[-8,110],
    [24,78],[-22,74],[24,-95],[0,-110],[-4,-107]];
  for(let i=0;i<118;i++){
    if(i<90)beds.push([(rand()<.5?-1:1)*R(18,55),R(-116,116)]);
    else beds.push([R(-27,27),(rand()<.5?-1:1)*R(105,145)]);
  }
  for(const [x,z] of beds) {
    const type=rand()<.48?quills:glass;
    const n=R(5,11);
    for(let j=0;j<n;j++){
      const a=R(0,tau),r=R(.13,2.88), xx=x+cos(a)*r,zz=z+sin(a)*r;
      const k=rand();
      const animal=k<.5?type:k<.68?stars:k<.82?glass:k<.94?ivory:amber;
      fix(animal,xx,ground(xx,zz)-.008,zz,R(.48,1.42),R(0,tau),R(-.12,.12));
    }
  }

  for(const car of cars){
    transform.position.set(car.x,car.y,car.z);
    transform.rotation.set(car.pitch||0,car.yaw||0,car.roll||0,'YXZ');
    transform.scale.setScalar(1); transform.updateMatrix();
    const origin=transform.matrix.clone(), mirror=rand()<.5?-1:1;
    const spots=Object.fromEntries(['roof','window','hood','tire','seat'].map(s=>[s,fleet.anchor(car.model??0,s)]));
    const {roof,window:win,hood,tire,seat}=spots;
    const dimensions=fleet.models[car.model??0];
    const tall=(car.height??dimensions.height)>1.6;
    const roofSpecies=rand()<.6?ivory:amber;
    for(let i=0;i<5;i++){
      const u=i*.68, d=.13*i;
      fix(i===3?glass:roofSpecies,roof.x+mirror*(.08+sin(u)*d)-.08,roof.y-.009-.019*d,roof.z+cos(u)*d*.55,R(.40,i===0?1.1:.84),R(0,tau),0,0,origin);
    }
    fix(prawns,-mirror*(car.width??dimensions.width)*.135,roof.y-.007,roof.z+.07,R(.78,1.12),R(0,tau),0,0,origin);
    fix(rand()<.4?glass:ivory,mirror*hood.x,hood.y+.017,hood.z,.76,0,0,-.17,origin);
    fix(stars,-mirror*hood.x,hood.y+.02,hood.z,.68,0,0,-.123,origin);
    for(const side of [-1,1]){
      fix(rand()<.58?ivory:amber,side*tire.x,tire.y,tire.z,R(.46,.79),0,-side*PI/2,0,origin);
      // A broken pane has no supporting surface. Use the exposed sill,
      // cushion and head restraint as anchor points instead.
      fix(amber,side*win.x*1.065,seat.y+.053,win.z,.54,0,-side*(tall?1.13:.94),0,origin);
      fix(ivory,side*seat.x,seat.y-.164,seat.z-.043,.84,R(0,tau),0,0,origin);
      fix(prawns,side*seat.x,seat.y+.326,seat.z+.229,.86,side*1.54,0,0,origin);
    }
  }

  // Tangents to closed, inclined paths drive body orientation. The tails flex
  // separately so fish glide through the turn rather than pivoting in place.
  function swim(species,x,y,z,size,rx,rz,a=R(0,tau),speed=R(.061,.108),offset=0){
    species.centers.push({center:new V(x,y,z),size,rx,rz,a,speed,offset,drift:new V()});
  }
  function school(x,y,z,count){
    const a=R(0,tau), speed=R(.12,.2)*(rand()<.5?1:-1);
    for(let i=0;i<count;i++){
      const u=i*.42;
      swim(silver,x+R(-.66,.66),y+R(-.54,.54),z+R(-.48,.48),R(.25,.44),R(1.86,2.50),R(1.64,2.38),a+u*.36,speed,R(0,tau));
    }
  }
  function jelly(x,y,z,size){
    const q={center:new V(x,y,z),size,a:R(0,tau),jelly:true};
    bell.centers.push(q); arms.centers.push(q);
  }
  jelly(29.8,16.56,122.4,.74);
  school(17.7,12.25,121.2,7);
  school(26.8,17.4,108.7,5);
  swim(grenadiers,18.3,2.63,111.7,.95,1.81,1.52);
  swim(grenadiers,17.6,2.25,114.6,.68,2.02,1.46);
  swim(eels,18.2,2.4,112.3,.91,2.9,1.12);
  for(const s of [-1,1]){
    for(let i=0;i<11;i++){
      const x=s*R(22,33),z=-102+i*20+R(-5,5);
      const h=max(ground(x,z),ground(x-3,z+1),ground(x+3,z-1),ground(x,z+3),ground(x,z-3));
      swim(grenadiers,x,h+R(1.1,3.8),z,R(.67,1.03),R(2.4,3.5),R(2.6,4.2));
      if(i%2===0)swim(eels,x+2*s,h+R(.75,1.9),z,R(.87,1.28),R(1.4,2.3),R(2.5,3.7));
      if(i%3!==0)school(s*R(20.3,28),R(5,24),z,4+Math.floor(rand()*5));
      if(i%2===1)jelly(s*R(22,40),R(6,30),z,R(.26,.65));
    }
    jelly(s*7,16,s*111,.49);
    school(-2,15,s*109,5);
    swim(grenadiers,-4,2.2,s*107,.79,3.6,1.7);
  }

  const clouds=turbidity(parent,leaks,rand);
  const position=new V(), euler=transform.rotation, cull=new T.Matrix4();
  const frustum=new T.Frustum(), vp=new T.Matrix4(), sphere=new T.Sphere();
  function inView(p,r){
    if(!camera)return true;
    sphere.center.copy(p); sphere.radius=r;
    return frustum.intersectsSphere(sphere);
  }
  const byDistance=(a,b)=>a.d2-b.d2;
  return function updateLife(cam,t,delta=1/60){
    if(camera) {
      camera.updateWorldMatrix(true,false);
      vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(vp);
    }
    time.value=t;
    clouds(cam,t);
    for(const group of groups){
      const {mesh,range,limit}=group, far2=range*range;
      let count=0;
      const candidates=group.candidates;
      candidates.length=0;
      for(const q of group.centers){
        const d2=cam.distanceToSquared(q.center);
        if(d2>(q.size?far2*1.38:far2))continue;
        if(!q.size && !inView(q.center,q.radius))continue;
        q.d2=d2;
        candidates.push(q);
      }
      if(candidates.length>limit)candidates.sort(byDistance);
      for(const q of candidates){
        const {center,rx,rz,a,speed,size,offset,d2}=q;
        if(!size){
          if(d2<far2*.72)mesh.setMatrixAt(count,q.matrix);
          else {
            const k=min(1,(1-d2/far2)*3.58);
            mesh.setMatrixAt(count,cull.copy(q.matrix).scale(position.setScalar(k)));
          }
        } else {
          position.copy(center);
          if(q.jelly) {
            position.x+=.59*sin(.093*t+a);
            position.z+=.51*cos(.081*t+a);
            position.y+=.36*sin(.24*t+a)+.051*sin(2.18*t+a);
            euler.set(.11*cos(.24*t+a),.067*t+a,.18*sin(.146*t+a),'YXZ');
          } else {
            const u=t*speed+a,v=1.84*u+offset;
            position.x+=rx*cos(u);
            position.z+=rz*sin(u);
            position.y+=.345*sin(v)+.048*sin(5*u);
            // Nearby fish shy from the hull of the approaching sub. Keep
            // the offset damped when they settle back into a school.
            const d=max(.03,position.distanceTo(cam)), away=max(0,1-d/2.6);
            const rate=away>.1?3.5:.73;
            const vx=((position.x-cam.x)*away/d*1.56-q.drift.x)*rate;
            const vy=((position.y-cam.y)*away/d*.44-q.drift.y)*rate;
            const vz=((position.z-cam.z)*away/d*1.56-q.drift.z)*rate;
            const step=min(.08,delta);
            q.drift.x+=vx*step; q.drift.y+=vy*step; q.drift.z+=vz*step;
            position.add(q.drift);
            const dx=-rx*sin(u)*speed+vx,dz=rz*cos(u)*speed+vz,dy=speed*(.6348*cos(v)+.24*cos(5*u))+vy;
            euler.set(Math.atan2(dy,sqrt(dx*dx+dz*dz)),Math.atan2(-dx,-dz),.076*sin(v)-speed*.48,'YXZ');
          }
          const q2=cam.distanceToSquared(position);
          if(q2>=far2 || !inView(position,size*(q.jelly?2.45:.87)))continue;
          transform.position.copy(position);
          transform.scale.setScalar(size*min(1,(1-q2/far2)*4.5));
          transform.updateMatrix();
          mesh.setMatrixAt(count,transform.matrix);
        }
        if(++count>=limit)break;
      }
      mesh.visible=!!count;
      if(count){
        mesh.count=count;
        mesh.instanceMatrix.needsUpdate=true;
      }
    }
  };
}
