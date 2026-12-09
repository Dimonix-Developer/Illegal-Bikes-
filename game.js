(()=>{'use strict';
const $=id=>document.getElementById(id),host=$('scene'),menu=$('menu'),hud=$('hud'),mobile=$('mobile');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bdcff);scene.fog=new THREE.Fog(0x9bdcff,85,320);
const camera=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,.1,700);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe5f7ff,0x354153,2.1));const sun=new THREE.DirectionalLight(0xfff2d9,3.2);sun.position.set(-35,70,25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-60;sun.shadow.camera.right=60;sun.shadow.camera.top=80;sun.shadow.camera.bottom=-80;scene.add(sun);
const mat=(c,r=.55,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const bikePattern=canvasTex((c,w,h)=>{c.fillStyle='#e9f4f8';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=64){c.fillStyle='#102236';c.fillRect(0,y,w,20);c.fillStyle='#16b8f4';c.fillRect(0,y+25,w,9)}c.save();c.translate(256,256);c.rotate(-.35);c.fillStyle='rgba(255,255,255,.82)';c.font='900 48px Arial';c.fillText('IB',-45,15);c.restore()},1,1);const cyan=new THREE.MeshStandardMaterial({color:0x16b8f4,map:bikePattern,roughness:.3,metalness:.42}),dark=mat(0x111923,.42,.3),rubber=mat(0x090c10,.95),chrome=mat(0xb9c9d6,.22,.85),gold=mat(0xffc64a,.28,.65),white=mat(0xe8f2f7,.4,.15),red=mat(0xff4b43,.35,.2),glass=mat(0x8feaff,.18,.35);
function mesh(g,m,x=0,y=0,z=0,p=scene){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function between(a,b,r,m,p){const d=new THREE.Vector3().subVectors(b,a),o=mesh(new THREE.CylinderGeometry(r,r,d.length(),10),m,0,0,0,p);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o}
function canvasTex(draw,repeatX=1,repeatY=1){const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');draw(x,c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
const roadTex=canvasTex((c,w,h)=>{c.fillStyle='#76543a';c.fillRect(0,0,w,h);for(let i=0;i<2200;i++){const v=75+Math.random()*38;c.fillStyle='rgba('+v+','+(v*.78)+','+(v*.58)+',.2)';c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*2)}for(let i=0;i<40;i++){c.strokeStyle='rgba(15,18,22,.16)';c.lineWidth=1+Math.random()*2;c.beginPath();c.moveTo(Math.random()*w,Math.random()*h);c.lineTo(Math.random()*w,Math.random()*h);c.stroke()}},2,10);
const grassTex=canvasTex((c,w,h)=>{c.fillStyle='#3d8050';c.fillRect(0,0,w,h);for(let i=0;i<4000;i++){c.fillStyle=['#387747','#4a9157','#579c60','#2f6d42'][Math.random()*4|0];c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3)}},8,8);
const grassMat=new THREE.MeshStandardMaterial({map:grassTex,roughness:1}),roadMat=new THREE.MeshStandardMaterial({map:roadTex,roughness:.88});
// Rolling open-world terrain: a flatter rideable corridor with low-poly hills around it.
const terrainGeo=new THREE.BufferGeometry(),terrainVerts=[],terrainIndices=[];
const terrainN=110,terrainSize=650;
for(let iz=0;iz<=terrainN;iz++){for(let ix=0;ix<=terrainN;ix++){
 const x=(ix/terrainN-.5)*terrainSize,z=(iz/terrainN-.5)*terrainSize;
 const edgeFactor=THREE.MathUtils.smoothstep(Math.abs(x),10,34);
 const hills=edgeFactor*(1.8+Math.sin(x*.055+z*.018)*2.1+Math.cos(z*.035-x*.025)*2.8+Math.sin(z*.09)*.8);
 terrainVerts.push(x,-.18+Math.max(-.4,hills),z);
 if(ix<terrainN&&iz<terrainN){const a=iz*(terrainN+1)+ix,b=a+1,c=a+terrainN+1,d=c+1;terrainIndices.push(a,c,b,b,c,d)}
}}
terrainGeo.setAttribute('position',new THREE.Float32BufferAttribute(terrainVerts,3));terrainGeo.setIndex(terrainIndices);terrainGeo.computeVertexNormals();
const terrainMesh=new THREE.Mesh(terrainGeo,grassMat);terrainMesh.receiveShadow=true;scene.add(terrainMesh);
// A wide winding dirt trail instead of a city road.
const trailVerts=[],trailIdx=[],trailSegments=220;
for(let n=0;n<=trailSegments;n++){const z=35-n*1.35,cx=Math.sin(z*.012)*3.2;
 trailVerts.push(cx-8,.015,z,cx+8,.015,z);
 if(n<trailSegments){const a=n*2;trailIdx.push(a,a+2,a+1,a+1,a+2,a+3)}
}
const trailGeo=new THREE.BufferGeometry();trailGeo.setAttribute('position',new THREE.Float32BufferAttribute(trailVerts,3));trailGeo.setIndex(trailIdx);trailGeo.computeVertexNormals();
const trail= new THREE.Mesh(trailGeo,roadMat);trail.material.side=THREE.DoubleSide;trail.receiveShadow=true;scene.add(trail);
// Dirt launch ramps placed along the route.
function addRamp(z,x=0){const shape=new THREE.Shape();shape.moveTo(-5,0);shape.lineTo(-5,0.12);shape.lineTo(5,2.4);shape.lineTo(5,0);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:7,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.12,bevelThickness:.08});geo.translate(0,0,-3.5);const ramp=mesh(geo,new THREE.MeshStandardMaterial({color:0x795438,roughness:1}),x,.0,z);ramp.castShadow=true}
addRamp(-42,-1);addRamp(-112,2);addRamp(-188,-2);
// Distant mountain silhouettes frame the open field.
for(let i=0;i<18;i++){const side=i%2?1:-1,x=side*(78+Math.random()*95),z=-150-Math.random()*280,h=22+Math.random()*48;const mountain=mesh(new THREE.ConeGeometry(18+Math.random()*18,h,5),mat(i%2?0x71899a:0x8298a7,.96),x,h*.34,z);mountain.rotation.y=Math.random()*Math.PI}
for(let i=0;i<34;i++){const x=(Math.random()-.5)*250,z=-180-Math.random()*350,h=8+Math.random()*28,w=5+Math.random()*9;const b=mesh(new THREE.BoxGeometry(w,h,w),mat([0x647d92,0x8198ad,0x51677e,0x8a9eaf][i%4],.9),(Math.abs(x)<20?Math.sign(x)* (22+Math.random()*30):x),h/2,z);for(let k=0;k<4;k++)mesh(new THREE.BoxGeometry(w*.75,.12,w*.75),mat(0xb6c4d1,.8),b.position.x,h*(.2+k*.18),z+w*.51)}
function tree(x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);mesh(new THREE.CylinderGeometry(.25*s,.42*s,3*s,8),mat(0x6a4934),0,1.5*s,0,g);for(let k=0;k<3;k++)mesh(new THREE.ConeGeometry((2.3-k*.35)*s,3*s,9),mat([0x246e46,0x2d8050,0x3b9259][k]),0,(3+k*1.35)*s,0,g);scene.add(g)}
for(let i=0;i<60;i++){let x=(Math.random()<.5?-1:1)*(14+Math.random()*100),z=-Math.random()*430;tree(x,z,.65+Math.random()*1.25)}
const coins=[];for(let i=0;i<24;i++){const c=mesh(new THREE.TorusGeometry(.48,.12,10,22),gold,(i%2?6:-6),1.25,-14-i*9);c.rotation.x=Math.PI/2;coins.push(c)}
// Detailed, original procedural sport motorcycle model (no external model dependency).
const bike=new THREE.Group();scene.add(bike);bike.position.set(0,0,12);
const frame=mesh(new THREE.BoxGeometry(.28,.28,1.55),dark,0,.9,0,bike);frame.rotation.x=-.13;
const tank=mesh(new THREE.SphereGeometry(1,24,16),cyan,0,1.28,-.35,bike);tank.scale.set(.47,.37,.75);
const seat=mesh(new THREE.BoxGeometry(.48,.16,.76),dark,0,1.35,.55,bike);seat.rotation.x=-.12;
mesh(new THREE.BoxGeometry(.36,.22,.48),red,0,1.18,.98,bike);
mesh(new THREE.BoxGeometry(.35,.25,.28),white,0,1.55,-.98,bike);
const engine=mesh(new THREE.CylinderGeometry(.38,.38,.42,20),chrome,0,.78,.08,bike);engine.rotation.z=Math.PI/2;
mesh(new THREE.BoxGeometry(.48,.42,.42),dark,0,.78,.08,bike);
between(new THREE.Vector3(-.25,.78,.15),new THREE.Vector3(-.35,.56,.45),.07,chrome,bike);between(new THREE.Vector3(.25,.78,.15),new THREE.Vector3(.35,.56,.45),.07,chrome,bike);
const wheels=[];let frontWheel=null;
function wheel(z){const wg=new THREE.Group();wg.position.set(0,.58,z);bike.add(wg);const tire=mesh(new THREE.TorusGeometry(.56,.145,16,32),rubber,0,0,0,wg);tire.rotation.y=Math.PI/2;const rim=mesh(new THREE.TorusGeometry(.405,.045,10,28),chrome,0,0,0,wg);rim.rotation.y=Math.PI/2;const disc=mesh(new THREE.CylinderGeometry(.32,.32,.045,24),mat(0x9aa8b2,.25,.85),0,0,0,wg);disc.rotation.z=Math.PI/2;for(let k=0;k<10;k++){const a=k*Math.PI/5;between(new THREE.Vector3(0,Math.cos(a)*.09,Math.sin(a)*.09),new THREE.Vector3(0,Math.cos(a)*.39,Math.sin(a)*.39),.018,chrome,wg)}wheels.push(wg);if(z<0)frontWheel=wg}
wheel(1.05);wheel(-1.05);
between(new THREE.Vector3(-.18,1.02,-.72),new THREE.Vector3(-.22,.58,-1.05),.055,chrome,bike);between(new THREE.Vector3(.18,1.02,-.72),new THREE.Vector3(.22,.58,-1.05),.055,chrome,bike);
between(new THREE.Vector3(-.5,1.48,-.85),new THREE.Vector3(.5,1.48,-.85),.045,dark,bike);
mesh(new THREE.SphereGeometry(.22,16,12),glass,0,1.55,-1.02,bike);
mesh(new THREE.BoxGeometry(.16,.12,.08),red,0,1.43,1.31,bike);
// Front/rear fenders, side fairings, radiator fins, pegs and brake details.
const frontFender=mesh(new THREE.SphereGeometry(.48,18,10),red,0,.88,-1.05,bike);frontFender.scale.set(.36,.16,1.05);
const rearFender=mesh(new THREE.BoxGeometry(.32,.12,.82),cyan,0,1.03,1.1,bike);rearFender.rotation.x=-.16;
for(const side of [-1,1]){
 const fairing=mesh(new THREE.BoxGeometry(.12,.48,.72),cyan,side*.39,1.02,-.35,bike);fairing.rotation.x=-.18;fairing.rotation.z=side*-.12;
 for(let k=0;k<3;k++)mesh(new THREE.BoxGeometry(.025,.035,.36),chrome,side*.465,.85+k*.07,-.38,bike);
 mesh(new THREE.CylinderGeometry(.075,.075,.22,10),dark,side*.43,.56,.05,bike).rotation.z=Math.PI/2;
 mesh(new THREE.BoxGeometry(.16,.1,.24),rubber,side*.43,.62,.48,bike);
}
const tailLamp=mesh(new THREE.BoxGeometry(.2,.08,.08),red,0,1.5,1.34,bike);
const headLamp=mesh(new THREE.SphereGeometry(.16,14,10),white,0,1.57,-1.13,bike);headLamp.scale.set(1,.7,.35);

between(new THREE.Vector3(.25,.95,.2),new THREE.Vector3(.6,.9,.95),.07,chrome,bike);
const exhaust=mesh(new THREE.CylinderGeometry(.09,.13,.95,14),chrome,.38,.7,.5,bike);exhaust.rotation.x=Math.PI/2;exhaust.rotation.z=-.12;
const rider=new THREE.Group();bike.add(rider);
const jacket=mat(0x242f42,.72),pants=mat(0x18202b,.85),helmetMat=mat(0xf3f7fa,.24,.25);
mesh(new THREE.SphereGeometry(.34,18,14),jacket,0,1.72,.05,rider).scale.set(.8,1.25,.9);
const torso=mesh(new THREE.BoxGeometry(.52,.65,.38),jacket,0,1.72,-.22,rider);torso.rotation.x=-.32;
mesh(new THREE.SphereGeometry(.25,18,14),helmetMat,0,2.25,-.36,rider);
mesh(new THREE.SphereGeometry(.19,16,10),glass,0,2.25,-.52,rider).scale.set(1,.62,.35);
between(new THREE.Vector3(-.22,1.88,-.25),new THREE.Vector3(-.48,1.48,-.83),.105,jacket,rider);between(new THREE.Vector3(.22,1.88,-.25),new THREE.Vector3(.48,1.48,-.83),.105,jacket,rider);
between(new THREE.Vector3(-.17,1.45,.12),new THREE.Vector3(-.28,.92,.62),.13,pants,rider);between(new THREE.Vector3(.17,1.45,.12),new THREE.Vector3(.28,.92,.62),.13,pants,rider);
const keys={};let active=false,paused=false,v=0,cash=0,boost=100,sendTimer=0,roomSocket=null,remote={},trick=null,trickScore=0,trickRequest='',cameraMode=0,bikeColor=0,airY=0,airVy=0,jumpRequest=false,jumpCooldown=0;
const cashEl=$('cash'),roomEl=$('room');
const touchDevice=()=>('ontouchstart'in window)||navigator.maxTouchPoints>0||innerWidth<=1024;
function updateMobileControls(){mobile.style.display=active&&!paused&&touchDevice()?'block':'none';}
function award(n){cash+=n;cashEl.textContent=cash}
function page(name){document.querySelectorAll('#menu .page').forEach(p=>p.classList.remove('active'));$(name+'Page').classList.add('active')}
function showMenu(){menu.style.display='grid';hud.style.display='none';active=false;paused=false;updateMobileControls();page('home')}
function start(){active=true;paused=false;menu.style.display='none';hud.style.display='block';updateMobileControls();$('tip').textContent=touchDevice()?'◀ ▶ • ГАЗ • ПРЫЖОК • ТРЮК':'WASD / стрелки • SHIFT — BOOST • Q/E — трюки'}
$('play').onclick=start;
$('pause').onclick=()=>{paused=!paused;if(paused){menu.style.display='grid';hud.style.display='none';page('home');$('play').textContent='▶ ПРОДОЛЖИТЬ'}else start();updateMobileControls()};
$('garage').onclick=()=>page('garage');$('settings').onclick=()=>page('settings');$('chatly').onclick=()=>page('chatly');document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>page('home'));
$('bikeColor').onclick=()=>{bikeColor=(bikeColor+1)%4;cyan.color.set([0x16b8f4,0xff3f57,0x9b67ff,0x37d68a][bikeColor]);$('bikeColor').textContent=['🎨 CYAN EDITION','🎨 RED EDITION','🎨 PURPLE EDITION','🎨 GREEN EDITION'][bikeColor]};
$('cameraMode').onclick=()=>{cameraMode=(cameraMode+1)%2;$('cameraMode').textContent=cameraMode?'🎥 Камера: близко':'🎥 Камера: следование'};
$('orientInfo').onclick=()=>alert('Игра поддерживает вертикальный и горизонтальный экран. Просто поверни телефон — камера и кнопки автоматически перестроятся.');
$('chatlyOpen').onclick=()=>window.open('https://dimonix-developer.github.io/chatly-id/','_blank','noopener');
$('tip').textContent='WASD / стрелки • SHIFT — BOOST • Q/E — трюки';
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();const key=k===' '?'space':k;if((key==='q'||key==='e')&&!keys[key])trickRequest=key;if(key==='space'&&!keys[key])jumpRequest=true;keys[key]=true});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k===' '?'space':k]=false});
document.querySelectorAll('.touch').forEach(el=>{const k=el.dataset.key;const down=e=>{e.preventDefault();el.setPointerCapture?.(e.pointerId);if((k==='q'||k==='e')&&!keys[k])trickRequest=k;if(k==='space'&&!keys[k])jumpRequest=true;keys[k]=true};const up=e=>{e.preventDefault();keys[k]=false};el.addEventListener('pointerdown',down);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);el.addEventListener('contextmenu',e=>e.preventDefault())});
addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));document.addEventListener('visibilitychange',()=>{if(document.hidden)Object.keys(keys).forEach(k=>keys[k]=false)});
function connectMultiplayer(){const url=window.CHATLY_WS_URL;if(!url)return;try{roomSocket=new WebSocket(url);roomSocket.onopen=()=>{roomEl.textContent='Онлайн';roomSocket.send(JSON.stringify({type:'join',name:'Rider'}))};roomSocket.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}if(d.type==='players')d.players.forEach(p=>{if(p.id===d.self)return;let o=remote[p.id];if(!o){o=new THREE.Group();mesh(new THREE.BoxGeometry(.35,.8,.35),mat(0x8b7bff),0,1,0,o);scene.add(o);remote[p.id]=o}o.position.set(p.x,p.y,p.z)})};roomSocket.onclose=()=>roomEl.textContent='Офлайн'}catch{}}
connectMultiplayer();
let last=performance.now();function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.04);last=now;
if(active&&!paused){
const f=keys.w||keys.arrowup,b=keys.s||keys.arrowdown,l=keys.a||keys.arrowleft,r=keys.d||keys.arrowright,fast=keys.shift,steer=(r?1:0)-(l?1:0);
if(f)v+=17*dt;if(b)v-=26*dt;v*=Math.pow(.991,dt*60);v=Math.max(-6,Math.min(fast&&boost>0?29:22,v));if(fast&&boost>0)boost=Math.max(0,boost-19*dt);else boost=Math.min(100,boost+10*dt);
bike.position.z-=v*dt;bike.position.x+=steer*Math.max(5,Math.abs(v))*.62*dt;bike.position.x=Math.max(-8.2,Math.min(8.2,bike.position.x));bike.rotation.y=0;bike.rotation.z=THREE.MathUtils.lerp(bike.rotation.z,-steer*.22,dt*6);if(frontWheel)frontWheel.rotation.y=THREE.MathUtils.lerp(frontWheel.rotation.y,steer*.34,dt*9);wheels.forEach(w=>w.rotation.x+=v*dt*2);if(jumpRequest&&airY===0&&jumpCooldown<=0&&Math.abs(v)>2){airVy=8.2;jumpCooldown=.25;jumpRequest=false}else jumpRequest=false;jumpCooldown=Math.max(0,jumpCooldown-dt);if(airY>0||airVy>0){airVy-=19*dt;airY=Math.max(0,airY+airVy*dt);if(airY===0)airVy=0}bike.position.y=airY;
$('speed').textContent=Math.round(Math.abs(v)*3.6);$('speedFill').style.width=Math.min(100,Math.abs(v)/29*100)+'%';
if(!trick&&trickRequest&&airY>.15&&Math.abs(v)>5){trick={kind:trickRequest,t:0,duration:1.05};trickRequest=''}else if(trickRequest)trickRequest='';
if(trick){trick.t+=dt;const p=Math.min(1,trick.t/trick.duration),angle=p*Math.PI*2;bike.rotation.z=trick.kind==='q'?angle:0;bike.rotation.x=trick.kind==='e'?angle:Math.sin(p*Math.PI)*-.18;rider.rotation.x=trick.kind==='e'?Math.sin(p*Math.PI)*-.6:0;if(p>=1){if(airY>.12){trickScore+=Math.round(Math.abs(v)*12);$('trickScore').textContent='Трюки: '+trickScore;award(25)}trick=null;bike.rotation.x=0;bike.rotation.z=0;rider.rotation.set(0,0,0)}}
else {bike.rotation.x=THREE.MathUtils.lerp(bike.rotation.x,0,dt*4);bike.rotation.z=THREE.MathUtils.lerp(bike.rotation.z,-steer*.22,dt*6);rider.rotation.x=THREE.MathUtils.lerp(rider.rotation.x,0,dt*4);rider.rotation.z=THREE.MathUtils.lerp(rider.rotation.z,-steer*.12,dt*5)}
if(bike.position.z<-210){bike.position.z=20;bike.position.x=0;bike.position.y=0;airY=0;airVy=0}
coins.forEach(c=>{if(Math.abs(c.position.z-bike.position.z)<1.8&&Math.abs(c.position.x-bike.position.x)<1.8){award(5);c.position.z=bike.position.z-150}});
sendTimer+=dt;if(roomSocket&&roomSocket.readyState===1&&sendTimer>.08){sendTimer=0;roomSocket.send(JSON.stringify({type:'move',x:bike.position.x,y:bike.position.y,z:bike.position.z}))}
}
const camX=cameraMode?bike.position.x:bike.position.x*.85,camY=cameraMode?4.1:6.5,camZ=bike.position.z+(cameraMode?8.5:14);
camera.position.lerp(new THREE.Vector3(camX,camY,camZ),1-Math.pow(.001,dt));camera.lookAt(bike.position.x,2,bike.position.z-4);renderer.render(scene,camera)}
requestAnimationFrame(loop);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.fov=innerHeight>innerWidth?72:64;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);updateMobileControls()});
})();
