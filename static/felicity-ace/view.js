import * as T from './three.module.min.js';
import {V,rand,clamp,parent,ground,buckets,pi} from './core.js';
const vertexShader=`
varying vec2 vUv;
void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}`;
const fragmentShader=`
uniform sampler2D col;
uniform sampler2D zMap;
uniform vec2 size;
uniform float time;
uniform float beam;
uniform float interior;
uniform float chem;
uniform float pitch;
uniform float pulse;
uniform float nearPlane;
uniform float farPlane;
uniform float gain;
varying vec2 vUv;
float distanceAt(vec2 uv) {
 float q=texture2D(zMap,uv).r;
 return nearPlane*farPlane/(farPlane+q*(nearPlane-farPlane));
}
float hash(vec2 p) {
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
void main() {
 vec2 uv=vUv,center=(uv-.5);
 float aspect=size.x/size.y;
 vec2 v=center*vec2(aspect,1.);
 float r=length(v);
 float d=distanceAt(uv);
 float grain=hash(gl_FragCoord.xy+fract(time)*948.);
 vec2 sa=1./size;
 vec2 shift=1.16*center*sa*smoothstep(.15,.83,r);
 vec3 c=texture2D(col,uv).rgb;
 c.r=texture2D(col,uv+shift).r;
 c.b=texture2D(col,uv-shift).b;
 float occlusion=0.;
 if(d<80.){
  float scope=clamp(d*.065,.078,.9);
  vec2 rot=vec2(.989,.151);
  vec2 scale=sa*min(36.,size.y*scope/d);
  for(int i=1;i<=8;i++){
   vec2 offset=rot*scale*(float(i)*.111+.04);
   float diff=d-distanceAt(uv+offset);
   occlusion+=smoothstep(.015,.38,diff/scope)*(1.-smoothstep(.42,1.9,diff/scope));
   rot=mat2(-.737,.675,-.675,-.737)*rot;
  }
 }
 c*=1.-occlusion*.081;
 float cone=exp(-r*r*5.5);
 float night=mix(1.,.145,interior);
 float visibility=mix(.0132,.031,interior)+chem*.035;
 vec3 transmission=exp(-d*visibility*vec3(2.07,1.14,.91));
 vec3 tint=vec3(.74,.933,1.0);
 vec3 water=mix(vec3(.002,.006,.009),vec3(.019,.065,.103),clamp(.53+center.y*.93+pitch*.31,.05,1.))*night;
 float cloud=1.-exp(-d*visibility*1.35);
 water+=beam*vec3(.019,.034,.046)*cone*(1.-.6*interior);
 water=mix(water,vec3(.052,.073,.028),chem*.76);
 vec3 rgb=c*transmission*tint+water*cloud;
 // Submersible backscatter and light suspended close to the lens
 rgb+=vec3(.010,.012,.013)*beam*cone*smoothstep(.1,6.,d);
 rgb+=max(c-vec3(.19),vec3(0.))*.19*(1.-transmission);
 if(pulse>0.){
   float wave=1.-smoothstep(.2,2.4,abs(d-pulse));
   rgb+=vec3(.023,.16,.17)*wave*exp(-pulse*.027);
 }
 rgb=rgb*gain;
 rgb=rgb/(.88+rgb);
 vec3 gamma=pow(max(rgb,vec3(0.)),vec3(.49));
 gamma*=vec3(.974,.992,1.03);
 gamma*=1.-.67*smoothstep(.21,.785,length(center*vec2(1.11,1.)));
 gamma+=(grain-.5)*.029;
 gl_FragColor=vec4(gamma,1.);
}`;
export function makeView(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false,stencil:false});
 renderer.info.autoReset=false;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.05,340);
 scene.add(parent,camera);
 const blue=new T.HemisphereLight(0xb9def7,0x89958d,.46),key=new T.DirectionalLight(0xafdfef,.44);
 key.position.set(-25,40,-20);
 const spot=new T.SpotLight(0xfff2d9,4,103,.695,.84,.49),fill=new T.PointLight(0xc8ecf1,.68,24,.6);
 scene.add(blue,key,spot,spot.target,fill);
 const half=renderer.extensions.has('EXT_color_buffer_float');
 const rt=new T.WebGLRenderTarget(1,1,{type:half?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
 const uniforms={col:{value:rt.texture},zMap:{value:rt.depthTexture},size:{value:new T.Vector2()},time:{value:0},beam:{value:1},interior:{value:0},chem:{value:0},pitch:{value:0},pulse:{value:-1},nearPlane:{value:camera.near},farPlane:{value:camera.far},gain:{value:1.13}};
 const pass=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 pass.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthWrite:false,depthTest:false})));
 // Marine snow follows a periodic volume in world space with a slow cross current.
 const count=3450,particles=new T.BufferGeometry(),pts=new Float32Array(count*3),attr=new Float32Array(count);
 for(let i=0;i<pts.length;i++)pts[i]=rand()*40-20;
 for(let i=0;i<count;i++)attr[i]=rand();
 particles.setAttribute('position',new T.BufferAttribute(pts,3));particles.setAttribute('radius',new T.BufferAttribute(attr,1));
 const motes=new T.Points(particles,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
 vertexShader:`
 uniform float time;
 uniform vec2 size;
 uniform float beam;
 attribute float radius;
 varying float shade;
 void main(){
  vec3 p=position+vec3(time*.068+.09*cos(time*.7+position.z),-time*(.01+.028*radius),time*.024);
  p=mod(p-cameraPosition+20.,40.)-20.;
  vec4 v=viewMatrix*vec4(p+cameraPosition,1.);
  gl_Position=projectionMatrix*v;
  float d=length(p);
  float opacity=1.-smoothstep(8.,20.,d);
  shade=opacity*(.18+beam*exp(-dot(v.xy,v.xy)/max(1.,d*d)*5.))*smoothstep(.28,1.4,d)*(.07+.58*radius*radius);
  gl_PointSize=clamp((.008+.025*radius*radius)*size.y/max(.5,d),1.1,14.);
 }`,
 fragmentShader:`
 varying float shade;
 void main(){vec2 q=gl_PointCoord-.5;float a=1.-smoothstep(.02,.25,dot(q,q));gl_FragColor=vec4(.71,.86,1.,a*shade);}`
 }));
 motes.frustumCulled=false;scene.add(motes);
 let level=1;
 function resize(q=level){
  level=q;let w=innerWidth,h=innerHeight;const f=Math.min(devicePixelRatio,Math.sqrt(2350000/(w*h)))*level;
  let W=Math.round(w*f),H=Math.round(h*f);
  renderer.setSize(W,H,false);rt.setSize(W,H);uniforms.size.value.set(W,H);
  camera.aspect=w/h;camera.fov=w/h<1?75:61;camera.updateProjectionMatrix()
 }
 resize();addEventListener('resize',()=>resize());
 const fwd=V(),right=V();
 function draw(t,inside,exposure,lamp,pulse){
  const pos=camera.position;
  for(let [obj,bounds,threshold] of buckets)obj.visible=bounds.distanceToPoint(pos)<=threshold;
  camera.getWorldDirection(fwd);right.set(1,0,0).applyQuaternion(camera.quaternion);
  spot.position.copy(pos).addScaledVector(right,.16).addScaledVector(fwd,-.12);
  spot.target.position.copy(pos).addScaledVector(fwd,12);
  fill.position.copy(pos).addScaledVector(right,-.13);
  const lampBrightness=[0,.55,1,1.65][lamp];
  spot.intensity=lampBrightness*(13-8.33*inside);
  spot.angle=.71+inside*.14;
  fill.intensity=lampBrightness*(1.15-.41*inside);
  blue.intensity=.54-.423*inside;key.intensity=.62-.546*inside;
  uniforms.time.value=t;uniforms.interior.value=inside;uniforms.chem.value=exposure;uniforms.beam.value=lampBrightness;uniforms.pitch.value=fwd.y;
  uniforms.pulse.value=pulse;
  renderer.info.reset();
  renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pass,ortho)
 }
 return {draw,resize,renderer,scene,camera}
}

