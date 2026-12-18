import {V,heights,ground,deckAt,clamp,pi,portals} from './core.js';
export const $=id=>document.getElementById(id);
export const start=[[31,15.2,138],[9.85,16.45,94.5]];
// Inspection positions are separate from discovery centres. All positions are in metres.
export const sites=[
 ['The lost Aventador','Stern field',[23.75,1.81,113.1],[18,.42,112],0,'Fifteen Aventadors were lost. This wreck-side location and the animals sheltering in it are imagined.'],
 ['Oil in suspension','Seabed',[25.7,2.2,110.8],[22,.9,107],4,'Oily residue was reported at the surface. This plume models a possible local release, with no measured concentration.'],
 ['Main propulsion','Engine room',[5.5,8.95,72.8],[0,7.7,64.5],null,'A single eight-cylinder, two-stroke engine delivered 15,090 kW directly to a fixed-blade propeller.'],
 ['Fire boundary','Deck 01',[0,33.05,48],[-1.49,32.8,42.64],9,'Crew reported flames between holds 3 and 4 near frame 50. The observations did not establish which vehicle ignited first.'],
 ['An open cockpit','Deck 03',[.1,28,31.95],[1.49,27.45,26.65],5,'A 718 Boxster GTS 4.0 appeared as a separate unit in cargo records. Here, invertebrates have taken shelter in the cabin.'],
 ['Santana of 1977','Deck 04',[0,25.61,26.65],[-1.49,25.21,21.32],36,'The manifest included a privately shipped Land Rover Santana from 1977, one of the oldest vehicles aboard.'],
 ['The lone Prelude','Deck 06',[0,19.65,58.63],[-1.49,19.25,53.3],3,'A 1996 Honda Prelude SiR was among the privately imported vehicles. Only one was listed.'],
 ['Steering and foam','Steering flat',[5.8,8.5,81.9],[-1.6,6.8,87],null,'The steering gear space housed the high-expansion foam plant. Firefighters saw the pumps start but the foam fans appeared to fail.'],
 ['Vehicle batteries','Deck 08',[0,13.2,-10.66],[1.49,12.85,-15.99],4,'Investigators recorded 574 electric vehicles. The battery residue shown here is a hypothetical exposure zone.'],
 ['The wheelhouse','Bridge',[0,36.16,-66.8],[0,35.81,-71.7],null,'The first smoke alarms were received on the bridge. All 22 crew members survived.']
].map(([name,area,from,to,model,note],i)=>({name,area,from,to,model,note,i,p:V(...to)}));
export function zone(p){
 const {x,y,z}=p;let u=Math.abs(x),d=deckAt(y);
 const ext=['Exterior',z>90?'Stern quarter':z<-85?'Bow':x>0?'Starboard side':'Port side',0];
 if(u>16.3||z>100||z<-100||z+x>105.2||z<-73&&u>16.2*Math.sqrt(1-((z+73)/27)**2))return y<4?['Seabed',z>90?'Stern debris field':z<-80?'Bow debris field':x>0?'Starboard field':'Port field',0]:ext;
 if(y>34.41){
  if(y<37.73&&z>=-72.6&&z<7&&u<(z<-64?15.6:10.45))return ['Superstructure',z<-64?'Navigation bridge':'Crew quarters',.93];
  return ['Exterior',y<42?'Weather deck':'Above the wreck',0]
 }
 if(y<12&&z>52){ if(z>91||y<5&&z>81||u>10)return ext;
 return ['Machinery',z>81?'Steering gear':'Engine room',1] }
 if(y<3.4)return ext;
 return ['Deck '+pad(d),d===1&&Math.abs(z-43)<14?'Fire zone':d===7&&z>83?'Loading bay':'Vehicle hold '+(z<-40?1:z<2.66?2:z<45.3?3:4),1]
}
export const pad=(v,n=2)=>String(v).padStart(n,'0');
export const data={survey:[],cars:[]};
try{Object.assign(data,JSON.parse(localStorage.getItem('aceSurvey2'))||{})}catch{}
export function save(){try{localStorage.setItem('aceSurvey2',JSON.stringify(data))}catch{}}
export function instruments(p,yaw,v,exposure,t,ping,current){
 const h=(-yaw*180/pi%360+360)%360,depth=3000-p.y;
 const put=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
 put('bearing',pad(Math.round(h)%360,3)+'°');put('speed',v.length().toFixed(2));put('depth',Math.round(depth).toLocaleString('en-US'));
 put('alt',Math.max(0,p.y-ground(p.x,p.z)).toFixed(1));put('bar',(1.013+depth*.1008).toFixed(1));put('temp',(3.11+p.y*.0015+.147*exposure).toFixed(2));
 put('zone',current[0]);put('place',current[1]);put('found',pad(data.survey.length));put('total',pad(sites.length));
 const fi=exposure<.17?0:exposure<.47?1:2,accent=['#9ce4d0','#f4c27c','#ff896e'][fi];
 put('toxtext',['Trace','Raised','High'][fi]);$('toxtext').style.color=accent;
 Array.from($('meter').children).forEach((el,i)=>{el.style.background=i<1+Math.round(exposure*17)?accent:''});
 const a=$('scale').getContext('2d');a.clearRect(0,0,700,90);a.textAlign='center';a.font='25px monospace';a.fillStyle='rgba(215,237,239,.91)';
 for(let q=Math.floor(h/5)*5-50;q<h+50;q+=5){
  const x=350+(q-h)*7.5,d=(q+360)%360;
  if(d%45===0)a.fillText(['N','NE','E','SE','S','SW','W','NW'][d/45],x,24);
  else if(d%15===0)a.fillText(d,x,24);
  a.fillRect(x,38,1.7,d%15===0?19:10)
 }
 a.fillStyle='#b9e8dd';a.beginPath();a.moveTo(350,59);a.lineTo(343,77);a.lineTo(357,77);a.fill();
 const c=$('scope').getContext('2d');c.clearRect(0,0,330,330);c.save();c.translate(165,165);
 function line(x,y,X,Y,col){c.beginPath();c.strokeStyle=col;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 function circle(r,col,fill=false){c.beginPath();c.arc(0,0,r,0,pi*2);if(fill){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.stroke()}}
 c.lineWidth=1.6;circle(143,'#081b2290',true);circle(143,'#acd5d666');circle(95,'#a4dedd35');circle(48,'#a4dedd35');
 for(let i=0;i<60;i++){c.rotate(pi/30);line(0,145,0,i%5?149:155,'#bcdde188')}
 line(-143,0,143,0,'#a4dedd30');line(0,-143,0,143,'#a4dedd30');
 c.beginPath();c.arc(0,0,142,0,pi*2);c.clip();c.save();
 c.rotate(t*.86);let wake=c.createConicGradient(0,0,0);wake.addColorStop(.83,'#62e7d100');wake.addColorStop(.999,'#62e7d12a');circle(142,wake,true);line(0,0,142,0,'#81ebe278');c.restore();
 c.save();c.rotate(yaw);c.scale(2.22,2.22);c.translate(-p.x,-p.z);
 c.beginPath();c.moveTo(-16.13,100);c.lineTo(5,100);c.lineTo(16.13,89);c.lineTo(16.13,-73);c.bezierCurveTo(16,-107,-16,-107,-16,-73);c.closePath();
 c.fillStyle='#7ed6d330';c.strokeStyle='#a5e3df9e';c.lineWidth=.85;c.fill();c.stroke();
 for(let b of portals)if(Math.abs(b.p.y-p.y)<5.4&&b.kind!=='glass'){c.fillStyle='#d5fff2aa';c.fillRect(b.p.x-.85,b.p.z-.85,1.7,1.7)}
 for(let b of sites)if(!data.survey.includes(b.i)&&Math.abs(b.p.y-p.y)<17){
  c.save();c.translate(b.p.x,b.p.z);c.rotate(pi/4);c.fillStyle='#f8c492';c.fillRect(-1.65,-1.65,3.3,3.3);c.restore()}
 c.restore();
 if(ping>0)circle(Math.min(142,ping*2.22),'#c3fff4');
 c.beginPath();c.moveTo(0,-14);c.lineTo(9,11);c.lineTo(0,7);c.lineTo(-9,11);c.closePath();c.fillStyle='#f0ffff';c.fill();c.restore()
}
export function drawPlot(p){
 const f=(z)=>335-z*3.1,y=h=>171-h*3.35;
 const shape='M25 56 H645 V90 L617 130 L578 145 L540 171 H139 L108 152 L62 141 L42 125 Z';
 $('plot').innerHTML=`<svg viewBox="0 0 670 194" aria-label="Side view of the ship with current position"><defs><clipPath id="shape"><path d="${shape}"/></clipPath></defs>
 <g stroke="#86bbb9" fill="#6ec7c410"><path d="${shape}"/><path d="M302 56V45H507V37H561V56 M557 37V17M547 23h21M120 56V29H145V56M618 56V32M608 39H628"/><path d="M70 137v29M90 154l12 10M90 164l12-10"/></g>
 <g clip-path="url(#shape)" stroke="#77afaf55">${heights.slice(1).map((a,i)=>'<rect x="22" y="'+y(heights[i])+'" width="626" height="'+(y(a)-y(heights[i]))+'" fill="'+(zone(p)[2]&&deckAt(p.y)===i+1?'#8fdfc837':'none')+'"/>').join('')}
 <path d="M194 56 V175 M327 56 V190 M459 56 V190"/><rect x="75" y="130" width="100" height="41" fill="#244248"/></g>
 ${sites.map(s=>'<circle cx="'+f(s.p.z)+'" cy="'+y(s.p.y)+'" r="3" stroke="none" fill="'+(data.survey.includes(s.i)?'#94e6d3':'#e7b784')+'"/>').join('')}
 <g fill="#b3cbcf" stroke="none" font-family="monospace" font-size="12"><text x="23" y="21">STERN</text><text x="623" y="21">BOW</text></g>
 <g transform="translate(${clamp(f(p.z),9,661)} ${clamp(y(p.y),12,179)})"><circle r="8" stroke="#fff"/><circle r="3" stroke="none" fill="#fff"/></g></svg>`
}

