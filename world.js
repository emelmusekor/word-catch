/* 워드 캐치: 학년별 세계 그림 (4학년 포롱 숲 마을 / 6학년 스텔라 정거장) */
(function(){
'use strict';
const TAU=Math.PI*2;
const circ=(c,x,y,r)=>{ c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); };
function rrect(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
const STARS=[]; for(let i=0;i<70;i++) STARS.push({x:(i*61%97)/97,y:(i*37%89)/89*.8,r:.6+(i%4)*.5,p:i*1.7});
const CLOUDS=[]; for(let i=0;i<5;i++) CLOUDS.push({x:(i*.23)%1,y:.08+(i*.37%.4),s:.6+(i%3)*.3,v:.008+(i%3)*.006});
const ROCKS=[]; for(let i=0;i<9;i++) ROCKS.push({x:(i*.13+.05)%1,y:.12+(i*.29%.55),r:10+(i%4)*8,v:.004+(i%3)*.004,ph:i});

/* ---------- 4학년: 숲 ---------- */
const SKY4=[ ['#6cc3ff','#cfeeff','#e6fbff'], ['#3fa6ff','#bfe9ff','#e2f8ff'], ['#ff8f70','#ffc990','#ffe9b8'], ['#10204a','#2c3d7f','#4d5fa6'] ];
function bg4(c,W,H,S,t,zone){
  const k=SKY4[zone%4], g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,k[0]); g.addColorStop(.65,k[1]); g.addColorStop(1,k[2]);
  c.fillStyle=g; c.fillRect(-10,-10,W+20,H+20);
  if(zone===3){ c.fillStyle='#fff'; STARS.forEach(s=>{ c.globalAlpha=.5+.5*Math.sin(t*2+s.p); circ(c,s.x*W,s.y*H*.8,s.r*S); }); c.globalAlpha=1;
    c.fillStyle='#fff6c2'; circ(c,W*.84,H*.18,34*S); c.fillStyle='#10204a'; circ(c,W*.84+12*S,H*.18-6*S,30*S); }
  else { const sx=zone===0?W*.84:zone===1?W*.14:W*.2, sy=zone===0?H*.22:zone===1?H*.12:H*.5, col=zone===2?'255,170,90':'255,246,170';
    c.fillStyle='rgba('+col+',.95)'; circ(c,sx,sy,(zone===2?54:40)*S); c.fillStyle='rgba('+col+',.3)'; circ(c,sx,sy,(zone===2?84:60)*S+Math.sin(t*2)*4); }
  if(zone!==3){ c.fillStyle='rgba(255,255,255,.85)'; CLOUDS.forEach(o=>{ const cx=((o.x+t*o.v)%1.4-.2)*W, cy=o.y*H, r=26*S*o.s; c.beginPath(); c.arc(cx,cy,r,0,TAU); c.arc(cx+r*1.1,cy+r*.15,r*.8,0,TAU); c.arc(cx-r*1.1,cy+r*.2,r*.7,0,TAU); c.fill(); }); }
  const gy=H-60*S, far=zone===3?'hsl(150 30% 22%)':zone===2?'hsl(75 35% 55%)':'hsl(125 42% 66%)', near=zone===3?'hsl(150 35% 30%)':zone===2?'hsl(60 40% 45%)':'hsl(120 50% 55%)';
  c.fillStyle=far; c.beginPath(); c.moveTo(0,H); c.lineTo(0,gy-30*S); for(let x=0;x<=W;x+=20) c.lineTo(x,gy-30*S-Math.sin(x/130+1)*24*S); c.lineTo(W,H); c.fill();
  // 먼 나무
  c.fillStyle=zone===3?'#14301f':zone===2?'#6d7a2f':'#4fae59';
  for(let i=0;i<9;i++){ const x=(i*.12+.04)*W, y=gy-30*S-Math.sin(x/130+1)*24*S; c.fillRect(x-3*S,y-12*S,6*S,14*S); circ(c,x,y-22*S,(14+(i%3)*3)*S); }
  c.fillStyle=near; c.beginPath(); c.moveTo(0,H); c.lineTo(0,gy); for(let x=0;x<=W;x+=20) c.lineTo(x,gy+Math.sin(x/90)*8*S); c.lineTo(W,H); c.fill();
  if(zone===1){ c.fillStyle='rgba(90,170,255,.75)'; c.beginPath(); c.ellipse(W*.5,H-12*S,W*.16,9*S,0,0,TAU); c.fill(); c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=2; c.beginPath(); c.ellipse(W*.5+Math.sin(t)*10,H-12*S,W*.06,3*S,0,0,TAU); c.stroke(); }
  if(zone===3){ for(let i=0;i<14;i++){ const fx=((i*.073+t*.01*(1+i%3))%1)*W, fy=gy-30*S+Math.sin(t*1.5+i)*30*S+(i%4)*14*S; c.fillStyle='rgba(255,250,120,'+(.5+.5*Math.sin(t*3+i))+')'; circ(c,fx,fy,2.6*S); c.fillStyle='rgba(255,250,120,.2)'; circ(c,fx,fy,7*S); } }
  else { c.fillStyle='rgba(255,255,255,.35)'; for(let i=0;i<14;i++){ const fx=(i*97%W), fy=gy+16*S+((i*53)%40)*S*.6; circ(c,fx,fy,3*S); } }
}

/* ---------- 6학년: 우주 ---------- */
const SKY6=[ ['#070b24','#14235a','#25408a'], ['#04040c','#0b0f2a','#1c2450'], ['#150a2e','#3a2068','#6a3f98'], ['#000000','#0a0612','#1b0d2a'] ];
function bg6(c,W,H,S,t,zone){
  const k=SKY6[zone%4], g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,k[0]); g.addColorStop(.7,k[1]); g.addColorStop(1,k[2]);
  c.fillStyle=g; c.fillRect(-10,-10,W+20,H+20);
  c.fillStyle='#fff'; STARS.forEach(s=>{ c.globalAlpha=.35+.55*Math.abs(Math.sin(t*1.5+s.p)); circ(c,s.x*W,s.y*H,s.r*S*.9); }); c.globalAlpha=1;
  if(zone===0||zone===1){ // 푸른 별
    const px=zone===0?W*.14:W*.82, py=zone===0?H*.78:H*.2, pr=(zone===0?150:50)*S;
    c.fillStyle='#2f78d6'; circ(c,px,py,pr); c.fillStyle='#43b06a'; c.beginPath(); c.ellipse(px-pr*.2,py-pr*.15,pr*.35,pr*.2,.5,0,TAU); c.fill(); c.ellipse(px+pr*.3,py+pr*.25,pr*.25,pr*.15,-.3,0,TAU); c.fill();
    c.strokeStyle='rgba(160,215,255,.5)'; c.lineWidth=5*S; c.beginPath(); c.arc(px,py,pr+4*S,0,TAU); c.stroke(); }
  if(zone===2){ ROCKS.forEach(o=>{ const x=((o.x+t*o.v)%1.2-.1)*W, y=o.y*H; c.fillStyle='#6b5a86'; circ(c,x,y,o.r*S); c.fillStyle='#55466d'; circ(c,x-o.r*.3*S,y-o.r*.2*S,o.r*.3*S); }); }
  if(zone===3){ const bx=W*.8,by=H*.28; c.save(); c.translate(bx,by); c.rotate(-.35);
    for(let i=3;i>=0;i--){ c.strokeStyle='hsla('+(25+i*18)+',95%,'+(55+i*6)+'%,'+(.55-i*.1)+')'; c.lineWidth=(10+i*8)*S; c.beginPath(); c.ellipse(0,0,(70+i*10)*S,(20+i*3)*S,0,0,TAU); c.stroke(); }
    c.fillStyle='#000'; circ(c,0,0,32*S); c.restore(); }
  // 정거장 바닥
  const gy=H-52*S, gg=c.createLinearGradient(0,gy,0,H);
  if(zone===1){ gg.addColorStop(0,'#8e93a6'); gg.addColorStop(1,'#5d6176'); } else { gg.addColorStop(0,'#46506e'); gg.addColorStop(1,'#222a44'); }
  c.fillStyle=gg; c.fillRect(0,gy,W,H-gy);
  c.fillStyle=zone===1?'#7a7f94':'#6a7698'; c.fillRect(0,gy,W,4*S);
  if(zone===1){ c.fillStyle='rgba(60,60,80,.35)'; for(let i=0;i<8;i++) { c.beginPath(); c.ellipse((i*.131+.06)*W,gy+(14+(i*17%24))*S,(14+(i%3)*8)*S,(4+(i%2)*3)*S,0,0,TAU); c.fill(); } }
  else { c.fillStyle='rgba(0,0,0,.25)'; for(let x=0;x<W;x+=60*S) c.fillRect(x,gy+4*S,3*S,H-gy); for(let i=0;i<Math.ceil(W/(60*S));i++){ c.fillStyle=(Math.floor(t*1.2+i)%3===0)?'#ffd04a':'#3df0a6'; circ(c,i*60*S+30*S,gy+16*S,3*S); } }
}

/* ---------- 꾸미기 물건 ---------- */
const D4=[
 {id:'house',name:'통나무집',cost:15,draw(c,x,y,s){ c.fillStyle='#c98a4b'; c.fillRect(x-30*s,y-40*s,60*s,40*s); c.fillStyle='#d94f4f'; c.beginPath(); c.moveTo(x-38*s,y-38*s); c.lineTo(x,y-72*s); c.lineTo(x+38*s,y-38*s); c.fill(); c.fillStyle='#7a4a24'; c.fillRect(x-7*s,y-24*s,14*s,24*s); c.fillStyle='#ffe58a'; c.fillRect(x+13*s,y-32*s,12*s,12*s); }},
 {id:'tree',name:'큰 나무',cost:20,draw(c,x,y,s){ c.fillStyle='#7a4a24'; c.fillRect(x-6*s,y-40*s,12*s,40*s); c.fillStyle='#3e9a4d'; circ(c,x,y-58*s,28*s); c.fillStyle='#52b85f'; circ(c,x-12*s,y-50*s,17*s); circ(c,x+13*s,y-64*s,15*s); c.fillStyle='#e8584f'; circ(c,x+8*s,y-48*s,4*s); circ(c,x-14*s,y-62*s,4*s); }},
 {id:'flower',name:'꽃밭',cost:25,draw(c,x,y,s){ const cols=['#ff6fa5','#ffd23f','#ffffff','#ff9b3d','#b58cff']; for(let i=0;i<7;i++){ const fx=x+(i-3)*9*s, fh=(14+(i*7%10))*s; c.strokeStyle='#2f8f44'; c.lineWidth=2*s; c.beginPath(); c.moveTo(fx,y); c.lineTo(fx,y-fh); c.stroke(); c.fillStyle=cols[i%5]; circ(c,fx,y-fh,5*s); c.fillStyle='#ffe27a'; circ(c,fx,y-fh,2*s); } }},
 {id:'windmill',name:'풍차',cost:35,draw(c,x,y,s,t){ c.fillStyle='#e9d9b8'; c.beginPath(); c.moveTo(x-14*s,y); c.lineTo(x-8*s,y-52*s); c.lineTo(x+8*s,y-52*s); c.lineTo(x+14*s,y); c.fill(); c.fillStyle='#d94f4f'; c.beginPath(); c.moveTo(x-11*s,y-50*s); c.lineTo(x,y-64*s); c.lineTo(x+11*s,y-50*s); c.fill(); c.save(); c.translate(x,y-54*s); c.rotate(t*.9); c.fillStyle='#fff'; for(let i=0;i<4;i++){ c.rotate(Math.PI/2); c.fillRect(-3*s,0,6*s,28*s); } c.restore(); c.fillStyle='#555'; circ(c,x,y-54*s,4*s); }},
 {id:'pondd',name:'작은 연못',cost:40,draw(c,x,y,s,t){ c.fillStyle='#7a6a4a'; c.beginPath(); c.ellipse(x,y-6*s,40*s,12*s,0,0,TAU); c.fill(); c.fillStyle='#58b8ff'; c.beginPath(); c.ellipse(x,y-7*s,34*s,9*s,0,0,TAU); c.fill(); c.fillStyle='#4cc06a'; c.beginPath(); c.ellipse(x-10*s,y-8*s,8*s,3*s,0,0,TAU); c.fill(); c.fillStyle='#ffb3d1'; circ(c,x-10*s,y-11*s,3*s); }},
 {id:'lamp',name:'반딧불 등불',cost:50,draw(c,x,y,s,t){ c.fillStyle='#4a3a2a'; c.fillRect(x-3*s,y-58*s,6*s,58*s); c.fillStyle='rgba(255,230,120,'+(.25+.1*Math.sin(t*3))+')'; circ(c,x,y-64*s,26*s); c.fillStyle='#ffe58a'; rrect(c,x-9*s,y-76*s,18*s,22*s,6*s); c.fill(); }}
];
const D6=[
 {id:'antenna',name:'통신 안테나',cost:15,draw(c,x,y,s,t){ c.strokeStyle='#9fb3d8'; c.lineWidth=4*s; c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-56*s); c.stroke(); c.fillStyle='#cfd8ee'; c.beginPath(); c.ellipse(x,y-58*s,18*s,8*s,-.4,0,TAU); c.fill(); c.fillStyle=(Math.floor(t*2)%2)?'#ff5e5e':'#7a2a2a'; circ(c,x,y-62*s,3.5*s); }},
 {id:'solar',name:'태양광판',cost:20,draw(c,x,y,s){ c.strokeStyle='#8e9ab8'; c.lineWidth=3*s; c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-22*s); c.stroke(); c.fillStyle='#2a4fa8'; c.beginPath(); c.moveTo(x-32*s,y-16*s); c.lineTo(x+22*s,y-30*s); c.lineTo(x+32*s,y-50*s); c.lineTo(x-22*s,y-36*s); c.fill(); c.strokeStyle='#6f9cf0'; c.lineWidth=1.5*s; c.beginPath(); c.moveTo(x-27*s,y-26*s); c.lineTo(x+27*s,y-40*s); c.moveTo(x-5*s,y-21*s); c.lineTo(x+5*s,y-43*s); c.stroke(); }},
 {id:'rover',name:'탐사 로버',cost:25,draw(c,x,y,s,t){ c.fillStyle='#e8ecf6'; rrect(c,x-24*s,y-30*s,48*s,18*s,5*s); c.fill(); c.fillStyle='#4a8ef0'; rrect(c,x+6*s,y-36*s,16*s,10*s,3*s); c.fill(); c.fillStyle='#2b3350'; [-16,0,16].forEach(w=>circ(c,x+w*s,y-8*s,7*s)); c.fillStyle='#9fb3d8'; [-16,0,16].forEach(w=>circ(c,x+w*s,y-8*s,3*s)); c.strokeStyle='#9fb3d8'; c.lineWidth=2*s; c.beginPath(); c.moveTo(x-14*s,y-30*s); c.lineTo(x-20*s,y-44*s); c.stroke(); }},
 {id:'dome',name:'온실 돔',cost:35,draw(c,x,y,s){ c.fillStyle='rgba(150,230,255,.35)'; c.beginPath(); c.arc(x,y,40*s,Math.PI,0); c.fill(); c.strokeStyle='rgba(200,240,255,.9)'; c.lineWidth=3*s; c.stroke(); c.fillStyle='#3bb560'; for(let i=-2;i<=2;i++) circ(c,x+i*13*s,y-8*s-(i%2?0:5*s),7*s); c.fillStyle='#ff8f6b'; circ(c,x+2*s,y-18*s,4*s); }},
 {id:'rocket',name:'작은 로켓',cost:45,draw(c,x,y,s,t){ c.fillStyle='#ff7a3a'; c.beginPath(); c.moveTo(x-12*s,y-8*s); c.lineTo(x-24*s,y); c.lineTo(x-10*s,y-24*s); c.fill(); c.beginPath(); c.moveTo(x+12*s,y-8*s); c.lineTo(x+24*s,y); c.lineTo(x+10*s,y-24*s); c.fill(); c.fillStyle='#f2f4fa'; c.beginPath(); c.ellipse(x,y-38*s,14*s,38*s,0,0,TAU); c.fill(); c.fillStyle='#e5484d'; c.beginPath(); c.ellipse(x,y-66*s,10*s,12*s,0,0,TAU); c.fill(); c.fillStyle='#5fb4ff'; circ(c,x,y-42*s,7*s); }},
 {id:'flag',name:'정거장 깃발',cost:55,draw(c,x,y,s,t){ c.strokeStyle='#dfe6f5'; c.lineWidth=3*s; c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-64*s); c.stroke(); c.fillStyle='#ffd23f'; c.beginPath(); c.moveTo(x,y-64*s); for(let i=1;i<=6;i++) c.lineTo(x+i*6*s,y-64*s+Math.sin(t*4+i)*2*s); for(let i=6;i>=1;i--) c.lineTo(x+i*6*s,y-46*s+Math.sin(t*4+i)*2*s); c.lineTo(x,y-46*s); c.fill(); c.fillStyle='#e5484d'; circ(c,x+14*s,y-55*s,5*s); }}
];
const POS=[.08,.88,.3,.7,.5,.18];

/* ---------- 방해꾼 ---------- */
function hazard4(c,x,y,r,t,age){
  if(age<.9){ const cy=y-r-16; c.fillStyle='#1b1b2b'; c.beginPath(); c.ellipse(x,cy,r*1.0,r*.6,0,0,TAU); c.fill(); c.beginPath(); c.moveTo(x-r*.7,cy); c.lineTo(x-r*2,cy-r*.9*Math.sin(t*18)); c.lineTo(x-r*.2,cy-r*.3); c.fill(); c.beginPath(); c.moveTo(x+r*.7,cy); c.lineTo(x+r*2,cy-r*.9*Math.sin(t*18)); c.lineTo(x+r*.2,cy-r*.3); c.fill(); c.fillStyle='#ffb62e'; c.beginPath(); c.moveTo(x+r*.9,cy-2); c.lineTo(x+r*1.5,cy+2); c.lineTo(x+r*.9,cy+5); c.fill(); }
  c.save(); c.translate(x,y); c.rotate(t*3); c.fillStyle='#7a4a24'; circ(c,0,0,r); c.strokeStyle='#4a2a10'; c.lineWidth=3; for(let i=0;i<10;i++){ const a=i*TAU/10; c.beginPath(); c.moveTo(Math.cos(a)*r*.8,Math.sin(a)*r*.8); c.lineTo(Math.cos(a)*r*1.35,Math.sin(a)*r*1.35); c.stroke(); } c.restore();
}
function hazard6(c,x,y,r,t,age){
  c.fillStyle='rgba(255,150,60,.5)'; c.beginPath(); c.moveTo(x-r*.7,y-r*.2); c.lineTo(x,y-r*3.4); c.lineTo(x+r*.7,y-r*.2); c.fill();
  c.save(); c.translate(x,y); c.rotate(t*2); c.fillStyle='#8a7a9c'; circ(c,0,0,r); c.fillStyle='#625470'; circ(c,-r*.3,-r*.2,r*.28); circ(c,r*.3,r*.3,r*.22); c.restore();
}

/* ---------- 보스 ---------- */
function robot(c,sz,col,hit,t){
  c.fillStyle=col; c.strokeStyle='rgba(20,20,50,.75)'; c.lineWidth=3; rrect(c,-sz*.85,-sz*.7,sz*1.7,sz*1.4,sz*.25); c.fill(); c.stroke();
  c.fillStyle='#10163a'; rrect(c,-sz*.6,-sz*.4,sz*1.2,sz*.5,sz*.12); c.fill();
  c.fillStyle=hit?'#ff5e5e':'#6ff0ff'; circ(c,-sz*.28+(hit?3:0),-sz*.15,sz*.12); circ(c,sz*.28+(hit?3:0),-sz*.15,sz*.12);
  c.strokeStyle='#10163a'; c.lineWidth=4; c.beginPath(); c.moveTo(-sz*.3,sz*.35); c.lineTo(sz*.3,sz*.35); c.stroke();
  c.strokeStyle='#cfd8ee'; c.lineWidth=4; c.beginPath(); c.moveTo(0,-sz*.7); c.lineTo(0,-sz*1.05); c.stroke(); c.fillStyle='#ff5e7e'; circ(c,0,-sz*1.1+Math.sin(t*6)*2,sz*.1);
}

/* ---------- 판 아이콘 ---------- */
function ic(bg,inner){ return '<svg class="ic" viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="'+bg+'"/>'+inner+'</svg>'; }
const gl=(txt,fs,col)=>'<text x="30" y="'+(30+fs*.36)+'" text-anchor="middle" font-size="'+fs+'" font-weight="900" fill="'+(col||'#fff')+'" font-family="Arial,sans-serif">'+txt+'</text>';
const ICON={
 ear:ic('#5fb4ff','<path d="M14 26v8h8l10 8V18l-10 8h-8z" fill="#fff"/><path d="M38 23a9 9 0 010 14M43 18a16 16 0 010 24" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>'),
 bub:ic('#ff8f6b','<path d="M13 20a6 6 0 016-6h22a6 6 0 016 6v13a6 6 0 01-6 6H27l-9 8v-8a6 6 0 01-5-6z" fill="#fff"/><text x="30" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#ff5e5e" font-family="Malgun Gothic,sans-serif">뜻</text>'),
 pic:ic('#37c871','<rect x="13" y="15" width="34" height="28" rx="5" fill="#fff"/><circle cx="23" cy="25" r="4" fill="#ffc928"/><path d="M15 41l10-11 7 7 6-5 8 9z" fill="#37c871"/>'),
 lines:ic('#c46bff','<rect x="13" y="17" width="34" height="6" rx="3" fill="#fff"/><rect x="13" y="27" width="26" height="6" rx="3" fill="#fff"/><rect x="13" y="37" width="30" height="6" rx="3" fill="#fff"/>'),
 abc:ic('#ffb62e',gl('Ab_',22,'#5a3200')),
 bolt:ic('#ff7a1a','<path d="M34 8L16 34h11l-3 18 20-28H32z" fill="#fff"/>'),
 boss:ic('#ff5e7e','<path d="M12 36c0-12 8-20 18-20s18 8 18 20c0 6-8 9-18 9s-18-3-18-9z" fill="#fff"/><circle cx="23" cy="31" r="4" fill="#3a2a5a"/><circle cx="37" cy="31" r="4" fill="#3a2a5a"/><path d="M22 40l4-4 4 4 4-4 4 4" stroke="#3a2a5a" stroke-width="2.5" fill="none" stroke-linejoin="round"/><path d="M14 20l5 8M46 20l-5 8" stroke="#ffc928" stroke-width="5" stroke-linecap="round"/>'),
 first:ic('#2fb8a6',gl('A',30)+'<rect x="14" y="44" width="32" height="3.5" rx="2" fill="#fff"/>'),
 wind:ic('#6bb7e8','<path d="M12 24h24a6 6 0 10-6-6M12 32h30a6 6 0 11-6 6M12 40h16" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>'),
 rush:ic('#ffb400','<circle cx="30" cy="30" r="15" fill="#fff3a8" stroke="#fff" stroke-width="2"/>'+gl('+',22,'#e08a00')),
 fake:ic('#e2587e',gl('?',30)+'<path d="M16 16l28 28" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>'),
 order:ic('#4f8cf0','<rect x="11" y="22" width="12" height="16" rx="4" fill="#fff"/><rect x="26" y="22" width="12" height="16" rx="4" fill="#ffe27a"/><path d="M42 30h6m-3-4l4 4-4 4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'),
 crow:ic('#4a4a66','<ellipse cx="29" cy="31" rx="13" ry="9" fill="#fff"/><path d="M42 29l8 3-8 3z" fill="#ffb62e"/><circle cx="35" cy="28" r="2.5" fill="#222"/><path d="M16 26l-8-8M18 22l-4-10" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>'),
 night:ic('#2c3d7f','<path d="M36 14a16 16 0 100 32 13 13 0 01-6-14 13 13 0 016-18z" fill="#ffe58a"/><circle cx="44" cy="20" r="2.4" fill="#fff"/><circle cx="46" cy="38" r="1.8" fill="#fff"/>'),
 review:ic('#8a6be0','<path d="M44 30a14 14 0 11-5-11" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M42 11v10H32" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
 king:ic('#7a45d6','<path d="M12 40l3-18 9 9 6-14 6 14 9-9 3 18z" fill="#ffd23f" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><circle cx="30" cy="44" r="3" fill="#fff"/>'),
 mirror:ic('#38b6c9','<rect x="12" y="16" width="14" height="28" rx="3" fill="#fff"/><rect x="34" y="16" width="14" height="28" rx="3" fill="#fff" opacity=".55"/><path d="M30 12v36" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/>'),
 qa:ic('#ff7fa8','<path d="M12 20a6 6 0 016-6h16a6 6 0 016 6v10a6 6 0 01-6 6h-7l-7 6v-6h-2a6 6 0 01-6-6z" fill="#fff"/><path d="M30 28h14a5 5 0 015 5v6a5 5 0 01-5 5h-2v5l-6-5h-6" fill="#ffe27a" opacity=".9"/>'+gl('?',14,'#e5484d').replace('y="35','y="28')),
 fill:ic('#2fa3d6','<rect x="10" y="26" width="14" height="9" rx="3" fill="#fff"/><rect x="26" y="26" width="10" height="9" rx="3" fill="#ffe27a" stroke="#fff" stroke-width="2" stroke-dasharray="3 2"/><rect x="38" y="26" width="12" height="9" rx="3" fill="#fff"/>'),
 rev:ic('#3fb48a','<path d="M12 24h30l-6-6M48 38H18l6 6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
 fakes:ic('#d2574a','<rect x="12" y="16" width="36" height="8" rx="4" fill="#fff"/><rect x="12" y="28" width="26" height="8" rx="4" fill="#fff" opacity=".6"/>'+'<path d="M36 38l12 12M48 38L36 50" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
};

window.WLD = { bg4, bg6, D4, D6, POS, hazard4, hazard6, robot, ICON, rrect, circ };
})();
