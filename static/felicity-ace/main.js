import * as T from './three.module.min.js';
import {V,pi,ground,rand,parent,clamp,solid,resolve,trace,heights,deckAt,fleet,colonies,leaks,portals} from './core.js';
import {release,portal,finishGates,updateGates} from './gates.js';
import {buildDecks,buildShell} from './ship.js';
import {stow} from './stow.js';
import {makeBed} from './bed.js';
import {makeTop} from './top.js';
import {makeEngine} from './engine.js';
import {createFleet,models} from './cars.js';
import {createLife} from './life.js';
import {makeView} from './view.js';
import {cue,sound,updateAudio} from './audio.js';
import {$,sites,start,zone,pad,data,save,drawPlot,instruments} from './survey.js';
async function step(t,value){$('status').textContent=t;$('load').value=value;await new Promise(r=>requestAnimationFrame(r))}
await step('Initializing submersible',.08);
const canvas=$('ocean');
const view=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})?makeView(canvas):await (await import('./low.js')).makeCPU(canvas); const {camera}=view;
const pos=camera.position,v=V(),dir=V(),vec=V(),right=V(),forward=V(),stick={x:0,y:0};
await step('Surveying hull and decks',.18);
buildShell();buildDecks();
const top=makeTop(parent,solid,portal),engine=makeEngine(parent,solid);
finishGates();
await step('Placing vehicle cargo',.4);
stow();
const vehicles=createFleet(parent,fleet);
await step('Sounding the seabed',.58);
makeBed();
const life=createLife({parent,camera,ground,leaks,cars:colonies,rand});
await step('Bringing lamps online',.78);
let yaw=0,pitch=0,roll=0,lookYaw=0,lookPitch=0,inside=0,exposure=0,time=0,nextUI=0,pulse=-1,piloted=false,hud=true,enabled=false,level=1,frames=0,elapsed=0,showTime=0,lamp=2,auto=false,slow=false,holding=false;
let target=null,markers=[],keys={},lastX=0,lastY=0,touchId=-1;
const menu=$('log'),locked=()=>document.pointerLockElement===canvas;
const guide=$('pilot');
const keycaps=Array.from(guide.querySelectorAll('[data-key]'),cap=>[cap,cap.dataset.key.split(' ')]);
new ResizeObserver(()=>document.documentElement.style.setProperty('--bar',guide.offsetHeight+'px')).observe(guide);
function updateGuide(){
 const steering=locked()||auto;
 $('lookMode').textContent=steering?'Mouse look':matchMedia('(pointer:coarse)').matches?'Drag to look':'Click to look';
 $('escMode').textContent=menu.open?'Resume':steering?'Release':'Pause';
 for(const [cap,codes] of keycaps)cap.classList.toggle('pressed',codes.some(code=>keys[code]));
}
const notify=(title,text='',sec=3.3)=>{$('notice').innerHTML='<em>'+title+'</em>'+text;$('notice').style.opacity=1;showTime=time+sec};
function go(from,to,first=false){
 pos.set(...from);v.set(0,0,0);dir.set(...to).sub(pos).normalize();roll=first?.087:0;
 lookPitch=pitch=Math.asin(dir.y);lookYaw=yaw=Math.atan2(-dir.x,-dir.z);inside=zone(pos)[2];pulse=-1;markers=[];$('markers').replaceChildren();keys={};target=null;updateGuide();
 nextUI=0;if(!first){$('shade').style.transition='none';$('shade').style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{$('shade').style.transition='opacity .52s';$('shade').style.opacity=0}));cue('jump');closeLog();notify(zone(pos)[1],'',1.72)}
}
go(...start,true);
const setAudio=on=>{slow=true;enabled=on;try{sound(on)}catch{enabled=false}$('audio').setAttribute('aria-label',enabled?'Mute sound':'Enable sound');$('sounds').checked=enabled;$('loud').setAttribute('visibility',enabled?'visible':'hidden');$('muted').setAttribute('visibility',enabled?'hidden':'visible')};
$('audio').onclick=()=>setAudio(!enabled);$('sounds').onchange=e=>setAudio(e.target.checked);
$('detail').onchange=e=>{level=+e.target.value||1;view.resize(level);elapsed=frames=0};
$('power').onchange=e=>lamp=+e.target.value;
$('meter').innerHTML='<b></b>'.repeat(18);
const help=[['Look around','Click view · Mouse'],['Thrust / reverse','W / S'],['Strafe left / right','A / D'],['Dive / rise','Q / E'],['Open or scan','Space'],['Sonar pulse','R'],['Boost / brake','Shift / X'],['Cycle headlamps','L'],['Toggle sound','N'],['Free camera look','Arrow keys'],['Toggle instruments','I'],['Return to stern','H'],['Dive log / pause','M'],['Release mouse','Esc']];
$('controls').innerHTML=help.map(([label,button])=>'<div class="row">'+label+'<kbd>'+button+'</kbd></div>').join('');
const buttons=document.querySelectorAll('#tabs button');
function tab(id){
 for(const b of buttons){b.classList.toggle('active',b.dataset.page===id);$(b.dataset.page).hidden=b.dataset.page!==id}
 document.querySelector('.scroll').scrollTop=0
}
buttons.forEach(b=>b.onclick=()=>tab(b.dataset.page));
function openLog(){
 if(menu.open)return;
 keys={};auto=false;holding=false;stick.x=stick.y=0;
 if(locked())document.exitPointerLock();
 $('hud').style.opacity=0;updateAudio(0,inside,exposure);
 drawPlot(pos);
 $('score').textContent=data.survey.length+' / '+sites.length+' recorded';
 $('stations').replaceChildren();$('decks').replaceChildren();
 for(let i=1;i<=11;i++){
  const b=document.createElement('button');b.textContent='D'+pad(i);
  if(deckAt(pos.y)===i&&zone(pos)[2])b.className='selected';
  b.title='Go to vehicle deck '+i;
  b.onclick=()=>go([0,heights[i]+1.22,i<=8?76.1:42],[0,heights[i]+1,0]);
  $('decks').append(b)
 }
 for(const s of sites){
  const b=document.createElement('button');b.innerHTML='<span>'+s.name+'</span><small>'+s.area+'</small>';
  b.classList.toggle('logged',data.survey.includes(s.i));b.onclick=()=>go(s.from,s.to);$('stations').append(b)
 }
 $('catalogue').textContent=data.cars.length+' / '+models.length+' vehicle types scanned';
 $('inventory').innerHTML=models.map((m,i)=>'<div class="'+(data.cars.includes(i)?'seen':'')+'">'+(data.cars.includes(i)?'✓ ':'')+m.name+(m.representative?' *':'')+'<span>'+m.count+'</span></div>').join('');
 tab('chart');menu.showModal();updateGuide()
}
function closeLog(){if(menu.open)menu.close();$('hud').style.opacity=hud?1:0;canvas.focus();updateGuide();then=performance.now()}
menu.oncancel=e=>{e.preventDefault();closeLog()};
$('open').onclick=openLog;$('resume').onclick=closeLog;$('home').onclick=()=>go(...start);$('entry').onclick=()=>go([17,16.22,102.2],[9.2,16.22,93]);
menu.addEventListener('click',e=>{if(e.target===menu)closeLog()});
function ping(){
 pulse=0;cue('sonar');markers=[];$('markers').replaceChildren();
 const a=[...portals.filter(g=>g.open<1).map(g=>({p:g.p,label:g.label,gate:g})),...sites.filter(s=>!data.survey.includes(s.i)).map(s=>({p:s.p,label:s.name,survey:true}))];
 const selected=a.filter(g=>pos.distanceTo(g.p)<78).sort((a,b)=>a.p.distanceTo(pos)-b.p.distanceTo(pos));
 for(const item of selected){
  if(markers.some(g=>g.p.distanceTo(item.p)<3.4))continue;
  const txt=document.createElement('span');$('markers').append(txt);markers.push({...item,txt})
 }
}
function drawMarkers(){
 let visible=0;const points=[];
 for(const a of markers){
  const d=a.p.distanceTo(pos);vec.copy(a.p).project(camera);
  let on=visible<6&&pulse>0&&d<=pulse+1&&vec.z<1&&vec.z>0&&Math.abs(vec.x)<.85&&Math.abs(vec.y)<.79&&d>2;
  if(on&&points.some(p=>Math.abs(vec.x-p.x)<.31&&Math.abs(vec.y-p.y)<.16))on=false;
  a.txt.hidden=!on;if(!on)continue;
  points.push(vec.clone());visible++;a.txt.textContent=a.label+' · '+Math.round(d)+' m';
  a.txt.style.left=(vec.x*.5+.5)*100+'%';a.txt.style.top=(.5-vec.y*.5)*100+'%';a.txt.style.opacity=clamp((131-pulse)/26,0,1);a.txt.style.color=a.survey?'#fbd0a0':'#a2e3d4'
 }
}
function acquire(){
 const {obj,dist}=trace(pos,dir,18);
 if(obj?.gate)return {g:obj.gate,dist};
 let nearest=null,best=.86;
 for(const s of sites){
  const d=vec.subVectors(s.p,pos).length();
  if(d>11||!d)continue;
  let dot=vec.dot(dir)/d;
  if(dot<best||Math.abs(s.p.y-pos.y)>2.35&&s.model!==null)continue;
  if(s.model!==null&&obj?.car?.model!==s.model&&(dot<.944||d>dist+3.1))continue;
  if(s.model===null&&(d>dist+8.8||zone(pos)[2]===0))continue;
  nearest=s;best=dot
 }
 if(nearest)return {station:nearest,car:nearest.model===null?null:obj?.car,dist:nearest.p.distanceTo(pos)};
 if(obj?.car&&dist<7)return {car:obj.car,dist};
 return null
}
function showTarget(){
 target=acquire();let name='',hint='';
 if(target){
  const {g,station,car,dist}=target;
  if(g){name=g.label;hint=g.opening?'Releasing seal…':'<kbd>Space</kbd> '+(g.kind==='glass'?'Crack window':g.kind==='ramp'?'Lift ramp':'Force open')}
  else {
   const m=car?models[car.model]:null;
   name=station?station.name:m.name+(m.representative?' *':'');
   hint='<kbd>Space</kbd> '+(station&&data.survey.includes(station.i)?'Review':'Scan')
  }
  hint+=' &nbsp; '+dist.toFixed(1)+' m'
 }
 if($('target').textContent!==name)$('target').textContent=name;
 if($('hint').innerHTML!==hint)$('hint').innerHTML=hint;
 $('ret').classList.toggle('active',!!target)
}
function act(){
 const hit=acquire();
 if(!hit){ping();notify('Sonar sweep','Aim at a marked opening or object, then press Space.',2.6);return}
 const {g,station:s,car}=hit;
 if(g){
  if(g.opening)return;release(g,pos);cue(g.kind);
  notify(g.kind==='ramp'?'Ramp unlocked':g.kind==='glass'?'Window breached':'Seal released',g.label,1.9);return
 }
 const id=s?s.model:car?.model;
 if(id!=null&&!data.cars.includes(id))data.cars.push(id);
 if(s){
  const fresh=!data.survey.includes(s.i);
  if(fresh)data.survey.push(s.i);
  cue(fresh?'found':'scan');
  notify((fresh&&data.survey.length===sites.length?'Survey complete · ':'')+(s.model==null?s.name:models[s.model].name),s.note,6.6)
 }else{
  const m=models[id];cue('scan');
  notify(m.name,(m.representative?'Representative vehicle · ':'')+(m.electric?'Electric · ':'')+m.length.toFixed(2)+' × '+m.width.toFixed(2)+' m'+(colonies.includes(car)?' · Marine growth':''),3.7)
 }
 save()
}
function begin(){piloted=true;if(!slow&&!enabled){setAudio(true);slow=true}}
function press(k){
 if(k==='KeyM'){menu.open?closeLog():openLog();return}
 if(menu.open)return;
 if(k==='KeyN'){slow=true;setAudio(!enabled);return}
 if(k==='Escape'){if(!locked()){if(auto)auto=false;else openLog()}return}
 begin();keys[k]=true;
 if(k==='Space')act();
 if(k==='KeyR')ping();
 if(k==='KeyH'){go(...start,true);notify('Stern quarter','',1.5)}
 if(k==='KeyL'){lamp=(lamp+1)%4;$('power').value=lamp;cue('lamp');notify('Headlamps · '+['off','low','medium','high'][lamp],'',1.2)}
 if(k==='KeyI'){hud=!hud;$('hud').style.opacity=hud?1:0}
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(menu.open&&e.code!=='KeyM')return;
 if(e.code==='Space'&&e.target instanceof HTMLButtonElement)return;
 if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 if(!e.repeat){press(e.code);updateGuide()}
});
addEventListener('keyup',e=>{delete keys[e.code];updateGuide()});
addEventListener('blur',()=>{keys={};holding=false;auto=false;stick.x=stick.y=0;updateGuide()});
function look(dx,dy,scale=1){
 const k=+.00255*$('sense').value*scale;
 lookYaw-=clamp(dx,-200,200)*k;lookPitch=clamp(lookPitch-clamp(dy,-200,200)*k,-1.558,1.558)
}
canvas.addEventListener('pointerdown',e=>{
 if(menu.open||e.button!==0)return;
 begin();canvas.focus();holding=true;lastX=e.clientX;lastY=e.clientY;
 if(e.pointerType==='touch'){canvas.setPointerCapture(e.pointerId);touchId=e.pointerId;return}
 auto=true;updateGuide();
 if(!locked())try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
});
addEventListener('pointerup',e=>{if(e.pointerId===touchId)touchId=-1;holding=false});
addEventListener('pointerlockchange',()=>{auto=locked();updateGuide()});
document.addEventListener('mousemove',e=>{if(menu.open)return;if(locked()||auto&&e.target===canvas||holding&&touchId<0){look(e.movementX,e.movementY)}});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===touchId){look(e.clientX-lastX,e.clientY-lastY,2);lastX=e.clientX;lastY=e.clientY}});
const padMove=e=>{const b=$('pad').getBoundingClientRect();let x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;let d=Math.max(30,Math.hypot(x,y));stick.x=x/d;stick.y=-y/d;$('pad').firstElementChild.style.transform='translate('+stick.x*28+'px,'+(-stick.y*28)+'px)'};
$('pad').onpointerdown=e=>{begin();$('pad').setPointerCapture(e.pointerId);padMove(e)};
$('pad').onpointermove=e=>{if($('pad').hasPointerCapture(e.pointerId))padMove(e)};
$('pad').onlostpointercapture=()=>{stick.x=stick.y=0;$('pad').firstElementChild.style.transform=''};
for(let b of document.querySelectorAll('[data-code]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.code);updateGuide()};
 b.onlostpointercapture=()=>{delete keys[b.dataset.code];updateGuide()}
}
let then=performance.now();
const held=k=>keys[k]?1:0;
function fly(dt){
 const fwd=held('KeyW')-held('KeyS')+stick.y,strafe=held('KeyD')-held('KeyA')+stick.x,up=held('KeyE')-held('KeyQ');
 const boost=keys.ShiftLeft||keys.ShiftRight;
 lookYaw+=1.38*dt*(held('ArrowLeft')-held('ArrowRight'));
 lookPitch=clamp(lookPitch+1.23*dt*(held('ArrowUp')-held('ArrowDown')),-1.558,1.558);
 const ease=1-Math.exp(-dt*17);
 yaw+=(lookYaw-yaw)*ease;pitch+=(lookPitch-pitch)*ease;
 roll+=((-.035*strafe+.024*Math.sin(time*.49)+.03*(lookYaw-yaw))*(1-.82*inside)+(piloted?0:.073)-roll)*(1-Math.exp(-dt*1.17));
 camera.rotation.set(pitch+Math.sin(.72*time)*.003,yaw,roll,'YXZ');camera.getWorldDirection(dir);
 right.set(Math.cos(yaw),0,-Math.sin(yaw));forward.copy(dir).multiplyScalar(fwd).addScaledVector(right,strafe);forward.y+=up*.84;forward.clampLength(0,1);
 let n=Math.max(1,Math.ceil(dt*120)),step=dt/n;
 const thrust=(boost?12.4:5.2)*(1-.68*inside),drag=.62+inside*.43;
 for(let j=0;j<n;j++){
  const u=v.length();
  v.addScaledVector(forward,thrust*step);
  v.multiplyScalar(Math.exp(-step*(keys.KeyX?6.3:drag+u*(boost?.058:.104))));
  if(v.length()<.006&&!forward.lengthSq())v.set(0,0,0);
  pos.addScaledVector(v,step);resolve(pos,v)
 }
 const current=zone(pos);inside+=(current[2]-inside)*(1-Math.exp(-dt*2.35));
 exposure=0;
 for(let a of leaks){const dist=Math.hypot(a.x-pos.x,(a.y-pos.y)*1.48,a.z-pos.z);exposure=Math.max(exposure,clamp((a.radius*1.6-dist)/(a.radius*1.48),0,1))}
 updateAudio(v.length(),inside,exposure);updateGates(dt);
 if(pulse>=0){pulse+=dt*25;if(pulse>131)pulse=-1}
 camera.updateMatrixWorld();top(pos);engine(pos);vehicles(pos,time,dir);life(pos,time,dt);
 if(time>=nextUI){
  instruments(pos,yaw,v,exposure,time,pulse,current);showTarget();drawMarkers();
  if(time>showTime)$('notice').style.opacity=0;
  nextUI=time+.068
 }
 view.draw(time,inside,exposure,lamp,pulse)
}
function frame(now){
 requestAnimationFrame(frame);
 let raw=Math.max(0,(now-then)/1000);then=now;
 if(menu.open||document.hidden)return;
 const dt=Math.min(.11,raw);time+=dt;
 if(+$('detail').value===0&&time>1){
  elapsed+=raw;frames++;
  if(elapsed>2.65&&frames>5){
   const fps=frames/elapsed;
   if(fps<30&&level>.53){level=Math.max(.53,level-.15);view.resize(level)}
   else if(fps>56&&level<1){level=Math.min(1,level+.08);view.resize(level)}
   elapsed=0;frames=0
  }
 }
 fly(dt)
}
fly(0);
$('load').value=1;
requestAnimationFrame(()=>{$('boot').classList.add('done');$('boot').setAttribute('aria-hidden','true');setTimeout(()=>$('boot').remove(),600);then=performance.now();requestAnimationFrame(frame)});

