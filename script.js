// ── Channels: all use free lofi YouTube live streams ──
// ── Channels: streams de rádio lofi gratuitos via URL direta ──
const channels = [
  {
    name:"Lofi Hip Hop — Beats to Relax / Study",
    artist:"Lofi Girl · Stream ao vivo · copyright-free",
    icon:"☕",
    // Radio Garden / Soma FM: Illinois Street Lounge — instrumental/lofi, free stream
    src:"https://ice2.somafm.com/illstreet-128-mp3"
  },
  {
    name:"Groove Salad — Chilled Ambient Grooves",
    artist:"SomaFM · Rainy Vibes · ao vivo",
    icon:"🌧️",
    src:"https://ice2.somafm.com/groovesalad-128-mp3"
  },
  {
    name:"Drone Zone — Atmospheric Ambient",
    artist:"SomaFM · Noite Ambient · ao vivo",
    icon:"🌙",
    src:"https://ice2.somafm.com/dronezone-128-mp3"
  },
  {
    name:"Suburbs of Goa — Chillout & Nature",
    artist:"SomaFM · Natureza & Chillout · ao vivo",
    icon:"🌿",
    src:"https://ice2.somafm.com/suburbsofgoa-128-mp3"
  },
  {
    name:"Lush — Sensuous Sounds",
    artist:"SomaFM · Jazz & Lounge · ao vivo",
    icon:"🎹",
    src:"https://ice2.somafm.com/lush-128-mp3"
  },
];

const moods = {
  foco:    { label:"mood: foco & estudo", ch:0 },
  cafe:    { label:"mood: café da manhã ☕", ch:0 },
  chuva:   { label:"mood: chuva & aconchego 🌧️", ch:1 },
  dormir:  { label:"mood: dormir & relaxar 😴", ch:2 },
  natureza:{ label:"mood: natureza & calma 🌿", ch:3 },
};

let currentCh = 4, isPlaying = false, progTimer = null, progPct = 0;

// ── Waveform ──
const wv = document.getElementById('waveform');
for(let i=0;i<40;i++){
  const b=document.createElement('div'); b.className='wv-bar';
  const h=20+Math.random()*80;
  b.style.cssText=`height:${h}%;animation-delay:${(Math.random()*1.8).toFixed(2)}s;animation-duration:${(1.2+Math.random()*1.4).toFixed(2)}s`;
  wv.appendChild(b);
}

// ── Rain canvas ──
const canvas=document.getElementById('rainCanvas'), ctx=canvas.getContext('2d');
function resize(){canvas.width=window.innerWidth;canvas.height=window.innerHeight} resize();
window.addEventListener('resize',resize);
const drops=Array.from({length:120},()=>({x:Math.random()*window.innerWidth,y:Math.random()*window.innerHeight,len:8+Math.random()*18,spd:1.2+Math.random()*2.5,op:.15+Math.random()*.35}));
function drawRain(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drops.forEach(d=>{
    ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-1,d.y+d.len);
    ctx.strokeStyle=`rgba(140,180,210,${d.op})`;ctx.lineWidth=.8;ctx.stroke();
    d.y+=d.spd; if(d.y>canvas.height){d.y=-d.len;d.x=Math.random()*canvas.width}
  });
  requestAnimationFrame(drawRain);
}
drawRain();

// ── Dust motes ──
const hero=document.querySelector('.hero');
for(let i=0;i<10;i++){
  const m=document.createElement('div'); m.className='mote';
  m.style.cssText=`left:${10+Math.random()*80}%;bottom:${5+Math.random()*50}%;width:${2+Math.random()*3}px;height:${2+Math.random()*3}px;background:var(--candle);animation-duration:${6+Math.random()*10}s;animation-delay:${Math.random()*8}s`;
  hero.appendChild(m);
}

// ── Player ──
let audioEl = null;

function loadChannel(idx){
  const ch = channels[idx];

  // Update UI text
  document.getElementById('npTitle').textContent  = ch.name;
  document.getElementById('npArtist').textContent = ch.artist;
  document.getElementById('miniTitle').textContent = ch.name;
  document.getElementById('miniSub').textContent   = ch.artist;
  document.getElementById('miniArt').textContent   = ch.icon;

  // Stop & destroy previous audio
  if(audioEl){ audioEl.pause(); audioEl.src=''; audioEl=null; }

  // Create new Audio
  audioEl = new Audio(ch.src);
  audioEl.crossOrigin = 'anonymous';
  audioEl.volume = document.getElementById('volSlider').value / 100;
  audioEl.play().catch(err=>{
    console.warn('Autoplay bloqueado ou stream indisponível:', err);
    setStatus('⚠️ Não foi possível conectar ao stream. Tente outro canal.');
  });

  setStatus('');
}

function setStatus(msg){
  let s = document.getElementById('streamStatus');
  if(!s){
    s = document.createElement('div');
    s.id = 'streamStatus';
    s.style.cssText='font-family:"DM Mono",monospace;font-size:.6rem;letter-spacing:.1em;color:var(--ember);text-align:center;margin-top:.5rem;';
    document.querySelector('.now-playing').appendChild(s);
  }
  s.textContent = msg;
}

function toggleMain(){
  isPlaying=!isPlaying;
  const icon = document.getElementById('mainPlayIcon');
  const mb   = document.getElementById('miniBtnPlay');
  const wvEl = document.getElementById('waveform');
  if(isPlaying){
    if(icon) icon.textContent='⏸';
    if(mb)   mb.textContent='⏸';
    if(wvEl) wvEl.classList.add('playing');
    document.getElementById('miniPlayer').classList.add('show');
    if(audioEl) audioEl.play();
    else loadChannel(currentCh);
    startProg();
  } else {
    if(icon) icon.textContent='▶';
    if(mb)   mb.textContent='▶';
    if(wvEl) wvEl.classList.remove('playing');
    if(audioEl) audioEl.pause();
    clearInterval(progTimer);
  }
}

function startProg(){clearInterval(progTimer);progTimer=setInterval(()=>{progPct=(progPct+.04)%100;document.getElementById('miniProg').style.width=progPct+'%'},800)}

function switchChannel(idx,btn){
  currentCh=idx;
  document.querySelectorAll('.ch-tab').forEach(t=>t.classList.remove('active'));
  btn.classList.add('active');
  if(isPlaying) loadChannel(idx);
  else {
    const ch=channels[idx];
    document.getElementById('npTitle').textContent=ch.name;
    document.getElementById('npArtist').textContent=ch.artist;
  }
}

function prevChannel(){
  currentCh=(currentCh-1+channels.length)%channels.length;
  const tabs=document.querySelectorAll('.ch-tab');
  tabs.forEach(t=>t.classList.remove('active')); tabs[currentCh].classList.add('active');
  if(isPlaying) loadChannel(currentCh);
}
function nextChannel(){
  currentCh=(currentCh+1)%channels.length;
  const tabs=document.querySelectorAll('.ch-tab');
  tabs.forEach(t=>t.classList.remove('active')); tabs[currentCh].classList.add('active');
  if(isPlaying) loadChannel(currentCh);
}

function setMood(btn,mood){
  document.querySelectorAll('.mood-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('moodLabel').textContent=moods[mood].label;
  const idx=moods[mood].ch;
  const tabs=document.querySelectorAll('.ch-tab');
  tabs.forEach(t=>t.classList.remove('active')); tabs[idx].classList.add('active');
  currentCh=idx; if(isPlaying) loadChannel(idx);
}

function closeMini(){
  document.getElementById('miniPlayer').classList.remove('show');
  isPlaying=false;
  const icon = document.getElementById('mainPlayIcon');
  const mb   = document.getElementById('miniBtnPlay');
  if(icon) icon.textContent='▶';
  if(mb)   mb.textContent='▶';
  const wvEl = document.getElementById('waveform');
  if(wvEl) wvEl.classList.remove('playing');
  if(audioEl){ audioEl.pause(); audioEl.src=''; audioEl=null; }
  clearInterval(progTimer);
}

function playItem(title,sub){
  document.getElementById('miniTitle').textContent=title;
  document.getElementById('miniSub').textContent=sub;
  document.getElementById('miniArt').textContent='🎵';
  document.getElementById('miniPlayer').classList.add('show');
  if(!isPlaying){
    isPlaying=true;
    document.getElementById('mainPlayIcon').textContent='⏸';
    document.getElementById('miniBtnPlay').textContent='⏸';
    document.getElementById('waveform').classList.add('playing');
    loadChannel(currentCh); startProg();
  }
}

// Volume slider
document.getElementById('volSlider').addEventListener('input',function(){
  if(audioEl) audioEl.volume = this.value/100;
});

document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();document.querySelector(a.getAttribute('href'))?.scrollIntoView({behavior:'smooth'})}));

// ═══════════════════════════════════════
// WELCOME OVERLAY
// ═══════════════════════════════════════
const welcomeMsgs = [
  "Um cantinho tranquilo na internet, só para você. Sem pressa, sem ruído — só música e aconchego.",
  "Deixa o mundo lá fora por um momento. Aqui é só café, música e calma.",
  "Seja bem-vindo. Pode respirar fundo — esse lugar é seu.",
  "Sem notificações, sem urgências. Só você, a música e um café imaginário.",
  "Um refúgio pequeno e quentinho no meio da internet. Fique à vontade.",
];

function getGreeting(){
  const h = new Date().getHours();
  if(h>=5  && h<12) return "Bom dia";
  if(h>=12 && h<18) return "Boa tarde";
  return "Boa noite";
}

function formatTime(){
  const now = new Date();
  return now.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}) +
         ' · ' + now.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
}

// Weather icon map from WMO codes
function weatherIcon(code, isDay){
  if(code===0) return isDay ? '☀️' : '🌙';
  if(code<=2)  return isDay ? '⛅' : '🌤️';
  if(code<=3)  return '☁️';
  if(code<=48) return '🌫️';
  if(code<=57) return '🌦️';
  if(code<=67) return '🌧️';
  if(code<=77) return '❄️';
  if(code<=82) return '⛈️';
  if(code<=99) return '⛈️';
  return '🌡️';
}

function weatherDesc(code){
  if(code===0)  return 'céu limpo';
  if(code<=2)   return 'parcialmente nublado';
  if(code<=3)   return 'nublado';
  if(code<=48)  return 'névoa';
  if(code<=57)  return 'garoa';
  if(code<=67)  return 'chuva';
  if(code<=77)  return 'neve';
  if(code<=82)  return 'chuva forte';
  if(code<=99)  return 'trovoada';
  return 'tempo incerto';
}

async function loadWeather(){
  try{
    // Get location
    const geoRes = await fetch('https://ipapi.co/json/');
    const geo    = await geoRes.json();
    const city   = geo.city || 'sua cidade';
    const lat    = geo.latitude;
    const lon    = geo.longitude;

    // Get weather from Open-Meteo (free, no key needed)
    const wRes  = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&temperature_unit=celsius`);
    const wData = await wRes.json();
    const curr  = wData.current;
    const temp  = Math.round(curr.temperature_2m);
    const code  = curr.weather_code;
    const isDay = curr.is_day === 1;
    const icon  = weatherIcon(code, isDay);
    const desc  = weatherDesc(code);

    // Update header strip
    document.getElementById('weatherIcon').textContent = weatherIcon(code, isDay);
    document.getElementById('weatherText').textContent = `${city} · ${temp}°C · ${desc}`;
    document.getElementById('weatherStrip').style.display = 'flex';

    // Update welcome overlay
    document.getElementById('welcomeWeather').textContent =
      `${city} está com ${temp}°C e ${desc} agora`;

  } catch(e){
    // silently ignore weather errors
  }
}

function enterCafe(){
  const ov = document.getElementById('welcomeOverlay');
  ov.classList.add('hiding');
  setTimeout(()=>ov.remove(), 500);
}

// Init welcome screen
(function initWelcome(){
  // Pick random message
  const msg = welcomeMsgs[Math.floor(Math.random()*welcomeMsgs.length)];
  document.getElementById('welcomeMsg').textContent = msg;

  // Greeting + time
  document.getElementById('welcomeTime').textContent =
    getGreeting() + ' · ' + formatTime();

  // Load weather
  loadWeather();
})();

// ═══════════════════════════════════════
// DO NOT DISTURB MODE
// ═══════════════════════════════════════
let dndActive = false;
function toggleDND(){
  dndActive = !dndActive;
  document.body.classList.toggle('dnd', dndActive);
  const btn = document.getElementById('dndBtn');
  btn.classList.toggle('active', dndActive);
  btn.title = dndActive ? 'Sair do Modo Silêncio' : 'Modo Silêncio';
  btn.textContent = dndActive ? '🌙' : '🌑';
}

// ═══════════════════════════════════════
// PIXEL ART CAFÉ ANIMATION
// ═══════════════════════════════════════
(function(){
  const cv = document.getElementById('cafeCanvas');
  const cx = cv.getContext('2d');

  // Pixel scale — each "pixel" is SCALE real pixels
  const SCALE = 4;
  let W, H, PW, PH;

  function resizeCafe(){
    W = cv.offsetWidth; H = cv.offsetHeight;
    cv.width  = W;
    cv.height = H;
    PW = Math.ceil(W / SCALE);
    PH = Math.ceil(H / SCALE);
  }
  resizeCafe();
  window.addEventListener('resize', resizeCafe);

  // ── Palette ──
  const C = {
    floor:    '#c4a882',
    floorAlt: '#b89a72',
    wall:     '#e8dcc8',
    wallDark: '#d4c4a8',
    counter:  '#8b5e3c',
    counterTop:'#a87048',
    wood:     '#6b3f1f',
    woodLight:'#9b6040',
    stool:    '#7a4f28',
    stoolTop: '#5c3518',
    window:   '#a8cce0',
    windowFr: '#6b3f1f',
    curtainL: '#c4826a',
    curtainR: '#c4826a',
    rain:     '#88b8d0',
    table:    '#8b5e3c',
    tableLeg: '#6b3f1f',
    cupBody:  '#f0e8d8',
    cupRim:   '#d4b896',
    coffee:   '#4a2810',
    steam:    'rgba(245,239,228,0.7)',
    book1:    '#c4826a',
    book2:    '#7a9e7e',
    book3:    '#9b8ea8',
    lamp:     '#f5c842',
    lampBase: '#8b5e3c',
    lampShade:'#d4a054',
    plant:    '#7a9e7e',
    plantDark:'#4a6e4e',
    pot:      '#c4826a',
    catBody:  '#2e1a0e',
    catEye:   '#f5c842',
    signText: '#2e1a0e',
    chalkBg:  '#3a5a3a',
    chalkTxt: '#e8f0e8',
    shelf:    '#8b5e3c',
    jarAmb:   '#d4a054',
    sky:      '#c8dde8',
    star:     '#f5e898',
    moon:     '#f5e878',
    cozy:     'rgba(245,180,80,0.08)',
  };

  // ── Helpers ──
  function px(x,y,w,h,color){ cx.fillStyle=color; cx.fillRect(x*SCALE,y*SCALE,w*SCALE,h*SCALE) }
  function row(y,x1,x2,color){ px(x1,y,x2-x1,1,color) }

  // ── Animation state ──
  let tick = 0;
  const steamFrames = [0,1,2,3,2,1];

  // Rain drops
  const rainDrops = Array.from({length:28},()=>({
    x: Math.floor(Math.random()*PW),
    y: Math.floor(Math.random()*PH),
    spd: 1 + Math.random()*1.5,
  }));

  // Cat blink
  let catBlink = 0, catBlinkTimer = 0;

  // Steam offsets per cup
  const steamOf = [0,1,2,1,0];

  // Floating music notes
  const notes = [{x:12,y:20,dy:0,t:0},{x:30,y:18,dy:0,t:40},{x:PW-14,y:22,dy:0,t:20}];

  // ── Draw scene ──
  function drawScene(){
    const p = PW, q = PH;

    // --- SKY / BACKGROUND (outside window) ---
    // We'll draw everything in pixel units

    // Wall
    for(let y=0;y<q;y++){
      const c = (y%4<2) ? C.wall : C.wallDark;
      row(y,0,p,c);
    }

    // ── Cozy warm glow overlay (drawn via fillRect on canvas directly) ──
    cx.fillStyle=C.cozy;
    cx.fillRect(0,0,W,H);

    // ── FLOOR ──
    const floorY = Math.floor(q*0.65);
    for(let y=floorY;y<q;y++){
      const c=(Math.floor(y/2)+Math.floor(0/3))%2===0 ? C.floor : C.floorAlt;
      for(let x=0;x<p;x++){
        const cc=(Math.floor(x/3)+Math.floor(y/2))%2===0 ? C.floor : C.floorAlt;
        px(x,y,1,1,cc);
      }
    }

    // ── WINDOW (back wall, left side) ──
    const wX=4, wY=5, wW=22, wH=28;
    // Sky outside
    for(let y=wY;y<wY+wH;y++)
      for(let x=wX;x<wX+wW;x++)
        px(x,y,1,1,C.sky);

    // Moon
    px(wX+16,wY+2,4,4,C.moon);
    px(wX+17,wY+2,2,2,'#f0d860'); // shadow

    // Stars (twinkling)
    const starPos=[[wX+3,wY+3],[wX+8,wY+6],[wX+13,wY+2],[wX+19,wY+7],[wX+6,wY+12],[wX+20,wY+14]];
    starPos.forEach(([sx,sy],i)=>{
      const vis = Math.sin(tick*0.05+i*1.2)>0;
      if(vis) px(sx,sy,1,1,C.star);
    });

    // Rain outside window
    rainDrops.forEach(d=>{
      if(d.x>=wX && d.x<wX+wW && d.y>=wY && d.y<wY+wH){
        px(d.x,d.y,1,2,C.rain);
      }
    });

    // Window frame
    // top/bottom bars
    px(wX,wY,wW,1,C.windowFr);
    px(wX,wY+wH,wW,1,C.windowFr);
    // left/right
    px(wX,wY,1,wH,C.windowFr);
    px(wX+wW-1,wY,1,wH,C.windowFr);
    // cross
    px(wX,wY+Math.floor(wH/2),wW,1,C.windowFr);
    px(wX+Math.floor(wW/2),wY,1,wH,C.windowFr);

    // Curtains
    for(let y=wY;y<wY+wH+2;y++){
      px(wX-3,y,3,1,C.curtainL);
      px(wX+wW,y,3,1,C.curtainR);
      // curtain fold shading
      if(y%3===0){
        px(wX-2,y,1,1,'rgba(0,0,0,0.12)');
        px(wX+wW+1,y,1,1,'rgba(0,0,0,0.12)');
      }
    }
    // curtain top rod
    px(wX-4,wY-1,wW+8,1,C.wood);

    // ── BOOKSHELF (upper right) ──
    const shX=Math.floor(p*0.6), shY=8, shW=Math.floor(p*0.35), shH=2;
    px(shX,shY,shW,shH,C.shelf);
    px(shX,shY+shH,1,8,C.shelf); // left support
    px(shX+shW-1,shY+shH,1,8,C.shelf); // right support
    // Books
    const books=[
      {c:C.book1,w:4},{c:C.book3,w:3},{c:C.book2,w:5},
      {c:C.book1,w:3},{c:C.book3,w:4},{c:C.book2,w:3},
    ];
    let bx=shX+1;
    books.forEach(b=>{
      px(bx,shY-6,b.w,6,b.c);
      px(bx,shY-6,b.w,1,'rgba(255,255,255,0.2)'); // highlight top
      bx+=b.w+1;
    });

    // Jar on shelf
    px(shX+shW-8,shY-5,5,5,C.jarAmb);
    px(shX+shW-7,shY-6,3,1,C.wood); // lid
    px(shX+shW-8,shY-5,1,5,'rgba(255,255,255,0.18)'); // shine

    // ── LAMP (hanging, center-right) ──
    const lX=Math.floor(p*0.72), lY=2;
    px(lX,lY,1,6,C.lampBase); // cord
    // shade
    px(lX-4,lY+6,9,1,C.wood);
    px(lX-5,lY+7,11,5,C.lampShade);
    px(lX-3,lY+12,7,1,C.wood);
    // glow
    const glowR=Math.floor(6+Math.sin(tick*0.04)*1);
    cx.fillStyle='rgba(245,200,80,0.13)';
    cx.beginPath();
    cx.arc((lX)*SCALE,(lY+14)*SCALE,glowR*SCALE,0,Math.PI*2);
    cx.fill();

    // ── COUNTER (right side) ──
    const cX=Math.floor(p*0.55), cY=floorY-14, cW=p-cX, cH=14;
    // Counter body
    for(let y=cY;y<cY+cH;y++)
      px(cX,y,cW,1,y===cY?C.counterTop:C.counter);
    // Wood panel detail
    for(let y=cY+2;y<cY+cH;y+=4)
      px(cX+1,y,cW-2,1,C.woodLight);

    // ── STOOLS ──
    const stools=[{x:cX-5},{x:cX-12}];
    stools.forEach(s=>{
      px(s.x,floorY-6,6,2,C.stoolTop);
      px(s.x+1,floorY-4,4,1,C.stool);
      px(s.x+2,floorY-3,2,3,C.stool);
      // legs
      px(s.x,floorY,1,3,C.wood);
      px(s.x+5,floorY,1,3,C.wood);
    });

    // ── CUPS ON COUNTER ──
    const cups=[{x:cX+3},{x:cX+9}];
    const sf = Math.floor(tick/8)%steamFrames.length;
    cups.forEach((cup,i)=>{
      // saucer
      px(cup.x-1,cY-1,7,1,C.cupRim);
      // cup body
      px(cup.x,cY-4,5,3,C.cupBody);
      px(cup.x,cY-4,1,3,'rgba(0,0,0,0.08)'); // shadow
      // coffee inside
      px(cup.x+1,cY-3,3,1,C.coffee);
      // handle
      px(cup.x+5,cY-3,1,2,C.cupRim);
      // Steam
      const sOff=steamOf[(sf+i*2)%5];
      if(tick%4<3){
        cx.fillStyle=C.steam;
        cx.fillRect((cup.x+1+sOff)*SCALE,(cY-6)*SCALE,SCALE,SCALE*2);
        cx.fillRect((cup.x+3-sOff)*SCALE,(cY-8)*SCALE,SCALE,SCALE*2);
      }
    });

    // ── PLANT (left corner) ──
    const pX=1, pY=floorY-10;
    px(pX+1,pY+5,4,5,C.pot);
    px(pX,pY+5,1,5,'rgba(0,0,0,0.15)'); // pot shadow
    // leaves
    const leafWave=Math.floor(Math.sin(tick*0.03)*1);
    [[0,-2,2],[2,-4,2],[4,-2,2],[-1,-1,2],[5,-1,2],[1,-5,2],[3,-6,2]].forEach(([lx,ly,lw])=>{
      px(pX+2+lx+leafWave,pY+ly,lw,2,C.plant);
    });
    [[1,-1,1],[3,-3,1]].forEach(([lx,ly,lw])=>{
      px(pX+2+lx,pY+ly,lw,1,C.plantDark);
    });

    // ── TABLE (foreground left) ──
    const tX=2, tY=floorY+2, tW=18, tH=2;
    px(tX,tY,tW,tH,C.table);
    px(tX,tY,tW,1,C.counterTop); // highlight
    px(tX+2,tY+tH,2,6,C.tableLeg);
    px(tX+tW-4,tY+tH,2,6,C.tableLeg);

    // Cup on table
    const tcX=tX+5, tcY=tY-3;
    px(tcX-1,tcY+2,7,1,C.cupRim);
    px(tcX,tcY,5,2,C.cupBody);
    px(tcX+1,tcY+1,3,1,C.coffee);
    px(tcX+5,tcY,1,2,C.cupRim);
    // steam on table cup
    if(tick%6<4){
      cx.fillStyle=C.steam;
      cx.fillRect((tcX+1)*SCALE,(tcY-2)*SCALE,SCALE,SCALE*2);
    }

    // ── CAT (sitting on counter right side) ──
    const catX=cX+cW-10, catY=cY-7;
    catBlinkTimer++;
    if(catBlinkTimer>80){ catBlink=1; if(catBlinkTimer>85){catBlink=0;catBlinkTimer=0} }
    // body
    px(catX,catY+2,7,5,C.catBody);
    // head
    px(catX+1,catY-2,5,4,C.catBody);
    // ears
    px(catX+1,catY-3,2,1,C.catBody);
    px(catX+4,catY-3,2,1,C.catBody);
    // eyes
    if(catBlink===0){
      px(catX+2,catY-1,1,1,C.catEye);
      px(catX+5,catY-1,1,1,C.catEye);
    } else {
      px(catX+2,catY,2,1,C.catBody); // closed eye line
      px(catX+5,catY,1,1,C.catBody);
    }
    // tail
    px(catX+7,catY+3,2,1,C.catBody);
    px(catX+8,catY+2,1,1,C.catBody);
    px(catX+8,catY+1,1,1,C.catBody);

    // ── CHALKBOARD (wall center) ──
    const cbX=Math.floor(p*0.28), cbY=8, cbW=20, cbH=16;
    px(cbX-1,cbY-1,cbW+2,cbH+2,C.wood); // frame
    px(cbX,cbY,cbW,cbH,C.chalkBg);
    // chalk text lines (simulated)
    [[2,3,10],[2,6,14],[2,9,8],[4,12,12]].forEach(([lx,ly,lw])=>{
      px(cbX+lx,cbY+ly,lw,1,C.chalkTxt);
    });
    // music note on board
    px(cbX+14,cbY+3,1,3,C.chalkTxt);
    px(cbX+14,cbY+3,2,1,C.chalkTxt);
    px(cbX+13,cbY+6,2,1,C.chalkTxt);

    // ── FLOATING MUSIC NOTES ──
    notes.forEach((n,i)=>{
      n.t+=0.03;
      const ny=n.y + Math.sin(n.t)*3 - (tick*0.015+i*0.4)%12;
      const op=0.3+Math.sin(n.t*2)*0.2;
      cx.fillStyle=`rgba(107,63,31,${op})`;
      // note head
      cx.fillRect(n.x*SCALE, Math.round(ny)*SCALE, SCALE, SCALE);
      // note stem
      cx.fillRect((n.x+1)*SCALE, (Math.round(ny)-3)*SCALE, 1, SCALE*3);
      // reset when too high
      if(ny<0) n.y=PH*0.4;
    });

    // ── UPDATE RAIN ──
    rainDrops.forEach(d=>{
      d.y+=d.spd;
      if(d.y>PH) { d.y=0; d.x=Math.floor(Math.random()*PW); }
    });

    tick++;
  }

  function loop(){
    cx.clearRect(0,0,W,H);
    drawScene();
    requestAnimationFrame(loop);
  }
  loop();
})();

// ── Fallback: qualquer <img> que falhar ao carregar recebe ícone BI ──
document.querySelectorAll('img').forEach(img=>{
  img.addEventListener('error', function(){
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#b8834a,#d4a054)';
    wrap.textContent = '🎵';
    wrap.style.fontSize = '2.8rem';
    this.parentNode.replaceChild(wrap, this);
  });
});
</script>
