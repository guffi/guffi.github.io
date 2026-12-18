import * as T from './three.module.min.js';

// The rated power, number of cylinders, shaft drive and location of the foam
// plant follow the casualty report. Machine positions are reconstructed.
// The envelope of the main engine uses a 10.09 m UE60-class bedplate.
export function makeEngine(parent, solid) {
  const root = new T.Group(), fine = new T.Group();
  root.name = 'Main propulsion and steering flat';
  parent.add(root); root.add(fine);
  let seed = 90741;
  const rng = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const pi = Math.PI, tau = pi*2, h = pi/2, {cos,sin} = Math;
  const sea = 0x729888, green = 0x44685c, teal = 0x35534f, mint = 0x9ebab0, iron = 0x525a57,
    dark = 0x232c2e, grime = 0x151b1a, tin = 0x9b9e91, brass = 0xb69052, ochre = 0xdbab45,
    red = 0xa43d2d, umber = 0x724539, white = 0xd5cfb6, blue = 0x426e85, orange = 0xbe642d;
  const unit = {
    box:new T.BoxGeometry(1,1,1), bar:new T.CylinderGeometry(1,1,1,7),
    pipe:new T.CylinderGeometry(1,1,1,14), drum:new T.CylinderGeometry(1,1,1,26),
    bolt:new T.CylinderGeometry(1,1,1,6), dome:new T.SphereGeometry(1,14,9),
    hoop:new T.TorusGeometry(1,.085,6,20), rope:new T.TorusGeometry(1,.19,5,12),
    hook:new T.TorusGeometry(1,.21,7,18,pi*1.43)
  };
  const sets = new Map(), tmp = new T.Object3D();
  function add(shape,x,y,z,w,d,l,color,rx=0,ry=0,rz=0,tiny=false) {
    const key = shape + (tiny?'_':'');
    if (!sets.has(key)) sets.set(key,{shape,tiny,objects:[]});
    tmp.position.set(x,y,z); tmp.rotation.set(rx,ry,rz,'YXZ'); tmp.scale.set(w,d,l); tmp.updateMatrix();
    sets.get(key).objects.push([tmp.matrix.clone(),new T.Color(color).multiplyScalar(.78 + rng()*.31)]);
  }
  const b = (x,y,z,w,d,l,c,rx,ry,rz,f) => add('box',x,y,z,w,d,l,c,rx,ry,rz,f);
  const post = (x,y,z,r,len,c,axis=0,detail=false) =>
    add(detail?'bolt':r>.46?'drum':r>.061?'pipe':'bar',x,y,z,r,len,r,c,axis===2?h:0,0,axis===1?h:0,detail);
  const line = (x,y,z,X,Y,Z,r,c,tiny=false) => {
    const a = X-x,v = Y-y,u = Z-z;
    // Rotate the Y axis into the requested segment, in YXZ Euler order.
    add(r>.062?'pipe':'bar',(x+X)/2,(y+Y)/2,(z+Z)/2,r,Math.hypot(a,v,u),r,c,
      Math.atan2(Math.hypot(a,u),v),Math.atan2(a,u),0,tiny);
  };
  const pad = (x,y,z,rx,ry,rz,c) => add('dome',x,y,z,rx,ry,rz,c);
  const solidBox = (x,y,z,w,d,l,c) => {b(x,y,z,w,d,l,c);solid(x,y,z,w,d,l);};
  const bolts = (x,y,z,r,axis,n=8,s=.035,c=dark) => {
    for(let i=0;i<n;++i) {
      const a = cos(i*tau/n)*r, v = sin(i*tau/n)*r;
      post(x+(axis===1?0:a),y+(axis===0?0:axis===1?a:v),z+(axis===2?0:v),s,s*1.7,c,axis,true);
    }
  };
  function valve(x,y,z,r,axis,c=red) {
    add('hoop',x,y,z,r,r,r,c,axis===0?h:0,axis===1?h:0);
    post(x,y,z,r*.21,.086,brass,axis);
    for(let i=0;i<3;i++) {
      const a = cos(i*pi/3)*r, v = sin(i*pi/3)*r;
      const A = axis===1?0:a, B = axis===0?0:axis===1?a:v, C = axis===2?0:v;
      line(x+A,y+B,z+C,x-A,y-B,z-C,.015,c,true);
    }
  }
  function joint(x,y,z,r,axis,c=tin) {
    post(x,y,z,r*1.32,.11,c,axis);
    post(x,y,z,r*1.343,.021,dark,axis);
    if (r>.13) bolts(x+(axis===1?-Math.sign(x)*.065:0),y+(axis===0?.065:0),z+(axis===2?.065:0),r*1.15,axis,8,.029);
  }
  function gauge(x,y,z,r) {
    post(x,y,z,r,.096,grime,2);
    post(x,y,z+.05,r*.91,.022,brass,2);
    post(x,y,z+.066,r*.81,.017,white,2);
    for (let i=0;i<11;i++) {
      const a = (i-5)*.436;
      line(x+sin(a)*r*.60,y+cos(a)*r*.60,z+.079,x+sin(a)*r*.78,y+cos(a)*r*.78,z+.079,.006,i===10?red:dark,true);
    }
    const a = -2.2+rng()*.33;
    line(x,y,z+.081,x+sin(a)*r*.65,y+cos(a)*r*.65,z+.081,.009,red,true);
    post(x,y,z+.081,r*.115,.023,grime,2,true);
  }
  // Procedural lacquer and runs of rust. A repeatable, tileable fBm noise map
  // is sampled in machinery coordinates so long pipe runs have consistent scale.
  const S=256, pixels=new Uint8Array(S*S*4), n=new Float32Array(S*S);
  for(let f=4;f<=S;f*=2) {
    const grid=Float32Array.from({length:f*f},rng);
    const H=(x,y)=>grid[(x%f)+(y%f)*f];
    for(let j=0;j<S;j++) {
      const v=j*f/S, y=Math.floor(v),t=v-y;
      for(let i=0;i<S;i++){
        const u=i*f/S,x=Math.floor(u),s=u-x;
        n[j*S+i]+=((1-t)*((1-s)*H(x,y)+s*H(x+1,y))+t*((1-s)*H(x,y+1)+s*H(x+1,y+1))-.5)*Math.pow(4/f,.50);
      }
    }
  }
  for(let i=0;i<n.length;i++) {
    pixels[i*4]=Math.min(255,Math.max(0,128+n[i]*138));
    pixels[i*4+1]=rng()*255;
    pixels[i*4+2]=Math.min(255,Math.max(0,128+350*(n[i]-n[(i+1)%n.length])));
    pixels[i*4+3]=255;
  }
  const wear=new T.DataTexture(pixels,S,S,T.RGBAFormat);
  wear.generateMipmaps=true; wear.wrapS=wear.wrapT=T.RepeatWrapping;
  wear.minFilter=T.LinearMipmapLinearFilter;wear.magFilter=T.LinearFilter;wear.needsUpdate=true;
  const steel=new T.MeshStandardMaterial({roughness:.65,metalness:.18});
  steel.onBeforeCompile = shader => {
    shader.uniforms.uPatina={value:wear};
    shader.vertexShader = 'varying vec3 vMachine;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        #ifdef USE_INSTANCING
          vMachine = (instanceMatrix * vec4(transformed,1.)).xyz;
        #else
          vMachine = transformed;
        #endif
    `);
    shader.fragmentShader='varying vec3 vMachine;\nuniform sampler2D uPatina;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 st = vMachine.xy + vMachine.z * vec2(.718,.364);
        vec3 pat = texture2D(uPatina,st*.329).rgb;
        vec3 chips = texture2D(uPatina,st*1.91).rgb;
        float bleed = texture2D(uPatina,vec2(st.x*1.63,st.y*.078)).r;
        float scab = .49*pat.r+.28*chips.r+.23*bleed+.13*(pat.g-.5);
        float peel = smoothstep(.586,.673,scab);
        vec3 oxide = mix(vec3(.057,.025,.014),vec3(.303,.121,.047),chips.r*bleed);
        diffuseColor.rgb = mix(diffuseColor.rgb,oxide,peel*.94);
        diffuseColor.rgb *= (.51+.39*pat.r+.26*chips.g+.13*pat.b)
                * (.62+.38*smoothstep(2.2,3.8,vMachine.y));
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + .25*peel + .26*(chips.b-.5),.32,1.);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 flake = vec3(pat.b,chips.b,chips.g) - .5;
        normal = normalize(normal + mat3(viewMatrix)*flake*(.115+.28*peel));
      `);
  };

  // Riveted nameplates, machine numbers and instructions on a single atlas.
  const plates = [];
  function plaque(x,y,z,w,d,title,sub,rot=0,c='#193833',ink='#e2d9bf') {
    plates.push({x,y,z,w,d,title,sub,rot,c,ink});
  }
  function addPlates() {
    if(typeof document==='undefined')return;
    const cvs=document.createElement('canvas'), ctx=cvs.getContext('2d');
    if (!ctx) return;
    const C=512,H=128,rows=Math.ceil(plates.length/2);
    cvs.width=2*C;cvs.height=rows*H;
    const xyz=[],uv=[],indices=[];
    for (let i=0;i<plates.length;i++) {
      const {x,y,z,w,d,title,sub,rot,c,ink}=plates[i],X=i%2*C,Y=Math.floor(i/2)*H;
      ctx.save();ctx.translate(X,Y);
      ctx.fillStyle=c;ctx.fillRect(0,0,C,H);ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.strokeRect(7,7,C-14,H-14);
      ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold '+(sub?53:79)+'px Arial, sans-serif';ctx.fillText(title,C/2,sub?44:66,C-48);
      if(sub){ctx.font='bold 27px monospace';ctx.fillText(sub,C/2,98,C-40);}
      for(const ax of [17,C-17])for(const ay of [17,H-17]){ctx.fillStyle='#827761';ctx.beginPath();ctx.arc(ax,ay,6,0,tau);ctx.fill();}
      for(let j=0;j<850;j++){
        ctx.fillStyle=rng()>.45?'#68391d88':'#1a282644';ctx.fillRect(rng()*C,rng()*H,1+rng()*4,1+rng()*5);
      }
      ctx.restore();
      for(const [a,q] of [[0,0],[1,0],[1,1],[0,1]]){
        xyz.push(x+(a-.5)*w*cos(rot),y+(q-.5)*d,z-(a-.5)*w*sin(rot));
        uv.push((X+2+a*(C-4))/cvs.width,1-(Y+2+(1-q)*(H-4))/cvs.height);
      }
      const j=i*4;
      indices.push(j,j+1,j+2,j,j+2,j+3);
    }
    const atlas=new T.CanvasTexture(cvs);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    root.add(new T.Mesh(g,new T.MeshStandardMaterial({map:atlas,roughness:.72})));
  }
  // Foundation, crankcase, cylinder jackets, inspection doors and fastening studs.
  solidBox(0,2.4,63,3.93,.40,10.09,teal);
  solidBox(0,3.78,63,3.42,2.46,10.05,green);
  solidBox(0,6.17,63,2.61,2.47,9.94,sea);
  solid(0,8.35,63,2.68,2.24,9.74);
  for(const [y,w,c] of [[2.66,3.84,sea],[2.84,3.74,green],[4.57,3.55,teal],[4.85,3.61,mint],[6.91,2.95,teal],[7.38,3.08,mint]]){
    b(0,y,63,w,.14,10.06,c);
  }
  for(let i=0;i<8;i++){
    const z=59.07+i*1.10;
    for(const s of [-1,1]){
      b(s*1.74,3.67,z,.18,1.52,1.01,teal);
      b(s*1.818,3.68,z,.068,1.33,.91,sea);
      post(s*1.881,3.86,z,.32,.092,green,1);
      post(s*1.934,3.86,z,.24,.036,tin,1);
      bolts(s*1.935,3.86,z,.281,1,10,.029,dark);
      for(const a of [-.35,.35])for(const dy of [-.54,.54])post(s*1.86,3.67+dy,z+a,.045,.04,iron,1,true);
      b(s*1.45,5.97,z-.49,.27,2.02,.087,green);
      b(s*1.35,6.0,z,.113,1.49,.77,teal);
      b(s*1.406,6.02,z,.055,1.39,.68,sea);
      b(s*1.495,6.09,z,.13,.048,.29,tin);
      post(s*1.52,6.02,z-.4,.039,1.53,brass);
      post(s*1.84,2.79,z,.065,.24,iron,0,true);
    }
    post(0,7.77,z,.535,.69,green);
    post(0,8.11,z,.55,.13,sea);
    post(0,8.205,z,.533,.10,tin);
    bolts(0,8.3,z,.442,0,10,.075,iron);
    post(0,8.56,z,.312,.69,teal);
    post(0,8.88,z,.295,.25,mint);
    post(0,9.21,z,.192,.51,iron);
    post(0,9.48,z,.25,.13,sea);
    post(0,9.65,z,.092,.23,brass);
    // Exhaust trunk, pilot air and fuel lines, injection-pump drive on starboard.
    line(-.2,8.69,z,-.75,8.94,z,.224,iron);
    line(-.75,8.94,z,-1.23,9.44,z,.224,iron);
    joint(-.975,9.14,z,.237,1,dark);
    line(.092,9.48,z,.55,9.64,z,.044,brass);
    line(.55,9.64,z,.96,8.66,z,.041,iron);
    post(1.05,8.19,z,.153,.95,sea);
    post(1.05,8.39,z,.17,.109,tin);
    for(const a of [-1,1]) {
      line(1.05,8.65,z+a*.062,.66,8.89,z+a*.109,.029,brass,true);
      line(.66,8.89,z+a*.109,.31,8.29,z+a*.146,.029,brass,true);
    }
    b(1.18,7.88,z,.53,.55,.69,green);
    plaque(1.45,7.94,z,.48,.23,String(i+1).padStart(2,'0'),'',h);
    if(i%2===0)valve(1.21,8.48,z,.154,1);
  }
  post(-1.59,9.47,63,.589,9.93,iron,2);
  solid(-1.59,9.47,63,1.18,1.18,9.93);
  for(let j=0;j<10;j++)post(-1.59,9.47,58.19+j*1.07,.613,.064,tin,2);
  for(const [x,y,r,c] of [[1.45,7.17,.085,brass],[1.44,6.99,.062,tin],[-1.42,7.2,.15,iron],[.93,8.64,.073,red],[-.47,9.65,.046,brass]])post(x,y,63,r,10.21,c,2);
  // Port exhaust turbine housings with air intake filters and upper uptakes.
  for(const z of [60.2,65.8]){
    post(-2.39,8.84,z,.61,1.29,green,2);
    post(-2.39,8.84,z+.366,.653,.41,teal,2);
    post(-2.39,8.84,z+.671,.533,.227,iron,2);
    post(-2.39,8.84,z+.786,.443,.073,grime,2);
    bolts(-2.39,8.84,z+.778,.493,2,12,.033,tin);
    for(let i=-5;i<=5;i++)b(-2.39,8.84+.07*i,z+.841,Math.sqrt(.191-.0049*i*i)*2,.024,.021,iron,0,0,0,true);
    post(-2.39,10.55,z-.27,.34,2.87,iron);
    for(const y of [9.58,10.18,11.44])joint(-2.39,y,z-.27,.34,0,teal);
    solid(-2.39,8.84,z,1.31,1.37,1.68);
    solid(-2.39,10.58,z-.27,.69,2.78,.69);
  }
  // Aft nameboard, thrust bearing, flywheel and shaft line to the stern tube.
  b(0,6.11,68.031,2.47,1.81,.16,green);
  b(0,6.24,68.13,2.17,.81,.09,teal);
  plaque(0,6.24,68.184,2.04,.71,'MITSUBISHI','MAIN ENGINE    15 090 kW',0,'#1c2727','#d1bf8d');
  post(0,3.77,68.46,1.416,.76,grime,2);
  post(0,3.77,68.853,1.24,.06,teal,2);
  bolts(0,3.77,68.898,1.02,2,19,.085,tin);
  for(let i=0;i<52;i++){
    const a=i*tau/52;b(1.42*cos(a),3.77+1.42*sin(a),68.51,.114,.101,.65,iron,0,0,a,true);
  }
  solid(0,3.77,68.46,2.88,2.88,.84);
  post(0,3.77,74.9,.326,12.19,tin,2);
  solid(0,3.77,74.9,.66,.66,12.19);
  for(const z of [69.55,71.5,75.61,79.7]){
    joint(0,3.77,z,.454,2,green);
    solidBox(0,2.84,z,1.64,1.28,.97,teal);
    post(0,3.77,z+.24,.617,.501,sea,2);
    solid(0,3.76,z+.24,1.29,1.16,.5);
    b(0,3.73,z+.24,1.58,.12,.49,green);
    for(const s of [-1,1])post(s*.707,3.79,z+.24,.057,.21,tin,0,true);
  }
  // Grating galleries, stanchions and companion ladders. Keep both outboard
  // aisles continuous at eye level, with an open bay under the port trunk.
  function rail(x,y,z,X,Z,weather=false) {
    const n=Math.ceil(Math.hypot(X-x,Z-z)/1.4);
    let lastX=x,lastY=y+.98,lastZ=z;
    line(x,y+.43,z,X,y+.43,Z,.023,ochre);
    solid((x+X)/2,y+.43,(z+Z)/2,Math.abs(X-x)+.04,.046,Math.abs(Z-z)+.04);
    if(!weather) solid((x+X)/2,y+.98,(z+Z)/2,Math.abs(X-x)+.06,.068,Math.abs(Z-z)+.06);
    for(let i=0;i<=n;i++){
      const u=x+(X-x)*i/n,v=z+(Z-z)*i/n;
      const dip=weather&&i>0&&i<n?rng()*.42:0;
      post(u,y+.08,v,.052,.17,dark);
      post(u,y+.48-dip/2,v,.032,.96-dip,ochre);
      if(i) line(lastX,lastY,lastZ,u,y+.98-dip,v,.036,ochre);
      lastX=u;lastY=y+.98-dip;lastZ=v;
    }
  }
  function platform(x,y,z,w,l) {
    solidBox(x,y-.092,z,w,.16,l,iron);
    const along=l>w;
    for(const s of [-1,1]){
      const xx=x+(along?s*(w/2-.06):0),zz=z+(along?0:s*(l/2-.06));
      b(xx,y-.122,zz,along?.103:w,.28,along?l:.103,teal);
      b(xx,y+.023,zz,along?.088:w,.051,along?l:.088,ochre);
    }
    const n=Math.ceil((along?l:w)/.176);
    for(let i=0;i<n;i++) {
      const t=(i+.5)/n-.5;
      b(x+(along?0:w*t),y-.003,z+(along?l*t:0),along?w-.2:.034,.019,along?.034:l-.2,dark,0,0,0,true);
    }
  }
  function ladder(x,y,z,Y,Z) {
    const n=Math.floor((Y-y)/.259);
    for(const s of [-1,1]){
      const u=x+s*.46;
      line(u,y,z,u,Y,Z,.074,sea);
      line(u,y,z,u,y+.86,z,.037,ochre);
      line(u,Y,Z,u,Y+.86,Z,.037,ochre);
      line(u,y+.86,z,u,Y+.86,Z,.041,ochre);
    }
    for(let i=1;i<=n;i++){
      const v=y+(Y-y)*i/n,w=z+(Z-z)*i/n;
      b(x,v,w,.913,.067,.21,iron);
      b(x,v+.021,w+Math.sign(z-Z)*.105,.913,.052,.033,ochre);
      solid(x,v,w,.93,.12,.233);
    }
  }
  for(const s of [-1,1]){
    for (const y of [5.03,7.53]){
      const x=s*(y>6&&s<0?2.75:2.39),w=y>6&&s<0?2.63:1.55;
      const outer=x+s*(w*.5-.05);
      platform(x,y,63,w,10.72);
      rail(outer,y,57.74,outer,61.76);
      rail(outer,y,63.31,outer,68.21,s===1&&y<6);
      for(const z of [58.1,60.9,64.9,67.7]){
        line(s*1.14,y-1.08,z,outer,y-.16,z,.073,green);
        post(outer,y-.2,z,.088,.25,iron);
      }
    }
    const mainEdge=s*7;
    const runs=s<0?[[52.1,54.95],[57.21,80.86]]:[[52.1,80.86]];
    for(const [a,q] of runs){
      platform(s*8.34,7.53,(a+q)/2,2.77,q-a);
      if(a<61.8)rail(mainEdge,7.53,a,mainEdge,Math.min(q,61.8));
      if(q>63.3)rail(mainEdge,7.53,63.3,mainEdge,q,s===1);
    }
    const stop=s<0?4.06:3.17;
    platform(s*(6.95+stop)/2,7.53,62.55,6.95-stop,1.52);
    for(const z of [61.83,63.29])rail(s*stop,7.53,z,mainEdge,z);
    for(let i=0;i<7;i++){
      const z=53.42+i*4.29;
      post(s*7.31,4.87,z,.095,5.34,teal);
      solid(s*7.31,4.87,z,.19,5.34,.19);
      post(s*7.31,2.39,z,.18,.38,iron);
      line(s*7.31,6.26,z,s*8.94,7.42,z,.064,teal);
      b(s*9.78,7.09,z,.26,9.52,.25,teal);
      b(s*9.64,7.09,z,.058,9.52,.35,green);
      // Brackets under the pipe rack.
      b(s*8.12,10.31,z,3.54,.133,.16,iron);
      post(s*6.49,11.06,z,.036,1.56,iron);
    }
    // Long service pipe runs with insulated flanges, drip legs and valve sets.
    for(let i=0;i<5;i++){
      const x=s*(6.81+i*.564),r=[.186,.099,.254,.081,.162][i],y=10.4+r;
      const c=[mint,red,iron,ochre,sea][i];
      const gap=s<0&&i>=1&&i<=4;
      for(const [a,q] of (gap?[[52.07,54.93],[57.22,80.81]]:[[52.07,80.81]])){
        post(x,y,(a+q)/2,r,q-a,c,2);
        solid(x,y,(a+q)/2,2*r,2*r,q-a);
        for(let z=a+1.23;z<q;z+=5.76)joint(x,y,z,r,2,iron);
      }
    }
    for(let i=0;i<4;i++){
      const y=3.09+i*.69,r=[.21,.183,.095,.16][i];
      const c=[iron,white,orange,blue][i];
      post(s*9.28,y,66.58,r,28.76,c,2);
      solid(s*9.28,y,66.58,r*2,r*2,28.76);
      for(let j=0;j<4;j++)joint(s*9.28,y,54.57+j*6.61,r,2,tin);
      post(s*9.01,y,74.18,r*.53,.54,iron,1);
      valve(s*8.72,y,74.18,.249,1,i%2?red:ochre);
    }
    for(const z of [54.08,69.4,78.44]){
      const x=s*8.91;
      post(x,4.88,z,.171,5.31,sea);
      solid(x,4.88,z,.342,5.31,.342);
      joint(x,5.61,z,.171,0,teal);joint(x,3.08,z,.171,0,iron);
      post(x-s*.316,4.27,z,.098,.63,green,1);
      valve(x-s*.64,4.27,z,.324,1);
    }
  }
  platform(0,7.53,68.98,6.31,1.29);
  platform(0,5.03,57.03,6.31,1.23);
  rail(-3.06,7.53,69.55,1.66,69.55);
  rail(-3.06,5.03,56.48,1.66,56.48);
  ladder(2.36,5.03,71.26,7.53,69.53);
  platform(2.34,5.03,69.92,1.51,3.14);
  ladder(2.36,2.21,54.74,5.03,56.46);
  ladder(-4.64,2.21,77.69,4.82,75.61);
  platform(-4.64,4.82,74.97,1.48,1.42);
  ladder(-4.64,4.82,74.33,7.53,72.4);
  platform(-5.51,7.53,71.74,3.06,1.41);
  rail(-6.86,7.53,71.11,-4.06,71.11);
  // Overhead travelling crane and hanging chain. The local hook is open.
  for(const s of [-1,1]){
    b(s*5.69,11.74,66.56,.31,.41,28.62,green);
    b(s*5.69,11.49,66.56,.53,.112,28.62,iron);
  }
  for(const z of [70.74,71.41]){
    solidBox(0,11.23,z,12.06,.442,.316,ochre);
    b(0,10.97,z,12.11,.119,.458,iron);
    for(let i=0;i<13;i++)b(-5.64+i*.94,11.232,z+.166,.227,.403,.019,dark,0,0,.62,true);
  }
  solidBox(-2.41,10.76,71.08,1.18,.537,1.17,red);
  plaque(-2.41,10.75,71.674,1,.312,'SWL  3 t','',0,'#a86618','#172126');
  for(const x of [-2.57,-2.25])for(let i=0;i<29;i++)add('rope',x,10.46-i*.084,71.08,.044,.079,.047,dark,0,i%2*h,0,true);
  post(-2.41,8.05,71.08,.22,.21,ochre,2);
  add('hook',-2.41,7.69,71.08,.21,.23,.216,umber,0,0,1.15);
  for(const z of [53.4,57.3,61.3,65.3,69.3,73.3,77.3,80.3]){
    b(0,11.823,z,13.43,.327,.137,teal);
    for(const s of [-1,1]){
      b(s*4.02,11.6,z,.43,.112,1.43,iron);
      for(const a of [-.08,.08])post(s*4.02+a,11.495,z,.047,1.23,white,2);
    }
  }
  // Auxiliary sets and heat exchangers on the tank top.
  function pump(x,y,z,c) {
    solidBox(x,y+.105,z,1.41,.21,2.42,teal);
    solid(x,y+.755,z,1.18,1.13,2.32);
    post(x,y+.782,z-.436,.481,1.213,c,2);
    post(x,y+.782,z-1.071,.454,.102,iron,2);
    for(let i=0;i<17;i++){
      const a=i*tau/17;
      b(x+.51*cos(a),y+.782+.51*sin(a),z-.426,.097,.04,.983,c,0,0,a,true);
    }
    post(x,y+.782,z+.386,.189,.62,tin,2);joint(x,y+.782,z+.236,.194,2);
    post(x,y+.782,z+.811,.533,.616,green,2);
    post(x,y+.782,z+1.14,.409,.116,c,2);
    bolts(x,y+.782,z+1.207,.349,2,10,.041,tin);
    post(x,y+1.512,z+.744,.148,.561,c);joint(x,y+1.701,z+.744,.148,0);
    post(x,y+1.791,z+.744,.036,.421,brass);
    valve(x,y+2.011,z+.744,.224,0,red);
    post(x,y+1.452,z+.863,.047,.224,brass,2);
    gauge(x,y+1.451,z+1.005,.148);
  }
  for(const s of [-1,1]){
    for(const z of [57.54,61.54,65.54])pump(s*5.33,2.22,z,s<0?sea:blue);
    post(s*5.34,4.916,61.98,.129,11.44,iron,2);
    for(const z of [58.28,62.28,66.28]){
      post(s*5.33,4.52,z,.068,.802,tin);
      joint(s*5.33,4.64,z,.068,0,green);
    }
    for (const z of [56.4,67.55]){
      post(s*5.34,3.55,z,.129,2.7,iron);
      joint(s*5.34,4.42,z,.136,0,green);
    }
    for(let i=0;i<2;i++){
      const x=s*(2.15+i*1.66),z=78.87;
      post(x,4.22,z,.698,3.44,i?sea:white);
      solid(x,4.31,z,1.42,4.22,1.42);
      pad(x,5.94,z,.696,.417,.696,iron);pad(x,2.51,z,.696,.29,.696,iron);
      for(const y of [2.78,3.04,5.52,5.83])post(x,y,z,.727,.092,teal);
      post(x,6.64,z,.061,.639,tin); valve(x,6.98,z,.213,0);
      b(x,4.42,z-.68,.83,.5,.13,teal);
      plaque(x,4.42,z-.752,.79,.394,i?'F.W.':'AIR','',pi);
    }
    solidBox(s*3.1,6.72,53.01,2.92,5.99,1.43,sea);
    solidBox(s*3.1,2.963,53.01,2.78,1.525,1.27,teal);
    for(let i=0;i<3;i++){
      const x=s*(2.19+i*.916);
      b(x,6.72,53.77,.877,5.75,.118,green);
      b(x,6.72,53.84,.821,5.56,.064,mint);
      gauge(x,7.54,53.93,.222);
      for(let j=0;j<5;j++)b(x,5.63+j*.095,53.89,.613,.056,.031,teal);
      for(let j=0;j<3;j++)post(x-.19+j*.19,6.94,53.92,.057,.091,[red,dark,ochre][j],2);
    }
  }
  // Steering flat. Four opposed hydraulic cylinders act on a central tiller.
  solidBox(0,5.178,87.18,8.71,.343,3.43,teal);
  post(0,6.71,87.18,.594,3.19,iron);
  solid(0,6.71,87.18,1.22,3.19,1.22);
  for(const y of [5.59,6.74,7.33,7.64]){
    post(0,y,87.18,.924,.137,sea);bolts(0,y+.094,87.18,.749,0,15,.054,iron);
  }
  post(0,8.286,87.18,.718,.132,teal);
  bolts(0,8.367,87.18,.569,0,12,.069,tin);
  solidBox(0,6.209,87.18,1.21,.733,3.1,green);
  for(const s of [-1,1]){
    for (const z of [86.03,88.33]){
      post(s*2.88,6.17,z,.443,2.46,sea,1);
      post(s*1.058,6.17,z,.202,1.37,tin,1);
      solid(s*2.27,6.17,z,3.76,.912,.944);
      for(const x of [1.737,3.94]){
        joint(s*x,6.17,z,.414,1,iron);
        b(s*x,5.72,z,.356,.733,.77,teal);
        post(s*x,6.543,z,.078,.52,brass);
      }
      post(s*2.82,6.81,z,.054,2.243,red,1);
    }
    post(s*3.94,6.81,87.18,.049,2.31,red,2);
    pump(s*6.51,5.02,87.18,blue);
    for(const y of [5.67,6.53,9.73,10.17]){
      post(s*7.66,y,85.94,.137,9.57,y>9?red:iron,2);
      for(const z of [82.13,85.98,89.87])joint(s*7.66,y,z,.137,2,green);
    }
  }
  // Fixed fire-fighting plant. Trunk chased along the forward bulkhead.
  for(const x of [-3.88,-2.18]){
    post(x,7.04,82.08,.717,3.463,white);
    solid(x,7.04,82.08,1.44,4.096,1.44);
    pad(x,8.77,82.08,.717,.316,.717,white);
    pad(x,5.31,82.08,.717,.273,.717,iron);
    for(const y of [5.53,6.21,8.1,8.57])post(x,y,82.08,.754,.124,red);
    post(x,9.37,82.08,.134,.661,red);
    b(x,7.339,82.78,1.13,.584,.119,red);
    plaque(x,7.339,82.86,1.06,.489,'FOAM','CONCENTRATE',0,'#89392a');
    gauge(x,6.75,82.806,.136);
  }
  for(const x of [-.52,1.27])pump(x,5.03,82.64,red);
  post(-1.32,9.67,82.08,.194,5.57,red,1);
  post(1.37,10.72,82.08,.194,2.43,red);
  for(const x of [-.52,1.27]){
    post(x,8.26,82.78,.114,2.88,red);
    post(x,6.82,83.093,.114,.64,red,2);
    post(x,9.67,82.43,.114,.82,red,2);
    post(x,8.87,82.947,.084,.331,brass,2);
    valve(x,8.87,83.146,.279,2,ochre);
  }
  solidBox(3.21,7.357,81.691,1.83,4.667,1.133,iron);
  b(3.21,7.831,82.301,1.723,3.458,.113,mint);
  plaque(3.21,9.193,82.367,1.616,.539,'HI-EX FOAM','PUMP CONTROL',0,'#832f21');
  for(const x of [2.794,3.616]){
    gauge(x,8.34,82.38,.29);
    for(const [j,c] of [teal,grime,red].entries()){
      post(x,7.603-j*.394,82.392,.127,.072,dark,2);
      post(x,7.603-j*.394,82.443,.098,.056,c,2);
    }
  }
  for(let i=0;i<6;i++)b(3.21,5.432+i*.079,82.282,1.319,.042,.063,dark);
  for(let i=0;i<6;i++){
    const y=7.72+i*.332;
    post(0,y,90.462,.103,15.41,i<3?red:tin,1);
    for(const x of [-4.43,-1.23,1.23,4.43])joint(x,y,90.462,.103,1,iron);
  }
  b(0,8.44,90.226,3.81,1.12,.154,teal);
  plaque(0,8.44,90.14,3.69,.99,'STEERING GEAR','HYDRAULIC POWER UNIT',pi);
  for(const z of [82.29,84.82,87.35,89.88]){
    b(0,11.81,z,15.81,.303,.241,green);
    for(const s of [-1,1])b(s*7.81,8.37,z,.269,6.69,.294,teal);
  }
  addPlates();
  // One draw per geometry family. Small fasteners can disappear at range.
  for(const {shape,tiny,objects} of sets.values()){
    const mesh=new T.InstancedMesh(unit[shape],steel,objects.length);
    for(let i=0;i<objects.length;i++){
      mesh.setMatrixAt(i,objects[i][0]);
      mesh.setColorAt(i,objects[i][1]);
    }
    mesh.computeBoundingSphere();
    (tiny?fine:root).add(mesh);
  }
  sets.clear();
  const bounds = new T.Box3(new T.Vector3(-10,2.2,52),new T.Vector3(10,12,91));
  return cam => {
    const range = bounds.distanceToPoint(cam);
    root.visible = range<25 && cam.y<18;
    fine.visible = range<4 && cam.y<14;
  };
}
