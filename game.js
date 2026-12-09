(()=>{'use strict';
const $=id=>document.getElementById(id),host=$('scene'),menu=$('menu'),hud=$('hud'),mobile=$('mobile');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bdcff);scene.fog=new THREE.Fog(0x9bdcff,85,320);
const camera=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,.1,700);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});const mobileQuality=innerWidth<=760||navigator.maxTouchPoints>0;renderer.setPixelRatio(Math.min(devicePixelRatio,mobileQuality?1.2:1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=!mobileQuality;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe5f7ff,0x354153,2.1));const sun=new THREE.DirectionalLight(0xfff2d9,3.2);sun.position.set(-35,70,25);sun.castShadow=!mobileQuality;sun.shadow.mapSize.set(mobileQuality?512:1024,mobileQuality?512:1024);sun.shadow.camera.left=-60;sun.shadow.camera.right=60;sun.shadow.camera.top=80;sun.shadow.camera.bottom=-80;scene.add(sun);
const mat=(c,r=.55,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const bikePattern=canvasTex((c,w,h)=>{c.fillStyle='#e9f4f8';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=64){c.fillStyle='#102236';c.fillRect(0,y,w,20);c.fillStyle='#16b8f4';c.fillRect(0,y+25,w,9)}c.save();c.translate(256,256);c.rotate(-.35);c.fillStyle='rgba(255,255,255,.82)';c.font='900 48px Arial';c.fillText('IB',-45,15);c.restore()},1,1);const cyan=new THREE.MeshStandardMaterial({color:0x16b8f4,map:bikePattern,roughness:.3,metalness:.42}),dark=mat(0x111923,.42,.3),rubber=mat(0x090c10,.95),chrome=mat(0xb9c9d6,.22,.85),gold=mat(0xffc64a,.28,.65),white=mat(0xe8f2f7,.4,.15),red=mat(0xff4b43,.35,.2),glass=mat(0x8feaff,.18,.35);
function mesh(g,m,x=0,y=0,z=0,p=scene){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function between(a,b,r,m,p){const d=new THREE.Vector3().subVectors(b,a),o=mesh(new THREE.CylinderGeometry(r,r,d.length(),10),m,0,0,0,p);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o}
function canvasTex(draw,repeatX=1,repeatY=1){const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');draw(x,c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
const roadTex=canvasTex((c,w,h)=>{c.fillStyle='#79563a';c.fillRect(0,0,w,h);
 for(let i=0;i<7000;i++){const v=65+Math.random()*95;c.fillStyle='rgba('+v+','+(v*.72)+','+(v*.48)+','+(.08+Math.random()*.2)+')';const r=1+Math.random()*4;c.fillRect(Math.random()*w,Math.random()*h,r,r*.7)}
 for(let y=0;y<h;y+=34){c.strokeStyle='rgba(42,27,17,.22)';c.lineWidth=2;c.beginPath();c.moveTo(0,y+Math.random()*12);c.lineTo(w,y+Math.random()*12);c.stroke()}
 for(let x of [105,405]){c.strokeStyle='rgba(35,25,19,.25)';c.lineWidth=13;c.beginPath();c.moveTo(x,0);c.lineTo(x+Math.random()*12-6,h);c.stroke()}
 for(let i=0;i<95;i++){c.fillStyle='rgba(35,25,17,.18)';c.beginPath();c.ellipse(Math.random()*w,Math.random()*h,2+Math.random()*9,1+Math.random()*4,Math.random(),0,Math.PI*2);c.fill()}
},2,10);
const grassTex=canvasTex((c,w,h)=>{c.fillStyle='#397a49';c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){c.fillStyle=['#28683c','#3d854b','#4d9657','#5ba05d','#347443'][Math.random()*5|0];c.globalAlpha=.35+Math.random()*.55;const x=Math.random()*w,y=Math.random()*h;c.fillRect(x,y,1+Math.random()*3,2+Math.random()*5)}c.globalAlpha=1;for(let i=0;i<150;i++){c.fillStyle='rgba(205,190,115,.35)';c.fillRect(Math.random()*w,Math.random()*h,1,2)}},8,8);
const grassMat=new THREE.MeshStandardMaterial({map:grassTex,roughness:1}),roadMat=new THREE.MeshStandardMaterial({map:roadTex,roughness:1});
const rockTex=canvasTex((c,w,h)=>{c.fillStyle='#777b75';c.fillRect(0,0,w,h);for(let i=0;i<3200;i++){const q=70+Math.random()*120;c.fillStyle='rgba('+q+','+q+','+q+',.25)';c.beginPath();c.arc(Math.random()*w,Math.random()*h,1+Math.random()*8,0,Math.PI*2);c.fill()}},1,1);
const rockMat=new THREE.MeshStandardMaterial({map:rockTex,roughness:.96});
// Rolling open-world terrain: a flatter rideable corridor with low-poly hills around it.
const terrainGeo=new THREE.BufferGeometry(),terrainVerts=[],terrainUvs=[],terrainIndices=[];
const terrainN=110,terrainSize=650;
for(let iz=0;iz<=terrainN;iz++){for(let ix=0;ix<=terrainN;ix++){
 const x=(ix/terrainN-.5)*terrainSize,z=(iz/terrainN-.5)*terrainSize;
 const edgeFactor=THREE.MathUtils.smoothstep(Math.max(Math.abs(x),Math.abs(z)),310,340);
 const hills=edgeFactor*(1.8+Math.sin(x*.055+z*.018)*2.1+Math.cos(z*.035-x*.025)*2.8+Math.sin(z*.09)*.8);
 terrainVerts.push(x,-.18+Math.max(-.4,hills),z);terrainUvs.push(ix/terrainN*8,iz/terrainN*8);
 if(ix<terrainN&&iz<terrainN){const a=iz*(terrainN+1)+ix,b=a+1,c=a+terrainN+1,d=c+1;terrainIndices.push(a,c,b,b,c,d)}
}}
terrainGeo.setAttribute('position',new THREE.Float32BufferAttribute(terrainVerts,3));terrainGeo.setAttribute('uv',new THREE.Float32BufferAttribute(terrainUvs,2));terrainGeo.setIndex(terrainIndices);terrainGeo.computeVertexNormals();
const terrainMesh=new THREE.Mesh(terrainGeo,grassMat);terrainMesh.receiveShadow=true;scene.add(terrainMesh);
// A wide winding dirt trail instead of a city road.
const trailVerts=[],trailUvs=[],trailIdx=[],trailSegments=220;
for(let n=0;n<=trailSegments;n++){const z=35-n*1.35,cx=Math.sin(z*.012)*3.2;
 trailVerts.push(cx-8,.015,z,cx+8,.015,z);trailUvs.push(0,n/110,2,n/110);
 if(n<trailSegments){const a=n*2;trailIdx.push(a,a+2,a+1,a+1,a+2,a+3)}
}
const trailGeo=new THREE.BufferGeometry();trailGeo.setAttribute('position',new THREE.Float32BufferAttribute(trailVerts,3));trailGeo.setAttribute('uv',new THREE.Float32BufferAttribute(trailUvs,2));trailGeo.setIndex(trailIdx);trailGeo.computeVertexNormals();
const trail= new THREE.Mesh(trailGeo,roadMat);trail.material.side=THREE.DoubleSide;trail.receiveShadow=true;scene.add(trail);
const asphaltMat=new THREE.MeshStandardMaterial({color:0x303943,roughness:.92,side:THREE.DoubleSide});
const asphaltTrail=new THREE.Mesh(trailGeo.clone(),asphaltMat);asphaltTrail.scale.set(.88,1,1);asphaltTrail.visible=false;asphaltTrail.receiveShadow=true;scene.add(asphaltTrail);
const laneMarks=[];for(let n=0;n<45;n++){const z=25-n*6.1,cx=Math.sin(z*.012)*3.2;const mark=mesh(new THREE.BoxGeometry(.22,.035,2.8),mat(0xe9edf0,.8),cx,.055,z);mark.visible=false;laneMarks.push(mark)}
const roadEdges=[];for(const side of [-1,1]){const edge=mesh(new THREE.BoxGeometry(.18,.12,300),mat(0xe5e9ec,.8),side*7.05,.08,-112);edge.visible=false;roadEdges.push(edge)}
// Expanded free-roam city map: a wide connected street grid, districts and buildings.
const cityRoadMat=new THREE.MeshStandardMaterial({color:0x303943,roughness:.96});
const cityMarkMat=mat(0xdce3e8,.85);
const cityRoads=new THREE.Group();scene.add(cityRoads);
const verticalRoads=[-112,-56,0,56,112],horizontalRoads=[-252,-168,-84,0,84,168,252];
for(const x of verticalRoads)mesh(new THREE.BoxGeometry(13,.08,610),cityRoadMat,x,.035,0,cityRoads);
for(const z of horizontalRoads)mesh(new THREE.BoxGeometry(610,.08,13),cityRoadMat,0,.04,z,cityRoads);
const verticalMarks=new THREE.InstancedMesh(new THREE.BoxGeometry(.22,.025,7),cityMarkMat,verticalRoads.length*32);
const horizontalMarks=new THREE.InstancedMesh(new THREE.BoxGeometry(7,.025,.22),cityMarkMat,horizontalRoads.length*32);
const markDummy=new THREE.Object3D();let vi=0,hi=0;
for(const x of verticalRoads)for(let z=-279;z<=279;z+=18){markDummy.position.set(x,.09,z);markDummy.updateMatrix();verticalMarks.setMatrixAt(vi++,markDummy.matrix)}
for(const z of horizontalRoads)for(let x=-279;x<=279;x+=18){markDummy.position.set(x,.095,z);markDummy.updateMatrix();horizontalMarks.setMatrixAt(hi++,markDummy.matrix)}
verticalMarks.count=vi;horizontalMarks.count=hi;verticalMarks.instanceMatrix.needsUpdate=true;horizontalMarks.instanceMatrix.needsUpdate=true;cityRoads.add(verticalMarks,horizontalMarks);
// Buildings are instanced to keep the large map efficient on phones.
const buildingGeo=new THREE.BoxGeometry(1,1,1);
const buildingMaterials=[0x8293a2,0xb0a18d,0x657d8d,0x9babb4,0x786f70].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.9}));
const buildingBatches=buildingMaterials.map(m=>new THREE.InstancedMesh(buildingGeo,m,110));
const buildingCounts=buildingBatches.map(()=>0);
const buildingDummy=new THREE.Object3D();
let buildingSeed=9173;const rand=()=>{buildingSeed=(buildingSeed*1664525+1013904223)>>>0;return buildingSeed/4294967296};
for(let bx=-3;bx<=3;bx++)for(let bz=-3;bz<=3;bz++){
 const cx=bx*56+28,cz=bz*84+42;
 for(let j=0;j<2;j++){
  const x=cx+(j?13:-13)+(rand()-.5)*5,z=cz+(rand()-.5)*42;
  if(Math.abs(x)<17&&Math.abs(z)<22)continue;
  const h=7+rand()*22,w=8+rand()*8,d=9+rand()*12,mi=Math.floor(rand()*buildingBatches.length),batch=buildingBatches[mi],idx=buildingCounts[mi]++;
  if(idx>=batch.instanceMatrix.count)continue;
  buildingDummy.position.set(x,h/2+.08,z);buildingDummy.scale.set(w,h,d);buildingDummy.rotation.y=(rand()-.5)*.12;buildingDummy.updateMatrix();batch.setMatrixAt(idx,buildingDummy.matrix);
 }
}
buildingBatches.forEach((b,i)=>{b.count=buildingCounts[i];b.instanceMatrix.needsUpdate=true;scene.add(b)});

// Dirt launch ramps placed along the route.
function addRamp(z,x=0){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([-5,0,3.5,5,0,3.5,-5,2.4,-3.5,5,2.4,-3.5,-5,0,-3.5,5,0,-3.5],3));geo.setIndex([0,2,1,1,2,3,0,4,2,1,3,5,0,1,4,1,5,4,4,5,2,5,3,2]);geo.computeVertexNormals();const ramp=mesh(geo,new THREE.MeshStandardMaterial({color:0x795438,roughness:1,side:THREE.DoubleSide}),x,.015,z);ramp.castShadow=true;ramp.receiveShadow=true}
const rampLocations=[{z:-42,x:-1,used:false},{z:-112,x:2,used:false},{z:-188,x:-2,used:false}];
addRamp(-42,-1);addRamp(-112,2);addRamp(-188,-2);
// Distant mountain silhouettes and rocky outcrops.
for(let i=0;i<26;i++){const side=i%2?1:-1,x=side*(72+Math.random()*125),z=-120-Math.random()*360,h=20+Math.random()*55;const mountain=mesh(new THREE.ConeGeometry(17+Math.random()*23,h,5),mat(i%2?0x71899a:0x8298a7,.96),x,h*.34,z);mountain.rotation.y=Math.random()*Math.PI}
for(let i=0;i<48;i++){const x=(Math.random()<.5?-1:1)*(17+Math.random()*85),z=-Math.random()*430,s=.5+Math.random()*1.8;const rock=mesh(new THREE.DodecahedronGeometry(s,0),rockMat,x,s*.55,z);rock.rotation.set(Math.random(),Math.random(),Math.random());rock.scale.set(1.3,.7,1)}
// Soft stylized clouds and a warm sun disk enrich the distant sky.
const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.83});
for(let i=0;i<22;i++){const cloud=new THREE.Group();const x=(Math.random()-.5)*310,y=38+Math.random()*42,z=-100-Math.random()*350;for(let j=0;j<5;j++){const puff=new THREE.Mesh(new THREE.SphereGeometry(3+Math.random()*3,10,8),cloudMat);puff.position.set((j-2)*3,Math.random()*1.8,Math.random()*2);puff.scale.y=.48;cloud.add(puff)}cloud.position.set(x,y,z);scene.add(cloud)}
const sunDisc=mesh(new THREE.SphereGeometry(8,24,16),new THREE.MeshBasicMaterial({color:0xffe6ae}),-105,65,-260);sunDisc.castShadow=false;sunDisc.receiveShadow=false;
for(let i=0;i<34;i++){const x=(Math.random()-.5)*250,z=-180-Math.random()*350,h=8+Math.random()*28,w=5+Math.random()*9;const b=mesh(new THREE.BoxGeometry(w,h,w),mat([0x647d92,0x8198ad,0x51677e,0x8a9eaf][i%4],.9),(Math.abs(x)<20?Math.sign(x)* (22+Math.random()*30):x),h/2,z);for(let k=0;k<4;k++)mesh(new THREE.BoxGeometry(w*.75,.12,w*.75),mat(0xb6c4d1,.8),b.position.x,h*(.2+k*.18),z+w*.51)}
// Instanced vegetation: dense scenery with low draw-call count on phones.
const instanceCounts=new WeakMap();function putInstance(inst,x,y,z,sx,sy=sx,sz=sx,rz=0){const index=instanceCounts.get(inst)||0;if(index>=inst.instanceMatrix.count)return;const d=new THREE.Object3D();d.position.set(x,y,z);d.rotation.z=rz;d.scale.set(sx,sy,sz);d.updateMatrix();inst.setMatrixAt(index,d.matrix);instanceCounts.set(inst,index+1)}
const trunkInst=new THREE.InstancedMesh(new THREE.CylinderGeometry(.25,.42,3,7),mat(0x6a4934),95),canopyInst=[0x246e46,0x2d8050,0x3b9259].map((c,k)=>new THREE.InstancedMesh(new THREE.ConeGeometry(2.3-k*.35,3,7),mat(c),95));
for(let i=0;i<95;i++){const x=(Math.random()<.5?-1:1)*(14+Math.random()*115),z=-Math.random()*470,sc=.55+Math.random()*1.5;putInstance(trunkInst,x,1.5*sc,z,sc,sc,sc);for(let k=0;k<3;k++)putInstance(canopyInst[k],x,(3+k*1.35)*sc,z,sc,sc,sc)}
trunkInst.instanceMatrix.needsUpdate=true;scene.add(trunkInst);canopyInst.forEach(o=>{o.instanceMatrix.needsUpdate=true;scene.add(o)});
const flowerInst=new THREE.InstancedMesh(new THREE.ConeGeometry(.15,.8,5),mat(0x9cba62,1),230);
for(let i=0;i<230;i++){const x=(Math.random()<.5?-1:1)*(11+Math.random()*60),z=-Math.random()*400;putInstance(flowerInst,x,.35,z,.8+Math.random()*.7,.8+Math.random()*.7,.8+Math.random()*.7,(Math.random()-.5)*.4)}flowerInst.instanceMatrix.needsUpdate=true;scene.add(flowerInst);
const shrubInst=[0x285f3b,0x347647,0x477f42].map(c=>new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.85,1),mat(c,1),145));
for(let i=0;i<145;i++){const x=(Math.random()<.5?-1:1)*(12+Math.random()*72),z=-Math.random()*420;for(let j=0;j<3;j++)putInstance(shrubInst[j],x+(Math.random()-.5)*1.3,.55+Math.random()*.35,z+(Math.random()-.5)*1.1,.65+Math.random()*.55,.5+Math.random()*.4,.65+Math.random()*.55)}
shrubInst.forEach(o=>{o.instanceMatrix.needsUpdate=true;scene.add(o)});
const fernInst=[0,1,2,3,4].map(k=>new THREE.InstancedMesh(new THREE.ConeGeometry(.12,.95,5),mat(k%2?0x43894b:0x5b9c50,1),72));
for(let i=0;i<72;i++){const x=(Math.random()<.5?-1:1)*(10+Math.random()*28),z=-Math.random()*390;for(let k=0;k<5;k++)putInstance(fernInst[k],x+Math.cos(k*1.25)*.35,.43,z+Math.sin(k*1.25)*.35,.9,1,1,Math.cos(k*1.25)*.42)}
fernInst.forEach(o=>{o.instanceMatrix.needsUpdate=true;scene.add(o)});
const coins=[];for(let i=0;i<24;i++){const c=mesh(new THREE.TorusGeometry(.48,.12,10,22),gold,(i%2?6:-6),1.25,-14-i*9);c.rotation.x=Math.PI/2;coins.push(c)}
// Detailed, original procedural sport motorcycle model (no external model dependency).
const bike=new THREE.Group();scene.add(bike);bike.position.set(0,.14,12);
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
const jacket=mat(0x242f42,.72),pants=mat(0x18202b,.85),helmetMat=mat(0xf3f7fa,.24,.25),skinMat=mat(0xc98962,.78),hairMat=mat(0x33231e,.9);
mesh(new THREE.SphereGeometry(.34,18,14),jacket,0,1.72,.05,rider).scale.set(.8,1.25,.9);
const torso=mesh(new THREE.BoxGeometry(.52,.65,.38),jacket,0,1.72,-.22,rider);torso.rotation.x=-.32;
const head=mesh(new THREE.SphereGeometry(.235,20,16),skinMat,0,2.24,-.36,rider);head.scale.set(.88,1.08,.9);
const helmetGroup=new THREE.Group();rider.add(helmetGroup);mesh(new THREE.SphereGeometry(.29,20,16),helmetMat,0,2.28,-.37,helmetGroup);mesh(new THREE.SphereGeometry(.205,16,12),glass,0,2.25,-.535,helmetGroup).scale.set(1,.62,.35);
const hairGroup=new THREE.Group();rider.add(hairGroup);mesh(new THREE.SphereGeometry(.245,18,12,0,Math.PI*2,0,Math.PI*.56),hairMat,0,2.31,-.34,hairGroup);mesh(new THREE.SphereGeometry(.19,16,12),hairMat,0,2.16,-.18,hairGroup).scale.set(1,.7,.8);
const hairFringe=mesh(new THREE.BoxGeometry(.32,.09,.08),hairMat,0,2.32,-.55,hairGroup);hairFringe.rotation.x=-.25;hairGroup.visible=false;
between(new THREE.Vector3(-.22,1.88,-.25),new THREE.Vector3(-.48,1.48,-.83),.105,jacket,rider);between(new THREE.Vector3(.22,1.88,-.25),new THREE.Vector3(.48,1.48,-.83),.105,jacket,rider);
between(new THREE.Vector3(-.17,1.45,.12),new THREE.Vector3(-.28,.92,.62),.13,pants,rider);between(new THREE.Vector3(.17,1.45,.12),new THREE.Vector3(.28,.92,.62),.13,pants,rider);
// Lightweight dust/boost particles (single draw call, mobile-friendly).
const particleCount=260,particlePositions=new Float32Array(particleCount*3),particleLife=new Float32Array(particleCount);
const particleGeo=new THREE.BufferGeometry();particleGeo.setAttribute('position',new THREE.BufferAttribute(particlePositions,3));
const particleMat=new THREE.PointsMaterial({color:0xe6c79c,size:.9,transparent:true,opacity:.86,depthWrite:false,sizeAttenuation:true});
const dust=new THREE.Points(particleGeo,particleMat);scene.add(dust);
for(let i=0;i<particleCount;i++)particleLife[i]=Math.random();
const exhaustGlow=mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:0x58dfff}),.38,.7,1.02,bike);exhaustGlow.scale.set(.6,.6,1.8);exhaustGlow.visible=false;
const keys={};let active=false,paused=false,v=0,cash=0,boost=100,sendTimer=0,roomSocket=null,remote={},trick=null,trickScore=0,trickRequest='',cameraMode=0,bikeColor=0,airY=0,airVy=0,jumpRequest=false,jumpCooldown=0,wasAirborne=false;let gameMode='free',respawning=false,raceFinished=false;const projectiles=[],targets=[];
const cashEl=$('cash'),roomEl=$('room');
let hairStyle=0,hairColor=0,skinTone=0,outfitColor=0,helmetOn=true;
const hairColors=[0x33231e,0x171717,0x8a4b24,0xc49a55,0x49305f,0x9a3340],skinColors=[0xc98962,0x9b6247,0xe0ad83,0x70452f],outfitColors=[0x242f42,0x183f58,0x542a45,0x31543b,0x292929];
function refreshCharacter(){hairMat.color.setHex(hairColors[hairColor]);skinMat.color.setHex(skinColors[skinTone]);jacket.color.setHex(outfitColors[outfitColor]);helmetGroup.visible=helmetOn;hairGroup.visible=!helmetOn;hairFringe.visible=hairStyle!==0;hairFringe.scale.set(hairStyle===2?.55:hairStyle===1?1.3:1,1,1);hairFringe.position.x=hairStyle===2?.12:0;}

const touchDevice=()=>('ontouchstart'in window)||navigator.maxTouchPoints>0||innerWidth<=1024;
function updateMobileControls(){mobile.style.display=active&&!paused&&touchDevice()?'block':'none';}
function award(n){cash+=n;cashEl.textContent=cash}
function setMode(mode){gameMode=mode;raceFinished=false;asphaltTrail.visible=mode==='race';laneMarks.forEach(o=>o.visible=mode==='race');roadEdges.forEach(o=>o.visible=mode==='race');$('modeLabel').textContent=mode==='race'?'ГОНОЧНАЯ ТРАССА':'СВОБОДНАЯ КАРТА';if(roomSocket&&roomSocket.readyState===1)roomSocket.send(JSON.stringify({type:'join',name:'Rider',mode:gameMode}))}
function fireBlaster(){if(!active||paused||respawning)return;const shot=mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:0x63eaff}),bike.position.x,bike.position.y+1.35,bike.position.z-1.6);shot.userData.life=1.8;projectiles.push(shot)}
function crashAndRespawn(){if(respawning||!active)return;respawning=true;active=false;const saved={x:bike.position.x,z:bike.position.z};v=0;bike.visible=false;roomEl.textContent='Возрождение через 2 секунды';setTimeout(()=>{bike.position.set(saved.x,.14,saved.z);airY=0;airVy=0;bike.visible=true;respawning=false;roomEl.textContent=gameMode==='race'?'Гонка':'Свободная карта';active=true},2000)}
function createTargets(){for(let n=0;n<18;n++){const z=-18-n*11,x=Math.sin(n*1.7)*5;const base=mesh(new THREE.CylinderGeometry(.13,.13,.95,10),mat(0x536b83),x,.5,z);const plate=mesh(new THREE.SphereGeometry(.62,14,10),new THREE.MeshStandardMaterial({color:0xffbd55,emissive:0x6a2c00,roughness:.35}),x,1.35,z);targets.push({base,plate,active:true})}}
createTargets();$('blast').onclick=fireBlaster;
function page(name){document.querySelectorAll('#menu .page').forEach(p=>p.classList.remove('active'));const target=$(name+'Page');if(target)target.classList.add('active')}
function showMenu(){menu.style.display='grid';hud.style.display='none';active=false;paused=false;updateMobileControls();page('home')}
function start(mode=gameMode){setMode(mode);active=true;paused=false;menu.style.display='none';hud.style.display='block';updateMobileControls();roomEl.textContent=mode==='race'?'Гонка: до финиша':'Свободная карта';$('tip').textContent=touchDevice()?'◀ ▶ • ГАЗ • ПРЫЖОК • БЛАСТЕР':'WASD / стрелки • SHIFT — BOOST • F — БЛАСТЕР • Q/E — трюки'}
$('playFree').onclick=()=>{setMode('free');start('free')};$('playRace').onclick=()=>{setMode('race');start('race')};$('play').onclick=()=>{setMode('free');start('free')};
$('pause').onclick=()=>{paused=!paused;if(paused){menu.style.display='grid';hud.style.display='none';page('home');$('play').textContent='▶ ПРОДОЛЖИТЬ'}else start();updateMobileControls()};
$('garage').onclick=()=>page('garage');$('settings').onclick=()=>page('settings');$('chatly').onclick=()=>page('chatly');document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>page('home'));
$('bikeColor').onclick=()=>{bikeColor=(bikeColor+1)%4;cyan.color.set([0x16b8f4,0xff3f57,0x9b67ff,0x37d68a][bikeColor]);$('bikeColor').textContent=['🎨 CYAN EDITION','🎨 RED EDITION','🎨 PURPLE EDITION','🎨 GREEN EDITION'][bikeColor]};saveAppearance();
$('hairStyle').onclick=()=>{hairStyle=(hairStyle+1)%3;refreshCharacter();$('hairStyle').textContent=['💇 Причёска: короткая','💇 Причёска: чёлка','💇 Причёска: боковая'][hairStyle]};saveAppearance();
$('hairColor').onclick=()=>{hairColor=(hairColor+1)%hairColors.length;refreshCharacter();$('hairColor').textContent='🎨 Цвет волос: '+['тёмный','чёрный','каштановый','русый','фиолетовый','красный'][hairColor]};saveAppearance();
$('skinTone').onclick=()=>{skinTone=(skinTone+1)%skinColors.length;refreshCharacter();$('skinTone').textContent='🙂 Тон кожи: '+(skinTone+1)+' / 4'};saveAppearance();
$('outfitColor').onclick=()=>{outfitColor=(outfitColor+1)%outfitColors.length;refreshCharacter();$('outfitColor').textContent='🧥 Одежда: '+(outfitColor+1)+' / 5'};saveAppearance();
$('helmetToggle').onclick=()=>{helmetOn=!helmetOn;refreshCharacter();$('helmetToggle').textContent=helmetOn?'🪖 Шлем: надет':'🪖 Шлем: снят'};saveAppearance();
function saveAppearance(){try{localStorage.setItem('illegalBikesAppearance',JSON.stringify({hairStyle,hairColor,skinTone,outfitColor,helmetOn,bikeColor}))}catch{}}
function loadAppearance(){try{const p=JSON.parse(localStorage.getItem('illegalBikesAppearance')||'null');if(!p)return;hairStyle=Number.isInteger(p.hairStyle)?THREE.MathUtils.clamp(p.hairStyle,0,2):0;hairColor=Number.isInteger(p.hairColor)?THREE.MathUtils.clamp(p.hairColor,0,hairColors.length-1):0;skinTone=Number.isInteger(p.skinTone)?THREE.MathUtils.clamp(p.skinTone,0,skinColors.length-1):0;outfitColor=Number.isInteger(p.outfitColor)?THREE.MathUtils.clamp(p.outfitColor,0,outfitColors.length-1):0;helmetOn=p.helmetOn!==false;bikeColor=Number.isInteger(p.bikeColor)?THREE.MathUtils.clamp(p.bikeColor,0,3):0;cyan.color.set([0x16b8f4,0xff3f57,0x9b67ff,0x37d68a][bikeColor]);}catch{}}
loadAppearance();
$('bikeColor').textContent=['🎨 CYAN EDITION','🎨 RED EDITION','🎨 PURPLE EDITION','🎨 GREEN EDITION'][bikeColor];$('hairStyle').textContent=['💇 Причёска: короткая','💇 Причёска: чёлка','💇 Причёска: боковая'][hairStyle];$('hairColor').textContent='🎨 Цвет волос: '+['тёмный','чёрный','каштановый','русый','фиолетовый','красный'][hairColor];$('skinTone').textContent='🙂 Тон кожи: '+(skinTone+1)+' / 4';$('outfitColor').textContent='🧥 Одежда: '+(outfitColor+1)+' / 5';$('helmetToggle').textContent=helmetOn?'🪖 Шлем: надет':'🪖 Шлем: снят';refreshCharacter();
$('cameraMode').onclick=()=>{cameraMode=(cameraMode+1)%2;$('cameraMode').textContent=cameraMode?'🎥 Камера: близко':'🎥 Камера: следование'};
$('orientInfo').onclick=()=>alert('Игра поддерживает вертикальный и горизонтальный экран. Просто поверни телефон — камера и кнопки автоматически перестроятся.');
$('chatlyOpen').onclick=()=>window.open('https://dimonix-developer.github.io/chatly-id/','_blank','noopener');
$('tip').textContent='WASD / стрелки • SHIFT — BOOST • Q/E — трюки';
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='f'&&!e.repeat)fireBlaster();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();const key=k===' '?'space':k;if((key==='q'||key==='e')&&!keys[key])trickRequest=key;if(key==='space'&&!keys[key])jumpRequest=true;keys[key]=true});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k===' '?'space':k]=false});
document.querySelectorAll('.touch').forEach(el=>{const k=el.dataset.key;const down=e=>{e.preventDefault();if(keys[k])return;try{el.setPointerCapture(e.pointerId)}catch{}el.classList.add('pressed');if((k==='q'||k==='e')&&!keys[k])trickRequest=k;if(k==='space'&&!keys[k])jumpRequest=true;keys[k]=true};const up=e=>{e.preventDefault();keys[k]=false;el.classList.remove('pressed')};el.addEventListener('pointerdown',down);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);el.addEventListener('contextmenu',e=>e.preventDefault())});
addEventListener('blur',()=>{Object.keys(keys).forEach(k=>keys[k]=false);document.querySelectorAll('.touch').forEach(el=>el.classList.remove('pressed'))});document.addEventListener('visibilitychange',()=>{if(document.hidden)Object.keys(keys).forEach(k=>keys[k]=false)});
function connectMultiplayer(){const url=window.CHATLY_WS_URL||'wss://illegal-bikes-multiplayer.onrender.com';try{roomSocket=new WebSocket(url);roomSocket.onopen=()=>{roomEl.textContent='Онлайн';roomSocket.send(JSON.stringify({type:'join',name:'Rider',mode:gameMode}))};roomSocket.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}if(d.type==='players')d.players.forEach(p=>{if(p.id===d.self)return;let o=remote[p.id];if(!o){o=new THREE.Group();mesh(new THREE.BoxGeometry(.35,.8,.35),mat(0x8b7bff),0,1,0,o);scene.add(o);remote[p.id]=o}o.position.set(p.x,p.y,p.z)})};roomSocket.onclose=()=>{roomEl.textContent='Офлайн';setTimeout(()=>{if(!roomSocket||roomSocket.readyState===WebSocket.CLOSED)connectMultiplayer()},5000)}}catch{setTimeout(connectMultiplayer,5000)}}
connectMultiplayer();
let last=performance.now();function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.04);last=now;
if(active&&!paused){
const f=keys.w||keys.arrowup,b=keys.s||keys.arrowdown,l=keys.a||keys.arrowleft,r=keys.d||keys.arrowright,fast=keys.shift,steer=(r?1:0)-(l?1:0);
if(f)v+=17*dt;if(b)v-=26*dt;v*=Math.pow(.991,dt*60);v=Math.max(-6,Math.min(fast&&boost>0?29:22,v));if(fast&&boost>0)boost=Math.max(0,boost-19*dt);else boost=Math.min(100,boost+10*dt);
bike.position.z-=v*dt;bike.position.x+=steer*Math.max(5,Math.abs(v))*.62*dt;bike.position.x=gameMode==='race'?Math.max(-8.2,Math.min(8.2,bike.position.x)):Math.max(-142,Math.min(142,bike.position.x));bike.rotation.y=0;bike.rotation.z=THREE.MathUtils.lerp(bike.rotation.z,-steer*.22,dt*6);if(frontWheel)frontWheel.rotation.y=THREE.MathUtils.lerp(frontWheel.rotation.y,steer*.34,dt*9);wheels.forEach(w=>w.rotation.x+=v*dt*2);if(jumpRequest&&airY===0&&jumpCooldown<=0&&Math.abs(v)>2){airVy=8.2;jumpCooldown=.25;jumpRequest=false}else jumpRequest=false;jumpCooldown=Math.max(0,jumpCooldown-dt);if(airY>0||airVy>0){airVy-=19*dt;airY=Math.max(0,airY+airVy*dt);if(airY===0)airVy=0}if(airY>0)wasAirborne=true;else if(wasAirborne){wasAirborne=false;for(let n=0;n<24;n++){const id=(Math.random()*particleCount)|0;particleLife[id]=1;particlePositions[id*3]=bike.position.x+(Math.random()-.5)*2.4;particlePositions[id*3+1]=.12+Math.random()*.35;particlePositions[id*3+2]=bike.position.z+(Math.random()-.5)*2;}}bike.position.y=.14+airY;
for(const ramp of rampLocations){if(!ramp.used&&Math.abs(bike.position.z-ramp.z)<1.9&&Math.abs(bike.position.x-ramp.x)<7&&Math.abs(v)>8&&airY===0){airVy=9.3;ramp.used=true;award(10);}}
if(bike.position.z>rampLocations[0].z+18){rampLocations.forEach(r=>r.used=false)}
exhaustGlow.visible=!!fast&&boost>0;exhaustGlow.scale.z=1.2+Math.random()*.9;particleMat.color.set(fast&&boost>0?0x9beaff:0xe6c79c);
if(Math.abs(v)>4&&airY<.1){for(let n=0;n<3;n++){const id=(Math.random()*particleCount)|0;particleLife[id]=1;particlePositions[id*3]=bike.position.x+(Math.random()-.5)*1.2;particlePositions[id*3+1]=.35+Math.random()*.75;particlePositions[id*3+2]=bike.position.z+1.1+Math.random()*.6;}}
for(let i=0;i<particleCount;i++){if(particleLife[i]>0){particleLife[i]-=dt*1.6;particlePositions[i*3+1]+=.8*dt;particlePositions[i*3+2]+=Math.abs(v)*dt*.32;}}
particleGeo.attributes.position.needsUpdate=true;
$('speed').textContent=Math.round(Math.abs(v)*3.6);$('speedFill').style.width=Math.min(100,Math.abs(v)/29*100)+'%';
if(gameMode==='free'&&Math.abs(bike.position.x)>141){crashAndRespawn()}
for(let q=projectiles.length-1;q>=0;q--){const shot=projectiles[q];shot.position.z-=85*dt;shot.userData.life-=dt;let removed=false;for(const t of targets){if(t.active&&Math.abs(shot.position.z-t.plate.position.z)<1.1&&Math.abs(shot.position.x-t.plate.position.x)<1.1){t.active=false;t.base.visible=false;t.plate.visible=false;award(15);scene.remove(shot);projectiles.splice(q,1);removed=true;break}}if(!removed&&shot.userData.life<=0){scene.remove(shot);projectiles.splice(q,1)}}
if(gameMode==='race'&&!raceFinished&&bike.position.z<=-195){raceFinished=true;roomEl.textContent='ФИНИШ! +100 монет';award(100);active=false;setTimeout(()=>{bike.position.set(0,.14,12);v=0;active=true;roomEl.textContent='Новая гонка'},2200)}
if(!trick&&trickRequest&&airY>.15&&Math.abs(v)>5){trick={kind:trickRequest,t:0,duration:1.05};trickRequest=''}else if(trickRequest)trickRequest='';
if(trick){trick.t+=dt;const p=Math.min(1,trick.t/trick.duration),angle=p*Math.PI*2;bike.rotation.z=trick.kind==='q'?angle:0;bike.rotation.x=trick.kind==='e'?angle:Math.sin(p*Math.PI)*-.18;rider.rotation.x=trick.kind==='e'?Math.sin(p*Math.PI)*-.6:0;if(p>=1){if(airY>.12){trickScore+=Math.round(Math.abs(v)*12);$('trickScore').textContent='Трюки: '+trickScore;award(25)}trick=null;bike.rotation.x=0;bike.rotation.z=0;rider.rotation.set(0,0,0)}}
else {bike.rotation.x=THREE.MathUtils.lerp(bike.rotation.x,0,dt*4);bike.rotation.z=THREE.MathUtils.lerp(bike.rotation.z,-steer*.22,dt*6);rider.rotation.x=THREE.MathUtils.lerp(rider.rotation.x,0,dt*4);rider.rotation.z=THREE.MathUtils.lerp(rider.rotation.z,-steer*.12,dt*5)}
if(bike.position.z<-285&&gameMode==='free'){bike.position.z=275;bike.position.y=.14;airY=0;airVy=0;trick=null;bike.rotation.set(0,0,0);rider.rotation.set(0,0,0);rampLocations.forEach(r=>r.used=false)}
coins.forEach(c=>{if(Math.abs(c.position.z-bike.position.z)<1.8&&Math.abs(c.position.x-bike.position.x)<1.8){award(5);c.position.z=bike.position.z-150}});
sendTimer+=dt;if(roomSocket&&roomSocket.readyState===1&&sendTimer>.08){sendTimer=0;roomSocket.send(JSON.stringify({type:'move',x:bike.position.x,y:bike.position.y,z:bike.position.z}))}
}
const camX=cameraMode?bike.position.x:bike.position.x*.85,camY=cameraMode?4.1:6.5,camZ=bike.position.z+(cameraMode?8.5:14);
camera.position.lerp(new THREE.Vector3(camX,camY,camZ),1-Math.pow(.001,dt));camera.lookAt(bike.position.x,2,bike.position.z-4);renderer.render(scene,camera)}
requestAnimationFrame(loop);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.fov=innerHeight>innerWidth?72:64;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);updateMobileControls()});
})();
