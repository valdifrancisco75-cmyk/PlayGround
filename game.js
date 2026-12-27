(() => {
  const canvas = document.querySelector('#game'), ctx = canvas.getContext('2d');
  const toastNode = document.querySelector('#toast');
  let W=innerWidth,H=innerHeight,DPR=1, mode='home', previousMode='home', buttons=[], toastTimer, pressedButton=null, pressedUntil=0;
  const storeKey='chibi-raid-save-v1';
  let save={coins:240,gems:80,cores:0,level:1,skin:false,wins:0,battleXp:0,battleVip:false,battleClaimed:[],losses:0,rivalWins:0,ownedSkins:['Azul'],fishCollection:[],autoAim:true,daily:null};
  try { save={...save,...JSON.parse(localStorage.getItem(storeKey)||'{}')}; } catch {}
  const persist=()=>{try{localStorage.setItem(storeKey,JSON.stringify(save))}catch{}};
  const rand=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const round=(x,y,w,h,r=14)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
  function fit(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.setTransform(1,0,0,1,0,0);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0)}
  addEventListener('resize',fit);fit();
  function text(s,x,y,size=16,color='#f7f8fc',weight=600,align='left'){ctx.fillStyle=color;ctx.font=`${weight} ${size}px "DM Sans", sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
  function box(x,y,w,h,color,r=14,stroke=null){round(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}}
  function gradient(x,y,w,h,c1,c2,r=14){round(x,y,w,h,r);ctx.fillStyle=c1;ctx.fill();ctx.save();ctx.globalAlpha=.38;ctx.fillStyle=c2;ctx.beginPath();ctx.moveTo(x+w*.18,y+h);ctx.lineTo(x+w,y+h*.12);ctx.lineTo(x+w,y+h);ctx.closePath();ctx.fill();ctx.restore()}
  function button(id,label,x,y,w,h,kind='primary',sub=''){buttons.push({id,x,y,w,h});const now=performance.now(),pressed=pressedButton===id&&now<pressedUntil;const py=pressed?2:0;let fill=kind==='primary'?'#c5f36b':kind==='danger'?'#ff6c78':kind==='ghost'?'#20283a':'#303a50';box(x,y+3,w,h,kind==='primary'?'#78963d':'#0a0f1b',14);box(x,y+py,w,h,fill,14,kind==='ghost'?'#ffffff19':null);text(label,x+w/2,y+py+h/2-(sub?6:0),Math.min(17,h*.27),kind==='primary'?'#172018':'#f7f8fc',800,'center');if(sub)text(sub,x+w/2,y+py+h/2+13,11,'#627044',700,'center')}
  function panel(x,y,w,h){box(x,y,w,h,'#171e2eee',22,'#ffffff12')}
  function badge(label,x,y,w,color='#c5f36b'){box(x,y,w,28,'#ffffff0d',14,'#ffffff18');text(label,x+w/2,y+14,12,color,800,'center')}
  function toast(msg){toastNode.textContent=msg;toastNode.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastNode.classList.remove('show'),2100)}
  function bg(){ctx.fillStyle='#17183e';ctx.fillRect(0,0,W,H);ctx.fillStyle='#252372';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W*.68,0);ctx.lineTo(W*.38,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();ctx.fillStyle='#3a2c88';ctx.beginPath();ctx.moveTo(W*.68,0);ctx.lineTo(W,0);ctx.lineTo(W,H);ctx.lineTo(W*.38,H);ctx.closePath();ctx.fill();ctx.globalAlpha=.16;ctx.fillStyle='#7de3ff';for(let i=0;i<18;i++){let x=(i*277)%W,y=(i*139+58)%H;ctx.beginPath();ctx.arc(x,y,2+(i%4),0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1}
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
  function backButton(){button('back','ATRÁS · Menú',24,22,146,44,'ghost')}
  let selectedMode='survival',gacha=null,gachaDrag=false,gachaRot=0,gachaLastX=0;
  const gachaTable=[
    {name:'Común',weight:48,color:'#9fb1c8',fish:[
      {id:'com-azul',name:'Tiburón Azul',damage:26,speed:210,color:'#54c9dd',accent:'#82e5ee',pattern:'simple'},
      {id:'com-dardo',name:'Pez Dardo',damage:28,speed:218,color:'#77a7c7',accent:'#c5f36b',pattern:'rayas'},
      {id:'com-cangrejo',name:'Cangrejo Marino',damage:30,speed:202,color:'#89a8bb',accent:'#ff9e78',pattern:'pinzas'}
    ]},
    {name:'Raro',weight:28,color:'#59b8e8',fish:[
      {id:'rar-coral',name:'Tiburón Coral',damage:34,speed:224,color:'#51d9da',accent:'#ff7180',pattern:'coral'},
      {id:'rar-espada',name:'Pez Espada',damage:38,speed:228,color:'#61b8ec',accent:'#d9f2ff',pattern:'espada'},
      {id:'rar-globo',name:'Pez Globo',damage:36,speed:220,color:'#79dbc8',accent:'#d8ef73',pattern:'espinas'}
    ]},
    {name:'Épico',weight:13,color:'#b87cff',fish:[
      {id:'epi-sharkstar',name:'SHARKSTAR',damage:44,speed:238,color:'#a77cff',accent:'#ffd266',pattern:'estrellas'},
      {id:'epi-neon',name:'Tiburón Neón',damage:46,speed:242,color:'#7a64d8',accent:'#39f7cf',pattern:'neon'},
      {id:'epi-mantarraya',name:'Mantarraya Lunar',damage:42,speed:246,color:'#9c83ff',accent:'#d7d9ff',pattern:'luna'}
    ]},
    {name:'Legendario',weight:7,color:'#ffb45c',fish:[
      {id:'leg-rey',name:'Rey de las Profundidades',damage:54,speed:252,color:'#e9a84f',accent:'#ffe69a',pattern:'corona'},
      {id:'leg-dragon',name:'Dragón Marino',damage:58,speed:258,color:'#d96d54',accent:'#f7c86d',pattern:'escalas'},
      {id:'leg-triton',name:'Tritón Dorado',damage:56,speed:255,color:'#f2bd62',accent:'#72dce8',pattern:'tridente'}
    ]},
    {name:'Mítico',weight:3,color:'#ff668d',fish:[
      {id:'mit-fenix',name:'Fénix Abisal',damage:68,speed:268,color:'#d94e78',accent:'#ffb35c',pattern:'llamas'},
      {id:'mit-kraken',name:'Kraken Bebé',damage:72,speed:262,color:'#9a57c9',accent:'#ef82ad',pattern:'tentáculos'},
      {id:'mit-sirena',name:'Sirena Cósmica',damage:70,speed:266,color:'#c860a2',accent:'#80ebd8',pattern:'sirena'}
    ]},
    {name:'Celestial',weight:1,color:'#77f4d4',fish:[
      {id:'cel-primordial',name:'Pez Estelar Primordial',damage:86,speed:282,color:'#64d8c5',accent:'#fff4a8',pattern:'celeste'},
      {id:'cel-aurora',name:'Dragón Aurora',damage:92,speed:276,color:'#76cfe3',accent:'#ee98ff',pattern:'aurora'},
      {id:'cel-oraculo',name:'Oráculo Marino',damage:89,speed:290,color:'#87e8bf',accent:'#fff7cc',pattern:'oraculo'}
    ]}
  ];
  let audioContext=null;
  function initAudio(){try{if(!audioContext)audioContext=new(window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume()}catch{}}
  function gachaTone(type='spin'){initAudio();if(!audioContext)return;const now=audioContext.currentTime,gain=audioContext.createGain();gain.connect(audioContext.destination);
    const soundTable={spin:[180,220,270],common:[261.63,329.63,392],rare:[293.66,392,523.25],epic:[349.23,466.16,698.46],legendary:[220,440,659.25,880],mythic:[196,392,587.33,784,1174.66],celestial:[220,440,880,1320,1760],reveal:[392,523.25,659.25,783.99]};
    const notes=soundTable[type]||soundTable.spin;
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(type==='spin'?0.38:0.82,now+.025);gain.gain.exponentialRampToValueAtTime(.0001,now+(type==='spin'?1.1:2.35));
    notes.forEach((freq,i)=>{const osc=audioContext.createOscillator(),env=audioContext.createGain(),delay=i*(type==='spin'?0.09:0.12);osc.type=type==='celestial'||type==='mythic'||type==='legendary'||type==='reveal'?'sine':'triangle';osc.frequency.setValueAtTime(freq,now+delay);if(type==='celestial'||type==='mythic'){osc.detune.setValueAtTime(i%2?7:-7,now+delay)}env.gain.setValueAtTime(.0001,now+delay);env.gain.exponentialRampToValueAtTime(type==='spin'?0.045:0.12,now+delay+.018);env.gain.exponentialRampToValueAtTime(.0001,now+delay+(type==='spin'?0.25:0.75));osc.connect(env);env.connect(gain);osc.start(now+delay);osc.stop(now+delay+(type==='spin'?0.28:0.78))});
    if(type==='celestial'||type==='mythic'||type==='legendary'||type==='epic'){const shimmer=audioContext.createOscillator(),shimmerGain=audioContext.createGain();shimmer.type='sine';shimmer.frequency.setValueAtTime(type==='celestial'?1760:type==='mythic'?1174.66:type==='legendary'?880:698.46,now);shimmerGain.gain.setValueAtTime(.0001,now);shimmerGain.gain.exponentialRampToValueAtTime(.055,now+.18);shimmerGain.gain.exponentialRampToValueAtTime(.0001,now+1.8);shimmer.connect(shimmerGain);shimmerGain.connect(gain);shimmer.start(now+.12);shimmer.stop(now+1.9)}
  }
  const musicThemes={
    home:{bpm:82,root:220,scale:[0,3,5,7,10],color:0},friends:{bpm:88,root:196,scale:[0,3,5,7,10],color:1},
    shop:{bpm:92,root:247,scale:[0,2,4,7,9],color:2},evolve:{bpm:78,root:174.61,scale:[0,3,5,7,10],color:3},
    battlePass:{bpm:96,root:220,scale:[0,2,4,7,9],color:4},missions:{bpm:86,root:196,scale:[0,2,5,7,9],color:5},
    gacha:{bpm:104,root:261.63,scale:[0,2,4,7,11],color:6},game:{bpm:108,root:164.81,scale:[0,3,5,7,10],color:7},
    won:{bpm:92,root:220,scale:[0,2,4,7,9],color:8},lost:{bpm:72,root:146.83,scale:[0,3,5,6,10],color:9}
  };
  let musicTrack=null,musicSceneKey='',musicEventAt=0,ambientPulse=0;
  function musicVoice(track,freq,start,duration,volume,wave='sine'){
    const osc=audioContext.createOscillator(),env=audioContext.createGain();
    osc.type=wave;osc.frequency.setValueAtTime(freq,start);env.gain.setValueAtTime(.0001,start);
    env.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),start+.035);
    env.gain.exponentialRampToValueAtTime(.0001,start+duration);osc.connect(env);env.connect(track.bus);
    osc.start(start);osc.stop(start+duration+.03);
  }
  function musicBeat(track,at){
    const theme=track.theme,step=track.step%8,root=theme.root;
    const combat=track.key==='game',intense=combat&&(bossWave||wave>=3);
    if(combat){
      if(step%2===0)musicVoice(track,root/2,at,.24,intense?.065:.052,'triangle');
      if(step===0||step===4){const chord=[0,theme.color%2?7:5,12];chord.forEach((n,i)=>musicVoice(track,root*Math.pow(2,n/12),at,.82,i===0?(intense?.045:.032):(intense?.018:.012),'sawtooth'))}
      if(step===2||step===6){const idx=(step+theme.color)%theme.scale.length;musicVoice(track,root*Math.pow(2,(12+theme.scale[idx])/12),at,.38,intense?.038:.028,'square')}
      if(step===1||step===3||step===5||step===7)musicVoice(track,root*2*Math.pow(2,theme.scale[(step+theme.color)%theme.scale.length]/12),at,.12,intense?.020:.014,'triangle')
    }else{
      if(step%2===0)musicVoice(track,root/2,at,.28,.035,'triangle');
      if(step===0||step===4){const chord=[0,theme.color%2?7:5,12];chord.forEach((n,i)=>musicVoice(track,root*Math.pow(2,n/12),at,.72,i===0?.018:.009,'sine'))}
      if(step===2||step===6){const idx=(step+theme.color)%theme.scale.length;musicVoice(track,root*Math.pow(2,(12+theme.scale[idx])/12),at,.34,.018,'sine')}
    }
    if(track.pendingEvent){const event=track.pendingEvent;track.pendingEvent='';const tones={shot:1,hit:3,dash:5,kill:7,core:9,wave:12,boss:16,win:19,loss:2};const semitones=tones[event]||4;musicVoice(track,root*Math.pow(2,semitones/12),at,.22,event==='shot'? .025:.055,event==='hit'?'triangle':'sine');if(event==='boss'||event==='wave'||event==='win')musicVoice(track,root*2,at+.08,.45,.04,'sine')}
    track.step++;track.nextBeat=at+(60/theme.bpm)*(combat&&intense?.92:1);
  }
  function startMusicTrack(key){
    if(!audioContext)return;const theme=musicThemes[key]||musicThemes.home;
    const bus=audioContext.createGain();bus.gain.setValueAtTime(.0001,audioContext.currentTime);bus.connect(audioContext.destination);
    const track={key,theme,bus,step:0,nextBeat:audioContext.currentTime+.06,pendingEvent:'',timer:null};
    track.timer=setInterval(()=>{if(!audioContext||audioContext.state!=='running')return;const horizon=audioContext.currentTime+.12;while(track.nextBeat<horizon)musicBeat(track,track.nextBeat)},90);
    const sceneVolume=key==='game'?0.38:0.13;
    const now=audioContext.currentTime;bus.gain.setTargetAtTime(sceneVolume,now,.38);
    const old=musicTrack;musicTrack=track;musicSceneKey=key;
    if(old){old.bus.gain.cancelScheduledValues(now);old.bus.gain.setTargetAtTime(.0001,now,.38);setTimeout(()=>{clearInterval(old.timer);try{old.bus.disconnect()}catch{}},1900)}
  }
  function syncMusicScene(){
    if(!audioContext)return;let key=mode;
    if(mode==='game')key=phase==='won'?'won':phase==='lost'?'lost':'game';
    if(key==='home'||musicThemes[key]){if(key!==musicSceneKey)startMusicTrack(key);if(key==='game'&&musicTrack?.key==='game'){
      const nearby=mode==='game'?bots.filter(b=>!b.dead&&Math.hypot(b.x-player.x,b.y-player.y)<470).length:0;
      const intensity=clamp((nearby/Math.max(1,bots.length))*1.15+(bossWave?.45:0)+wave*.018,0,1);
      const bpm=phase!=='playing'?musicThemes[phase]?.bpm:bossWave?132:Math.round(108+intensity*18+Math.max(0,wave-1)*1.2);
      musicTrack.theme.bpm=Math.min(bpm,132);
      const targetVolume=bossWave?.43:Math.min(.38,.26+intensity*.12);
      musicTrack.bus.gain.setTargetAtTime(targetVolume,audioContext.currentTime,.55);
      ambientPulse+=(.016*(1+intensity*1.8));
    }}
  }
  function musicEvent(name){if(!audioContext||!musicTrack)return;const now=performance.now();if(now-musicEventAt<90)return;musicEventAt=now;musicTrack.pendingEvent=name}
  let gachaSpinTimer=0;
  let audioMaster=null;
  function initAudio(){
    if(!audioContext){
      const AudioCtx=window.AudioContext||window.webkitAudioContext;
      if(!AudioCtx)return;
      audioContext=new AudioCtx();
      audioMaster=audioContext.createGain();
      audioMaster.gain.value=.8;
      audioMaster.connect(audioContext.destination);
    }
    if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
  }
  function audioGesture(){initAudio();syncMusicScene()}
  addEventListener('pointerdown',audioGesture,{passive:true});
  addEventListener('keydown',audioGesture,{passive:true});
  addEventListener('visibilitychange',()=>{if(document.hidden)return;initAudio();syncMusicScene()});
  function rollGacha(){let roll=Math.random()*gachaTable.reduce((sum,r)=>sum+r.weight,0);let category=gachaTable[0];for(const r of gachaTable){if(roll<r.weight){category=r;break}roll-=r.weight}const fish=category.fish[Math.floor(Math.random()*category.fish.length)];return {category,fish}}
  function getEquippedFish(){const id=save.equippedFish;for(const category of gachaTable){const fish=category.fish.find(f=>f.id===id);if(fish)return {category,fish}}return null}
  function drawFishPattern(fish,x,y,scale){if(!fish)return;ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.globalAlpha=.9;ctx.fillStyle=fish.accent;const pattern=fish.pattern;
    if(pattern==='rayas'||pattern==='espada'||pattern==='neon'){for(let i=-12;i<=12;i+=8){ctx.fillRect(i,-17,3,34)}}
    else if(pattern==='espinas'||pattern==='escalas'||pattern==='llamas'||pattern==='tentáculos'||pattern==='aurora'){for(let i=0;i<12;i++){let a=i*Math.PI/6,t=i%2?2.5:5;ctx.beginPath();ctx.arc(Math.cos(a)*20,Math.sin(a)*18,t,0,Math.PI*2);ctx.fill()}}
    else if(pattern==='coral'||pattern==='tridente'||pattern==='sirena'){ctx.strokeStyle=fish.accent;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-8,-18);ctx.lineTo(-8,-30);ctx.lineTo(-16,-36);ctx.moveTo(-8,-30);ctx.lineTo(0,-38);ctx.stroke()}
    else if(pattern==='estrellas'||pattern==='luna'||pattern==='celeste'||pattern==='oraculo'){for(let i=0;i<5;i++){let a=i*Math.PI*2/5,px=Math.cos(a)*15,py=Math.sin(a)*12;ctx.beginPath();ctx.moveTo(px,py-5);ctx.lineTo(px+2,py-1);ctx.lineTo(px+6,py);ctx.lineTo(px+2,py+2);ctx.lineTo(px,py+6);ctx.lineTo(px-2,py+2);ctx.lineTo(px-6,py);ctx.lineTo(px-2,py-1);ctx.closePath();ctx.fill()}}
    else if(pattern==='corona'||pattern==='pinzas'){ctx.fillRect(-10,-29,20,5);ctx.beginPath();ctx.moveTo(-10,-29);ctx.lineTo(-10,-36);ctx.lineTo(-5,-31);ctx.lineTo(0,-38);ctx.lineTo(5,-31);ctx.lineTo(10,-36);ctx.lineTo(10,-29);ctx.fill()}
    else {ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill()}
    ctx.restore()
  }
  function renderFish(x,y,scale,angle,variant,particles=true){
    const now=performance.now(), isMobile=W<720, t=now*.0032;
    const swim=Math.sin(t), tailStroke=Math.sin(t*.78)*.55;
    const tailY=swim*4.8, tailTip=swim*13.5, idle=Math.sin(now*.002)*.018;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle+idle);ctx.scale(scale,scale);
    // Cola segmentada con contorno grueso tipo cel-shading.
    ctx.fillStyle=variant?.accent||'#82e5ee';ctx.strokeStyle='#17213a';ctx.lineWidth=2.2;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-20,-4);
    ctx.bezierCurveTo(-26,-7+tailY*.35,-31,-5+tailY*.7,-35,-2+tailY);
    ctx.quadraticCurveTo(-39,-10+tailTip,-43,-13+tailTip*.45);
    ctx.quadraticCurveTo(-35,-2+tailStroke*3,-42,12+tailTip);
    ctx.quadraticCurveTo(-36,9+tailTip*.25,-33,6+tailY*.7);
    ctx.bezierCurveTo(-29,8+tailY*.35,-24,6,-20,4);ctx.closePath();ctx.fill();ctx.stroke();
    // Cuerpo facetado con tres planos de color y borde oscuro.
    ctx.fillStyle=variant?.color||'#54c9dd';ctx.beginPath();ctx.moveTo(-23,0);ctx.lineTo(-16,-17);ctx.lineTo(7,-20);ctx.lineTo(25,-5);ctx.lineTo(28,3);ctx.lineTo(16,17);ctx.lineTo(-12,19);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff5c8';ctx.globalAlpha=.72;ctx.beginPath();ctx.moveTo(-15,-14);ctx.lineTo(7,-18);ctx.lineTo(20,-7);ctx.lineTo(3,-7);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
    // Aletas laterales y dorsal con oscilación ligera.
    ctx.fillStyle=variant?.accent||'#82e5ee';ctx.beginPath();ctx.moveTo(-6,-15);
    ctx.quadraticCurveTo(-2,-29+swim*2,8,-27);ctx.quadraticCurveTo(11,-18,9,-15);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(1,15);ctx.quadraticCurveTo(-5,28+tail*5,-14,22);
    ctx.quadraticCurveTo(-10,16,-3,12);ctx.closePath();ctx.fill();
    // Banda ventral y ojo, pocos trazos por instancia.
    ctx.fillStyle='#d5fbf4';ctx.beginPath();ctx.ellipse(7,8,17,8,-.12,0,Math.PI);ctx.fill();
    ctx.fillStyle='#172139';ctx.beginPath();ctx.arc(15,-6,3,0,Math.PI*2);ctx.fill();
    ctx.restore();
    drawFishPattern(variant,x,y,scale);
    // Partículas limitadas en móvil: 4 normalmente, 10 solo en escenas grandes.
    if(particles&&variant){const count=isMobile?4:10;ctx.save();ctx.translate(x,y);ctx.globalAlpha=.48;
      ctx.fillStyle=variant.accent;for(let i=0;i<count;i++){const a=i*Math.PI*2/count+t*.05,r=32+i%3*7;
        ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r,isMobile?1.2:1.6,0,Math.PI*2);ctx.fill()}ctx.restore()}
  }
  function gachaSpinTick(){if(gacha?.phase==='spin'&&performance.now()-gacha.lastTone>120){gacha.lastTone=performance.now();gachaTone('spin')}}
  function drawHome(){buttons=[];bg();
    const mobile=W<720,left=mobile?24:Math.max(48,W*.09),titleY=mobile?H*.16:H*.25,hx=mobile?W*.5:W*.72,hy=mobile?H*.43:H*.51,hs=mobile?1.18:1.7;
    text('CHIBI  RAID',left,titleY,17,'#c5f36b',800);text('COOPERATIVO ONLINE',left,titleY+40,Math.min(42,W*.052),'#f8f9ff',800);text('Defiende la base contra oleadas infinitas.',left,titleY+77,mobile?13:16,'#9ba8bd',600);
    ctx.fillStyle='#c5f36b12';ctx.beginPath();ctx.ellipse(hx,hy+20,hs*70,hs*50,0,0,Math.PI*2);ctx.fill();const equipped=getEquippedFish();equipped?renderFish(hx,hy,hs,Math.sin(performance.now()*.001)*.06,equipped.fish,true):shark(hx,hy,hs,0);text(equipped?.fish.name||'TIBURÓN AZUL',hx,hy+hs*48,12,equipped?.fish.accent||'#c5f36b',800,'center');
    const bw=mobile?Math.min(280,W-48):Math.min(380,W*.36),bx=mobile?(W-bw)/2:left,by=mobile?H*.62:titleY+132;badge('EQUIPO DE HASTA 4 · JEFE CADA 5 OLEADAS',bx,by,bw,'#c5f36b');button('play','⚡  JUGAR ONLINE',bx,by+49,bw,56,'primary','SUPERVIVENCIA SIN FIN');button('equip','🐟  EQUIPAR PEZ',bx,by+118,bw,48,'ghost');
    const trioY=by+178,triW=(bw-20)/3;button('battlePass','◈  PASE',bx,trioY,triW,44,'ghost');button('missions','✓  MISIONES',bx+triW+10,trioY,triW,44,'ghost');button('autoAim',`◎  APUNTADO ${save.autoAim?'ON':'OFF'}`,bx+(triW+10)*2,trioY,triW,44,'ghost');
    text('WASD / joystick para moverte · apunta para atacar',W/2,H-32,11,'#7d8ba1',600,'center');
  }
  function drawEvolve(){buttons=[];bg();currency();backButton();header('Evoluciona tu tiburón','Cada nivel aumenta su tamaño, energía y poder de mordisco.');
    const mobile=W<700,cx=mobile?W/2:W*.35,cy=mobile?H*.37:H*.53,sc=mobile?.98:1.55;const equipped=getEquippedFish();equipped?renderFish(cx,cy,sc,0,equipped.fish,true):shark(cx,cy,sc,0);
    const x=mobile?24:W*.57,y=mobile?H*.54:H*.24,w=mobile?W-48:Math.min(450,W*.36);panel(x,y,w,mobile?H*.40:390);
    text('RUTA DE EVOLUCIÓN',x+24,y+31,11,'#8e9bb2',800);text(`NIVEL ${save.level}`,x+24,y+70,29,'#f8f9ff',800);badge(save.level>=3?'NIVEL MÁXIMO':'SIGUIENTE: NIVEL '+(save.level+1),x+24,y+91,w-48,save.level>=3?'#c5f36b':'#82e5ee');
    text('PODER DE ATAQUE',x+24,y+146,11,'#8290a8',700);text(`${100+save.level*25}%`,x+w-24,y+146,14,'#f8f9fc',800,'right');box(x+24,y+162,w-48,8,'#2a3447',4);box(x+24,y+162,(w-48)*Math.min(save.level/3,1),8,'#c5f36b',4);
    const cost=save.level===1?8:save.level===2?20:0;text(save.level>=3?'¡Tu tiburón está al máximo!':`Coste de evolución: ${cost} núcleos`,x+24,y+203,14,'#aab5c7',600);
    text(`Tienes ${save.cores} núcleos guardados`,x+24,y+232,12,'#74829a',500);
    button('evolveNow',save.level>=3?'Nivel máximo':'Evolucionar  ↗',x+24,y+(mobile?H*.28:270),w-48,48,save.level>=3?'ghost':'primary');
    text('Los núcleos se guardan al superar oleadas; se pierden al caer.',x+24,y+(mobile?H*.36:345),11,'#697790',500);
  }
  function drawShop(){buttons=[];bg();currency();backButton();header('Tienda','Cosméticos y sorpresas para tu supervivencia.');const mobile=W<720;const gap=16,cw=mobile?W-48:Math.min(260,(W-100)/4),ch=mobile?116:330,total=mobile?ch*4+gap*3:cw*4+gap*3,startX=mobile?24:(W-total)/2,startY=mobile?H*.19:H*.29;
    const cards=[['HUEVO MISTERIOSO','Una sorpresa cósmica.','🥚','100 monedas','egg','#f3c35c'],['SKIN DORADA','Brilla en la arena.','✦','50 gemas','skin','#a991ff'],['ANUNCIO DE APOYO','Recompensa gratuita.','▶','Ver anuncio · +50','ad','#77d8d6']];
    cards.forEach((c,i)=>{let x=mobile?startX:startX+i*(cw+gap),y=mobile?startY+i*(ch+gap):startY;panel(x,y,cw,ch);if(mobile){text(c[2],x+34,y+ch/2,36,c[5],800,'center');text(c[0],x+65,y+27,13,'#f8f9fc',800);text(c[1],x+65,y+50,11,'#8390a6',500);button(c[4],c[3],x+cw-132,y+ch/2-20,116,40,c[4]==='ad'?'primary':'ghost')}else{text(c[2],x+cw/2,y+80,48,c[5],800,'center');text(c[0],x+cw/2,y+143,15,'#f8f9fc',800,'center');text(c[1],x+cw/2,y+169,12,'#8390a6',500,'center');button(c[4],c[3],x+24,y+ch-76,cw-48,48,c[4]==='ad'?'primary':'ghost')}});
    if(!mobile)text('Los objetos cosméticos son solo visuales y no dan ventaja.',W/2,H*.83,12,'#75829a',500,'center');
  }
  function drawGacha(){buttons=[];bg();currency();backButton();header('Huevo misterioso','La ruleta revela tu pez según su rareza. Arrastra para inspeccionar el premio.');
    const mobile=W<700,cx=W/2,cy=mobile?H*.43:H*.48,spin=gacha?.phase==='spin',elapsedSpin=gacha?performance.now()-gacha.start:0;
    panel(cx-(mobile?W*.44:310),cy-(mobile?170:220),mobile?W*.88:620,mobile?340:440);
    if(spin){const duration=3600,progress=clamp(elapsedSpin/duration,0,1),angle=elapsedSpin*.018*(1-progress*.92),labels=gachaTable.map(r=>r.name.toUpperCase());
      gachaSpinTick();ctx.save();ctx.translate(cx,cy-24);ctx.rotate(angle);for(let i=0;i<12;i++){const a=i*Math.PI/6,r=gachaTable[i%gachaTable.length];ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,mobile?105:150,a,a+Math.PI/6);ctx.closePath();ctx.fillStyle=i%2?'#293650':'#35435c';ctx.fill();ctx.strokeStyle=r.color+'55';ctx.stroke();ctx.save();ctx.rotate(a+Math.PI/12);text(labels[i%labels.length],mobile?72:104,0,mobile?8:10,r.color,800,'center');ctx.restore()}ctx.restore();ctx.fillStyle='#c5f36b';ctx.beginPath();ctx.moveTo(cx,cy-142);ctx.lineTo(cx-12,cy-163);ctx.lineTo(cx+12,cy-163);ctx.closePath();ctx.fill();text('ABRIENDO HUEVO…',cx,cy+112,13,'#c5f36b',800,'center');
      if(elapsedSpin>=duration){gacha.phase='reveal';gacha.start=performance.now();save.coins+=60;save.battleXp+=20;save.fishCollection=save.fishCollection||[];if(!save.fishCollection.includes(gacha.fish.id))save.fishCollection.push(gacha.fish.id);save.equippedFish=gacha.fish.id;grantPassRewards();persist();const revealSound={Común:'common',Raro:'rare','Épico':'epic',Legendario:'legendary',Mítico:'mythic',Celestial:'celestial'}[gacha.category.name]||'reveal';gachaTone(revealSound);}
    }else if(gacha){const result=gacha.category||gachaTable[0],rarity=result.name,fish=gacha.fish||gachaTable[0].fish[0],spinAngle=gachaRot+Math.sin(performance.now()*.001)*.08;ctx.save();ctx.translate(cx,cy-23);ctx.rotate(spinAngle);const squash=.42+Math.abs(Math.cos(spinAngle))*.58;ctx.scale(squash,1);ctx.fillStyle=result.color+'22';ctx.beginPath();ctx.ellipse(0,0,106,106,0,0,7);ctx.fill();renderFish(0,0,2.15,0,fish,true);ctx.restore();text(fish.name,cx,cy+111,rarity==='Celestial'||rarity==='Mítico'?21:23,result.color,800,'center');text(`${rarity} · Daño ${fish.damage} · Velocidad ${fish.speed}`,cx,cy+139,12,'#aab6c9',600,'center');text('+60 monedas · +20 XP de pase',cx,cy+158,11,'#7f8da4',600,'center');badge(rarity.toUpperCase(),cx-70,cy-174,140,result.color);button('gachaDone','¡Genial!',cx-115,cy+170,230,46,'primary');text('Arrastra aquí para girar el premio',cx,cy-195,11,'#7f8da4',600,'center')}
  }
  function drawBattlePass(){buttons=[];bg();currency();backButton();header('Pase de Batalla','Juega partidas para ganar XP y desbloquear recompensas de temporada.');
    const mobile=W<700,w=mobile?W-40:Math.min(760,W-80),x=(W-w)/2,y=mobile?H*.18:H*.22,h=mobile?H*.68:430;panel(x,y,w,h);
    const xp=save.battleXp||0,level=Math.floor(xp/100)+1,progress=(xp%100)/100;
    box(x+18,y+18,w-36,58,'#2a3041',15,'#ffffff12');text('TEMPORADA 01',x+34,y+40,11,'#c5f36b',800);text(`NIVEL ${level}`,x+34,y+61,20,'#f8f9ff',800);text(`${xp} XP`,x+w-34,y+61,13,'#c3ccda',700,'right');
    box(x+18,y+88,w-36,10,'#20283a',5);box(x+18,y+88,(w-36)*progress,10,'#c5f36b',5);
    const free=[['50 monedas','●'],['Caja común','★'],['20 gemas','✦'],['Skin abisal','◈']],vip=[['100 monedas','◆'],['40 gemas','♦'],['Mítico','◉'],['Dorado','✧']];
    const top=y+116,rowH=mobile?58:68,gap=8,cols=4,colW=(w-36-gap*(cols-1))/cols;
    text('V.I.P.',x+18,top+13,12,'#ffc968',800);text('GRATUITO',x+18,top+rowH+42,12,'#aab7c9',800);
    for(let i=0;i<4;i++){
      const cx=x+18+i*(colW+gap),threshold=(i+1)*100,unlocked=xp>=threshold;
      box(cx,top+22,colW,rowH,unlocked?'#594b2d':'#352b48',12,'#ffc96855');text(threshold+' XP',cx+colW/2,top+39,9,'#efdc9a',800,'center');text(vip[i][1],cx+colW/2,top+68,18,unlocked?'#ffd36a':'#8d7c58',800,'center');text(vip[i][0],cx+colW/2,top+82,Math.min(10,colW*.09),unlocked?'#fff4cf':'#9b9382',700,'center');
      box(cx,top+rowH+52,colW,rowH,'#ffffff09',12,'#ffffff12');text(free[i][1],cx+colW/2,top+rowH+68,18,unlocked?'#c5f36b':'#7e8ba0',800,'center');text(free[i][0],cx+colW/2,top+rowH+82,Math.min(10,colW*.09),unlocked?'#edf7dc':'#9aa7ba',700,'center');
    }
    button('passPlay','Jugar para ganar XP',x+18,y+h-58,w-36,42,'primary');
  }
  function dailyKey(){const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`}
  function ensureDaily(){const key=dailyKey();if(save.daily?.key!==key)save.daily={key,wave:0,cores:0,foes:0,claimed:[]};persist()}
  function drawMissions(){ensureDaily();buttons=[];bg();currency();backButton();header('Misiones diarias','Cumple objetivos y reclama monedas. Se renuevan cada día.');
    const mobile=W<700,w=mobile?W-40:Math.min(620,W-80),x=(W-w)/2,y=mobile?H*.20:H*.24,h=mobile?H*.66:440;panel(x,y,w,h);
    const missions=[['Oleada alcanzada',save.daily.wave,3,40,'wave'],['Núcleos conseguidos',save.daily.cores,5,60,'cores'],['Enemigos derrotados',save.daily.foes,20,80,'foes']];
    missions.forEach((m,i)=>{const ry=y+42+i*(mobile?104:112),done=m[1]>=m[2],claimed=save.daily.claimed.includes(m[4]);box(x+20,ry,w-40,82,'#ffffff09',14,'#ffffff12');text(m[0],x+42,ry+24,13,'#f1f4fa',800);text(`${Math.min(m[1],m[2])} / ${m[2]}`,x+w-42,ry+24,12,'#b9c5d4',700,'right');box(x+42,ry+43,w-84,8,'#293649',4);box(x+42,ry+43,(w-84)*Math.min(m[1]/m[2],1),8,done?'#c5f36b':'#69d18c',4);button(`claim:${m[4]}`,claimed?'RECLAMADA':done?`+${m[3]} MONEDAS`:'BLOQUEADA',x+w-146,ry+27,126,38,claimed?'ghost':done?'primary':'ghost')});
  }
  let roomCode='',netPeer=null,netConnections=[],netHost=false,netReady=false,netStatus='Desconectado',remotePlayers=[],netSnapshot=null,netPulse=0,localNetId='';
  let baseHealth=500,baseMaxHealth=500;

  function netSend(message,except=null){for(const conn of netConnections){if(conn!==except&&conn.open)conn.send(message)}}
  function netPlayerRecord(){return {id:localNetId,x:player?.x||arena.w/2,y:player?.y||arena.h/2,hp:player?.hp??100,maxHp:player?.maxHp??100,lives:player?.lives??3,cores:player?.cores||0,ammo:player?.ammo??40,maxAmmo:player?.maxAmmo||40,angle:player?.angle||0,fish:getEquippedFish()?.fish?.id||'com-azul'}}
  function netSendSnapshot(){if(!netHost||!roomGame||!player)return;netSend({type:'snapshot',players:[netPlayerRecord(),...remotePlayers.map(({id,x,y,hp,maxHp,lives,cores,ammo,maxAmmo,angle,fish})=>({id,x,y,hp,maxHp,lives,cores,ammo,maxAmmo,angle,fish}))],baseHealth,wave,waveState,bots,shots,loot,phase,chat:chatMessages.slice(-30),dailyFoes:save.daily?.foes||0,dailyCores:save.daily?.cores||0,dailyWave:save.daily?.wave||0})}
  function netClientInput(){if(!roomGame||netHost||!netConnections.length||!player)return;const ax=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),ay=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),move=joy&&Math.hypot(joy.dx,joy.dy)>.1?joy:{dx:ax,dy:ay};const dash=dashQueued||dashLatched;dashQueued=false;dashLatched=false;netSend({type:'input',id:localNetId,ax:move.dx||0,ay:move.dy||0,fire:!!(fireHeld||keys[' ']||keys.j),dash,angle:player.angle})}
  function updateRemotePlayers(dt){for(const p of remotePlayers){if(!p.input)continue;let ax=p.input.ax||0,ay=p.input.ay||0,mag=Math.hypot(ax,ay);if(mag>1){ax/=mag;ay/=mag}if(mag>.1)p.angle=Math.atan2(ay,ax);p.x=clamp(p.x+ax*205*dt,35,arena.w-35);p.y=clamp(p.y+ay*205*dt,35,arena.h-35);p.hp=p.hp??100;p.cores=p.cores||0;p.fireCD=Math.max(0,(p.fireCD||0)-dt);p.dashCD=Math.max(0,(p.dashCD||0)-dt);if(p.input.dash&&p.dashCD<=0){p.dashCD=4.2;p.x=clamp(p.x+Math.cos(p.angle)*85,35,arena.w-35);p.y=clamp(p.y+Math.sin(p.angle)*85,35,arena.h-35)}if(p.input.fire&&p.fireCD<=0&&phase==='playing'){p.fireCD=.24;const a=p.input.angle??p.angle;shots.push({x:p.x+Math.cos(a)*26,y:p.y+Math.sin(a)*26,vx:Math.cos(a)*540,vy:Math.sin(a)*540,life:.85,owner:'hero',damage:25})}}}
  function netHandleMessage(message,from=null){
    if(!message||typeof message!=='object')return;
    if(message.type==='hello'){remotePlayers=remotePlayers.filter(p=>p.id!==message.id);remotePlayers.push({id:message.id,x:message.x,y:message.y,hp:message.hp||100,angle:message.angle||0,fish:message.fish});if(netHost)netSend({type:'snapshot',players:[netPlayerRecord(),...remotePlayers],baseHealth,wave,waveState,bots,shots,phase},from)}
    if(message.type==='player'){const id=message.id||from?.peer;if(!id)return;let p=remotePlayers.find(r=>r.id===id);if(!p){p={id};remotePlayers.push(p)}Object.assign(p,{x:message.x,y:message.y,hp:message.hp,angle:message.angle,fish:message.fish})}
    if(message.type==='input'&&netHost){const id=message.id||from?.peer;let p=remotePlayers.find(r=>r.id===id);if(p){p.input={ax:message.ax||0,ay:message.ay||0,fire:!!message.fire,dash:!!message.dash,angle:message.angle||0}}}
    if(message.type==='start'&&!netHost){freshGame(true);const snap=message.snapshot||{};wave=snap.wave??1;baseHealth=snap.baseHealth??baseHealth;baseMaxHealth=snap.baseMaxHealth??baseMaxHealth;if(Array.isArray(snap.bots))bots=snap.bots;if(Array.isArray(snap.shots))shots=snap.shots;mode='game';return}
    if(message.type==='chat'){const text=(message.text||'').trim().slice(0,120);if(text){chatMessages.push({id:message.id||from?.peer||'jugador',text});chatMessages=chatMessages.slice(-30);if(netHost)netSend(message,from)}}
    if(message.type==='snapshot'&&!netHost){netSnapshot=message;remotePlayers=(message.players||[]).filter(p=>p.id!==localNetId);const own=(message.players||[]).find(p=>p.id===localNetId);if(own){const distance=Math.hypot(player.x-own.x,player.y-own.y);if(distance>120||!Number.isFinite(player.x)||!Number.isFinite(player.y)){player.x=own.x;player.y=own.y}else{const amount=Math.min(.35,.12+.08*Math.min(distance/120,1));player.x+=(own.x-player.x)*amount;player.y+=(own.y-player.y)*amount}player.hp=own.hp??player.hp;player.maxHp=own.maxHp??player.maxHp;player.lives=own.lives??player.lives;player.cores=own.cores??player.cores;player.ammo=own.ammo??player.ammo;player.maxAmmo=own.maxAmmo||player.maxAmmo||40;player.angle=own.angle??player.angle}baseHealth=message.baseHealth??baseHealth;wave=message.wave??wave;waveState=message.waveState||waveState;if(Array.isArray(message.bots))bots=message.bots;if(Array.isArray(message.shots))shots=message.shots;if(Array.isArray(message.loot))loot=message.loot;if(Array.isArray(message.chat))chatMessages=message.chat.slice(-30);if(message.phase&&message.phase!==phase){phase=message.phase;if(phase!=='playing'){musicEvent(phase==='won'?'win':'loss');ensureDaily();save.daily.wave=Math.max(save.daily.wave||0,wave);persist();}}ensureDaily();if(message.dailyFoes!=null)save.daily.foes=Math.max(save.daily.foes||0,message.dailyFoes);if(message.dailyCores!=null)save.daily.cores=Math.max(save.daily.cores||0,message.dailyCores);if(message.dailyWave!=null)save.daily.wave=Math.max(save.daily.wave||0,message.dailyWave);persist()}
  }
  function netConnect(peerConnection){
    if(netConnections.length>=3){peerConnection.close();return}
    netConnections.push(peerConnection);
    peerConnection.on('open',()=>{netReady=true;netStatus=`Conectado · ${netConnections.length+1}/4 jugadores`;peerConnection.send({type:'hello',id:localNetId,x:player?.x||arena.w/2,y:player?.y||arena.h/2,hp:player?.hp||100,angle:player?.angle||0,fish:getEquippedFish()?.fish?.id||'com-azul'})});
    peerConnection.on('data',data=>netHandleMessage(data,peerConnection));
    peerConnection.on('close',()=>{netConnections=netConnections.filter(c=>c!==peerConnection);remotePlayers=remotePlayers.filter(p=>p.id!==peerConnection.peer);netStatus=`${netConnections.length+1}/4 jugadores`;netReady=netConnections.length>0||netHost;toast('Un jugador se desconectó.')});
    peerConnection.on('error',()=>toast('Error de conexión P2P.'));
  }
  function createRoom(){
    if(!window.Peer){netStatus='PeerJS no disponible';toast('No se pudo cargar PeerJS.');return}
    if(netPeer){netPeer.destroy()}
    roomCode=Array.from({length:4},()=>String.fromCharCode(65+Math.floor(Math.random()*26))).join('');
    netHost=true;netReady=false;netStatus='Creando sala…';netConnections=[];remotePlayers=[];localNetId='host-'+roomCode;
    netPeer=new Peer('chibi-raid-'+roomCode.toLowerCase(),{debug:1});
    netPeer.on('open',id=>{netReady=true;netStatus='Sala creada · esperando jugadores'});
    netPeer.on('connection',netConnect);
    netPeer.on('error',err=>{netStatus='Sala no disponible';netReady=false;toast(err.type==='unavailable-id'?'Ese ID ya está ocupado. Prueba otra vez.':'Error de PeerJS.')});
    toast(`Sala ${roomCode} creada · comparte el código`);
  }
  function joinRoom(code){
    if(!window.Peer){netStatus='PeerJS no disponible';toast('No se pudo cargar PeerJS.');return}
    if(netPeer){netPeer.destroy()}
    netHost=false;roomCode=code;netReady=false;netStatus='Conectando…';netConnections=[];remotePlayers=[];localNetId='client-'+code+'-'+Math.random().toString(36).slice(2,8);
    netPeer=new Peer(localNetId,{debug:1});
    netPeer.on('open',()=>{const conn=netPeer.connect('chibi-raid-'+code.toLowerCase(),{reliable:true});netConnect(conn)});
    netPeer.on('error',err=>{netStatus='No se pudo conectar';toast('La sala no existe o no está disponible.')});
  }
  function netSendChat(){const text=chatInput.trim().slice(0,120);if(!text)return;const message={type:'chat',id:localNetId,text};chatMessages.push({id:localNetId,text});chatMessages=chatMessages.slice(-30);chatInput='';chatOpen=false;if(netSend)netSend(message)}
  function drawChat(){if(!chatOpen)return;const w=Math.min(360,W-32),h=210,x=16,y=mode==='game'?H-h-110:150;panel(x,y,w,h);text('CHAT GLOBAL',x+18,y+24,12,'#c5f36b',800);chatMessages.slice(-6).forEach((m,i)=>text(`${m.id?.slice(0,10)||'Jugador'}: ${m.text}`,x+18,y+48+i*22,11,'#eef3fa',600));button('chatClose','×',x+w-42,y+10,32,32,'ghost');button('chatSend','Enviar',x+w-82,y+h-45,64,34,'primary');button('chatInput',chatInput?'› '+chatInput:'Escribir y Enter…',x+18,y+h-45,w-110,34,'ghost')}
  function drawEquip(){buttons=[];bg();backButton();header('Elige tu pez','Equipa una skin antes de defender la base.');const unlocked=[gachaTable[0].fish[0],...gachaTable.flatMap(r=>r.fish).filter(f=>(save.fishCollection||[]).includes(f.id))],equipped=getEquippedFish()?.fish||unlocked[0],cols=W<700?2:4,gap=12,cw=Math.min(190,(W-48-gap*(cols-1))/cols),ch=150,total=cols*cw+(cols-1)*gap,startX=(W-total)/2,startY=H*.24;unlocked.forEach((fish,i)=>{const x=startX+(i%cols)*(cw+gap),y=startY+Math.floor(i/cols)*(ch+gap),rarity=gachaTable.find(r=>r.fish.some(f=>f.id===fish.id));panel(x,y,cw,ch);renderFish(x+cw/2,y+49,.72,0,fish,false);text(fish.name,x+cw/2,y+95,Math.min(13,cw*.09),rarity?.color||'#c5f36b',800,'center');badge(fish.id===(equipped?.id||'com-azul')?'EQUIPADO':'ELEGIR',x+cw/2-55,y+111,110,fish.id===(equipped?.id||'com-azul')?'#c5f36b':'#9aa7bb');buttons.push({id:'equip:'+fish.id,x,y,w:cw,h:ch})});button('openShop','＋  Conseguir peces',W/2-115,H-75,230,46,'ghost');text(`${unlocked.length} pez${unlocked.length===1?'':'es'} desbloqueado${unlocked.length===1?'':'s'}`,W/2,H-101,11,'#8794aa',600,'center')}
  function drawFriends(){buttons=[];bg();backButton();header('Escuadrón online','Cooperativo de supervivencia · máximo 4 jugadores.');const mobile=W<700,w=mobile?W-48:500,x=(W-w)/2,y=mobile?H*.2:H*.22,h=mobile?H*.66:440;panel(x,y,w,h);text('SALA COOPERATIVA',x+w/2,y+33,11,'#8794aa',800,'center');text(roomCode||'— — — —',x+w/2,y+80,Math.min(35,w*.08),'#c5f36b',800,'center');text(netStatus,x+w/2,y+112,12,netReady?'#9af2ec':'#aab5c7',600,'center');button('create','＋  Crear sala online',x+24,y+137,w-48,46,'primary');button('join','⌕  Unirse con código',x+24,y+193,w-48,46,'ghost');text(`Jugadores conectados: ${1+netConnections.length} / 4`,x+w/2,y+260,14,'#f1f4fa',700,'center');text('Comparte el ID de sala con tu equipo. Cada jugador controla su pez.',x+w/2,y+289,11,'#8995a9',500,'center');text('La conexión P2P usa PeerJS; ambos necesitan internet.',x+w/2,y+309,10,'#697790',500,'center');button('startRoom','¡Defender la base!',x+24,y+h-70,w-48,48,netHost?'primary':'ghost');if(!netHost)text('Solo quien crea la sala puede iniciar.',x+w/2,y+h-91,10,'#77859b',500,'center')
  }
  const arena={w:1900,h:1400};
  let player,bots=[],crates=[],loot=[],foods=[],shots=[],particles=[],walls=[],bushes=[],elapsed=0,phase='playing',fireHeld=false,dashQueued=false,dashLatched=false,joy=null,roomGame=false,matchMode='survival',abandoned=false,chatMessages=[],chatOpen=false,chatInput='';
  const MAX_PARTICLES=isMobile?36:64;
  let wave=1,waveState='active',waveDelay=0,bossWave=false,bossName='';
  let loading=false,loadingStart=0,loadingDuration=2200;
  let cameraShake=0,cameraShakeTime=0;
  const keys={};
  function freshGame(isRoom=false){roomGame=isRoom;matchMode='survival';abandoned=false;elapsed=0;phase='playing';wave=1;waveState='active';waveDelay=0;bossWave=false;bossName='';cameraShake=0;cameraShakeTime=0;fireHeld=false;dashQueued=false;dashLatched=false;joy=null;Object.keys(keys).forEach(k=>keys[k]=false);baseHealth=baseMaxHealth=500;bots=[];crates=[];loot=[];foods=[];shots=[];particles=[];walls=[];bushes=[];loading=true;loadingStart=performance.now();loadingDuration=2200;
    player={x:arena.w/2,y:arena.h/2,vx:0,vy:0,r:22,hp:100,maxHp:100,lives:3,maxLives:3,cores:0,ammo:40,maxAmmo:40,angle:0,dash:0,dashCD:0,fireCD:0,invuln:0,growth:0,growthLevel:0};
    // Open sand arena: keep the world unobstructed for smooth enemy waves.
    walls=[];bushes=[];crates=[];
    spawnWave();
    for(let i=0;i<5;i++)loot.push({x:rand(130,1770),y:rand(120,1280),r:9,life:999,type:'core'});
    const types=[['kelp','#69d18c',20],['plankton','#75e5df',25],['fish','#ff9e78',35],['starfruit','#d2a4ff',45]];for(let i=0;i<18;i++){const t=types[i%types.length];foods.push({x:rand(100,1800),y:rand(100,1300),type:t[0],color:t[1],growth:t[2],life:999,phase:rand(0,7)})}
    mode='game';
  }
  function spawnWave(){bots=[];bossWave=wave%5===0;const difficulty=1+(wave-1)*.12;const count=10;
    const bossNames=['Tiburón del Abismo','Kraken Carmesí','Mantarraya Titan','Dragón de Coral','Oráculo Profundo'];
    if(bossWave)bossName=bossNames[Math.floor(Math.random()*bossNames.length)]+' · JEFE';
    const variants=[
      {name:'Escama',skin:'#79b9dd',accent:'#d9f2ff',weapon:'lanza',damage:10,rate:1.6,speed:58,r:19,hp:1},
      {name:'Torpedo',skin:'#f8a95c',accent:'#ffe69a',weapon:'tridente',damage:14,rate:1.25,speed:72,r:18,hp:.9},
      {name:'Bláster',skin:'#bc8cff',accent:'#77f4d4',weapon:'bláster',damage:16,rate:1.05,speed:62,r:21,hp:1.15},
      {name:'Coraza',skin:'#ff7180',accent:'#ffc2c7',weapon:'cañón',damage:20,rate:1.75,speed:48,r:24,hp:1.45}
    ];
    for(let i=0;i<count;i++){const a=rand(0,Math.PI*2),r=rand(390,650),v=variants[i%variants.length];const boss=bossWave&&i===9;const baseHp=(boss?420+difficulty*140:(55+difficulty*32)*v.hp);const hp=Math.round(baseHp);const earlyScale=wave<=3?.72:1+(wave-4)*.055;const speed=(boss?34:v.speed*.72)*Math.min(1.35,earlyScale);bots.push({x:clamp(player.x+Math.cos(a)*r,70,1830),y:clamp(player.y+Math.sin(a)*r,70,1330),r:boss?42:v.r,hp,maxHp:hp,angle:0,cd:rand(1.1,2.1),speed,color:boss?'#ff668d':v.skin,accent:v.accent,variant:v.name,weapon:v.weapon,shotDamage:v.damage,shotRate:Math.max(.75,v.rate*.82),team:'enemy',dead:false,boss,schoolSeed:rand(0,Math.PI*2)});}
  }
  function nearBush(x,y){return bushes.some(b=>Math.hypot(x-b.x,y-b.y)<b.r*.75)}
  function blocked(x,y,r){for(const q of walls){const cx=clamp(x,q.x,q.x+q.w),cy=clamp(y,q.y,q.y+q.h);if(Math.hypot(x-cx,y-cy)<r)return true}return false}
  function particlesAt(x,y,color,n=9){const count=isMobile?Math.min(4,Math.ceil(n*.35)):Math.min(7,n);for(let i=0;i<count&&particles.length<MAX_PARTICLES;i++){let a=rand(0,Math.PI*2),sp=rand(18,82);particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rand(.14,.28),max:.28,color,r:rand(2.6,4.6),kind:i===0?'spark':'dot'})}}
  function renderMonsterEnemy(b){
    if(b.dead)return;
    const boss=b.boss;
    const bodyScale=(b.r/24)*(boss?1.55:.82+(b.schoolSeed%1)*.30);
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.angle||0);ctx.scale(bodyScale,bodyScale);
    ctx.fillStyle='#090d14';ctx.beginPath();
    ctx.moveTo(-19,-10);ctx.lineTo(-34,-19);ctx.lineTo(-30,0);ctx.lineTo(-36,16);ctx.lineTo(-16,9);
    ctx.lineTo(3,17);ctx.lineTo(22,8);ctx.lineTo(27,-3);ctx.lineTo(20,-12);ctx.lineTo(3,-18);ctx.closePath();ctx.fill();
    ctx.fillStyle='#111827';ctx.beginPath();ctx.moveTo(-4,-17);ctx.lineTo(-13,-29);ctx.lineTo(8,-18);ctx.closePath();ctx.fill();
    ctx.fillStyle='#7de3cf';ctx.beginPath();ctx.moveTo(13,-8);ctx.lineTo(20,-6);ctx.lineTo(18,-1);ctx.lineTo(12,-2);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ff5268';ctx.beginPath();ctx.arc(16,-5,2.2,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#05070b';ctx.beginPath();ctx.moveTo(21,-1);ctx.lineTo(28,3);ctx.lineTo(20,5);ctx.closePath();ctx.fill();
    if(boss){ctx.strokeStyle='#4d1823';ctx.lineWidth=3;ctx.strokeRect(-22,-20,44,40)}
    ctx.restore();
    box(b.x-b.r*.96,b.y-b.r*.76-(boss?10:5),b.r*1.92,6,'#522e3d',3);
    box(b.x-b.r*.96,b.y-b.r*.76-(boss?10:5),b.r*1.92*Math.max(b.hp,0)/b.maxHp,6,b.team==='ally'?'#65e1dc':'#ff7781',3);
  }
  function shoot(){if(player.fireCD>0||player.ammo<=0)return;if(player.ammo<=0){toast('Sin munición · recoge paquetes amarillos');return}player.ammo--;player.fireCD=.24;musicEvent('shot');
    let ax=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
    let ay=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
    if(joy&&Math.hypot(joy.dx,joy.dy)>.1){ax=joy.dx;ay=joy.dy}
    const mag=Math.hypot(ax,ay);
    if(save.autoAim){let target=null,targetDistance=Infinity;bots.forEach(b=>{if(!b.dead&&b.team!=='ally'){const d=Math.hypot(b.x-player.x,b.y-player.y);if(d<targetDistance&&d<520){target=b;targetDistance=d}}});if(target)player.angle=Math.atan2(target.y-player.y,target.x-player.x)}
    else if(mag>.1)player.angle=Math.atan2(ay,ax);
    let a=player.angle,equipped=getEquippedFish(),damage=equipped?.fish.damage||25;
    shots.push({x:player.x+Math.cos(a)*26,y:player.y+Math.sin(a)*26,vx:Math.cos(a)*540,vy:Math.sin(a)*540,life:.85,owner:'hero',damage,muzzle:performance.now()});}
  function dash(){if(player.dashCD>0||phase!=='playing')return;player.dash=.22;player.dashCD=4.2;musicEvent('dash');player.invuln=.34;let ax=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),ay=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(joy){ax=joy.dx;ay=joy.dy}if(!ax&&!ay){ax=Math.cos(player.angle);ay=Math.sin(player.angle)}let l=Math.hypot(ax,ay)||1;player.vx=ax/l*690;player.vy=ay/l*690;player.angle=Math.atan2(ay,ax);particlesAt(player.x,player.y,'#c5f36b',5)}
  function grantPassRewards(){save.battleClaimed=save.battleClaimed||[];[[100,'coins',50],[200,'gems',20],[300,'skin',1]].forEach(([at,type,amount],i)=>{if(save.battleXp>=at&&!save.battleClaimed.includes(i)){save.battleClaimed.push(i);if(type==='coins')save.coins+=amount;else if(type==='gems')save.gems+=amount;else if(!save.ownedSkins.includes('Abisal')){save.ownedSkins.push('Abisal');save.skin=true}toast(`¡Recompensa del pase desbloqueada: ${type==='skin'?'Skin abisal':`+${amount} ${type}`}!`)}})}
  function endGame(won,leave=false){if(phase!=='playing')return;phase=won?'won':'lost';abandoned=leave;musicEvent(won?'win':'loss');save.battleXp=(save.battleXp||0)+(won?70:leave?10:25)+Math.floor(elapsed/3);ensureDaily();save.daily.wave=Math.max(save.daily.wave||0,wave);save.daily.cores=Math.max(save.daily.cores||0,player.cores);grantPassRewards();persist();if(won){save.cores+=player.cores;save.coins+=35+player.cores*4;save.wins++;persist();particlesAt(player.x,player.y,'#c5f36b',6);toast(`¡Supervivencia perfecta! +${35+player.cores*4} monedas`)}else{save.losses=(save.losses||0)+1;if(leave){save.lastAbandon={mode:'survival',wave,at:Date.now()};persist();toast(`Supervivencia abandonada en la oleada ${wave}.`)}else{persist();toast(`¡Oleada perdida! ${player.cores} núcleos quedaron atrás.`)}}}
  function updateGame(dt){if(phase!=='playing'){if(cameraShakeTime>0){cameraShakeTime=Math.max(0,cameraShakeTime-dt);cameraShake=cameraShakeTime>0?cameraShake*(1-dt*8):0}return}elapsed+=dt;player.fireCD=Math.max(0,player.fireCD-dt);player.dashCD=Math.max(0,player.dashCD-dt);player.invuln=Math.max(0,player.invuln-dt);
    if(cameraShakeTime>0){cameraShakeTime=Math.max(0,cameraShakeTime-dt);cameraShake=cameraShakeTime>0?cameraShake*(1-dt*8):0}else{cameraShake=0}
    let ax=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),ay=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(joy){ax=joy.dx;ay=joy.dy}let mag=Math.hypot(ax,ay);if(mag>1){ax/=mag;ay/=mag}if(mag>.1){player.angle=Math.atan2(ay,ax)}
    if(player.dash>0){player.dash-=dt;player.x+=player.vx*dt;player.y+=player.vy*dt;if(player.dash<=0){player.vx=0;player.vy=0}}else{let equipped=getEquippedFish(),speed=equipped?.fish.speed||210;player.x+=ax*speed*dt;player.y+=ay*speed*dt}
    player.x=clamp(player.x,35,arena.w-35);player.y=clamp(player.y,35,arena.h-35);if(blocked(player.x,player.y,player.r)){player.x-=ax*210*dt;player.y-=ay*210*dt}
    if(fireHeld||keys[' ']||keys.j)shoot();if(dashQueued||dashLatched){const queued=dashQueued||dashLatched;dashQueued=false;dashLatched=false;if(queued)dash()}if(roomGame&&netHost)updateRemotePlayers(dt);
    bots.forEach(b=>{if(b.dead||b.team==='ally')return;let target=player,d=Math.hypot(player.x-b.x,player.y-b.y);if(roomGame&&netHost)for(const p of remotePlayers){const pd=Math.hypot((p.x||0)-b.x,(p.y||0)-b.y);if((p.hp??100)>0&&pd<d){target=p;d=pd}}let dx=target.x-b.x,dy=target.y-b.y;d=Math.hypot(dx,dy)||1;b.angle=Math.atan2(dy,dx);if(nearBush(player.x,player.y)&&d>100)return;if(d>205){let nx=b.x+dx/d*b.speed*dt,ny=b.y+dy/d*b.speed*dt;if(!blocked(nx,ny,b.r)){b.x=nx;b.y=ny}}b.cd-=dt;if(d<470&&b.cd<=0){const fireScale=wave<=3?.72:1+(wave-4)*.055;const shotSpeed=Math.min(390,230*fireScale);const reload=Math.max(.92,rand(1.55,2.25)*(b.shotRate||1)/fireScale);b.cd=reload;shots.push({x:b.x+Math.cos(b.angle)*22,y:b.y+Math.sin(b.angle)*22,vx:Math.cos(b.angle)*shotSpeed,vy:Math.sin(b.angle)*shotSpeed,life:1.55,owner:'bot',damage:12})}});
    shots.forEach(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(blocked(s.x,s.y,4))s.life=0;if(s.owner==='hero'){for(const b of bots){if(!b.dead&&b.team!=='ally'&&Math.hypot(s.x-b.x,s.y-b.y)<b.r+5){b.hp-=s.damage;s.life=0;particlesAt(s.x,s.y,'#f3a5a8',3);if(b.hp<=0){b.dead=true;ensureDaily();save.daily.foes=(save.daily.foes||0)+1;persist();loot.push({x:b.x,y:b.y,r:9,life:25,type:Math.random()<.22?'health':Math.random()<.58?'ammo':'core'});if(player.hp>0&&player.hp<player.maxHp){player.hp=Math.min(player.maxHp,player.hp+8)}particlesAt(b.x,b.y,b.color,b.boss?7:4)}break}}for(const c of crates){if(c.hp>0&&Math.hypot(s.x-c.x,s.y-c.y)<30){c.hp--;s.life=0;particlesAt(c.x,c.y,'#dfba78',3);if(c.hp<=0){for(let k=0;k<3;k++)loot.push({x:c.x+rand(-20,20),y:c.y+rand(-20,20),r:9,life:35});particlesAt(c.x,c.y,'#f3c35c',5)}break}}}else{let hit=player.invuln<=0&&Math.hypot(s.x-player.x,s.y-player.y)<player.r+5?player:null;if(roomGame&&netHost)for(const p of remotePlayers){if((p.hp??100)>0&&Math.hypot(s.x-p.x,s.y-p.y)<22){hit=p;break}}if(hit){const strongImpact=hit.hp-s.damage<=0;hit.hp=Math.max(0,hit.hp-s.damage);s.life=0;particlesAt(hit.x,hit.y,'#ff7381',3);if(hit===player){player.invuln=.12;if(strongImpact){cameraShake=player.lives<=1?6.5:4.2;cameraShakeTime=player.lives<=1?.32:.22}if(player.hp<=0){player.lives=(player.lives??3)-1;if(player.lives>0){player.hp=player.maxHp;player.x=arena.w/2;player.y=arena.h/2;player.invuln=2;toast(`Vida perdida · ${player.lives} vidas restantes`)}else if(!roomGame||remotePlayers.every(p=>(p.hp??100)<=0&&((p.lives??3)<=0))){endGame(false)}}}else if(hit.hp<=0){hit.lives=(hit.lives??3)-1;if(hit.lives>0){hit.hp=hit.maxHp||100;hit.x=arena.w/2;hit.y=arena.h/2;hit.invuln=2}else{hit.hp=0}}}}});shots=shots.filter(s=>s.life>0);
    for(const l of loot){l.life-=dt;if(l.life<=0)continue;let d=Math.hypot(l.x-player.x,l.y-player.y);if(d<32){if(l.type==='ammo'){const gained=Math.min(10,player.maxAmmo-player.ammo);player.ammo+=gained;particlesAt(l.x,l.y,'#f1cf70',4);toast(gained>0?`+${gained} munición`:'Munición al máximo')}else if(l.type==='health'){const healed=Math.max(0,Math.min(25,player.maxHp-player.hp));player.hp=Math.min(player.maxHp,player.hp+25);particlesAt(l.x,l.y,'#ff91ad',4);toast(healed>0?`+${healed} vida`:'Vida al máximo')}else{player.cores++;particlesAt(l.x,l.y,'#c5f36b',4);toast('+1 Núcleo cósmico')}l.life=0}}loot=loot.filter(l=>l.life>0);
    for(const f of foods){f.life-=dt;if(f.life<=0)continue;if(Math.hypot(f.x-player.x,f.y-player.y)<34){f.life=0;player.growth+=f.growth;player.hp=Math.min(player.maxHp,player.hp+(f.type==='fish'?20:8));particlesAt(f.x,f.y,f.color,5);toast(`${f.type==='kelp'?'Alga':f.type==='plankton'?'Plancton':f.type==='fish'?'Pez':'Fruta estelar'}: +${f.growth} evolución`);if(player.growth>=100&&player.growthLevel<2){player.growth-=100;player.growthLevel++;player.cores++;toast('¡Evolución acelerada! +1 núcleo y forma temporal')}}}foods=foods.filter(f=>f.life>0);
     particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;const drag=Math.pow(.91,dt*60);p.vx*=drag;p.vy*=drag;p.life-=dt});particles=particles.filter(p=>p.life>0).slice(-MAX_PARTICLES);
    if(loading){if(performance.now()-loadingStart>=loadingDuration)loading=false;return}
    if(waveState==='transition'){waveDelay-=dt;if(waveDelay<=0){waveState='active';spawnWave();toast(bossWave?'¡Jefe de oleada!':`Oleada ${wave}`)}return}
    if(waveState==='active'&&bots.length>0&&bots.every(b=>b.dead)){waveState='transition';waveDelay=2.8;wave++;ensureDaily();save.daily.wave=Math.max(save.daily.wave||0,wave-1);persist();bossWave=false;bossName='';player.hp=Math.min(player.maxHp,player.hp+18);loot.push({x:player.x+30,y:player.y,r:10,life:35,type:'core'});toast(`Oleada ${wave-1} superada · preparándose oleada ${wave}`)}
  }
  function drawGame(){buttons=[];ctx.fillStyle='#090d14';ctx.fillRect(0,0,W,H);const zoom=clamp(Math.min(W/arena.w,H/arena.h),.58,1.12);const shakeX=cameraShake>0?Math.sin(cameraShakeTime*67)*cameraShake:0,shakeY=cameraShake>0?Math.cos(cameraShakeTime*53)*cameraShake*.75:0;ctx.save();ctx.translate((W-arena.w*zoom)/2+shakeX,(H-arena.h*zoom)/2+shakeY);ctx.scale(zoom,zoom);
    ctx.fillStyle='#111827';ctx.fillRect(0,0,arena.w,arena.h);
    ctx.strokeStyle='#263244';ctx.lineWidth=6;ctx.strokeRect(3,3,arena.w-6,arena.h-6);

    foods.forEach(f=>{ctx.save();ctx.translate(f.x,f.y);ctx.fillStyle=f.color;ctx.beginPath();if(f.type==='fish'){ctx.ellipse(0,0,12,7,0,0,7);ctx.moveTo(-10,0);ctx.lineTo(-17,-6);ctx.lineTo(-17,6);ctx.closePath()}else if(f.type==='kelp'){ctx.ellipse(0,0,5,14,.3,0,7);ctx.ellipse(7,-2,4,11,-.5,0,7)}else if(f.type==='plankton'){ctx.arc(0,0,7,0,7);ctx.arc(-7,-5,3,0,7);ctx.arc(8,3,3,0,7)}else{for(let i=0;i<5;i++){let a=i*Math.PI*2/5;ctx.lineTo(Math.cos(a)*(i%2?6:13),Math.sin(a)*(i%2?6:13))}ctx.closePath()}ctx.fill();ctx.restore()});
    loot.forEach(l=>{ctx.save();ctx.translate(l.x,l.y);ctx.fillStyle=l.type==='ammo'?'#f1cf70':l.type==='health'?'#ff91ad':'#c5f36b';ctx.beginPath();if(l.type==='ammo'){ctx.rect(-8,-8,16,16)}else if(l.type==='health'){ctx.moveTo(0,-11);ctx.lineTo(4,-11);ctx.lineTo(4,-4);ctx.lineTo(11,-4);ctx.lineTo(11,4);ctx.lineTo(4,4);ctx.lineTo(4,11);ctx.lineTo(-4,11);ctx.lineTo(-4,4);ctx.lineTo(-11,4);ctx.lineTo(-11,-4);ctx.lineTo(-4,-4);ctx.lineTo(-4,-11);ctx.closePath()}else{ctx.moveTo(0,-11);ctx.lineTo(9,0);ctx.lineTo(0,11);ctx.lineTo(-9,0)}ctx.closePath();ctx.fill();ctx.restore()});
    shots.forEach(s=>{const speed=Math.hypot(s.vx,s.vy)||1,ux=s.vx/speed,uy=s.vy/speed,color=s.owner==='hero'?'#d9fb83':'#ff8290';ctx.strokeStyle=color;ctx.lineWidth=s.owner==='hero'?4:3;ctx.beginPath();ctx.moveTo(s.x-ux*18,s.y-uy*18);ctx.lineTo(s.x,s.y);ctx.stroke();ctx.fillStyle='#fffbd6';ctx.beginPath();ctx.arc(s.x,s.y,s.owner==='hero'?3.5:3,0,Math.PI*2);ctx.fill();if(s.muzzle&&performance.now()-s.muzzle<55){ctx.fillStyle='#fff5a8';ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-uy*9-ux*9,s.y+ux*9-uy*9);ctx.lineTo(s.x-ux*16,s.y-uy*16);ctx.lineTo(s.x+uy*9-ux*9,s.y-ux*9-uy*9);ctx.closePath();ctx.fill()}});
    bots.forEach(b=>{if(b.dead)return;if(b.team==='enemy'||b.team!=='ally')renderMonsterEnemy(b);else{ctx.fillStyle='#142333';ctx.beginPath();ctx.ellipse(b.x,b.y+15,24,10,0,0,7);ctx.fill();ctx.fillStyle=b.color;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill();box(b.x-23,b.y-31,46,6,'#522e3d',3);box(b.x-23,b.y-31,46*Math.max(b.hp,0)/b.maxHp,6,'#65e1dc',3);text('ALIADO',b.x,b.y-43,8,'#9af2ec',800,'center')}});
    particles.forEach(p=>{ctx.globalAlpha=clamp(p.life/p.max,0,1)*.78;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(.65+p.life/p.max*.35),0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;
    if(player.invuln<=0||Math.floor(performance.now()/90)%2===0){const equipped=getEquippedFish();equipped?renderFish(player.x,player.y,1+player.growthLevel*.12,player.angle,equipped.fish,true):shark(player.x,player.y,1+player.growthLevel*.12,player.angle,Math.min(3,save.level+player.growthLevel));}
    for(const p of remotePlayers){if(!p||p.hp<=0)continue;const variant=(gachaTable||[]).flatMap(r=>r.fish||[]).find(f=>f.id===p.fish);if(variant)renderFish(p.x,p.y,1,p.angle||0,variant,true);else shark(p.x,p.y,1,p.angle||0,2);}
    ctx.restore();
    // match HUD
    box(14,14,174,64,'#141d2be8',16,'#ffffff14');text('☄  '+player.cores,32,39,22,'#d8f278',800);text('NÚCLEOS',34,61,10,'#9aa8b6',800);text('▰ '+player.ammo+'/'+player.maxAmmo,112,61,10,'#f1cf70',800);
    const hudW=Math.min(128,W*.30),hudX=W-hudW-14,hudY=14,lifeCount=clamp(player.lives??3,0,3);box(hudX-4,hudY-4,hudW+8,70,'#141d2be8',16,'#ffffff14');for(let i=0;i<3;i++){const hx=hudX+9+i*28,active=i<lifeCount;ctx.fillStyle=active?'#ff5268':'#4b1f29';ctx.beginPath();ctx.moveTo(hx+9,31);ctx.bezierCurveTo(hx-2,24,hx-1,15,hx+6,14);ctx.bezierCurveTo(hx+10,13,hx+12,16,hx+12,18);ctx.bezierCurveTo(hx+14,14,hx+18,14,hx+21,17);ctx.bezierCurveTo(hx+27,23,hx+16,29,hx+9,34);ctx.closePath();ctx.fill()}box(hudX,hudY+42,hudW,10,'#273248',5);box(hudX,hudY+42,Math.max(0,hudW*clamp(player.hp/player.maxHp,0,1)),10,player.hp>35?'#c5f36b':'#ff6977',5);
    box(W/2-72,15,144,48,'#141d2be8',15,'#ffffff14');text(`OLEADA ${wave}`,W/2,39,18,'#f8f9ff',800,'center');text(waveState==='transition'?'PREPARANDO SIGUIENTE':'SUPERVIVENCIA INFINITA',W/2,56,9,'#aab7c7',800,'center');
    box(W-125,16,108,46,'#141d2be8',14,'#ffffff14');text(`ENEMIGOS ${bots.filter(b=>!b.dead&&b.team!=='ally').length}`,W-71,39,11,'#ff9b9f',800,'center');
    // mobile touch controls, always available for touch devices
    if(W<900){let jy=H-105,jx=89;ctx.globalAlpha=.63;ctx.fillStyle='#131b2b';ctx.beginPath();ctx.arc(jx,jy,56,0,7);ctx.fill();ctx.strokeStyle='#d9e4ed66';ctx.lineWidth=2;ctx.beginPath();ctx.arc(jx,jy,56,0,7);ctx.stroke();let knobX=jx+(joy?joy.dx*34:0),knobY=jy+(joy?joy.dy*34:0);ctx.fillStyle='#c5f36b';ctx.beginPath();ctx.arc(knobX,knobY,22,0,7);ctx.fill();ctx.globalAlpha=1;text('MOVER',jx,jy+75,9,'#dbe1ea',800,'center');
      let bx=W-73,by=H-95;ctx.globalAlpha=.82;ctx.fillStyle='#ff7180';ctx.beginPath();ctx.arc(bx,by,38,0,7);ctx.fill();ctx.globalAlpha=1;text('●',bx,by-2,21,'#fff',800,'center');text('DISPARO',bx,by+54,9,'#e6ecf2',800,'center');ctx.globalAlpha=.82;ctx.fillStyle=player.dashCD<=0?'#c5f36b':'#465263';ctx.beginPath();ctx.arc(W-163,H-83,29,0,7);ctx.fill();ctx.globalAlpha=1;text('ϟ',W-163,H-83,23,'#152033',800,'center');text('MORDISCO',W-163,H-43,8,'#e6ecf2',800,'center');
      buttons.push({id:'touchFire',x:bx-42,y:by-42,w:84,h:84},{id:'touchDash',x:W-198,y:H-118,w:70,h:70});
    }else{text('WASD / FLECHAS  ·  ESPACIO DISPARA  ·  E MORDISCO TURBO',W/2,H-24,11,'#dce4e5bb',700,'center');badge(`MORDISCO ${player.dashCD<=0?'LISTO':'···'}`,W-156,75,136,player.dashCD<=0?'#c5f36b':'#8e9bb2')}

    
    const livingBoss=bots.find(b=>b.boss&&!b.dead);
    if(livingBoss){const bw=Math.min(520,W-48),bx=(W-bw)/2;box(bx,86,bw,34,'#1a1f31ee',17,'#ff668d55');text(bossName||'JEFE',bx+bw/2,101,12,'#ff9db0',800,'center');box(bx+12,108,bw-24,7,'#422739',4);box(bx+12,108,(bw-24)*clamp(livingBoss.hp/livingBoss.maxHp,0,1),7,'#ff668d',4)}
    if(loading){ctx.fillStyle='#07101c';ctx.fillRect(0,0,W,H);ctx.fillStyle='#101a27';ctx.fillRect(0,0,W,H);const cx=W/2,top=Math.max(70,H*.12),progress=clamp((performance.now()-loadingStart)/loadingDuration,0,1);text('PREPARANDO SUPERVIVENCIA',cx,top,Math.min(24,W*.052),'#c5f36b',800,'center');text(`OLEADA ${wave}  ·  ${bossWave?'JEFE PROGRAMADO':'INMERSIÓN PROFUNDA'}`,cx,top+34,12,'#9ba9bb',700,'center');ctx.fillStyle='#1d2a3a';ctx.beginPath();ctx.ellipse(cx,top+122,170,92,0,0,Math.PI*2);ctx.fill();const equipped=getEquippedFish();equipped?renderFish(cx-105,top+118,1.55,-.08,equipped.fish,true):shark(cx-105,top+118,1.55,-.08);ctx.save();ctx.translate(cx+125,top+118);ctx.rotate(Math.sin(performance.now()*.002)*.06);ctx.fillStyle='#ff668d';ctx.beginPath();ctx.arc(0,0,58,0,7);ctx.fill();ctx.fillStyle='#ffe1d5';ctx.beginPath();ctx.arc(18,-12,10,0,7);ctx.fill();ctx.fillStyle='#182437';ctx.beginPath();ctx.arc(20,-12,5,0,7);ctx.fill();ctx.restore();text(equipped?.fish.name||'TU PEZ',cx-105,top+174,12,equipped?.fish.accent||'#c5f36b',800,'center');text(bossWave?(bossName||'JEFE DE OLEADA'):'JEFE ALEATORIO CADA 5 OLEADAS',cx+125,top+174,12,'#ff9db0',800,'center');const bw=Math.min(620,W-48),bx=(W-bw)/2,by=top+238;box(bx,by,bw,14,'#263447',7);box(bx,by,bw*progress,14,'#c5f36b',7);text(`${Math.round(progress*100)}%`,cx,by+31,13,'#dbe4ec',800,'center');text('CARGANDO LA ARENA…',cx,by+58,11,'#7f8fa3',700,'center')}
    if(phase!=='playing'){ctx.fillStyle='#07101cbb';ctx.fillRect(0,0,W,H);panel(W/2-190,H/2-135,380,270);text(phase==='won'?'¡BASE DEFENDIDA!':'¡LA BASE CAJÓ!',W/2,H/2-75,25,phase==='won'?'#c5f36b':'#ff8391',800,'center');text(`Oleada alcanzada ${wave} · ${player.cores} núcleos`,W/2,H/2-34,13,'#a8b4c6',600,'center');button('again','Jugar otra vez',W/2-150,H/2+5,300,48,'primary');button('home','ATRÁS · Volver al menú',W/2-150,H/2+65,300,44,'ghost')}
    else button('leaveMatch','ATRÁS · Abandonar',18,H-62,168,42,'danger');
  }
  function activate(id){switch(id){case'chat':chatOpen=!chatOpen;if(chatOpen)chatInput='';break;case'chatClose':chatOpen=false;break;case'chatSend':netSendChat();break;case'play':freshGame(false);break;case'home':mode='home';phase='playing';joy=null;break;case'leaveMatch':endGame(false,true);mode='home';phase='playing';joy=null;break;case'evolve':mode='evolve';break;case'shop':mode='shop';break;case'friends':mode='friends';break;case'battlePass':mode='battlePass';break;case'missions':ensureDaily();mode='missions';break;case'passPlay':freshGame(false);break;case'gachaDone':mode='shop';gacha=null;break;case'back':mode='home';gacha=null;break;case'autoAim':save.autoAim=!save.autoAim;persist();toast(save.autoAim?'Apuntado automático activado':'Apuntado automático desactivado');break;case'evolveNow':{if(save.level>=3){toast('¡Ya alcanzaste el nivel máximo!');break}let cost=save.level===1?8:20;if(save.cores<cost){toast(`Te faltan ${cost-save.cores} núcleos. ¡A sobrevivir más oleadas!`);break}save.cores-=cost;save.level++;persist();toast(`¡Evolución desbloqueada! Nivel ${save.level} ✨`);break}case'egg':if(save.coins<100){toast('Necesitas 100 monedas para abrirlo.');break}save.coins-=100;persist();const prize=rollGacha();gacha={phase:'spin',category:prize.category,fish:prize.fish,prize:prize.fish,skin:false,start:performance.now(),lastTone:0};gachaRot=0;gachaDrag=false;gachaTone('reveal');mode='gacha';break;case'skin':if(save.skin){toast('Skin dorada equipada ✨');break}if(save.gems<50){toast('Necesitas 50 gemas.');break}save.gems-=50;save.skin=true;persist();toast('¡Skin dorada desbloqueada!');break;case'ad':save.coins+=50;persist();toast('¡Recompensa de prueba! +50 monedas');break;case'create':createRoom();break;case'join':{let entered=prompt('Introduce el código de sala de 4 letras:');if(entered&&entered.trim().length===4){joinRoom(entered.trim().toUpperCase())}else if(entered!==null)toast('El código debe tener 4 letras.');break}case'startRoom':if(!netHost){toast('Solo quien crea la sala puede iniciar.');break}if(netConnections.length>3){toast('La sala ya tiene el máximo de 4 jugadores.');break}freshGame(true);netSend({type:'start',snapshot:{wave,baseHealth,baseMaxHealth}});netSendSnapshot();toast('¡Tu escuadrón está listo!');break;case'again':freshGame(roomGame);break;case'touchFire':fireHeld=true;break;case'touchDash':dash();break;default:if(id.startsWith('claim:')){ensureDaily();const key=id.slice(6),mission={wave:[3,40],cores:[5,60],foes:[20,80]}[key];if(!mission)break;if(save.daily.claimed.includes(key)){toast('Recompensa ya reclamada.');break}if((save.daily[key]||0)<mission[0]){toast('Aún no completes esta misión.');break}save.daily.claimed.push(key);save.coins+=mission[1];persist();toast(`¡Misión completada! +${mission[1]} monedas`)}break;} }
  canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    if(mode==='game'){for(let i=buttons.length-1;i>=0;i--){let b=buttons[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){pressedButton=b.id;pressedUntil=performance.now()+160;activate(b.id);return}}if(phase!=='playing')return;
      if(chatOpen)return;
      if(W<900){if(x<W*.39&&y>H*.58){joy={id:e.pointerId,x0:x,y0:y,dx:0,dy:0};return}if(x>W*.78&&y>H*.72){fireHeld=true;return}if(x>W*.42&&y>H*.72){if(roomGame&&!netHost)dashQueued=true;else dash();return}}
      else{fireHeld=true;if(save.autoAim){const worldX=player.x+(x-W/2)/clamp(Math.min(W/900,H/650),.66,1.12),worldY=player.y+(y-H/2)/clamp(Math.min(W/900,H/650),.66,1.12);player.angle=Math.atan2(worldY-player.y,worldX-player.x)}return}return;
    }
    for(let i=buttons.length-1;i>=0;i--){const b=buttons[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){pressedButton=b.id;pressedUntil=performance.now()+160;activate(b.id);return}}
  });
  canvas.addEventListener('pointerdown',e=>{if(mode==='gacha'&&gacha?.phase==='reveal')gachaDrag=true});
  canvas.addEventListener('pointermove',e=>{if(joy&&joy.id===e.pointerId){const r=canvas.getBoundingClientRect(),dx=e.clientX-r.left-joy.x0,dy=e.clientY-r.top-joy.y0,mag=Math.hypot(dx,dy),scale=mag>42?42/mag:1;joy.dx=dx*scale/42;joy.dy=dy*scale/42}else if(mode==='gacha'&&gachaDrag){const r=canvas.getBoundingClientRect(),x=e.clientX-r.left;if(gachaLastX){gachaRot+=(x-gachaLastX)*.012}gachaLastX=x}});
  function releasePointer(e){if(joy&&joy.id===e.pointerId)joy=null;if(mode==='gacha')gachaDrag=false,gachaLastX=0;fireHeld=false;if(performance.now()>=pressedUntil)pressedButton=null}
  canvas.addEventListener('pointerup',releasePointer);canvas.addEventListener('pointercancel',releasePointer);
  addEventListener('keydown',e=>{let k=e.key.toLowerCase();
    if(chatOpen){if(k==='enter'){e.preventDefault();netSendChat();return}if(k==='backspace'){e.preventDefault();chatInput=chatInput.slice(0,-1);return}if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();chatInput=(chatInput+e.key).slice(0,120);return}if(k==='escape'){chatOpen=false;return}}
    if(!e.repeat&&k==='e')dashLatched=true;else if(!e.repeat&&k==='k')dashLatched=true;keys[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);addEventListener('blur',()=>{fireHeld=false;joy=null;Object.keys(keys).forEach(k=>keys[k]=false)});
  let last=performance.now();let netSnapshotPulse=0,musicSyncPulse=0;function frame(now){let dt=Math.min(.04,(now-last)/1000);last=now;if(mode==='game'){updateGame(dt);netSnapshotPulse+=dt;if(netHost&&roomGame&&netSnapshotPulse>=.2){netSnapshotPulse=0;netSendSnapshot()}drawGame();badge(chatOpen?'CERRAR':'CHAT',W-156,H-62,136,chatOpen?'#ff7180':'#69d18c');button('chat',chatOpen?'CERRAR':'CHAT',W-156,H-62,136,42,chatOpen?'ghost':'ghost');if(chatOpen)drawChat()}else if(mode==='evolve')drawEvolve();else if(mode==='shop')drawShop();else if(mode==='friends')drawFriends();else if(mode==='gacha')drawGacha();else if(mode==='battlePass')drawBattlePass();else drawHome();if(mode!=='game'){badge('CHAT',W-156,78,136,'#69d18c');button('chat','CHAT',W-156,78,136,42,'ghost');if(chatOpen)drawChat()}musicSyncPulse+=dt;if(musicSyncPulse>=.5){musicSyncPulse=0;syncMusicScene()}requestAnimationFrame(frame)}requestAnimationFrame(frame);
})();
