import * as T from './three.module.min.js';

// Upper works. The silhouette follows the published elevation. The compartment arrangement,
// equipment and post-incident deterioration are interpretations. Coordinates below are in metres
// above the weather deck, with negative Z towards the stem.
export function makeTop(parent, solid, portal) {
  const H=34.41, pi=Math.PI;
  const root=new T.Group(); root.name='Weather deck • wheelhouse and accommodation'; root.position.y=H;parent.add(root);
  let seed=8141;
  const rng=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const colors=new Map(), tint=c=>{if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)};
  const bone=0xb3b6a8, grey=0x8c938b, putty=0xa3a194, pale=0xc6c7bd, zinc=0x6d7874, steel=0x494e4e,
        lamp=0xc0ad7a, iron=0x343a3b, dark=0x1b2226, rust=0x673c2a, coal=0x27282a, orange=0xa04d28,
        wood=0x755541, oak=0x967456, mint=0x6e8178, teal=0x37534c, panel=0x415853, blue=0x304c60,
        navy=0x1f3140, pad=0x29302e, brass=0xbb8b47, red=0x8a3023, sea=0x3e645d;
  // Tileable multi-scale oxide and salt wear shared by all batches.
  const side=256, px=new Uint8Array(side*side*4), randgrid=Float32Array.from({length:side*side},rng);
  function n(x,y,k,l=k) {
    x=x*k/side;y=y*l/side;const i=x|0,j=y|0,a=x-i,b=y-j;
    function v(i,j){return randgrid[(i&(k-1))+((j&(l-1))<<8)]}
    return (v(i,j)*(1-a)+v(i+1,j)*a)*(1-b)+(v(i,j+1)*(1-a)+v(i+1,j+1)*a)*b;
  }
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    let i=(x+y*side)*4;
    const fine=rng(), q=n(x,y,4)*.26+n(x,y,8)*.21+n(x,y,16,8)*.18+n(x,y,64,8)*.16+n(x,y,128)*.10+fine*.09;
    const p=Math.min(1,Math.max(0,(q-.57)*7.5)), pits=fine>.973?.52:1;
    const light=Math.min(255,230+(fine-.5)*53+(n(x,y,32)-.5)*55+(n(x,y,8,2)-.5)*69)*pits;
    px[i]=light*(1-p*.40);px[i+1]=light*(1-p*.66);px[i+2]=light*(1-p*.77);px[i+3]=255;
  }
  const salt=new T.DataTexture(px,side,side,T.RGBAFormat);
  salt.colorSpace=T.SRGBColorSpace;salt.wrapS=salt.wrapT=T.RepeatWrapping;
  salt.generateMipmaps=true;salt.magFilter=T.LinearFilter;salt.minFilter=T.LinearMipmapLinearFilter;salt.needsUpdate=true;
  const paint=new T.MeshStandardMaterial({map:salt,vertexColors:true,metalness:.16,roughness:.79});
  const worn=new T.MeshStandardMaterial({map:salt,vertexColors:true,metalness:.24,roughness:.72,bumpMap:salt,bumpScale:.018});
  const batches=[];
  let batch;
  function begin(name,range=130,material=paint) {
    batch={name,range,material,p:[],n:[],uv:[],col:[],ind:[]};batches.push(batch);
  }
  const cube=new T.BoxGeometry(1,1,1), bar=new T.CylinderGeometry(.5,.5,1,7),
    tube=new T.CylinderGeometry(.5,.5,1,5,1,true), link=new T.TorusGeometry(1,.18,4,10),
    round=new T.CylinderGeometry(.5,.5,1,20), orb=new T.SphereGeometry(.5,12,8), hoop=new T.TorusGeometry(1,.071,6,24);
  const p=new T.Vector3(),v=new T.Vector3(),s=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),
    norm=new T.Matrix3(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
  function add(g,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    if(!w||!h||!d)return;
    const mat=tint(c), a=batch.p.length/3, power=.86+rng()*.16;
    if(rx!==null)q.setFromEuler(e.set(rx,ry,rz));
    m.compose(p.set(x,y,z),q,s.set(w,h,d));norm.getNormalMatrix(m);
    for(let i=0;i<g.attributes.position.count;i++){
      p.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);
      v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(norm);
      batch.p.push(p.x,p.y,p.z);batch.n.push(v.x,v.y,v.z);
      let k=power*(.90+.10*v.y)*(.74+Math.min(.26,Math.max(0,p.y*.47)));
      batch.col.push(mat.r*k,mat.g*k,mat.b*k);
      if(Math.abs(v.y)>.75)batch.uv.push(p.x*.31,p.z*.31);
      else batch.uv.push((Math.abs(v.z)>.65?p.x:p.z)*.35,p.y*.28);
    }
    const idx=g.index.array;
    for(let i=0;i<idx.length;i++)batch.ind.push(a+idx[i]);
  }
  const box=(x,y,z,w,h,d,c,block=false)=>{add(cube,x,y,z,w,h,d,c);if(block)solid(x,H+y,z,w,h,d)};
  const cyl=(x,y,z,r,h,c,fine=false)=>add(fine?round:r<.055?tube:bar,x,y,z,2*r,h,2*r,c);
  const pole=(x,y,z,xx,yy,zz,r,c,g=r<.075?tube:bar)=>{
    dir.set(xx-x,yy-y,zz-z);const len=dir.length();if(len<.001)return;
    q.setFromUnitVectors(up,dir.multiplyScalar(1/len));add(g,(x+xx)/2,(y+yy)/2,(z+zz)/2,r*2,len,r*2,c,null);
  };
  const entry=(x,y,z,w,h,axis,kind,name)=>portal(x,H+y,z,w,h,axis,kind,name);
  // Atlas for identification plates, signage, dials and bridge instruments.
  const sheet=(typeof document==='undefined')?null:document.createElement('canvas'),labels=[],glyphs=new Map();
  if(sheet)sheet.width=sheet.height=1024;
  const ctx=sheet?.getContext('2d');
  function label(text,x,y,z,w,h,angle=0,bg='#243934',fg='#e5e3d1',floor=false){
    if(!ctx)return;
    const mark=text+bg+fg;
    let id=glyphs.get(mark);
    if(id===undefined){
      id=glyphs.size;if(id>=64)return;glyphs.set(mark,id);
      ctx.save();ctx.translate((id%4)*256,(id>>2)*64);
      ctx.fillStyle=bg;ctx.fillRect(0,0,256,64);ctx.fillStyle=fg;ctx.strokeStyle=fg;
      ctx.lineWidth=1.5;ctx.strokeRect(4,4,248,56);ctx.font='bold 34px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      if(text==='RADAR'){
        ctx.lineWidth=1;ctx.beginPath();
        for(let i=0;i<4;i++){ctx.moveTo(98,32);ctx.ellipse(98,32,(i+1)*15,(i+1)*7,0,0,pi*2)}
        ctx.moveTo(98,32);ctx.lineTo(133,11);ctx.moveTo(99,6);ctx.lineTo(99,58);ctx.moveTo(36,32);ctx.lineTo(160,32);ctx.stroke();
        ctx.font='9px monospace';ctx.fillText('GAIN',202,19);ctx.fillText('N UP',202,36);ctx.fillText('6 NM',202,49);
      }else if(text==='DIAL'){
        for(let j=0;j<4;j++){
          ctx.beginPath();ctx.arc(32+j*64,32,22,0,2*pi);ctx.stroke();
          for(let k=0;k<11;k++){let a=pi*(.77+k*.147);ctx.fillRect(31+64*j+18*Math.cos(a),31+18*Math.sin(a),2,3)}
          ctx.beginPath();ctx.moveTo(32+j*64,32);ctx.lineTo(25+j*64+rng()*21,18);ctx.stroke();
        }
      }else ctx.fillText(text,128,34,231);
      ctx.globalAlpha=.22;ctx.fillStyle='#160f03';for(let j=0;j<320;j++)ctx.fillRect(rng()*256,rng()*64,rng()*5,rng()*3);
      ctx.restore();
    }
    labels.push({id,x,y,z,w,h,angle,floor});
  }
  // Hull openings are kept clear to both shafts, with orange coamings and grab bars.
  begin('Coamings and handrails',105);
  for(let [x,z] of [[-8,56],[8,-48]]) {
    for(let t of [-1,1]){
      box(x+t*1.065,.10,z,.125,.20,3.23,rust);
      box(x,.10,z+t*1.56,2.1,.20,.12,orange);
      for(let j of [-1,1])cyl(x+t*1.06,.53,z+j*1.50,.041,1.05,grey);
      pole(x+1.06,1.05,z+t*1.5,x-1.06,1.05,z+t*1.5,.04,brass);
      pole(x+1.06,.62,z+t*1.5,x-1.06,.62,z+t*1.5,.028,grey);
    }
    label('CARGO 1',x,.13,z+1.624,1.02,.16,0,'#a36331');
  }
  function rail(x1,z1,x2,z2,y=0,step=2.2,broken=false){
    const len=Math.hypot(x2-x1,z2-z1),count=Math.max(1,Math.ceil(len/step));
    let px,pz,py;
    for(let i=0;i<=count;i++){
      const bend=broken&&i>0&&i<count&&rng()<.22;
      const x=x1+(x2-x1)*i/count,z=z1+(z2-z1)*i/count,high=y+(bend?.37+rng()*.35:1.04);
      cyl(x,(y+high)/2,z,.028,high-y,grey);
      if(i){
        pole(px,py,pz,x,high,z,.032,bone);
        if(!bend)pole(px,y+(py-y)*.51,pz,x,y+(high-y)*.51,z,.019,grey);
      }
      px=x;pz=z;py=high;
    }
  }
  for(let t of [-1,1]){
    rail(t*15.90,-73,t*15.90,t===1?88.65:98.1,0,2.4,true);
    for(let i=0;i<14;i++){
      let a=pi*i/28,b=pi*(i+1)/28;
      rail(t*15.90*Math.cos(a),-73-26.7*Math.sin(a),t*15.90*Math.cos(b),-73-26.7*Math.sin(b));
    }
  }
  rail(-15.9,98.1,6.45,98.1,0,2.4,true);
  rail(6.45,98.1,15.9,88.65,0,2.25,true);
  // Steel wheelhouse with wing stations, bridge visor and a centreline accommodation corridor.
  begin('Wheelhouse and deckhouse envelope',165);
  const roomHeight=3.10, front=-72.5, back=-64, winY=1.86;
  box(0,3.18,-68.25,28.5,.21,9.3,mint,true);
  box(0,3.06,-72.78,28.5,.15,.45,bone);
  box(0,.575,front,27.7,1.15,.16,bone,true);box(0,2.835,front,27.7,.53,.16,bone,true);
  for(let j=-6;j<=6;j++){
    const x=j*2.08;
    entry(x,winY,front,1.88,1.42,'z','glass','Bridge window');
    box(x,2.63,front-.16,2.00,.07,.29,zinc);
    box(x,1.12,front-.12,1.97,.055,.20,grey);
    if(j!==6)box(x+1.04,winY,front,.2,1.42,.16,bone,true);
  }
  for(let t of [-1,1]){
    box(t*13.61,winY,front,.38,1.42,.16,bone,true);
    const x=t*13.80;
    box(x,1.55,-72.25,.16,3.1,.5,bone,true);
    box(x,.575,-71.05,.16,1.15,1.9,bone,true);
    box(x,2.835,-71.05,.16,.53,1.9,bone,true);
    entry(x,winY,-71.05,1.9,1.42,'x','glass','Bridge wing glass');
    box(x,1.55,-69.7,.16,3.1,.8,bone,true);
    entry(x,1.085,-68.70,1.20,2.17,'x','door','Bridge wing door');
    box(x,2.635,-68.7,.16,.93,1.2,bone,true);
    box(x,1.55,-66.05,.16,3.1,4.1,bone,true);
    box(t*7.425,1.55,back,12.85,3.1,.16,bone,true);
    box(t*14.94,.60,-71.25,2.12,1.2,.1,grey,true);
    box(t*15.87,.60,-69.4,.10,1.2,3.8,grey,true);
    box(t*14.70,.57,-70.60,.9,1.14,.55,panel,true);
    box(t*14.70,1.17,-70.60,.95,.08,.56,iron);
    for(let i=0;i<4;i++)cyl(t*14.70+.14*i-.21,1.27,-70.6,.049,.18,[red,iron,brass,zinc][i]);
  }
  box(0,2.72,back,2,.76,.16,putty,true);
  label('BRIDGE',0,2.66,-63.90,1.38,.29);
  label('ACCOMMODATION',0,2.66,-64.10,1.68,.29,pi);
  // Longitudinal accommodation block. Eleven transverse cabin pairs and stores.
  const pitch=3.88, start=-53.82, end=start+11*pitch, aft=9;
  box(0,3.16,(back+aft)*.5,20.65,.18,aft-back,mint,true);
  box(0,.037,(back+aft)*.5,1.98,.055,aft-back,teal);
  for(let t of [-1,1]){
    box(t*10,1.55,(back+start)*.5,.15,3.10,start-back,bone,true);
    box(t*1.08,1.55,-62.91,.12,3.10,2.18,putty,true);
    box(t*1.08,1.55,-57.17,.12,3.10,6.70,putty,true);
    box(t*1.08,2.60,-61.23,.12,1.0,1.18,putty,true);
    entry(t*1.08,1.05,-61.23,1.18,2.1,'x','door',t===1?'Radio room':'Chart room');
    box(t*10,1.55,(end+aft)*.5,.15,3.1,aft-end,bone,true);
    for(let j=0;j<=11;j++){
      const z=start+j*pitch;
      box(t*5.56,1.55,z,8.9,3.1,.1,putty,true);
      if(j===11)continue;
      box(10*t,1.55,z+.6,.15,3.1,1.2,bone,true);
      box(10*t,1.55,z+3.19,.15,3.1,1.38,bone,true);
      box(10*t,.64,z+1.85,.15,1.28,1.30,bone,true);
      box(10*t,2.74,z+1.85,.15,.72,1.30,bone,true);
      entry(10*t,1.83,z+1.85,1.30,1.1,'x','glass','Cabin window');
      box(t*1.08,1.55,z+.29,.12,3.1,.58,putty,true);
      box(t*1.08,1.55,z+2.75,.12,3.1,2.26,putty,true);
      box(t*1.08,2.60,z+1.10,.12,1.0,1.04,putty,true);
      entry(t*1.08,1.05,z+1.1,1.04,2.1,'x','door','Cabin '+(j*2+(t===1?1:2)));
      box(t*1.012,.11,z+2.75,.045,.22,2.26,teal);
      label('0'+String(j*2+(t===1?1:2)).padStart(2,'0'),t*1.01,1.60,z+1.95,.36,.15,-t*pi/2,'#303f40');
    }
    // Aft mess with a small transverse pantry.
    box(t*5.55,1.55,-.7,8.90,3.1,.13,bone,true);
    box(t*5.48,1.55,aft,9.04,3.1,.15,bone,true);
    box(t*1.07,1.55,aft,.22,3.1,.16,zinc);
  }
  box(0,2.65,aft,1.92,.9,.15,bone,true);
  entry(0,1.1,aft,1.92,2.2,'z','door','Aft accommodation');
  label('CREW MESS',0,2.61,aft+.085,1.7,.32);
  label('FELICITY ACE',0,2.77,-72.60,5.1,.44,pi,'#b3b1a3','#262b2c');
  for(const t of [-1,1]){
    box(t*10.15,3.02,(back+aft)/2,.40,.16,aft-back,grey);
    box(t*10.14,.17,(back+aft)/2,.13,.34,aft-back,zinc);
  }
  // Under the brow: consoles, telegraphs, wheel, radars and repeater indicators.
  begin('Bridge consoles and chart room',22,worn);
  function chair(x,z,tall=true,angle=0) {
    const h=tall?.76:.46,c=tall?pad:teal;
    cyl(x,.04,z,.24,.08,steel);cyl(x,h/2,z,tall?.074:.039,h,zinc);
    box(x,h,z,.56,.14,.56,c);
    add(cube,x,h+.34,z+.23,.55,.63,.115,c,.104,angle);
    if(tall){
      solid(x,H+.81,z,.54,1.30,.53);
      for(const t of [-1,1]){
        cyl(x+t*.29,h+.15,z+.14,.023,.34,steel);
        box(x+t*.29,h+.32,z,.074,.074,.46,c);
      }
    }
  }
  for(const t of [-1,1]){
    for(let i=0;i<5;i++){
      const x=t*(1.73+i*1.35),z=-70.56;
      box(x,.49,z,1.31,.98,.90,panel,true);
      box(x,.94,z,1.35,.17,1.06,steel);
      box(x,1.024,z,1.25,.04,1.00,coal);
      box(x,.45,z+.463,1.19,.76,.038,mint);
      box(x,.72,z+.50,.17,.04,.055,iron);
      for(let j=0;j<9;j++){
        const key=x+.116*(j-4);
        cyl(key,1.065,z+.28,.030,.076,[brass,red,iron,zinc,mint][j%5]);
        box(key,1.052,z+.16,.069,.024,.044,grey);
      }
      if(i===1||i===2||i===4){
        box(x,1.30,z-.12,1.06,.65,.20,iron,true);
        box(x,1.32,z-.015,.93,.52,.03,dark);
        label('RADAR',x,1.32,z+.002,.88,.5,0,'#1c2928','#697b68');
        box(x,1.66,z-.06,1.1,.05,.33,coal);
      }else{
        box(x,1.19,z-.11,1.11,.34,.18,steel);
        label('DIAL',x,1.19,z-.018,.99,.24,0,'#bab393','#272e2e');
        for(let j=0;j<2;j++){
          pole(x+j*.18,1.015,z+.05,x+j*.18,1.34,z+.145,.016,zinc);
          add(orb,x+j*.18,1.34,z+.145,.096,.096,.096,j===0?red:dark);
        }
      }
    }
    chair(t*3.23,-69.15);chair(t*7.26,-69.22);
    box(t*9.7,.45,-65.13,5.1,.9,1.15,mint,true);
    box(t*9.7,.94,-65.13,5.22,.09,1.25,oak);
    for(let i=0;i<4;i++){
      box(t*(8+i*1.18),1.25,-64.54,.9,.57,.26,steel);
      box(t*(8+i*1.18),1.25,-64.69,.75,.43,.045,dark);
      label('DIAL',t*(8+i*1.18),1.25,-64.72,.71,.18,pi,'#9b9d92','#373c3c');
    }
    for(let i=0;i<8;i++){
      const x=t*(1.34+1.57*i);
      box(x,2.964,-70.97,.78,.09,.19,grey);
      box(x,2.90,-70.97,.74,.056,.117,pale);
      box(x,2.73,-71.95,1.48,.46,.39,panel);
      label(i===1?'DIAL':i===2?'NO SMOKING':'DIAL',x,2.73,-71.746,1.34,.30,0,i===2?'#8a3928':'#969889','#2a3030');
    }
    for(let i=0;i<6;i++) {
      const x=t*(i+1)*2.08;
      pole(x,2.54,-72.32,x-t*.40,1.73,-72.32,.014,coal);
      pole(x-t*.75,1.71,-72.32,x-t*.02,1.73,-72.32,.018,coal);
    }
    box(t*4.12,1.19,-64.19,.73,1.92,.21,steel,true);
    box(t*4.12,1.28,-64.306,.60,1.60,.07,red);
    label('FIRE',t*4.12,1.60,-64.35,.52,.21,pi,'#773826');
  }
  box(0,.60,-69.86,.94,1.2,.73,teal,true);
  box(0,1.19,-69.86,1.01,.17,.78,zinc);
  box(0,1.38,-69.98,.97,.33,.32,iron);
  label('DIAL',0,1.38,-69.81,.91,.23,0,'#bbb69e','#202e31');
  pole(0,1.02,-69.67,0,1.02,-69.23,.073,iron);
  add(hoop,0,1.02,-69.22,.32,.32,.32,wood);
  for(let j=0;j<6;j++){
    const a=pi*j/3;pole(0,1.02,-69.22,.305*Math.cos(a),1.02+.305*Math.sin(a),-69.22,.015,zinc);
  }
  add(orb,0,1.02,-69.21,.17,.17,.08,brass);
  cyl(0,2.87,-69.8,.066,.46,steel);cyl(0,2.56,-69.8,.26,.22,iron,true);
  cyl(0,2.47,-69.8,.268,.05,brass,true);
  for(let i=0;i<9;i++){
    box(-12+i*3.0,3,-68.25,.078,.16,8.35,grey);
  }
  for(let i=0;i<6;i++){
    const z=-71.2+i*1.25;
    pole(-13.75,2.839,z,13.74,2.839,z,.025,zinc);
  }
  // Radio room, plotting table and abandoned chart scraps.
  for(let t of [-1,1]) {
    box(t*5.2,.48,-57.7,5.55,.97,2.22,wood,true);
    box(t*5.2,1.00,-57.7,5.62,.08,2.32,oak);
    box(t*5.2,1.05,-57.7,4.52,.012,1.94,t===1?panel:putty);
    chair(t*5.2,-59.4,false);
    for(let i=0;i<5;i++){
      let x=t*(3.25+i*1.21);
      box(x,1.17,-63.38,1.13,2.34,.92,t===1?panel:wood,true);
      if(t===1){
        for(let k=0;k<4;k++){
          box(x,.47+k*.47,-62.91,1.02,.405,.06,steel);
          label('DIAL',x,.47+k*.47,-62.871,.91,.18,0,'#acad9b','#313734');
        }
      }else for(let k=0;k<9;k++){
        box(x,.17+k*.237,-62.89,1.07,.20,.09,oak);
        box(x,.17+k*.237,-62.81,.24,.044,.086,brass);
      }
    }
    for(let i=0;i<8;i++){
      const x=t*(3.45+rng()*3.5);
      add(cube,x,1.068+i*.001,-57.2-rng(),.55,.003,.34,i%3?bone:grey,0,rng()*pi);
    }
  }
  // Crew bunks, lockers, washbasins and mess.
  for(let j=0;j<11;j++){
    if(j%3===0)begin('Crew accommodation '+(j+1),17,worn);
    const z=start+j*pitch;
    for(let t of [-1,1]){
      const service=t===1&&j===1;
      const x=t*(service?5.28:7.72);
      box(x,.3,z+3.18,2.25,.58,1.11,wood,true);
      box(x,.66,z+3.18,2.19,.21,1.05,putty);
      box(x-t*.33,.79,z+3.18,1.53,.1,1.054,[blue,mint,teal,navy][j%4]);
      add(orb,x+t*.72,.83,z+3.18,.58,.21,.94,bone);
      box(t*(service?6.44:8.9),.75,z+3.18,.11,1.48,1.12,wood,true);
      box(t*(service?5.03:8.24),.39,z+.45,2.72,.78,.67,wood,true);
      box(t*(service?5.03:8.24),.825,z+.45,2.78,.09,.70,oak);
      chair(t*(service?5.0:8.0),z+1.23,false);
      if(service){
        label('DECK 1',9.91,2.67,-48,1.7,.32,-pi/2);
        box(6.72,.59,-48,.095,1.18,3.16,brass);
        continue;
      }
      box(t*6.37,1.16,z+.58,.90,2.32,.98,mint,true);
      box(t*6.37,1.16,z+1.09,.83,2.23,.062,zinc);
      box(t*6.13,1.18,z+1.14,.055,.31,.05,iron);
      box(t*2.15,1.20,z+3.06,1.85,2.4,1.43,bone,true);
      box(t*2.15,1.20,z+2.32,1.46,2.21,.04,grey);
      box(t*2.89,1.07,z+2.26,.17,.05,.12,brass);
      box(t*3.67,.43,z+.45,1.12,.86,.8,putty,true);
      add(orb,t*3.67,.87,z+.45,.82,.078,.56,zinc);
      box(t*3.67,1.6,z+.13,.72,.91,.10,steel);
      box(t*3.67,1.6,z+.19,.68,.86,.03,blue);
      cyl(t*3.67,1.00,z+.22,.028,.23,zinc);
      box(t*3.67,1.11,z+.32,.049,.048,.22,zinc);
      box(t*5.54,2.99,z+1.8,1.35,.10,.26,grey);
      box(t*5.54,2.92,z+1.8,1.21,.061,.17,pale);
      box(t*9.85,2.47,z+1.87,.18,.18,1.64,oak);
      if(rng()<.73)box(t*9.81,1.70,z+2.45,.14,1.48,.22,blue);
    }
    box(0,2.93,z,.86,.15,.25,bone);
    pole(.84,2.78,z,.84,2.78,z+pitch,.066,red);
    pole(-.84,2.76,z,-.84,2.76,z+pitch,.079,zinc);
    pole(-.75,2.91,z,-.75,2.91,z+pitch,.038,iron);
  }
  begin('Galley and mess',28,worn);
  for(let t of [-1,1]){
    for(let i=0;i<3;i++){
      const x=t*5.54,z=-9.89+3.36*i;
      box(x,.815,z,4.58,.11,1.12,wood);
      box(x,.88,z,4.56,.04,1.10,oak);
      for(let s of [-1,1])cyl(x+1.73*s,.41,z,.103,.82,iron);
      solid(x,H+.52,z,4.58,.8,1.15);
      for(let j=0;j<4;j++)chair(x-1.6+j*1.05,z+1.06,false);
      for(let j=0;j<4;j++)cyl(x-1.50+j*1.00,.916,z+.25,.153,.031,putty);
    }
    box(t*8.75,.48,3.8,1.65,.96,8.7,steel,true);
    box(t*8.75,1.01,3.8,1.67,.1,8.7,zinc);
    box(t*9.03,2.33,3.8,1.10,1.13,8.7,grey,true);
    box(t*4.93,.48,3.8,1.88,.96,6.1,panel,true);
    box(t*4.93,1.01,3.8,1.95,.1,6.14,grey);
    for(let j=0;j<10;j++)cyl(t*(4.56+.77*(j%2)),1.077,1.58+Math.floor(j/2)*1.1,.29,.042,dark,true);
  }
  label('MESS',0,2.67,-.62,1.32,.27);
  box(0,2.76,-.7,2.25,.68,.13,bone,true);
  // Mast, radar scanners, aerials and signal yards.
  begin('Signal yards and funnel',175);
  function mast(x,y,z,height,span,signal=false){
    const high=y+height,top=high-.8;
    cyl(x,y+.28,z,.37,.56,iron,true);cyl(x,high-height*.51,z,.138,height*.98,bone,true);
    solid(x,H+y+height/2,z,.30,height,.3);
    for(let t of [-1,1]){
      pole(x+t*.95,y,z+.58,x+t*.16,high-height*.24,z,.062,grey);
      pole(x+t*.8,y,z-.19,x+t*.09,high-height*.33,z,.047,zinc);
      pole(x,top-height*.22,z,x+t*span*.48,top-height*.095,z,.04,grey);
      if(signal)pole(x+t*5.2,y,z+1.25,x,high-.48,z,.012,iron);
      for(let j=0;j<3;j++){
        cyl(x+t*span*(.31+j*.08),top-height*.095+.19,z,.055,.34,j===1?red:dark);
      }
    }
    pole(x-span*.5,top-height*.095,z,x+span*.5,top-height*.095,z,.064,bone);
    cyl(x,high+.42,z,.023,1.33,zinc);
    for(let j=1;j<height*2.35;j++)box(x,y+j*.36,z+.26,.36,.027,.039,zinc);
    for(const t of [-1,1])pole(x+t*.18,y,z+.26,x+t*.18,top,z+.26,.024,grey);
    if(signal)for(let k=0;k<2;k++){
      const off=k?1:-1,level=high-height*(k?.54:.32);
      box(x,level,z+off*.84,1.85,.13,1.79,grey);
      pole(x,level-1.11,z,x,level,z+off*1.52,.05,bone);
      cyl(x,level+.36,z+off*1.19,.25,.64,zinc,true);
      add(cube,x,level+.79,z+off*1.19,k?3.12:4.54,.21,.23,bone,0,k?.43:-.23);
      box(x,level+.61,z+off*1.19,.46,.29,.45,pale);
    }
  }
  mast(0,0,-94.5,9.3,4.1);
  mast(0,3.28,-67.35,12.41,7.24,true);
  mast(-2.6,0,85.0,8.52,4.7);
  for(let t of [-1,1]){
    rail(t*9.88,-63.9,t*9.88,8.72,3.25,2.7,true);
    rail(t*13.9,-72.63,t*13.9,-63.9,3.28);
    rail(t*13.9,-63.9,t*9.90,-63.9,3.28);
    const x=t*6.82,z=-66.72;
    cyl(x,4.01,z,.16,1.56,grey);cyl(x,4.74,z,.56,.14,zinc,true);
    add(orb,x,5.25,z,1.18,1.35,1.18,bone);
    for(let j=0;j<5;j++){
      const bx=t*(2.08+j*2.37),bz=-65.30-rng()*3.26;
      cyl(bx,3.61,bz,.128,.75,iron);
      pole(bx,3.78,bz,bx+t*.23,6.35+rng()*3.86,bz+.19,.027,grey);
    }
    box(t*13.95,3.30,-71.54,.50,.40,.73,iron);
    cyl(t*13.95,3.73,-71.54,.16,.50,t===1?teal:red,true);
  }
  rail(-13.90,-72.63,13.90,-72.63,3.26,2.6,true);rail(-9.88,8.72,9.88,8.72,3.25);
  // Aft uptake: reddish-orange casing with dark upper band, multiple pipes and side air intakes.
  const fx=1.5,fz=70.9;
  box(fx,1.67,fz,8.80,3.34,11.06,steel,true);
  box(fx,3.33,fz,9.10,.19,11.31,zinc);
  box(fx,5.17,fz,7.3,3.61,8.9,orange,true);
  box(fx,7.62,fz,7.3,1.31,8.9,iron,true);
  box(fx,8.27,fz,7.45,.16,9.03,coal);
  for(let t of [-1,1]){
    for(let k=0;k<3;k++){
      let x=fx+t*4.45,z=fz+(k-1)*3.29;
      box(x,1.76,z,.15,2.40,2.80,dark);
      for(let j=0;j<10;j++)box(x+t*.08,.69+j*.235,z,.13,.087,2.76,zinc);
    }
    for(let k=0;k<12;k++) {
      const z=fz-4+rng()*8,l=.22+rng()*2.38;
      box(fx+t*3.661,6.92-l*.5,z,.026,l,.08+rng()*.16,k%3?rust:coal);
    }
    rail(fx+t*4.45,fz-5.45,fx+t*4.45,fz+5.45,3.41,2.2,true);
    pole(fx+t*3.40,8.09,fz,fx+t*8.15,.16,fz-8.04,.021,steel);
    pole(fx+t*3.40,8.09,fz,fx+t*9.14,.16,fz+8.41,.016,steel);
  }
  for(const [x,z,r,h] of [[-.8,-1.7,1.10,1.22],[1.68,-1.4,.59,1.57],[1.75,1.37,.64,1.29],[-1.58,1.72,.87,.96],[.09,2.79,.44,.74]]){
    cyl(fx+x,8.32+h/2,fz+z,r,h,steel,true);
    cyl(fx+x,8.35+h,fz+z,r*1.06,.104,iron,true);
    cyl(fx+x,8.408+h,fz+z,r*.93,.012,0x0b1216,true);
  }
  // Exhaust heads and ventilator cowls with fire-damaged louvres.
  begin('Ventilators and davits',104);
  function vent(x,y,z,w,d,h,burn=false) {
    box(x,y+h/2,z,w,h,d,burn?iron:grey,true);
    box(x,y+h,z,w+.14,.12,d+.19,burn?coal:bone);
    box(x,y+.12,z,w+.23,.22,d+.22,burn?rust:zinc);
    for(let t of [-1,1]) {
      box(x,y+h*.63,z+t*(d*.5+.02),w*.88,.53*h,.08,dark);
      for(let k=0;k<5;k++)box(x,y+h*(.41+.103*k),z+t*(d*.5+.075),w*.86,.029*h,.125,burn?rust:zinc);
    }
  }
  for(let t of [-1,1]){
    for(let j=0;j<10;j++){
      const z=-60.15+j*6.78;
      vent(t*6.68,3.25,z,2.03,2.54,.87,j>7&&t===-1);
      cyl(t*8.42,3.56,z-.32,.145,.71,grey);
      cyl(t*8.42,3.97,z-.32,.29,.16,bone);
    }
    for(const z of [-82,-76.23,-58,-42,-23,-10,12,22,32,41,49,60,74,85,91]){
      let h=1.24+rng()*.94,baseX=t*(t===1&&z===91?10.3:Math.abs(z)>79?11.60:13.69);
      vent(baseX,0,z,2.62,3.11,h,z>=20&&z<70);
    }
    for(const z of [16,28,40,52,81,91]){
      vent(t*4.98,0,z,2.73,3.36,1.89,z<66);
    }
    // Long service trunks on the open section.
    for(let j=0;j<4;j++){
      const x=t*(.35+j*.36),y=.63+(j%2)*.07;
      pole(x,y,9.32,x,y,60,.096,j===2?rust:mint);
      pole(x,y,60,x,.08,60.89,.096,zinc);
      for(let k=0;k<9;k++)cyl(x,y-.27,10.05+6*k,.042,.62,steel);
    }
    for(let k=0;k<7;k++){
      const z=13+7*k;
      pole(t*1.54,.58,z,t*11.18,.58,z,.082,iron);
      pole(t*11.18,.58,z,t*11.18,.14,z,.082,rust);
    }
    // Rescue-boat stations. Fire damage has left the port davit empty.
    const dx=t*13.64,dz=2.35;
    for(let a of [-1,1]){
      box(t*11.49,1.57,dz+a*3.08,.56,3.14,.56,grey,true);
      pole(t*11.49,3.04,dz+a*3.08,t*13.94,4.33,dz+a*3.08,.17,zinc);
      pole(t*11.49,1.54,dz+a*3.08,t*13.31,4.01,dz+a*3.08,.09,grey);
      pole(t*13.94,4.32,dz+a*3.08,dx,t>0?1.99:.72,dz+a*3.08,.023,iron);
      pole(t*11.50,3.0,dz+a*3.08,t*11.50,.24,dz+a*4.43,.094,steel);
    }
    if(t>0){
      add(orb,dx,1.47,dz,2.68,2.09,8.64,orange);
      add(orb,dx,1.98,dz-.66,2.27,2.24,5.59,rust);
      box(dx,1.51,dz,2.68,.17,6.09,iron);
      for(let j=0;j<4;j++)for(let side of [-1,1])box(dx+1.00*side,2.32,dz-1.85+j*.84,.20,.53,.67,dark);
      solid(dx,H+1.65,dz,2.46,2.17,7.52);
    }
    for(let j=0;j<4;j++){
      const z=-9.5-j*1.83;
      pole(t*11.62,.73,z,t*13.25,.73,z,.43,bone,round);
      pole(t*12.01,.73,z,t*12.12,.73,z,.46,steel,round);
      pole(t*12.79,.73,z,t*12.89,.73,z,.46,steel,round);
      box(t*12.47,.16,z,2.03,.32,1.02,iron,true);
    }
  }
  // Bow winches and capstans.
  begin('Winches and ground tackle',34,worn);
  for(let t of [-1,1])for(let aft of [false,true]){
    const x=t*(aft?(t===1?5.67:7.2):5.76),z=aft?(t===1?93.5:94.40):-87.11;
    box(x,.26,z,4.41,.52,2.23,iron,true);
    pole(x-1.96,1.21,z,x+1.96,1.21,z,.317,zinc,round);
    for(let j of [-1,1]){
      box(x+j*1.58,.78,z,.26,1.56,1.7,steel,true);
      for(let k of [-1,1]){
        const xx=x+j*.79+k*.51;
        pole(xx-.06,1.29,z,xx+.06,1.29,z,.77,zinc,round);
      }
      for(let k=0;k<11;k++){
        const xx=x+j*.79+(k-5)*.084;
        pole(xx-.036,1.29,z,xx+.036,1.29,z,.57+rng()*.065,rust,round);
      }
      cyl(x+j*2.88,.5,z,.26,.97,steel,true);
      cyl(x+j*2.88,1.01,z,.34,.086,zinc,true);
    }
    solid(x,H+1.14,z,3.40,1.55,1.32);
    if(!aft)for(let i=0;i<17;i++){
      const zz=z-i*.41;
      add(link,x+t*(.81-i*.11),.18,zz,.165,.29,.28,iron,pi/2,i%2?pi/2:0,0);
    }
  }
  // One draw for all plate inscriptions, with atlas gutters to reduce bleed.
  const chunks=[];
  if(ctx&&labels.length){
    const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const mark=new T.MeshStandardMaterial({map:tex,roughness:.84,metalness:.1});
    begin('Identification and instrument plates',45,mark);
    const plane=new T.PlaneGeometry(1,1);
    for(const item of labels) {
      const {x,y,z,w,h,angle,floor,id}=item;
      add(plane,x,y,z,w,h,1,0xffffff,floor?-pi/2:0,angle);
      const base=batch.uv.length-8;
      for(let i=0;i<4;i++){
        batch.uv[base+i*2]=((id%4)*256+2+plane.attributes.uv.getX(i)*252)/1024;
        batch.uv[base+i*2+1]=1-((id>>2)*64+2+(1-plane.attributes.uv.getY(i))*60)/1024;
      }
    }
    plane.dispose();
  }
  for(const data of batches){
    if(!data.p.length)continue;
    const g=new T.BufferGeometry();
    for(const [name,arr,size] of [['position',data.p,3],['normal',data.n,3],['uv',data.uv,2],['color',data.col,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
    g.setIndex(data.ind);g.computeBoundingBox();g.computeBoundingSphere();
    const mesh=new T.Mesh(g,data.material);mesh.name=data.name;root.add(mesh);
    const bounds=g.boundingBox.clone().translate(root.position);
    chunks.push([mesh,bounds,data.range]);
  }
  for(const g of [cube,bar,tube,link,round,orb,hoop])g.dispose();
  batches.length=0;labels.length=0;glyphs.clear();colors.clear();
  return function update(cam) {
    root.visible=cam.y>31.5 || Math.abs(cam.x)>15.8 || cam.z>97 || cam.z < -74;
    if(root.visible)for(const [mesh,bounds,range] of chunks)mesh.visible=bounds.distanceToPoint(cam)<range;
  };
}
