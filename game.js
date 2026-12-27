import * as THREE from 'https://cdn.jsdelivr.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount=document.getElementById('game');
const scene=new THREE.Scene(); scene.fog=new THREE.FogExp2(0x82917d,.008);
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,700);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.background=new THREE.Color(0x8fa0a0);
const hemi=new THREE.HemisphereLight(0xddeaff,0x4b4b35,1.8); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe7bd,3.2); sun.position.set(-90,140,-60); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-120;sun.shadow.camera.right=120;sun.shadow.camera.top=120;sun.shadow.camera.bottom=-120;scene.add(sun);

const texCanvas=document.createElement('canvas');texCanvas.width=texCanvas.height=256;
const tc=texCanvas.getContext('2d');tc.fillStyle='#5d6c48';tc.fillRect(0,0,256,256);for(let i=0;i<300;i++){tc.fillStyle=`rgba(${80+Math.random()*40},${100+Math.random()*40},${55+Math.random()*30},.25)`;tc.fillRect(Math.random()*256,Math.random()*256,2+Math.random()*5,2+Math.random()*5)}
const groundTex=new THREE.CanvasTexture(texCanvas);groundTex.wrapS=groundTex.wrapT=THREE.RepeatWrapping;groundTex.repeat.set(35,35);groundTex.colorSpace=THREE.SRGBColorSpace;
const ground=new THREE.Mesh(new THREE.PlaneGeometry(520,520),new THREE.MeshStandardMaterial({map:groundTex,roughness:.95}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

const roadMat=new THREE.MeshStandardMaterial({color:0x77766d,roughness:.9});
const road=new THREE.Mesh(new THREE.PlaneGeometry(18,500),roadMat);road.rotation.x=-Math.PI/2;road.position.y=.015;road.receiveShadow=true;scene.add(road);

const waterMat=new THREE.MeshPhysicalMaterial({color:0x2c7784,roughness:.15,metalness:.15,transparent:true,opacity:.78});
const water=new THREE.Mesh(new THREE.PlaneGeometry(90,260),waterMat);water.rotation.x=-Math.PI/2;water.position.set(-95,.04,20);scene.add(water);

function box(x,y,z,w,h,d,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;scene.add(m);return m}
const stone=new THREE.MeshStandardMaterial({color:0x77766d,roughness:.85});
const wood=new THREE.MeshStandardMaterial({color:0x4d3522,roughness:.8});
const metal=new THREE.MeshStandardMaterial({color:0x41494b,roughness:.55,metalness:.5});
// buildings and cover
for(let i=0;i<16;i++){const x=(i%4)*32-48,z=Math.floor(i/4)*34-50;if(Math.abs(x)<18&&Math.abs(z)<18)continue;const h=7+Math.random()*13;box(x,h/2,z,12,h,10,i%3?stone:wood);box(x,h+1,z,13,1.5,11,metal)}
for(let i=0;i<35;i++){let x=(Math.random()-.5)*180,z=(Math.random()-.5)*180;if(Math.abs(x)<12&&Math.abs(z)<12)continue;const h=2+Math.random()*4;const trunk=box(x,h/2,z,.8,h,.8,wood);const crown=new THREE.Mesh(new THREE.ConeGeometry(3.2,h*.8,7),new THREE.MeshStandardMaterial({color:0x354d2f,roughness:1}));crown.position.set(x,h+2,z);crown.castShadow=true;scene.add(crown)}
// central safe zone
const safe=new THREE.Mesh(new THREE.CylinderGeometry(10,10,.25,32),new THREE.MeshStandardMaterial({color:0x4e5d3d,emissive:0x9abf44,emissiveIntensity:.15}));safe.position.y=.12;scene.add(safe);
box(0,.8,0,3,1.6,3,new THREE.MeshStandardMaterial({color:0x3d4e41,metalness:.4,roughness:.5}));

const player={pos:new THREE.Vector3(0,1.8,24),yaw:0,pitch:-.08,health:100,armor:65,ammo:30,reserve:180,speed:0.1,third:false};
const zombies=[];
function makeZombie(boss=false){const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color:boss?0x3b1c18:0x4d6651,roughness:.9});const body=new THREE.Mesh(new THREE.CapsuleGeometry(boss?1.4:.55,boss?2.2:.9,4,8),mat);body.position.y=boss?2.7:1.1;body.castShadow=true;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(boss?1:.35,10,8),new THREE.MeshStandardMaterial({color:0x71806b}));head.position.y=boss?4.7:2.1;head.castShadow=true;g.add(head);g.position.set((Math.random()-.5)*100,0,(Math.random()-.5)*100);g.userData={hp:boss?90:30,boss,speed:boss?.018:.026};scene.add(g);zombies.push(g)}
for(let i=0;i<9;i++)makeZombie(false);

let yaw=0,pitch=-.08,keys={},joystick={x:0,y:0},shooting=false;
const move=(e)=>{e.prevent?e.preventDefault():0;keys[e.code]=true};addEventListener('keydown',move);addEventListener('keyup',e=>keys[e.code]=false);
let mouseDown=false;
addEventListener('mousedown',()=>{mouseDown=true});addEventListener('mouseup',()=>{mouseDown=false});
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement||mouseDown){yaw-=e.movementX*.0025;pitch-=e.movementY*.0021;pitch=Math.max(-1.2,Math.min(.8,pitch))}});
renderer.domElement.addEventListener('click',()=>renderer.domElement.requestPointerLock?.());

const stick=document.getElementById('stick'),joy=document.getElementById('joystick');
function joyMove(e){const r=joy.getBoundingClientRect(),t=e.touches?.[0]||e,cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=t.clientX-cx,dy=t.clientY-cy;const l=Math.hypot(dx,dy),m=42;if(l>m){dx*=m/l;dy*=m/l}stick.style.transform=`translate(${dx}px,${dy}px)`;joystick.x=dx/m;joystick.y=dy/m;e.preventDefault?.()}
joy.addEventListener('touchstart',joyMove,{passive:false});joy.addEventListener('touchmove',joyMove,{passive:false});joy.addEventListener('touchend',()=>{joystick.x=joystick.y=0;stick.style.transform=''});
function msg(s){const e=document.getElementById('msg');e.textContent=s;e.style.opacity=1;clearTimeout(msg.t);msg.t=setTimeout(()=>e.style.opacity=0,1400)}
let fireCooldown=0;
function shoot(){if(fireCooldown>0)return;fireCooldown=120;if(player.ammo<=0){msg('SIN MUNICIÓN · RECARGA');return}player.ammo--;document.getElementById('ammo').textContent=player.ammo;let dir=new THREE.Vector3();camera.getWorldDirection(dir);const ray=new THREE.Raycaster(camera.position,dir,.1,120);let hits=ray.intersectObjects(zombies,true);if(hits.length){let z=hits[0].object;while(z.parent&&!zombies.includes(z))z=z.parent;if(zombies.includes(z)){z.userData.hp-=25;if(z.userData.hp<=0){scene.remove(z);zombies.splice(zombies.indexOf(z),1);msg(z.userData.boss?'JEFE ELIMINADO · BOTÍN ÉPICO':'+ 25 XP');}}}
}
document.getElementById('shoot').addEventListener('touchstart',e=>{e.preventDefault();shooting=true});document.getElementById('shoot').addEventListener('touchend',()=>shooting=false);addEventListener('keydown',e=>{if(e.code==='KeyR')reload();if(e.code==='KeyE')buildBlock();if(e.code==='KeyF')toggleView()});
function reload(){if(player.reserve<=0||player.ammo===30)return;const n=Math.min(30-player.ammo,player.reserve);player.ammo+=n;player.reserve-=n;document.getElementById('ammo').textContent=player.ammo;document.getElementById('reserve').textContent=player.reserve;msg('RECARGANDO')} 
function toggleView(){player.third=!player.third;msg(player.third?'VISTA TERCERA PERSONA':'VISTA PRIMERA PERSONA')}
document.getElementById('camera').addEventListener('click',toggleView);document.getElementById('build').addEventListener('click',()=>buildBlock());
function buildBlock(){const f=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw));const p=player.pos.clone().add(f.multiplyScalar(4));box(Math.round(p.x/2)*2,.8,Math.round(p.z/2)*2,2,1.6,2,wood);msg('BLOQUE CONSTRUIDO')}

const clock=new THREE.Clock();let elapsed=0,bossTimer=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);elapsed+=dt;bossTimer+=dt;
 fireCooldown=Math.max(0,fireCooldown-dt*1000);if((mouseDown||shooting)&&!document.pointerLockElement)shoot();if(keys.Space){player.pos.y+=.035}else if(player.pos.y>1.8)player.pos.y-=.025;
 let forward=(keys.KeyW||keys.ArrowUp?-1:0)+(keys.KeyS||keys.ArrowDown?1:0)-joystick.y;let right=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joystick.x;const sin=Math.sin(yaw),cos=Math.cos(yaw);const sp=keys.ShiftLeft?.16:.10;if(forward||right){forward=Math.max(-1,Math.min(1,forward));right=Math.max(-1,Math.min(1,right));player.pos.x+=(-sin*forward+cos*right)*sp;player.pos.z+=(-cos*forward-sin*right)*sp}
 yaw=THREE.MathUtils.lerp(yaw,player.yaw,.1); // keyboard yaw untouched
 const desiredF=new THREE.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
 if(player.third){camera.position.copy(player.pos).add(new THREE.Vector3(Math.sin(yaw)*7,4,Math.cos(yaw)*7));camera.lookAt(player.pos.clone().add(desiredF.multiplyScalar(20)))}else{camera.position.copy(player.pos);camera.lookAt(player.pos.clone().add(desiredF.multiplyScalar(20)))}
 sun.position.x=-90+Math.sin(elapsed*.01)*30;
 for(const z of zombies){const d=z.position.distanceTo(player.pos);if(d<35){const dir=player.pos.clone().sub(z.position).setY(0).normalize();z.position.addScaledVector(dir,z.userData.speed);z.lookAt(player.pos.x,z.position.y,player.pos.z);if(d<1.6){player.health=Math.max(0,player.health-8*dt);document.getElementById('hp').textContent=Math.ceil(player.health);document.getElementById('hpbar').style.width=player.health+'%';document.getElementById('damage').style.opacity=.55;if(Math.random()<.03)msg('DAÑO RECIBIDO')}}else document.getElementById('damage').style.opacity='0'}
 if(bossTimer>75&&zombies.every(z=>!z.userData.boss)){bossTimer=0;makeZombie(true);document.getElementById('bossbar').style.display='block';msg('¡APARECIÓ UN TITÁN!')}
 const boss=zombies.find(z=>z.userData.boss);if(boss)document.getElementById('bosshp').style.width=(boss.userData.hp/90*100)+'%';else document.getElementById('bossbar').style.display='none';
 water.material.opacity=.78+Math.sin(elapsed*1.2)*.06;
 camera.updateProjectionMatrix();renderer.render(scene,camera)
}
// mouse firing should work during pointer lock
addEventListener('mousedown',e=>{if(e.button===0&&document.pointerLockElement===renderer.domElement)shoot()});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
animate();
