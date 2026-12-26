(() => {
  const canvas = document.querySelector('#game'), ctx = canvas.getContext('2d');
  const toastNode = document.querySelector('#toast');
  let W=innerWidth,H=innerHeight,DPR=1, mode='home', previousMode='home', buttons=[], toastTimer;
  const storeKey='chibi-raid-save-v1';
  let save={coins:240,gems:80,cores:0,level:1,skin:false,wins:0};
  try { save={...save,...JSON.parse(localStorage.getItem(storeKey)||'{}')}; } catch {}
  const persist=()=>{try{localStorage.setItem(storeKey,JSON.stringify(save))}catch{}};
  const rand=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const round=(x,y,w,h,r=14)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
  function fit(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0)}
  addEventListener('resize',fit);fit();
  function text(s,x,y,size=16,color='#f7f8fc',weight=600,align='left'){ctx.fillStyle=color;ctx.font=`${weight} ${size}px "DM Sans", sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
  function box(x,y,w,h,color,r=14,stroke=null){round(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
  function gradient(x,y,w,h,c1,c2,r=14){round(x,y,w,h,r);const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fill()}
  function button(id,label,x,y,w,h,kind='primary',sub=''){buttons.push({id,x,y,w,h});let fill=kind==='primary'?'#c5f36b':kind==='danger'?'#ff6c78':kind==='ghost'?'#20283a':'#303a50';box(x,y+3,w,h,kind==='primary'?'#78963d':'#0a0f1b',14);box(x,y,w,h,fill,14,kind==='ghost'?'#ffffff19':null);text(label,x+w/2,y+h/2-(sub?6:0),Math.min(17,h*.27),kind==='primary'?'#172018':'#f7f8fc',800,'center');if(sub)text(sub,x+w/2,y+h/2+13,11,'#627044',700,'center')}
  function panel(x,y,w,h){box(x,y,w,h,'#171e2eee',22,'#ffffff12')}
  function badge(label,x,y,w,color='#c5f36b'){box(x,y,w,28,'#ffffff0d',14,'#ffffff18');text(label,x+w/2,y+14,12,color,800,'center')}
  function toast(msg){toastNode.textContent=msg;toastNode.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastNode.classList.remove('show'),2100)}
  function bg(){ctx.fillStyle='#101524';ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(W*.75,H*.18,10,W*.75,H*.18,Math.max(W,H)*.8);g.addColorStop(0,'#1c2940');g.addColorStop(1,'#101524');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.globalAlpha=.12;for(let i=0;i<34;i++){let x=(i*173)%W,y=(i*271)%H;ctx.fillStyle=i%3?'#d8f39b':'#75d9e8';ctx.beginPath();ctx.arc(x,y,1+(i%3),0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1}
  function shark(x,y,scale=1,angle=0,level=save.level,skin=save.skin){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
    // sneaker feet
    for(const sy of [-15,15]){ctx.save();ctx.translate(-9,sy);ctx.rotate(-.16);box(-13,-6,25,13,skin?'#ffd55d':'#f4f7ff',6);box(-8,-8,14,5,skin?'#fff0ad':'#82e5ee',3);ctx.fillStyle='#202b45';ctx.fillRect(-13,4,25,3);ctx.restore()}
    // tail
    ctx.fillStyle=level===3?'#f8bc54':'#43baca';ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(-34,-12);ctx.lineTo(-31,0);ctx.lineTo(-34,12);ctx.closePath();ctx.fill();
    // body
    ctx.fillStyle=skin?'#ffd15e':level===3?'#a77cff':level===2?'#51d9da':'#54c9dd';ctx.beginPath();ctx.ellipse(0,0,27,21,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d5fbf4';ctx.beginPath();ctx.ellipse(6,7,17,11,0,0,Math.PI);ctx.fill();
    // dorsal fin
    ctx.fillStyle=level===3?'#f4b24f':'#328ea9';ctx.beginPath();ctx.moveTo(-8,-16);ctx.lineTo(1,-32);ctx.lineTo(11,-15);ctx.closePath();ctx.fill();
    // eye, snout and grin
    ctx.fillStyle='#172139';ctx.beginPath();ctx.arc(13,-6,3,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(22,2,9,7,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#364259';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(18,5);ctx.lineTo(25,5);ctx.stroke();
    if(level>1){ctx.fillStyle=level===3?'#ffd266':'#b9f478';ctx.beginPath();ctx.arc(-2,-23,4,0,Math.PI*2);ctx.fill();if(level===3){ctx.beginPath();ctx.arc(-14,1,3,0,Math.PI*2);ctx.fill()}}
    ctx.restore()}
  function header(title,subtitle=''){text(title,28,40,26,'#f8f9ff',800);if(subtitle)text(subtitle,30,68,13,'#8e9bb2',500);}
  function currency(){box(W-227,20,96,39,'#202a3c',13);text('●',W-211,40,13,'#f4c95d',800,'center');text(save.coins,W-194,40,15,'#f8f9fc',800);box(W-121,20,96,39,'#202a3c',13);text('✦',W-105,40,14,'#a991ff',800,'center');text(save.gems,W-88,40,15,'#f8f9fc',800)}
  function backButton(){button('back','← Volver',24,22,112,42,'ghost')}
  function drawHome(){buttons=[];bg();currency();
    const mobile=W<720, left=mobile?24:Math.max(48,W*.085), contentW=mobile?W-48:W*.45, titleY=mobile?H*.15:H*.25;
    text('CHIBI',left,titleY,16,'#c5f36b',800);text('RAID',left+82,titleY,16,'#78dce7',800);text('EVO ARENA',left,titleY+53,Math.min(55,W*.066), '#f8f9ff',800);text('Entra. Consigue núcleos. Escapa.',left,titleY+91, mobile?14:16,'#9ba8bd',600);
    // hero spotlight
    const hx=mobile?W*.5:W*.73, hy=mobile?H*.48:H*.51, hs=mobile?1.32:1.75;
    ctx.fillStyle='#c5f36b12';ctx.beginPath();ctx.ellipse(hx,hy+20,hs*70,hs*50,0,0,Math.PI*2);ctx.fill();for(let i=0;i<12;i++){let a=i*Math.PI/6+performance.now()*.00025;ctx.fillStyle=i%2?'#c5f36b':'#6de3ea';ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(hx+Math.cos(a)*hs*91,hy+Math.sin(a)*hs*51,2.4,0,7);ctx.fill()}ctx.globalAlpha=1;shark(hx,hy,hs,Math.sin(performance.now()*.001)*.06);text('SNEAKY  •  NIVEL '+save.level,hx,hy+hs*48,12,'#c5f36b',800,'center');
    if(mobile){let bw=Math.min(250,W-48),bx=(W-bw)/2,by=H*.65;button('play','⚡  JUGAR',bx,by,bw,54,'primary','PARTIDA RÁPIDA');button('evolve','Evolucionar',bx,by+68,(bw-10)/2,46,'ghost');button('shop','Tienda',bx+(bw+10)/2,by+68,(bw-10)/2,46,'ghost');button('friends','♧ Sala con amigos',bx,by+126,bw,44,'ghost');text(`${save.cores} núcleos guardados   ·   ${save.wins} escapes`,W/2,by+194,12,'#8e9bb2',600,'center')}
    else{button('play','⚡  JUGAR',left,titleY+133,contentW*.69,58,'primary','PARTIDA RÁPIDA');button('friends','♧  Sala con amigos',left,titleY+204,contentW*.69,52,'ghost');button('evolve','Evolucionar',left,titleY+269,contentW*.32,48,'ghost');button('shop','Tienda',left+contentW*.36,titleY+269,contentW*.33,48,'ghost');text(`${save.cores} núcleos guardados   ·   ${save.wins} escapes exitosos`,left,titleY+346,13,'#8e9bb2',600)}
    box(22,H-38,9,9,'#c5f36b',5);text('TEMPORADA 01  ·  CAOS CÓSMICO',39,H-33,10,'#64728a',700);
  }
  function drawEvolve(){buttons=[];bg();currency();backButton();header('Evoluciona tu tiburón','Cada nivel aumenta su tamaño, energía y poder de mordisco.');
    const mobile=W<700,cx=mobile?W/2:W*.35,cy=mobile?H*.37:H*.53,sc=mobile?.98:1.55;shark(cx,cy,sc,0);
    const x=mobile?24:W*.57,y=mobile?H*.54:H*.24,w=mobile?W-48:Math.min(450,W*.36);panel(x,y,w,mobile?H*.40:390);
    text('RUTA DE EVOLUCIÓN',x+24,y+31,11,'#8e9bb2',800);text(`NIVEL ${save.level}`,x+24,y+70,29,'#f8f9ff',800);badge(save.level>=3?'NIVEL MÁXIMO':'SIGUIENTE: NIVEL '+(save.level+1),x+24,y+91,w-48,save.level>=3?'#c5f36b':'#82e5ee');
    text('PODER DE ATAQUE',x+24,y+146,11,'#8290a8',700);text(`${100+save.level*25}%`,x+w-24,y+146,14,'#f8f9fc',800,'right');box(x+24,y+162,w-48,8,'#2a3447',4);box(x+24,y+162,(w-48)*Math.min(save.level/3,1),8,'#c5f36b',4);
    const cost=save.level===1?8:save.level===2?20:0;text(save.level>=3?'¡Tu tiburón está al máximo!':`Coste de evolución: ${cost} núcleos`,x+24,y+203,14,'#aab5c7',600);
    text(`Tienes ${save.cores} núcleos guardados`,x+24,y+232,12,'#74829a',500);
    button('evolveNow',save.level>=3?'Nivel máximo':'Evolucionar  ↗',x+24,y+(mobile?H*.28:270),w-48,48,save.level>=3?'ghost':'primary');
    text('Los núcleos se guardan al escapar; se pierden al caer.',x+24,y+(mobile?H*.36:345),11,'#697790',500);
  }
  function drawShop(){buttons=[];bg();currency();backButton();header('Tienda','Cosméticos y sorpresas para tu próxima incursión.');const mobile=W<720;const gap=16,cw=mobile?W-48:Math.min(300,(W-100)/3),ch=mobile?116:330,total=mobile?ch*3+gap*2:cw*3+gap*2,startX=mobile?24:(W-total)/2,startY=mobile?H*.19:H*.29;
    const cards=[['HUEVO MISTERIOSO','Una sorpresa cósmica.','🥚','100 monedas','egg','#f3c35c'],['SKIN DORADA','Brilla en la arena.','✦','50 gemas','skin','#a991ff'],['ANUNCIO DE APOYO','Recompensa gratuita.','▶','Ver anuncio · +50','ad','#77d8d6']];
    cards.forEach((c,i)=>{let x=mobile?startX:startX+i*(cw+gap),y=mobile?startY+i*(ch+gap):startY;panel(x,y,cw,ch);if(mobile){text(c[2],x+34,y+ch/2,36,c[5],800,'center');text(c[0],x+65,y+27,13,'#f8f9fc',800);text(c[1],x+65,y+50,11,'#8390a6',500);button(c[4],c[3],x+cw-132,y+ch/2-20,116,40,c[4]==='ad'?'primary':'ghost')}else{text(c[2],x+cw/2,y+80,48,c[5],800,'center');text(c[0],x+cw/2,y+143,15,'#f8f9fc',800,'center');text(c[1],x+cw/2,y+169,12,'#8390a6',500,'center');button(c[4],c[3],x+24,y+ch-76,cw-48,48,c[4]==='ad'?'primary':'ghost')}});
    if(!mobile)text('Los objetos cosméticos son solo visuales y no dan ventaja.',W/2,H*.83,12,'#75829a',500,'center');
  }
  let roomCode='';
  function drawFriends(){buttons=[];bg();currency();backButton();header('Sala con amigos','Forma tu escuadrón. Los espacios libres se completan con bots.');const mobile=W<700,w=mobile?W-48:470,x=(W-w)/2,y=mobile?H*.25:H*.27;panel(x,y,w,mobile?H*.49:335);text('CÓDIGO DE SALA',x+w/2,y+38,11,'#8794aa',800,'center');text(roomCode||'— — — —',x+w/2,y+91,38,'#c5f36b',800,'center');text('Comparte estas 4 letras con tu equipo',x+w/2,y+121,12,'#8995a9',500,'center');button('create','＋  Crear sala',x+24,y+151,w-48,48,'primary');button('join','⌕  Unirse con código',x+24,y+211,w-48,48,'ghost');text('Al iniciar, tu equipo se completa con bots aliados.',x+w/2,y+286,11,'#77859b',500,'center');
    if(roomCode){badge('SALA LISTA · 3/3',x+w/2-80,y+307,160);button('startRoom','¡A la arena!',x+24,y+(mobile?H*.4:380),w-48,48,'primary')}
  }
  const arena={w:1900,h:1400};let player,bots=[],crates=[],loot=[],shots=[],particles=[],walls=[],bushes=[],elapsed=0,extract=0,portal=null,phase='playing',fireHeld=false,dashHeld=false,joy=null,roomGame=false;
  const keys={};
  function freshGame(isRoom=false){roomGame=isRoom;elapsed=0;extract=0;portal=null;phase='playing';bots=[];crates=[];loot=[];shots=[];particles=[];walls=[];bushes=[];player={x:arena.w/2,y:arena.h/2,vx:0,vy:0,r:22,hp:100,maxHp:100,cores:0,angle:0,dash:0,dashCD:0,fireCD:0,invuln:0};
    walls=[{x:210,y:190,w:250,h:66},{x:605,y:255,w:74,h:210},{x:1050,y:185,w:250,h:66},{x:1450,y:270,w:70,h:220},{x:260,y:565,w:70,h:225},{x:600,y:680,w:230,h:65},{x:1080,y:620,w:70,h:240},{x:1430,y:780,w:250,h:65},{x:350,y:1040,w:240,h:70},{x:820,y:990,w:75,h:220},{x:1200,y:1100,w:240,h:70},{x:850,y:420,w:210,h:70}];
    bushes=Array.from({length:10},(_,i)=>({x:rand(130,1770),y:rand(120,1280),r:rand(36,58)}));
    crates=[{x:arena.w/2+195,y:arena.h/2-75,hp:3},{x:arena.w/2-220,y:arena.h/2+130,hp:3},{x:420,y:430,hp:3},{x:1480,y:520,hp:3},{x:480,y:1120,hp:3},{x:1400,y:1140,hp:3}];
    const n=roomGame?2:5;for(let i=0;i<n;i++){let a=2*Math.PI*i/n+rand(-.2,.2),r=rand(390,640);bots.push({x:clamp(player.x+Math.cos(a)*r,70,1830),y:clamp(player.y+Math.sin(a)*r,70,1330),r:19,hp:65,maxHp:65,angle:0,cd:rand(.4,1.4),speed:rand(48,67),color:['#ff7180','#f8a95c','#bc8cff','#ff7180','#ff9e7a'][i%5],dead:false})}
    for(let i=0;i<5;i++)loot.push({x:rand(130,1770),y:rand(120,1280),r:9,life:999});
    mode='game';
  }
  function nearBush(x,y){return bushes.some(b=>Math.hypot(x-b.x,y-b.y)<b.r*.75)}
  function blocked(x,y,r){for(const q of walls){const cx=clamp(x,q.x,q.x+q.w),cy=clamp(y,q.y,q.y+q.h);if(Math.hypot(x-cx,y-cy)<r)return true}return false}
  function particlesAt(x,y,color,n=9){for(let i=0;i<n;i++){let a=rand(0,Math.PI*2),sp=rand(30,170);particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rand(.25,.65),max:.65,color,r:rand(2,5)})}}
  function shoot(){if(player.fireCD>0)return;player.fireCD=.24;let target=null,dist=600;for(const b of bots){let d=Math.hypot(b.x-player.x,b.y-player.y);if(!b.dead&&d<dist){dist=d;target=b}}for(const c of crates){let d=Math.hypot(c.x-player.x,c.y-player.y);if(d<dist){dist=d;target=c}}if(target){player.angle=Math.atan2(target.y-player.y,target.x-player.x)}let a=player.angle;shots.push({x:player.x+Math.cos(a)*26,y:player.y+Math.sin(a)*26,vx:Math.cos(a)*540,vy:Math.sin(a)*540,life:.85,owner:'hero',damage:25});particlesAt(player.x+Math.cos(a)*25,player.y+Math.sin(a)*25,'#d7f878',3)}
  function dash(){if(player.dashCD>0||phase!=='playing')return;player.dash=.22;player.dashCD=4.2;player.invuln=.34;let ax=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),ay=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(joy){ax=joy.dx;ay=joy.dy}if(!ax&&!ay){ax=Math.cos(player.angle);ay=Math.sin(player.angle)}let l=Math.hypot(ax,ay)||1;player.vx=ax/l*690;player.vy=ay/l*690;player.angle=Math.atan2(ay,ax);particlesAt(player.x,player.y,'#c5f36b',12)}
  function endGame(won){phase=won?'won':'lost';if(won){save.cores+=player.cores;save.coins+=35+player.cores*4;save.wins++;persist();particlesAt(player.x,player.y,'#c5f36b',42);toast(`¡Escape perfecto! +${35+player.cores*4} monedas`)}else{toast(`¡Incursión perdida! ${player.cores} núcleos quedaron atrás.`)}}
  function updateGame(dt){if(phase!=='playing')return;elapsed+=dt;player.fireCD=Math.max(0,player.fireCD-dt);player.dashCD=Math.max(0,player.dashCD-dt);player.invuln=Math.max(0,player.invuln-dt);
    let ax=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),ay=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(joy){ax=joy.dx;ay=joy.dy}let mag=Math.hypot(ax,ay);if(mag>1){ax/=mag;ay/=mag}if(mag>.1){player.angle=Math.atan2(ay,ax)}
    if(player.dash>0){player.dash-=dt;player.x+=player.vx*dt;player.y+=player.vy*dt;if(player.dash<=0){player.vx=0;player.vy=0}}else{let speed=210*(player.dashCD>0?1:1);player.x+=ax*speed*dt;player.y+=ay*speed*dt}
    player.x=clamp(player.x,35,arena.w-35);player.y=clamp(player.y,35,arena.h-35);if(blocked(player.x,player.y,player.r)){player.x-=ax*210*dt;player.y-=ay*210*dt}
    if(fireHeld||keys[' ']||keys.j)shoot();if(dashHeld||keys.e||keys.k){dashHeld=false;dash()}
    bots.forEach(b=>{if(b.dead)return;let dx=player.x-b.x,dy=player.y-b.y,d=Math.hypot(dx,dy)||1;b.angle=Math.atan2(dy,dx);if(nearBush(player.x,player.y)&&d>100)return;if(d>205){let nx=b.x+dx/d*b.speed*dt,ny=b.y+dy/d*b.speed*dt;if(!blocked(nx,ny,b.r)){b.x=nx;b.y=ny}}b.cd-=dt;if(d<470&&b.cd<=0){b.cd=rand(1.05,1.7);shots.push({x:b.x+Math.cos(b.angle)*22,y:b.y+Math.sin(b.angle)*22,vx:Math.cos(b.angle)*310,vy:Math.sin(b.angle)*310,life:1.55,owner:'bot',damage:12})}});
    shots.forEach(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(blocked(s.x,s.y,4))s.life=0;if(s.owner==='hero'){for(const b of bots){if(!b.dead&&Math.hypot(s.x-b.x,s.y-b.y)<b.r+5){b.hp-=s.damage;s.life=0;particlesAt(s.x,s.y,'#f3a5a8',5);if(b.hp<=0){b.dead=true;loot.push({x:b.x,y:b.y,r:9,life:25});particlesAt(b.x,b.y,b.color,18)}break}}for(const c of crates){if(c.hp>0&&Math.hypot(s.x-c.x,s.y-c.y)<30){c.hp--;s.life=0;particlesAt(c.x,c.y,'#dfba78',6);if(c.hp<=0){for(let k=0;k<3;k++)loot.push({x:c.x+rand(-20,20),y:c.y+rand(-20,20),r:9,life:35});particlesAt(c.x,c.y,'#f3c35c',20)}break}}}else if(player.invuln<=0&&Math.hypot(s.x-player.x,s.y-player.y)<player.r+5){player.hp-=s.damage;s.life=0;player.invuln=.12;particlesAt(player.x,player.y,'#ff7381',6);if(player.hp<=0)endGame(false)}});shots=shots.filter(s=>s.life>0);
    for(const l of loot){l.life-=dt;if(l.life<=0)continue;let d=Math.hypot(l.x-player.x,l.y-player.y);if(d<32){player.cores++;l.life=0;particlesAt(l.x,l.y,'#c5f36b',8);toast('+1 Núcleo cósmico')}}loot=loot.filter(l=>l.life>0);
    particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt});particles=particles.filter(p=>p.life>0);
    if(elapsed>=60&&!portal){portal={x:arena.w/2,y:arena.h/2-340};particlesAt(portal.x,portal.y,'#91f7df',25);toast('¡Portal abierto! Escapa antes de que colapse.')}
    if(portal&&Math.hypot(player.x-portal.x,player.y-portal.y)<72){extract+=dt;if(extract>=4)endGame(true)}else extract=0;
    if(elapsed>=90&&phase==='playing')endGame(false);
  }
  function drawGame(){buttons=[];ctx.fillStyle='#192b32';ctx.fillRect(0,0,W,H);const zoom=clamp(Math.min(W/900,H/650),.66,1.12),camX=clamp(player.x, W/(2*zoom),arena.w-W/(2*zoom)),camY=clamp(player.y,H/(2*zoom),arena.h-H/(2*zoom));ctx.save();ctx.translate(W/2-camX*zoom,H/2-camY*zoom);ctx.scale(zoom,zoom);
    ctx.fillStyle='#314e48';ctx.fillRect(0,0,arena.w,arena.h);ctx.fillStyle='#38564d';for(let i=0;i<arena.w;i+=112)for(let j=0;j<arena.h;j+=112){ctx.fillStyle=((i/112+j/112)%2)?'#38564d':'#355149';ctx.fillRect(i,j,108,108)}
    // faint arena lanes and boundary
    ctx.strokeStyle='#c2dfbd18';ctx.lineWidth=3;for(let i=0;i<arena.w;i+=70){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,arena.h);ctx.stroke()}for(let j=0;j<arena.h;j+=70){ctx.beginPath();ctx.moveTo(0,j);ctx.lineTo(arena.w,j);ctx.stroke()}ctx.strokeStyle='#d5f17d';ctx.lineWidth=8;ctx.strokeRect(4,4,arena.w-8,arena.h-8);
    walls.forEach(q=>{box(q.x+5,q.y+9,q.w,q.h,'#1d3331',12);gradient(q.x,q.y,q.w,q.h,'#738c83','#526b67',12);ctx.strokeStyle='#9bb3a5';ctx.lineWidth=3;round(q.x,q.y,q.w,q.h,12);ctx.stroke();ctx.fillStyle='#485f59';for(let k=0;k<Math.floor(q.w/36);k++){ctx.fillRect(q.x+18+k*36,q.y+q.h*.48,17,5)}});
    bushes.forEach(b=>{ctx.fillStyle='#1f463a';ctx.beginPath();ctx.arc(b.x+3,b.y+5,b.r+4,0,7);ctx.fill();for(let i=0;i<8;i++){let a=i*Math.PI/4;ctx.fillStyle=i%2?'#61945b':'#77a864';ctx.beginPath();ctx.arc(b.x+Math.cos(a)*b.r*.47,b.y+Math.sin(a)*b.r*.44,b.r*.42,0,7);ctx.fill()}ctx.fillStyle='#c3e883';ctx.globalAlpha=.5;ctx.beginPath();ctx.arc(b.x-6,b.y-7,4,0,7);ctx.fill();ctx.globalAlpha=1});
    crates.forEach(c=>{if(c.hp<=0)return;box(c.x-25,c.y-22,50,45,'#634c3c',10,'#d7ad71');ctx.strokeStyle='#e6c58d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(c.x-18,c.y-14);ctx.lineTo(c.x+18,c.y+14);ctx.moveTo(c.x+18,c.y-14);ctx.lineTo(c.x-18,c.y+14);ctx.stroke();box(c.x-20,c.y-28,40,9,'#f1cb85',5);text('✦',c.x,c.y,13,'#fff0c1',800,'center')});
    if(portal){ctx.save();ctx.translate(portal.x,portal.y);let pulse=1+Math.sin(performance.now()*.005)*.08;ctx.scale(pulse,pulse);ctx.shadowBlur=34;ctx.shadowColor='#69f2d5';ctx.strokeStyle='#75f4d8';ctx.lineWidth=9;ctx.beginPath();ctx.ellipse(0,0,48,67,0,0,7);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#d7fff5';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,29,53,0,0,7);ctx.stroke();for(let i=0;i<7;i++){let a=performance.now()*.001+i*Math.PI*2/7;ctx.fillStyle='#c9fff1';ctx.beginPath();ctx.arc(Math.cos(a)*55,Math.sin(a)*69,3,0,7);ctx.fill()}ctx.restore();text('EXTRACCIÓN',portal.x,portal.y-88,13,'#d3fff2',800,'center')}
    loot.forEach(l=>{ctx.save();ctx.translate(l.x,l.y);ctx.rotate(performance.now()*.001);ctx.shadowBlur=12;ctx.shadowColor='#c5f36b';ctx.fillStyle='#c5f36b';ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(9,0);ctx.lineTo(0,11);ctx.lineTo(-9,0);ctx.closePath();ctx.fill();ctx.restore()});
    shots.forEach(s=>{ctx.fillStyle=s.owner==='hero'?'#d9fb83':'#ff8290';ctx.shadowBlur=9;ctx.shadowColor=ctx.fillStyle;ctx.beginPath();ctx.arc(s.x,s.y,5,0,7);ctx.fill();ctx.shadowBlur=0});
    bots.forEach(b=>{if(b.dead)return;ctx.fillStyle='#142333';ctx.beginPath();ctx.ellipse(b.x,b.y+15,24,10,0,0,7);ctx.fill();ctx.fillStyle=b.color;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill();ctx.fillStyle='#ffe1d5';ctx.beginPath();ctx.arc(b.x+6,b.y-4,4,0,7);ctx.fill();ctx.fillStyle='#182437';ctx.beginPath();ctx.arc(b.x+7,b.y-4,2,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(b.x+14,b.y);ctx.lineTo(b.x+27,b.y);ctx.stroke();box(b.x-23,b.y-31,46,6,'#522e3d',3);box(b.x-23,b.y-31,46*Math.max(b.hp,0)/b.maxHp,6,'#ff7781',3)});
    particles.forEach(p=>{ctx.globalAlpha=clamp(p.life/p.max,0,1);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()});ctx.globalAlpha=1;
    if(player.invuln<=0||Math.floor(performance.now()/90)%2===0)shark(player.x,player.y,1,player.angle);
    ctx.restore();
    // match HUD
    box(14,14,174,64,'#141d2be8',16,'#ffffff14');text('☄  '+player.cores,32,39,22,'#d8f278',800);text('NÚCLEOS',34,61,10,'#9aa8b6',800);box(222,27,Math.min(W-440,320),12,'#273248',7);box(222,27,Math.max(3,Math.min(W-440,320)*player.hp/player.maxHp),12,player.hp>35?'#c5f36b':'#ff6977',7);text('♥ '+Math.max(0,Math.ceil(player.hp))+'%',222,56,11,'#d9e1eb',700);
    const timer=Math.max(0,90-elapsed),m=Math.floor(timer/60),s=Math.floor(timer%60);box(W/2-65,15,130,48,'#141d2be8',15,'#ffffff14');text(`${m}:${String(s).padStart(2,'0')}`,W/2,39,20,'#f8f9ff',800,'center');text(portal?'¡ESCAPA!':`PORTAL EN ${Math.max(0,60-Math.floor(elapsed))}s`,W/2,56,9,portal?'#8cf2d7':'#9aa8b6',800,'center');
    box(W-125,16,108,46,'#141d2be8',14,'#ffffff14');text('BOT '+bots.filter(b=>!b.dead).length,W-71,39,13,'#ff9b9f',800,'center');
    // mobile touch controls, always available for touch devices
    if(W<900){let jy=H-105,jx=89;ctx.globalAlpha=.63;ctx.fillStyle='#131b2b';ctx.beginPath();ctx.arc(jx,jy,56,0,7);ctx.fill();ctx.strokeStyle='#d9e4ed66';ctx.lineWidth=2;ctx.beginPath();ctx.arc(jx,jy,56,0,7);ctx.stroke();let knobX=jx+(joy?joy.dx*34:0),knobY=jy+(joy?joy.dy*34:0);ctx.fillStyle='#c5f36b';ctx.beginPath();ctx.arc(knobX,knobY,22,0,7);ctx.fill();ctx.globalAlpha=1;text('MOVER',jx,jy+75,9,'#dbe1ea',800,'center');
      let bx=W-73,by=H-95;ctx.globalAlpha=.82;ctx.fillStyle='#ff7180';ctx.beginPath();ctx.arc(bx,by,38,0,7);ctx.fill();ctx.globalAlpha=1;text('●',bx,by-2,21,'#fff',800,'center');text('DISPARO',bx,by+54,9,'#e6ecf2',800,'center');ctx.globalAlpha=.82;ctx.fillStyle=player.dashCD<=0?'#c5f36b':'#465263';ctx.beginPath();ctx.arc(W-163,H-83,29,0,7);ctx.fill();ctx.globalAlpha=1;text('ϟ',W-163,H-83,23,'#152033',800,'center');text('MORDISCO',W-163,H-43,8,'#e6ecf2',800,'center');
      buttons.push({id:'touchFire',x:bx-42,y:by-42,w:84,h:84},{id:'touchDash',x:W-198,y:H-118,w:70,h:70});
    }else{text('WASD / FLECHAS  ·  ESPACIO DISPARA  ·  E MORDISCO TURBO',W/2,H-24,11,'#dce4e5bb',700,'center');badge(`MORDISCO ${player.dashCD<=0?'LISTO':'···'}`,W-156,75,136,player.dashCD<=0?'#c5f36b':'#8e9bb2')}
    if(portal&&phase==='playing'){let d=Math.hypot(player.x-portal.x,player.y-portal.y);if(d<72){box(W/2-92,H*.20,184,30,'#10231de8',12);box(W/2-84,H*.20+9,168*Math.min(extract/4,1),12,'#c5f36b',6);text(`ESCAPANDO ${extract.toFixed(1)} / 4s`,W/2,H*.20-9,11,'#e9fff7',800,'center')}}
    if(nearBush(player.x,player.y)){text('INVISIBLE EN ARBUSTO',W/2,H*.27,10,'#c5f36b',800,'center')}
    if(phase!=='playing'){ctx.fillStyle='#07101cbb';ctx.fillRect(0,0,W,H);panel(W/2-190,H/2-135,380,270);text(phase==='won'?'¡ESCAPE PERFECTO!':'¡TE HAN CAZADO!',W/2,H/2-75,25,phase==='won'?'#c5f36b':'#ff8391',800,'center');text(phase==='won'?`Guardaste ${player.cores} núcleos · +${35+player.cores*4} monedas`:`Perdiste ${player.cores} núcleos cósmicos`,W/2,H/2-34,13,'#a8b4c6',600,'center');button('again','Jugar otra vez',W/2-150,H/2+5,300,48,'primary');button('home','Volver al lobby',W/2-150,H/2+65,300,44,'ghost')}
  }
  function activate(id){switch(id){case'play':freshGame(false);break;case'home':mode='home';phase='playing';joy=null;break;case'evolve':mode='evolve';break;case'shop':mode='shop';break;case'friends':mode='friends';break;case'back':mode='home';break;case'evolveNow':{if(save.level>=3){toast('¡Ya alcanzaste el nivel máximo!');break}let cost=save.level===1?8:20;if(save.cores<cost){toast(`Te faltan ${cost-save.cores} núcleos. ¡A la incursión!`);break}save.cores-=cost;save.level++;persist();toast(`¡Evolución desbloqueada! Nivel ${save.level} ✨`);break}case'egg':if(save.coins<100){toast('Necesitas 100 monedas para abrirlo.');break}save.coins-=100;let prize=40+Math.floor(Math.random()*91);save.coins+=prize;persist();toast(`¡Huevo abierto! Sorpresa: ${prize} monedas ✨`);break;case'skin':if(save.skin){toast('Skin dorada equipada ✨');break}if(save.gems<50){toast('Necesitas 50 gemas.');break}save.gems-=50;save.skin=true;persist();toast('¡Skin dorada desbloqueada!');break;case'ad':save.coins+=50;persist();toast('¡Recompensa de prueba! +50 monedas');break;case'create':roomCode=Array.from({length:4},()=>String.fromCharCode(65+Math.floor(Math.random()*26))).join('');toast(`Sala ${roomCode} creada · comparte el código`);break;case'join':{let entered=prompt('Introduce el código de sala de 4 letras:');if(entered&&entered.trim().length===4){roomCode=entered.trim().toUpperCase();toast(`Código ${roomCode} aceptado · bots completan el equipo`)}else if(entered!==null)toast('El código debe tener 4 letras.');break}case'startRoom':freshGame(true);toast('¡Tu escuadrón está listo!');break;case'again':freshGame(roomGame);break;case'touchFire':fireHeld=true;break;case'touchDash':dash();break}}
  canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    if(mode==='game'){if(phase!=='playing'){for(let i=buttons.length-1;i>=0;i--){let b=buttons[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){activate(b.id);return}}return}
      if(W<900){if(x<W*.39&&y>H*.58){joy={id:e.pointerId,x0:x,y0:y,dx:0,dy:0};return}if(x>W*.78&&y>H*.72){fireHeld=true;return}if(x>W*.42&&y>H*.72){dash();return}}
      else{fireHeld=true;const worldX=player.x+(x-W/2)/clamp(Math.min(W/900,H/650),.66,1.12),worldY=player.y+(y-H/2)/clamp(Math.min(W/900,H/650),.66,1.12);player.angle=Math.atan2(worldY-player.y,worldX-player.x);return}return;
    }
    for(let i=buttons.length-1;i>=0;i--){const b=buttons[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){activate(b.id);return}}
  });
  canvas.addEventListener('pointermove',e=>{if(joy&&joy.id===e.pointerId){const r=canvas.getBoundingClientRect(),dx=e.clientX-r.left-joy.x0,dy=e.clientY-r.top-joy.y0,mag=Math.hypot(dx,dy),scale=mag>42?42/mag:1;joy.dx=dx*scale/42;joy.dy=dy*scale/42}});
  function releasePointer(e){if(joy&&joy.id===e.pointerId)joy=null;fireHeld=false}
  canvas.addEventListener('pointerup',releasePointer);canvas.addEventListener('pointercancel',releasePointer);
  addEventListener('keydown',e=>{let k=e.key.toLowerCase();keys[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(k==='e'||k==='k')dash()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);addEventListener('blur',()=>{fireHeld=false;joy=null;Object.keys(keys).forEach(k=>keys[k]=false)});
  let last=performance.now();function frame(now){let dt=Math.min(.04,(now-last)/1000);last=now;if(mode==='game'){updateGame(dt);drawGame()}else if(mode==='evolve')drawEvolve();else if(mode==='shop')drawShop();else if(mode==='friends')drawFriends();else drawHome();requestAnimationFrame(frame)}requestAnimationFrame(frame);
})();
