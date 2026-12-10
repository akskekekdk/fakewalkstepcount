/* citynet.js — 🛣️ 도시 도로망: 격자형 간선(6/4차선)·이면도로(2차선) + 인도 + 중앙선/차선/갓길 표시.
 *  · 한국식 우측통행(차선은 진행 방향의 오른쪽)이며, window.ROADS2 로 traffic.js 가 NPC 차/자전거/킥보드를 달리게 한다.
 *  · 건물·물·호수·언덕에 막히면 옆으로 우회(DP)하거나 그 구간만 끊는다. 이후에 지어지는 건물은 WORLD_RESERVE 로 도로를 피한다. */
(function(){
'use strict';
if(!window.G3||!window.COL) return;
var COL=window.COL, LW=2.9, SW=1.5;
function gy(x,z){ return window.GH?window.GH(x,z):0; }
window.WORLD_RESERVE=window.WORLD_RESERVE||[];
window.ROADS2=[];
var X0=-285, X1=285, Z0=8, Z1=1048, STEP=3, OFS=1.5, NO=12;   // 우회 후보: ±18

// 도로 종류: 한쪽 차선 수 nl, 중앙분리대 반폭 med
var KIND={ L6:{nl:3,med:0.8,name:'6차선'}, L4:{nl:2,med:0.14,name:'4차선'}, L2:{nl:1,med:0.14,name:'2차선'} };
function half(k){ return k.med+k.nl*LW; }
var LINES=[];
function rh(n){ var x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); }
function wiggle(a,seed,amp){ return amp*(Math.sin(a/95+seed*2.1)*0.7+Math.sin(a/41+seed*5.3)*0.3); }
function polyOf(pts){ var out=[], i; for(i=0;i<pts.length-1;i++){ var A=pts[i], B=pts[i+1], L=Math.hypot(B[0]-A[0],B[1]-A[1]), n=Math.max(1,Math.round(L/STEP)); for(var k=(i?1:0);k<=n;k++){ var f=k/n; out.push([A[0]+(B[0]-A[0])*f, A[1]+(B[1]-A[1])*f]); } } return out; }
(function(){ var x, z, i, sd=1;
  // 격자형 이면/간선: 간격과 선형에 변화를 줌 (실제 도시처럼 휘어지고 불규칙)
  x=-255; i=0; while(x<260){ var kind=(i%2===1)?KIND.L4:KIND.L2; if(i===3) kind=KIND.L6; sd++; var amp=(kind===KIND.L2?10:22), pts=[];
    for(var a=Z0;a<=Z1;a+=20) pts.push([x+wiggle(a,sd,amp),a]); LINES.push({k:kind,P0:polyOf(pts),art:kind!==KIND.L2}); x+=70+rh(sd)*45; i++; }
  z=30; i=0; while(z<1045){ var kind2=(i%2===0)?KIND.L4:KIND.L2; sd++; var amp2=(kind2===KIND.L2?10:22), pts2=[];
    for(var a2=X0;a2<=X1;a2+=20) pts2.push([a2,z+wiggle(a2,sd,amp2)]); LINES.push({k:kind2,P0:polyOf(pts2),art:kind2!==KIND.L2}); z+=70+rh(sd+50)*45; i++; }
  // 대각선 연결로(2~4차선) — 격자 사이를 가로지름
  for(i=0;i<11;i++){ var sx=-240+rh(i*3+1)*480, sz=40+rh(i*3+2)*980, ang=(rh(i*3+3)*Math.PI), len=170+rh(i*5+9)*200, pts3=[], n3=Math.round(len/20);
    for(var q=0;q<=n3;q++){ var t=q*20, wob=wiggle(t,i+7,14); pts3.push([sx+Math.cos(ang)*t-Math.sin(ang)*wob, sz+Math.sin(ang)*t+Math.cos(ang)*wob]); }
    LINES.push({k:(i%4===0)?KIND.L4:KIND.L2,P0:polyOf(pts3)}); }
  // 순환로(링) — 호수·광장 둘레처럼
  for(i=0;i<5;i++){ var cx=-200+rh(i*7+2)*400, cz=60+rh(i*7+5)*940, R=45+rh(i*7+8)*60, ptsr=[], m=Math.round(R*2*Math.PI/18);
    for(var w=0;w<=m;w++){ var an=w/m*Math.PI*2, rr=R*(1+0.12*Math.sin(an*3+i)); ptsr.push([cx+Math.cos(an)*rr,cz+Math.sin(an)*rr]); }
    LINES.push({k:(i%3===0)?KIND.L4:KIND.L2,P0:polyOf(ptsr)}); }
})();

function bigReserved(x,z,r){ var R=window.__reserve0||[]; for(var i=0;i<R.length;i++){ var q=R[i]; if(q[2]>=4 && Math.hypot(x-q[0],z-q[1])<r+q[2]) return true; } return false; }
function solid(x,z,r){ var q=COL.resolve(x,z,r); return Math.abs(q[0]-x)+Math.abs(q[1]-z)>0.05; }
function freeAt(x,z,hw,tx,tz){
  if(COL.inWater(x,z)||solid(x,z,hw+0.3)||bigReserved(x,z,hw*0.6)) return false;
  var nx=-tz, nz=tx; if(COL.inWater(x+nx*hw,z+nz*hw)||COL.inWater(x-nx*hw,z-nz*hw)) return false;
  return true; }

var ACC=[], AH={}, AHS=10;   // 이미 확정된 도로 샘플(중복·평행 겹침 방지)
function nearAcc(x,z,d){ var cx=Math.floor(x/AHS), cz=Math.floor(z/AHS), r=Math.ceil(d/AHS); for(var i=-r;i<=r;i++) for(var j=-r;j<=r;j++){ var l=AH[(cx+i)+','+(cz+j)]; if(!l) continue; for(var k=0;k<l.length;k++) if(Math.hypot(x-l[k][0],z-l[k][1])<d) return true; } return false; }
function addAcc(P){ P.forEach(function(p){ var key=Math.floor(p[0]/AHS)+','+Math.floor(p[1]/AHS); (AH[key]||(AH[key]=[])).push(p); }); }

function planLine(L){
  var B=L.P0, n=B.length, hw=half(L.k)+0.2, S=[], i, j;
  for(i=0;i<n;i++){ var a=B[Math.max(0,i-1)], c=B[Math.min(n-1,i+1)], dx=c[0]-a[0], dz=c[1]-a[1], l=Math.hypot(dx,dz)||1, tx=dx/l, tz=dz/l, nx=-tz, nz=tx, mask=[], any=false;
    for(j=-NO;j<=NO;j++){ var off=j*OFS, x=B[i][0]+nx*off, z=B[i][1]+nz*off, ok=freeAt(x,z,hw,tx,tz);
      if(ok){ var g0=gy(x,z), g1=gy(x+tx*STEP,z+tz*STEP); if(Math.abs(g1-g0)>0.9) ok=false; }
      mask.push(ok); if(ok) any=true; }
    S.push({x:B[i][0],z:B[i][1],nx:nx,nz:nz,mask:mask,any:any}); }
  window.__cnD=window.__cnD||{runs:0,dups:0,nodp:0,samples:0,any:0}; S.forEach(function(q){ window.__cnD.samples++; if(q.any) window.__cnD.any++; });
  var pieces=[], run=[];
  for(i=0;i<=S.length;i++){ if(i<S.length&&S[i].any) run.push(i); else { if(run.length>=4) pieces.push(run); run=[]; } }
  var out=[];
  function emit(run,js,m){ var P=[], k; for(k=0;k<m;k++){ var jj=js[k], s0=S[run[k]]; if(k>0&&k<m-1){ var avg=Math.round((js[k-1]+js[k]*2+js[k+1])/4); if(s0.mask[avg]) jj=avg; }
      var off=(jj-NO)*OFS; P.push([s0.x+s0.nx*off, s0.z+s0.nz*off]); }
    if(P.length<4) return;
    var dup=0; P.forEach(function(p){ if(nearAcc(p[0],p[1],half(L.k)+3.5)) dup++; }); if(dup>P.length*0.5) return;
    addAcc(P); out.push(P); }
  pieces.forEach(function(run){ var m=run.length, cost=[], from=[], k, st=0;   // 전진 불가한 지점에서 구간을 끊고 다시 시작
    function init(k0){ cost[k0]=new Array(2*NO+1).fill(1e9); from[k0]=new Array(2*NO+1).fill(-1); for(j=0;j<=2*NO;j++) if(S[run[k0]].mask[j]) cost[k0][j]=Math.abs(j-NO)*0.3; }
    function finish(end){ var bj=-1, bc=1e9; for(j=0;j<=2*NO;j++) if(cost[end][j]<bc){ bc=cost[end][j]; bj=j; } if(bj<0) return; var len=end-st+1, js=new Array(len); js[len-1]=bj; for(var q=end;q>st;q--) js[q-st-1]=from[q][js[q-st]];
      emit(run.slice(st,end+1),js,len); }
    init(0);
    for(k=1;k<m;k++){ cost[k]=new Array(2*NO+1).fill(1e9); from[k]=new Array(2*NO+1).fill(-1); var any=false;
      for(j=0;j<=2*NO;j++){ if(!S[run[k]].mask[j]) continue; var best=1e9, bf=-1;
        for(var d=-1;d<=1;d++){ var pj=j+d; if(pj<0||pj>2*NO) continue; var c=cost[k-1][pj]; if(c>=1e9) continue; c+=Math.abs(d)*0.6+Math.abs(j-NO)*0.3; if(c<best){ best=c; bf=pj; } }
        cost[k][j]=best; from[k][j]=bf; if(best<1e9) any=true; }
      if(!any){ finish(k-1); st=k; init(k); } }
    finish(m-1); });
  return out;
}

/* ── 메시 빌더(청크별 병합) ── */
var CH=150;
function mkAcc(){ return {pos:[],idx:[]}; }
function strip(acc,P,off,hw,y,from,to){   // P 의 [from,to] 구간 리본
  var base=acc.pos.length/3, n=0;
  for(var i=from;i<=to;i++){ var a=P[Math.max(0,i-1)], b=P[Math.min(P.length-1,i+1)], dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz)||1, nx=-dz/l, nz=dx/l, cx=P[i][0]+nx*off, cz=P[i][1]+nz*off;
    var x1=cx+nx*hw, z1=cz+nz*hw, x2=cx-nx*hw, z2=cz-nz*hw;
    acc.pos.push(x1,gy(x1,z1)+y+0.105,z1, x2,gy(x2,z2)+y+0.105,z2); n++; }
  for(i=0;i<n-1;i++){ var q=base+i*2; acc.idx.push(q,q+1,q+2, q+1,q+3,q+2); } }

G3.register('citynet',{ build:function(G){
  var T=G.THREE, g=new T.Group(); g.name='citynet'; G.scene.add(g); this._g=g;
  window.__reserve0=(window.WORLD_RESERVE||[]).slice(); try{ if(window.WATERROUND) WATERROUND.compute(); }catch(e){ console.warn('[waterround]',e); }
  var M={ asp:G.mat(0x585b63,{roughness:0.95}), walk:G.mat(0xcfc9bb,{roughness:1}), curb:G.mat(0xa8a49a,{roughness:1}), yel:G.mat(0xf4d03a,{roughness:0.8}), wht:G.mat(0xeeeeee,{roughness:0.8}), med:G.mat(0x6aa860,{roughness:1}) };
  var PO={asp:-16,walk:-17,curb:-17,yel:-18,wht:-18,med:-17}; Object.keys(PO).forEach(function(k){ var m=M[k]; m.polygonOffset=true; m.polygonOffsetFactor=PO[k]; m.polygonOffsetUnits=PO[k]; });
  var chunks={};
  function acc(key,mk){ var c=chunks[key]||(chunks[key]={}); return c[mk]||(c[mk]=mkAcc()); }
  // 모든 도로의 중심 샘플 공간해시(교차로에서 차선·인도 생략용)
  var HS=10, hash={};
  var plans=[];
  LINES.sort(function(a,b){ return b.k.nl-a.k.nl; });
  LINES.forEach(function(L){ var pcs=planLine(L)||[]; pcs.forEach(function(P){ plans.push({L:L,P:P}); }); });
  /* ── 끊어진 길 이어 붙이기: 막다른 끝(물가·맵 가장자리 제외)을 A* 로 가까운 도로에 연결, 못 잇는 짧은 토막은 제거 ── */
  (function heal(){
    function Heap(){ this.a=[]; } Heap.prototype.push=function(v){ var a=this.a,i=a.length; a.push(v); while(i>0){ var p=(i-1)>>1; if(a[p][0]<=a[i][0]) break; var t=a[p]; a[p]=a[i]; a[i]=t; i=p; } }; Heap.prototype.pop=function(){ var a=this.a, top=a[0], last=a.pop(); if(a.length){ a[0]=last; var i=0,n=a.length; for(;;){ var l=i*2+1,r=l+1,m=i; if(l<n&&a[l][0]<a[m][0]) m=l; if(r<n&&a[r][0]<a[m][0]) m=r; if(m===i) break; var t=a[m]; a[m]=a[i]; a[i]=t; i=m; } } return top; }; Heap.prototype.size=function(){ return this.a.length; };
    var CELL=3, LC={k:KIND.L2}, HW=half(KIND.L2)+0.3, HS2=12, H2={};
    function rebuildHash(){ H2={}; plans.forEach(function(pl,pi){ pl.P.forEach(function(p,si){ var key=Math.floor(p[0]/HS2)+','+Math.floor(p[1]/HS2); (H2[key]||(H2[key]=[])).push([p[0],p[1],pi,si,half(pl.L.k)]); }); }); }
    function nearRoad(x,z,pi,skipEnd,P){ var cx=Math.floor(x/HS2), cz=Math.floor(z/HS2), best=null;
      for(var i=-2;i<=2;i++) for(var j=-2;j<=2;j++){ var l=H2[(cx+i)+','+(cz+j)]; if(!l) continue; for(var k=0;k<l.length;k++){ var q=l[k]; if(q[2]===pi && Math.abs(q[3]-skipEnd)<12) continue; var d=Math.hypot(x-q[0],z-q[1]); if(d<q[4]+2.5 && (!best||d<best[0])) best=[d,q]; } }
      return best; }
    function pass(x,z){ if(COL.inWater(x,z)||COL.inWater(x+3,z)||COL.inWater(x-3,z)||COL.inWater(x,z+3)||COL.inWater(x,z-3)) return false; if(solid(x,z,HW)) return false; if(bigReserved(x,z,2)) return false; if(Math.abs(gy(x+CELL,z)-gy(x,z))>0.9||Math.abs(gy(x,z+CELL)-gy(x,z))>0.9) return false; return true; }
    function astar(sx,sz,pi,skipEnd){ var open=new Heap(), came={}, g={}, closed={}, N=0;
      function key(ix,iz){ return ix+','+iz; } var six=Math.round(sx/CELL), siz=Math.round(sz/CELL), sk=key(six,siz); g[sk]=0; open.push([0,six,siz]); came[sk]=null;
      var cache={}; function ok(ix,iz){ var k=key(ix,iz); if(cache[k]===undefined) cache[k]=pass(ix*CELL,iz*CELL); return cache[k]; }
      while(open.size()&&N<3500){ var cur=open.pop(), ck=key(cur[1],cur[2]); if(closed[ck]) continue; closed[ck]=1; N++;
        var cx=cur[1]*CELL, cz=cur[2]*CELL; if(N>8){ var nr=nearRoad(cx,cz,pi,skipEnd); if(nr){ var path=[], k=ck; while(k){ var ps=k.split(','); path.push([+ps[0]*CELL,+ps[1]*CELL]); k=came[k]; } path.reverse(); path.push([nr[1][0],nr[1][1]]); return path; } }
        if(g[ck]>40) continue;
        for(var dx=-1;dx<=1;dx++) for(var dz=-1;dz<=1;dz++){ if(!dx&&!dz) continue; var nx=cur[1]+dx, nz=cur[2]+dz, nk=key(nx,nz); if(closed[nk]) continue; if(!(nx===six&&nz===siz)&&!ok(nx,nz)) continue; var ng=g[ck]+(dx&&dz?1.41:1); if(g[nk]===undefined||ng<g[nk]){ g[nk]=ng; came[nk]=ck; open.push([ng,nx,nz]); } } }
      return null; }
    function smooth(path){ var P=path.map(function(q){ return q.slice(); }); for(var it=0;it<3;it++) for(var i=1;i<P.length-1;i++){ P[i]=[(P[i-1][0]+P[i][0]*2+P[i+1][0])/4,(P[i-1][1]+P[i][1]*2+P[i+1][1])/4]; } return P; }
    for(var round=0;round<3;round++){ rebuildHash(); var added=0, drop=[];
      plans.forEach(function(pl,pi){ var P=pl.P; [0,P.length-1].forEach(function(ei){ var q=P[ei], q2=P[ei===0?Math.min(2,P.length-1):Math.max(0,P.length-3)]; var dx=q[0]-q2[0], dz=q[1]-q2[1], l=Math.hypot(dx,dz)||1; dx/=l; dz/=l;
          if(nearRoad(q[0],q[1],pi,ei,P)) return; var edge=Math.abs(q[0])>278||q[1]<12||q[1]>1042; if(edge) return; for(var d=2;d<=14;d+=3) if(COL.inWater(q[0]+dx*d,q[1]+dz*d)) return;
          var path=astar(q[0],q[1],pi,ei); if(path&&path.length>=2){ var sm=smooth([q].concat(path.slice(1))); var dense=[]; for(var i=0;i<sm.length-1;i++){ var a=sm[i], b2=sm[i+1], n=Math.max(1,Math.round(Math.hypot(b2[0]-a[0],b2[1]-a[1])/3)); for(var k=0;k<n;k++){ var f=k/n; dense.push([a[0]+(b2[0]-a[0])*f,a[1]+(b2[1]-a[1])*f]); } } dense.push(sm[sm.length-1]); if(dense.length>=3){ plans.push({L:LC,P:dense}); added++; } }
          else if(P.length*3<70) drop.push(pi); }); });
      drop.forEach(function(pi){ if(plans[pi]) plans[pi]=null; }); plans=plans.filter(Boolean);
      window.__cnHeal=(window.__cnHeal||[]); window.__cnHeal.push([round,added,drop.length]); if(!added&&!drop.length) break; }
    /* 서로 떨어진 도로망(성분)을 이어 붙이기: 작은 성분에서 다른 성분 쪽으로 A* */
    function comps(){ rebuildHash(); var n=plans.length, par=[]; for(var i=0;i<n;i++) par.push(i); function f(a){ while(par[a]!==a){ par[a]=par[par[a]]; a=par[a]; } return a; }
      plans.forEach(function(pl,pi){ pl.P.forEach(function(q){ var cx=Math.floor(q[0]/HS2), cz=Math.floor(q[1]/HS2); for(var a=-1;a<=1;a++) for(var c=-1;c<=1;c++){ var l=H2[(cx+a)+','+(cz+c)]; if(!l) continue; for(var k=0;k<l.length;k++){ var o=l[k]; if(o[2]!==pi&&Math.hypot(q[0]-o[0],q[1]-o[1])<half(pl.L.k)+o[4]+1.5) par[f(pi)]=f(o[2]); } } }); });
      var id=plans.map(function(_,pi){ return f(pi); }), len={}; plans.forEach(function(pl,pi){ len[id[pi]]=(len[id[pi]]||0)+pl.P.length*3; }); return {id:id,len:len}; }
    function astar2(sx,sz,myComp,C){ var open=new Heap(), came={}, g={}, closed={}, N=0; function key(ix,iz){ return ix+','+iz; }
      var six=Math.round(sx/CELL), siz=Math.round(sz/CELL), sk=key(six,siz); g[sk]=0; open.push([0,six,siz]); came[sk]=null; var cache={}; function ok(ix,iz){ var k=key(ix,iz); if(cache[k]===undefined) cache[k]=pass(ix*CELL,iz*CELL); return cache[k]; }
      function hit(x,z){ var cx=Math.floor(x/HS2), cz=Math.floor(z/HS2); for(var i=-2;i<=2;i++) for(var j=-2;j<=2;j++){ var l=H2[(cx+i)+','+(cz+j)]; if(!l) continue; for(var k=0;k<l.length;k++){ var q=l[k]; if(C.id[q[2]]!==myComp&&Math.hypot(x-q[0],z-q[1])<q[4]+2.5) return q; } } return null; }
      while(open.size()&&N<4500){ var cur=open.pop(), ck=key(cur[1],cur[2]); if(closed[ck]) continue; closed[ck]=1; N++;
        var h=hit(cur[1]*CELL,cur[2]*CELL); if(h){ var path=[], k=ck; while(k){ var ps=k.split(','); path.push([+ps[0]*CELL,+ps[1]*CELL]); k=came[k]; } path.reverse(); path.push([h[0],h[1]]); return path; }
        if(g[ck]>70) continue;
        for(var dx=-1;dx<=1;dx++) for(var dz=-1;dz<=1;dz++){ if(!dx&&!dz) continue; var nx=cur[1]+dx, nz=cur[2]+dz, nk=key(nx,nz); if(closed[nk]) continue; if(!(nx===six&&nz===siz)&&!ok(nx,nz)) continue; var ng=g[ck]+(dx&&dz?1.41:1); if(g[nk]===undefined||ng<g[nk]){ g[nk]=ng; came[nk]=ck; open.push([ng,nx,nz]); } } }
      return null; }
    var tried={}; for(var r2=0;r2<5;r2++){ var C=comps(), made=0, order=Object.keys(C.len).sort(function(a,b){ return C.len[a]-C.len[b]; });
      order.forEach(function(cid){ if(tried[cid+'_'+C.len[cid]]) return; tried[cid+'_'+C.len[cid]]=1; var members=[]; plans.forEach(function(pl,pi){ if(String(C.id[pi])===cid) members.push(pl); });
        var cand=[]; members.forEach(function(pl){ var P=pl.P; cand.push(P[0],P[P.length-1]); if(P.length>14) cand.push(P[Math.floor(P.length/2)]); });
        cand=cand.slice(0,8);
        for(var ci=0;ci<cand.length;ci++){ var q=cand[ci]; var path=astar2(q[0],q[1],+cid,C); if(path&&path.length>=2){ var sm=smooth([q].concat(path.slice(1))), dense=[]; for(var i2=0;i2<sm.length-1;i2++){ var a=sm[i2], b2=sm[i2+1], n=Math.max(1,Math.round(Math.hypot(b2[0]-a[0],b2[1]-a[1])/3)); for(var k=0;k<n;k++){ var f2=k/n; dense.push([a[0]+(b2[0]-a[0])*f2,a[1]+(b2[1]-a[1])*f2]); } } dense.push(sm[sm.length-1]); if(dense.length>=3){ plans.push({L:LC,P:dense}); made++; break; } } } });
      window.__cnHeal.push(['comp',r2,made]); if(!made) break; }
    { var C2=comps(); var before=plans.length; plans=plans.filter(function(pl,pi){ return C2.len[C2.id[pi]]>=250; }); window.__cnHeal.push(['prune',before-plans.length]); }
  })();
  plans.forEach(function(pl){ pl.P.forEach(function(p){ var key=Math.floor(p[0]/HS)+','+Math.floor(p[1]/HS); (hash[key]||(hash[key]=[])).push([p[0],p[1],pl.L]); }); });
  function nearOther(x,z,L,pad){ var cx=Math.floor(x/HS), cz=Math.floor(z/HS);
    for(var i=-1;i<=1;i++) for(var j=-1;j<=1;j++){ var l=hash[(cx+i)+','+(cz+j)]; if(!l) continue; for(var k=0;k<l.length;k++){ var q=l[k]; if(q[2]===L) continue; if(Math.hypot(x-q[0],z-q[1])<half(q[2].k)+pad) return true; } }
    return false; }
  var nRes=0, len=0;
  plans.forEach(function(pl){ var L=pl.L, P=pl.P, k=L.k, W=half(k), n=P.length, SUB=20;
    // 렌더: 20샘플씩 끊어 청크에 배치
    for(var s=0;s<n-1;s+=SUB){ var e=Math.min(n-1,s+SUB), key=Math.floor(P[s][0]/CH)+','+Math.floor(P[s][1]/CH);
      strip(acc(key,'asp'),P,0,W,0.045,s,e);
      // 인도(교차로에서는 끊음)
      for(var side=-1;side<=1;side+=2){ var a0=-1; for(var i=s;i<=e;i++){ var ok=!nearOther(P[i][0],P[i][1],L,SW+1.0); if(ok&&a0<0) a0=i; if((!ok||i===e)&&a0>=0){ var b0=ok?i:i-1; if(b0>a0){ strip(acc(key,'walk'),P,side*(W+SW/2),SW/2,0.07,a0,b0); strip(acc(key,'curb'),P,side*(W+0.06),0.07,0.075,a0,b0); } a0=-1; } } }
      // 가장자리 실선
      strip(acc(key,'wht'),P,W-0.3,0.07,0.058,s,e); strip(acc(key,'wht'),P,-W+0.3,0.07,0.058,s,e);
      // 중앙: 분리대/이중 황색선, 차선 점선
      var runs=[]; var r0=-1; for(i=s;i<=e;i++){ var ok2=!nearOther(P[i][0],P[i][1],L,half(k)*0+1.2+0); var okc=!nearOther(P[i][0],P[i][1],L,0.9); if(okc&&r0<0) r0=i; if((!okc||i===e)&&r0>=0){ var b1=okc?i:i-1; if(b1>r0) runs.push([r0,b1]); r0=-1; } }
      runs.forEach(function(rr){ if(k.med>0.5) strip(acc(key,'med'),P,0,k.med,0.07,rr[0],rr[1]);
        else { strip(acc(key,'yel'),P,0.14,0.05,0.062,rr[0],rr[1]); strip(acc(key,'yel'),P,-0.14,0.05,0.062,rr[0],rr[1]); }
        for(var ln=1;ln<k.nl;ln++){ for(var d=-1;d<=1;d+=2){ var off=d*(k.med+ln*LW); for(var q=rr[0];q+1<=rr[1];q+=3){ strip(acc(key,'wht'),P,off,0.05,0.062,q,Math.min(rr[1],q+1)); } } } });
    }
    // 예약(이후 건물이 도로를 피하도록) + 교통 경로
    var acc2=0, prev=null; for(var ii=0;ii<n;ii++){ if(!prev||Math.hypot(P[ii][0]-prev[0],P[ii][1]-prev[1])>=4){ WORLD_RESERVE.push([P[ii][0],P[ii][1],W+SW+0.6]); prev=P[ii]; nRes++; } if(ii) len+=Math.hypot(P[ii][0]-P[ii-1][0],P[ii][1]-P[ii-1][1]); }
    window.ROADS2.push({w:W*2,nl:k.nl,med:k.med,lw:LW,pts:P});
  });
  Object.keys(chunks).forEach(function(key){ var c=chunks[key]; Object.keys(c).forEach(function(mk){ var A=c[mk]; if(!A.idx.length) return; var geo=new T.BufferGeometry(); geo.setAttribute('position',new T.Float32BufferAttribute(A.pos,3)); geo.setIndex(A.idx); geo.computeVertexNormals();
    var mat=M[mk]; var mesh=new T.Mesh(geo,mat); mesh.material.side=T.DoubleSide; mesh.name='cn_'+mk; g.add(mesh); }); });
  // 도로 위에 놓인(충돌 없는) 소품 치우기: 도로 폭 안에 들어온 detail 소품을 접어 없앤다
  try{ if(window.DETAIL_CLEAR){ var RH={}, RS=window.WORLD_RESERVE||[], R0=(window.__reserve0||[]).length;
      for(var ri=R0;ri<RS.length;ri++){ var q=RS[ri], kk=Math.floor(q[0]/8)+','+Math.floor(q[1]/8); (RH[kk]||(RH[kk]=[])).push(q); }
      window.__propsCleared=window.DETAIL_CLEAR(function(x,z,r){ var cx=Math.floor(x/8), cz=Math.floor(z/8);
        for(var a=-1;a<=1;a++) for(var b=-1;b<=1;b++){ var l=RH[(cx+a)+','+(cz+b)]; if(!l) continue; for(var i=0;i<l.length;i++){ var q=l[i]; if(Math.hypot(q[0]-x,q[1]-z)<q[2]-1.0+r) return true; } } return false; }); } }catch(e){ console.warn('[citynet] props',e); }
  window.__citynet={pieces:plans.length,len:Math.round(len),reserve:nRes};
}, update:function(dt,G){ if(this._g) this._g.visible=G.state().MODE==='hub'; } });
})();
