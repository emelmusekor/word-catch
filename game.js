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
window.__err = []; window.onerror = (m,s,l) => { window.__err.push(m+' @'+(s||'').split('/').pop()+':'+l); };

/* ---------- 데이터 ---------- */
const units = g => C['g'+g];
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
const WS = window.WCS, WL = window.WLD;
const stg = g => WS.SPEC[g].stages;
const OLD_IDS = ['listen','mean','pic','sent','spell','boss','speed'];
let prog = {g4:store.get('prog4',{}), g6:store.get('prog6',{})};
const saveProg = g => store.set('prog'+g, prog['g'+g]);
function up(g,u){
  if(!prog['g'+g] || typeof prog['g'+g]!=='object') prog['g'+g]={};
  const P=prog['g'+g]; let o=P[u]; if(!o || typeof o!=='object') o=P[u]={};
  if(!Array.isArray(o.stars)) o.stars=[]; if(!o.mast || typeof o.mast!=='object') o.mast={};
  if(o.v!==2){
    const old=o.stars.slice(0,7).map(x=>Math.max(0,Math.min(3,+x||0))), ns=new Array(20).fill(0), S=stg(g);
    OLD_IDS.forEach((id,i)=>{ const k=S.findIndex(s=>s.id===id); if(k>=0) ns[k]=old[i]||0; });
    const c=old.filter(x=>x>0).length, s=old.reduce((a,b)=>a+b,0);
    o.medal=Math.max(+o.medal||0, c>=7&&s>=18?3:c>=6?2:c>=3?1:0);
    o.stars=ns; o.v=2; saveProg(g);
  }
  while(o.stars.length<20) o.stars.push(0);
  return o;
}
const NSof = g => stg(g).length;
function mastCount(g,u){ return Object.keys(up(g,u).mast).length; }
function clearedCount(g,u){ return up(g,u).stars.slice(0,NSof(g)).filter(x=>x>0).length; }
function starSum(g,u){ return up(g,u).stars.slice(0,NSof(g)).reduce((a,b)=>a+b,0); }
function perfect(g,u){ return up(g,u).stars.slice(0,NSof(g)).every(x=>x>=3); }
function medal(g,u){ const N=NSof(g), c=clearedCount(g,u), s=starSum(g,u); const m= c>=N&&s>=N*2?3 : c>=Math.ceil(N*.7)?2 : c>=Math.ceil(N*.3)?1 : 0; return Math.max(m, up(g,u).medal||0); }
function chalBest(g){ return store.get('chal'+g,{n:0,combo:0}); }
function totalStars(){
  let t=0; for(const g of [4,6]){ const P=prog['g'+g]||{}; for(const u in P){ t+=up(g,+u).stars.reduce((a,b)=>a+b,0); } t+=chalTier(chalBest(g).n)*2; }
  return t;
}
function chalTier(n){ return n>=40?3:n>=25?2:n>=10?1:0; }
/* 도토리(4학년)·별 결정(6학년), 꾸미기, 강화 */
function wl(g){ const w=store.get('wc40',{})||{}, o=(w['g'+g])||{}; return {coin:Math.max(0,+o.coin||0), own:Array.isArray(o.own)?o.own:[], wide:Math.max(0,Math.min(3,+o.wide||0)), hp:Math.max(0,Math.min(2,+o.hp||0))}; }
function wsave(g,o){ const w=store.get('wc40',{})||{}; w['g'+g]=o; store.set('wc40',w); }
const UPG = [ {k:'wide',max:3,costs:[20,50,90]}, {k:'hp',max:2,costs:[60,140]} ];
const decorOf = g => g===6 ? WL.D6 : WL.D4;
const CHARS = [
  {name:'동글이', col:'#ffcf4a', belly:'#fff1b8', ear:'round', need:0},
  {name:'야옹이', col:'#ff9d5c', belly:'#ffe3c9', ear:'point', need:5},
  {name:'토순이', col:'#f6a9cc', belly:'#ffeaf3', ear:'long', need:15},
  {name:'개굴이', col:'#7ed56f', belly:'#e5ffd9', ear:'frog', need:30},
  {name:'판다', col:'#ffffff', belly:'#f1f1f1', ear:'panda', need:50},
  {name:'비비봇', col:'#8cc4ff', belly:'#dff0ff', ear:'bot', need:80}
];
const unlockedN = () => { const t=totalStars(); return CHARS.filter(c=>t>=c.need).length; };
const NAMES6 = ['별이','달토','로지','옹글','우주판다','비비봇'];
const csel = {4:store.get('char',0), 6:store.get('char6',store.get('char',0))};
const chars = g => g===6 ? CHARS.map((c,i)=>Object.assign({},c,{name:NAMES6[i],helm:true})) : CHARS;
const curChar = g => Math.max(0,Math.min(+csel[g]||0, unlockedN()-1));
let sel = store.get('sel',{g:4,u:0});
if(sel.g!==4&&sel.g!==6) sel={g:4,u:0};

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
  nut(){ tone(1320,.06,'triangle',.12); tone(1760,.08,'sine',.1,.04); },
  jump(){ tone(392,.07,'triangle',.1); tone(587,.1,'triangle',.1,.05); },
  pull(){ tone(988,.07,'triangle',.1); tone(740,.08,'triangle',.1,.05); tone(523,.12,'sine',.1,.1); },
  high(){ tone(784,.09,'triangle',.16); tone(1175,.12,'triangle',.16,.07); tone(1568,.2,'sine',.12,.15); },
  boss(){ tone(120,.35,'sawtooth',.12); tone(90,.4,'square',.08,.1); }
};
const SVG = {
  snd: on => on ? '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="#23305a"/><path d="M15 8.5a5 5 0 010 7M17.5 6a8.5 8.5 0 010 12" stroke="#23305a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="#23305a"/><path d="M16 9l6 6M22 9l-6 6" stroke="#e5484d" stroke-width="2.4" stroke-linecap="round"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1.5" fill="#23305a"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="#23305a"/></svg>',
  speaker: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="#fff"/><path d="M15 8.5a5 5 0 010 7M17.5 6a8.5 8.5 0 010 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  heart: f => '<svg viewBox="0 0 24 24"><path d="M12 21C4 14.5 2 10 2 7.2 2 4.6 4 3 6.3 3 8.6 3 10.8 4.4 12 6.7 13.2 4.4 15.4 3 17.7 3 20 3 22 4.6 22 7.2 22 10 20 14.5 12 21z" fill="'+(f?'#ff4d6a':'#c9d3ea')+'" stroke="#fff" stroke-width="1.6"/></svg>',
  star: f => '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.7 5.7 21.4l1.5-7.1L1.800 9.400l7.200-.8z" fill="'+(f?'#ffc928':'#d6deef')+'" stroke="'+(f?'#e49500':'#b4c0da')+'" stroke-width="1.2" stroke-linejoin="round"/></svg>'
};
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
let enVoice=null, ttsState='unknown', ttsDead=false, ttsHeard=false; // unknown / ok / none, 한 번도 소리가 시작되지 않으면 ttsDead
function pickVoice(){
  if(!window.speechSynthesis){ ttsState='none'; return; }
  const v = speechSynthesis.getVoices();
  if(!v.length) return;
  const en = v.filter(x=>/^en[-_]/i.test(x.lang));
  if(!en.length){ ttsState='none'; return; }
  enVoice = en.find(x=>/en[-_]US/i.test(x.lang) && /(Google|Samantha|Aria|Jenny|Zira|Natural)/i.test(x.name)) || en.find(x=>/en[-_]US/i.test(x.lang)) || en[0];
  ttsState='ok';
}
if(window.speechSynthesis){ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; setTimeout(pickVoice,1200); } else ttsState='none';
const ttsAvail = () => ttsState!=='none'&&!ttsDead;
function say(text){
  if(!sndOn || ttsState==='none') return;
  try{
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\bTV\b/g,'T V'));
    u.lang='en-US'; if(enVoice) u.voice=enVoice;
    u.rate = G.grade===6 ? .9 : .78; u.pitch=1.05; u.onstart=()=>{ G.heard=ttsHeard=true; ttsDead=false; };
    speechSynthesis.speak(u);
  }catch(e){}
}

/* ---------- 화면 ---------- */
const screens = ['title','stages','game','coll'];
function show(id){ screens.forEach(s=>$('#'+s).classList.toggle('show', s===id)); G.screen=id; }
function refreshSnd(){ $('#bSound').innerHTML=SVG.snd(sndOn); $('#pSound').textContent='소리 '+(sndOn?'켬':'끔'); }
function toggleSnd(){ sndOn=!sndOn; store.set('snd',sndOn); if(!sndOn){ try{speechSynthesis.cancel();}catch(e){} } refreshSnd(); if(G.screen==='game'&&G.round&&G.round.item&&!G.over) setPrompt(); if(sndOn) SFX.tap(); }

const bestKey = () => (G.chal?G.grade+'-0-0':G.grade+'-'+G.unit+'-'+(G.stage+1));
const stageIcon = k => WL.ICON[k] || WL.ICON.bub;
const setWorld = g => { $('#app').className='w'+g; };
const coinText = g => WS.SPEC[g].coin+' '+wl(g).coin;
function renderTitle(){
  setWorld(sel.g);
  $('#bColl').innerHTML='<img src="'+charURL(sel.g,curChar(sel.g))+'" alt="">모음집';
  $('#coinT').textContent=coinText(sel.g);
  document.querySelectorAll('#title .gb').forEach(b=>b.classList.toggle('on',+b.dataset.g===sel.g));
  const grid=$('#unitGrid'); grid.innerHTML='';
  units(sel.g).forEach((U,i)=>{
    const u=i+1, b=document.createElement('button'); b.className='uc'; b.style.setProperty('--h',(u*29+200)%360);
    const m=medal(sel.g,u), N=NSof(sel.g), cc=clearedCount(sel.g,u), pf=cc>=N&&perfect(sel.g,u);
    b.innerHTML='<span class="no">'+u+'</span><b></b><small></small><div class="st">🌟 '+mastCount(sel.g,u)+'/'+unitTotal(sel.g,u)+' · 판 '+cc+'/'+N+'</div>'+(pf?'<span class="md">👑</span>':m?'<span class="md">'+['','🥉','🥈','🥇'][m]+'</span>':'');
    b.querySelector('b').textContent=U.title; b.querySelector('small').textContent=U.titleKo;
    b.onclick=()=>{ SFX.tap(); openStages(u); };
    grid.appendChild(b);
  });
  const cb=chalBest(sel.g), c=document.createElement('button'); c.className='uc chal';
  c.innerHTML='<span class="no">!</span><b>도전! 단원 섞어 잡기</b><small>하트 3개로 끝까지 버텨요</small><div class="st">'+(cb.n?'최고 '+cb.n+'개 · 콤보 '+cb.combo:'아직 도전 전')+'</div>'+(chalTier(cb.n)?'<span class="md">'+['','🥉','🥈','🥇'][chalTier(cb.n)]+'</span>':'');
  c.onclick=()=>{ SFX.tap(); startStage(sel.g,0,0); };
  grid.appendChild(c);
}
const stageOpen = (p,i) => i===0 || p.stars[i-1]>0 || p.stars[i]>0;
function openStages(u){
  sel.u=u; store.set('sel',sel); setWorld(sel.g);
  try{ CL.open({grade:sel.g,unit:u,done:clearedCount(sel.g,u),starSum:starSum(sel.g,u),learned:mastCount(sel.g,u),total:unitTotal(sel.g,u)}); }catch(e){}
  const U=units(sel.g)[u-1], p=up(sel.g,u), SP=WS.SPEC[sel.g], S=SP.stages;
  $('#stTitle').innerHTML=U.title+'<small>'+U.titleKo+'</small>';
  $('#stMast').textContent='🌟 '+mastCount(sel.g,u)+'/'+unitTotal(sel.g,u)+' · '+coinText(sel.g);
  const grid=$('#stGrid'); grid.innerHTML='';
  S.forEach((s,i)=>{
    if(i===0||s.zone!==S[i-1].zone){ const hd=document.createElement('div'); hd.className='grp z'+s.zone; hd.textContent=SP.zones[s.zone]; grid.appendChild(hd); }
    const open=stageOpen(p,i), b=document.createElement('button');
    b.className='sc'+(open?'':' lock')+(s.boss?' boss':'')+(s.bonus?' bonus':'');
    b.innerHTML=stageIcon(s.icon)+'<b></b><div class="stars">'+[1,2,3].map(n=>SVG.star(p.stars[i]>=n)).join('')+'</div>';
    b.querySelector('b').textContent=(i+1)+'. '+s.name;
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
  ctx.save(); ctx.translate(0,-99); ctx.scale(ch.wk||1,1); ctx.translate(0,99);
  if(ch.helm){ // 에너지 그물
    ctx.fillStyle='rgba(111,216,255,.35)'; ctx.strokeStyle='#6fd8ff'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(-42,-114); ctx.lineTo(42,-114); ctx.lineTo(30,-84); ctx.lineTo(-30,-84); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth=1.5; ctx.beginPath(); for(let i=-30;i<=30;i+=15){ ctx.moveTo(i*1.2,-114); ctx.lineTo(i,-84); } ctx.moveTo(-36,-99); ctx.lineTo(36,-99); ctx.stroke();
    ctx.strokeStyle='#e8fbff'; ctx.lineWidth=4; ctx.beginPath(); ctx.ellipse(0,-114,42,6,0,0,7); ctx.stroke();
  } else {
  ctx.fillStyle='#e0603a'; ctx.strokeStyle='#8a3418'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-42,-114); ctx.lineTo(42,-114); ctx.lineTo(34,-84); ctx.lineTo(-34,-84); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#ffb05a'; ctx.fillRect(-37,-104,74,5);
  ctx.fillStyle='#f4885a'; ctx.beginPath(); ctx.ellipse(0,-114,42,6,0,0,7); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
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
  if(ch.helm){ ctx.strokeStyle='rgba(190,235,255,.9)'; ctx.fillStyle='rgba(170,225,255,.22)'; ctx.lineWidth=3.5; ctx.beginPath(); ctx.ellipse(0,hy-10,42,40,0,0,7); ctx.fill(); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,hy-10,32,3.7,4.5); ctx.stroke(); }
  if(ch.ear==='point'){ ctx.strokeStyle='#2b2b3a'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(-26,hy+2); ctx.lineTo(-40,hy-2); ctx.moveTo(-26,hy+7); ctx.lineTo(-40,hy+9); ctx.moveTo(26,hy+2); ctx.lineTo(40,hy-2); ctx.moveTo(26,hy+7); ctx.lineTo(40,hy+9); ctx.stroke(); }
  ctx.restore();
}
function circ(c,x,y,r){ c.beginPath(); c.arc(x,y,r,0,7); c.fill(); if(c.lineWidth) c.stroke(); }
function tri(c,a,b,d,e,f,g){ c.beginPath(); c.moveTo(a,b); c.lineTo(d,e); c.lineTo(f,g); c.closePath(); c.fill(); }
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function shade(hex,p){ const n=parseInt(hex.slice(1),16); let r=(n>>16)+p, g=((n>>8)&255)+p, b=(n&255)+p; r=Math.max(0,Math.min(255,r)); g=Math.max(0,Math.min(255,g)); b=Math.max(0,Math.min(255,b)); return 'rgb('+r+','+g+','+b+')'; }
const charImgs={};
function charURL(g,i){
  const key=g*10+i; if(charImgs[key]) return charImgs[key];
  const c=document.createElement('canvas'); c.width=c.height=192; const x=c.getContext('2d'); x.clearRect(0,0,192,192);
  x.save(); x.beginPath(); x.rect(0,0,192,192); x.clip();
  drawChar(x,chars(g)[i],96,184,1.18,0,'happy'); x.restore();
  return charImgs[key]=c.toDataURL();
}
/* 모음집 */
const decImgs={};
function decorURL(g,i){
  const k=g*10+i; if(decImgs[k]) return decImgs[k];
  const c=document.createElement('canvas'); c.width=140; c.height=110; const x=c.getContext('2d');
  const gr=x.createLinearGradient(0,0,0,110); if(g===6){ gr.addColorStop(0,'#0b1030'); gr.addColorStop(1,'#25408a'); } else { gr.addColorStop(0,'#8fd3ff'); gr.addColorStop(1,'#d9f6ff'); }
  x.fillStyle=gr; x.fillRect(0,0,140,110); x.fillStyle=g===6?'#46506e':'#5bbf5f'; x.fillRect(0,92,140,18);
  decorOf(g)[i].draw(x,70,98,1,1.2); return decImgs[k]=c.toDataURL();
}
function renderColl(tab){
  document.querySelectorAll('#coll .gb').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
  const body=$('#collBody'), t=totalStars(), g=sel.g, SP=WS.SPEC[g]; body.innerHTML='';
  const CH=chars(g);
  if(tab==='c'){
    const nx=CH.find(c=>c.need>t);
    body.innerHTML='<div class="mast">'+(nx?'다음 친구까지 별 '+(nx.need-t)+'개':'친구를 모두 모았어요!')+'</div><div class="chs"></div>';
    const w=body.querySelector('.chs');
    CH.forEach((c,i)=>{
      const lk=t<c.need, d=document.createElement('div'); d.className='ch'+(lk?' lk':'')+(i===curChar(g)&&!lk?' sel':'');
      d.innerHTML='<img src="'+charURL(g,i)+'" alt=""><div>'+(lk?'???':c.name)+'</div><small>'+(lk?'별 '+c.need+'개':(i===curChar(g)?'함께하는 중':'고르기'))+'</small>';
      if(!lk) d.onclick=()=>{ csel[g]=i; store.set(g===6?'char6':'char',i); SFX.tap(); renderColl('c'); };
      w.appendChild(d);
    });
  } else if(tab==='s'){
    let h='<div class="sg"><div class="mast">'+g+'학년 스티커</div>', N=NSof(g);
    units(g).forEach((U,i)=>{
      const u=i+1, p=up(g,u); h+='<h3>'+u+'. '+U.title+'</h3><div class="row">';
      for(let s=0;s<N;s++) h+= p.stars[s]>0 ? sigil(g,u,s,p.stars[s]>=3) : '<div class="nil"></div>';
      h+='</div>';
    });
    const ct=chalTier(chalBest(g).n); h+='<h3>도전</h3><div class="row">';
    for(let k=1;k<=3;k++) h+= ct>=k ? stickerSVG(k+2,(k*90+10)%360,k===3,'!') : '<div class="nil"></div>';
    body.innerHTML=h+'</div></div>';
  } else if(tab==='d'){
    const w=wl(g), D=decorOf(g);
    body.innerHTML='<div class="mast">'+SP.coin+' '+w.coin+'</div><div class="chs shop"></div>';
    const box=body.querySelector('.shop');
    D.forEach((d,i)=>{
      const own=w.own.includes(d.id), can=w.coin>=d.cost, el=document.createElement('div'); el.className='ch'+(own?' sel':(can?'':' lk2'));
      el.innerHTML='<img class="dp" src="'+decorURL(g,i)+'" alt=""><div></div><small>'+(own?'놓았어요':SP.coin+' '+d.cost)+'</small>';
      el.querySelector('div').textContent=d.name;
      if(!own) el.onclick=()=>{ if(!can){ SFX.wrong(); el.classList.remove('shk'); void el.offsetWidth; el.classList.add('shk'); return; } w.coin-=d.cost; w.own.push(d.id); wsave(g,w); SFX.win(); renderColl('d'); };
      box.appendChild(el);
    });
  } else {
    const w=wl(g), names={wide:g===6?'큰 에너지 그물':'큰 바구니', hp:'여분 하트'};
    body.innerHTML='<div class="mast">'+SP.coin+' '+w.coin+'</div><div class="chs shop"></div>';
    const box=body.querySelector('.shop');
    UPG.forEach(u=>{
      const lv=w[u.k], maxed=lv>=u.max, cost=u.costs[lv], can=!maxed&&w.coin>=cost, el=document.createElement('div'); el.className='ch up'+(maxed?' sel':(can?'':' lk2'));
      let pips=''; for(let i=0;i<u.max;i++) pips+='<i class="'+(i<lv?'on':'')+'"></i>';
      el.innerHTML='<div class="ui">'+(u.k==='hp'?SVG.heart(true):'<svg viewBox="0 0 60 60"><path d="M6 14h48l-8 36H14z" fill="'+(g===6?'#6fd8ff':'#e0603a')+'" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>')+'</div><div class="nm"></div><div class="pips">'+pips+'</div><small>'+(maxed?'최고 단계':SP.coin+' '+cost)+'</small>';
      el.querySelector('.nm').textContent=names[u.k];
      if(!maxed) el.onclick=()=>{ if(!can){ SFX.wrong(); el.classList.remove('shk'); void el.offsetWidth; el.classList.add('shk'); return; } w.coin-=cost; w[u.k]++; wsave(g,w); SFX.win(); renderColl('u'); };
      box.appendChild(el);
    });
  }
}

/* ---------- 게임 ---------- */
const G = {screen:'title', grade:4, unit:1, stage:0, hearts:3, maxHearts:3, baseMax:3, queue:[], idx:0, retry:[], round:null, bubbles:[], hz:[], parts:[], floats:[],
  combo:0, best:0, caught:0, score:0, paused:false, over:false, wait:0, t:0, px:0, tx:0, mood:'', moodT:0, newMast:0, shake:0, firstPass:0, doneFirst:0, chal:false, bossHP:0, bossMax:0, bossHit:0, auto:null, started:false,
  spec:null, stun:0, wind:0, windOff:0, windX:0, inputT:0, windPh:0, hzT:6, rush:null, goldCoins:0, banner:null, mirror:false, own:[], wideN:0, redo:0, missed:[]};
const cv=$('#cv'), ctx=cv.getContext('2d');
let W=0,H=0,S=1,DPR=1;
function resize(){
  const W0=W, H0=H; DPR=Math.min(2,window.devicePixelRatio||1); W=innerWidth; H=innerHeight;
  cv.width=W*DPR; cv.height=H*DPR; S=Math.max(.62,Math.min(1.25,Math.min(W,H)/520));
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if(G.screen==='game'){ G.px=Math.max(40,Math.min(W-40,G.px)); G.tx=Math.max(40,Math.min(W-40,G.tx)); if(G.started){ calcJ(); if(W0&&H0&&(W0!==W||H0!==H)) refit(W0,H0); } }
}
/* 태블릿을 돌려도 떨어지던 풍선이 화면 밖으로 나가지 않게 */
function refit(W0,H0){
  const kx=W/W0, y1=floorRim(); let hb=hudBottom();
  for(const b of G.bubbles){
    const S0=Math.max(.62,Math.min(1.25,Math.min(W0,H0)/520)), f0=H0-140*S0, k=Math.max(0,Math.min(1,(b.y-b.y0)/Math.max(1,f0-b.y0)));
    if(b.zoom){ b.zoom=null; }
    const r=S/S0, n=Math.max(1,G.bubbles.filter(o=>!o.gold).length), w1=Math.min(b.bw*r,b.gold?b.bw*r:Math.max(70*S,(W-20*S)/n-8)); b.fs=Math.max(11,b.fs*(w1/b.bw)); b.bw=w1; b.bh*=r;
    b.x=Math.max(b.bw/2+3,Math.min(W-b.bw/2-3,b.x*kx)); if(b.bx!==undefined) b.bx=b.x-G.windOff;
    const y0=hb+b.bh*.5+4*S; b.vy*=(y1-y0)/Math.max(1,f0-b.y0); b.y0=y0; b.y=y0+(y1-y0)*k;
  }
}
addEventListener('resize',resize);
const baseY = () => H-26*S, floorRim = () => baseY()-114*S, rimY = () => floorRim()-(G.jy||0);
/* 뛰어 받기: 누르면 바구니가 뛰어오르고, 높은 곳에서 받을수록 더 얻는다 */
let JT = .6;
function calcJ(){ G.J=Math.max(110*S,Math.min(300*S,(floorRim()-hudBottom()-62*S)*.5)); if(!(G.jy>0)) JT=.5+G.J/1500; }
const reachLine = () => floorRim()-(G.J||0);
const reachable = b => b.y+b.bh/2 >= reachLine()-12*S;
const jumpTier = () => { const k=G.J?(G.jy||0)/G.J:0; return k>=.9?3:k>=.5?2:k>=.15?1:0; };
/* 풍선 부르기: 아직 높은 풍선을 누르면 뛰어 닿는 높이 바로 위까지 빨리 내려온다(그 뒤로는 제 빠르기로 떨어진다) */
const PULL_LEAD=.6;
const pullY = b => reachLine()-b.bh/2-b.vy*PULL_LEAD;
function canPull(b){ const R=G.round; return !!(b&&b.st==='fall'&&!(b.hold>0)&&!b.zoom&&!G.rush&&G.J>0&&R&&!R.done&&!R.dead&&b.y<pullY(b)-6*S); }
function pullDown(b){
  if(!canPull(b)) return false;
  const y1=pullY(b); b.zoom={y0:b.y,y1,t:0,T:Math.max(.2,Math.min(.38,(y1-b.y)/(1100*S)))}; b.pulled=1; G.pullN=(G.pullN||0)+1; SFX.pull();
  if(!G.auto&&!G.pullOff){ const t=store.get('wctips',{})||{}; t.pullOk=(+t.pullOk||0)+1; store.set('wctips',t); if(t.pullOk>=2) G.pullOff=true; }
  return true;
}
/* 바구니 바로 위에 있는 풍선(키보드로 부를 때) */
function overhead(){ let o=null; for(const b of G.bubbles){ if(b.st!=='fall'||b.hold>0||Math.abs(b.x-G.px)>catchR(b)) continue; if(!o||b.y>o.y) o=b; } return o; }
function doJump(){
  if(G.screen!=='game'||G.over||G.paused||!G.started||G.stun>0||!G.J||G.jcool>0) return false;
  if(G.jy>0){ G.jbuf=G.t; return false; }
  G.jv=4*G.J/JT; G.jy=.01; G.jGot=false; G.jumpN=(G.jumpN||0)+1; G.jbuf=-9; G.landK=0; SFX.jump();
  for(let i=0;i<6;i++){ const a=Math.PI+Math.random()*Math.PI; G.parts.push({x:G.px+(Math.random()-.5)*40*S,y:baseY()-4*S,vx:Math.cos(a)*90,vy:-40-Math.random()*60,life:.35+Math.random()*.2,t:0,col:'rgba(255,255,255,.8)',r:3+Math.random()*3}); }
  return true;
}
function spill(x,y,n){
  for(let i=0;i<n;i++){ const dir=n===1?(Math.random()<.5?-1:1):[-1,1,(Math.random()<.5?-.35:.35)][i], sp=(120+Math.random()*120)*S;
    G.nuts.push({x,y,vx:dir*sp,vy:-(250+Math.random()*130)*S,r:14*S,rot:Math.random()*6,t:0}); }
}
function updateNuts(dt){
  if(!G.nuts.length) return; const g=760*S, rim=rimY(), can=!G.over&&G.stun<=0&&G.auto!=='idle';
  for(const n of G.nuts){
    n.t+=dt; n.vy+=g*dt; n.x+=n.vx*dt; n.y+=n.vy*dt; n.rot+=dt*5*(n.vx<0?-1:1);
    if(n.x<n.r+4){ n.x=n.r+4; n.vx=Math.abs(n.vx)*.6; } else if(n.x>W-n.r-4){ n.x=W-n.r-4; n.vx=-Math.abs(n.vx)*.6; }
    if(can&&n.vy>0&&n.y+n.r>=rim&&n.y-n.r<=rim+40*S&&Math.abs(n.x-G.px)<=46*S*wideK()+n.r){
      n.dead=1; G.jGot=true; G.nutGot++; G.score+=5; const sc=$('#scoreChip'); sc.textContent=G.score+'점'; sc.classList.remove('bump'); void sc.offsetWidth; sc.classList.add('bump');
      SFX.nut(); G.catchK=Math.max(G.catchK,.55); for(let i=0;i<6;i++){ const a=Math.random()*6.283; G.parts.push({x:n.x,y:n.y,vx:Math.cos(a)*120,vy:Math.sin(a)*120-60,life:.4,t:0,col:'#ffe45c',r:2+Math.random()*3}); }
    } else if(n.y>baseY()-8*S){ n.dead=1; for(let i=0;i<4;i++) G.parts.push({x:n.x,y:baseY()-6*S,vx:(Math.random()-.5)*120,vy:-40-Math.random()*50,life:.3,t:0,col:'rgba(255,255,255,.7)',r:2+Math.random()*2}); }
  }
  G.nuts=G.nuts.filter(n=>!n.dead);
}
function drawNut(n){
  ctx.save(); ctx.translate(n.x,n.y); ctx.rotate(n.rot); const r=n.r;
  if(G.grade===6){ const gg=ctx.createLinearGradient(0,-r,0,r); gg.addColorStop(0,'#b8f6ff'); gg.addColorStop(1,'#6a7cff'); ctx.fillStyle=gg; ctx.strokeStyle='#fff'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(0,-r*1.15); ctx.lineTo(r*.8,0); ctx.lineTo(0,r*1.15); ctx.lineTo(-r*.8,0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else { ctx.fillStyle='#d9a25a'; ctx.strokeStyle='#7a4a22'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(0,r*.2,r*.72,r*.9,0,0,7); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#8a5326'; ctx.beginPath(); ctx.ellipse(0,-r*.45,r*.85,r*.5,0,Math.PI,0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(-r*.1,-r*1.15,r*.2,r*.3);
    ctx.fillStyle='rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-r*.25,r*.15,r*.14,r*.34,0,0,7); ctx.fill(); }
  ctx.restore();
}
function updateJump(dt){
  if(G.landK>0) G.landK=Math.max(0,G.landK-dt*5); if(G.jcool>0) G.jcool-=dt;
  if(!(G.jy>0)) return;
  G.jy+=G.jv*dt; G.jv-=8*G.J/(JT*JT)*dt;
  if(G.jy<=0){ G.jy=0; G.jv=0; G.landK=1;
    /* 아무것도 못 받고 내려오면 잠깐 숨을 고른다(연달아 뛰기만 해서는 딱 맞추기 어렵게) */
    if(!G.jGot){ G.jcool=.4; G.landK=2; if(!G.auto&&G.bubbles.some(b=>b.st==='fall'&&!(b.hold>0)&&!b.gold&&Math.abs(b.x-G.px)<=catchR(b)&&b.y+b.bh/2<reachLine()&&b.y+b.bh/2>reachLine()-G.J*.8)) sideTip('점선에 닿을 때 눌러요!'); for(let i=0;i<4;i++) G.parts.push({x:G.px+(i<2?-1:1)*(26+Math.random()*10)*S,y:baseY()-(120+Math.random()*20)*S,vx:(i<2?-1:1)*(40+Math.random()*50),vy:-90-Math.random()*60,life:.45,t:0,col:'#bfe6ff',r:3+Math.random()*2}); }
    else if(G.t-(G.jbuf||-9)<.14) doJump(); }
}
const wideK = () => (1+.18*G.wideN)*(G.perk&&G.perk.k==='wide'?1.45:1);
const windAmp = () => Math.min(46*S,W*.06);
const catchR = b => 44*S*wideK()+b.bw*.28;
const zoneNow = () => G.chal ? Math.floor(G.caught/8)%4 : (G.spec?G.spec.zone:0);
const SAY_START = ['listen','spell','boss','first','rev','fake'];
const SAY_AFTER = ['mean','pic','sent','qa','fill','fakeSent','order'];

const FAILS={};
const TIPS={listen:'들리는 낱말을 받아요',pic:'그림에 맞는 낱말!',mean:'뜻에 맞는 낱말을 받아요',first:'빠진 첫 글자를 받아요',wind:'바람에 풍선이 흔들려요',sent:'뜻에 맞는 말을 받아요',rush:'뜻에 맞는 낱말만 받아요',spell:'빠진 글자를 받아요',fake:'맞는 철자를 받아요',order:'조각을 차례로 받아요',crow:'밤송이는 피해요!',boss:'글자를 차례로 받아요',night:'바람과 방해꾼을 조심!',speed:'빨리 받아요!',review:'지난 낱말도 나와요',king:'글자를 차례로 받아요',qa:'알맞은 대답을 받아요',fill:'빈칸 낱말을 받아요',fakes:'순서가 맞는 문장!',rev:'영어에 맞는 뜻을 받아요',qa2:'대답과 빈칸을 받아요'};
let tipTimer=null;
function showTip(){
  const sp=G.spec; if(!sp||G.chal||!TIPS[sp.id]) return;
  const k=G.grade+':'+sp.id, seen=store.get('wctips',{})||{}; if(seen[k]) return;
  seen[k]=1; store.set('wctips',seen);
  const t=$('#tip'); t.textContent=TIPS[sp.id]; t.classList.add('on'); clearTimeout(tipTimer); tipTimer=setTimeout(()=>t.classList.remove('on'),2800);
}
function startStage(g,u,si){
  show('game'); actx();
  const NS=NSof(g); si=Math.max(0,Math.min(NS-1,si|0));
  G.grade=g; G.unit=u; G.stage=si; G.chal=(u===0); G.spec=G.chal?null:stg(g)[si];
  G.over=false; G.paused=false; G.combo=0; G.best=0; G.caught=0; G.score=0; G.newMast=0; G.retry=[]; G.idx=0; G.bubbles=[]; G.hz=[]; G.parts=[]; G.floats=[]; G.wait=.6; G.round=null; G.started=true; G.redo=0; G.missed=[]; G.goldCoins=0; G.rings=[]; G.shots=[]; G.perk=null; G.flash=0; G.flashCol='#fff'; G.catchK=0; G.jy=0; G.jv=0; G.jbuf=-9; G.landK=0; G.jcool=0; G.jGot=false; G.jumpN=0; G.nuts=[]; G.nutGot=0; G.jHigh=0; G.pf=0; G.pfLv=0; G.pfAt=-1; G.hintQ=null; G.pullQ=null; G.pullN=0; G.tipJ=null; G.tipN=0;
  G.t0=G.t; G.inputT=G.t; G.spT=G.t; G.lazyN=0; G.slowK=G.auto?1:1+(PACE[G.grade]-1)*.7; if(!G.auto) PACE[G.grade]=G.slowK; G.stun=0; G.wind=0; G.windOff=0; G.windPh=Math.random()*6; G.hzT=4+Math.random()*3; G.rush=null; G.mirror=!!(G.spec&&G.spec.mirror);
  $('#scoreChip').textContent='0점'; try{ CL.begin(); }catch(e){}
  document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));
  const w=wl(g); G.own=w.own; G.wideN=w.wide; { const t=store.get('wctips',{})||{}; G.hintOff=(+t.jumpOk||0)>=2||(+t.jumpHint||0)>=10; G.pullOff=(+t.pullOk||0)>=2||(+t.pullHint||0)>=10; }
  G.px=G.tx=W/2; G.mood=''; G.bossHP=G.bossMax=0; G.bossHit=0;
  G.before={stars:totalStars(), unlocked:unlockedN(), medal:G.chal?0:medal(g,u)};
  G.baseMax=(G.spec&&G.spec.hp)||4; G.help=(!G.chal&&(FAILS[g+'-'+u+'-'+si]||0)>=2)?1:0; if(G.help) G.baseMax++; G.maxHearts=G.baseMax+w.hp; G.hearts=G.maxHearts;
  if(G.chal){ G.queue=[]; G.firstPass=0; G.maxHearts=3+w.hp; G.hearts=G.maxHearts; }
  else if(G.spec.rush){ G.queue=[]; G.firstPass=0; G.rush=newRush(g,u); }
  else {
    G.queue=WS.buildItems(g,u,si,x=>up(g,x).mast); G.firstPass=G.queue.length;
    if(G.spec.boss) G.bossMax=G.bossHP=G.queue.reduce((a,i)=>a+i.blanks,0);
  }
  G.pickAt=[]; { const nq=G.queue.length; if(!G.chal&&!G.rush&&!G.spec.boss&&nq>=7&&(!G.auto||G.forcePick)) G.pickAt=[Math.round(nq*.35),Math.round(nq*.7)]; }
  G.doneFirst=0; drawHearts(); drawProg();
  const S0=G.spec, z=S0?S0.zone:0, first=!S0||si===0||stg(g)[si-1].zone!==z;
  G.banner=null;
  if(!G.chal && (first || S0.mirror)) G.banner={t:(S0.mirror?'거울 모드! 좌우가 반대예요':WS.SPEC[g].zones[z]),age:0};
  clearTimeout(tipTimer); $('#tip').classList.remove('on'); G.tipPend=true;
  if(G.rush){ rushNextTarget(); showTip(); G.tipPend=false; }
  resize(); calcJ(); document.title='워드 캐치! '+(G.chal?'도전':g+'-'+u+'-'+(si+1));
}
function jumpLearn(){ const t=store.get('wctips',{})||{}; t.jumpOk=(+t.jumpOk||0)+1; store.set('wctips',t); if(t.jumpOk>=2) G.hintOff=true; }
function hintOn(){
  if(G.auto||G.hintOff||G.over||!G.round||G.round.done||G.jy>0||G.stun>0) return false;
  if(!G.bubbles.some(b=>b.st==='fall'&&!b.gold&&!(b.hold>0)&&reachable(b))) return false;
  if(G.hintQ!==G.round){ G.hintQ=G.round; const t=store.get('wctips',{})||{}; t.jumpHint=(+t.jumpHint||0)+1; store.set('wctips',t); if(t.jumpHint>10){ G.hintOff=true; return false; } }
  return true;
}
function pullHintOn(){
  if(G.auto||G.pullOff||G.over||G.rush||(G.mirror&&!G.kb)||!G.round||G.round.done||G.jy>0||G.stun>0) return false;
  const fs=G.bubbles.filter(b=>b.st==='fall'&&!b.gold&&!(b.hold>0));
  if(!fs.length||fs.some(b=>b.pulled||reachable(b))||!fs.some(b=>b.age>1.1&&canPull(b))) return false;
  if(G.pullQ!==G.round){ G.pullQ=G.round; const t=store.get('wctips',{})||{}; t.pullHint=(+t.pullHint||0)+1; store.set('wctips',t); if(t.pullHint>10){ G.pullOff=true; return false; } }
  return true;
}
function sideTip(t){ G.tipJ={t,age:0}; }
function drawHearts(){ let h=''; for(let i=0;i<G.maxHearts;i++) h+=SVG.heart(i<G.hearts); $('#hearts').innerHTML=h; }
function drawProg(){
  if(G.chal){ $('#prog').innerHTML='<span style="font-weight:900;color:#fff;font-size:20px;text-shadow:0 2px 0 rgba(0,0,0,.3)">'+G.caught+'개</span>'; return; }
  if(G.rush){ $('#prog').innerHTML='<span style="font-weight:900;color:#fff;font-size:20px;text-shadow:0 2px 0 rgba(0,0,0,.35)">'+Math.max(0,Math.ceil(G.rush.left))+'초 · '+G.rush.got+'개</span>'; return; }
  let h=''; const total=G.queue.length; for(let i=0;i<total;i++) h+='<i class="'+(i<G.idx?'on':'')+(i>=G.firstPass?' re':'')+'"></i>';
  $('#prog').innerHTML=h;
}
const LANE_COL=[['#ff7b7b','#e5484d'],['#ffb347','#e8890c'],['#5ccb7a','#2ea34f'],['#5fb4ff','#2b7fe0'],['#c78bff','#9a4fe0'],['#ff8fcf','#e0509f']];
const LANE_COL6=[['#6fe0ff','#1a9ad6'],['#9d8cff','#5a45d6'],['#ff9ee0','#d6459f'],['#7dffb0','#1fb870'],['#ffd86f','#d6980f'],['#ff9a7a','#d6502f']];

/* ---------- 한 판의 흐름 ---------- */
function nextRound(){
  if(G.over) return;
  if(G.hearts<=0) return endStage(false);
  let item;
  if(G.chal) item=chalItem();
  else {
    if(G.pickAt&&G.pickAt.length&&G.idx>=G.pickAt[0]&&G.idx<G.queue.length){ G.pickAt.shift(); return startPick(); }
    if(G.idx>=G.queue.length){
      if(G.retry.length){ const r=G.retry.splice(0); r.forEach(x=>{ x.retry=true; G.queue.push(x); }); drawProg(); }
      else { if(G.nuts.length){ G.wait=.2; return; } return endStage(true); }
    }
    item=G.queue[G.idx];
  }
  startRound(item);
}
function chalItem(){
  const ks=G.grade===6?['listen','mean','pic','sent','spell','fill','qa','rev','fake']:['listen','mean','pic','sent','spell','first','fake'];
  for(let i=0;i<6;i++){ const it=WS.randomItem(ks[rnd(ks.length)],G.grade,x=>up(G.grade,x).mast); if(it){ if(it.kind==='spell') it.blanks=1; return it; } }
  return WS.randomItem('listen',G.grade,x=>up(G.grade,x).mast);
}
const multiOf = R => R.nsteps>1 || R.kind==='spell' || R.kind==='boss';
function startRound(item){
  if(G.perk){ if(G.perk.left<=0) G.perk=null; else G.perk.left--; }
  const R=WS.initRound(item); R.item=item;
  G.round=R; G.bubbles=[]; G.wait=0;
  setPrompt(); if(G.tipPend){ G.tipPend=false; showTip(); } calcJ(); spawn(); maybeGold();
  const en=WS.enOf(item);
  if(item.kind==='qa') setTimeout(()=>{ if(G.round===R && !G.over && G.started && !G.paused) say(item.q.en); },250);
  else if(SAY_START.includes(item.kind)) setTimeout(()=>{ if(G.round===R && !G.over && G.started && !G.paused) say(en); },250);
  if(item.kind==='listen'){ G.heard=false; setTimeout(()=>{ if(G.round===R && !G.over && !G.paused && !G.heard && ttsAvail() && sndOn){ if(!ttsHeard) ttsDead=true; revealListen(R); } },3200); }
  if(item.kind==='boss' && G.doneFirst===0) SFX.boss();
}
/* 판 중간 고르기: 도움 풍선 셋 중 하나만 받는다 */
function startPick(){
  const R={kind:'pick',item:{kind:'pick'},pick:true,nsteps:1,done:false,sub:0};
  G.round=R; G.bubbles=[]; G.wait=0;
  const full=G.hearts>=G.maxHearts;
  const opts=[{id:'wide',t:'🧺 큰 바구니',col:['#ffb347','#e8890c']},{id:'slow',t:'🐢 천천히',col:['#7ad0ff','#2b7fe0']},
    full?{id:'coin',t:(G.grade===6?'💎 ':'🌰 ')+(WS.SPEC[G.grade].coin+' +3').replace(/ /g,'\u00a0'),col:G.grade===6?['#b79bff','#6a4fd0']:['#c9a15f','#8a5a2b']}:{id:'heart',t:'💗 하트 +1',col:['#ff8fb4','#e0407a']}];
  const p=$('#prompt'); p.innerHTML=''; p.classList.remove('long'); const sp=document.createElement('span'); sp.textContent='도움 풍선! 하나만 골라요'; p.appendChild(sp);
  calcJ(); const ord=shuffle(opts), ft=6.8;
  ord.forEach((o,i)=>{ const b=makeBubble({t:o.t,c:true},i,3,'pick',ft); b.pick=o.id; b.col=o.col; b.pickLabel=o.t; G.bubbles.push(b); });
  SFX.tap();
}
function onPick(b){
  const R=G.round; if(!R||R.done) return; R.done=true; G.wait=.45;
  b.st='gone'; b.age=0; burst(b.x,b.y,'#ffe45c',22); ring(b.x,b.y,'#fff6a8',120*S); SFX.win();
  G.bubbles.forEach(o=>{ if(o!==b&&o.st==='fall'){ o.st='pop'; o.age=0; } });
  const nm={wide:'큰 바구니! 3문제',slow:'천천히! 3문제',heart:'하트 +1',coin:WS.SPEC[G.grade].coin+' +3'}[b.pick];
  if(b.pick==='heart'){ G.hearts=Math.min(G.maxHearts,G.hearts+1); drawHearts(); }
  else if(b.pick==='coin') G.goldCoins+=3;
  else G.perk={k:b.pick,left:3,t:b.pickLabel};
  floatText(nm,b.x,b.y-50*S,'#ffe45c'); setMood('happy',.7);
}
function revealListen(R){ if(G.round!==R||G.over||R.reveal) return; R.reveal=true; setPrompt(); }
function setPrompt(){
  const R=G.round, it=R.item, w=it.w, p=$('#prompt'); p.innerHTML=''; p.classList.remove('long');
  const snd=en=>{ const b=document.createElement('button'); b.className='snd'; b.setAttribute('aria-label','다시 듣기'); b.innerHTML=SVG.speaker; b.onclick=e=>{ e.stopPropagation(); say(en); }; return b; };
  const txt=t=>{ const s=document.createElement('span'); s.textContent=t; p.appendChild(s); if(t.length>26) p.classList.add('long'); return s; };
  const two=(main,sub,blank)=>{ const wr=document.createElement('span'); const m=document.createElement('span');
    if(blank){ const parts=main.split('____'); m.appendChild(document.createTextNode(parts[0])); const u=document.createElement('u'); u.className='bl'; u.innerHTML='&nbsp;&nbsp;&nbsp;&nbsp;'; m.appendChild(u); m.appendChild(document.createTextNode(parts[1]||'')); }
    else m.textContent=main; wr.appendChild(m); const sb=document.createElement('span'); sb.className='sub'; sb.textContent=sub; wr.appendChild(sb); p.appendChild(wr); if(main.length>26) p.classList.add('long'); };
  const en=WS.enOf(it), k=it.kind;
  if(k==='listen'){
    if(ttsAvail() && sndOn && !R.reveal){ p.appendChild(snd(en)); txt('잘 들어 보세요');
      const nb=document.createElement('button'); nb.className='nosnd'; nb.textContent='안 들려요'; nb.onclick=e=>{ e.stopPropagation(); revealListen(R); }; p.appendChild(nb); }
    else { txt(w.ko); if(ttsAvail() && sndOn) p.appendChild(snd(en)); } }
  else if(k==='mean') txt(w.ko);
  else if(k==='pic'){ if(w.emoji){ p.innerHTML='<span class="em">'+w.emoji+'</span>'; } else txt(w.ko); }
  else if(k==='sent'){ txt(it.s.ko); if(ttsAvail()) p.appendChild(snd(en)); }
  else if(k==='fakeSent') txt(it.s.ko);
  else if(k==='qa'){ two(it.q.en,it.q.ko); if(ttsAvail()) p.appendChild(snd(it.q.en)); }
  else if(k==='fill'){ two(it.fillText,it.s.ko,true); if(ttsAvail()) p.appendChild(snd(en)); }
  else if(k==='order'){ const done=R.chunks.slice(0,R.sub).join(' '); two((done?done+' ':'')+'____',it.s.ko,true); if(ttsAvail()) p.appendChild(snd(en)); }
  else if(k==='rev'){ txt(w.en); if(ttsAvail()) p.appendChild(snd(en)); }
  else if(k==='fake'){ const wr=document.createElement('span'); wr.innerHTML=(w.emoji?'<span class="em">'+w.emoji+'</span> ':'')+'<span class="sub"></span>'; wr.querySelector('.sub').textContent=w.ko; p.appendChild(wr); if(ttsAvail()) p.appendChild(snd(en)); }
  else {
    let pat=''; for(let i=0;i<en.length;i++){ const bi=R.blanks.indexOf(i); pat+= (bi>=0 && bi>=R.sub) ? (bi===R.sub?'<u>&nbsp;</u>':'<u style="animation:none;opacity:.4">&nbsp;</u>') : '<span>'+en[i]+'</span>'; }
    const wrap=document.createElement('span'); wrap.innerHTML=(w.emoji&&k!=='boss'?'<span class="em">'+w.emoji+'</span> ':'')+'<span class="pat">'+pat+'</span><span class="sub"></span>'; wrap.querySelector('.sub').textContent=w.ko; p.appendChild(wrap);
    if(ttsAvail()) p.appendChild(snd(en));
  }
}
function fitText(text,maxW,fs0,minFs,bold){
  let fs=fs0; ctx.font=(bold?'900 ':'800 ')+fs+'px "Malgun Gothic","Trebuchet MS",sans-serif';
  while(ctx.measureText(text).width>maxW && fs>minFs){ fs-=1; ctx.font=(bold?'900 ':'800 ')+fs+'px "Malgun Gothic","Trebuchet MS",sans-serif'; }
  return {fs, ok: ctx.measureText(text).width<=maxW};
}
function labelLines(text,maxW,fs0,minFs,pref){
  const one=fitText(text,maxW,fs0,minFs,true), ws=text.split(' '), pf=(pref===undefined?.72:pref);
  if(one.ok && (ws.length<2 || one.fs>=fs0*pf)) return {lines:[text],fs:one.fs};
  let best=null;
  if(ws.length>1){ let bd=1e9, bi=1; for(let i=1;i<ws.length;i++){ const a=ws.slice(0,i).join(' '), b=ws.slice(i).join(' '); const d=Math.abs(a.length-b.length); if(d<bd){bd=d;bi=i;} }
    const a=ws.slice(0,bi).join(' '), b=ws.slice(bi).join(' ');
    for(let fs=Math.floor(fs0);fs>=minFs;fs--){ ctx.font='900 '+fs+'px "Malgun Gothic","Trebuchet MS",sans-serif'; if(Math.max(ctx.measureText(a).width,ctx.measureText(b).width)<=maxW){ best={lines:[a,b],fs}; break; } }
    if(!best) best={lines:[a,b],fs:minFs}; }
  if(best && (!one.ok || best.fs>one.fs)) return best;
  return {lines:[text],fs:one.fs};
}
const hudBottom = () => { const t=$('#tip'), r=(t.classList.contains('on')?t:$('#prompt')).getBoundingClientRect(); return Math.max(110*S, r.bottom+10); };
/* 문제와 풍선의 글을 다 읽고 바구니를 옮기는 데 필요한 초. 뒤로 갈수록 조금씩 줄고, 도전에서는 절반까지 준다 */
function readFall(labels){
  const R=G.round, it=R&&R.item; if(!it||!labels) return 0;
  const ask=R.sub?[]:it.kind==='qa'?[it.q.en]:it.kind==='rev'?[it.w.en]:it.kind==='fill'?[it.fillText]:[], all=labels.concat(ask);
  const s=ENGR.need(G.grade,all,it.kind==='listen'?WS.enOf(it):'',30)+(it.kind==='rev'?labels.join('').length/8:0), cut=G.chal?Math.min(1,G.caught/50)*.5:(G.spec&&G.spec.f<1?.12:0)+Math.min(1,G.doneFirst/12)*.08;
  return s*(ENGR.letters(all)>40||it.kind==='rev'||it.kind==='order'?1:.8)*(1-cut);
}
function fallTime(labels){
  const sp=G.spec, base=G.grade===4?8.2:7.0;
  const z=G.chal?.6:(sp?sp.zone*.55:0), prog=G.chal?G.caught*.1:G.doneFirst*.18;
  const k=G.round?G.round.kind:'';
  const adj=(k==='spell'||k==='sent'||k==='qa'||k==='fakeSent'||k==='fill')?1.5:(k==='order'?-1.8:0);
  const e=(G.help?1.25:1)*(G.perk&&G.perk.k==='slow'?1.35:1), f=(sp&&sp.f?sp.f:1)*[1,.5,.36,.3][Math.min(3,G.lazyN||0)]*e;
  return Math.max(G.lazyN?2.2:G.chal?3.2:(f<1?2.6:3.2),(base+adj-z-prog-Math.min(G.combo,10)*.12)*f,G.lazyN?0:Math.min(36,readFall(labels)*Math.min(1.35,e)*(G.chal?1:G.slowK)));
}
function bubbleCol(){ return (G.grade===6?LANE_COL6:LANE_COL)[rnd(LANE_COL.length)]; }
function makeBubble(L,i,n,mode,fallT){
  const wnd=!!(G.spec&&G.spec.wind), mx=10*S+(wnd?windAmp():0), laneW=(W-2*mx)/n, hudB=hudBottom();
  let bw,bh,lines,fs;
  if(mode==='sent'){ bw=Math.min(laneW-10,300*S); const r=labelLines(L.t,bw-22*S,24*S,12); lines=r.lines; fs=r.fs; bh=(lines.length>1?78:56)*S; }
  else if(mode==='letter'){ bw=bh=68*S; lines=[L.t]; fs=36*S; }
  else { bw=Math.min(laneW-8,(mode==='chunk'?200:190)*S); bh=58*S; const r=labelLines(L.t,bw-24*S,28*S,14); lines=r.lines; fs=r.fs; if(lines.length>1) bh=76*S; }
  const y0=hudB+bh*0.5+4*S, x0=mx+laneW*(i+.5)+(Math.random()-.5)*Math.max(0,laneW-bw-6);
  return {x:x0+(wnd?G.windOff:0), bx:wnd?x0:undefined, y:y0, bw,bh,lines,fs,correct:L.c,text:L.t,col:bubbleCol(),vy:(floorRim()-y0)/fallT, y0, ph:Math.random()*6, age:0, st:'fall', a:1};
}
function spawn(){
  const R=G.round, it=R.item, g=G.grade;
  const info=WS.stepLabels(it,R,g,W<600?3:4,W<700?2:3);
  const labels=shuffle(info.labels), n=labels.length, fallT=fallTime(labels.map(L=>L.t)); G.spT=G.t;
  const ks=G.lazyN?[1]:shuffle(n>=4?[1.08,1,.92,.84]:n===3?[1.08,.96,.85]:[1.06,.9]), ds=shuffle([...Array(n).keys()]);
  labels.forEach((L,i)=>{ const b=makeBubble(L,i,n,info.mode,fallT); b.vy*=ks[i%ks.length]; b.hold=ds[i]*.13; G.bubbles.push(b); });
}
function goldX(){ let best=W/2, bd=-1; for(let i=0;i<10;i++){ const x=60*S+Math.random()*(W-120*S); const d=G.bubbles.reduce((m,b)=>Math.min(m,Math.abs(b.x-x)-b.bw/2),1e9); if(d>bd){ bd=d; best=x; } } return best; }
function maybeGold(){
  const sp=G.spec; if(!sp||!sp.gold||G.rush||Math.random()>.4||G.round.sub>0) return;
  const y0=hudBottom()+30*S, ft=fallTime()*1.05;
  G.bubbles.push({x:goldX(), y:y0, bw:54*S,bh:54*S,lines:['★'],fs:34*S,correct:false,gold:true,text:'★',col:['#ffe45c','#f2a900'],vy:(floorRim()-y0)/ft,y0,ph:Math.random()*6,age:0,st:'fall',a:1});
}

function burst(x,y,col,n){ for(let i=0;i<n;i++){ const a=Math.random()*6.283, v=80+Math.random()*220; G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,life:.6+Math.random()*.4,t:0,col,r:3+Math.random()*4}); } }
function floatText(t,x,y,col){ let k=0; while(k<4&&G.floats.some(f=>f.age<.5&&Math.abs(f.y-y)<24*S&&Math.abs(f.x-x)<150*S)){ y-=30*S; k++; } y=Math.max(hudBottom()+20*S,y); x=Math.max(Math.min(W/2,128*S),Math.min(W-Math.min(W/2,128*S),x)); G.floats.push({t,x,y,life:1.1,age:0,col:col||'#fff'}); }
function setMood(m,d){ G.mood=m; G.moodT=d; }
const CONF=['#ffd23f','#ff7ab0','#6fe3ff','#9dff7a','#ffffff','#b79bff'];
function ring(x,y,col,r1){ G.rings.push({x,y,col,age:0,life:.45,r1:r1||90*S}); }
function bossPos(){ const sz=58*S; return {x:W-sz-14*S,y:hudBottom()+sz*.9}; }
function catchFx(b){
  G.catchK=1; ring(b.x,b.y,'#fff6a8',(70+Math.min(G.combo,10)*8)*S);
  if(b.jt===3){ ring(b.x,b.y,'#ffd23f',170*S); for(let i=0;i<12;i++){ const a=i/12*6.283; G.parts.push({x:b.x,y:b.y,vx:Math.cos(a)*260,vy:Math.sin(a)*260-60,life:.55,t:0,col:i%2?'#ffe45c':'#fff',r:4+Math.random()*3}); } G.flash=Math.max(G.flash,.16); G.flashCol='#ffe9a0'; SFX.high(); }
  if(G.combo>=5){ for(let i=0;i<14;i++){ const a=-Math.PI/2+(Math.random()-.5)*2.2, v=160+Math.random()*320; G.parts.push({x:G.px,y:rimY(),vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.8+Math.random()*.4,t:0,col:CONF[i%CONF.length],r:3+Math.random()*4}); }
    G.flash=Math.min(.3,.12+G.combo*.01); G.flashCol='#ffe9a0'; }
  const T={5:'좋아요! ×5',10:'굉장해요! ×10',15:'최고예요! ×15',20:'멈출 수 없어요! ×20'};
  if(T[G.combo]){ comboFlash(T[G.combo]); ring(G.px,rimY(),'#ffd23f',200*S); G.flash=.4; SFX.win(); }
}
function comboFlash(txt){ if(G.pfAt===G.t) return; const c=$('#combo'); c.textContent=txt; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); }
function loseHeart(){
  breakRun(); G.hearts=Math.max(0,G.hearts-1); G.combo=0; drawHearts(); const hs=$('#hearts').children; if(hs[G.hearts]) hs[G.hearts].classList.add('pop');
  if(G.round && G.round.item){ const it=G.round.item, o=it.w?{en:it.w.en,ko:it.w.ko}:{en:it.s.en,ko:it.s.ko}; if(!G.missed.some(m=>m.en===o.en)) G.missed.push(o); G.round.miss=true; }
  G.shake=.35; setMood('sad',.9); G.bossHit=.4; G.flash=.28; G.flashCol='#ff3b3b'; try{ navigator.vibrate&&navigator.vibrate(70); }catch(e){}
}
/* 완벽 이어 가기: 완벽 세 번을 이으면 덤, 이어 갈수록 덤이 커진다. 완벽이 끊기거나 틀리면 처음부터 */
const pfGain = () => 2+Math.min(2,G.pfLv||0);
function perfectRun(b){
  if(++G.pf<3) return; const n=pfGain(), pt=30*Math.min(3,(G.pfLv||0)+1); G.pf=0; G.pfLv=(G.pfLv||0)+1; G.goldCoins+=n; G.score+=pt; $('#scoreChip').textContent=G.score+'점';
  G.pfAt=-1; comboFlash('완벽 이어 받기! '+WS.SPEC[G.grade].coin+' +'+n); G.pfAt=G.t; ring(G.px,rimY(),'#ffe45c',220*S); G.flash=Math.max(G.flash,.3); G.flashCol='#ffe9a0'; if(sndOn) [784,988,1175,1568].forEach((f,i)=>tone(f,.14,'triangle',.14,i*.06));
}
function breakRun(){ if(!G.pf&&!G.pfLv) return; G.pf=0; G.pfLv=0; G.pfOut=.6; }
function drawRun(){
  if(G.over||!(G.jHigh>0)) return; const y=H-13*S, r=6.5*S, col=['#ffd23f','#ff9a3d','#ff6fae'][Math.min(2,G.pfLv||0)], out=G.pfOut>0;
  ctx.save(); const w=112*S, x0=Math.max(4,Math.min(W-w-4,G.px-w/2)), sx=out?Math.sin(G.t*60)*4*S:0; ctx.fillStyle='rgba(25,35,80,.72)'; rr(ctx,x0+sx,y-11*S,w,22*S,11*S); ctx.fill();
  for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(x0+sx+(16+i*19)*S,y,r,0,7); ctx.fillStyle=i<G.pf?col:'rgba(255,255,255,.22)'; ctx.fill(); ctx.lineWidth=1.5*S; ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.stroke(); }
  ctx.font='900 '+(14*S)+'px "Malgun Gothic",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=col; ctx.fillText('+'+pfGain(),x0+sx+88*S,y+.5); ctx.restore();
}
function addScore(b){
  const tier=b.jt||0, add=10+Math.min(G.combo,10)*2+[0,5,12,25][tier]; G.score+=add;
  const sc=$('#scoreChip'); sc.textContent=G.score+'점'; sc.classList.remove('bump'); void sc.offsetWidth; sc.classList.add('bump');
  if(tier===3){ floatText('완벽해요! +'+add,b.x,b.y-40*S,'#ffe45c'); spill(b.x,b.y,3); G.jHigh++; perfectRun(b); }
  else if(tier===2){ floatText('높이 받기! +'+add,b.x,b.y-40*S,'#ffe9a0'); spill(b.x,b.y,1); }
  else if(tier===1) floatText('뛰어 받기! +'+add,b.x,b.y-40*S,'#fff6c8'); else floatText('+'+add,b.x,b.y-40*S,'#fff');
  if(tier!==3) breakRun();
  if(tier===1&&!G.auto&&!G.jHigh&&(G.tipN=(G.tipN||0)+1)<=2) sideTip('점선에 닿을 때 눌러요!');
}
function catchBubble(b){ b.jt=jumpTier(); G.jGot=true; if(b.jt&&!G.hintOff&&!b.pick&&!b.gold&&b.correct) jumpLearn(); if(b.pick) return onPick(b); if(b.gold) return onGold(b); if(G.rush) return onRushCatch(b); onCatch(b); }
function onGold(b){
  b.st='gone'; b.age=0; G.goldCoins+=3; burst(b.x,b.y,'#ffe45c',22); SFX.win();
  if(G.hearts<G.maxHearts){ G.hearts++; drawHearts(); floatText('황금 풍선! 하트 +1',b.x,b.y-40*S,'#ffe45c'); }
  else floatText('황금 풍선! +3',b.x,b.y-40*S,'#ffe45c');
  G.score+=15; const sc=$('#scoreChip'); sc.textContent=G.score+'점';
}
function onCatch(b){
  const R=G.round, it=R.item; if(!R||R.done) return;
  if(b.correct){ if(G.inputT>=G.spT) G.lazyN=0;
    G.combo++; if(G.combo>G.best) G.best=G.combo; addScore(b);
    SFX.catch(G.combo); burst(b.x,b.y,'#ffd23f',16); setMood('happy',.6); b.st='gone'; catchFx(b);
    G.bubbles.forEach(o=>{ if(o!==b&&o.st==='fall'&&!o.gold){ o.st='pop'; o.age=0; burst(o.x,o.y,'#fff',5); } });
    if(G.combo>=3&&G.combo%3===0&&![5,10,15,20].includes(G.combo)) comboFlash('콤보 ×'+G.combo+'!');
    if(G.combo%4===0 && G.hearts<G.maxHearts && !(G.spec&&G.spec.boss)){ G.hearts++; drawHearts(); floatText('하트 +1',b.x,b.y-70*S,'#ff9ab0'); }
    if(multiOf(R)){
      R.sub++; if(it.kind==='boss'){ G.bossHP--; const bp=bossPos(); G.shots.push({x0:G.px,y0:rimY()-30*S,x1:bp.x,y1:bp.y,age:0,life:.32,last:G.bossHP<=0}); }
      if(R.sub>=R.nsteps){ if(SAY_AFTER.includes(it.kind)) say(WS.enOf(it)); return finishItem(); }
      setPrompt(); G.wait=.45; R.waitSpawn=true; return;
    }
    if(SAY_AFTER.includes(it.kind)) say(WS.enOf(it));
    finishItem();
  } else {
    lazyMark(); SFX.wrong(); b.st='pop'; b.age=0; burst(b.x,b.y,'#ff5e5e',10); loseHeart(); floatText('앗!',b.x,b.y-30,'#ff5e5e');
    G.bubbles.forEach(o=>{ if(o.correct&&o.st==='fall'){ o.rev=1.8; if(G.hearts<=0) o.vy*=.15; } });
    if(G.hearts<=0){ G.wait=1.3; R.dead=true; }
  }
}
/* 손을 떼고 있으면 다음 풍선부터 빨리 떨어진다 */
const lazyMark=()=>{ G.lazyN=G.inputT<G.spT?(G.lazyN||0)+1:0; if(!G.chal){ G.slowK=Math.min(2,G.slowK+.3); if(!G.auto) PACE[G.grade]=G.slowK; } };
/* 놓칠 때마다 늘어나는 읽기 여유. 켜 둔 동안 학년마다 다음 판으로 이어진다 */
const PACE={4:1,6:1};
function onMissFloor(b){
  const R=G.round; lazyMark(); SFX.miss(); loseHeart(); b.st='floor'; b.age=0; floatText('놓쳤어요',b.x,floorRim()-20*S,'#ff5e5e');
  G.bubbles.forEach(o=>{ if(o!==b&&o.st==='fall'&&!o.gold){ o.st='pop'; o.age=0; } });
  R.floorShow=true;
  const w=G.lazyN>1?.7:1.5; if(multiOf(R)){ G.wait=Math.min(1.4,w); R.respawn=true; } else { G.wait=w; R.missDone=true; }
}
function finishItem(){
  const R=G.round, it=R.item; G.caught++;
  if(!G.chal){ const first=G.idx<G.firstPass&&!it.retry; if(first) G.doneFirst++; }
  const g=G.grade, u=it.u||G.unit, P=up(g,u);
  if(it.key && !P.mast[it.key]){ P.mast[it.key]=1; G.newMast++; saveProg(g); if(it.retry||R.miss){ G.redo=(G.redo||0)+1; floatText('다시 해냈어요!',G.px,rimY()-60*S,'#ffe45c'); } }
  if(it.kind==='boss'&&R.sub>=R.nsteps){ SFX.boss(); }
  if(R.miss && !it.retry && !G.chal && it.kind!=='boss'){ G.retry.push(it); }
  if(!G.chal) G.idx++;
  drawProg(); R.done=true; G.wait=.7;
}

/* ---------- 보너스 비 ---------- */
function newRush(g,u){ return {left:G.spec.rush.time, need:G.spec.rush.need, got:0, target:null, q:[], spawnT:.4, u, words:WS.unitWords(g,u), shown:-1}; }
function rushFill(n){
  const r=G.rush, mast=up(G.grade,r.u).mast;
  while(r.q.length<n){ const un=shuffle(r.words.filter(w=>!mast['w:'+w.en])), ma=shuffle(r.words.filter(w=>mast['w:'+w.en])); let a=un.concat(ma); const last=r.q.length?r.q[r.q.length-1]:r.target; if(last&&a.length>1&&a[0].en===last.en) a.push(a.shift()); r.q=r.q.concat(a); }
}
function rushNextTarget(){
  const r=G.rush; rushFill(4);
  r.target=r.q.shift(); rushFill(4);
  G.bubbles.forEach(b=>{ if(!b.gold) b.correct=(b.word===r.target.en); });
  const w=r.target, p=$('#prompt'); p.innerHTML=''; p.classList.remove('long');
  if(w.emoji) p.innerHTML='<span class="em">'+w.emoji+'</span> <span class="sub"></span>'; else p.innerHTML='<span></span>';
  const s=p.querySelector('.sub')||p.firstChild; s.textContent=w.ko; if(!w.emoji){ s.className=''; }
  G.round={kind:'rush',item:{kind:'rush',w},rush:true,nsteps:1,done:false}; calcJ();
}
function spawnRush(){
  const r=G.rush, T=r.target, g=G.grade, n=W<600?4:6, laneW=(W-20*S)/n, hudB=hudBottom();
  const lanes=shuffle([...Array(n).keys()]); let lane=-1;
  for(const l of lanes){ if(!G.bubbles.some(b=>b.st==='fall'&&b.lane===l&&b.y<hudB+120*S)){ lane=l; break; } }
  if(lane<0) return;
  const haveC=G.bubbles.some(b=>b.st==='fall'&&b.correct);
  const has=x=>G.bubbles.some(b=>b.st==='fall'&&b.word===x.en); let w=null;
  const okW=x=>x&&!has(x)&&(x.en===T.en||!(WS.wordConflictPub&&WS.wordConflictPub(x,T)));
  if(!has(T)) w=T; else if(okW(r.q[0])&&Math.random()<.65) w=r.q[0]; else { const pool=WS.rushWrong(g,r.u,T,8).filter(okW); if(Math.random()<.4&&okW(r.q[1])) w=r.q[1]; else w=pool[rnd(pool.length)]||null; }
  if(!w) return;
  const bw=Math.min(laneW-6,170*S), bh=54*S, rr=labelLines(w.en,bw-24*S,26*S,13,0), y0=hudB+bh/2+4*S, ft=g===4?5.0:4.2;
  G.bubbles.push({x:10*S+laneW*(lane+.5),y:y0,bw,bh,lines:rr.lines,fs:rr.fs,correct:w.en===T.en,word:w.en,text:w.en,col:bubbleCol(),vy:(floorRim()-y0)/ft,y0,ph:Math.random()*6,age:0,st:'fall',a:1,lane});
  if(Math.random()<.12){ const gy=hudB+40*S; G.bubbles.push({x:60*S+Math.random()*(W-120*S),y:gy,bw:54*S,bh:54*S,lines:['★'],fs:34*S,correct:false,gold:true,text:'★',col:['#ffe45c','#f2a900'],vy:(floorRim()-gy)/(ft*1.1),y0:gy,ph:0,age:0,st:'fall',a:1}); }
}
function onRushCatch(b){
  const r=G.rush;
  if(b.correct){
    G.combo++; if(G.combo>G.best) G.best=G.combo; addScore(b); r.got++; G.caught++;
    SFX.catch(G.combo); burst(b.x,b.y,'#ffd23f',14); setMood('happy',.5); b.st='gone'; b.age=0; catchFx(b);
    if(G.combo>=3&&G.combo%3===0&&![5,10,15,20].includes(G.combo)) comboFlash('콤보 ×'+G.combo+'!');
    const g=G.grade, P=up(g,r.u), key='w:'+r.target.en; if(!P.mast[key]){ P.mast[key]=1; G.newMast++; saveProg(g); }
    say(r.target.en); rushNextTarget(); drawProg();
  } else {
    SFX.wrong(); b.st='pop'; b.age=0; burst(b.x,b.y,'#ff5e5e',10); G.combo=0; breakRun(); r.left-=3; G.shake=.3; setMood('sad',.7); floatText('-3초',b.x,b.y-30,'#ff5e5e'); drawProg();
  }
}
function updateRush(dt){
  const r=G.rush; r.left-=dt; r.spawnT-=dt;
  const sec=Math.ceil(r.left); if(sec!==r.shown){ r.shown=sec; drawProg(); }
  if(r.left<=0){ return endStage(r.got>=r.need[0]); }
  if(r.spawnT<=0){ r.spawnT=.9+Math.random()*.4; spawnRush(); }
  moveBubbles(dt,G.round);
}

/* ---------- 방해꾼·바람 ---------- */
function updateHaz(dt){
  const sp=G.spec; if(!sp) return;
  if(sp.wind){ G.windPh+=dt*.55; G.wind=Math.cos(G.windPh); G.windOff=Math.sin(G.windPh)*windAmp(); G.windX+=G.wind*170*dt; } else { G.wind=0; G.windOff=0; }
  if(G.stun>0) G.stun-=dt;
  if(!sp.hz||G.over||!G.round||G.round.done) return;
  G.hzT-=dt;
  if(G.hzT<=0){ G.hzT=5+Math.random()*4; const y=hudBottom(), r=16*S; G.hz.push({x:40*S+Math.random()*(W-80*S),y,r,vy:(floorRim()-y)/(fallTime()*.8),age:0}); }
  for(const h of G.hz){
    h.age+=dt; if(G.grade===4&&h.age<.9) continue; h.y+=h.vy*dt;
    if(!h.hit && h.y+h.r>=rimY() && h.y-h.r<=rimY()+36*S && Math.abs(h.x-G.px)<=44*S*wideK()+h.r*.6){
      h.hit=1; h.dead=1; G.stun=.9; G.combo=0; SFX.wrong(); burst(h.x,h.y,'#c48a50',14); floatText('으앗!',G.px,rimY()-50*S,'#ffb3b3'); setMood('sad',.9); G.shake=.25; }
    if(h.y>H+30) h.dead=1;
  }
  G.hz=G.hz.filter(h=>!h.dead);
}

/* ---------- 업데이트 ---------- */
function moveBubbles(dt,R){
  for(const b of G.bubbles){
    if(b.hold>0){ b.hold-=dt; continue; }
    b.age+=dt; b.ph+=dt*2; if(b.rev>0) b.rev-=dt; if(b.poke>0) b.poke-=dt;
    if(b.st==='fall'){
      if(b.zoom){ const z=b.zoom; z.t+=dt; const k=Math.min(1,z.t/z.T), e=1-(1-k)*(1-k)*(1-k); b.y=z.y0+(z.y1-z.y0)*e; if(k>=1){ b.zoom=null; b.poke=.3; ring(b.x,b.y+b.bh/2,'#ffffff',46*S); } }
      else b.y+=b.vy*dt;
      if(b.bx!==undefined) b.x=Math.max(b.bw/2+3,Math.min(W-b.bw/2-3,b.bx+G.windOff));
      if(b.age<.3) b.a=b.age/.3; else b.a=1;
      const rim=rimY(), fl=floorRim(), bot=b.y+b.bh/2;
      if(bot>=rim && b.y-b.bh/2<=rim+36*S){
        if(Math.abs(b.x-G.px)<=catchR(b)){ catchBubble(b); if(G.over) return; continue; }
      }
      if(b.y-b.bh/2>fl+36*S){
        if(b.correct && !R.pick && !G.rush && !R.done && !R.floorShow && !R.dead) onMissFloor(b);
        else { b.st='fade'; b.age=0; }
      }
    } else if(b.st==='pop'||b.st==='gone'||b.st==='fade'){ if(b.age>.35) b.dead=true; }
    else if(b.st==='floor'){ b.y+=b.vy*dt*.2; if(b.age>1.5) b.dead=true; }
  }
  G.bubbles=G.bubbles.filter(b=>!b.dead);
}
function autoMove(){
  if(G.auto==='idle'){ G.px=G.tx=-400; return; }
  if((G.auto==='read'||G.auto==='guess')&&!G.rush){ /* 1초에 G.cps 글자를 읽고 고르는 학생 / 읽지 않고 찍는 학생 */
    const R=G.round, C=G.bubbles.filter(b=>b.st==='fall'&&!b.gold&&!(b.hold>0)); if(!C.length||R.done||R.dead||R.missDone||R.respawn||R.waitSpawn) return;
    if(R.rdT!==G.spT){ const it=R.item, L=C.map(b=>b.text), ask=R.sub?'':it.kind==='qa'?it.q.en:it.kind==='fill'?it.fillText:it.kind==='rev'?it.w.en:''; R.rdT=G.spT; R.pl=Math.random()<.5; R.want=G.auto==='read'?Math.random()>.06:null;
      R.th=G.auto==='guess'?.5+Math.random()*.5:(R.sub?.5:.9)+Math.random()*.7+ENGR.letters(L.concat(ask))/(G.cps||6)+(it.kind==='listen'?.6+(WS.enOf(it)||'').length/11:0)+(it.kind==='rev'?1.2:0); R.tg=null; }
    if(G.t-G.spT<R.th) return; if(!R.tg||R.tg.st!=='fall') R.tg=R.want===null?C[rnd(C.length)]:(C.find(b=>b.correct===R.want)||C[0]), R.want=R.want===null?null:true;
    G.inputT=G.t; G.tx=R.tg.x; if(R.pl&&Math.abs(G.px-R.tg.x)<6*S) pullDown(R.tg); return; }
  G.inputT=G.t;
  const cand=G.bubbles.filter(b=>b.st==='fall'&&!b.gold);
  const good=cand.find(b=>b.correct), bad=cand.filter(b=>!b.correct)[0];
  let tgt=(G.auto==='bad'&&bad)?bad:good;
  if(G.auto==='mix'&&good&&(G.caught%4===2)) tgt=bad||good;
  if(G.auto==='once'&&G.caught===2&&G.hearts===G.maxHearts&&bad) tgt=bad;
  if(G.auto==='mid' && !G.rush){ const R=G.round; if(R.done||R.dead||R.missDone||R.respawn||R.waitSpawn||G.hearts<=0) return;
    if(R.midSub!==R.sub){ R.midSub=R.sub; { const k=R.item.kind; R.midBad=Math.random()<(k==='boss'?.08:k==='order'?.1:(k==='spell'||k==='first')?.12:.25); } R.midT=G.t+1+Math.random()*2.4; }
    if(G.t<R.midT) return; const pick=(R.midBad&&bad)?bad:good; R.midBad=false; R.midT=G.t+.8+Math.random()*1.2;
    if(pick&&pick.age>.25){ G.px=G.tx=pick.x; catchBubble(pick); } return; }
  if(tgt){ G.tx=tgt.x;
    if(G.auto==='good'||G.auto==='once'||G.auto==='mix'){ const th=G.hz.find(h=>h.age>.9&&h.y>rimY()-320*S&&Math.abs(h.x-tgt.x)<90*S); if(th) G.tx=tgt.x+(th.x<tgt.x?1:-1)*Math.min(tgt.bw*.22,36*S); } }
  if(G.auto==='bad'&&!bad&&good) G.tx = good.x<W/2 ? W-30 : 30;
  if(G.auto==='good'&&good&&tgt===good&&G.caught%4===1&&G.stun<=0&&Math.abs(G.px-good.x)<6*S) pullDown(good);
  if(G.auto==='good'&&good&&tgt===good&&!(G.jy>0)&&G.stun<=0&&G.caught%4!==3&&!(good.hold>0)&&!good.zoom&&Math.abs(G.px-good.x)<6*S&&good.y+good.bh/2>=reachLine()+(G.caught%3)*G.J*.3&&!G.hz.some(h=>Math.abs(h.x-good.x)<130*S)) doJump();
}
function update(dt){
  G.t+=dt;
  if(G.moodT>0){ G.moodT-=dt; if(G.moodT<=0) G.mood=''; }
  if(G.pfOut>0) G.pfOut-=dt; if(G.shake>0) G.shake-=dt; if(G.bossHit>0) G.bossHit-=dt;
  updateJump(dt); updateNuts(dt);
  if(G.catchK>0) G.catchK=Math.max(0,G.catchK-dt*4.5); if(G.flash>0) G.flash=Math.max(0,G.flash-dt*.9);
  if(G.rings){ for(const r of G.rings) r.age+=dt; G.rings=G.rings.filter(r=>r.age<r.life); }
  if(G.shots){ for(const sh of G.shots){ sh.age+=dt; if(!sh.hit&&sh.age>=sh.life){ sh.hit=1; G.bossHit=.45; burst(sh.x1,sh.y1,'#ff9ab0',sh.last?40:16); ring(sh.x1,sh.y1,'#ff5e7e',(sh.last?220:110)*S); floatText(sh.last?'쓰러졌다!':'쾅!',sh.x1-30*S,sh.y1+135*S,'#ffe45c'); G.shake=Math.max(G.shake,sh.last?.4:.18); if(sh.last){ G.flash=.45; G.flashCol='#fff2b0'; } } } G.shots=G.shots.filter(sh=>sh.age<sh.life+.05); }
  if(G.banner){ G.banner.age+=dt; if(G.banner.age>2.2) G.banner=null; }
  if(G.tipJ){ G.tipJ.age+=dt; if(G.tipJ.age>1.2) G.tipJ=null; }
  const dir=((keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0))*(G.mirror?-1:1);
  if(dir) G.tx=Math.max(30,Math.min(W-30,G.tx+dir*760*S*dt));
  if(G.auto && G.round && !G.over) autoMove();
  if(G.auto==='idle'){} else if(G.stun<=0){ const dx=G.tx-G.px, mv=Math.sign(dx)*Math.min(Math.abs(dx),(G.auto==='mid'||G.auto==='read'||G.auto==='guess'?650:G.auto?1400:G.jy>0?260:2600)*S*dt); G.px+=mv; }
  for(const p of G.parts){ p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=500*dt; } G.parts=G.parts.filter(p=>p.t<p.life);
  for(const f of G.floats){ f.age+=dt; f.y-=40*dt; } G.floats=G.floats.filter(f=>f.age<f.life);
  if(G.over) return;
  updateHaz(dt);
  if(G.rush){ if(G.round) updateRush(dt); return; }
  if(!G.round){ G.wait-=dt; if(G.wait<=0) nextRound(); return; }
  const R=G.round;
  moveBubbles(dt,R); if(G.over) return;
  if(R.pick&&!R.done&&!G.bubbles.some(b=>b.st==='fall')){ R.done=true; G.wait=.25; }
  if(R.waitSpawn || R.done || R.missDone || R.respawn || R.dead){
    G.wait-=dt;
    if(G.wait<=0){
      if(R.dead){ endStage(false); return; }
      if(R.waitSpawn){ R.waitSpawn=false; G.bubbles=[]; spawn(); }
      else if(R.respawn){ R.respawn=false; R.floorShow=false; G.bubbles=[]; if(G.hearts<=0) return endStage(false); spawn(); }
      else if(R.missDone){ if(!R.item.retry && !G.chal && R.item.kind!=='boss') G.retry.push(R.item); if(!G.chal) G.idx++; drawProg(); G.round=null; G.wait=.2; }
      else if(R.done){ G.round=null; G.wait=.15; }
    }
  } else if(G.hearts<=0){ endStage(false); }
}

/* ---------- 끝 ---------- */
function endStage(win){
  if(G.over) return; G.over=true; const g=G.grade, u=G.unit, si=G.stage, sp=G.spec;
  if(!G.chal){ const fk=g+'-'+u+'-'+si; FAILS[fk]=win?0:(FAILS[fk]||0)+1; }
  let stars=0, newSticker=false;
  if(G.chal){
    const b=chalBest(g), nb={n:Math.max(b.n,G.caught),combo:Math.max(b.combo,G.best)}; store.set('chal'+g,nb);
    stars=chalTier(G.caught); win=true;
  } else if(win){
    const P=up(g,u);
    stars = G.rush ? (G.rush.got>=G.rush.need[2]?3:G.rush.got>=G.rush.need[1]?2:1) : Math.max(1,Math.min(3,G.hearts-(G.baseMax-3)));
    if(P.stars[si]===0) newSticker=true; if(stars>P.stars[si]) P.stars[si]=stars; P.medal=Math.max(P.medal||0,medal(g,u)); saveProg(g);
    try{ CL.round({grade:g,unit:u,round:si+1,stars:stars,done:clearedCount(g,u),starSum:starSum(g,u),learned:mastCount(g,u),total:unitTotal(g,u),redo:G.redo}); }catch(e){}
  }
  G.earn=Math.floor(G.caught/2)+Math.floor((G.nutGot||0)/3)+G.goldCoins+(G.chal?chalTier(G.caught)*3:(win?5+stars*3:0));
  if(G.earn>0){ const w=wl(g); w.coin+=G.earn; wsave(g,w); }
  G.newRec=false; G.prevBest=0;
  if(win||G.chal){ const B=store.get('best',{})||{}, k=bestKey(); G.prevBest=B[k]||0; if(G.score>G.prevBest){ B[k]=G.score; store.set('best',B); G.newRec=G.prevBest>0; } }
  if(G.auto) document.title='END '+(win?'win':'lose')+' stars'+stars+' caught'+G.caught+' hearts'+G.hearts+' mast'+G.newMast+' coin'+G.earn+' sec'+Math.round(G.t-G.t0);
  win ? SFX.win() : SFX.lose(); try{ speechSynthesis.cancel(); }catch(e){}
  showResult(win,stars,newSticker);
}
function showResult(win,stars,newSticker){
  const c=$('#resCard'), g=G.grade, u=G.unit, si=G.stage, sp=G.spec, SP=WS.SPEC[g]; let h='';
  const ul=unlockedN(), newCh = ul>G.before.unlocked ? chars(g)[ul-1] : null;
  const starRow=()=>'<div class="rs">'+[1,2,3].map(n=>SVG.star(stars>=n).replace('<svg','<svg class="in" style="animation-delay:'+(n*.2)+'s"')).join('')+'</div>';
  if(G.chal){
    h+='<h2>'+(G.caught>=10?'멋진 도전!':'다시 해 봐요!')+'</h2><div class="res-n">잡은 낱말 '+G.caught+'개 · 최고 콤보 '+G.best+'</div>'+starRow();
    const need=[10,25,40], nx=need.find(x=>G.caught<x); if(nx) h+='<div class="res-n" style="font-size:16px">'+nx+'개를 잡으면 별이 하나 더!</div>';
  } else if(win){
    const nm=G.newMast;
    h+='<h2>'+(sp.boss?'보스를 물리쳤어요!':sp.bonus?'보너스 성공!':'성공!')+'</h2>'+starRow();
    h+='<div class="res-n">'+(nm?'새로 익힌 낱말 +'+nm+' · ':'')+'🌟 '+mastCount(g,u)+'/'+unitTotal(g,u)+'</div>';
    if(newSticker) h+='<div class="newbox">'+sigil(g,u,si,stars>=3)+'<span>스티커를 얻었어요!</span></div>';
    if(medal(g,u)>G.before.medal) h+='<div class="newbox"><span style="font-size:36px">'+['','🥉','🥈','🥇'][medal(g,u)]+'</span><span>단원 메달!</span></div>';
    if(si>=NSof(g)-1) h+='<div class="newbox"><span style="font-size:36px">🎉</span><span>이 단원을 끝까지 깼어요!</span></div>';
  } else {
    h+='<h2>아쉬워요</h2><div class="res-n">괜찮아요, 한 번 더!</div>';
    if(G.newMast) h+='<div class="res-n" style="font-size:16px">새로 익힌 낱말 '+G.newMast+'개는 저장했어요</div>';
  }
  if(G.earn>0) h+='<div class="res-n coin" style="font-size:18px">'+SP.coin+' +'+G.earn+'</div>';
  if(win||G.chal){ h+='<div class="res-n" style="font-size:18px">점수 '+G.score+(G.newRec?' <span class="newrec">새 기록!</span>':(G.prevBest?' · 내 기록 '+G.prevBest:''))+'</div>'; }
  if((win||G.chal)&&G.jHigh>0) h+='<div class="res-n" style="font-size:16px">완벽하게 받기 '+G.jHigh+'번</div>';
  if(G.missed.length){ h+='<div class="miss-t">다시 들어 봐요</div><div class="miss">'+G.missed.slice(0,4).map((m,i)=>'<button data-i="'+i+'">'+SVG.speaker+'<span><span class="mt"></span><small class="mk"></small></span></button>').join('')+'</div>'; }
  if(newCh) h+='<div class="newbox"><img src="'+charURL(g,ul-1)+'" alt=""><span>새 친구 '+newCh.name+'!</span></div>';
  h+='<div class="res-btns">';
  if(G.chal) h+='<button class="big" id="rAgain">또 도전</button><button class="pill" id="rMenu">나가기</button>';
  else {
    if(win&&si<NSof(g)-1) h+='<button class="big" id="rNext">다음 판</button><button class="pill" id="rAgain">다시</button>';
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

/* ---------- 입력 ---------- */
const keys={};
addEventListener('keydown',e=>{ keys[e.key]=true; G.inputT=G.t; if(e.key==='Escape'&&G.screen==='game'&&!e.repeat) pause(!G.paused);
  if(G.screen==='game'&&!G.auto&&(e.key===' '||e.key==='ArrowUp'||e.key==='w'||e.key==='W')){ e.preventDefault(); G.kb=true; if(!e.repeat) press(overhead(),true,true); }
  if((e.key==='ArrowDown'||e.key==='s'||e.key==='S')&&G.screen==='game'&&G.round&&G.round.item){ const it=G.round.item; if(it.q||it.w||it.s) say(it.q?it.q.en:WS.enOf(it)); } });
addEventListener('keyup',e=>{ keys[e.key]=false; });
addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; });
const px = e => G.mirror ? W-e.clientX : e.clientX;
/* 손가락 둘: 먼저 댄 손가락이 바구니를 끌고, 다른 손가락으로 톡 하면 제자리에서 뛴다 */
cv.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse'&&e.isPrimary===false) return; if(G.screen==='game'&&!G.paused&&!G.auto){ G.tx=px(e); G.inputT=G.t; } });
/* 누르면 그 자리에서 뛰어오른다. 풍선을 누르면 그 풍선 밑으로 가서 뛴다 */
let tapB=null;
function bubbleAt(e){
  if(G.mirror||!G.round||G.round.done) return null; const r=cv.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top, pad=10*S;
  return G.bubbles.find(b=>b.st==='fall'&&!(b.hold>0)&&b.age>.25&&Math.abs(x-b.x)<=b.bw/2+pad&&Math.abs(y-b.y)<=b.bh/2+pad)||null;
}
function press(aim,stay,kb){
  if(G.paused||G.over||G.screen!=='game') return;
  if(aim&&aim.st==='fall'&&!kb){ aim.poke=.3; G.tx=aim.x; stay=false; }
  if(!stay&&G.stun<=0&&!(G.jy>0)) G.px=Math.max(30,Math.min(W-30,G.tx));
  if(aim&&pullDown(aim)) return;
  /* 부른 풍선이 내려오는 동안은 뛰지 않고 기다린다 */
  if(G.bubbles.some(b=>b.zoom&&Math.abs(b.x-G.px)<=catchR(b))) return;
  doJump();
}
cv.addEventListener('pointerdown',e=>{ actx(); tapB=null; if(G.screen!=='game'||G.auto) return; G.kb=false;
  const second=e.pointerType!=='mouse'&&e.isPrimary===false; if(!second) G.tx=px(e); G.inputT=G.t;
  if(G.paused||G.over) return; const aim=bubbleAt(e);
  if(e.pointerType==='mouse') press(aim); else tapB={aim,second,id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),r:G.round}; });
cv.addEventListener('pointerup',e=>{ const t=tapB; tapB=null;
  if(!t||t.id!==e.pointerId||G.screen!=='game'||G.paused||G.over||G.auto) return;
  if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<=14 && performance.now()-t.t<=350) press(G.round===t.r?t.aim:null,t.second); });
cv.addEventListener('pointercancel',()=>{ tapB=null; });
/* 화면을 휙 끈 바로 뒤에 누른 단추가 안 눌리던 것 막기 */
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
$('#game').addEventListener('pointermove',e=>{ if(e.target===$('#game')&&!G.auto) G.tx=px(e); });

/* ---------- 그리기 ---------- */
function draw(){
  const zone=zoneNow(), hue=((G.unit*29+190)%360);
  ctx.save();
  if(G.shake>0) ctx.translate((Math.random()-.5)*8*G.shake*3,(Math.random()-.5)*6*G.shake*3);
  (G.grade===6?WL.bg6:WL.bg4)(ctx,W,H,S,G.t,zone);
  const D=decorOf(G.grade); D.forEach((d,i)=>{ if(G.own.includes(d.id)) d.draw(ctx,WL.POS[i]*W,H-12*S,S*.85,G.t); });
  if(G.wind){ ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=3*S; ctx.lineCap='round'; for(let i=0;i<9;i++){ const x=(((i*131+G.windX)%W)+W)%W, y=H*.14+((i*83)%(H*.62)), L=(26+i%3*10)*S*Math.sign(G.wind); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+L,y); ctx.stroke(); } }
  if(G.round && G.round.kind==='boss') drawBoss(hue);
  for(const h of G.hz) (G.grade===6?WL.hazard6:WL.hazard4)(ctx,h.x,h.y,h.r,G.t,h.age);
  if(G.combo>=3&&!G.over){ const k=Math.min(1,G.combo/12), fs=(20+14*k)*S; ctx.save(); ctx.font='900 '+fs+'px "Malgun Gothic",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; const bx=Math.min(W-34*S,Math.max(34*S,G.px+(G.px>W-120*S?-1:1)*92*S)), by=baseY()-96*S-(G.catchK||0)*8*S; ctx.lineWidth=6*S; ctx.strokeStyle=G.combo>=10?'#d63a00':'#ff7a1a'; ctx.strokeText('×'+G.combo,bx,by); ctx.fillStyle='#fff'; ctx.fillText('×'+G.combo,bx,by); ctx.restore(); }
  if(G.perk&&!G.over){ const tx=G.perk.t+' · '+(G.perk.left+1)+'문제'; ctx.save(); ctx.font='900 '+(15*S)+'px "Malgun Gothic",sans-serif'; const tw=ctx.measureText(tx).width+20*S; ctx.fillStyle='rgba(35,48,90,.55)'; const hb=document.getElementById('hud').getBoundingClientRect(), py=Math.max(92*S,hb.bottom+6); rr(ctx,10*S,py,tw,26*S,13*S); ctx.fill(); ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(tx,20*S,py+13*S); ctx.restore(); }
  if(G.J&&!G.over){ const ly=reachLine(), gap=18*S, hw=42*S*wideK(); ctx.save(); ctx.lineCap='round'; ctx.setLineDash([.1,gap]); ctx.lineDashOffset=-((G.t*12)%gap);
    ctx.strokeStyle='rgba(30,40,90,.3)'; ctx.lineWidth=8*S; ctx.beginPath(); ctx.moveTo(6*S,ly); ctx.lineTo(W-6*S,ly); ctx.stroke();
    ctx.globalAlpha=G.jy>0?1:.85; ctx.strokeStyle='#fff'; ctx.lineWidth=4.5*S; ctx.beginPath(); ctx.moveTo(6*S,ly); ctx.lineTo(W-6*S,ly); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha=1; ctx.strokeStyle='rgba(30,40,90,.35)'; ctx.lineWidth=9*S; ctx.beginPath(); ctx.moveTo(G.px-hw,ly); ctx.lineTo(G.px+hw,ly); ctx.stroke();
    ctx.strokeStyle=G.jy>0?'#ffe45c':'#fff'; ctx.lineWidth=5*S; ctx.beginPath(); ctx.moveTo(G.px-hw,ly); ctx.lineTo(G.px+hw,ly); ctx.stroke(); ctx.restore(); }
  for(const b of G.bubbles) if(!b.gold) drawBubble(b); for(const b of G.bubbles) if(b.gold) drawBubble(b);
  const ch=Object.assign({},chars(G.grade)[curChar(G.grade)],{wk:wideK()});
  if(G.combo>=5){ const k=Math.min(1,(G.combo-4)/8), pr=1+.08*Math.sin(G.t*9); ctx.save(); const gg=ctx.createRadialGradient(G.px,baseY()-70*S-(G.jy||0),10*S,G.px,baseY()-70*S-(G.jy||0),(110+40*k)*S*pr); gg.addColorStop(0,'rgba(255,240,150,'+(.5+.3*k)+')'); gg.addColorStop(1,'rgba(255,200,60,0)'); ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(G.px,baseY()-70*S-(G.jy||0),(110+40*k)*S*pr,0,7); ctx.fill(); ctx.restore(); }
  { const ck=G.catchK||0, jy=G.jy||0, by=baseY()-jy, up=jy>0&&G.J?Math.min(1,Math.abs(G.jv)/(4*G.J/JT)):0, lk=jy>0?0:Math.min(1,G.landK||0);
  if(jy>2){ const k=1-.45*Math.min(1,jy/G.J); ctx.fillStyle='rgba(20,30,60,'+(.22*k)+')'; ctx.beginPath(); ctx.ellipse(G.px,baseY()-2*S,36*S*k,8*S*k,0,0,7); ctx.fill(); }
  ctx.save(); ctx.translate(G.px,by); ctx.scale((1-.12*ck)*(1-.07*up)*(1+.12*lk),(1+.2*ck)*(1+.1*up)*(1-.14*lk)); ctx.translate(-G.px,-by);
  drawChar(ctx,ch,G.px,by,S*1.0,G.t,G.stun>0?'sad':(jy>0&&!G.mood?'happy':G.mood)); ctx.restore(); }
  { const tx=(G.tipJ&&!G.over)?G.tipJ.t:hintOn()?'누르면 뛰어올라요!':pullHintOn()?(G.kb?'스페이스를 누르면 내려와요!':'풍선을 누르면 내려와요!'):null;
    if(tx){ const fs=17*S; ctx.save(); ctx.font='900 '+fs+'px "Malgun Gothic",sans-serif'; const tw=ctx.measureText(tx).width+26*S, bob=Math.sin(G.t*5)*3*S; let hx, hy=baseY()-78*S+bob;
      if(G.px+62*S+tw<=W-6) hx=G.px+62*S; else if(G.px-62*S-tw>=6) hx=G.px-62*S-tw; else { hx=Math.max(6,Math.min(W-tw-6,G.px-tw/2)); hy=baseY()-(G.jy||0)-168*S+bob; }
      ctx.fillStyle='rgba(30,40,90,.85)'; rr(ctx,hx,hy,tw,32*S,16*S); ctx.fill(); ctx.fillStyle=G.tipJ?'#fff':'#ffe45c'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(tx,hx+tw/2,hy+17*S); ctx.restore(); } }
  for(const n of G.nuts||[]) drawNut(n);
  drawRun();
  for(const sh of G.shots||[]){ if(sh.hit) continue; const k=Math.min(1,sh.age/sh.life), e=k*k*(3-2*k), x=sh.x0+(sh.x1-sh.x0)*e, y=sh.y0+(sh.y1-sh.y0)*e-Math.sin(k*Math.PI)*60*S; ctx.save(); ctx.translate(x,y); ctx.rotate(G.t*14); ctx.fillStyle='#ffd23f'; ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.shadowColor='#ffd23f'; ctx.shadowBlur=14*S; ctx.beginPath(); for(let i=0;i<10;i++){ const rr2=(i%2?7:17)*S, a=i*Math.PI/5; ctx.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  for(const r of G.rings||[]){ const k=r.age/r.life; ctx.save(); ctx.globalAlpha=1-k; ctx.strokeStyle=r.col; ctx.lineWidth=(8-6*k)*S; ctx.beginPath(); ctx.arc(r.x,r.y,r.r1*(.25+.75*k),0,7); ctx.stroke(); ctx.restore(); }
  if(G.stun>0){ ctx.fillStyle='#ffe45c'; for(let i=0;i<4;i++){ const a=G.t*6+i*1.57; WL.circ(ctx,G.px+Math.cos(a)*30*S,baseY()-148*S-(G.jy||0)+Math.sin(a)*8*S,4*S); } }
  for(const p of G.parts){ ctx.globalAlpha=Math.max(0,1-p.t/p.life); ctx.fillStyle=p.col; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill(); } ctx.globalAlpha=1;
  for(const f of G.floats){ ctx.globalAlpha=Math.max(0,1-f.age/f.life); ctx.font='900 '+(26*S)+'px "Malgun Gothic",sans-serif'; ctx.textAlign='center'; ctx.lineWidth=6; ctx.strokeStyle='rgba(30,40,90,.7)'; ctx.strokeText(f.t,f.x,f.y); ctx.fillStyle=f.col; ctx.fillText(f.t,f.x,f.y); } ctx.globalAlpha=1;
  if(G.banner){ const a=Math.min(1,G.banner.age*3,(2.2-G.banner.age)*2); ctx.globalAlpha=Math.max(0,a); ctx.font='900 '+(42*S)+'px "Malgun Gothic",sans-serif'; ctx.textAlign='center'; ctx.lineWidth=8; ctx.strokeStyle='rgba(30,40,90,.75)'; ctx.strokeText(G.banner.t,W/2,H*.5); ctx.fillStyle='#fff'; ctx.fillText(G.banner.t,W/2,H*.5); ctx.globalAlpha=1; }
  if(G.flash>0){ ctx.save(); ctx.globalAlpha=Math.min(.5,G.flash); ctx.fillStyle=G.flashCol; ctx.fillRect(-20,-20,W+40,H+40); ctx.restore(); }
  ctx.restore();
}
function drawBubble(b){
  if(b.dead||b.hold>0) return; ctx.save();
  let a=b.a, sc=1; if(b.poke>0) sc*=1+.09*Math.sin(b.poke*42);
  if(b.st==='pop'||b.st==='gone'||b.st==='fade'){ const k=Math.min(1,b.age/.35); a=1-k; sc=b.st==='gone'?1+k*.6:(b.st==='pop'?1+k*.3:1); }
  ctx.globalAlpha=Math.max(0,a); const wob=Math.sin(b.ph)*3*S;
  const hl=(b.st==='floor'||b.rev>0);
  if(hl) sc*=1+.05*Math.sin(b.age*14);
  ctx.translate(b.x+wob,b.y); ctx.scale(sc*(b.zoom?.95:1),sc*(b.zoom?1.1:1));
  const w=b.bw,h=b.bh, col=b.col;
  if(b.zoom){ const k=Math.min(1,b.zoom.t/b.zoom.T), L=(90-60*k)*S; ctx.save(); ctx.strokeStyle='rgba(255,255,255,'+(.8*(1-k*.7))+')'; ctx.lineWidth=4*S; ctx.lineCap='round'; for(const dx of [-.3,0,.3]){ ctx.beginPath(); ctx.moveTo(w*dx,-h/2-8*S); ctx.lineTo(w*dx,-h/2-8*S-L*(dx?.65:1)); ctx.stroke(); } ctx.restore(); }
  let c0=col[0],c1=col[1]; if(b.st==='floor'){ c0='#ffe45c'; c1='#f2b400'; }
  ctx.strokeStyle='rgba(60,70,110,.45)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,h/2); ctx.quadraticCurveTo(8*S,h/2+14*S,-4*S,h/2+26*S); ctx.stroke();
  ctx.fillStyle=c1; ctx.beginPath(); ctx.moveTo(-6*S,h/2+8*S); ctx.lineTo(6*S,h/2+8*S); ctx.lineTo(0,h/2-3*S); ctx.fill();
  const gr=ctx.createLinearGradient(0,-h/2,0,h/2); gr.addColorStop(0,c0); gr.addColorStop(1,c1);
  if(b.word!==undefined && G.rush && G.grade===4){
    ctx.fillStyle='#7a4a22'; rr(ctx,-4*S,-h/2-9*S,8*S,12*S,3*S); ctx.fill();
    const g2=ctx.createLinearGradient(0,-h/2,0,h/2); g2.addColorStop(0,'#f6cf8a'); g2.addColorStop(1,'#c98b45');
    ctx.fillStyle=g2; rr(ctx,-w*.47,-h/2+h*.28,w*.94,h*.72,h*.36); ctx.fill(); ctx.strokeStyle='#8a5a2b'; ctx.lineWidth=3; ctx.stroke();
    ctx.fillStyle='#8a5326'; rr(ctx,-w/2,-h/2,w,h*.42,h*.2); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=2; ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=2; for(let i=-3;i<=3;i++){ ctx.beginPath(); ctx.moveTo(i*w*.13-h*.1,-h/2+3*S); ctx.lineTo(i*w*.13+h*.1,-h/2+h*.38); ctx.stroke(); }
  } else if(b.word!==undefined && G.rush && G.grade===6){
    const k=14*S, gg=ctx.createLinearGradient(0,-h/2,0,h/2); gg.addColorStop(0,'#8ff0ff'); gg.addColorStop(1,'#7a5cff');
    ctx.fillStyle=gg; ctx.beginPath(); ctx.moveTo(-w/2+k,-h/2); ctx.lineTo(w/2-k,-h/2); ctx.lineTo(w/2,0); ctx.lineTo(w/2-k,h/2); ctx.lineTo(-w/2+k,h/2); ctx.lineTo(-w/2,0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=3; ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.3)'; ctx.beginPath(); ctx.moveTo(-w/2+k,-h/2+3*S); ctx.lineTo(w/2-k,-h/2+3*S); ctx.lineTo(w/2-k-10*S,-h/2+h*.3); ctx.lineTo(-w/2+k+10*S,-h/2+h*.3); ctx.closePath(); ctx.fill();
  } else {
  ctx.fillStyle=gr; if(b.gold){ ctx.beginPath(); ctx.ellipse(0,0,w/2,h/2,0,0,7); } else rr(ctx,-w/2,-h/2,w,h,Math.min(h/2,w/2)); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.35)'; rr(ctx,-w/2+8*S,-h/2+5*S,w*.5,h*.22,h*.11); ctx.fill();
  }
  if(hl){ ctx.save(); ctx.strokeStyle='#fff6a8'; ctx.lineWidth=6*S; ctx.shadowColor='#ffd23f'; ctx.shadowBlur=18*S; rr(ctx,-w/2-5*S,-h/2-5*S,w+10*S,h+10*S,Math.min(h/2,w/2)+5*S); ctx.stroke(); ctx.restore();
    ctx.font='900 '+(24*S)+'px "Malgun Gothic",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=6*S; ctx.strokeStyle='rgba(30,40,90,.8)'; ctx.fillStyle='#ffe45c'; ctx.strokeText('정답!',0,-h/2-18*S); ctx.fillText('정답!',0,-h/2-18*S); }
  ctx.fillStyle='#fff'; ctx.strokeStyle='rgba(30,40,90,.55)'; ctx.lineWidth=4*S; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.font='900 '+b.fs+'px "Malgun Gothic","Trebuchet MS",sans-serif';
  const L=b.lines, lh=b.fs*1.15; L.forEach((t,i)=>{ const y=(i-(L.length-1)/2)*lh+1; ctx.strokeText(t,0,y); ctx.fillText(t,0,y); });
  ctx.restore();
}
function drawBoss(hue){
  const sz=58*S, x=W-sz-14*S, y=hudBottom()+sz*.9, hit=G.bossHit>0, hp=G.bossMax?G.bossHP/G.bossMax:0;
  ctx.save(); ctx.translate(x+(hit?Math.sin(G.t*60)*5:0),y+Math.sin(G.t*3)*5);
  if(G.grade===6) WL.robot(ctx,sz*.9,G.spec&&G.spec.id==='king'?'#8e6bff':'#9fb3d8',hit,G.t);
  else {
    const col='hsl('+((hue+170)%360)+' 60% 55%)';
    ctx.fillStyle=col; ctx.strokeStyle='rgba(30,20,60,.7)'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(-sz,sz*.3); ctx.bezierCurveTo(-sz,-sz*1.2,sz,-sz*1.2,sz,sz*.3); ctx.lineTo(sz*.7,sz*.9); ctx.lineTo(sz*.3,sz*.6); ctx.lineTo(0,sz*.9); ctx.lineTo(-sz*.3,sz*.6); ctx.lineTo(-sz*.7,sz*.9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(-sz*.35,-sz*.1,sz*.22,sz*.28,0,0,7); ctx.ellipse(sz*.35,-sz*.1,sz*.22,sz*.28,0,0,7); ctx.fill();
    ctx.fillStyle='#2a1a4a'; ctx.beginPath(); ctx.arc(-sz*.32+(hit?4:0),-sz*.05,sz*.1,0,7); ctx.arc(sz*.38+(hit?4:0),-sz*.05,sz*.1,0,7); ctx.fill();
    ctx.strokeStyle='#2a1a4a'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-sz*.6,-sz*.5); ctx.lineTo(-sz*.15,-sz*.35); ctx.moveTo(sz*.6,-sz*.5); ctx.lineTo(sz*.15,-sz*.35); ctx.stroke();
    ctx.fillStyle='#2a1a4a'; ctx.beginPath(); if(hit){ ctx.ellipse(0,sz*.38,sz*.2,sz*.12,0,0,7);} else { ctx.arc(0,sz*.25,sz*.2,.1,3.04); } ctx.fill();
    ctx.fillStyle='#ffc928'; tri(ctx,-sz*.75,-sz*.7,-sz*.5,-sz*1.15,-sz*.3,-sz*.8); tri(ctx,sz*.75,-sz*.7,sz*.5,-sz*1.15,sz*.3,-sz*.8);
  }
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
function pause(on){ if(G.over||!G.started) return; G.paused=on; $('#pauseBox').classList.toggle('show',on); if(on){ for(const k in keys) keys[k]=false; try{speechSynthesis.cancel();}catch(e){} } else { const R=G.round; if(R&&R.item&&R.item.kind==='listen'&&!R.reveal) say(WS.enOf(R.item)); } }
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&G.screen==='game'&&!G.over&&!G.auto) pause(true); });

/* ---------- 연결 ---------- */
/* 브라우저·태블릿의 '뒤로': 판에서는 멈춤, 멈춤·결과에서는 단원으로, 단원에서는 첫 화면으로 */
function goBack(){
  if(G.screen==='title') return false;
  if(G.screen==='game'){ if(G.over){ const m=$('#rMenu'); if(m) m.click(); } else if(G.paused) $('#pQuit').click(); else pause(true); }
  else if(G.screen==='stages') $('#stBack').click(); else $('#cBack').click();
  return true;
}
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
  G.forcePick=q.has('pick'); if(q.get('auto')!==null) G.auto = q.get('auto')||'good';
  renderTitle(); show('title');
  try{ CL.mount($('#clHost')); CL.ready(function(i){ if(i.grade&&!q.get('g')){ sel.g=i.grade; store.set('sel',sel); if(G.screen==='title') renderTitle(); } }); }catch(e){}
  try{ CL.back(goBack); }catch(e){}
  window.__wc={update,G,prog,startStage,up,units,WS,floorRim,reachLine,doJump,pullDown,canPull};
  const u=+q.get('u');
  if(u>=1&&u<=12){ sel.u=u; openStages(u); }
  if(q.get('stage')!==null && u>=1){ startStage(sel.g,u,Math.max(0,+q.get('stage')-1)); }
  if(q.get('chal')!==null){ startStage(sel.g,0,0); }
  if(G.auto!==null||q.has('fix')){ FIX=true; const ff=Math.max(1,Math.min(20,+q.get('ff')||1)); setInterval(()=>{ for(let k=0;k<ff;k++){ if(G.screen==='game'&&!G.paused){ if(G.over){ G.t+=.033; } else update(.033); } } },33); } requestAnimationFrame(loop);
})();
})();
