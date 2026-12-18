import * as T from './three.module.min.js';
import {V,pi,ground,rand,heights,parent,clamp,solid,fleet,colonies} from './core.js';
import {ramp,shafts} from './ship.js';
import {models} from './cars.js';
const counts=models.map(m=>m.count);
export function stow(){
 const add=(model,x,y,z,yaw,deck=0,burn=.12,color,pitch=0,roll=0,growth=false)=>{
  const {width,length,height}=models[model],seed=(rand()*1e6)|0;
  if(--counts[model]<0)throw Error('Excess '+model);
  const a={model,x,y,z,yaw,deck,exterior:!deck,pitch,roll,burn,seed,color,width,length,height};
  fleet.push(a);
  const rot=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
  const box=(dy,dz,w,h,d)=>{let o=V(0,dy,dz).applyQuaternion(rot).add(V(x,y,z));solid(...o.toArray(),w,h,d,yaw,pitch,roll,{car:a})};
  box(height*.303,0,width*.97,height*.598,length*.977);box(height*.775,length*.066,width*.872,height*.412,length*.514);
  if(growth)colonies.push(a);return a
 };
 const outside=[
  [0,18,112,-2.46,0xff811c],[6,9,108,2.4,0xb7bbb9],[4,22,107,.7,0x829eaa],[9,27,118,-1.23,0x734137],[2,4,117,-.84],[22,-8,108,1.8],[29,34,101,2.41],[25,23,92,.94],
  [16,-24,36,1.3],[26,22,-14,2.8],[12,21,22,1],[1,-28,39,1],[10,34,2,1.3],[4,27,-8,2.8],[19,-22,-48,.5],[28,-27,-51,-1],[9,21,-24,.72],[23,-21,23,-1.9],
  [30,39,83,.11],[14,26,78,2.3],[18,33,90,.52],[11,22,-90,-2.6],[25,-9,-109,2.8],[10,19,64,-2.1],[28,-26,74,.12],[9,-19,41,1.1],[4,32,-66,-1.7],[29,24,7,.8]];
 for(let i=0;i<outside.length;i++){
  const [m,x,z,ang,c]=outside[i],over=i%7===5;
  add(m,x,ground(x,z)+(over?models[m].width*.46:-.06),z,ang,0,.14+rand()*.32,c,(rand()-.5)*.24,over?1.55:(rand()-.5)*.35,i<14||i===20)
 }
 let spots=[],special=new Map();
 for(let [n,i,j,m,c] of [[7,1,15,0,0xe66a16],[7,2,15,1,0xc0ad4a],[7,3,15,2],[7,-1,15,6,0xc0c9d0],[7,1,13,13],[7,-1,11,8],[6,-1,10,3],[3,1,5,5],[2,1,-2,7],[4,-1,4,36],[1,-1,8,9],[8,1,-3,4],[9,1,0,37],[5,1,8,34],[10,-1,-5,33],[11,1,3,24]])special.set([n,i,j].join(),[m,c]);
 for(let n=1;n<=11;n++){
  for(let j=n>8?-13:-17;j<=(n>8?9:17);j++){
   let z=j*5.33;
   for(let i=-7;i<=7;i++){
    if(!i)continue;
    const x=Math.sign(i)*(1.49+(Math.abs(i)-1)*2.22),ax=Math.abs(x);
    if(z<-70&&ax+1.12>16.13*Math.sqrt(1-((z-2.67+73)/27)**2))continue;
    if(z>85&&x>3.1)continue;
    if(n===7&&((j>=16&&x>0)||(j===15&&x>7)||(j===-1&&x>1)||(j===-2&&x>10)))continue;
    if(n===1&&x>11&&z>42&&z<59)continue;
    if(n===8&&z>44&&ax>5&&ax<11)continue;
    if(n>=9&&j===9&&(ax<4||ax>5&&ax<11))continue;
    if([...shafts,ramp(n),ramp(n-1)].some(([u,v,w,h])=>Math.abs(x-u)<w*.5+1.11&&Math.abs(z-v)<h*.5+2.665))continue;
    let key=[n,i,j].join(),burn=Math.min(.99,.035+rand()*.12+Math.exp(-((z-42)**2/650+(x+3)**2/215+(n-1)*.52)));
    if(special.has(key)){
     let [m,c]=special.get(key);
     add(m,x,heights[n],z,pi,n,burn,c,0,0,true);special.delete(key);continue
    }
    const empty=(n===7&&j===16)||(n===6&&j===11)||(n===1&&j===9)||(n===8&&j===-2)||(n===3&&j===6)||(n===2&&j===-1)||(n===4&&j===5)||(n===7&&j===-1);
    const atSide= ax>12.5&&((n===5&&Math.abs(z+33)<5)||(n===1&&Math.abs(z-52)<6)||(n===8&&Math.abs(z+58)<6)||(n===3&&Math.abs(z-50)<8)||(n===4&&Math.abs(z-84)<5)||(n===4&&Math.abs(z)<6)||(n===5&&Math.abs(z-72)<6)||(n===7&&Math.abs(z-34)<6)||(n===2&&Math.abs(z-7)<6)||(n===6&&Math.abs(z-34)<6));
    if(empty||atSide)continue;
    if(x>12.5&&((n===3&&Math.abs(z+52)<6)||(n===8&&Math.abs(z-20)<6)))continue;
    if(n===7&&z>90&&x<0&&Math.abs(x+4.8)<2.8)continue;
    if(n===3&&x<-9&&z>90)continue;
    if(n===7&&i>=-6&&i<=-1&&j>=-12&&j<=-10)continue;
    spots.push({n,x,z,burn,key,rank:rand()+(ax>14?.06:0)})
   }
  }
 }
 if(special.size)throw Error('Missing selected cargo '+[...special.keys()]);
 for(let k=0;k<12;k++)add(40,-1.8-(k%6)*2.5,14.65,-64+(k<6?0:5.4),pi,7,.18);
 add(41,-6,14.65,-51.85,pi/2,7,.22);
 let bag=counts.flatMap((n,i)=>new Array(n).fill(i));
 const shuffle=a=>{for(let k=a.length-1;k>0;k--){let j=Math.floor(rand()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
 shuffle(bag);spots.sort((a,b)=>a.rank-b.rank);
 if(spots.length<bag.length)throw Error(spots.length+' slots for '+bag.length);
 const keep=spots.slice(0,bag.length).sort((a,b)=>a.n-b.n||a.z-b.z);
 keep.forEach(({n,x,z,burn},i)=>{
  let yaw=x>0?pi:0;
  add(bag[i],x,heights[n],z,yaw+(rand()-.5)*.022,n,burn,undefined,0,0,i%516===0)
 });
}

