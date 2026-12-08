/* bld_edit.js — 🏗️ 건축 관리: 폐쇄 · 입구 막기 · 증축(층/폭/깊이/시설) · 변경(이름·색·종류·테마) · 철거/재건 · 신축
 *  - 건물 팩토리(bld_kit) 건물 전부가 대상. 원본 마을의 고정 건물은 이름·폐쇄만 가능(외관은 이미 월드에 구워져 있음).
 *  - 수정 내용은 localStorage 'bedit1' 에 저장 → 다시 켜도 유지.
 */
(function(){
'use strict';
if(!window.G3||!window.T2||!window.T2.bld||!window.T2.bld.root||!window.T2.cg) return;
var T2=window.T2, T=T2.T, PI=Math.PI, COL=T2.COL, CG=T2.cg, AX=T2.ac.api, toast=T2.toast, bx=T2.bx, plate=T2.plate, BL=T2.bld, DEFS=BL.defs, KEY='bedit1';
var SAVE={ov:{},nw:[]}; try{ var raw=localStorage.getItem(KEY); if(raw) SAVE=Object.assign(SAVE,JSON.parse(raw)); }catch(e){}
function persist(){ try{ localStorage.setItem(KEY,JSON.stringify(SAVE)); }catch(e){} }
function S(k,e,l,o){ return Object.assign({k:k,e:e,l:l},o||{}); }
function R(title,e,rounds,o){ return Object.assign({title:title,emoji:e,rounds:rounds,w:.24,speed:.002},o||{}); }
var TN={shop:'🛍️ 상점',restaurant:'🍜 식당',chicken:'🍗 통닭집',hall:'🏯 전각',museum:'🏛️ 박물관',arcade:'🕹️ 오락실',bowling:'🎳 볼링장',karaoke:'🎤 노래방',cinema:'🎬 영화관',library:'📚 도서관',cafe:'☕ 카페',sauna:'♨️ 찜질방',pcbang:'🖥️ PC방',workshop:'🔨 공방',market:'🧺 시장',escape:'🔐 방탈출',tea:'🍵 찻집',archery:'🏹 활터'};
var STY={modern:'모던',hanok:'한옥',canal:'운하 하우스',cube:'큐브'};
var WALLS=[0xe8dcc8,0xf6e8e0,0xfff0c8,0xdce8f4,0xd8ecd0,0xf0d0d8,0xe8d0b0,0xc8785a,0x8a5a3a,0x6a7a9a,0x3a3a4a,0xf4f4f8], ROOFS=[0xc86a4a,0xd8302a,0xe8a030,0x4a8a4a,0x2a6ac8,0x6a4a8a,0x3a3a42,0x8a5a38];
function hex(c){ return '#'+('000000'+c.toString(16)).slice(-6); }
/* ── 시설(내부 활동) 목록 ── */
var FAC={
 eat:{n:'🍽️ 식당 메뉴',mk:function(){ return S('eat','🍽️','주문하기',{title:'우리 가게 메뉴',emoji:'🍽️',sub:'직접 만든 가게',menu:[['오늘의 메뉴','🍱',200,'든든해요',['forage',15]],['달콤 디저트','🍰',150,'후식',['sweet',15]],['시원한 음료','🥤',100,'갈증 해소',['calm',10]]]}); }},
 darts:{n:'🎯 다트',mk:function(){ return S('darts','🎯','다트',{title:'다트'}); }},
 bowling:{n:'🎳 볼링 레인',mk:function(){ return S('bowling','🎳','볼링',{title:'볼링'}); }},
 claw:{n:'🧸 인형뽑기',mk:function(){ return S('claw','🧸','인형뽑기',{title:'인형뽑기'}); }},
 whack:{n:'🔨 두더지 잡기',mk:function(){ return S('whack','🔨','두더지 잡기',{title:'두더지 잡기',e:'🔨',cfg:{title:'두더지 잡기',emoji:'🔨',bombs:true,secs:20}}); }},
 sing:{n:'🎤 노래 연습',mk:function(){ return S('rhythm','🎤','노래 연습',{cfg:{title:'노래 연습',emoji:'🎤',secs:18,gap:.5,speed:200,bg:'#2a1a4a'},b:420}); }},
 watch:{n:'🎬 영상 감상',mk:function(){ return S('watch','🎬','영상 감상',{title:'영상 감상',e:'🎬',b:150,frames:[['🎬','불이 꺼지고…'],['🍿','팝콘을 한 줌'],['😮','숨 막히는 장면'],['👏','엔딩 크레딧']]}); }},
 rest:{n:'♨️ 휴식 공간',mk:function(){ return S('rest','🛋️','쉬어가기',{title:'휴식',e:'🛋️',b:100,buff:['calm',20],frames:[['🛋️','푹신한 의자에 앉아요'],['☕','따뜻한 차 한 잔'],['😌','마음이 편안해져요']]}); }},
 quiz:{n:'❓ 퀴즈',mk:function(){ return S('quiz','❓','퀴즈',{title:'상식 퀴즈',bank:'seoul',e:'❓'}); }},
 cards:{n:'🃏 카드 짝맞추기',mk:function(){ return S('cards','🃏','카드 짝맞추기',{title:'카드 짝맞추기',e:'🃏',pairs:['🍎','🍋','🍇','🍓','🍑','🥝']}); }},
 craft:{n:'🛠️ 만들기 체험',mk:function(){ return S('rounds','🛠️','만들기',{cfg:R('만들기 체험','🛠️',4,{w:.22,speed:.0022,btn:'🔨 쾅!',bg:'#e8d8b0'}),b:90,g:60}); }}
};
var DEF_ST={ shop:['craft','quiz'], restaurant:['eat','cards'], chicken:['eat','whack'], hall:['quiz','watch'], museum:['quiz','watch'], arcade:['whack','claw','darts'], bowling:['bowling','eat'], karaoke:['sing','eat'], cinema:['watch','eat'], library:['quiz','cards'], cafe:['eat','rest'], sauna:['rest','eat'], pcbang:['cards','eat'], workshop:['craft','quiz'], market:['eat','whack'], escape:['quiz','cards'], tea:['eat','rest'], archery:['darts','quiz'] };
function stFor(theme,xf){ var out=(DEF_ST[theme]||['quiz']).map(function(k){ return FAC[k].mk(); }); (xf||[]).forEach(function(k){ if(FAC[k]) out.push(FAC[k].mk()); }); return out.slice(0,6); }
/* ── 유틸 ── */
function byId(id){ for(var i=0;i<DEFS.length;i++) if(DEFS[i].id===id) return DEFS[i]; return null; }
function A(){ return AX.A(); }
function pay(n){ if(A().bells<n){ toast('벨이 부족해요 🔔 '+n+' 필요'); return false; } if(n) AX.gain(-n); return true; }
function dist(d){ var P=T2.player(); return Math.hypot(P.px-d.x,P.pz-d.z); }
function editable(d){ return !d.exists&&!d.interior; }
function baseOf(d){ if(!d._base) d._base={x:d.x,z:d.z,hw:d.hw,hd:d.hd,wall:d.wall,roof:d.roof,name:d.name,theme:d.theme,style:d.style,st:d.st,floors:d.floors||0}; return d._base; }
function ovOf(id){ return SAVE.ov[id]||(SAVE.ov[id]={}); }
/* ── 폐쇄 · 봉쇄 표시 ── */
function clearX(d){ if(d._xg&&d._xg.parent) d._xg.parent.remove(d._xg); d._xg=null; if(d._xsol) d._xsol.dead=true; d._xsol=null; }
function drawX(d){ clearX(d); if(d.gone||!d._door) return; var root=BL.root(), g=new T.Group(); root.add(g); var dx=d._door.x, dz=d._door.z;
  if(d.closed||d.sealed){ plate(g,'🚧 '+(d.sealed?'출입 금지':'폐쇄 중'),d.name,d.sealed?'#8a2a2a':'#c8602a',2.4,.5,dx,2.9,dz-.1,PI); }
  if(d.sealed){ [0,1,2].forEach(function(i){ bx(g,i%2?0xf0d040:0x2a2a30,dx,.4+i*.4,dz-.9,3.0,.18,.14,0,(i-1)*.12); }); bx(g,0x6a4a30,dx-1.5,.7,dz-.9,.18,1.4,.18); bx(g,0x6a4a30,dx+1.5,.7,dz-.9,.18,1.4,.18); d._xsol=COL.box(dx,dz-.9,1.6,.3); }
  d._xg=g; }
function setDoorState(d){ if(d._door){ d._door.closed=!!(d.closed||d.sealed); d._door.dead=!!d.gone; } drawX(d); }
/* ── 외관 다시 짓기 ── */
function rebuild(d,reroom){ var root=BL.root(); if(d._g&&d._g.parent) d._g.parent.remove(d._g); if(d._dg&&d._dg.parent) d._dg.parent.remove(d._dg); if(d._sol) d._sol.dead=true; d._g=d._dg=null;
  if(d.gone){ setDoorState(d); return; }
  if(!d.exists&&!d.interior) d._g=BL.ext(d); var dx=d.door?d.door[0]:d.x, dz=d.door?d.door[1]:d.z-d.hd-.75; d._dg=BL.door(d,dx,dz); if(reroom){ try{ BL.room(d); }catch(e){} } setDoorState(d); }
function overlaps(d,x,z,hw,hd){ for(var i=0;i<DEFS.length;i++){ var o=DEFS[i]; if(o===d||o.interior||o.gone||o.hw==null||o.x==null) continue; if(Math.abs(o.x-x)<o.hw+hw+.6&&Math.abs(o.z-z)<o.hd+hd+.6) return o; } return null; }
/* ── 오버라이드 적용 ── */
function apply(d){ var o=SAVE.ov[d.id]; if(!o) return; baseOf(d); if(o.name) d.name=o.name; if(o.wall!=null) d.wall=o.wall; if(o.roof!=null) d.roof=o.roof; if(o.style) d.style=o.style; if(o.theme){ d.theme=o.theme; d.st=stFor(o.theme,o.xf); } else if(o.xf&&o.xf.length){ d.st=(d._base.st||[]).concat(o.xf.map(function(k){ return FAC[k].mk(); })).slice(0,6); }
  if(o.floors!=null) d.floors=o.floors; var b=d._base; if(o.dhw||o.dhd){ d.hw=b.hw+(o.dhw||0); d.hd=b.hd+(o.dhd||0); d.z=b.z+(o.dhd||0); d.x=b.x; } d.closed=!!o.closed; d.sealed=!!o.sealed; d.gone=!!o.gone; }
/* ── 신축 ── */
var NID=0; SAVE.nw.forEach(function(n){ NID=Math.max(NID,+String(n.id).replace(/\D/g,'')||0); });
function mkNew(n){ var d={id:n.id,name:n.name,e:n.e||'🏠',x:n.x,z:n.z,hw:n.hw||2.6,hd:n.hd||2.2,style:n.style||'modern',wall:n.wall,roof:n.roof,theme:n.theme,sub:'내가 지은 건물',floors:n.floors||0,opt:n.opt||{},sign:[ (n.e||'🏠')+' '+n.name,'내가 지은 건물',n.signbg||'#6a4a8a'],signbg:n.signbg||'#6a4a8a',story:[n.name,'내가 직접 설계해서 지은 건물이에요.'],st:stFor(n.theme,n.xf),mine:true,closed:!!n.closed,sealed:!!n.sealed,w:n.iw,f:n.ifc};
  BL.add(d); return d; }
function persistNew(d,x){ var n=SAVE.nw.filter(function(q){ return q.id===d.id; })[0]; if(!n){ n={id:d.id}; SAVE.nw.push(n); } n.name=d.name; n.e=d.e; n.x=d.x; n.z=d.z; n.hw=d.hw; n.hd=d.hd; n.style=d.style; n.wall=d.wall; n.roof=d.roof; n.theme=d.theme; n.floors=d.floors||0; n.xf=(x&&x.xf)||n.xf||[]; n.opt=d.opt||{}; n.signbg=d.signbg; n.iw=d.w; n.ifc=d.f; n.closed=!!d.closed; n.sealed=!!d.sealed; n.gone=!!d.gone; persist(); }
function rec(d,patch){ if(d.mine){ if(patch.xf) d._xf=patch.xf; var n=SAVE.nw.filter(function(q){ return q.id===d.id; })[0]; persistNew(d,{xf:patch.xf||(n&&n.xf)||[]}); } else { Object.assign(ovOf(d.id),patch); persist(); } }
function xfOf(d){ if(d.mine){ var n=SAVE.nw.filter(function(q){ return q.id===d.id; })[0]; return (n&&n.xf)||[]; } return (SAVE.ov[d.id]&&SAVE.ov[d.id].xf)||[]; }
/* ── UI ── */
function h(tag,css,txt){ var e=document.createElement(tag); if(css) e.style.cssText=css; if(txt!=null) e.textContent=txt; return e; }
function row(el,label,btns){ var r=h('div','display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0'); r.appendChild(h('div','font-weight:800;flex:1;min-width:120px',label)); btns.forEach(function(b){ r.appendChild(b); }); el.appendChild(r); return r; }
function sw(list,cur,fn){ var w=h('div','display:flex;gap:4px;flex-wrap:wrap;margin:4px 0'); list.forEach(function(c){ var b=h('button','width:28px;height:28px;border-radius:50%;border:3px solid '+(c===cur?'#e8453f':'#fff')+';box-shadow:0 0 0 1px #8a7a64;background:'+hex(c)+';padding:0'); b.onclick=function(){ fn(c); }; w.appendChild(b); }); return w; }
function main(){ if(T2.anyModal()) return; if(G3.state().MODE!=='hub'){ toast('🏗️ 건축 관리는 마을 밖에서만 할 수 있어요'); return; } T2.modal('🏗️ 건축 관리',function(el,api){
  var info=h('div','font-size:12px;color:#8a7a64;margin-bottom:6px','가까운 건물을 폐쇄 · 증축 · 변경 · 철거하거나 새로 지을 수 있어요. 🔔 '+AX.comma(A().bells)); el.appendChild(info);
  el.appendChild(T2.btn('🏗️ 건축 스튜디오: 설계하고 빈 땅에 짓기','g',function(){ api.close(); design(); }));
  var list=DEFS.filter(function(d){ return !d.interior&&!d.gone&&d.x!=null&&d._door&&dist(d)<45; }).sort(function(a,b){ return dist(a)-dist(b); }).slice(0,8);
  el.appendChild(h('div','font-weight:900;margin:10px 0 2px','📍 내 주변 건물 ('+list.length+')'));
  if(!list.length) el.appendChild(h('div','color:#8a7a64;font-size:13px','45m 안에 관리할 수 있는 건물이 없어요.'));
  list.forEach(function(d){ var st=d.sealed?' 🧱봉쇄':d.closed?' 🚫폐쇄':'', r=row(el,(d.e||'🏠')+' '+d.name+st+' · '+Math.round(dist(d))+'m',[T2.btn('관리','g',function(){ api.close(); manage(d); })]); });
  var gone=DEFS.filter(function(d){ return d.gone; }); if(gone.length){ el.appendChild(h('div','font-weight:900;margin:12px 0 2px','🧱 철거된 건물')); gone.forEach(function(d){ row(el,(d.e||'🏠')+' '+d.name,[T2.btn('재건 (🔔1,500)','g',function(){ if(!pay(1500)) return; d.gone=false; rec(d,{gone:false}); rebuild(d,true); toast('🏗️ '+d.name+' 재건 완료'); api.close(); })]); }); }
  el.appendChild(T2.btn('닫기','k',api.close)); }); }
function manage(d){ T2.modal((d.e||'🏠')+' '+d.name,function(el,api){
  var ed=editable(d); el.appendChild(h('div','font-size:12px;color:#8a7a64;margin-bottom:6px',(d.mine?'내가 지은 건물 · ':'')+(TN[d.theme]||d.theme||'')+' · '+(d.floors||0)+'층 증축 · 시설 '+(d.st?d.st.length:0)+'개'+(d.exists?' · 원본 건물(외관 변경 불가)':'')));
  function again(){ api.close(); manage(d); }
  /* 폐쇄 / 봉쇄 */
  row(el,'🚫 영업 상태',[T2.btn(d.closed?'다시 열기':'폐쇄하기','g',function(){ d.closed=!d.closed; rec(d,{closed:d.closed}); setDoorState(d); toast(d.closed?'🚫 폐쇄했어요. 안에 들어갈 수 없어요':'🚪 다시 열었어요'); again(); }),T2.btn(d.sealed?'봉쇄 해제':'입구 막기','g',function(){ d.sealed=!d.sealed; rec(d,{sealed:d.sealed}); setDoorState(d); toast(d.sealed?'🧱 입구를 바리케이드로 막았어요':'🧱 바리케이드를 치웠어요'); again(); })]);
  /* 이름 */
  var inp=h('input','flex:1;min-width:110px;padding:6px;border:2px solid #d8c8a8;border-radius:8px;font-size:14px'); inp.value=d.name; inp.maxLength=14; row(el,'✏️ 이름 바꾸기',[inp,T2.btn('저장 (🔔100)','g',function(){ var v=inp.value.trim(); if(!v) return; if(!pay(100)) return; d.name=v; if(d.sign) d.sign=[(d.e||'🏠')+' '+v,d.sign[1],d.sign[2]]; rec(d,{name:v}); rebuild(d,true); toast('✏️ 이름을 바꿨어요'); again(); })]);
  if(ed&&d.mine) el.appendChild(T2.btn('🎨 건축 스튜디오로 전체 재설계','g',function(){ api.close(); design(fromD(d),d); }));
  if(ed){
   /* 증축 */
   el.appendChild(h('div','font-weight:900;margin:10px 0 2px','🏗️ 증축'));
   var fl=d.floors||0, dhw=(SAVE.ov[d.id]&&SAVE.ov[d.id].dhw)||(d.mine&&d._base?0:0)||0;
   row(el,'층 올리기 ('+fl+'/3)',[T2.btn('+1층 (🔔'+(1000+fl*500)+')','g',function(){ if(fl>=3){ toast('최대 3층까지예요'); return; } if(!pay(1000+fl*500)) return; d.floors=fl+1; rec(d,{floors:d.floors}); rebuild(d,false); toast('🏗️ '+d.floors+'층 증축 완료'); again(); }),T2.btn('−1층 (🔔0)','k',function(){ if(!fl){ toast('더 줄일 수 없어요'); return; } d.floors=fl-1; rec(d,{floors:d.floors}); rebuild(d,false); again(); })]);
   function grow(dw,dd){ baseOf(d); var o=SAVE.ov[d.id]||{}; var nhw=d.hw+dw, nhd=d.hd+dd, nz=d.z+dd, nx=d.x; if(nhw>(d._base.hw+3)||nhd>(d._base.hd+3)||nhw<d._base.hw||nhd<d._base.hd){ toast('이 건물은 더 이상 키울 수 없어요 (최대 +3)'); return; } var hit=overlaps(d,nx,nz,nhw,nhd); if(hit){ toast('옆 건물('+hit.name+')과 겹쳐서 넓힐 수 없어요'); return; } if(dd&&COL.inWater(nx,nz+nhd+1)){ toast('물가라 더 키울 수 없어요'); return; } if(!pay(dw?600:700)) return; d.hw=nhw; d.hd=nhd; d.z=nz; var dhw2=d.hw-d._base.hw, dhd2=d.hd-d._base.hd; if(d.mine){ persistNew(d,{xf:xfOf(d)}); } else { Object.assign(ovOf(d.id),{dhw:dhw2,dhd:dhd2}); persist(); } rebuild(d,false); toast('🏗️ 증축 완료'); again(); }
   row(el,'넓히기 (폭 '+(d.hw*2).toFixed(1)+'m · 깊이 '+(d.hd*2).toFixed(1)+'m)',[T2.btn('폭 +1 (🔔600)','g',function(){ grow(.5,0); }),T2.btn('깊이 +1 (🔔700)','g',function(){ grow(0,.5); })]);
   /* 시설 */
   var n=d.st?d.st.length:0; row(el,'🧩 내부 시설 추가 ('+n+'/6)',[]);
   var fw=h('div','display:flex;gap:5px;flex-wrap:wrap;margin:2px 0'); Object.keys(FAC).forEach(function(k){ fw.appendChild(T2.btn(FAC[k].n+' 🔔400','k',function(){ if((d.st?d.st.length:0)>=6){ toast('시설은 최대 6개예요'); return; } if(!pay(400)) return; var xf=xfOf(d).concat([k]); d.st=(d.st||[]).concat([FAC[k].mk()]); rec(d,{xf:xf}); BL.room(d); toast('🧩 '+FAC[k].n+' 추가! 건물 안에서 확인해 보세요'); again(); })); }); el.appendChild(fw);
   /* 변경 */
   el.appendChild(h('div','font-weight:900;margin:10px 0 2px','🎨 변경'));
   el.appendChild(h('div','font-size:12px;color:#8a7a64','벽 색 (🔔150)')); el.appendChild(sw(WALLS,d.wall,function(c){ if(!pay(150)) return; d.wall=c; rec(d,{wall:c}); rebuild(d,false); again(); }));
   el.appendChild(h('div','font-size:12px;color:#8a7a64','지붕 색 (🔔150)')); el.appendChild(sw(ROOFS,d.roof,function(c){ if(!pay(150)) return; d.roof=c; rec(d,{roof:c}); rebuild(d,false); again(); }));
   var sr=h('div','display:flex;gap:5px;flex-wrap:wrap;margin:4px 0'); Object.keys(STY).forEach(function(k){ sr.appendChild(T2.btn((d.style||'modern')===k?'✔ '+STY[k]:STY[k],'k',function(){ if((d.style||'modern')===k) return; if(!pay(500)) return; d.style=k; if(k==='canal'&&!d.h) d.h=undefined; rec(d,{style:k}); rebuild(d,false); toast('🏠 외관 스타일 변경'); again(); })); }); el.appendChild(h('div','font-size:12px;color:#8a7a64','외관 스타일 (🔔500)')); el.appendChild(sr);
   var tr=h('div','display:flex;gap:5px;flex-wrap:wrap;margin:4px 0'); Object.keys(TN).forEach(function(k){ tr.appendChild(T2.btn((d.theme===k?'✔ ':'')+TN[k],'k',function(){ if(d.theme===k) return; if(!pay(800)) return; d.theme=k; d.st=stFor(k,[]); d.who=null; rec(d,{theme:k,xf:[]}); BL.room(d); toast('🏠 내부를 '+TN[k]+'(으)로 리모델링했어요'); again(); })); }); el.appendChild(h('div','font-size:12px;color:#8a7a64','내부 리모델링 (🔔800 · 시설도 새로 구성)')); el.appendChild(tr);
  }
  /* 철거 */
  el.appendChild(h('div','font-weight:900;margin:12px 0 2px','🧱 철거'));
  el.appendChild(T2.btn('철거하기 (환급 🔔'+(d.mine?900:400)+')','k',function(){ if(!confirm(d.name+'을(를) 철거할까요? 나중에 재건할 수 있어요.')) return; d.gone=true; rec(d,{gone:true}); AX.gain(d.mine?900:400); rebuild(d,false); clearX(d); toast('🧱 철거 완료 · 🔔 환급'); api.close(); }));
  el.appendChild(T2.btn('닫기','k',api.close)); }); }
/* ═════ 🏗️ 건축 스튜디오: 설계 → 배치 ═════ */
var SIZES={S:{n:'작게',hw:2,hd:1.8,c:0},M:{n:'보통',hw:2.6,hd:2.2,c:500},L:{n:'크게',hw:3.4,hd:2.8,c:1300},XL:{n:'아주 크게',hw:4.2,hd:3.4,c:2400}};
var STY2={modern:['모던',0],cottage:['오두막(뾰족지붕)',100],hanok:['한옥',400],canal:['운하 하우스',200],cube:['큐브',300],tower:['탑',500]};
var OPTS={awn:['🏖️ 차양',150,0xe8453f],door:['🚪 문 색',100,0x8a4a2a],shut:['🪟 덧문',100,0x3a7a5a],chim:['🏭 굴뚝',150,1],flag:['🚩 깃발',100,1],lamp:['🏮 가로등',200,1],garden:['🌷 정원 울타리',300,1],neon:['💡 네온 간판',250,0xff4a9a],rs:['🏠 지붕 모양',0,null]};
var SIGNBG=['#6a4a8a','#a8501a','#2a6ac8','#2a8a4a','#d8302a','#3a3a52','#c89a3a','#e8708a'];
var IWALLS=[0xf6ecd6,0xf8e8c8,0xe8d8b0,0xdce8f4,0xd8ecd0,0xf0d0d8,0x3a2a58,0x2a3a58], IFLOORS=[0xd8c8a8,0xb08a58,0xc8a070,0x8a8a92,0x6aa858,0x3a2a4a];
function designCost(f){ var c=2500+SIZES[f.size].c+(f.floors||0)*900+STY2[f.style][1]; Object.keys(f.opt).forEach(function(k){ if(f.opt[k]!=null&&OPTS[k]) c+=OPTS[k][1]; }); c+=(f.xf||[]).length*400; return c; }
function dOf(f,x,z){ var sz=SIZES[f.size]; return {id:f.id||'_pv',name:f.name||'새 건물',e:f.e,x:x||0,z:z||0,hw:sz.hw,hd:sz.hd,style:f.style,wall:f.wall,roof:f.roof,theme:f.theme,floors:f.floors,opt:f.opt,sign:[f.e+' '+(f.name||'새 건물'),'내가 지은 건물',f.signbg],preview:true,bake:false}; }
var PV=null, PL=null;
function killPV(){ if(PV&&PV.parent) PV.parent.remove(PV); PV=null; }
function mkPV(f){ killPV(); var d=dOf(f,0,0); PV=BL.ext(d); PV.traverse(function(o){ if(o.isMesh&&o.material){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=.62; o.material.depthWrite=false; } }); return PV; }
function fromD(d){ var sk='M'; Object.keys(SIZES).forEach(function(k){ if(Math.abs(SIZES[k].hw-(d._base?d._base.hw:d.hw))<.05) sk=k; }); return {id:d.id,name:d.name,e:d.e,size:sk,style:d.style||'modern',floors:d.floors||0,wall:d.wall,roof:d.roof,theme:d.theme,opt:Object.assign({},d.opt||{}),signbg:d.signbg||SIGNBG[0],iw:d.w,ifc:d.f,xf:xfOf(d).slice()}; }
function design(f,editD){ f=f||{name:'',e:'🏠',size:'M',style:'modern',floors:0,wall:WALLS[0],roof:ROOFS[0],theme:'cafe',opt:{},signbg:SIGNBG[0],xf:[]};
  T2.modal(editD?'🎨 설계 변경':'🏗️ 건축 스튜디오',function(el,api){
   var total=h('div','position:sticky;top:0;background:#fff8e8;border-radius:10px;padding:6px 10px;font-weight:900;margin-bottom:6px;z-index:2'); function upd(){ var c=designCost(f); if(editD){ var c0=designCost(fromD(editD)); c=Math.max(0,c-c0); } total.textContent=(editD?'변경 비용 ':'총 건설비 ')+'🔔 '+AX.comma(c)+'  (보유 '+AX.comma(A().bells)+')'; } el.appendChild(total);
   var inp=h('input','width:100%;box-sizing:border-box;padding:8px;border:2px solid #d8c8a8;border-radius:8px;font-size:15px'); inp.placeholder='건물 이름 (최대 12자)'; inp.maxLength=12; inp.value=f.name; inp.oninput=function(){ f.name=inp.value; }; el.appendChild(inp);
   function chips(title,items,get,set){ el.appendChild(h('div','font-size:12px;color:#8a7a64;margin-top:8px',title)); var w=h('div','display:flex;gap:4px;flex-wrap:wrap;margin:3px 0'); items.forEach(function(it){ var b=T2.btn(it[1],'k',function(){ set(it[0]); [].forEach.call(w.children,function(c){ c.style.outline=''; }); b.style.outline='3px solid #e8453f'; upd(); }); if(get()===it[0]) b.style.outline='3px solid #e8453f'; w.appendChild(b); }); el.appendChild(w); }
   chips('아이콘',['🏠','🏪','🍜','☕','🎮','📚','🎬','🎤','🏯','🧺','🔨','♨️','🍰','🏨','🎪','🏫'].map(function(e){ return [e,e]; }),function(){ return f.e; },function(v){ f.e=v; });
   chips('크기',Object.keys(SIZES).map(function(k){ return [k,SIZES[k].n+(SIZES[k].c?' +'+SIZES[k].c:'')]; }),function(){ return f.size; },function(v){ f.size=v; });
   chips('층수 (+900/층)',[[0,'단층'],[1,'2층'],[2,'3층'],[3,'4층']],function(){ return f.floors; },function(v){ f.floors=v; });
   chips('외관 스타일',Object.keys(STY2).map(function(k){ return [k,STY2[k][0]+(STY2[k][1]?' +'+STY2[k][1]:'')]; }),function(){ return f.style; },function(v){ f.style=v; });
   chips('지붕 모양',[[undefined,'기본'],['gable','🏠 박공'],['dome','🔵 돔']],function(){ return f.opt.rs; },function(v){ if(v) f.opt.rs=v; else delete f.opt.rs; });
   el.appendChild(h('div','font-size:12px;color:#8a7a64;margin-top:8px','벽 색')); el.appendChild(sw(WALLS,f.wall,function(c){ f.wall=c; }));
   el.appendChild(h('div','font-size:12px;color:#8a7a64','지붕 색')); el.appendChild(sw(ROOFS,f.roof,function(c){ f.roof=c; }));
   el.appendChild(h('div','font-size:12px;color:#8a7a64;margin-top:6px','간판 색')); el.appendChild(sw(SIGNBG.map(function(c){ return parseInt(c.slice(1),16); }),parseInt(f.signbg.slice(1),16),function(c){ f.signbg=hex(c); }));
   el.appendChild(h('div','font-size:12px;color:#8a7a64;margin-top:8px','꾸밈 (눌러서 켜고 끄기)')); var ow=h('div','display:flex;gap:4px;flex-wrap:wrap;margin:3px 0'); Object.keys(OPTS).forEach(function(k){ if(k==='rs') return; var o=OPTS[k]; var b=T2.btn(o[0]+' +'+o[1],'k',function(){ if(f.opt[k]!=null){ delete f.opt[k]; b.style.outline=''; } else { f.opt[k]=o[2]; b.style.outline='3px solid #e8453f'; } upd(); }); if(f.opt[k]!=null) b.style.outline='3px solid #e8453f'; ow.appendChild(b); }); el.appendChild(ow);
   chips('내부 종류 (기본 시설 포함)',Object.keys(TN).map(function(k){ return [k,TN[k]]; }),function(){ return f.theme; },function(v){ f.theme=v; });
   el.appendChild(h('div','font-size:12px;color:#8a7a64;margin-top:8px','내부 벽 색')); el.appendChild(sw(IWALLS,f.iw,function(c){ f.iw=c; })); el.appendChild(h('div','font-size:12px;color:#8a7a64','내부 바닥 색')); el.appendChild(sw(IFLOORS,f.ifc,function(c){ f.ifc=c; }));
   el.appendChild(h('div','font-size:12px;color:#8a7a64;margin-top:8px','추가 시설 (+400, 최대 4개)')); var fw=h('div','display:flex;gap:4px;flex-wrap:wrap;margin:3px 0'); Object.keys(FAC).forEach(function(k){ var on=function(){ return f.xf.indexOf(k)>=0; }; var b=T2.btn(FAC[k].n,'k',function(){ var i=f.xf.indexOf(k); if(i>=0){ f.xf.splice(i,1); b.style.outline=''; } else { if(f.xf.length>=4){ toast('추가 시설은 최대 4개예요'); return; } f.xf.push(k); b.style.outline='3px solid #e8453f'; } upd(); }); if(on()) b.style.outline='3px solid #e8453f'; fw.appendChild(b); }); el.appendChild(fw);
   upd();
   if(editD){ el.appendChild(T2.btn('✅ 설계 적용','g',function(){ var nm=(f.name||'').trim(); if(!nm){ toast('이름을 입력해 주세요'); return; } var sz=SIZES[f.size], base=editD._base||(editD._base={hw:editD.hw,hd:editD.hd}); var nhw=sz.hw, nhd=sz.hd, front=editD.z-editD.hd, nz=front+nhd; var hit=overlaps(editD,editD.x,nz,nhw,nhd); if(hit){ toast('옆 건물('+hit.name+')과 겹쳐서 이 크기로 바꿀 수 없어요'); return; } var c=Math.max(0,designCost(f)-designCost(fromD(editD))); if(!pay(c)) return; Object.assign(editD,{name:nm,e:f.e,hw:nhw,hd:nhd,z:nz,style:f.style,wall:f.wall,roof:f.roof,floors:f.floors,opt:f.opt,signbg:f.signbg,w:f.iw,f:f.ifc,theme:f.theme}); editD.sign=[f.e+' '+nm,'내가 지은 건물',f.signbg]; editD.st=stFor(f.theme,f.xf); persistNew(editD,{xf:f.xf.slice()}); rebuild(editD,true); api.close(); toast('🎨 설계를 적용했어요'); }));
   } else { el.appendChild(T2.btn('📍 위치 정하러 가기','g',function(){ var nm=(f.name||'').trim(); if(!nm){ toast('이름을 입력해 주세요'); return; } f.name=nm; api.close(); place(f); })); }
   el.appendChild(T2.btn('취소','k',api.close)); }); }
/* ── 배치 모드: 반투명 미리보기가 따라다님 → 빈 땅에서 확정 ── */
function footprintOK(x,z,hw,hd,self){ if(COL.inWater(x,z)||COL.inWater(x,z-hd-1.2)||COL.inWater(x-hw,z)||COL.inWater(x+hw,z)||COL.inWater(x,z+hd)) return '물 위에는 지을 수 없어요'; var T3=G3.state().TOWN; if(x-hw<T3.minX+2||x+hw>T3.maxX-2||z-hd<T3.minZ+2||z+hd>T3.maxZ-2) return '맵 가장자리예요';
  var o=overlaps(self,x,z,hw,hd); if(o) return '근처 건물('+o.name+')과 겹쳐요';
  for(var ix=-hw;ix<=hw+.01;ix+=1) for(var iz=-hd;iz<=hd+.01;iz+=1){ var q=COL.resolve(x+ix,z+iz,.25); if(Math.abs(q[0]-(x+ix))+Math.abs(q[1]-(z+iz))>.05) return '나무·물건 등 장애물이 있어요'; }
  for(var gx=-1;gx<=1;gx++){ var qq=COL.resolve(x+gx,z-hd-1.5,.3); if(Math.abs(qq[0]-(x+gx))+Math.abs(qq[1]-(z-hd-1.5))>.05) return '문 앞이 막혀 있어요'; }
  return ''; }
function place(f){ var P=T2.player(), sz=SIZES[f.size], hw=sz.hw, hd=sz.hd, off=[0,hd+5], root=BL.root(); mkPV(f);
  var ring=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x40d060,transparent:true,opacity:.35,depthWrite:false})); ring.rotation.x=-PI/2; ring.scale.set(hw*2+1.2,hd*2+3,1); root.add(ring);
  var bar=h('div','position:fixed;left:50%;bottom:70px;transform:translateX(-50%);z-index:40;background:rgba(255,248,232,.95);border-radius:14px;padding:5px 8px;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.3);display:flex;flex-direction:column;gap:6px;align-items:center;max-width:94vw'); var msg=h('div','font-weight:800;font-size:12px;text-align:center','걸어서 위치를 맞추고 ◀▶▲▼로 미세 조정'); bar.appendChild(msg);
  var pad=h('div','display:flex;gap:5px;align-items:center'); function nudge(dx,dz){ return T2.btn(dx<0?'◀':dx>0?'▶':dz>0?'▲':'▼','k',function(){ off[0]+=dx; off[1]+=dz; }); } pad.appendChild(nudge(-1,0)); pad.appendChild(nudge(0,-1)); pad.appendChild(nudge(0,1)); pad.appendChild(nudge(1,0)); bar.appendChild(pad);
  var br=h('div','display:flex;gap:6px'); var okb=T2.btn('✅ 여기에 짓기','g',function(){ if(!valid){ toast('🚫 '+why); return; } var c=designCost(f); if(!pay(c)) return; var d=mkNew({id:'my_'+(++NID),name:f.name,e:f.e,x:cx,z:cz,hw:hw,hd:hd,style:f.style,wall:f.wall,roof:f.roof,theme:f.theme,floors:f.floors,xf:f.xf.slice(),opt:f.opt,signbg:f.signbg,iw:f.iw,ifc:f.ifc}); persistNew(d,{xf:f.xf.slice()}); try{ T2.reserve(cx,cz,Math.max(hw,hd)+1.5); }catch(e){} stop(); toast('🏗️ '+f.name+' 완공! 문 앞에서 들어가 보세요'); });
  br.appendChild(okb); br.appendChild(T2.btn('🎨 설계로','k',function(){ stop(); design(f); })); br.appendChild(T2.btn('✕ 취소','k',function(){ stop(); })); bar.appendChild(br); document.body.appendChild(bar);
  var cx=0,cz=0,valid=false,why='',acc=0; PL={tick:function(dt){ cx=Math.round((P.px+off[0])*2)/2; cz=Math.round((P.pz+off[1])*2)/2; PV.position.set(cx,0,cz); ring.position.set(cx,.35,cz-1); acc-=dt; if(acc<=0){ acc=.15; why=footprintOK(cx,cz,hw,hd,null); valid=!why; ring.material.color.setHex(valid?0x40d060:0xe8453f); msg.textContent=valid?'✅ 지을 수 있어요 · 🔔 '+AX.comma(designCost(f)):'🚫 '+why; msg.style.color=valid?'#2a8a3a':'#c83a2a'; } }};
  function stop(){ killPV(); if(ring.parent) ring.parent.remove(ring); if(bar.parentNode) bar.parentNode.removeChild(bar); PL=null; } PL.stop=stop; }
/* ── 등록 ── */
var tick=0, cd=0;
G3.register('bld_edit',{ build:function(G){
  SAVE.nw.forEach(function(n){ if(!byId(n.id)){ var d=mkNew(n); if(n.gone){ d.gone=true; rebuild(d,false); } else setDoorState(d); } });
  DEFS.forEach(function(d){ if(d.interior||d.mine) return; if(SAVE.ov[d.id]){ apply(d); if(d.gone||d.closed||d.sealed||d._base&&(SAVE.ov[d.id].floors!=null||SAVE.ov[d.id].dhw||SAVE.ov[d.id].dhd||SAVE.ov[d.id].wall!=null||SAVE.ov[d.id].roof!=null||SAVE.ov[d.id].style)) rebuild(d,!!(SAVE.ov[d.id].name||SAVE.ov[d.id].theme||SAVE.ov[d.id].xf)); else if(SAVE.ov[d.id].name||SAVE.ov[d.id].xf){ rebuild(d,true); } } });
  var b=document.createElement('button'); b.id='bedBtn'; b.textContent='🏗️'; b.title='건축 관리'; b.style.cssText='position:fixed;right:10px;top:132px;width:44px;height:44px;border-radius:50%;border:none;background:rgba(255,255,255,.92);box-shadow:0 2px 8px rgba(0,0,0,.25);font-size:22px;z-index:30;display:none'; b.onclick=main; document.body.appendChild(b); this._b=b;
  var oe=window.enterRoom; if(typeof oe==='function'){ window.enterRoom=function(id){ var d=byId(id); if(d&&(d.closed||d.gone||d.sealed)){ toast('🚫 '+d.name+' — 지금은 들어갈 수 없어요'); return; } return oe.apply(this,arguments); }; }
  T2.bld.edit={stFor:stFor,FAC:FAC,open:main,manage:manage,byId:byId,save:SAVE};
}, update:function(dt,G){ var hub=G.state().MODE==='hub'; if(this._b) this._b.style.display=(hub&&!T2.anyModal()&&!PL)?'block':'none'; if(!hub){ if(PL) PL.stop(); return; } if(PL) PL.tick(dt); cd-=dt; if(cd>0) return; var P=T2.player(); for(var i=0;i<DEFS.length;i++){ var d=DEFS[i]; if(!d._door||d.gone||!(d.closed||d.sealed)) continue; if(Math.hypot(P.px-d._door.x,P.pz-d._door.z)<2.2){ toast('🚫 '+d.name+(d.sealed?' — 출입 금지 구역이에요':' — 폐쇄 중이에요')); cd=3; break; } } } });
})();
