/* extras.js — 👣 걸음 수 기록(오늘·주간·누적) / 🎯 오늘의 퀘스트 / 🔥 연속 출석 / ⭐ 마을 레벨
 *  기존 코드를 건드리지 않고 폴링으로만 동작: 걷기(타고 이동 제외)만 걸음으로 계산.
 *  기록은 T2.data().x (localStorage town2_v1) 에 저장, 수첩(📒)에 '👣 걸음·퀘스트' 탭 추가.
 */
(function(){
'use strict';
if(!window.T2||!T2.tabs) return;
var STRIDE=0.75, GOAL=5000;                         // 1걸음=0.75 월드단위, 하루 목표 5,000보
var LV=[0,30,80,150,250,400,600,900];               // 레벨 시작 포인트

function X(){ var D=T2.data(); var x=D.x=D.x||{}; x.days=x.days||{}; x.total=x.total||0; x.pts=x.pts||0; x.streak=x.streak||0; x.last=x.last||''; x.qdone=x.qdone||0; x.photos=x.photos||0; return x; }
function ymd(d){ d=d||new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function sum(o,k){ var s=0; for(var i in (o||{})) s+=(k?(o[i][k]||0):(o[i]||0)); return s; }
function level(p){ var l=0; LV.forEach(function(v,i){ if(p>=v) l=i; }); return l; }
function comma(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,','); }
function counters(){ var D=T2.data(); return {steps:today().steps,fish:sum(D.fish,'n'),ride:sum(D.rides),stamp:T2.stampCount(),photo:X().photos}; }

/* ── 오늘 기록 / 퀘스트 생성(날짜별 고정) ── */
var POOL=[
 {k:'fish', ic:'🎣', tx:function(n){ return '물고기 '+n+'마리 낚기'; }, n:[2,3,4], pts:15},
 {k:'ride', ic:'🚌', tx:function(n){ return '탈것 '+n+'번 타기'; }, n:[1,2], pts:15},
 {k:'stamp',ic:'🎫', tx:function(n){ return '새 도장 '+n+'개 모으기'; }, n:[1], pts:20},
 {k:'photo',ic:'📷', tx:function(n){ return '사진 '+n+'장 찍기'; }, n:[1], pts:15}
];
var WALKN=[1500,2500,3500];
function today(){
  var x=X(), k=ymd(), d=x.days[k];
  if(!d){
    var h=Math.floor(T2.hash(+k.replace(/-/g,''))*1e6), picks=[], pool=POOL.slice();
    while(picks.length<2&&pool.length){ var i=Math.floor(T2.hash(h+picks.length*7+1)*pool.length); picks.push(pool.splice(i,1)[0]); }
    var c=counters0();
    var qs=[{k:'steps',ic:'👣',n:WALKN[Math.floor(T2.hash(h+99)*WALKN.length)],pts:15,b:0,done:0}];
    picks.forEach(function(p,j){ qs.push({k:p.k,ic:p.ic,n:p.n[Math.floor(T2.hash(h+31*(j+1))*p.n.length)],pts:p.pts,b:c[p.k],done:0}); });
    d=x.days[k]={steps:0,goal:0,qs:qs,bonus:0};
    var keys=Object.keys(x.days).sort(); while(keys.length>30) delete x.days[keys.shift()];   // 30일만 보관
    var y=new Date(); y.setDate(y.getDate()-1); x.streak=(x.last===ymd(y))?x.streak+1:1; x.last=k; T2.persist();
    setTimeout(function(){ T2.toast('📅 오늘의 퀘스트가 도착했어요!'+(x.streak>1?'  🔥 '+x.streak+'일 연속':'')); },2500);
  }
  return d;
}
function counters0(){ var D=T2.data(); return {steps:0,fish:sum(D.fish,'n'),ride:sum(D.rides),stamp:T2.stampCount(),photo:X().photos}; }
function qtext(q){ if(q.k==='steps') return '걸어서 '+comma(q.n)+'보 걷기'; for(var i=0;i<POOL.length;i++) if(POOL[i].k===q.k) return POOL[i].tx(q.n); return ''; }
function qprog(q){ var c=counters(), v=q.k==='steps'?c.steps:(c[q.k]-q.b); return Math.max(0,Math.min(q.n,v)); }
function addPts(n){ var x=X(), a=level(x.pts); x.pts+=n; var b=level(x.pts); if(b>a) setTimeout(function(){ T2.toast('⭐ 마을 레벨 업! Lv.'+(b+1)); T2.confetti(26); },1400); }

/* ── 걸음 수 / 퀘스트 판정 폴링 ── */
var lx=null, lz=null, acc=0;
function busy(){ try{ return (window.RIDE&&RIDE.riding)||(window.CABLE&&CABLE.riding)||(window.BALLOON&&BALLOON.riding)||(window.BOAT&&BOAT.riding)||(window.CAR&&CAR.driving); }catch(e){ return false; } }
var hud=null;
function tick(){
  var p=T2.player(), hub=T2.hub();
  if(hub&&!busy()&&lx!=null){ var d=Math.hypot(p.px-lx,p.pz-lz); if(d>0.01&&d<0.9){ acc+=d; } }   // 순간이동·탈것 이동은 제외
  lx=p.px; lz=p.pz;
  var dd=today();
  if(acc>=STRIDE){ var n=Math.floor(acc/STRIDE); acc-=n*STRIDE; dd.steps+=n; X().total+=n; X()._dirty=1;
    if(!dd.goal&&dd.steps>=GOAL){ dd.goal=1; addPts(25); T2.toast('🏅 오늘 걸음 목표 '+comma(GOAL)+'보 달성! +25P'); T2.confetti(30); } }
  var done=0; dd.qs.forEach(function(q){ if(!q.done&&qprog(q)>=q.n){ q.done=1; X().qdone++; addPts(q.pts); T2.toast('✅ 퀘스트 완료! '+q.ic+' '+qtext(q)+'  +'+q.pts+'P'); T2.confetti(18); X()._dirty=1; } if(q.done) done++; });
  if(done===dd.qs.length&&!dd.bonus){ dd.bonus=1; addPts(30); setTimeout(function(){ T2.toast('🎁 오늘의 퀘스트 전부 완료! 보너스 +30P'); T2.confetti(40); },1500); X()._dirty=1; }
  if(X()._dirty){ X()._dirty=0; T2.persist(); }
  if(hud){ var ok=hub&&!(document.getElementById('gate')&&getComputedStyle(document.getElementById('gate')).display!=='none'); hud.style.display=ok?'block':'none'; if(ok) hud.textContent='👣 '+comma(dd.steps)+'  🎯 '+done+'/'+dd.qs.length; }
}
setInterval(function(){ try{ tick(); }catch(e){} },300);
// 사진 촬영 횟수 집계(기존 T2.photo 감싸기)
if(typeof T2.photo==='function'){ var _ph=T2.photo; T2.photo=function(){ X().photos++; T2.persist(); return _ph.apply(this,arguments); }; }
// 걸음 수 HUD(📒 버튼 아래)
(function mk(){ if(!document.body) return setTimeout(mk,200); hud=document.createElement('div'); hud.style.cssText='position:fixed;left:12px;top:238px;z-index:55;background:rgba(255,253,247,.92);color:#45372a;border-radius:14px;padding:4px 10px;font:800 12px "Noto Sans KR",system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2);display:none;pointer-events:none'; document.body.appendChild(hud); })();

/* ── 수첩 탭 ── */
T2.tabs.steps={label:'👣 걸음·퀘스트',render:function(el){
  var x=X(), d=today(), lvl=level(x.pts), nxt=LV[lvl+1], base=LV[lvl];
  var h=document.createElement('div');
  h.innerHTML=
   '<div style="text-align:center"><div style="font-size:13px;color:#8a7a64;font-weight:800">오늘 걸음 수</div><div style="font-size:40px;font-weight:900;color:#d9602a;line-height:1.1">👣 '+comma(d.steps)+'</div>'+
   '<div class="t2bar" style="margin:6px 0 2px"><i style="width:'+Math.min(100,Math.round(d.steps/GOAL*100))+'%"></i></div><div style="font-size:12px;color:#8a7a64">목표 '+comma(GOAL)+'보 · '+(d.goal?'✔ 달성!':'앞으로 '+comma(GOAL-d.steps)+'보')+' · 약 '+(d.steps*STRIDE/1000).toFixed(2)+'km 상당</div></div>'+
   '<div style="display:flex;gap:6px;margin:12px 0"><div class="t2card" style="flex:1"><b style="font-size:20px">🔥</b>연속 출석<br><span style="font-weight:900;font-size:16px">'+x.streak+'일</span></div>'+
   '<div class="t2card" style="flex:1"><b style="font-size:20px">🚶</b>누적 걸음<br><span style="font-weight:900;font-size:16px">'+comma(x.total)+'</span></div>'+
   '<div class="t2card" style="flex:1"><b style="font-size:20px">⭐</b>Lv.'+(lvl+1)+'<br><span style="font-weight:900;font-size:16px">'+x.pts+'P</span></div></div>'+
   (nxt?'<div style="font-size:11px;color:#8a7a64;margin-bottom:2px">다음 레벨까지 '+(nxt-x.pts)+'P</div><div class="t2bar"><i style="width:'+Math.round((x.pts-base)/(nxt-base)*100)+'%"></i></div>':'<div style="font-size:12px;font-weight:800;color:#d9602a">👑 최고 레벨!</div>')+
   '<div style="font-weight:900;margin:14px 0 6px">🎯 오늘의 퀘스트</div>';
  el.appendChild(h);
  d.qs.forEach(function(q){ var v=qprog(q), c=document.createElement('div'); c.className='t2card'; c.style.cssText='display:flex;align-items:center;gap:10px;text-align:left;margin-bottom:6px;padding:8px 10px;'+(q.done?'background:#eaf6e6;border-color:#b6dca8':'');
    c.innerHTML='<b style="font-size:26px;margin:0">'+q.ic+'</b><div style="flex:1"><div style="font-weight:800;font-size:13px">'+qtext(q)+'</div><div class="t2bar" style="margin-top:4px;height:7px"><i style="width:'+Math.round(v/q.n*100)+'%"></i></div></div><div style="font-weight:900;font-size:12px;min-width:56px;text-align:right">'+(q.done?'✔ +'+q.pts+'P':comma(v)+'/'+comma(q.n))+'</div>'; el.appendChild(c); });
  var bn=document.createElement('div'); bn.style.cssText='font-size:12px;color:#8a7a64;margin:4px 0 12px'; bn.textContent=d.bonus?'🎁 전부 완료 보너스 +30P 받음!':'🎁 3개 모두 완료하면 보너스 +30P'; el.appendChild(bn);
  // 최근 7일 막대
  var wk=document.createElement('div'); wk.innerHTML='<div style="font-weight:900;margin:6px 0">📊 최근 7일</div>'; var row=document.createElement('div'); row.style.cssText='display:flex;align-items:flex-end;gap:6px;height:90px'; var mx=GOAL;
  var arr=[]; for(var i=6;i>=0;i--){ var dt=new Date(); dt.setDate(dt.getDate()-i); var dk=ymd(dt), dv=x.days[dk]?x.days[dk].steps:0; arr.push([dt,dv]); mx=Math.max(mx,dv); }
  arr.forEach(function(a,i){ var col=document.createElement('div'); col.style.cssText='flex:1;text-align:center;font-size:10px;color:#8a7a64;display:flex;flex-direction:column;justify-content:flex-end;height:100%'; var bar=document.createElement('div'); bar.style.cssText='background:'+(a[1]>=GOAL?'#5aa66a':(i===6?'#ff8a4c':'#f3c99a'))+';border-radius:6px 6px 0 0;height:'+Math.max(2,Math.round(a[1]/mx*64))+'px'; col.innerHTML='<div>'+(a[1]?comma(a[1]):'')+'</div>'; col.appendChild(bar); var lb=document.createElement('div'); lb.textContent='일월화수목금토'[a[0].getDay()]; lb.style.fontWeight=i===6?'900':'400'; col.appendChild(lb); row.appendChild(col); });
  wk.appendChild(row); el.appendChild(wk);
  var f=document.createElement('div'); f.style.cssText='font-size:11px;color:#a89878;margin-top:10px;text-align:center'; f.textContent='※ 걸어서 이동한 거리만 걸음으로 계산돼요 (탈것·순간이동 제외) · 지금까지 퀘스트 '+x.qdone+'개 완료'; el.appendChild(f);
}};
})();
