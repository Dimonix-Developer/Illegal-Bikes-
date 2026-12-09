(()=>{'use strict';
const host=document.getElementById('scene'),menu=document.getElementById('menu'),hud=document.getElementById('hud'),mobile=document.getElementById('mobile');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bdcff);scene.fog=new THREE.Fog(0x9bdcff,70,250);
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,600);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe4f7ff,0x40516a,2));const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(-30,60,30);sun.castShadow=true;scene.add(sun);
const material=(c,r=.7,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const grass=material(0x43a968),roadmat=material(0x343b48),metal=material(0x172230,.45,.25),cyan=material(0x28b9ff,.3,.2),gold=material(0xffd34d,.35,.2);
function mesh(geo,mat,x,y,z,parent=scene){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
mesh(new THREE.PlaneGeometry(500,500),grass,0,-.15,0).rotation.x=-Math.PI/2;
mesh(new THREE.BoxGeometry(18,.3,180),roadmat,0,.05,-45);
for(let z=20;z>-130;z-=10)mesh(new THREE.BoxGeometry(.25,.04,4),material(0xffffff),0,.22,z);
function ramp(x,z,w,l,a){const g=new THREE.Group();g.position.set(x,.2,z);g.rotation.x=a;mesh(new THREE.BoxGeometry(w,1,l),material(0x5c6e83),0,0,0,g);mesh(new THREE.BoxGeometry(w*.85,.08,l*.8),cyan,0,.55,0,g);scene.add(g)}
ramp(0,-18,14,18,-.34);ramp(-22,-55,12,22,-.4);ramp(22,-95,14,24,-.38);
for(let i=0;i<32;i++){const h=5+Math.random()*22;mesh(new THREE.BoxGeometry(5+Math.random()*5,h,5+Math.random()*5),material([0x6689a8,0x7d9bb5,0x536e8a][i%3]),(Math.random()-.5)*210,h/2,-100-Math.random()*180)}
for(let i=0;i<4;i++){const ring=mesh(new THREE.TorusGeometry(3.4,.2,10,32),gold,(i%2?17:-17),8+i*2,-35-i*27);ring.rotation.y=.3}
const bike=new THREE.Group();scene.add(bike);bike.position.set(0,0,12);
mesh(new THREE.BoxGeometry(.32,.35,2.1),cyan,0,.85,0,bike);mesh(new THREE.BoxGeometry(.22,.4,.6),metal,0,1.08,-.2,bike);
const wheels=[];function wheel(z){const o=mesh(new THREE.TorusGeometry(.58,.13,12,24),material(0x11151b),0,.58,z,bike);o.rotation.y=Math.PI/2;wheels.push(o)}wheel(1);wheel(-1);
mesh(new THREE.BoxGeometry(.65,.12,.12),gold,0,1.3,-1.05,bike);
const rider=new THREE.Group();bike.add(rider);mesh(new THREE.BoxGeometry(.45,.7,.34),material(0xff7b39),0,1.65,.1,rider);mesh(new THREE.SphereGeometry(.26,14,10),metal,0,2.15,-.05,rider);mesh(new THREE.BoxGeometry(.5,.13,.12),material(0x8bf2ff),0,2.2,-.08,rider);
const keys={};let active=false,paused=false,v=0,vy=0,air=false,spin=0,cash=0,boost=100,sendTimer=0,roomSocket=null,remote={};
const cashEl=document.getElementById('cash'),roomEl=document.getElementById('room');
function award(n){cash+=n;cashEl.textContent=cash}
function jump(){if(active&&!paused&&!air){vy=9.5;air=true;spin=0}}
document.getElementById('play').onclick=()=>{active=true;paused=false;menu.style.display='none';hud.style.display='block';mobile.style.display='block';document.getElementById('play').textContent='▶ ИГРАТЬ'};
document.getElementById('pause').onclick=()=>{paused=!paused;menu.style.display=paused?'grid':'none';document.querySelector('.card p').textContent=paused?'ПАУЗА':'ARCADE • STUNT • RIDE'};
document.getElementById('garage').onclick=()=>alert('Гараж: новые велосипеды и мотоциклы добавим в следующем обновлении.');
document.getElementById('settings').onclick=()=>alert('Управление: WASD / стрелки, Space — прыжок, Shift — boost. Для онлайн-игры нужен адрес сервера.');
document.getElementById('chatly').onclick=()=>alert('Chatly ID подключим после настройки безопасного OAuth/returnUrl. Не вводи пароль Chatly ID в этой демоверсии.');
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.code==='Space'){e.preventDefault();jump()}});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('.touch').forEach(el=>{const k=el.dataset.key;const down=e=>{e.preventDefault();keys[k]=true;if(k==='space')jump()};const up=e=>{e.preventDefault();keys[k]=false};el.addEventListener('pointerdown',down);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up)});
/* Optional multiplayer WebSocket endpoint: set window.CHATLY_WS_URL before game.js.
   Server broadcasts player position only; never trust client-side currency. */
function connectMultiplayer(){const url=window.CHATLY_WS_URL;if(!url)return;try{roomSocket=new WebSocket(url);roomSocket.onopen=()=>{roomEl.textContent='Онлайн';roomSocket.send(JSON.stringify({type:'join',name:'Rider'}))};roomSocket.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}if(d.type==='players')d.players.forEach(p=>{if(p.id===d.self)return;let o=remote[p.id];if(!o){o=new THREE.Group();mesh(new THREE.BoxGeometry(.35,.8,.35),material(0x8b7bff),0,1,0,o);scene.add(o);remote[p.id]=o}o.position.set(p.x,p.y,p.z)})};roomSocket.onclose=()=>roomEl.textContent='Офлайн';}catch{}}
connectMultiplayer();
let last=performance.now();function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.04);last=now;
if(active&&!paused){const f=keys.w||keys.arrowup,b=keys.s||keys.arrowdown,l=keys.a||keys.arrowleft,r=keys.d||keys.arrowright,fast=keys.shift;v+=(f?12:0)-(b?8:0);v*=Math.pow(.985,dt*60);v=Math.max(-7,Math.min(fast&&boost>0?26:18,v));if(fast&&boost>0)boost=Math.max(0,boost-20*dt);else boost=Math.min(100,boost+9*dt);
bike.position.z-=v*dt;bike.position.x+=((r?1:0)-(l?1:0))*Math.max(4,Math.abs(v))*.4*dt;bike.position.x=Math.max(-32,Math.min(32,bike.position.x));bike.rotation.y=THREE.MathUtils.lerp(bike.rotation.y,(l?-.3:0)+(r?.3:0),dt*5);wheels.forEach(w=>w.rotation.x+=v*dt*2);
if(air){vy-=18*dt;bike.position.y+=vy*dt;bike.rotation.z+=((l?1:0)-(r?1:0))*dt*2;spin+=v*dt;if(Math.abs(spin)>Math.PI*2){award(30);spin=0}}
if(bike.position.y<=0){if(air&&Math.abs(vy)>4)award(15);bike.position.y=0;vy=0;air=false;bike.rotation.z=THREE.MathUtils.lerp(bike.rotation.z,0,dt*4)}
if(bike.position.z<-9&&bike.position.z>-24&&bike.position.y<.4&&v>5){vy=8+v*.15;air=true}
if(bike.position.z<-160){bike.position.z=20;bike.position.x=0}
sendTimer+=dt;if(roomSocket&&roomSocket.readyState===1&&sendTimer>.08){sendTimer=0;roomSocket.send(JSON.stringify({type:'move',x:bike.position.x,y:bike.position.y,z:bike.position.z}))}
}
camera.position.lerp(new THREE.Vector3(bike.position.x,bike.position.y+6,bike.position.z+13),1-Math.pow(.001,dt));camera.lookAt(bike.position.x,bike.position.y+2.2,bike.position.z+7);renderer.render(scene,camera)}
requestAnimationFrame(loop);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
})();