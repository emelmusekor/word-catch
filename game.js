/* 워드 캐치! — 낱말 잡기 액션 */
(function(){
'use strict';
const C = window.ENG_CONTENT;
const $ = s => document.querySelector(s);
const K = 'word-catch:';
const store = {
  get(k, d){ try{ const v = localStorage.getItem(K+k); return v==null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(K+k, JSON.stringify(v)); }catch(e){} }
};
window.onerror = (m,s,l) => { document.title = 'ERR '+m+' @'+l; };

/* ---------- 데이터 ---------- */
const units = g => C['g'+g];
const STAGES = [
  {id:'listen', name:'듣고 잡기', icon:'ear'},
  {id:'mean',   name:'뜻 보고 잡기', icon:'bub'},
  {id:'pic',    name:'그림 보고 잡기', icon:'pic'},
  {id:'sent',   name:'문장 잡기', icon:'lines'},
  {id:'spell',  name:'철자 완성', icon:'abc'},
  {id:'boss',   name:'단원 보스', icon:'boss'},
  {id:'speed',  name:'스피드 도전', icon:'bolt'}
];
const spellable = w => /^[A-Za-z]+$/.test(w.en) && w.en.length>=3 && w.en.length<=9;
const koTok = s => s.replace(/\(.*?\)/g,'').split(/[,\s.?!]+/).map(x=>x.trim()).filter(Boolean);
function wordConflict(a,b){
  const x=a.en.toLowerCase(), y=b.en.toLowerCase();
  if(x===y) return true;
  const rx=new RegExp('\\b'+y.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b'), ry=new RegExp('\\b'+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b');
  if(rx.test(x)||ry.test(y)) return true;
  if(a.ko===b.ko || a.ko.includes(b.ko) || b.ko.includes(a.ko)) return true;
  const t=koTok(a.ko), u=koTok(b.ko);
  if(t.some(z=>u.includes(z))) return true;
  if(a.emoji && a.emoji===b.emoji) return true;
  return false;
}
const sentConflict = (a,b) => a.en.toLowerCase()===b.en.toLowerCase() || a.ko===b.ko;
const rnd = n => Math.floor(Math.random()*n);
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function allWords(g){ const r=[]; units(g).forEach((u,i)=>u.words.forEach(w=>r.push(Object.assign({u:i+1},w)))); return r; }
function allSents(g){ const r=[]; units(g).forEach((u,i)=>u.sentences.forEach(w=>r.push(Object.assign({u:i+1},w)))); return r; }
const wKey = w => 'w:'+w.en, sKey = s => 's:'+s.en;
function unitTotal(g,u){ const U=units(g)[u-1]; return U.words.length + U.sentences.length; }

/* ---------- 기록 ---------- */
let prog = {g4:store.get('prog4',{}), g6:store.get('prog6',{})};
const saveProg = g => store.set('prog'+g, prog['g'+g]);
function up(g,u){ const P=prog['g'+g]; const o=P[u] || (P[u]={stars:[0,0,0,0,0,0,0],mast:{}}); while(o.stars.length<7) o.stars.push(0); return o; }
function mastCount(g,u){ return Object.keys(up(g,u).mast).length; }
function clearedCount(g,u){ return up(g,u).stars.filter(x=>x>0).length; }
function medal(g,u){ const p=up(g,u), c=clearedCount(g,u), s=p.stars.reduce((a,b)=>a+b,0); if(c>=7&&s>=18) return 3; if(c>=6) return 2; if(c>=3) return 1; return 0; }
function chalBest(g){ return store.get('chal'+g,{n:0,combo:0}); }
function totalStars(){
  let t=0; for(const g of [4,6]){ const P=prog['g'+g]; for(const u in P) t+=P[u].stars.reduce((a,b)=>a+b,0); t+=chalTier(chalBest(g).n)*2; }
  return t;
}
function chalTier(n){ return n>=40?3:n>=25?2:n>=10?1:0; }
const CHARS = [
  {name:'동글이', col:'#ffcf4a', belly:'#fff1b8', ear:'round', need:0},
  {name:'야옹이', col:'#ff9d5c', belly:'#ffe3c9', ear:'point', need:5},
  {name:'토순이', col:'#f6a9cc', belly:'#ffeaf3', ear:'long', need:15},
  {name:'개굴이', col:'#7ed56f', belly:'#e5ffd9', ear:'frog', need:30},
  {name:'판다', col:'#ffffff', belly:'#f1f1f1', ear:'panda', need:50},
  {name:'비비봇', col:'#8cc4ff', belly:'#dff0ff', ear:'bot', need:80}
];
const unlockedN = () => { const t=totalStars(); return CHARS.filter(c=>t>=c.need).length; };
let charSel = store.get('char',0);
let sel = store.get('sel',{g:4,u:0});

/* ---------- 소리 ---------- */
let sndOn = store.get('snd',true), ac=null;
function actx(){ if(!ac){ try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(ac&&ac.state==='suspended') ac.resume(); return ac; }
function tone(f,d,type,v,delay){
  if(!sndOn) return; const a=actx(); if(!a) return;
  const t=a.currentTime+(delay||0), o=a.createOscillator(), g=a.createGain();
  o.type=type||'sine'; o.frequency.setValueAtTime(f,t); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v||.15,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+d+.02);
}
const SFX = {
  catch(c){ const b=523*Math.pow(1.0595,Math.min(c,12)); tone(b,.12,'triangle',.2); tone(b*1.5,.16,'sine',.14,.07); },
  wrong(){ tone(190,.25,'sawtooth',.14); tone(140,.3,'square',.08,.1); },
  miss(){ tone(400,.15,'sine',.14); tone(300,.2,'sine',.14,.12); tone(220,.3,'sine',.14,.25); },
  win(){ [523,659,784,1047,1319].forEach((f,i)=>tone(f,.25,'triangle',.18,i*.12)); },
  lose(){ [392,330,262,196].forEach((f,i)=>tone(f,.3,'sine',.16,i*.18)); },
  tap(){ tone(660,.07,'triangle',.12); },
  boss(){ tone(120,.35,'sawtooth',.12); tone(90,.4,'square',.08,.1); }
};
const SVG = {
  snd: on => on ? '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="#23305a"/><path d="M15 8.5a5 5 0 010 7M17.5 6a8.5 8.5 0 010 12" stroke="#23305a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="#23305a"/><path d="M16 9l6 6M22 9l-6 6" stroke="#e5484d" stroke-width="2.4" stroke-linecap="round"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1.5" fill="#23305a"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="#23305a"/></svg>',
  speaker: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="#fff"/><path d="M15 8.5a5 5 0 010 7M17.5 6a8.5 8.5 0 010 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  heart: f => '<svg viewBox="0 0 24 24"><path d="M12 21C4 14.5 2 10 2 7.2 2 4.6 4 3 6.3 3 8.6 3 10.8 4.4 12 6.7 13.2 4.4 15.4 3 17.7 3 20 3 22 4.6 22 7.2 22 10 20 14.5 12 21z" fill="'+(f?'#ff4d6a':'#c9d3ea')+'" stroke="#fff" stroke-width="1.6"/></svg>',
  star: f => '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.7 5.7 21.4l1.5-7.1L1.800 9.400l7.200-.8z" fill="'+(f?'#ffc928':'#d6deef')+'" stroke="'+(f?'#e49500':'#b4c0da')+'" stroke-width="1.2" stroke-linejoin="round"/></svg>'
};
function stageIcon(k){
  const s='<svg class="ic" viewBox="0 0 60 60">';
  const m={
    ear:'<circle cx="30" cy="30" r="26" fill="#5fb4ff"/><path d="M14 26v8h8l10 8V18l-10 8h-8z" fill="#fff"/><path d="M38 23a9 9 0 010 14M43 18a16 16 0 010 24" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    bub:'<circle cx="30" cy="30" r="26" fill="#ff8f6b"/><path d="M13 20a6 6 0 016-6h22a6 6 0 016 6v13a6 6 0 01-6 6H27l-9 8v-8h0a6 6 0 01-5-6z" fill="#fff"/><text x="30" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#ff5e5e" font-family="Malgun Gothic,sans-serif">뜻</text>',
    pic:'<circle cx="30" cy="30" r="26" fill="#37c871"/><rect x="13" y="15" width="34" height="28" rx="5" fill="#fff"/><circle cx="23" cy="25" r="4" fill="#ffc928"/><path d="M15 41l10-11 7 7 6-5 8 9z" fill="#37c871"/>',
    lines:'<circle cx="30" cy="30" r="26" fill="#c46bff"/><rect x="13" y="17" width="34" height="6" rx="3" fill="#fff"/><rect x="13" y="27" width="26" height="6" rx="3" fill="#fff"/><rect x="13" y="37" width="30" height="6" rx="3" fill="#fff"/>',
    abc:'<circle cx="30" cy="30" r="26" fill="#ffb62e"/><text x="30" y="38" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="Arial,sans-serif">Ab_</text>',
    bolt:'<circle cx="30" cy="30" r="26" fill="#ff7a1a"/><path d="M34 8L16 34h11l-3 18 20-28H32z" fill="#fff"/>',
    boss:'<circle cx="30" cy="30" r="26" fill="#ff5e7e"/><path d="M12 36c0-12 8-20 18-20s18 8 18 20c0 6-8 9-18 9s-18-3-18-9z" fill="#fff"/><circle cx="23" cy="31" r="4" fill="#3a2a5a"/><circle cx="37" cy="31" r="4" fill="#3a2a5a"/><path d="M22 40l4-4 4 4 4-4 4 4" stroke="#3a2a5a" stroke-width="2.5" fill="none" stroke-linejoin="round"/><path d="M14 20l5 8M46 20l-5 8" stroke="#ffc928" stroke-width="5" stroke-linecap="round"/>'
  };
  return s+m[k]+'</svg>';
}
const sigil = (g,u,s,gold) => stickerSVG(s,(u*37+s*11)%360,gold,String(u));
function stickerSVG(shape,hue,gold,label){
  const col='hsl('+hue+' 78% 58%)', dk='hsl('+hue+' 70% 40%)';
  const body = [
    '<polygon points="50,6 61,36 93,38 68,58 77,90 50,72 23,90 32,58 7,38 39,36" fill="'+col+'" stroke="'+dk+'" stroke-width="4" stroke-linejoin="round"/>',
    '<path d="M50 90C8 60 4 28 27 18c12-4 21 4 23 13 2-9 11-17 23-13 23 10 19 42-23 72z" fill="'+col+'" stroke="'+dk+'" stroke-width="4"/>',
    '<circle cx="50" cy="50" r="42" fill="'+col+'" stroke="'+dk+'" stroke-width="4"/><circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 5"/>',
    '<polygon points="50,6 90,28 90,72 50,94 10,72 10,28" fill="'+col+'" stroke="'+dk+'" stroke-width="4" stroke-linejoin="round"/>',
    '<path d="M24 72a16 16 0 010-30 20 20 0 0138-8 18 18 0 0114 38z" fill="'+col+'" stroke="'+dk+'" stroke-width="4" stroke-linejoin="round"/>',
    '<polygon points="50,4 95,50 50,96 5,50" fill="'+col+'" stroke="'+dk+'" stroke-width="4" stroke-linejoin="round"/>'
  ][shape%6];
  return '<svg viewBox="0 0 100 100">'+(gold?'<circle cx="50" cy="50" r="49" fill="#ffe27a"/>':'')+body+'<text x="50" y="62" text-anchor="middle" font-size="34" font-weight="900" fill="#fff" font-family="Arial,sans-serif" stroke="'+dk+'" stroke-width="1.5" paint-order="stroke">'+label+'</text></svg>';
}

/* ---------- 영어 읽어 주기 ---------- */
let enVoice=null, ttsState='unknown'; // unknown / ok / none
function pickVoice(){
  if(!('speechSynthesis' in window)){ ttsState='none'; return; }
  const v = speechSynthesis.getVoices();
  if(!v.length) return;
  const en = v.filter(x=>/^en[-_]/i.test(x.lang));
  if(!en.length){ ttsState='none'; return; }
  enVoice = en.find(x=>/en[-_]US/i.test(x.lang) && /(Google|Samantha|Aria|Jenny|Zira|Natural)/i.test(x.name)) || en.find(x=>/en[-_]US/i.test(x.lang)) || en[0];
  ttsState='ok';
}
if('speechSynthesis' in window){ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; setTimeout(pickVoice,1200); } else ttsState='none';
const ttsAvail = () => ttsState!=='none';
function say(text){
  if(!sndOn || !ttsAvail()) return;
  try{
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\bTV\b/g,'T V'));
    u.lang='en-US'; if(enVoice) u.voice=enVoice;
    u.rate = G.grade===6 ? .9 : .78; u.pitch=1.05;
    speechSynthesis.speak(u);
  }catch(e){}
}

/* ---------- 화면 ---------- */
const screens = ['title','stages','game','coll'];
function show(id){ screens.forEach(s=>$('#'+s).classList.toggle('show', s===id)); G.screen=id; }
function refreshSnd(){ $('#bSound').innerHTML=SVG.snd(sndOn); $('#pSound').textContent='소리 '+(sndOn?'켬':'끔'); }
function toggleSnd(){ sndOn=!sndOn; store.set('snd',sndOn); if(!sndOn){ try{speechSynthesis.cancel();}catch(e){} } refreshSnd(); if(sndOn) SFX.tap(); }

const bestKey = () => (G.chal?G.grade+'-0-0':G.grade+'-'+G.unit+'-'+(G.stage+1));
function renderTitle(){
  $('#bColl').innerHTML='<img src="'+charURL(Math.min(charSel,unlockedN()-1))+'" alt="">모음집';
  document.querySelectorAll('#title .gb').forEach(b=>b.classList.toggle('on',+b.dataset.g===sel.g));
  const grid=$('#unitGrid'); grid.innerHTML='';
  units(sel.g).forEach((U,i)=>{
    const u=i+1, b=document.createElement('button'); b.className='uc'; b.style.setProperty('--h',(u*29+200)%360);
    const m=medal(sel.g,u);
    b.innerHTML='<span class="no">'+u+'</span><b></b><small></small><div class="st">🌟 '+mastCount(sel.g,u)+'/'+unitTotal(sel.g,u)+'</div>'+(m?'<span class="md">'+['','🥉','🥈','🥇'][m]+'</span>':'');
    b.querySelector('b').textContent=U.title; b.querySelector('small').textContent=U.titleKo;
    b.onclick=()=>{ SFX.tap(); openStages(u); };
    grid.appendChild(b);
  });
  const cb=chalBest(sel.g), c=document.createElement('button'); c.className='uc chal';
  c.innerHTML='<span class="no">!</span><b>도전! 단원 섞어 잡기</b><small>하트 3개로 끝까지 버텨요</small><div class="st">'+(cb.n?'최고 '+cb.n+'개 · 콤보 '+cb.combo:'아직 도전 전')+'</div>'+(chalTier(cb.n)?'<span class="md">'+['','🥉','🥈','🥇'][chalTier(cb.n)]+'</span>':'');
  c.onclick=()=>{ SFX.tap(); startStage(sel.g,0,0); };
  grid.appendChild(c);
}
function openStages(u){
  sel.u=u; store.set('sel',sel);
  try{ CL.open({grade:sel.g,unit:u,done:clearedCount(sel.g,u),starSum:up(sel.g,u).stars.reduce((a,b)=>a+b,0),learned:mastCount(sel.g,u),total:unitTotal(sel.g,u)}); }catch(e){}
  const U=units(sel.g)[u-1], p=up(sel.g,u);
  $('#stTitle').innerHTML=U.title+'<small>'+U.titleKo+'</small>';
  $('#stMast').textContent='🌟 '+mastCount(sel.g,u)+'/'+unitTotal(sel.g,u);
  const grid=$('#stGrid'); grid.innerHTML='';
  STAGES.forEach((S,i)=>{
    if(i===0||i===3){ const hd=document.createElement('div'); hd.className='grp'; hd.textContent=i===0?'첫 번째 시간 · 낱말 익히기':'두 번째 시간 · 문장과 도전'; grid.appendChild(hd); }
    const open = i===0 || p.stars[i-1]>0, b=document.createElement('button');
    b.className='sc'+(open?'':' lock')+(S.id==='boss'?' boss':'');
    b.innerHTML=stageIcon(S.icon)+'<b>'+(i+1)+'. '+S.name+'</b><div class="stars">'+[1,2,3].map(n=>SVG.star(p.stars[i]>=n)).join('')+'</div>';
    if(!open) b.insertAdjacentHTML('beforeend','<svg class="lk" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="3" fill="#6a7aa6"/><path d="M8 10V7a4 4 0 018 0v3" stroke="#6a7aa6" stroke-width="3" fill="none"/></svg>');
    b.onclick=open ? ()=>{ SFX.tap(); startStage(sel.g,u,i); } : ()=>{ SFX.wrong(); b.classList.remove('shk'); void b.offsetWidth; b.classList.add('shk'); };
    grid.appendChild(b);
  });
  show('stages');
}

/* 캐릭터 그리기 */
function drawChar(ctx,ch,x,y,s,t,mood){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  const bob = Math.sin(t*5)*1.6;
  // 발
  ctx.fillStyle=ch.col==='#ffffff'?'#2b2b3a':shade(ch.col,-25);
  ctx.beginPath(); ctx.ellipse(-16,-4,13,7,0,0,7); ctx.ellipse(16,-4,13,7,0,0,7); ctx.fill();
  // 귀/안테나 (몸 뒤)
  const hy=-44+bob;
  ctx.fillStyle=ch.ear==='panda'?'#2b2b3a':ch.col; ctx.strokeStyle=shade(ch.col,-30); ctx.lineWidth=2;
  if(ch.ear==='round'||ch.ear==='panda'){ circ(ctx,-24,hy-24,10); circ(ctx,24,hy-24,10); }
  if(ch.ear==='point'){ tri(ctx,-30,hy-12,-14,hy-34,-6,hy-18); tri(ctx,30,hy-12,14,hy-34,6,hy-18); ctx.fillStyle='#ffd1d9'; tri(ctx,-24,hy-16,-15,hy-28,-11,hy-18); tri(ctx,24,hy-16,15,hy-28,11,hy-18); }
  if(ch.ear==='long'){ ctx.beginPath(); ctx.ellipse(-14,hy-38,8,22,-.15,0,7); ctx.ellipse(14,hy-38,8,22,.15,0,7); ctx.fill(); ctx.stroke(); ctx.fillStyle='#ffd1d9'; ctx.beginPath(); ctx.ellipse(-14,hy-38,4,15,-.15,0,7); ctx.ellipse(14,hy-38,4,15,.15,0,7); ctx.fill(); }
  if(ch.ear==='bot'){ ctx.strokeStyle='#5a6b8c'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(0,hy-30); ctx.lineTo(0,hy-46); ctx.stroke(); ctx.fillStyle='#ff5e5e'; circ(ctx,0,hy-48+Math.sin(t*8)*1.5,5); }
  // 몸통
  ctx.fillStyle=ch.col; ctx.strokeStyle=shade(ch.col,-30); ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.ellipse(0,hy+2,34,32,0,0,7); ctx.fill(); ctx.stroke();
  if(ch.ear==='frog'){ ctx.fillStyle=ch.col; circ(ctx,-18,hy-30,11); circ(ctx,18,hy-30,11); ctx.stroke(); ctx.fillStyle='#fff'; circ(ctx,-18,hy-31,7); circ(ctx,18,hy-31,7); ctx.fillStyle='#2b2b3a'; circ(ctx,-17,hy-30,3.5); circ(ctx,19,hy-30,3.5); }
  if(ch.ear==='panda'){ ctx.fillStyle='#2b2b3a'; ctx.beginPath(); ctx.ellipse(-14,hy-2,8,10,.4,0,7); ctx.ellipse(14,hy-2,8,10,-.4,0,7); ctx.fill(); }
  ctx.fillStyle=ch.belly; ctx.beginPath(); ctx.ellipse(0,hy+14,20,15,0,0,7); ctx.fill();
  // 팔 + 양동이
  ctx.strokeStyle=shade(ch.col,-30); ctx.lineWidth=7; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-28,hy+4); ctx.lineTo(-30,-98); ctx.moveTo(28,hy+4); ctx.lineTo(30,-98); ctx.stroke();
  ctx.strokeStyle=ch.col; ctx.lineWidth=4.5; ctx.beginPath(); ctx.moveTo(-28,hy+4); ctx.lineTo(-30,-98); ctx.moveTo(28,hy+4); ctx.lineTo(30,-98); ctx.stroke();
  // 양동이
  ctx.fillStyle='#e0603a'; ctx.strokeStyle='#8a3418'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-42,-114); ctx.lineTo(42,-114); ctx.lineTo(34,-84); ctx.lineTo(-34,-84); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#ffb05a'; ctx.fillRect(-37,-104,74,5);
  ctx.fillStyle='#f4885a'; ctx.beginPath(); ctx.ellipse(0,-114,42,6,0,0,7); ctx.fill(); ctx.stroke();
  // 얼굴
  const blink = (Math.floor(t*0.8)%4===3) && (t*0.8%1)<.12;
  ctx.fillStyle=ch.ear==='bot'?'#1d2d52':'#2b2b3a';
  if(ch.ear==='bot'){ rr(ctx,-22,hy-14,44,22,8); ctx.fill(); ctx.fillStyle='#7df0ff'; if(!blink){ circ(ctx,-9,hy-3,4.5); circ(ctx,9,hy-3,4.5); } }
  else if(ch.ear!=='frog'||true){
    if(mood==='sad'){ ctx.strokeStyle='#2b2b3a'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-16,hy-4); ctx.lineTo(-8,hy-8); ctx.moveTo(16,hy-4); ctx.lineTo(8,hy-8); ctx.stroke(); }
    else if(blink){ ctx.strokeStyle='#2b2b3a'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-17,hy-4); ctx.lineTo(-8,hy-4); ctx.moveTo(17,hy-4); ctx.lineTo(8,hy-4); ctx.stroke(); }
    else { circ(ctx,-12,hy-4,5); circ(ctx,12,hy-4,5); ctx.fillStyle='#fff'; circ(ctx,-10.5,hy-6,1.8); circ(ctx,13.5,hy-6,1.8); }
  }
  ctx.fillStyle='rgba(255,120,140,.45)'; if(ch.ear!=='bot'){ circ(ctx,-22,hy+6,5); circ(ctx,22,hy+6,5); }
  ctx.strokeStyle=ch.ear==='bot'?'#7df0ff':'#2b2b3a'; ctx.fillStyle='#8a2b3a'; ctx.lineWidth=2.5;
  if(mood==='happy'){ ctx.beginPath(); ctx.arc(0,hy+6,8,0,Math.PI); ctx.closePath(); ctx.fill(); }
  else if(mood==='sad'){ ctx.beginPath(); ctx.arc(0,hy+14,7,Math.PI*1.1,Math.PI*1.9); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0,hy+5,6,.15,Math.PI-.15); ctx.stroke(); }
  if(ch.ear==='point'){ ctx.strokeStyle='#2b2b3a'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(-26,hy+2); ctx.lineTo(-40,hy-2); ctx.moveTo(-26,hy+7); ctx.lineTo(-40,hy+9); ctx.moveTo(26,hy+2); ctx.lineTo(40,hy-2); ctx.moveTo(26,hy+7); ctx.lineTo(40,hy+9); ctx.stroke(); }
  ctx.restore();
}
function circ(c,x,y,r){ c.beginPath(); c.arc(x,y,r,0,7); c.fill(); if(c.lineWidth) c.stroke(); }
function tri(c,a,b,d,e,f,g){ c.beginPath(); c.moveTo(a,b); c.lineTo(d,e); c.lineTo(f,g); c.closePath(); c.fill(); }
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function shade(hex,p){ const n=parseInt(hex.slice(1),16); let r=(n>>16)+p, g=((n>>8)&255)+p, b=(n&255)+p; r=Math.max(0,Math.min(255,r)); g=Math.max(0,Math.min(255,g)); b=Math.max(0,Math.min(255,b)); return 'rgb('+r+','+g+','+b+')'; }
const charImgs={};
function charURL(i){
  if(charImgs[i]) return charImgs[i];
  const c=document.createElement('canvas'); c.width=c.height=192; const x=c.getContext('2d'); x.clearRect(0,0,192,192);
  x.save(); x.beginPath(); x.rect(0,0,192,192); x.clip();
  drawChar(x,CHARS[i],96,184,1.18,0,'happy'); x.restore();
  return charImgs[i]=c.toDataURL();
}
function renderColl(tab){
  document.querySelectorAll('#coll .gb').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
  const body=$('#collBody'), t=totalStars(); body.innerHTML='';
  if(tab==='c'){
    const nx=CHARS.find(c=>c.need>t);
    body.innerHTML='<div class="mast">'+(nx?'다음 친구까지 별 '+(nx.need-t)+'개':'친구를 모두 모았어요!')+'</div><div class="chs"></div>';
    const w=body.querySelector('.chs');
    CHARS.forEach((c,i)=>{
      const lk=t<c.need, d=document.createElement('div'); d.className='ch'+(lk?' lk':'')+(i===charSel&&!lk?' sel':'');
      d.innerHTML='<img src="'+charURL(i)+'" alt=""><div>'+(lk?'???':c.name)+'</div><small>'+(lk?'별 '+c.need+'개':(i===charSel?'함께하는 중':'고르기'))+'</small>';
      if(!lk) d.onclick=()=>{ charSel=i; store.set('char',i); SFX.tap(); renderColl('c'); };
      w.appendChild(d);
    });
  } else {
    const g=sel.g; let h='<div class="sg"><div class="mast">'+g+'학년 스티커</div>';
    units(g).forEach((U,i)=>{
      const u=i+1, p=up(g,u); h+='<h3>'+u+'. '+U.title+'</h3><div class="row">';
      for(let s=0;s<7;s++) h+= p.stars[s]>0 ? sigil(g,u,s,p.stars[s]>=3) : '<div class="nil"></div>';
      h+='</div>';
    });
    const ct=chalTier(chalBest(g).n); h+='<h3>도전</h3><div class="row">';
    for(let k=1;k<=3;k++) h+= ct>=k ? stickerSVG(k+2,(k*90+10)%360,k===3,'!') : '<div class="nil"></div>';
    body.innerHTML=h+'</div></div>';
  }
}

/* ---------- 게임 ---------- */
const G = {screen:'title', grade:4, unit:1, stage:0, hearts:3, maxHearts:3, queue:[], idx:0, retry:[], round:null, bubbles:[], parts:[], floats:[],
  combo:0, best:0, caught:0, score:0, paused:false, over:false, wait:0, t:0, px:0, tx:0, mood:'', moodT:0, newMast:0, shake:0, firstPass:0, doneFirst:0, chal:false, bossHP:0, bossMax:0, bossHit:0, auto:null, started:false};
const cv=$('#cv'), ctx=cv.getContext('2d');
let W=0,H=0,S=1,DPR=1;
function resize(){
  DPR=Math.min(2,window.devicePixelRatio||1); W=innerWidth; H=innerHeight;
  cv.width=W*DPR; cv.height=H*DPR; S=Math.max(.62,Math.min(1.25,Math.min(W,H)/520));
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if(G.screen==='game'){ G.px=Math.max(40,Math.min(W-40,G.px)); G.tx=Math.max(40,Math.min(W-40,G.tx)); }
}
addEventListener('resize',resize);
const baseY = () => H-26*S, rimY = () => baseY()-114*S;

function buildItems(g,u,si){
  const U=units(g)[u-1], st=STAGES[si].id, mast=up(g,u).mast;
  const pick=(arr,keyf,n)=>{ const un=shuffle(arr.filter(x=>!mast[keyf(x)])), ma=shuffle(arr.filter(x=>mast[keyf(x)])); return un.concat(ma).slice(0,n); };
  if(st==='listen'||st==='mean') return pick(U.words,wKey,8).map(w=>({kind:st,w,key:wKey(w)}));
  if(st==='pic'){ const em=U.words.filter(w=>w.emoji), ot=U.words.filter(w=>!w.emoji);
    let l=pick(em,wKey,8); if(l.length<5) l=l.concat(pick(ot,wKey,5-l.length)); return shuffle(l).map(w=>({kind:'pic',w,key:wKey(w)})); }
  if(st==='sent') return pick(U.sentences,sKey,8).map(s=>({kind:'sent',s,key:sKey(s)}));
  if(st==='spell'){ const sp=U.words.filter(spellable); return pick(sp,wKey,Math.min(6,sp.length)).map(w=>({kind:'spell',w,key:wKey(w),blanks:w.en.length<=4?1:w.en.length<=7?2:3})); }
  if(st==='speed'){ const ws=pick(U.words,wKey,6), ss=pick(U.sentences,sKey,3); const ks=['listen','mean','pic'];
    const a=ws.map((w,i)=>{ let k=ks[i%3]; if(k==='pic'&&!w.emoji) k='mean'; return {kind:k,w,key:wKey(w)}; });
    return shuffle(a.concat(ss.map(s=>({kind:'sent',s,key:sKey(s)})))); }
  if(st==='boss'){ const sp=U.words.filter(spellable).sort((a,b)=>b.en.length-a.en.length).slice(0,6).filter(w=>w.en.length<=8);
    const two=shuffle(sp.slice(0,5)).slice(0,2); return two.map(w=>({kind:'boss',w,key:wKey(w),blanks:w.en.length})); }
  return [];
}
function startStage(g,u,si){
  show('game'); actx();
  G.grade=g; G.unit=u; G.stage=si; G.chal=(u===0); G.over=false; G.paused=false; G.hearts=3; G.combo=0; G.best=0; G.caught=0; G.score=0; G.newMast=0; G.retry=[]; G.idx=0; G.bubbles=[]; G.parts=[]; G.floats=[]; G.wait=.6; G.round=null; G.started=true; G.redo=0; G.missed=[]; $('#scoreChip').textContent='0점'; try{ CL.begin(); }catch(e){}
  document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));
  G.px=G.tx=W/2; G.mood=''; G.bossHP=G.bossMax=0; G.bossHit=0;
  G.before={stars:totalStars(), unlocked:unlockedN(), had:G.chal?null:up(g,u).stars[si]};
  if(G.chal){ G.queue=[]; G.maxHearts=3; G.firstPass=0; }
  else {
    G.queue=buildItems(g,u,si);
    G.maxHearts = STAGES[si].id==='boss'?4:3; G.hearts=G.maxHearts;
    G.firstPass=G.queue.length;
    if(STAGES[si].id==='boss'){ G.bossMax=G.bossHP=G.queue.reduce((a,i)=>a+i.blanks,0); }
  }
  G.doneFirst=0; drawHearts(); drawProg();
  resize(); document.title='워드 캐치! '+(G.chal?'도전':g+'-'+u+'-'+(si+1));
}
function drawHearts(){ let h=''; for(let i=0;i<G.maxHearts;i++) h+=SVG.heart(i<G.hearts); $('#hearts').innerHTML=h; }
function drawProg(){
  if(G.chal){ $('#prog').innerHTML='<span style="font-weight:900;color:#fff;font-size:20px;text-shadow:0 2px 0 rgba(0,0,0,.3)">'+G.caught+'개</span>'; return; }
  const n=G.firstPass+G.retry.length+(G.retried||0); let h='';
  const total=G.queue.length; for(let i=0;i<total;i++) h+='<i class="'+(i<G.idx?'on':'')+(i>=G.firstPass?' re':'')+'"></i>';
  $('#prog').innerHTML=h;
}
const POOLG = () => ({w:allWords(G.grade), s:allSents(G.grade)});
const LANE_COL=[['#ff7b7b','#e5484d'],['#ffb347','#e8890c'],['#5ccb7a','#2ea34f'],['#5fb4ff','#2b7fe0'],['#c78bff','#9a4fe0'],['#ff8fcf','#e0509f']];

function nextRound(){
  if(G.over) return;
  if(G.hearts<=0) return endStage(false);
  let item;
  if(G.chal) item=chalItem();
  else {
    if(G.idx>=G.queue.length){
      if(G.retry.length){ const r=G.retry.splice(0); r.forEach(x=>{ x.retry=true; G.queue.push(x); }); drawProg(); }
      else return endStage(true);
    }
    item=G.queue[G.idx];
  }
  startRound(item);
}
function chalItem(){
  const n=G.caught, p=POOLG(), kinds=['listen','mean','pic','sent','spell'];
  let k=kinds[rnd(kinds.length)], list=null;
  if(k==='sent'){ const s=p.s[rnd(p.s.length)]; return {kind:'sent',s,key:sKey(s),u:s.u}; }
  if(k==='pic'){ list=p.w.filter(w=>w.emoji); }
  else if(k==='spell'){ list=p.w.filter(spellable); }
  else list=p.w;
  const un=list.filter(w=>!up(G.grade,w.u).mast[wKey(w)]); const w=(un.length&&Math.random()<.5?un:list)[rnd((un.length&&Math.random()<.5?un:list).length)] || list[rnd(list.length)];
  return {kind:k,w,key:wKey(w),u:w.u,blanks:1};
}
function startRound(item){
  const R={item, kind:item.kind, sub:0, miss:false, done:false};
  const en = item.w?item.w.en:item.s.en;
  if(item.kind==='spell'||item.kind==='boss'){
    const L=en.length; let idxs=[];
    if(item.kind==='boss') idxs=[...Array(L).keys()];
    else { const all=shuffle([...Array(L).keys()]); idxs=all.slice(0,Math.min(item.blanks,L)).sort((a,b)=>a-b); }
    R.blanks=idxs; R.filled=[];
  }
  G.round=R; G.bubbles=[]; G.wait=0;
  setPrompt(); spawn();
  if(item.kind==='listen'||item.kind==='spell'||item.kind==='boss') setTimeout(()=>{ if(G.round===R && !G.over) say(en); },250);
  if(item.kind==='boss' && R.sub===0 && G.doneFirst===0) SFX.boss();
}
function setPrompt(){
  const R=G.round, it=R.item, w=it.w, p=$('#prompt'); p.innerHTML='';
  const snd=en=>{ const b=document.createElement('button'); b.className='snd'; b.innerHTML=SVG.speaker; b.onclick=e=>{ e.stopPropagation(); say(en); }; return b; };
  const en=w?w.en:it.s.en;
  if(it.kind==='listen'){
    if(ttsAvail()){ p.appendChild(snd(en)); const s=document.createElement('span'); s.textContent='잘 들어 보세요'; p.appendChild(s); }
    else { const s=document.createElement('span'); s.textContent=en; p.appendChild(s); }
  } else if(it.kind==='mean'){
    p.innerHTML='<span></span>'; p.firstChild.textContent=w.ko;
  } else if(it.kind==='pic'){
    if(w.emoji){ p.innerHTML='<span class="em">'+w.emoji+'</span>'; } else { p.innerHTML='<span></span>'; p.firstChild.textContent=w.ko; }
  } else if(it.kind==='sent'){
    p.innerHTML='<span></span>'; p.firstChild.textContent=it.s.ko; if(ttsAvail()) p.appendChild(snd(en));
  } else {
    let pat=''; for(let i=0;i<en.length;i++){ const bi=R.blanks.indexOf(i); pat+= (bi>=0 && bi>=R.sub) ? (bi===R.sub?'<u>&nbsp;</u>':'<u style="animation:none;opacity:.4">&nbsp;</u>') : '<span>'+en[i]+'</span>'; }
    const wrap=document.createElement('span'); wrap.innerHTML=(w.emoji&&it.kind!=='boss'?'<span class="em">'+w.emoji+'</span> ':'')+'<span class="pat">'+pat+'</span><span class="sub"></span>'; wrap.querySelector('.sub').textContent=w.ko; p.appendChild(wrap);
    p.appendChild(snd(en));
  }
}
function fitText(text,maxW,fs0,minFs,bold){
  let fs=fs0; ctx.font=(bold?'900 ':'800 ')+fs+'px "Malgun Gothic","Trebuchet MS",sans-serif';
  while(ctx.measureText(text).width>maxW && fs>minFs){ fs-=1; ctx.font=(bold?'900 ':'800 ')+fs+'px "Malgun Gothic","Trebuchet MS",sans-serif'; }
  return {fs, ok: ctx.measureText(text).width<=maxW};
}
function labelLines(text,maxW,fs0,minFs){
  let r=fitText(text,maxW,fs0,minFs,true); if(r.ok) return {lines:[text],fs:r.fs};
  const ws=text.split(' '); let best=null;
  if(ws.length>1){ let bd=1e9, bi=1; for(let i=1;i<ws.length;i++){ const a=ws.slice(0,i).join(' '), b=ws.slice(i).join(' '); const d=Math.abs(a.length-b.length); if(d<bd){bd=d;bi=i;} }
    const a=ws.slice(0,bi).join(' '), b=ws.slice(bi).join(' ');
    for(let fs=fs0;fs>=minFs;fs--){ ctx.font='900 '+fs+'px "Malgun Gothic","Trebuchet MS",sans-serif'; if(Math.max(ctx.measureText(a).width,ctx.measureText(b).width)<=maxW){ best={lines:[a,b],fs}; break; } }
    if(!best) best={lines:[a,b],fs:minFs}; }
  return best||{lines:[text],fs:minFs};
}
function spawn(){
  const R=G.round, it=R.item, g=G.grade;
  let target, labels, kind=it.kind;
  const sentMode = kind==='sent';
  let n = sentMode ? (W<700?2:3) : (kind==='spell'||kind==='boss' ? 4 : (W<600?3:4));
  if(kind==='spell'||kind==='boss'){
    const en=it.w.en, bi=R.blanks[R.sub], ch=en[bi], up_=ch===ch.toUpperCase(), alpha='abcdefghijklmnopqrstuvwxyz';
    target=up_?ch.toUpperCase():ch.toLowerCase();
    const inw=[...new Set(en.toLowerCase().split(''))].filter(c=>c!==ch.toLowerCase());
    let ds=[]; if(inw.length&&Math.random()<.6) ds.push(inw[rnd(inw.length)]);
    while(ds.length<n-1){ const c=alpha[rnd(26)]; if(c!==ch.toLowerCase()&&!ds.includes(c)) ds.push(c); }
    labels=[{t:target,c:true}].concat(ds.map(c=>({t:up_?c.toUpperCase():c,c:false})));
  } else if(sentMode){
    const pool=allSents(g), own=pool.filter(s=>s.u===G.unitCur(it)), oth=pool.filter(s=>s.u!==G.unitCur(it));
    const same=shuffle(own).filter(s=>!sentConflict(s,it.s)).slice(0,Math.ceil((n-1)/2)), used=new Set(same.map(s=>s.en));
    const more=shuffle(oth.concat(own)).filter(s=>!sentConflict(s,it.s)&&!used.has(s.en)).slice(0,n-1-same.length);
    labels=[{t:it.s.en,c:true}].concat(same.concat(more).map(s=>({t:s.en,c:false})));
  } else {
    const pool=allWords(g), own=pool.filter(w=>w.u===G.unitCur(it));
    const ok=w=>!wordConflict(w,it.w);
    const same=shuffle(own).filter(ok).slice(0,Math.ceil((n-1)*.6)); const used=new Set(same.map(w=>w.en.toLowerCase()));
    const more=shuffle(pool).filter(w=>ok(w)&&!used.has(w.en.toLowerCase())&&!same.includes(w)); const out=same.slice();
    for(const w of more){ if(out.length>=n-1) break; if(out.some(o=>o.en.toLowerCase()===w.en.toLowerCase()||wordConflict(o,w)&&false)) continue; out.push(w); }
    labels=[{t:it.w.en,c:true}].concat(out.map(w=>({t:w.en,c:false})));
  }
  labels=shuffle(labels); n=labels.length;
  const mx=10*S, laneW=(W-2*mx)/n, hudB=hudBottom();
  const fallT=fallTime();
  labels.forEach((L,i)=>{
    let bw,bh,lines,fs;
    if(sentMode){ bw=Math.min(laneW-10,300*S); const r=labelLines(L.t,bw-22*S,24*S,12); lines=r.lines; fs=r.fs; bh=(lines.length>1?78:56)*S; }
    else if(kind==='spell'||kind==='boss'){ bw=bh=68*S; lines=[L.t]; fs=36*S; }
    else { bw=Math.min(laneW-8,190*S); bh=58*S; const r=labelLines(L.t,bw-24*S,28*S,14); lines=r.lines; fs=r.fs; if(lines.length>1) bh=76*S; }
    const col=LANE_COL[rnd(LANE_COL.length)];
    const y0=hudB+bh*0.5+4*S;
    G.bubbles.push({x:mx+laneW*(i+.5)+(Math.random()-.5)*Math.max(0,laneW-bw-6), y:y0, bw,bh,lines,fs,correct:L.c,text:L.t,col,vy:(rimY()-y0)/fallT, y0, ph:Math.random()*6, age:0, st:'fall', a:1});
  });
}
G.unitCur = it => G.chal ? (it.u) : G.unit;
function hudBottom(){ const r=$('#prompt').getBoundingClientRect(); return Math.max(110*S, r.bottom+10); }
function fallTime(){
  const base = G.grade===4 ? 8.2 : 7.0, sk = G.chal ? .6 : G.stage*.18 + (G.stage===6?.8:0);
  const prog = G.chal ? G.caught*.1 : G.doneFirst*.18;
  const kindAdj = (G.round&&(G.round.kind==='spell'||G.round.kind==='boss'||G.round.kind==='sent')) ? 1.5 : 0;
  return Math.max(G.stage===6&&!G.chal?2.8:3.2, base+kindAdj - sk - prog - Math.min(G.combo,10)*.12);
}

function burst(x,y,col,n){ for(let i=0;i<n;i++){ const a=Math.random()*6.283, v=80+Math.random()*220; G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,life:.6+Math.random()*.4,t:0,col,r:3+Math.random()*4}); } }
function floatText(t,x,y,col){ G.floats.push({t,x,y,life:1.1,age:0,col:col||'#fff'}); }
function setMood(m,d){ G.mood=m; G.moodT=d; }
function comboFlash(txt){ const c=$('#combo'); c.textContent=txt; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); }

function loseHeart(){
  G.hearts=Math.max(0,G.hearts-1); G.combo=0; drawHearts(); const hs=$('#hearts').children; if(hs[G.hearts]) hs[G.hearts].classList.add('pop');
  { const it=G.round.item, o=it.w?{en:it.w.en,ko:it.w.ko}:{en:it.s.en,ko:it.s.ko}; if(!G.missed.some(m=>m.en===o.en)) G.missed.push(o); }
  G.shake=.35; setMood('sad',.9); G.round.miss=true; if(G.screen==='game') G.bossHit=.4;
}
function onCatch(b){
  const R=G.round, it=R.item;
  if(b.correct){
    G.combo++; if(G.combo>G.best) G.best=G.combo;
    const fr=Math.max(0,Math.min(1,(b.y-b.y0)/Math.max(1,rimY()-b.y0))), bonus=Math.round(10*(1-fr)), add=10+Math.min(G.combo,10)*2+bonus; G.score+=add;
    { const sc=$('#scoreChip'); sc.textContent=G.score+'점'; sc.classList.remove('bump'); void sc.offsetWidth; sc.classList.add('bump'); }
    if(bonus>=7) floatText('빨라요! +'+add,b.x,b.y-40*S,'#ffe45c'); else floatText('+'+add,b.x,b.y-40*S,'#fff');
    SFX.catch(G.combo); burst(b.x,b.y,'#ffd23f',16); setMood('happy',.6); b.st='gone';
    G.bubbles.forEach(o=>{ if(o!==b&&o.st==='fall'){ o.st='pop'; o.age=0; burst(o.x,o.y,'#fff',5); } });
    if(G.combo>=3&&G.combo%3===0) { comboFlash('콤보 ×'+G.combo+'!'); }
    if(it.kind==='spell'||it.kind==='boss'){
      R.sub++; if(it.kind==='boss'){ G.bossHP--; G.bossHit=.4; }
      if(R.sub>=R.blanks.length) return finishItem();
      setPrompt(); G.wait=.45; G.round.waitSpawn=true; return;
    }
    if(it.kind==='sent'||it.kind==='mean'||it.kind==='pic') say(it.w?it.w.en:it.s.en);
    finishItem();
  } else {
    SFX.wrong(); b.st='pop'; b.age=0; burst(b.x,b.y,'#ff5e5e',10); loseHeart(); floatText('앗!',b.x,b.y-30,'#ff5e5e');
    if(G.hearts<=0){ G.wait=.6; G.round.dead=true; }
  }
}
function onMissFloor(b){
  // 정답이 바구니를 지나쳐 떨어짐
  SFX.miss(); loseHeart(); b.st='floor'; b.age=0; floatText('놓쳤어요',b.x,rimY()-20*S,'#ff5e5e');
  G.bubbles.forEach(o=>{ if(o!==b&&o.st==='fall'){ o.st='pop'; o.age=0; } });
  const R=G.round; R.floorShow=true;
  if(R.item.kind==='spell'||R.item.kind==='boss'){ G.wait=1.0; R.respawn=true; }
  else { G.wait=1.1; R.missDone=true; }
}
function finishItem(){
  const R=G.round, it=R.item; G.caught++;
  if(!G.chal){ const first=G.idx<G.firstPass&&!it.retry; if(first) G.doneFirst++; }
  const g=G.grade, u=G.chal?it.u:G.unit, P=up(g,u);
  if(!P.mast[it.key]){ P.mast[it.key]=1; G.newMast++; saveProg(g); if(it.retry||R.miss){ G.redo=(G.redo||0)+1; floatText('다시 해냈어요!',G.px,rimY()-60*S,'#ffe45c'); } }
  if(it.kind==='boss'&&R.sub>=R.blanks.length){ SFX.boss(); }
  if(R.miss && !it.retry && !G.chal && it.kind!=='boss'){ G.retry.push(it); }
  if(!G.chal) G.idx++;
  drawProg(); R.done=true; G.wait=.7;
}
function endStage(win){
  if(G.over) return; G.over=true; const g=G.grade, u=G.unit, si=G.stage;
  let stars=0, newSticker=false;
  if(G.chal){
    const b=chalBest(g), nb={n:Math.max(b.n,G.caught),combo:Math.max(b.combo,G.best)}; store.set('chal'+g,nb);
    stars=chalTier(G.caught); win=true;
  } else if(win){
    stars=Math.max(1,Math.min(3,G.hearts)); const P=up(g,u);
    if(P.stars[si]===0) newSticker=true; if(stars>P.stars[si]) P.stars[si]=stars; saveProg(g);
    try{ CL.round({grade:g,unit:u,round:si+1,stars:stars,done:clearedCount(g,u),starSum:P.stars.reduce((a,b)=>a+b,0),learned:mastCount(g,u),total:unitTotal(g,u),redo:G.redo}); }catch(e){}
  }
  G.newRec=false; G.prevBest=0;
  if(win||G.chal){ const B=store.get('best',{})||{}, k=bestKey(); G.prevBest=B[k]||0; if(G.score>G.prevBest){ B[k]=G.score; store.set('best',B); G.newRec=G.prevBest>0; } }
  document.title='END '+(win?'win':'lose')+' stars'+stars+' caught'+G.caught+' hearts'+G.hearts+' mast'+G.newMast;
  win ? SFX.win() : SFX.lose(); try{ speechSynthesis.cancel(); }catch(e){}
  showResult(win,stars,newSticker);
}
function showResult(win,stars,newSticker){
  const c=$('#resCard'), g=G.grade, u=G.unit, si=G.stage; let h='';
  const ul=unlockedN(), newCh = ul>G.before.unlocked ? CHARS[ul-1] : null;
  if(G.chal){
    h+='<h2>'+(G.caught>=10?'멋진 도전!':'다시 해 봐요!')+'</h2><div class="res-n">잡은 낱말 '+G.caught+'개 · 최고 콤보 '+G.best+'</div>';
    const need=[10,25,40], nx=need.find(x=>G.caught<x); h+='<div class="rs">'+[1,2,3].map(n=>SVG.star(stars>=n).replace('<svg','<svg class="in" style="animation-delay:'+(n*.2)+'s"')).join('')+'</div>';
    if(nx) h+='<div class="res-n" style="font-size:16px">'+nx+'개를 잡으면 별이 하나 더!</div>';
  } else if(win){
    const nm=G.newMast;
    h+='<h2>'+(STAGES[si].id==='boss'?'보스를 물리쳤어요!':'성공!')+'</h2><div class="rs">'+[1,2,3].map(n=>SVG.star(stars>=n).replace('<svg','<svg class="in" style="animation-delay:'+(n*.2)+'s"')).join('')+'</div>';
    h+='<div class="res-n">'+(nm?'새로 익힌 낱말 +'+nm+' · ':'')+'🌟 '+mastCount(g,u)+'/'+unitTotal(g,u)+'</div>';
    if(newSticker) h+='<div class="newbox">'+sigil(g,u,si,stars>=3)+'<span>스티커를 얻었어요!</span></div>';
    if(medal(g,u)>0 && medal(g,u)>(G.before.medal||0)) h+='<div class="newbox"><span style="font-size:36px">'+['','🥉','🥈','🥇'][medal(g,u)]+'</span><span>단원 메달!</span></div>';
  } else {
    h+='<h2>아쉬워요</h2><div class="res-n">괜찮아요, 한 번 더!</div>';
    if(G.newMast) h+='<div class="res-n" style="font-size:16px">익힌 낱말 +'+G.newMast+' 는 그대로예요</div>';
  }
  if(win||G.chal){ h+='<div class="res-n" style="font-size:18px">점수 '+G.score+(G.newRec?' <span class="newrec">새 기록!</span>':(G.prevBest?' · 내 기록 '+G.prevBest:''))+'</div>'; }
  if(G.missed.length){ h+='<div class="miss-t">다시 들어 봐요</div><div class="miss">'+G.missed.slice(0,4).map((m,i)=>'<button data-i="'+i+'">'+SVG.speaker+'<span><span class="mt"></span><small class="mk"></small></span></button>').join('')+'</div>'; }
  if(newCh) h+='<div class="newbox"><img src="'+charURL(ul-1)+'" alt=""><span>새 친구 '+newCh.name+'!</span></div>';
  h+='<div class="res-btns">';
  if(G.chal) h+='<button class="big" id="rAgain">또 도전</button><button class="pill" id="rMenu">나가기</button>';
  else {
    if(win&&si<6) h+='<button class="big" id="rNext">다음 판</button><button class="pill" id="rAgain">다시</button>';
    else h+='<button class="big" id="rAgain">'+(win?'다시':'다시 도전')+'</button>';
    h+='<button class="pill" id="rMenu">'+(win?'단원':'나가기')+'</button>';
  }
  c.innerHTML=h+'</div>';
  $('#result').classList.add('show');
  const r=id=>document.getElementById(id);
  c.querySelectorAll('.miss button').forEach(bt=>{ const m=G.missed[+bt.dataset.i]; bt.querySelector('.mt').textContent=m.en; bt.querySelector('.mk').textContent=m.ko; bt.onclick=()=>say(m.en); });
  if(r('rNext')) r('rNext').onclick=()=>startStage(g,u,si+1);
  if(r('rAgain')) r('rAgain').onclick=()=>startStage(g,u,si);
  r('rMenu').onclick=()=>{ $('#result').classList.remove('show'); G.started=false; if(G.chal){ renderTitle(); show('title'); } else openStages(u); };
}

/* 업데이트 */
function update(dt){
  G.t+=dt;
  if(G.moodT>0){ G.moodT-=dt; if(G.moodT<=0) G.mood=''; }
  if(G.shake>0) G.shake-=dt; if(G.bossHit>0) G.bossHit-=dt;
  // 키보드
  const dir=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);
  if(dir) G.tx=Math.max(30,Math.min(W-30,G.tx+dir*760*S*dt));
  // 자동 시험
  if(G.auto && G.round && !G.over){
    const cand=G.bubbles.filter(b=>b.st==='fall');
    const good=cand.find(b=>b.correct), bad=cand.filter(b=>!b.correct)[0];
    let tgt = (G.auto==='bad' && bad) ? bad : good;
    if(G.auto==='mix' && good && (G.caught%4===2)) tgt = bad||good;
    if(G.auto==='once'&&G.caught===2&&G.hearts===G.maxHearts&&bad) tgt=bad;
    if(tgt) G.tx=tgt.x;
    if(G.auto==='bad'&&!bad&&good) G.tx = good.x<W/2 ? W-30 : 30;
  }
  const dx=G.tx-G.px, mv=Math.sign(dx)*Math.min(Math.abs(dx), (G.auto?1400:2600)*S*dt); G.px+=mv;
  // 파티클
  for(const p of G.parts){ p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=500*dt; } G.parts=G.parts.filter(p=>p.t<p.life);
  for(const f of G.floats){ f.age+=dt; f.y-=40*dt; } G.floats=G.floats.filter(f=>f.age<f.life);
  if(G.over||!G.round) { if(!G.over && !G.round){ G.wait-=dt; if(G.wait<=0) nextRound(); } return; }
  const R=G.round;
  // 풍선
  for(const b of G.bubbles){
    b.age+=dt; b.ph+=dt*2;
    if(b.st==='fall'){
      b.y+=b.vy*dt; if(b.age<.3) b.a=b.age/.3; else b.a=1;
      const rim=rimY(), bot=b.y+b.bh/2;
      if(bot>=rim && b.y-b.bh/2<=rim+36*S){
        if(Math.abs(b.x-G.px)<=44*S+b.bw*.28){ onCatch(b); if(G.over) return; continue; }
      }
      if(b.y-b.bh/2>rim+36*S){
        if(b.correct && !R.done && !R.floorShow) onMissFloor(b);
        else { b.st='fade'; b.age=0; }
      }
    } else if(b.st==='pop'||b.st==='gone'||b.st==='fade'){ if(b.age>.35) b.dead=true; }
    else if(b.st==='floor'){ b.y+=b.vy*dt*.5; if(b.age>1.2) b.dead=true; }
  }
  G.bubbles=G.bubbles.filter(b=>!b.dead);
  if(R.waitSpawn || R.done || R.missDone || R.respawn || R.dead){
    G.wait-=dt;
    if(G.wait<=0){
      if(R.dead){ endStage(false); return; }
      if(R.waitSpawn){ R.waitSpawn=false; G.bubbles=[]; spawn(); const en=R.item.w.en; }
      else if(R.respawn){ R.respawn=false; R.floorShow=false; G.bubbles=[]; if(G.hearts<=0) return endStage(false); spawn(); }
      else if(R.missDone){ if(!R.item.retry && !G.chal && R.item.kind!=='boss') G.retry.push(R.item); if(!G.chal) G.idx++; drawProg(); G.round=null; G.wait=.2; }
      else if(R.done){ G.round=null; G.wait=.15; }
    }
  } else if(G.hearts<=0){ endStage(false); }
}
const keys={};
addEventListener('keydown',e=>{ keys[e.key]=true; if(e.key==='Escape'&&G.screen==='game') pause(true); if(e.key===' '&&G.round){ e.preventDefault(); const it=G.round.item; say(it.w?it.w.en:it.s.en); } });
addEventListener('keyup',e=>{ keys[e.key]=false; });
cv.addEventListener('pointermove',e=>{ if(G.screen==='game'&&!G.paused&&!G.auto) G.tx=e.clientX; });
cv.addEventListener('pointerdown',e=>{ actx(); if(G.screen==='game'&&!G.auto){ G.tx=e.clientX;
  if(!G.paused&&!G.over&&G.round&&!G.round.done){ const r=cv.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top, pad=10*S;
    const hit=G.bubbles.find(b=>b.st==='fall'&&b.age>.25&&Math.abs(x-b.x)<=b.bw/2+pad&&Math.abs(y-b.y)<=b.bh/2+pad);
    tapB=null;
    if(hit){ if(hit.correct) onCatch(hit); else tapB={b:hit,id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),r:G.round}; } } } });
let tapB=null;
cv.addEventListener('pointerup',e=>{ const t=tapB; tapB=null;
  if(!t||t.id!==e.pointerId||G.screen!=='game'||G.paused||G.over||G.auto||G.round!==t.r||t.b.st!=='fall') return;
  if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<=12 && performance.now()-t.t<=350) onCatch(t.b); });
cv.addEventListener('pointercancel',()=>{ tapB=null; });
$('#game').addEventListener('pointermove',e=>{ if(e.target===$('#game')&&!G.auto) G.tx=e.clientX; });

/* 그리기 */
let clouds=[]; for(let i=0;i<5;i++) clouds.push({x:Math.random(),y:.1+Math.random()*.4,s:.6+Math.random()*.8,v:.01+Math.random()*.02});
function draw(){
  const hue=G.chal?200:((G.unit*29+190)%360);
  ctx.save();
  if(G.shake>0) ctx.translate((Math.random()-.5)*8*G.shake*3,(Math.random()-.5)*6*G.shake*3);
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'hsl('+hue+' 85% 68%)'); g.addColorStop(.7,'hsl('+((hue+25)%360)+' 90% 86%)'); g.addColorStop(1,'hsl('+((hue+40)%360)+' 90% 92%)');
  ctx.fillStyle=g; ctx.fillRect(-10,-10,W+20,H+20);
  // 해
  ctx.fillStyle='rgba(255,246,170,.95)'; ctx.beginPath(); ctx.arc(W*.86,H*.2,40*S,0,7); ctx.fill();
  ctx.fillStyle='rgba(255,246,170,.3)'; ctx.beginPath(); ctx.arc(W*.86,H*.2,60*S+Math.sin(G.t*2)*4,0,7); ctx.fill();
  // 구름
  ctx.fillStyle='rgba(255,255,255,.85)';
  for(const c of clouds){ c.x+=c.v*.016; if(c.x>1.2) c.x=-.2; const cx=c.x*W, cy=c.y*H, r=26*S*c.s;
    ctx.beginPath(); ctx.arc(cx,cy,r,0,7); ctx.arc(cx+r*1.1,cy+r*.15,r*.8,0,7); ctx.arc(cx-r*1.1,cy+r*.2,r*.7,0,7); ctx.fill(); }
  // 언덕
  const gy=H-60*S;
  ctx.fillStyle='hsl(125 42% 66%)'; ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(0,gy-30*S);
  for(let x=0;x<=W;x+=20) ctx.lineTo(x,gy-30*S-Math.sin(x/130+1)*24*S); ctx.lineTo(W,H); ctx.fill();
  ctx.fillStyle='hsl(120 50% 55%)'; ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(0,gy);
  for(let x=0;x<=W;x+=20) ctx.lineTo(x,gy+Math.sin(x/90)*8*S); ctx.lineTo(W,H); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.35)'; for(let i=0;i<14;i++){ const fx=(i*97%W), fy=gy+16*S+((i*53)%40)*S*.6; ctx.beginPath(); ctx.arc(fx,fy,3*S,0,7); ctx.fill(); }
  // 보스
  if(G.round && G.round.item.kind==='boss') drawBoss(hue);
  // 풍선
  for(const b of G.bubbles) drawBubble(b);
  // 캐릭터
  drawChar(ctx,CHARS[charSel],G.px,baseY(),S*1.0,G.t,G.mood);
  // 파티클
  for(const p of G.parts){ ctx.globalAlpha=Math.max(0,1-p.t/p.life); ctx.fillStyle=p.col; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill(); } ctx.globalAlpha=1;
  for(const f of G.floats){ ctx.globalAlpha=Math.max(0,1-f.age/f.life); ctx.font='900 '+(26*S)+'px "Malgun Gothic",sans-serif'; ctx.textAlign='center'; ctx.lineWidth=6; ctx.strokeStyle='rgba(30,40,90,.7)'; ctx.strokeText(f.t,f.x,f.y); ctx.fillStyle=f.col; ctx.fillText(f.t,f.x,f.y); } ctx.globalAlpha=1;
  ctx.restore();
}
function drawBubble(b){
  if(b.dead) return; ctx.save();
  let a=b.a, sc=1;
  if(b.st==='pop'||b.st==='gone'||b.st==='fade'){ const k=Math.min(1,b.age/.35); a=1-k; sc=b.st==='gone'?1+k*.6:(b.st==='pop'?1+k*.3:1); }
  ctx.globalAlpha=Math.max(0,a); const wob=Math.sin(b.ph)*3*S;
  ctx.translate(b.x+wob,b.y); ctx.scale(sc,sc);
  const w=b.bw,h=b.bh, col=b.col;
  let c0=col[0],c1=col[1]; if(b.st==='floor'){ c0='#ffe45c'; c1='#f2b400'; }
  // 끈
  ctx.strokeStyle='rgba(60,70,110,.45)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,h/2); ctx.quadraticCurveTo(8*S,h/2+14*S,-4*S,h/2+26*S); ctx.stroke();
  ctx.fillStyle=c1; ctx.beginPath(); ctx.moveTo(-6*S,h/2+8*S); ctx.lineTo(6*S,h/2+8*S); ctx.lineTo(0,h/2-3*S); ctx.fill();
  const gr=ctx.createLinearGradient(0,-h/2,0,h/2); gr.addColorStop(0,c0); gr.addColorStop(1,c1);
  ctx.fillStyle=gr; rr(ctx,-w/2,-h/2,w,h,Math.min(h/2,w/2)); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.35)'; rr(ctx,-w/2+8*S,-h/2+5*S,w*.5,h*.22,h*.11); ctx.fill();
  ctx.fillStyle='#fff'; ctx.strokeStyle='rgba(30,40,90,.55)'; ctx.lineWidth=4*S; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.font='900 '+b.fs+'px "Malgun Gothic","Trebuchet MS",sans-serif';
  const L=b.lines, lh=b.fs*1.15; L.forEach((t,i)=>{ const y=(i-(L.length-1)/2)*lh+1; ctx.strokeText(t,0,y); ctx.fillText(t,0,y); });
  ctx.restore();
}
function drawBoss(hue){
  const R=G.round, sz=58*S, x=W-sz-14*S, y=hudBottom()+sz*.9, hit=G.bossHit>0, hp=G.bossHP/G.bossMax;
  ctx.save(); ctx.translate(x+(hit?Math.sin(G.t*60)*5:0),y+Math.sin(G.t*3)*5);
  const col='hsl('+((hue+170)%360)+' 60% 55%)';
  ctx.fillStyle=col; ctx.strokeStyle='rgba(30,20,60,.7)'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-sz,sz*.3); ctx.bezierCurveTo(-sz,-sz*1.2,sz,-sz*1.2,sz,sz*.3); ctx.lineTo(sz*.7,sz*.9); ctx.lineTo(sz*.3,sz*.6); ctx.lineTo(0,sz*.9); ctx.lineTo(-sz*.3,sz*.6); ctx.lineTo(-sz*.7,sz*.9); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(-sz*.35,-sz*.1,sz*.22,sz*.28,0,0,7); ctx.ellipse(sz*.35,-sz*.1,sz*.22,sz*.28,0,0,7); ctx.fill();
  ctx.fillStyle='#2a1a4a'; ctx.beginPath(); ctx.arc(-sz*.32+(hit?4:0),-sz*.05,sz*.1,0,7); ctx.arc(sz*.38+(hit?4:0),-sz*.05,sz*.1,0,7); ctx.fill();
  ctx.strokeStyle='#2a1a4a'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-sz*.6,-sz*.5); ctx.lineTo(-sz*.15,-sz*.35); ctx.moveTo(sz*.6,-sz*.5); ctx.lineTo(sz*.15,-sz*.35); ctx.stroke();
  ctx.fillStyle='#2a1a4a'; ctx.beginPath(); if(hit){ ctx.ellipse(0,sz*.38,sz*.2,sz*.12,0,0,7);} else { ctx.arc(0,sz*.25,sz*.2,.1,3.04); } ctx.fill();
  ctx.fillStyle='#ffc928'; tri(ctx,-sz*.75,-sz*.7,-sz*.5,-sz*1.15,-sz*.3,-sz*.8); tri(ctx,sz*.75,-sz*.7,sz*.5,-sz*1.15,sz*.3,-sz*.8);
  ctx.restore();
  const bw=sz*2, bx=x-sz, by=y+sz*1.05;
  ctx.fillStyle='rgba(30,20,60,.5)'; rr(ctx,bx,by,bw,10*S,5*S); ctx.fill(); ctx.fillStyle='#ff5e7e'; if(hp>0){ rr(ctx,bx,by,Math.max(8,bw*hp),10*S,5*S); ctx.fill(); }
}
let last=0, frames=0, FIX=false;
function loop(ts){
  const dt=Math.min(.05,(ts-last)/1000||0); last=ts; frames++; if(location.search.includes('dbg')) document.title='f'+frames+' r'+(G.round?1:0)+' b'+G.bubbles.length+' h'+G.hearts+' c'+G.caught+' w'+G.wait.toFixed(1);
  if(G.screen==='game'){ if(FIX){ draw(); } else if(!G.paused&&!G.over) update(dt); else if(G.over){ G.t+=dt; for(const p of G.parts){ p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; } } draw(); }
  requestAnimationFrame(loop);
}
function pause(on){ if(G.over||!G.started) return; G.paused=on; $('#pauseBox').classList.toggle('show',on); if(on){ try{speechSynthesis.cancel();}catch(e){} } }
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&G.screen==='game'&&!G.over&&!G.auto) pause(true); });

/* ---------- 연결 ---------- */
$('#bSound').onclick=toggleSnd; $('#pSound').onclick=toggleSnd;
$('#bPause').innerHTML=SVG.pause; $('#bPause').onclick=()=>pause(true);
$('#pResume').onclick=()=>pause(false);
$('#pQuit').onclick=()=>{ pause(false); G.started=false; try{speechSynthesis.cancel();}catch(e){} if(G.chal){ renderTitle(); show('title'); } else openStages(G.unit); };
document.querySelectorAll('#title .gb').forEach(b=>b.onclick=()=>{ sel.g=+b.dataset.g; store.set('sel',sel); SFX.tap(); renderTitle(); });
$('#stBack').onclick=()=>{ SFX.tap(); renderTitle(); show('title'); };
$('#bColl').onclick=()=>{ SFX.tap(); renderColl('c'); show('coll'); G.back='title'; };
$('#stColl').onclick=()=>{ SFX.tap(); renderColl('c'); show('coll'); G.back='stages'; };
$('#cBack').onclick=()=>{ SFX.tap(); if(G.back==='stages') openStages(sel.u); else { renderTitle(); show('title'); } };
document.querySelectorAll('#coll .gb').forEach(b=>b.onclick=()=>{ SFX.tap(); renderColl(b.dataset.t); });

(function init(){
  const q=new URLSearchParams(location.search);
  if(q.get('g')) { const g=+q.get('g'); if(g===4||g===6) sel.g=g; }
  refreshSnd(); resize();
  if(q.has('mute')){ sndOn=false; refreshSnd(); }
  if(q.get('auto')!==null) G.auto = q.get('auto')||'good';
  renderTitle(); show('title');
  try{ CL.mount($('#clHost')); CL.ready(function(i){ if(i.grade&&!q.get('g')){ sel.g=i.grade; store.set('sel',sel); if(G.screen==='title') renderTitle(); } }); }catch(e){}
  window.__wc={G,prog,startStage,up,units};
  const u=+q.get('u');
  if(u>=1&&u<=12){ sel.u=u; openStages(u); }
  if(q.get('stage')!==null && u>=1){ startStage(sel.g,u,Math.max(0,Math.min(6,+q.get('stage')-1))); }
  if(q.get('chal')!==null){ startStage(sel.g,0,0); }
  if(G.auto!==null||q.has('fix')){ FIX=true; setInterval(()=>{ if(G.screen==='game'&&!G.paused){ if(G.over){ G.t+=.033; } else update(.033); } },33); } requestAnimationFrame(loop);
})();
})();
