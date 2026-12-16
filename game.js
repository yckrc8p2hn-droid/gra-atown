import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas = document.querySelector("#gameCanvas");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9dbdca);
scene.fog = new THREE.Fog(0x9dbdca, 95, 310);

const camera = new THREE.PerspectiveCamera(70, innerWidth/innerHeight, .1, 500);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

scene.add(new THREE.HemisphereLight(0xdcecff, 0x536047, 2.0));
const sun = new THREE.DirectionalLight(0xffe4c2, 2.8);
sun.position.set(-45, 70, 32);
sun.castShadow = true;
sun.shadow.mapSize.set(1536,1536);
sun.shadow.camera.left = -100; sun.shadow.camera.right = 100;
sun.shadow.camera.top = 100; sun.shadow.camera.bottom = -100;
scene.add(sun);

const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const grass=mat(0x647b52), road=mat(0x34383b), pavement=mat(0xb8b3a7), line=mat(0xe5dfc9);
const glass=mat(0x35586b,.22,.35), trunk=mat(0x60452f);
function box(parent,w,h,d,material,x,y,z,shadow=true){
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
 o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;
}
const floor=new THREE.Mesh(new THREE.PlaneGeometry(600,600),grass);
floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;scene.add(floor);

// Main streets, sidewalks, lane lines and a small town square.
box(scene,22,.12,430,road,0,-.04,0,false);
box(scene,3,.18,430,pavement,-12.5,-.01,0,false);
box(scene,3,.18,430,pavement,12.5,-.01,0,false);
for(let z=-210;z<220;z+=12)box(scene,.16,.025,5,line,0,.035,z,false);
box(scene,210,.12,18,road,0,-.04,-38,false);
for(let x=-100;x<110;x+=12)box(scene,5,.025,.16,line,x,.035,-38,false);

// Rolling hills and forest edge.
for(let i=0;i<12;i++){
 const h=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat([0x718b68,0x82966e,0x647e5d][i%3]));
 h.scale.set(24+Math.random()*22,8+Math.random()*9,20);
 h.position.set(-150+i*28,2,-140-Math.random()*12);scene.add(h);
}
const facades=[0xd9c8ad,0xd4d0c4,0xc7b8a5,0xb7c9c4,0xd2b7a4,0xc3cdd3,0xe3d8c8,0xc9b99c];
const roofs=[0x554943,0x66544a,0x3e4d50,0x79675b];
function building(x,z,w,d,h,n){
 const g=new THREE.Group(), wall=mat(facades[n%facades.length]), roof=mat(roofs[n%roofs.length]);
 box(g,w,h,d,wall,0,h/2,0);
 // Pitched roof made from two roof planes.
 const a=new THREE.Mesh(new THREE.BoxGeometry(w*1.12,.22,d*.72),roof);
 a.position.set(0,h+.25,-d*.18);a.rotation.x=-.48;a.castShadow=true;g.add(a);
 const b=new THREE.Mesh(new THREE.BoxGeometry(w*1.12,.22,d*.72),roof);
 b.position.set(0,h+.25,d*.18);b.rotation.x=.48;b.castShadow=true;g.add(b);
 const floors=Math.max(2,Math.floor(h/3.5)), cols=Math.max(2,Math.floor(w/3.4));
 for(let f=0;f<floors;f++)for(let c=0;c<cols;c++){
  const wx=-w/2+(c+.5)*w/cols, wy=2.1+f*3.1;
  box(g,.95,1.35,.08,glass,wx,wy,-d/2-.06,false);
  box(g,.08,1.42,.09,line,wx,wy,-d/2-.1,false);
  box(g,.98,.08,.1,line,wx,wy-.73,-d/2-.1,false);
 }
 box(g,1.15,2.2,.12,mat(0x59483a),0,1.1,-d/2-.1,false);
 box(g,w*.7,.5,.13,mat(0x344c55),0,3,-d/2-.13,false);
 g.position.set(x,0,z);scene.add(g);
}
let n=0;
for(let z=-150;z<=150;z+=26)for(const side of [-1,1]){
 building(side*(23+Math.random()*4),z+(Math.random()-.5)*8,11+Math.random()*5,13+Math.random()*5,9+Math.random()*13,n++);
}

// Trees and street lamps.
const greens=[0x426b45,0x527d4e,0x6e8950,0x3d624b];
function tree(x,z,s=1){
 const g=new THREE.Group();
 const t=new THREE.Mesh(new THREE.CylinderGeometry(.18*s,.28*s,2.8*s,8),trunk);t.position.y=1.4*s;t.castShadow=true;g.add(t);
 for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.SphereGeometry((1.45-i*.12)*s,14,12),mat(greens[(i+Math.floor(x+z+100))%4]));c.position.set((i-1)*.25*s,3.2*s+i*.45*s,0);c.castShadow=true;g.add(c)}
 g.position.set(x,0,z);scene.add(g);
}
for(let z=-150;z<=150;z+=13){tree(-17,z,.85+Math.random()*.3);tree(17,z,.85+Math.random()*.3)}
for(let i=0;i<85;i++){let x=(Math.random()-.5)*210,z=(Math.random()-.5)*280;if(Math.abs(x)>20)tree(x,z,.6+Math.random()*.7)}
for(let z=-130;z<140;z+=25)for(const x of [-10.8,10.8]){
 box(scene,.13,5,.13,mat(0x30373a),x,2.5,z,false);
 box(scene,1,.12,.13,mat(0x30373a),x+.4,4.9,z,false);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),new THREE.MeshBasicMaterial({color:0xffe3a4}));
 bulb.position.set(x+.8,4.85,z);scene.add(bulb);
}

// Player: articulated low-poly human placeholder.
const player=new THREE.Group();scene.add(player);
const skin=mat(0xb77b52), shirt=mat(0x25394d), pants=mat(0x252a32), shoes=mat(0x111315);
function capsule(parent,r,len,material,x,y,z){
 const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,4,8),material);
 m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
}
const torso=capsule(player,.34,.62,shirt,0,1.25,0);
const head=new THREE.Mesh(new THREE.SphereGeometry(.23,16,12),skin);head.position.y=1.95;head.castShadow=true;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.235,14,10,0,Math.PI*2,0,Math.PI*.52),mat(0x282522));hair.position.y=2.02;player.add(hair);
const arms=[capsule(player,.105,.47,shirt,-.42,1.28,0),capsule(player,.105,.47,shirt,.42,1.28,0)];
const legs=[capsule(player,.13,.48,pants,-.16,.52,0),capsule(player,.13,.48,pants,.16,.52,0)];
box(player,.3,.15,.46,shoes,-.16,.12,-.08);box(player,.3,.15,.46,shoes,.16,.12,-.08);
player.position.set(0,0,0);

// Car with visible body, glass, wheels, lights.
function createCar(color){
 const g=new THREE.Group(), body=mat(color,.28,.45), rubber=mat(0x101214,.8), rim=mat(0xaab3b8,.22,.8);
 box(g,2.05,.62,4.15,body,0,.58,0);
 box(g,1.7,.76,2.15,body,0,1.18,-.22);
 box(g,1.56,.57,.07,glass,0,1.22,.88);
 box(g,1.5,.52,.07,glass,0,1.2,-1.3);
 for(const x of [-1.03,1.03])for(const z of [-1.3,1.3]){
  const w=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.2,18),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.35,z);w.castShadow=true;g.add(w);
  const h=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.22,16),rim);h.rotation.z=Math.PI/2;h.position.copy(w.position);g.add(h);
 }
 for(const x of [-.68,.68]){
  box(g,.42,.16,.06,mat(0xffe9bd,.3),x,.62,2.09,false);
  box(g,.38,.16,.06,mat(0x9e2520,.3),x,.62,-2.09,false);
 }
 return g;
}
const playerCar=createCar(0xb72d27);playerCar.position.set(3,0,9);scene.add(playerCar);
const traffic=[];
for(let i=0;i<6;i++){const c=createCar([0x263e58,0xb8b8b2,0x1e2529,0x7d8d91,0x343b55,0x5c6e4a][i]);c.scale.setScalar(.85);c.position.set(i%2?7:-7,0,-65+i*27);scene.add(c);traffic.push({mesh:c,dir:i%2?1:-1,speed:2.5+i*.35})}

// Pedestrians with wandering schedules and walking animation.
const npcs=[];
function addNPC(i){
 const g=new THREE.Group(), top=mat([0xb34c3b,0x3c6385,0x537c58,0xc19a55,0x735b83,0xd8d5ca][i%6]), flesh=mat([0xe0b28c,0xb77b52,0x70442f][i%3]);
 capsule(g,.25,.58,top,0,1.1,0);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),flesh);h.position.y=1.78;g.add(h);
 const legs=[capsule(g,.1,.42,pants,-.13,.48,0),capsule(g,.1,.42,pants,.13,.48,0)];
 g.position.set((Math.random()-.5)*17,0,(Math.random()-.5)*230);scene.add(g);
 npcs.push({g,legs,x:g.position.x,z:g.position.z,tx:(Math.random()-.5)*18,tz:(Math.random()-.5)*230,t:Math.random()*7,speed:.55+Math.random()*.5});
}
for(let i=0;i<32;i++)addNPC(i);

// Controls: joystick is independent from camera look pointer.
let joy={x:0,y:0},yaw=0,pitch=.12,firstPerson=false,inCar=false,carSpeed=0,running=false;
const base=document.querySelector("#stickBase"),nub=document.querySelector("#stickNub");
let stickPointer=null;
function setJoy(e){
 const r=base.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
 const len=Math.hypot(dx,dy),scale=len>43?43/len:1;
 joy.x=dx*scale/43;joy.y=dy*scale/43;nub.style.transform=\`translate(\${joy.x*43}px,\${joy.y*43}px)\`;
}
base.addEventListener("pointerdown",e=>{e.preventDefault();stickPointer=e.pointerId;base.setPointerCapture(e.pointerId);setJoy(e)});
base.addEventListener("pointermove",e=>{if(e.pointerId===stickPointer)setJoy(e)});
function stopStick(e){if(e.pointerId===stickPointer){stickPointer=null;joy={x:0,y:0};nub.style.transform="translate(0,0)"}}
base.addEventListener("pointerup",stopStick);base.addEventListener("pointercancel",stopStick);
const look=document.querySelector("#lookZone");let lookPointer=null,lastLook={x:0,y:0};
look.addEventListener("pointerdown",e=>{lookPointer=e.pointerId;lastLook={x:e.clientX,y:e.clientY};look.setPointerCapture(e.pointerId)});
look.addEventListener("pointermove",e=>{if(e.pointerId!==lookPointer)return;const dx=e.clientX-lastLook.x,dy=e.clientY-lastLook.y;lastLook={x:e.clientX,y:e.clientY};yaw-=dx*.006;pitch=THREE.MathUtils.clamp(pitch-dy*.003,-.45,.65)});
function stopLook(e){if(e.pointerId===lookPointer)lookPointer=null}
look.addEventListener("pointerup",stopLook);look.addEventListener("pointercancel",stopLook);
const keys={};addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==="e")toggleCar()});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
document.querySelector("#run").addEventListener("pointerdown",e=>{e.preventDefault();running=true});
["pointerup","pointercancel","pointerleave"].forEach(t=>document.querySelector("#run").addEventListener(t,()=>running=false));

function toggleCar(){
 if(!inCar&&Math.hypot(player.position.x-playerCar.position.x,player.position.z-playerCar.position.z)<7){
  inCar=true;carSpeed=0;document.querySelector("#mode").textContent="Im Auto · 0 km/h";
 }else if(inCar){
  inCar=false;player.position.set(playerCar.position.x+2.7,0,playerCar.position.z);
 }else{
  document.querySelector("#mode").textContent="Geh näher an das rote Auto";
  setTimeout(()=>{if(!inCar)document.querySelector("#mode").textContent=firstPerson?"Zu Fuß · Ego-Perspektive":"Zu Fuß · Third Person"},1700);
 }
}
document.querySelector("#use").addEventListener("pointerdown",e=>{e.preventDefault();toggleCar()});
document.querySelector("#view").addEventListener("pointerdown",e=>{e.preventDefault();firstPerson=!firstPerson});
document.querySelector("#reset").addEventListener("pointerdown",e=>{e.preventDefault();player.position.set(0,0,0);playerCar.position.set(3,0,9);playerCar.rotation.set(0,0,0);inCar=false;carSpeed=0;yaw=0;pitch=.12});

// Keyboard fallback and resize.
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});

let worldTime=8,last=performance.now();
const clockLabel=document.querySelector("#clock"),modeLabel=document.querySelector("#mode");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function update(dt){
 let forward=(joy.y<-.12?-joy.y:0)+(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
 let side=joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 if(inCar){
  carSpeed=clamp(carSpeed+forward*dt*9,-5,19);carSpeed*=Math.pow(.985,dt*60);
  playerCar.rotation.y-=side*dt*(.65+Math.abs(carSpeed)*.025);
  playerCar.position.x-=Math.sin(playerCar.rotation.y)*carSpeed*dt;
  playerCar.position.z-=Math.cos(playerCar.rotation.y)*carSpeed*dt;
  playerCar.position.x=clamp(playerCar.position.x,-115,115);playerCar.position.z=clamp(playerCar.position.z,-200,200);
  modeLabel.textContent=\`Im Auto · \${Math.round(Math.abs(carSpeed)*7)} km/h\`;
 }else{
  const speed=(running||keys.shift?8.5:5.2);
  const dx=(-Math.sin(yaw)*forward+Math.cos(yaw)*side)*speed*dt;
  const dz=(-Math.cos(yaw)*forward-Math.sin(yaw)*side)*speed*dt;
  player.position.x=clamp(player.position.x+dx,-115,115);player.position.z=clamp(player.position.z+dz,-205,205);
  if(Math.hypot(dx,dz)>.001){player.rotation.y=Math.atan2(dx,dz)+Math.PI;const swing=Math.sin(performance.now()*.012)*.5;legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing*.7;arms[1].rotation.x=swing*.7}
  modeLabel.textContent=firstPerson?"Zu Fuß · Ego-Perspektive":"Zu Fuß · Third Person";
 }
 // Pedestrians select changing destinations and wander.
 for(const p of npcs){
  const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);
  if(d<1.2){p.tx=(Math.random()-.5)*19;p.tz=(Math.random()-.5)*230}
  else{p.x+=dx/d*p.speed*dt;p.z+=dz/d*p.speed*dt;p.g.position.set(p.x,0,p.z);p.g.rotation.y=Math.atan2(dx,dz);p.t+=dt*6;p.legs[0].rotation.x=Math.sin(p.t)*.45;p.legs[1].rotation.x=-Math.sin(p.t)*.45}
 }
 for(const v of traffic){v.mesh.position.z+=v.dir*v.speed*dt;if(v.mesh.position.z>180)v.mesh.position.z=-180;if(v.mesh.position.z< -180)v.mesh.position.z=180}
 worldTime+=dt*.035;clockLabel.textContent=String(Math.floor(worldTime)%24).padStart(2,"0")+":"+String(Math.floor(worldTime%1*60)).padStart(2,"0");
 // Smooth third-person camera or first-person eye camera.
 if(inCar){
  const offset=new THREE.Vector3(Math.sin(playerCar.rotation.y)*8,4.2,Math.cos(playerCar.rotation.y)*8);
  camera.position.copy(playerCar.position).add(offset);camera.lookAt(playerCar.position.x,playerCar.position.y+1.1,playerCar.position.z);
 }else if(firstPerson){
  camera.position.set(player.position.x,player.position.y+1.68,player.position.z);
  camera.rotation.order="YXZ";camera.rotation.set(pitch,yaw,0,"YXZ");
 }else{
  const target=new THREE.Vector3(player.position.x,player.position.y+1.55,player.position.z);
  const dist=6.3,off=new THREE.Vector3(-Math.sin(yaw)*dist,2.0+dist*Math.sin(pitch),Math.cos(yaw)*dist);
  camera.position.lerp(target.clone().add(off),1-Math.pow(.001,dt));camera.lookAt(target);
 }
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;update(dt);renderer.render(scene,camera)}
document.querySelector("#play").addEventListener("click",async()=>{
 document.querySelector("#start").classList.add("hidden");
 try{if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()}catch{}
 try{if(screen.orientation?.lock)await screen.orientation.lock("landscape")}catch{}
});
requestAnimationFrame(animate);
