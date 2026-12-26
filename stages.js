/* 워드 캐치: 판 구성과 문제 만들기 (화면과 무관) */
(function(){
'use strict';
const C = window.ENG_CONTENT;
const rnd = n => Math.floor(Math.random()*n);
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const spellable = w => /^[A-Za-z]+$/.test(w.en) && w.en.length>=3 && w.en.length<=9;
const koTok = s => s.replace(/\(.*?\)/g,'').split(/[,\s.?!]+/).map(x=>x.trim()).filter(Boolean);
const KO_STOP = ['나는','너는','나의','너의','그것은','이것은','저것은','그는','그녀는','우리는','저는'];
const koKey = s => koTok(s).filter(x=>x.length>=2 && KO_STOP.indexOf(x)<0);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function wordConflict(a,b){
  const x=a.en.toLowerCase(), y=b.en.toLowerCase();
  if(x===y) return true;
  if(new RegExp('\\b'+esc(y)+'\\b').test(x) || new RegExp('\\b'+esc(x)+'\\b').test(y)) return true;
  if(a.ko===b.ko || a.ko.includes(b.ko) || b.ko.includes(a.ko)) return true;
  const t=koTok(a.ko), u=koTok(b.ko);
  if(t.some(z=>u.includes(z))) return true;
  if(a.emoji && a.emoji===b.emoji) return true;
  return false;
}
const sentConflict = (a,b) => a.en.toLowerCase()===b.en.toLowerCase() || a.ko===b.ko;
const wKey = w => 'w:'+w.en, sKey = s => 's:'+s.en;
const units = g => C['g'+g];
function allWords(g){ const r=[]; units(g).forEach((u,i)=>u.words.forEach(w=>r.push(Object.assign({u:i+1},w)))); return r; }
function allSents(g){ const r=[]; units(g).forEach((u,i)=>u.sentences.forEach(w=>r.push(Object.assign({u:i+1},w)))); return r; }
function allQA(g){ const r=[]; units(g).forEach((u,i)=>(u.qa||[]).forEach(q=>r.push(Object.assign({u:i+1},q)))); return r; }
const tokens = en => en.split(/\s+/).filter(Boolean);
const core = t => t.replace(/[^A-Za-z']/g,'');
const ucf = s => s.charAt(0).toUpperCase()+s.slice(1);

/* ---------- 판 구성 ---------- */
const SPEC = {
 4:{ world:'포롱 숲 마을', coin:'도토리', zones:['아침 숲','낮 연못','노을 들판','반딧불 밤'], stages:[
  {id:'listen',name:'소리 풍선',icon:'ear',zone:0,kinds:['listen'],n:11},
  {id:'pic',name:'그림 풍선',icon:'pic',zone:0,kinds:['pic'],n:11},
  {id:'mean',name:'뜻 풍선',icon:'bub',zone:0,kinds:['mean'],n:11,gold:1},
  {id:'first',name:'첫 글자 잡기',icon:'first',zone:0,kinds:['first'],n:10},
  {id:'wind',name:'바람 풍선',icon:'wind',zone:1,kinds:['listen','pic','mean'],n:11,wind:1},
  {id:'sent',name:'짧은 말 잡기',icon:'lines',zone:1,kinds:['sent'],n:11,gold:1},
  {id:'rush',name:'도토리 비',icon:'rush',zone:1,rush:{time:30,need:[3,6,9]},bonus:1},
  {id:'spell',name:'철자 완성',icon:'abc',zone:1,kinds:['spell'],n:7},
  {id:'fake',name:'진짜 철자 찾기',icon:'fake',zone:2,kinds:['fake'],n:11},
  {id:'order',name:'말 이어 붙이기',icon:'order',zone:2,kinds:['order'],n:7},
  {id:'crow',name:'까마귀 조심',icon:'crow',zone:2,kinds:['pic','listen','mean'],n:12,hz:1,gold:1},
  {id:'boss',name:'숲 지킴이',icon:'boss',zone:2,kinds:['boss'],n:2,boss:1,hp:4},
  {id:'night',name:'반딧불 밤길',icon:'night',zone:3,kinds:['listen','fake','pic'],n:12,wind:1,hz:1},
  {id:'speed',name:'스피드 도전',icon:'bolt',zone:3,kinds:['listen','mean','pic','sent'],n:14,f:.8},
  {id:'review',name:'숲 복습 여행',icon:'review',zone:3,kinds:['listen','mean','pic','sent','first'],n:13,review:1,gold:1},
  {id:'king',name:'올빼미 대장',icon:'king',zone:3,kinds:['boss'],n:3,boss:1,hp:4,wind:1,hz:1},
  {id:'mirror',name:'거울 숲',icon:'mirror',zone:3,kinds:['listen','mean','sent','pic'],n:12,mirror:1}
 ]},
 6:{ world:'스텔라 정거장', coin:'별 결정', zones:['궤도 정거장','달 기지','소행성대','블랙홀 구간'], stages:[
  {id:'listen',name:'수신 신호',icon:'ear',zone:0,kinds:['listen'],n:11},
  {id:'mean',name:'뜻 해독',icon:'bub',zone:0,kinds:['mean'],n:11},
  {id:'pic',name:'영상 신호',icon:'pic',zone:0,kinds:['pic'],n:10},
  {id:'sent',name:'문장 포착',icon:'lines',zone:0,kinds:['sent'],n:11,gold:1},
  {id:'qa',name:'질문 응답',icon:'qa',zone:0,kinds:['qa'],n:10},
  {id:'spell',name:'암호 철자',icon:'abc',zone:1,kinds:['spell'],n:7,hard:1},
  {id:'fill',name:'빈칸 채우기',icon:'fill',zone:1,kinds:['fill'],n:11,gold:1},
  {id:'rush',name:'에너지 러시',icon:'rush',zone:1,rush:{time:30,need:[4,7,10]},bonus:1},
  {id:'boss',name:'수호 로봇',icon:'boss',zone:1,kinds:['boss'],n:2,boss:1,hp:4},
  {id:'order',name:'문장 조립',icon:'order',zone:2,kinds:['order'],n:7,wind:1},
  {id:'fakes',name:'틀린 문장 피하기',icon:'fakes',zone:2,kinds:['fakeSent'],n:10},
  {id:'rev',name:'한영 해독',icon:'rev',zone:2,kinds:['rev'],n:11,hz:1},
  {id:'qa2',name:'소행성 통신',icon:'qa',zone:2,kinds:['qa','fill'],n:11,hz:1,wind:1,gold:1},
  {id:'fake',name:'철자 오류 탐지',icon:'fake',zone:3,kinds:['fake'],n:11},
  {id:'speed',name:'스피드 도전',icon:'bolt',zone:3,kinds:['listen','mean','sent','fill','qa'],n:14,f:.8},
  {id:'review',name:'정거장 복습',icon:'review',zone:3,kinds:['mean','sent','fill','qa','order'],n:13,review:1,gold:1},
  {id:'king',name:'블랙홀 보스',icon:'king',zone:3,kinds:['boss'],n:3,boss:1,hp:4,wind:1,hz:1},
  {id:'mirror',name:'반전 구역',icon:'mirror',zone:3,kinds:['sent','rev','fill','qa'],n:12,mirror:1}
 ]}
};

/* ---------- 후보 만들기 ---------- */
function pools(g,us){
  const U=units(g), p={words:[],sents:[],qas:[]};
  us.forEach(n=>{ const x=U[n-1];
    x.words.forEach(w=>p.words.push(Object.assign({u:n},w)));
    x.sentences.forEach(s=>p.sents.push(Object.assign({u:n},s)));
    (x.qa||[]).forEach(q=>p.qas.push(Object.assign({u:n},q))); });
  return p;
}
function pickTarget(s,g){
  const t=tokens(s.en), dict=new Set(allWords(g).map(w=>w.en.toLowerCase()));
  const idx=t.map((x,i)=>i);
  const a=idx.filter(i=>dict.has(core(t[i]).toLowerCase()) && core(t[i]).length>=2);
  const b=idx.filter(i=>core(t[i]).length>=3);
  const c=idx.filter(i=>core(t[i]).length>=1);
  const L=a.length?a:b.length?b:c; return L[rnd(L.length)];
}
function candidates(kind,g,us,sp){
  const p=pools(g,us), out=[];
  const hard=!!(sp&&sp.hard);
  if(kind==='listen'||kind==='mean'||kind==='rev') p.words.forEach(w=>out.push({kind,w,key:wKey(w),u:w.u}));
  else if(kind==='pic'){ let l=p.words.filter(w=>w.emoji); if(l.length<5) l=l.concat(p.words.filter(w=>!w.emoji).slice(0,5-l.length)); l.forEach(w=>out.push({kind,w,key:wKey(w),u:w.u})); }
  else if(kind==='spell'||kind==='first'||kind==='boss'){
    let l=p.words.filter(spellable);
    if(kind==='boss'){ l=l.slice().sort((a,b)=>b.en.length-a.en.length).slice(0,8).filter(w=>w.en.length<=8); }
    l.forEach(w=>{ const L=w.en.length; let bl=kind==='boss'?L:kind==='first'?1:(L<=4?1:L<=7?2:3); if(hard&&kind==='spell') bl=Math.min(L,bl+1); out.push({kind,w,key:wKey(w),u:w.u,blanks:bl}); });
  }
  else if(kind==='fake'){
    let l=p.words.filter(spellable); const pref=g===6?l.filter(w=>w.en.length>=5):l.filter(w=>w.en.length<=7);
    if(pref.length>=4) l=pref; l.forEach(w=>out.push({kind,w,key:wKey(w),u:w.u}));
  }
  else if(kind==='sent') p.sents.forEach(s=>out.push({kind,s,key:sKey(s),u:s.u}));
  else if(kind==='qa'){
    p.qas.forEach(q=>{ const s={en:q.a,ko:q.ko[1]}, has=units(g)[q.u-1].sentences.some(x=>x.en===q.a);
      out.push({kind,s,q:{en:q.q,ko:q.ko[0]},wrong:q.wrong||[],key:has?sKey(s):null,u:q.u}); });
  }
  else if(kind==='fill'||kind==='order'||kind==='fakeSent'){
    let l=p.sents.filter(s=>tokens(s.en).length>=3);
    if(kind==='order'&&g===4){ const sh=p.sents.filter(s=>{ const n=tokens(s.en).length; return n>=2&&n<=4; }); l=sh; }
    if(l.length<3) l=p.sents.filter(s=>tokens(s.en).length>=2);
    if(l.length<3) l=p.sents;
    l.forEach(s=>{ const it={kind,s,key:sKey(s),u:s.u};
      if(kind==='fill'){ it.tokens=tokens(s.en); it.ti=pickTarget(s,g); const t=it.tokens.slice(); const m=/[.?!,]+$/.exec(t[it.ti]); t[it.ti]='____'+(m?m[0]:''); it.fillText=t.join(' '); }
      out.push(it); });
  }
  return out;
}
function reviewUnits(u){ const r=[]; for(let i=Math.max(1,u-4);i<=u;i++) r.push(i); return r; }

function buildItems(g,u,si,mastOf){
  const sp=SPEC[g].stages[si]; if(sp.rush) return [];
  const us=sp.review?reviewUnits(u):[u], out=[], Q={};
  const mast = x => { try{ return (mastOf(x.u)||{})[x.key]; }catch(e){ return false; } };
  const fetch=k=>{
    if(!Q[k]){ let c=candidates(k,g,us,sp); if(!c.length){ k='sent'; if(!Q[k]) c=candidates(k,g,us,sp); }
      if(!Q[k]){ const un=shuffle(c.filter(x=>!x.key||!mast(x))), ma=shuffle(c.filter(x=>x.key&&mast(x))); Q[k]={all:c,q:un.concat(ma)}; } }
    return Q[k];
  };
  for(let i=0;i<sp.n;i++){
    let k=sp.kinds[i%sp.kinds.length]; const Z=fetch(k);
    if(!Z.all.length) continue;
    if(!Z.q.length) Z.q=shuffle(Z.all);
    let c=Z.q.shift(); const prev=out[out.length-1];
    if(prev&&prev.key&&prev.key===c.key&&Z.q.length) { const d=Z.q.shift(); Z.q.push(c); c=d; }
    out.push(Object.assign({},c));
  }
  if(sp.boss) { const b=shuffle(out); return b.slice(0,sp.n); }
  return out;
}
function randomItem(kind,g,mastOf){
  const us=units(g).map((x,i)=>i+1); const c=candidates(kind,g,us,null); if(!c.length) return null;
  const un=c.filter(x=>x.key&&!(mastOf(x.u)||{})[x.key]); const L=(un.length&&Math.random()<.5)?un:c;
  return Object.assign({},L[rnd(L.length)]);
}

/* ---------- 한 판 시작 ---------- */
function enOf(it){ return it.w?it.w.en:it.s.en; }
function initRound(it){
  const R={kind:it.kind,sub:0,nsteps:1,miss:false,done:false};
  if(it.kind==='spell'||it.kind==='boss'||it.kind==='first'){
    const L=it.w.en.length; let idxs;
    if(it.kind==='boss') idxs=[...Array(L).keys()];
    else if(it.kind==='first') idxs=[0];
    else idxs=shuffle([...Array(L).keys()]).slice(0,Math.min(it.blanks,L)).sort((a,b)=>a-b);
    R.blanks=idxs; R.nsteps=idxs.length;
  } else if(it.kind==='order'){
    R.chunks=chunksOf(it.s.en,4); R.nsteps=R.chunks.length;
  }
  return R;
}
function chunksOf(en,maxC){ const t=tokens(en), size=Math.ceil(t.length/maxC), out=[]; for(let i=0;i<t.length;i+=size) out.push(t.slice(i,i+size).join(' ')); return out; }

/* ---------- 풍선 글자 ---------- */
/* 첫 글자 대문자·끝 부호만 보고 답을 고르지 못하게, 보기 가운데 하나는 정답과 같은 꼴로 둔다 */
const isCap = t => /^[A-Z]/.test(t);
function sameCap(out,tgt,find){ if(out.length&&out.every(x=>isCap(x)!==isCap(tgt))){ const a=find(x=>isCap(x)===isCap(tgt)); if(a) out[out.length-1]=a; } return out; }
function letterLabels(it,R,n){
  const en=it.w.en, bi=R.blanks[R.sub], ch=en[bi], upc=ch===ch.toUpperCase(), alpha='abcdefghijklmnopqrstuvwxyz';
  const inw=[...new Set(en.toLowerCase().split(''))].filter(c=>c!==ch.toLowerCase());
  let ds=[]; if(inw.length&&Math.random()<.6) ds.push(inw[rnd(inw.length)]);
  while(ds.length<n-1){ const c=alpha[rnd(26)]; if(c!==ch.toLowerCase()&&!ds.includes(c)) ds.push(c); }
  return [{t:upc?ch.toUpperCase():ch.toLowerCase(),c:true}].concat(ds.map(c=>({t:upc?c.toUpperCase():c,c:false})));
}
function wordLabels(it,g,n,f){
  const pool=allWords(g), own=pool.filter(w=>w.u===it.u), ok=w=>!wordConflict(w,it.w);
  const used=new Set([it.w[f].toLowerCase()]), out=[];
  /* 보기는 그 단원 낱말 먼저, 모자라면 가까운 앞 단원 -> 뒤 단원 순서 */
  const near=shuffle(pool.filter(w=>w.u!==it.u)).sort((a,b)=>{ const da=a.u<it.u?it.u-a.u:100+a.u-it.u, db=b.u<it.u?it.u-b.u:100+b.u-it.u; return da-db; });
  for(const w of shuffle(own).concat(near)){ if(out.length>=n-1) break; if(!ok(w)||used.has(w[f].toLowerCase())) continue; used.add(w[f].toLowerCase()); out.push(w); }
  let T=out.map(w=>w[f]); if(f==='en') T=sameCap(T,it.w.en,t=>{ const w=shuffle(own).concat(near).find(w=>ok(w)&&!used.has(w.en.toLowerCase())&&t(w.en)); return w&&w.en; });
  return [{t:it.w[f],c:true}].concat(T.map(t=>({t,c:false})));
}
function sentLabels(it,g,n){
  const pool=allSents(g), own=pool.filter(s=>s.u===it.u), oth=pool.filter(s=>s.u!==it.u);
  const endOf=t=>{ const m=/[.?!]+$/.exec(t); return m?m[0][0]:''; }, P=endOf(it.s.en);
  const dist=u=>u<it.u?it.u-u:100+u-it.u;
  const okS=s=>!sentConflict(s,it.s);
  /* 끝 부호(. ? !)가 같은 문장을 먼저: 부호만 보고 고르는 길 막기 */
  const ordered=shuffle(own).filter(okS).concat(shuffle(oth).sort((a,b)=>dist(a.u)-dist(b.u)).filter(okS));
  const same=ordered.filter(s=>endOf(s.en)===P), diff=ordered.filter(s=>endOf(s.en)!==P);
  const ownFirst=same.filter(s=>s.u===it.u).slice(0,Math.ceil((n-1)/2));
  const used=new Set(ownFirst.map(s=>s.en)), picked=ownFirst.slice();
  same.concat(diff).forEach(s=>{ if(picked.length<n-1&&!used.has(s.en)){ used.add(s.en); picked.push(s); } });
  return [{t:it.s.en,c:true}].concat(picked.map(s=>({t:s.en,c:false})));
}
let _koOf=null;
function koOfAnswer(g){ if(_koOf&&_koOf.g===g) return _koOf.m; const m={}; units(g).forEach(u=>{ u.sentences.forEach(s=>m[s.en]=s.ko); (u.qa||[]).forEach(q=>m[q.a]=q.ko[1]); }); _koOf={g,m}; return m; }
/* 같은 단원의 다른 대답 후보: 그 질문에도 맞을 수 있는 것(같은 질문 묶음·예/아니오·짧은 말)은 뺀다 */
const GENERIC_A = /^(yes|no|okay|sure|thank|thanks|good for|that's|me too)\b/i;
function qaValid(it,g){ const v=new Set([it.s.en]); allQA(g).forEach(q=>{ if(q.q===it.q.en) v.add(q.a); }); return v; }
function qaOk(it,g,t,valid){
  if(/^What can we do\b/i.test(it.q.en)&&/^We should\b/.test(t)) return false;
  const f2=x=>tokens(x).slice(0,2).map(y=>core(y).toLowerCase()).join(' ');
  if(f2(t)===f2(it.s.en)&&tokens(t).length>2) return false;
  if(qaClash(it.q.en,t)) return false;
  if(valid.has(t)||/\?$/.test(t)||GENERIC_A.test(t)||tokens(t).length<=4&&!/^I\b/.test(t)) return false;
  const EN=['거야','거예요','있어','있어요'], kk=koKey(koOfAnswer(g)[t]||'').filter(z=>EN.indexOf(z)<0), mine=koKey(it.s.ko).filter(z=>EN.indexOf(z)<0); return !kk.some(z=>mine.includes(z));
}
/* 다른 물음의 대답이라도 이 물음에 맞을 수 있으면 오답 보기로 쓰지 않는다 (물음 꼴, 그 물음에 맞는 대답 꼴) */
var QA_CLASH = [
  [/^How (are|about) you\b/i, /^(I'm (great|fine|good|okay|sad|happy|angry)\b|Not |No, I'm not|Yes, I am)/i],
  [/^How('s| is) your\b/i, /^It's (sweet|salty|sour|spicy|delicious|good|great)\b/i],
  [/^(Are|Is|Can|Do|Does|Would|Will|May|Let's)\b/i, /^(Yes|No|Sure|Sorry|Sounds|Okay|Not |I'm (great|fine|good|okay|sad|happy|angry)\b)/i],
  [/^Do you know anything about\b/i, /^It's (sweet|salty|delicious)\b/i],
  [/\bWhere is\b|^Where's\b/i, /^It's (on|in|under|behind|next to|near|by) (the|front)\b/i],
  [/^How can I get\b/i, /^(Take |It's in front)/i],
  [/^(What can we do|How about)\b/i, /^(How about|We should)\b/i],
  [/^When is\b/i, /^It's on\b/i],
  [/^How often\b/i, /^((One|Two|Three|Four|Five|Six) times|Once|Twice|Every)\b/i],
  [/^Why are you (?!happy)/i, /^Because (?!I won)/i],
  [/^(What|Where) are you going\b/i, /^I'm going to\b/i],
  [/How much is it\?$/i, /\bwon\.$/i],
  [/^(Who is (he|she)|What does (he|she) do)\b/i, /^(He|She)'s (a|an|my)\b/i]
];
function qaClash(q, a) {
  if (/What do you think\?$/i.test(q) && /^I (don't )?think\b/i.test(a)) return !(/\bshe's\b/i.test(a) !== /\bshe's\b/i.test(q) && !/^I think so/i.test(a));
  return QA_CLASH.some(function (r) { return r[0].test(q) && r[1].test(a); });
}
const YESNO_Q = /^(are|is|do|does|can|would|will|did)\b/i;
function qaSameUnit(it,g){
  if(YESNO_Q.test(it.q.en)) return [];
  const valid=qaValid(it,g), out=[], seen=new Set();
  const push=t=>{ if(!seen.has(t)){ seen.add(t); if(qaOk(it,g,t,valid)) out.push(t); } };
  shuffle(allQA(g).filter(q=>q.u===it.u).map(q=>q.a)).forEach(push);
  shuffle(allSents(g).filter(s=>s.u===it.u).map(s=>s.en)).forEach(push);
  return out;
}
function qaLabels(it,g,n){
  const valid=qaValid(it,g), out=[], seen=new Set([it.s.en.toLowerCase()]);
  const add=t=>{ const k=t.toLowerCase(); if(out.length>=n-1||seen.has(k)||!qaOk(it,g,t,valid)) return; seen.add(k); out.push(t); };
  qaSameUnit(it,g).forEach(add);
  const dist=u=>u<it.u?it.u-u:100+u-it.u;
  const near=shuffle(allQA(g).filter(q=>q.u!==it.u).map(q=>({t:q.a,u:q.u})).concat(allSents(g).filter(s=>s.u!==it.u).map(s=>({t:s.en,u:s.u})))).sort((a,b)=>dist(a.u)-dist(b.u));
  near.forEach(x=>add(x.t));
  (it.wrong||[]).forEach(t=>{ const k=t.toLowerCase(); if(out.length<n-1&&!seen.has(k)&&!valid.has(t)){ seen.add(k); out.push(t); } });
  if(/\?$/.test(it.s.en)&&out.length&&!out.slice(0,n-1).some(t=>/\?$/.test(t))){
    const q=shuffle(allQA(g).filter(q=>!/^(how|what) about\b/i.test(q.q)&&q.q!==it.q.en&&!valid.has(q.q))).sort((a,b)=>dist(a.u)-dist(b.u))[0]; if(q) out[Math.min(out.length,n-1)-1]=q.q; }
  return [{t:it.s.en,c:true}].concat(out.slice(0,n-1).map(t=>({t,c:false})));
}
function properSet(g){
  const set=new Set(['i']); allSents(g).concat(allQA(g).map(q=>({en:q.a}))).forEach(s=>{ tokens(s.en).forEach((t,i,a)=>{ const c=core(t); if(i>0&&!/[.?!]$/.test(a[i-1])&&/^[A-Z]/.test(c)) set.add(c.toLowerCase()); if(/^I'/.test(c)) set.add(c.toLowerCase()); }); });
  return set;
}
/* 문장 가운데에서 대문자로 쓰는 낱말의 본디 꼴(Korea, Jiho) */
function properForm(g,k){ for(const s of allSents(g)) for(const t of tokens(s.en)){ const c=core(t); if(c.toLowerCase()===k&&isCap(c)) return c; } return null; }
function fakeSentLabels(it,g,n){
  const t=tokens(it.s.en), last=t[t.length-1], m=/[.?!]+$/.exec(last), P=m?m[0]:'';
  const body=t.slice(); body[body.length-1]=last.replace(/[.?!]+$/,'');
  const prop=properSet(g), seen=new Set([it.s.en.toLowerCase()]), outs=[];
  const render=a=>a.map((x,i)=>{ const c=core(x); let y=prop.has(c.toLowerCase())?x:x.toLowerCase(); return i===0?ucf(y):y; }).join(' ')+P;
  for(let tries=0;tries<40&&outs.length<n-1;tries++){
    const a=shuffle(body); if(a.join(' ')===body.join(' ')) continue;
    const s=render(a); if(seen.has(s.toLowerCase())||window.ENGR&&ENGR.alsoOK(it.s.en,s)) continue; seen.add(s.toLowerCase()); outs.push(s);
  }
  if(outs.length<n-1){ sentLabels(it,g,n+2).slice(1).forEach(l=>{ if(outs.length<n-1&&!seen.has(l.t.toLowerCase())){ seen.add(l.t.toLowerCase()); outs.push(l.t); } }); }
  return [{t:it.s.en,c:true}].concat(outs.map(s=>({t:s,c:false})));
}
function fillLabels(it,g,n){
  const tgtRaw=it.tokens[it.ti], tgt=core(tgtRaw), first=it.ti===0, prop=properSet(g);
  const inS=new Set(it.tokens.map(x=>core(x).toLowerCase()));
  const dictW=allWords(g).find(w=>w.en.toLowerCase()===tgt.toLowerCase());
  let pool=[];
  if(dictW){ const ws=allWords(g).filter(w=>/^[A-Za-z']+$/.test(w.en)&&!wordConflict(w,dictW)); pool=shuffle(ws.filter(w=>w.u===it.u)).concat(shuffle(ws.filter(w=>w.u!==it.u))).map(w=>w.en); }
  else { const toks=[]; allSents(g).forEach(s=>tokens(s.en).forEach(x=>{ const c=core(x); if(c.length>=1) toks.push({c,u:s.u}); }));
    pool=shuffle(toks.filter(x=>x.u===it.u)).concat(shuffle(toks.filter(x=>x.u!==it.u))).map(x=>x.c); }
  const out=[], seen=new Set([tgt.toLowerCase()]);
  for(const w of pool){ if(out.length>=n-1) break; const k=w.toLowerCase(); if(seen.has(k)||inS.has(k)) continue; seen.add(k); out.push(w); }
  const fmt=w=>first?ucf(w):(prop.has(w.toLowerCase())?w:w.toLowerCase());
  const T=sameCap(out.map(fmt),tgt,t=>{ const w=pool.concat(shuffle([...prop]).map(x=>/^i('|$)/.test(x)?ucf(x):properForm(g,x))).find(w=>w&&!seen.has(w.toLowerCase())&&!inS.has(w.toLowerCase())&&t(fmt(w))); return w&&fmt(w); });
  return [{t:tgt,c:true}].concat(T.map(t=>({t,c:false})));
}
function fakeLabels(it,n){
  const en=it.w.en, low=en.toLowerCase(), dict=new Set(); allWords(it.w.en?4:4).concat(allWords(6)).forEach(w=>dict.add(w.en.toLowerCase()));
  const V='aeiou', outs=[], seen=new Set([low]);
  const up1=isCap(en)&&en.slice(1)===en.slice(1).toLowerCase();
  const tryAdd=s=>{ if(up1) s=ucf(s.toLowerCase()); const k=s.toLowerCase(); if(s.length<2||seen.has(k)||dict.has(k)) return; seen.add(k); outs.push(s); };
  const ops=[];
  for(let i=0;i<en.length-1;i++) if(en[i].toLowerCase()!==en[i+1].toLowerCase()) ops.push(()=>en.slice(0,i)+en[i+1]+en[i]+en.slice(i+2));
  for(let i=1;i<en.length;i++) ops.push(()=>en.slice(0,i)+en.slice(i+1));
  for(let i=1;i<en.length;i++) ops.push(()=>en.slice(0,i)+en[i]+en.slice(i));
  for(let i=1;i<en.length;i++) if(V.includes(en[i].toLowerCase())) V.split('').forEach(v=>{ if(v!==en[i].toLowerCase()) ops.push(()=>en.slice(0,i)+v+en.slice(i+1)); });
  shuffle(ops).forEach(f=>{ if(outs.length<n-1) tryAdd(f()); });
  return [{t:en,c:true}].concat(outs.map(s=>({t:s,c:false})));
}
function orderLabels(it,R,g,n){
  const ch=R.chunks, j=R.sub, correct=ch[j], role=j===0?'f':(j===ch.length-1?'l':'m');
  const own=new Set(ch.map(x=>x.toLowerCase())), pool=[];
  allSents(g).forEach(s=>{ const cs=chunksOf(s.en,4); cs.forEach((t,i)=>{ const r=i===0?'f':(i===cs.length-1?'l':'m'); if(r===role) pool.push({t,u:s.u}); }); });
  let P=shuffle(pool.filter(x=>x.u===it.u)).concat(shuffle(pool.filter(x=>x.u!==it.u)));
  if(role==='m'&&P.length<n){ allSents(g).forEach(s=>chunksOf(s.en,4).forEach((t,i,a)=>{ if(i>0&&i<a.length-1) return; if(i===0) P.push({t:t.toLowerCase(),u:s.u}); })); }
  const out=[], seen=new Set([correct.toLowerCase()]);
  for(const x of P){ if(out.length>=n-1) break; const k=x.t.toLowerCase(); if(seen.has(k)||own.has(k)) continue; seen.add(k); out.push(x.t); }
  const tail=/[.?!]+$/, P1=(tail.exec(correct)||[''])[0], fix=t=>role==='l'?t.replace(tail,'')+P1:t;
  const T=sameCap(out,correct,t=>{ const x=P.find(x=>!seen.has(x.t.toLowerCase())&&!own.has(x.t.toLowerCase())&&t(x.t)); return x&&x.t; });
  return [{t:correct,c:true}].concat([...new Set(T.map(fix))].filter(t=>t.toLowerCase()!==correct.toLowerCase()).map(t=>({t,c:false})));
}
function stepLabels(it,R,g,nW,nS){
  const k=it.kind;
  if(k==='spell'||k==='boss'||k==='first') return {mode:'letter',labels:letterLabels(it,R,4)};
  if(k==='sent') return {mode:'sent',labels:sentLabels(it,g,nS)};
  if(k==='qa') return {mode:'sent',labels:qaLabels(it,g,nS)};
  if(k==='fakeSent') return {mode:'sent',labels:fakeSentLabels(it,g,nS)};
  if(k==='fill') return {mode:'word',labels:fillLabels(it,g,nW)};
  if(k==='order') return {mode:'chunk',labels:orderLabels(it,R,g,nW)};
  if(k==='fake') return {mode:'word',labels:fakeLabels(it,nW)};
  if(k==='rev') return {mode:'word',labels:wordLabels(it,g,nW,'ko')};
  return {mode:'word',labels:wordLabels(it,g,nW,'en')};
}
/* 보너스 비 */
function rushWords(g,u){ const w=unitWords(g,u); return w; }
function unitWords(g,u){ return units(g)[u-1].words.filter(w=>/^[^()]+$/.test(w.en)); }
function rushWrong(g,u,target,n){
  const pool=shuffle(allWords(g).filter(w=>w.u===u).concat(allWords(g))), out=[], used=new Set([target.en.toLowerCase()]);
  for(const w of pool){ if(out.length>=n) break; if(used.has(w.en.toLowerCase())||wordConflict(w,target)) continue; used.add(w.en.toLowerCase()); out.push(w); }
  return out;
}

window.WCS = {qaSameUnit,qaValid,qaOk,koKey,wordConflictPub:wordConflict,SPEC,buildItems,randomItem,initRound,stepLabels,enOf,rushWords,rushWrong,unitWords,chunksOf,shuffle,rnd,spellable,wKey,sKey,candidates,allWords,allSents,units};
})();
