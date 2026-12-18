// Hydrophone, vehicle and tool sounds synthesized locally. The audio clock
// governs the envelopes, so frame rate and frame stalls cannot change pitch.
let active=false, rig=null, sleepTimer=0;
const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
const range=(low,high)=>low+(high-low)*Math.random();
const floor=.00001;

function createRig(context) {
  const ctx=context;
  function gain(level,out){
    const g=ctx.createGain();g.gain.value=level;g.connect(out);return g;
  }
  function filter(mode,hz,res,out){
    const f=ctx.createBiquadFilter();f.type=mode;
    f.frequency.value=hz;f.Q.value=res;f.connect(out);return f;
  }
  function pan(x,out){
    if(!ctx.createStereoPanner)return out;
    const p=ctx.createStereoPanner();p.pan.value=x;p.connect(out);return p;
  }
  function smooth(param,value,tc=.13){
    // Param updates are throttled in the caller, with the remaining
    // interpolation computed per sample on the audio thread.
    param.setTargetAtTime(value,ctx.currentTime,tc);
  }

  const master=gain(0,ctx.destination);
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-16;limiter.knee.value=9;limiter.ratio.value=5;
  limiter.attack.value=.004;limiter.release.value=.28;limiter.connect(master);
  const output=filter('highpass',31,.45,limiter);
  const body=gain(1,output), events=gain(1,output);
  // Two damped returns simulate equipment and ship reflections. Only
  // transients enter this loop, keeping continuous propulsion noise defined.
  const echoes=[];
  for(const [seconds,side,hz] of [[.171,-.58,1430],[.289,.56,1070]]){
    const tap=ctx.createDelay(.45);tap.delayTime.value=seconds;
    const ret=gain(.135,pan(side,output));
    const damp=filter('lowpass',hz,.42,ret);
    tap.connect(damp);
    damp.connect(gain(.33,tap));
    events.connect(tap);
    echoes.push(ret.gain);
  }

  // A shared bed of pink and turbulent low-frequency noise. Each voice starts
  // at a different phase and runs at a different rate. Blend a pre-roll into
  // the last samples to close the loop without clicks.
  const sr=22050,N=Math.round(6.7*sr),overlap=Math.floor(.11*sr);
  const velvet=ctx.createBuffer(1,N,sr),water=ctx.createBuffer(1,N,sr);
  const pink=velvet.getChannelData(0),brown=water.getChannelData(0);
  const beforeP=new Float32Array(overlap),beforeB=new Float32Array(overlap);
  let a=0,b=0,c=0,d=0;
  for(let i=-overlap;i<N;i++){
    const white=2*Math.random()-1;
    a=.99765*a+.099046*white;
    b=.963*b+.2965164*white;
    c=.57*c+1.0526913*white;
    d=.991*d+.047*white;
    const p=(a+b+c+.1848*white)*.115;
    if(i<0){beforeP[i+overlap]=p;beforeB[i+overlap]=d;continue}
    const k=i-N+overlap,u=Math.max(0,k/overlap);
    pink[i]=k<0?p:p*(1-u)+beforeP[k]*u;
    brown[i]=k<0?d:d*(1-u)+beforeB[k]*u;
  }

  function wash(buffer,cut,amount,side,speed,type='lowpass',q=.41){
    const g=gain(amount,pan(side,body)),f=filter(type,cut,q,g),src=ctx.createBufferSource();
    src.buffer=buffer;src.loop=true;src.playbackRate.value=speed;src.connect(f);
    src.start(ctx.currentTime,range(0,buffer.duration*.88));
    return {gain:g.gain,hz:f.frequency};
  }
  function motor(freq,amount,side,type='sine'){
    const g=gain(amount,pan(side,body)),osc=ctx.createOscillator();
    osc.type=type;osc.frequency.value=freq;osc.connect(g);osc.start(ctx.currentTime);
    return {gain:g.gain,hz:osc.frequency};
  }
  const seaL=wash(water,125,.31,-.77,.91);
  const seaR=wash(water,138,.30,.77,1.04);
  const air=wash(velvet,390,.062,0,.79);
  const thrust=wash(water,105,0,0,1.19);
  const blades=wash(velvet,211,0,-.08,1.07,'bandpass',1.8);
  const coil=motor(62,0,-.14),drive=motor(124,0,.12,'triangle');
  const steel=wash(water,121,0,.19,.72,'bandpass',6.4);
  const flow=wash(velvet,735,0,.35,1.21,'bandpass',.76);

  function envelope(t,duration,amp,rise,position){
    const g=gain(0,pan(position,events)),p=g.gain;
    p.setValueAtTime(0,t);
    p.linearRampToValueAtTime(amp,t+rise);
    p.exponentialRampToValueAtTime(floor,t+duration);
    p.linearRampToValueAtTime(0,t+duration+.012);
    return g;
  }
  function tone(t,from,to,duration,amp,rise=.006,position=0,type='sine'){
    const s=ctx.createOscillator();s.type=type;
    s.frequency.setValueAtTime(from,t);s.frequency.exponentialRampToValueAtTime(to,t+duration);
    s.connect(envelope(t,duration,amp,rise,position));
    s.start(t);s.stop(t+duration+.023);
  }
  function noise(t,from,to,duration,amp,rise=.009,position=0,q=.92){
    const env=envelope(t,duration,amp,rise,position);
    const f=filter('bandpass',from,q,env);
    f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+duration);
    const s=ctx.createBufferSource();s.buffer=velvet;
    s.loop=true;s.playbackRate.value=range(.86,1.13);
    s.connect(f);s.start(t,range(0,6));s.stop(t+duration+.024);
  }
  function contact(t,strength,side=0,pitch=1){
    noise(t,880*pitch,93,.31,.89*strength,.003,side);
    tone(t,140*pitch,65*pitch,.52,.086*strength,.004,side);
    tone(t,362*pitch,351*pitch,.34,.026*strength,.003,side);
    tone(t,587*pitch,565*pitch,.25,.014*strength,.002,side);
  }

  let creakAt=ctx.currentTime+range(3,8),clickAt=ctx.currentTime+range(1,5),last=-2;
  function update(speed,inside,exposure){
    const t=ctx.currentTime;
    if(t-last<.035)return;
    last=t;
    const v=clamp(speed/10),w=Math.sqrt(v),h=clamp(inside),e=clamp(exposure);
    const sweep=Math.sin(.38*t)+.46*Math.sin(.83*t);
    const eddy=Math.sin(.51*t+.46*Math.sin(.23*t));
    smooth(seaL.gain,(.31+.048*sweep)*(1-.42*h),.37);
    smooth(seaR.gain,(.32-.042*eddy)*(1-.42*h),.37);
    smooth(air.gain,.063-.032*h+.022*v,.33);
    smooth(air.hz,415-161*h+39*eddy,.44);
    smooth(thrust.gain,.38*w+.18*v);
    smooth(thrust.hz,100+241*v+22*w*eddy);
    smooth(blades.gain,.29*w+.12*v);
    smooth(blades.hz,162+442*w+.9*sweep);
    const shaft=54+46*w+35*v+.65*eddy;
    smooth(coil.hz,shaft);smooth(drive.hz,shaft*2.013);
    smooth(coil.gain,.023*w+.024*v);
    smooth(drive.gain,.010*w+.008*v);
    smooth(steel.gain,h*(.14+.05*eddy),.36);
    smooth(steel.hz,117+4*sweep,.44);
    smooth(flow.gain,e*(.085+.035*eddy));
    smooth(flow.hz,530+520*e+68*sweep);
    for(const level of echoes)smooth(level,.102+.20*h,.38);
    if(t>creakAt) {
      // Hull strain. Two resonances slip a little relative to one another.
      const start=t+.02,side=range(-.88,.88),f=range(72,137);
      const power=(.38+.62*h)*range(.57,1.05),dur=range(1.7,3.8);
      tone(start,f,f*.85,dur,.031*power,.46,side);
      tone(start+.13,f*2.107,f*1.78,dur*.82,.018*power,.29,side);
      noise(start+.11,f*2.4,f*1.6,dur,.31*power,.34,side,9);
      creakAt=t+range(10,24)*(1-.43*h);
    }
    if(t>clickAt){
      // Small, intermittent hydrophone transients around disturbed water.
      const side=range(-.83,.83),near=e>.18,n=near?3:1;
      for(let i=0;i<n;i++){
        const s=t+.012+.084*i+range(0,.035),f=range(340,1070);
        tone(s,f,f*1.38,.124,near?.016:.007,.003,side);
        noise(s,f*1.3,f,.09,.07,.002,side);
      }
      clickAt=t+range(3,8)*(1-.78*e);
    }
  }

  const recent=new Map();
  function play(kind){
    const t=ctx.currentTime+.012;
    if(t-(recent.get(kind)??-5)<(kind==='sonar'?.37:.067))return;
    recent.set(kind,t);
    switch(kind){
      case 'sonar':
        tone(t,943,858,1.4,.109,.016);
        tone(t,1886,1730,.48,.022,.009);
        noise(t,1040,750,.36,.076,.008,0,5);
        tone(t+.84,905,853,.69,.018,.062,-.48);
        tone(t+1.09,886,845,.61,.009,.048,.61);
        break;
      case 'scan':
        tone(t,573,1120,.37,.056,.064);
        tone(t+.19,1140,1165,.31,.035,.01);
        noise(t,435,1650,.49,.108,.13,0,3.8);
        break;
      case 'found':
        tone(t,1198,1194,.36,.053,.01);
        tone(t+.123,1544,1530,.58,.045,.009);
        break;
      case 'lamp':
        noise(t,1680,570,.091,.41,.002);
        tone(t,281,165,.103,.033,.003);
        break;
      case 'glass':
        contact(t,.75,-.1,1.72);
        noise(t+.033,2580,330,.68,.65,.02);
        for(let i=0;i<9;i++){
          const f=range(1350,3350),s=t+range(.025,.43);
          tone(s,f,f*.92,range(.12,.37),range(.008,.025),.002,range(-.67,.67));
        }
        break;
      case 'ramp':
        contact(t,.84,-.35,.67);
        noise(t+.12,65,136,2.1,1.23,.59,.22,1.3);
        tone(t+.1,55,96,2.22,.085,.54,.11,'triangle');
        noise(t+.23,294,149,1.88,.78,.28,-.15,4.4);
        for(let i=0;i<5;i++)contact(t+.23+i*.186,.21,range(-.46,.46),range(.8,1.3));
        contact(t+1.31,1.07,.27,.68);
        break;
      case 'hatch':
      case 'door':{
        const hatch=kind==='hatch',d=hatch?.93:.67;
        contact(t,.68,.23,hatch?1.13:1.41);
        noise(t+.062,1210,189,d,.72,.093,-.09);
        tone(t+.125,hatch?217:287,113,d,.042,.118,-.27,'triangle');
        noise(t+.126,295,142,d,.61,.115,-.26,6.4);
        contact(t+d*.74,.72,-.11,hatch?.94:.75);
        break;
      }
      case 'jump':
        noise(t,91,525,1.08,.91,.221);
        noise(t+.17,835,90,1.36,.62,.129,.15);
        tone(t+.11,125,43,1.21,.062,.105);
        break;
    }
  }
  return {ctx,master:master.gain,update,play};
}

export function sound(on){
  clearTimeout(sleepTimer);
  if(!on){
    active=false;
    if(rig){
      const {ctx,master}=rig;
      master.setTargetAtTime(0,ctx.currentTime,.022);
      // Let the muted one-shots decay before suspending the audio clock.
      sleepTimer=setTimeout(()=>{if(!active&&ctx.state==='running')ctx.suspend().catch(()=>{});},3200);
    }
    return;
  }
  try{
    if(!rig){
      const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
      if(!Context)return;
      const ctx=new Context({latencyHint:'interactive'});
      try{rig=createRig(ctx)}catch(err){ctx.close().catch(()=>{});throw err}
    }
    active=true;
    const {ctx,master}=rig;
    if(ctx.state!=='running')ctx.resume().catch(()=>{active=false});
    master.setTargetAtTime(.69,ctx.currentTime,.093);
  }catch{active=false}
}
export function updateAudio(speed,inside,exposure){
  if(active&&rig)rig.update(speed,inside,exposure);
}
export function cue(kind){
  if(active&&rig)rig.play(kind);
}
