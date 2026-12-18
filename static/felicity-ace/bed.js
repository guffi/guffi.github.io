import * as T from './three.module.min.js';
import {parent,V,rand,ground,solid,batch,steel,rust,cylinder,bottom,fleet,leaks,buckets} from './core.js';
import {models} from './cars.js';

// The wreck has not been mapped here. The runout and volcanic seabed are a
// procedural interpretation, anchored to the same heightfield as navigation.
export function makeBed() {
  let s=(rand()*4294967296)>>>0;
  const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const R=(a,b)=>a+(b-a)*r(), pick=a=>a[Math.floor(r()*a.length)];
  const {sin,cos,abs,min,max,sqrt,floor,ceil,exp,PI:pi}=Math, tau=2*pi;
  const outside=fleet.filter(p=>p.exterior).map(p=>{
    const model=models[p.model]||{};
    const a=p.yaw||0,w=p.width||model.width||1.92,d=p.length||model.length||4.65,h=p.height||model.height||1.58;
    const offset=V(0,h*.48,0).applyEuler(new T.Euler(p.pitch||0,a,p.roll||0,'YXZ'));
    const over=abs(p.roll||0)>.7;
    return {x:p.x+offset.x,z:p.z+offset.z,a,c:cos(a),s:sin(a),w:over?h:w,d,over};
  });
  const vents=leaks.filter(p=>p.y<2);
  const clear=(x,z,margin)=>{
    if(abs(x)<16.85+margin && abs(z)<100.6+margin)return false;
    for(const p of outside){
      const dx=x-p.x,dz=z-p.z;
      if(abs(dx)>5+margin||abs(dz)>5+margin)continue;
      if(abs(p.c*dx-p.s*dz)<p.w*.5+margin && abs(p.s*dx+p.c*dz)<p.d*.5+margin)return false;
    }
    for(const p of vents)if((x-p.x)**2+(z-p.z)**2<(margin+1.6)**2)return false;
    return true;
  };

  // Oriented, rounded contact shadows are accumulated once in a linear 8-bit
  // footprint. Project in world x/z onto the silt, without floating quads.
  const W=1024,H=2048,ppm=6,mask=new Uint8Array(W*H).fill(255);
  function stain(x,z,w,d,a,weight,soft=.4) {
    const c=cos(a),q=sin(a),A=w*.5,B=d*.5;
    const dx=abs(A*c)+abs(B*q),dz=abs(A*q)+abs(B*c);
    const x0=max(1,floor(W*.5+(x-dx)*ppm)),x1=min(W-2,ceil(W*.5+(x+dx)*ppm));
    const z0=max(1,floor(H*.5+(z-dz)*ppm)),z1=min(H-2,ceil(H*.5+(z+dz)*ppm));
    if(x1<x0||z1<z0)return;
    for(let j=z0;j<=z1;j++){
      const v=(j+.5-H*.5)/ppm-z;
      for(let i=x0;i<=x1;i++){
        const u=(i+.5-W*.5)/ppm-x;
        const f=max(0,(abs(c*u-q*v)/A-1+soft)/soft),g=max(0,(abs(q*u+c*v)/B-1+soft)/soft);
        const t=max(0,1-sqrt(f*f+g*g)),k=i+W*j;
        mask[k]=max(9,Math.round(mask[k]*(1-weight*t*t*(3-2*t))));
      }
    }
  }
  for(const p of outside) {
    stain(p.x,p.z,p.w+2.55,p.d+2.3,p.a,.66,.82);
    stain(p.x,p.z,p.w+.36,p.d+.15,p.a,.69,.32);
    if(p.over)continue;
    for(const j of [-1,1])for(const k of [-1,1]){
      const u=j*p.w*.425,v=k*p.d*.313;
      stain(p.x+p.c*u+p.s*v,p.z-p.s*u+p.c*v,.81,.94,p.a,.71,.71);
    }
  }
  const ao=new T.DataTexture(mask,W,H,T.RedFormat);
  ao.generateMipmaps=true;ao.magFilter=T.LinearFilter;ao.minFilter=T.LinearMipmapLinearFilter;
  const silt=bottom.clone(),basalt=bottom.clone();
  silt.name='Silt and depositional shadows';
  silt.onBeforeCompile=shader=>{
    shader.uniforms.uFootprint={value:ao};
    shader.vertexShader='varying vec2 vBedUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vBedUV=vec2(.5)+position.xz*vec2(6./1024.,6./2048.);
    `);
    shader.fragmentShader='varying vec2 vBedUV;\nuniform sampler2D uFootprint;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        diffuseColor.rgb*=texture2D(uFootprint,vBedUV).r;
      `);
  };
  basalt.name='Pitted basalt';
  basalt.normalScale=new T.Vector2(1.47,1.47);
  // Coarse outside the survey, fine around the hull. Coincident edges keep
  // adjacent sectors watertight even as one of them leaves the camera frustum.
  const sx=[-200,-64,0,64,200],sz=[-250,-144,-72,0,72,144,250];
  for(let ix=0;ix<sx.length-1;ix++)for(let iz=0;iz<sz.length-1;iz++){
    const L=sx[ix],U=sx[ix+1],A=sz[iz],B=sz[iz+1];
    const nx=abs(L+U)>150?56:52,nz=abs(A+B)>300?44:57;
    const n=(nx+1)*(nz+1),p=new Float32Array(3*n),t=new Float32Array(2*n),c=new Float32Array(3*n),idx=new Uint16Array(nx*nz*6);
    let ei=0;
    for(let j=0;j<=nz;j++){
      const z=A+(B-A)*j/nz;
      for(let i=0;i<=nx;i++){
        const x=L+(U-L)*i/nx, k=i+j*(nx+1),y=ground(x,z);
        const scarp=max(0,abs(x)-106)*.00072;
        p[k*3]=x;p[k*3+1]=y-scarp;p[k*3+2]=z;
        const warp=sin(.068*x+.048*z)+.42*cos(.117*x-.113*z);
        t[k*2]=(x*.87-z*.49+.89*warp)/11.64;
        t[k*2+1]=(x*.49+z*.87+.89*sin(z*.089+x*.124))/11.64;
        const u=max(0,abs(x)-12.8),v=max(0,abs(z+1.3)-89.4);
        const shade=1-.86*exp(-.017*u*u-.0064*v*v);
        const ripple=sin(x*.48+z*.21+warp*2.7),pool=.51*sin(.23*x-.07*z)+.49*cos(.32*z+.11*x);
        const k1=shade*(.905+.126*warp+.079*ripple+.086*pool);
        let seep=0,edge=0;
        for(const leak of vents){
          const qz=z-leak.z,qx=x-leak.x-.52*qz,rr=(qx*qx+qz*qz*.54)/(leak.radius*leak.radius);
          if(rr<3){const q=exp(-rr*2.6);seep+=q;edge+=q*(1-q)*4;}
        }
        c[k*3]=k1*(1.015+.054*pool-.43*seep+.096*edge);
        c[k*3+1]=k1*(1.026+.051*warp-.33*seep+.075*edge);
        c[k*3+2]=k1*(1.037-.06*pool-.51*seep-.13*edge);
        if(i<nx&&j<nz){
          const m=k+nx+1;
          idx[ei++]=k;idx[ei++]=m;idx[ei++]=m+1;idx[ei++]=k;idx[ei++]=m+1;idx[ei++]=k+1;
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(new T.BufferAttribute(idx,1));
    geo.setAttribute('position',new T.BufferAttribute(p,3));
    geo.setAttribute('uv',new T.BufferAttribute(t,2));
    geo.setAttribute('color',new T.BufferAttribute(c,3));
    geo.computeVertexNormals();geo.computeBoundingBox();
    const mesh=new T.Mesh(geo,silt);mesh.name='Abyssal plain';parent.add(mesh);
    buckets.push([mesh,geo.boundingBox,124]);
  }
  // Fractured, partially buried boulders. Perturb shared corners by position,
  // then mix flat and averaged normals for chipped block edges.
  function stone(detail,seed){
    const g=new T.IcosahedronGeometry(1,detail),p=g.getAttribute('position'),uv=g.getAttribute('uv');
    const col=new Float32Array(p.count*3),keys=[],map=new Map();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const h=.93+.119*sin(4.4*x+z*2.1+seed)*cos(y*4.3-z*3.2)+.108*cos(7*y+3*z+seed);
      const xx=x*h+.104*y*seed/5,yy=(y>.46?.46+(y-.46)*.51:y)*h+.085*x-.096*z,zz=z*h+.155*x*y;
      p.setXYZ(i,xx,yy,zz);
      const key=[xx,yy,zz].map(v=>Math.round(v*10000)).join('/');
      if(!map.has(key))map.set(key,V());
      keys.push(key);
      const b=(.41+.34*min(1,max(-.82,yy))+.088*h+.042*sin(11*z-5*x))*(1+.074*seed);
      col[3*i]=b*.83;col[3*i+1]=b*.91;col[3*i+2]=b*.986;
    }
    g.computeVertexNormals();
    const n=g.getAttribute('normal');
    for(let i=0;i<n.count;i++)map.get(keys[i]).add(V().fromBufferAttribute(n,i));
    for(const v of map.values())v.normalize();
    for(let i=0;i<n.count;i++){
      const N=V().fromBufferAttribute(n,i),a=abs(N.x),b=abs(N.y),c=abs(N.z);
      uv.setXY(i,(a>b&&a>c?p.getZ(i):p.getX(i))*.51,(b>c&&b>a?p.getZ(i):p.getY(i))*.51);
      N.lerp(map.get(keys[i]),.55).normalize();n.setXYZ(i,N.x,N.y,N.z);
    }
    g.setAttribute('color',new T.BufferAttribute(col,3));return g;
  }
  const stones=[stone(0,1),stone(1,3),stone(2,4.7)];
  const rim=Array.from({length:8},()=>batch('Volcanic scarps',106));
  const reef=Array.from({length:5},()=>batch('Basalt blocks',72));
  const gravel=[-1,0,1].map(()=>batch('Pebbles and shell hash',34));
  function rock(x,z,w,h,d,yaw=r()*tau,far=false){
    if (!far&&!clear(x,z,max(w,d)*.51+.16))return;
    const level=far?1:w>5.8?2:w>.71?1:0;
    const y=ground(x,z)-h*.061;
    const sector=max(0,min(4,floor((z+155)/62)));
    const pack=far?rim[(x>0?4:0)+max(0,min(3,floor((z+250)/125)))]:level===0?gravel[z< -44?0:z<49?1:2]:reef[sector];
    pack.elem(stones[level],x,y,z,w*.58,h*.79,d*.55,pick([0xe3e6e1,0xc5c8ca,0xd7cec2,0xdfd7ca,0x909da2]),basalt,yaw,R(-.17,.17),R(-.12,.12));
    if (h>.67){
      // A low broad collider and a narrower upper one leave shoulders round.
      solid(x,y+h*.08,z,w*.85,h*.5,d*.85,yaw);
      solid(x,y+h*.358,z,w*.62,h*.381,d*.632,yaw);
    }
    if(!far&&w>.29)stain(x,z,w*1.79+.29,d*1.72+.29,yaw,.73,.75);
  }
  for(const side of [-1,1]){
    for(let i=0;i<38;i++){
      const x=side*R(76,193),z=R(-230,230),a=R(-.62,.62),n=R(5,20);
      for(let j=0;j<5;j++){
        const u=R(-3.3,3.3),v=(j-2)*n*.61;
        rock(x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v,R(.7,1.42)*n,R(.5,1.8)*n,R(.7,1.48)*n,a+R(-.3,.3),true);
      }
    }
    for(let i=0;i<21;i++){
      const x=R(-95,95),z=side*R(165,242);
      rock(x,z,R(6,27),R(4,17),R(6,24),R(-1,1),true);
    }
  }
  const clusters=[[4,111,1.58],[26,113,2.1],[12,105,1.12],[-8,118,2.87],[-19,109,3.86],[30,99,4.1],[32,118,3.4],[13,123,1.48],[28,75,3.6],[-23,-84,3.58],[23,-95,2.71],[9,-118,2.8],[-34,-3,3.1]];
  for(let i=0;i<104;i++)clusters.push([(r()<.5?-1:1)*R(23,75),R(-153,153),R(1.1,7.53)]);
  for(const [x,z,D] of clusters){
    const a=R(-1,1),m=R(.38,1.05);
    for(let i=0;i<6;i++) {
      const w=D*(i?R(.19,.62):1),u=i?R(-.86,.86)*D:0,v=i?R(-.7,.7)*D:0;
      rock(x+u,z+v,w,w*m*R(.65,1.36),w*R(.54,1.21),a+R(-.47,.47));
    }
    for(let j=0;j<9;j++){
      const w=R(.059,.46),q=R(0,tau),t=R(.4,D+5.14);
      rock(x+t*cos(q),z+t*sin(q),w,w*R(.54,.91),w*R(.49,1.62));
    }
  }
  for(let i=0;i<540;i++){
    const x=i<280?R(-19,34):(r()<.5?-1:1)*R(17.2,50),z=i<280?R(101,125):R(-130,130),w=R(.035,.22);
    rock(x,z,w,w*R(.44,.95),w*R(.35,1.54));
  }
  for(const g of [...rim,...reef,...gravel])g.end();

  // Broken vehicle-deck furniture and cargo fittings. A few coherent clusters
  // near the stern, tapering to individual fragments along both sides.
  const metal=batch('Stanchions, cable reels and lashing debris',61);
  const fragments=batch('Loose fasteners and shell fragments',31);
  const panelMat=rust.clone();panelMat.vertexColors=true;panelMat.side=T.DoubleSide;
  const pp=[],cc=[],uu=[],ii=[];
  const paint=[0x527779,0xcdbca3,0xba7a38,0x597261,0x913e31,0xc9a160,0x776259];
  function torn(x,z,w,d,a) {
    if(!clear(x,z,.49*max(w,d)))return;
    const c=cos(a),q=sin(a),A=R(.042,.21)*w,k=pp.length/3,sections=6,shade=new T.Color(pick(paint));
    for(let i=0;i<=sections;i++){
      const v=d*(i/sections-.5),twist=R(-.12,.13)*w;
      for(let j=0;j<=4;j++){
        const chipped=(j===0||j===4)&&r()<.32;
        const u=(j*.25-.5)*w*(chipped?R(.34,.87):1),l=v+R(-.11,.11)*d/sections;
        const xx=x+c*u+q*l,zz=z-q*u+c*l;
        const wave=.6+.48*sin(v*1.76+u*2.7),Y=ground(xx,zz)+.019+A*wave+twist*j*.25+(j%2?.02:0);
        const tone=shade.clone().multiplyScalar(R(.58,1.14)*(chipped?.45:1));
        pp.push(xx,Y,zz);cc.push(tone.r,tone.g,tone.b);uu.push(u*.74,l*.74);
        if(i<sections&&j<4){
          const p=k+i*5+j;
          if(!chipped||r()>.26)ii.push(p,p+5,p+1);
          ii.push(p+5,p+6,p+1);
        }
      }
    }
    stain(x,z,w+.51,d+.51,a,.68,.6);
    if(w>1.8)solid(x,ground(x,z)+.097,z,w*.76,.215,d*.85,a);
  }
  const shadeSteel=[0x6a483d,0x455b61,0xa49173,0x8e613b,0x744437,0x797267];
  const tire=new T.TorusGeometry(.261,.102,7,23);
  function relic(x,z,a,kind) {
    const c=cos(a),q=sin(a);
    function to(u,v,h=.051) {
      const X=x+u*c+v*q,Z=z-u*q+v*c;
      return [X,ground(X,Z)+h,Z];
    }
    const bar=(A,B,R,col)=>metal.rod(to(...A),to(...B),R,col,steel);
    if(kind===0){
      if(!clear(x,z,1.78))return;
      // Fractured ladder with a twisted end and one missing rung.
      const rail=pick(shadeSteel);
      for(const j of [-1,1]){
        bar([.347*j,-1.62],[.347*j,.75],.044,rail);
        bar([.347*j,.75],[.29*j+.15,j>0?1.17:1.75,j>0?.39:.18],.044,rail);
      }
      for(let i=0;i<8;i++){
        if(i===2 && r()<.44)continue;
        const v=-1.52+i*.304;
        bar([-.347,v],[.347,v],.026,0xae8949);
      }
      stain(x,z,1.22,3.54,a,.29,.88);
    } else if (kind===1){
      if(!clear(x,z,.59))return;
      const y=ground(x,z)+.105;
      metal.elem(tire,x,y,z,1,1,1,0x272927,steel,a,-pi*.5+R(-.19,.19));
      metal.elem(cylinder,x,y,z,.361,.182,.361,0x2d3130,steel);
      metal.elem(cylinder,x,y+.057,z,.10,.123,.10,0x866b48,rust);
      for(let i=0;i<5;i++){
        const v=a+i*tau/5;
        metal.box(x+cos(v)*.093,y+.09,z-sin(v)*.093,.165,.056,.031,0x928e7d,rust,v);
      }
      stain(x,z,1.18,1.18,a,.82,.92);
    } else if(kind===2) {
      if(!clear(x,z,1.74))return;
      // Crooked console cable tray with sheared flange and exposed strips.
      const len=R(1.34,3.55),col=pick(shadeSteel);
      const p=to(0,0,.074),pitch=Math.atan2(to(0,-len/2)[1]-to(0,len/2)[1],len);
      metal.box(...p,.338,.064,len,col,rust,a,pitch);
      for(const j of [-1,1]){
        const v=j*.148;
        bar([v,-len/2,.132],[v,len*.24,.132],.032,0x866853);
        bar([v,len*.24,.132],[v+j*.14,len*.52,R(.104,.387)],.032,0x654738);
      }
      for(let i=0;i<6;i++)bar([-.16,len*(i/6-.47),.109],[.16,len*(i/6-.47),.109],.023,0x514b44);
      stain(x,z,.72,len+.34,a,.61,.8);
    } else {
      if(!clear(x,z,1.65))return;
      const len=R(1.33,2.88);
      const pitch=Math.atan2(to(0,-len/2)[1]-to(0,len/2)[1],len);
      const [X,Y,Z]=to(0,0,.116);
      metal.box(X,Y,Z,.049,.18,len,0x674331,rust,a,pitch);
      for(const dy of [-.094,.094])metal.box(X,Y+dy,Z,.185,.029,len,0x796456,rust,a,pitch);
      stain(x,z,.596,len+.31,a,.58,.77);
    }
  }
  // Merged, low-sided tubes for a snapped wire rope or a coiled cargo lashing.
  const cablePosition=[],cableColors=[],cableIndices=[];
  function rope(x,z,a,scale,loops,wire) {
    const c=cos(a),s=sin(a),chain=[];
    const curve=(u,v,bump)=>{
      const xx=x+c*u+s*v,zz=z-s*u+c*v;
      if(!clear(xx,zz,.07))return false;
      chain.push(V(xx,ground(xx,zz)+.055+bump,zz));return true;
    };
    const radius=R(.028,.052),turns=floor(loops*21);
    for(let j=0;j<=turns;j++){
      const t=j/turns,q=t*tau*loops,b=scale*(.44+.56*t+.09*sin(q*2.1));
      if(!curve(b*cos(q),b*.81*sin(q),.044*cos(t*26)))return;
    }
    for(let j=1;j<=23;j++){
      const q=j/23;
      if(!curve(scale*(1.02+.56*sin(8*q)+q),scale*5.77*q,.038*cos(q*19)))break;
    }
    const col=new T.Color(wire?0x352f2b:0x88664a),sides=6;
    for(let j=0;j<chain.length;j++){
      const p=chain[j],dir=chain[min(j+1,chain.length-1)].clone().sub(chain[max(0,j-1)]).normalize();
      const left=V(dir.z,0,-dir.x).normalize(),up=dir.clone().cross(left).normalize();
      const start=cablePosition.length/3;
      for(let i=0;i<sides;i++){
        const u=i*tau/sides+.13*j;
        const v=p.clone().addScaledVector(left,radius*cos(u)).addScaledVector(up,radius*sin(u));
        const b=R(.66,1.24);
        cablePosition.push(...v.toArray());cableColors.push(col.r*b,col.g*b,col.b*b);
        if(j>0){
          const I=start+i,K=start+(i+1)%sides;
          cableIndices.push(I-sides,K-sides,K,I-sides,K,I);
        }
      }
      stain(p.x,p.z,radius*6,radius*6,0,.49,.79);
    }
    stain(x,z,scale*2.6,scale*2.4,a,.31,.89);
    const p=chain.at(-1),v=p.clone().sub(chain.at(-2)).normalize();
    for(let i=0;i<4;i++){
      const end=p.clone().addScaledVector(v,R(.15,.43)).add(V(R(-.068,.068),R(.06,.269),R(-.11,.11)));
      metal.rod(p.toArray(),end.toArray(),radius*.21,pick(shadeSteel),steel);
    }
  }
  for(const [x,z,a,L] of [[11,110,.53,.73],[19.1,117,1.86,.97],[-11,104,-1,.88],[28,104,.21,1.18],[6,117,-.28,1.03],[-22,40,1.36,.71],[26,-20,1.15,.85],[5,-107,-.94,.83]]){
    rope(x,z,a,L,3,r()>.42);
  }
  for(const [x,z,a,k] of [[8.9,108.1,.73,0],[-11,108,2.76,2],[16.4,116,.55,1],[28.2,116,1.81,0],[4.4,115,2,2],[26.3,119,.7,1],[12.9,115,.72,3]]){
    relic(x,z,a,k);
  }
  for(let i=0;i<93;i++){
    const side=r()<.5?-1:1;
    const x=i<31?R(-21,32):side*R(18,38),z=i<31?R(101,123):R(-116,107);
    const a=R(0,tau);
    if(i%3===0)torn(x,z,R(.69,2.51),R(1.45,3.71),a);
    else relic(x,z,a,Math.floor(r()*4));
    if(i%10===1)rope(x+2,z,a,R(.54,1.11),pick([1,2,3]),true);
    for(let j=0;j<7;j++){
      const X=x+R(-3.23,3.23),Z=z+R(-3.27,3.27);
      if(!clear(X,Z,.33))continue;
      const D=R(.13,.74),w=R(.042,.253),yaw=R(0,tau);
      fragments.box(X,ground(X,Z)+R(.014,.059),Z,w,R(.019,.066),D,pick(shadeSteel),rust,yaw,R(-.31,.31),R(-.28,.25));
      stain(X,Z,w+.22,D+.16,yaw,.61,.83);
    }
  }
  function finish(p,c,index,uv,material,name) {
    if(!index.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();g.computeBoundingBox();
    const m=new T.Mesh(g,material);m.name=name;parent.add(m);buckets.push([m,g.boundingBox,58]);
  }
  finish(pp,cc,ii,uu,panelMat,'Crushed plating');
  finish(cablePosition,cableColors,cableIndices,null,new T.MeshStandardMaterial({roughness:.89,metalness:.18,vertexColors:true,side:T.DoubleSide}),'Splayed wire rope');
  metal.end();fragments.end();ao.needsUpdate=true;
}
