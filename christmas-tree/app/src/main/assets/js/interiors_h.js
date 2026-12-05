/* interiors_h.js — 실내 디오라마 H: nmstall1..24 / bus / taxi1,2 / skkutrain / srt / booth1..6 / cabin_cj. 치비 NPC/동물 키트 자체 포함. 방당 메시 ≤ 400. */
(function(){
'use strict';
var R=(window.ROOM_BUILDERS=window.ROOM_BUILDERS||{});
var T=window.THREE, G=null, PI=Math.PI;
var GC={}, MC={};
var FONT='"Noto Sans KR","Noto Sans CJK KR","Noto Sans CJK TC","Noto Sans TC","Apple SD Gothic Neo","Malgun Gothic","Microsoft JhengHei","PingFang TC",system-ui,sans-serif';

/* ───────── 기본 도우미 ───────── */
function gc(k,f){return GC[k]||(GC[k]=f());}
function SPH(r){return gc('s'+r,function(){return new T.SphereGeometry(r,14,10);});}
function BOX(w,h,d){return gc('b'+w+'_'+h+'_'+d,function(){return new T.BoxGeometry(w,h,d);});}
function CYL(a,b,h,s){s=s||14;return gc('c'+a+'_'+b+'_'+h+'_'+s,function(){return new T.CylinderGeometry(a,b,h,s);});}
function CONE(r,h){return gc('n'+r+'_'+h,function(){return new T.ConeGeometry(r,h,10);});}
function TOR(r,t,a){return gc('t'+r+'_'+t+'_'+a,function(){return new T.TorusGeometry(r,t,6,16,a);});}
function MAT(c,o){var k=c+'|'+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=G.mat(c,o||{}));}
function EMI(c,e,i){var k='E'+c+'|'+e+'|'+i;if(MC[k])return MC[k];var m=G.mat(c,{roughness:.6});m.emissive=new T.Color(e);m.emissiveIntensity=i;return (MC[k]=m);}
function M(g,m,p,x,y,z){var o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);if(p)p.add(o);return o;}
function bx(p,w,h,d,c,x,y,z,o){return M(BOX(w,h,d),MAT(c,o),p,x,y,z);}
function cy(p,a,b,h,c,x,y,z,o,s){return M(CYL(a,b,h,s),MAT(c,o),p,x,y,z);}
function sp(p,r,c,x,y,z,sx,sy,sz,o){var m=M(SPH(r),MAT(c,o),p,x,y,z);if(sx)m.scale.set(sx,sy,sz);return m;}
function eb(p,w,h,d,c,e,i,x,y,z){return M(BOX(w,h,d),EMI(c,e,i),p,x,y,z);}
function es(p,r,c,e,i,x,y,z,sx,sy,sz){var m=M(SPH(r),EMI(c,e,i),p,x,y,z);if(sx)m.scale.set(sx,sy,sz);return m;}
function grp(p,x,y,z,ry){var g=new T.Group();g.position.set(x||0,y||0,z||0);if(ry)g.rotation.y=ry;if(p)p.add(g);return g;}
function turn(a,b,k){var d=((b-a+PI)%(2*PI)+2*PI)%(2*PI)-PI;return a+d*Math.min(1,k);}
function light(g,c,i,x,y,z,d){var l=new T.PointLight(c,i,d||9,1.5);l.position.set(x,y,z);g.add(l);return l;}

/* 캔버스 텍스처 */
function CV(w,h,draw){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');draw(x,w,h);
  var t=new T.CanvasTexture(c);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;t.anisotropy=4;return {c:c,x:x,t:t,w:w,h:h,d:draw};}
function RD(o){o.d(o.x,o.w,o.h);o.t.needsUpdate=true;}
function TM(t,glow,tr){var m=new T.MeshStandardMaterial({map:t,roughness:.85,side:T.DoubleSide,transparent:!!tr});
  if(glow){m.emissive=new T.Color(0xffffff);m.emissiveMap=t;m.emissiveIntensity=glow;}return G.curveMat(m);}
function PL(p,tex,w,h,x,y,z,ry,glow,tr){var m=M(new T.PlaneGeometry(w,h),TM(tex.t||tex,glow,tr),p,x,y,z);if(ry)m.rotation.y=ry;return m;}
/* 간판 텍스처: lines=[[text,sizeFrac,color,weight],...] */
function SIGN(w,h,lines,o){o=o||{};return CV(w,h,function(x,W,H){
  x.fillStyle=o.bg||'#222';x.fillRect(0,0,W,H);
  if(o.bd){x.strokeStyle=o.bd;x.lineWidth=o.bw||8;x.strokeRect((o.bw||8)/2,(o.bw||8)/2,W-(o.bw||8),H-(o.bw||8));}
  x.textAlign='center';x.textBaseline='middle';
  var n=lines.length,tot=0,i;for(i=0;i<n;i++)tot+=lines[i][1];
  var y=H*(.5-(o.shift||0))-tot*H/2+0;y=(H-tot*H*1.18)/2;
  for(i=0;i<n;i++){var L=lines[i],s=L[1]*H;y+=s*.59;x.font=(L[3]||'700')+' '+s+'px '+FONT;
    if(o.neon){x.shadowColor=L[2];x.shadowBlur=s*.35;}x.fillStyle=L[2];x.fillText(L[0],W/2,y,W*.94);x.shadowBlur=0;y+=s*.59;}
});}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
function ginkgo(x,cx,cy,s,col){x.fillStyle=col;x.beginPath();x.moveTo(cx,cy+s);x.lineTo(cx-1.1*s,cy-.2*s);
  x.quadraticCurveTo(cx-.6*s,cy-.95*s,cx-.05*s,cy-.55*s);x.lineTo(cx,cy-.42*s);x.lineTo(cx+.05*s,cy-.55*s);
  x.quadraticCurveTo(cx+.6*s,cy-.95*s,cx+1.1*s,cy-.2*s);x.closePath();x.fill();}
function stripeTex(c1,c2){return CV(128,32,function(x,W,H){for(var i=0;i<8;i++){x.fillStyle=i%2?c2:c1;x.fillRect(i*16,0,16,H);}});}

/* 액터(애니메이션) 큐 */
function rig(g){var acts=[],t=0;g.userData.update=function(dt){t+=Math.min(dt||.016,.05);for(var i=0;i<acts.length;i++)acts[i](t,Math.min(dt||.016,.05));};
  return function(f){acts.push(f);};}

/* ───────── 치비 사람 ───────── */
function person(o){
  o=o||{};var g=new T.Group(),P={legs:[],arms:[]};g.userData.P=P;
  var skin=o.skin||0xf4d3b5,top=o.top||0x8fb0d8,bot=o.bot||0x5d6b86,hair=o.hair||0x4b3828,shoe=o.shoe||0x6b5646;
  [-1,1].forEach(function(s){var l=grp(g,s*.07,.25,0);cy(l,.062,.056,.23,bot,0,-.12,0,0,8);sp(l,.072,shoe,0,-.235,.03,1,.62,1.5);P.legs.push(l);});
  var up=P.up=grp(g,0,0,0);
  cy(up,.115,.15,.3,top,0,.4,0,0,12);
  sp(up,.15,top,0,.53,0,1,.38,.9);
  [-1,1].forEach(function(s){var a=grp(up,s*.178,.53,0);a.rotation.z=s*.09;cy(a,.047,.041,.22,top,0,-.11,0,0,8);sp(a,.045,skin,0,-.235,0);P.arms.push(a);});
  var h=P.head=grp(up,0,.73,0);
  sp(h,.21,skin,0,0,0,1,.96,1);
  [-1,1].forEach(function(s){sp(h,.027,0x2d2420,s*.075,-.005,.19,1,1.15,.5);sp(h,.034,0xff9d98,s*.125,-.058,.165,1,.7,.4,{roughness:1});});
  var m=M(TOR(.04,.009,PI),MAT(0x8a3f3a),h,0,-.045,.198);m.rotation.z=PI;
  var hs=o.hs||'short';
  if(hs!=='bald'){M(gc('cap',function(){return new T.SphereGeometry(.228,14,8,0,PI*2,0,PI*.47);}),MAT(hair),h,0,.035,-.012);}
  if(hs==='long')sp(h,.2,hair,0,-.09,-.1,1.05,1.45,.75);
  if(hs==='bun')sp(h,.085,hair,0,.22,-.03);
  if(hs==='twin'){sp(h,.07,hair,-.2,-.03,-.03,.7,1.5,.7);sp(h,.07,hair,.2,-.03,-.03,.7,1.5,.7);}
  if(hs==='gray'){}
  if(o.hat==='chef'){cy(h,.13,.15,.14,0xffffff,0,.26,0);sp(h,.15,0xffffff,0,.34,0,1,.7,1);}
  if(o.hat==='gat'){cy(h,.12,.1,.13,0x1c1c20,0,.27,0);cy(h,.21,.21,.012,0x1c1c20,0,.205,0);}
  if(o.hat==='grad'){bx(h,.42,.025,.42,0x1d1d2c,0,.27,0);cy(h,.12,.12,.07,0x1d1d2c,0,.225,0);bx(h,.02,.12,.02,0xe8c050,.18,.2,.18);}
  if(o.hat==='cap'){M(gc('cap2',function(){return new T.SphereGeometry(.232,14,8,0,PI*2,0,PI*.5);}),MAT(o.hatc||0x2f5fa8),h,0,.03,-.01);bx(h,.2,.02,.15,o.hatc||0x2f5fa8,0,.04,.24);}
  if(o.glasses){[-1,1].forEach(function(s){M(TOR(.05,.008,PI*2),MAT(0x2a2a2a),h,s*.075,-.005,.2);});bx(h,.04,.01,.01,0x2a2a2a,0,0,.205);}
  if(o.apron)bx(up,.22,.25,.03,o.apron,0,.38,.14);
  if(o.pack)bx(up,.24,.28,.1,o.pack,0,.42,-.16);
  if(o.lan){bx(up,.014,.2,.01,o.lan,0,.43,.155);bx(up,.07,.09,.012,0xffffff,0,.31,.16);}
  if(o.bow){bx(up,.05,.04,.02,0xc03a3a,-.035,.57,.15);bx(up,.05,.04,.02,0xc03a3a,.035,.57,.15);}
  if(o.scarf)cy(up,.13,.13,.05,o.scarf,0,.6,0);
  if(o.sash)bx(up,.3,.04,.3,o.sash,0,.34,0);
  if(o.s)g.scale.setScalar(o.s);
  return g;
}
function idleP(P,t,ph,sit){ph=ph||0;P.up.position.y=Math.sin(t*2.2+ph)*.006;P.head.rotation.z=Math.sin(t*.9+ph)*.06;P.head.rotation.y=Math.sin(t*.5+ph)*.18;
  if(!sit){P.legs[0].rotation.x=P.legs[1].rotation.x=0;}
  P.arms[0].rotation.x=Math.sin(t*1.5+ph)*.04;P.arms[1].rotation.x=-Math.sin(t*1.5+ph)*.04;}
function walkP(P,t,v){var s=Math.sin(t*v*7);P.legs[0].rotation.x=s*.7;P.legs[1].rotation.x=-s*.7;P.arms[0].rotation.x=-s*.55;P.arms[1].rotation.x=s*.55;P.up.position.y=Math.abs(s)*.02;P.head.rotation.y=0;P.head.rotation.z=0;}
function sitP(g,seatY){var P=g.userData.P;P.legs[0].rotation.x=P.legs[1].rotation.x=-PI*.48;g.position.y=seatY-.25;}

/* ───────── 치비 동물 ───────── */
function dog(o){
  o=o||{};var c=o.c||0xdca565,c2=o.c2||0xf6e6c8,ear=o.ear||0xb87b43;
  var g=new T.Group(),A={legs:[]};g.userData.A=A;
  var r=A.rig=grp(g,0,.2,0);
  sp(r,.15,c,0,.04,.14,.85,.78,1.5);
  sp(r,.1,c2,0,-.02,.24,.8,.7,.9);
  var hd=A.head=grp(r,0,.17,.38);
  sp(hd,.135,c,0,0,0);sp(hd,.065,c2,0,-.04,.11,1,.85,1.05);sp(hd,.024,0x2a2020,0,-.012,.18);
  [-1,1].forEach(function(s){sp(hd,.02,0x2a2020,s*.055,.035,.115);var e=sp(hd,.06,ear,s*.115,.05,-.02,.45,1,.7);e.rotation.z=s*.35;A.ear=e;});
  var tg=A.tail=grp(r,0,.1,-.1);tg.rotation.x=-.6;sp(tg,.04,c,0,.05,-.02,.6,1.6,.6);
  [[-.07,.27],[.07,.27],[-.07,.02],[.07,.02]].forEach(function(p,i){var l=grp(r,p[0],0,p[1]);cy(l,.04,.034,.2,i<2?c:c2,0,-.1,0,0,8);sp(l,.045,c2,0,-.2,.015,1,.6,1.3);A.legs.push(l);});
  if(o.harness){cy(r,.155,.155,.06,o.harness,0,.05,.2,0,12);}
  if(o.s)g.scale.setScalar(o.s);return g;
}
function sitDog(g){var A=g.userData.A;A.rig.rotation.x=-.75;A.rig.position.y=.13;A.legs[0].rotation.x=A.legs[1].rotation.x=.75;A.legs[0].scale.y=A.legs[1].scale.y=1.5;A.legs[2].scale.y=A.legs[3].scale.y=.35;A.sit=true;}
function walkA(A,t,v){var s=Math.sin(t*v*9);A.legs[0].rotation.x=s*.6;A.legs[3].rotation.x=s*.6;A.legs[1].rotation.x=-s*.6;A.legs[2].rotation.x=-s*.6;A.rig.position.y=.2+Math.abs(s)*.012;if(A.tail)A.tail.rotation.y=Math.sin(t*9)*.5;}
function standA(A,t){for(var i=0;i<4;i++)A.legs[i].rotation.x=0;A.rig.position.y=.2;if(A.tail)A.tail.rotation.y=Math.sin(t*6)*.45;}

function cat(o){
  o=o||{};var c=o.c||0xe9a45d,c2=o.c2||0xfbeed9,dk=o.dk||0xc27b3a;
  var g=new T.Group(),A={legs:[]};g.userData.A=A;
  var r=A.rig=grp(g,0,.14,0);
  A.body=sp(r,.11,c,0,.03,.1,.85,.8,1.55);
  [-.04,0,.04].forEach(function(z){sp(r,.035,dk,0,.1,.1+z*2,1.4,.3,.6);});
  var hd=A.head=grp(r,0,.13,.27);
  sp(hd,.1,c,0,0,0,1.05,.95,1);sp(hd,.045,c2,0,-.035,.075,1.1,.7,.8);sp(hd,.016,0xe58a8a,0,-.012,.115);
  [-1,1].forEach(function(s){var e=M(CONE(.045,.085),MAT(c),hd,s*.062,.1,-.01);e.rotation.z=-s*.22;
    sp(hd,.017,o.eye||0x3b6a30,s*.045,.02,.088,1,A.closed?.2:1.2,.5);});
  var tg=A.tail=grp(r,0,.05,-.1);tg.rotation.x=-.4;
  sp(tg,.03,c,0,.0,-.04);var t2=grp(tg,0,0,-.05);sp(t2,.03,c,0,.04,-.03);var t3=grp(t2,0,.05,-.03);sp(t3,.028,dk,0,.04,-.01);A.tail2=t2;A.tail3=t3;
  [[-.06,.2],[.06,.2],[-.06,.0],[.06,.0]].forEach(function(p){var l=grp(r,p[0],0,p[1]);cy(l,.03,.027,.14,c,0,-.07,0,0,8);sp(l,.035,c2,0,-.14,.012,1,.6,1.3);A.legs.push(l);});
  if(o.s)g.scale.setScalar(o.s);return g;
}
function loafCat(g){var A=g.userData.A;A.legs.forEach(function(l){l.visible=false;});A.rig.position.y=.05;A.head.position.set(0,.09,.24);A.body.scale.set(1,.9,1.35);A.loaf=true;}
function catIdle(A,t,ph){ph=ph||0;if(A.loaf){var b=1+Math.sin(t*1.8+ph)*.03;A.body.scale.y=.9*b;}
  A.tail.rotation.y=Math.sin(t*1.6+ph)*.5;A.tail2.rotation.y=Math.sin(t*1.6+ph-.8)*.6;A.tail3.rotation.y=Math.sin(t*1.6+ph-1.6)*.6;A.head.rotation.y=Math.sin(t*.4+ph)*.25;}

function pigeon(){
  var g=new T.Group(),A={legs:[]};g.userData.A=A;
  var r=A.rig=grp(g,0,.07,0);
  sp(r,.08,0x9aa0ae,0,.04,0,.95,.9,1.35);sp(r,.055,0x7a88b8,0,.09,.07,1,.9,1);
  var h=A.head=grp(r,0,.14,.1);sp(h,.045,0xa7adbb,0,0,0);M(CONE(.014,.04),MAT(0xe8a24a),h,0,-.006,.06).rotation.x=PI/2;sp(h,.01,0x20202a,.028,.012,.032);sp(h,.01,0x20202a,-.028,.012,.032);
  [-1,1].forEach(function(s){var w=sp(r,.06,0x858c9c,s*.075,.05,-.01,.35,.8,1.4);w.rotation.z=s*.2;});
  bx(r,.05,.015,.08,0x6e7484,0,.035,-.12);
  [-1,1].forEach(function(s){var l=grp(r,s*.03,-.0,0);cy(l,.008,.008,.07,0xe08a5a,0,-.035,0,0,5);bx(l,.04,.008,.05,0xe08a5a,0,-.07,.012);A.legs.push(l);});
  return g;
}
function robot(){
  var g=new T.Group(),A={};g.userData.A=A;
  cy(g,.12,.13,.06,0x4a4f5e,0,.05,0,0,14);
  var b=A.body=grp(g,0,0,0);
  cy(b,.15,.19,.3,0xf3f5f7,0,.24,0,0,16);cy(b,.16,.16,.025,0xe6354a,0,.18,0,0,16);
  eb(b,.09,.07,.02,0xe6354a,0xff3045,.8,0,.32,.175);
  var h=A.head=grp(b,0,.52,0);sp(h,.17,0xf3f5f7,0,0,0,1.12,.92,1);sp(h,.14,0x1f2b45,0,0,.07,1,.78,.62);
  A.eyes=[-1,1].map(function(s){return es(h,.028,0x66e8ff,0x66e8ff,1.4,s*.058,.015,.15,1,1.2,.5);});
  var m=M(TOR(.04,.009,PI),EMI(0x66e8ff,0x66e8ff,1.2),h,0,-.02,.148);m.rotation.z=PI;
  [-1,1].forEach(function(s){sp(h,.03,0xffb3c0,s*.11,-.03,.12,1,.7,.4);});
  cy(h,.008,.008,.12,0xaab,0,.2,0,0,6);es(h,.025,0xe6354a,0xff3045,1,0,.27,0);
  A.arms=[-1,1].map(function(s){var a=grp(b,s*.2,.33,0);a.rotation.z=s*.25;cy(a,.032,.028,.16,0xf3f5f7,0,-.08,0,0,8);sp(a,.04,0xe6354a,0,-.17,0);return a;});
  return g;
}

/* 걷기 컨트롤러 pts: [x,z,wait,faceY,fn(P,t,dt)] */
function walker(g,pts,v,kind){
  var i=1%pts.length,arr=false,w=0;g.position.x=pts[0][0];g.position.z=pts[0][1];
  return function(t,dt){var p=pts[i],dx=p[0]-g.position.x,dz=p[1]-g.position.z,d=Math.hypot(dx,dz),st=v*dt;
    var P=g.userData.P,A=g.userData.A;
    if(d>0.03){arr=false;g.rotation.y=turn(g.rotation.y,Math.atan2(dx,dz),dt*9);
      if(d<st){g.position.x=p[0];g.position.z=p[1];}else{g.position.x+=dx/d*st;g.position.z+=dz/d*st;}
      if(P)walkP(P,t,v);else if(A)walkA(A,t,v);
    }else{if(!arr){arr=true;w=p[2]||0;}
      if(p[3]!==undefined)g.rotation.y=turn(g.rotation.y,p[3],dt*7);
      if(P)idleP(P,t,i);else if(A)standA(A,t);
      if(p[4])p[4](P||A,t,dt);
      w-=dt;if(w<=0){i=(i+1)%pts.length;arr=false;}}
  };
}

/* 공통 소품 */
function arch(p,z,col,r,h,y){var m=M(gc('arch'+r,function(){return new T.TorusGeometry(r,.035,6,32,PI);}),MAT(col),p,0,y||2.88,z);m.scale.y=h/r;return m;}
function puffs(add,p,x,y,z,n,col,h,spd,r){var ms=[],m=MAT(col,{roughness:1,transparent:true,opacity:.55});
  for(var i=0;i<n;i++)ms.push(M(SPH(r||.05),m,p,x,y,z));
  add(function(t){for(var i=0;i<n;i++){var ph=(t*(spd||.5)+i/n)%1,k=Math.sin(ph*PI);ms[i].position.set(x+Math.sin(t*2+i*2.3)*.03,y+ph*h,z);ms[i].scale.setScalar(.12+k*1.0);}});}
function potPlant(p,x,z,s,c){var g=grp(p,x,0,z);s=s||1;cy(g,.16*s,.12*s,.26*s,c||0xf2efe8,0,.13*s,0,0,12);
  cy(g,.02*s,.03*s,.5*s,0x7a5a3a,0,.5*s,0,0,6);[[0,.9,0,.22],[.1,.72,.04,.15],[-.1,.76,-.03,.16],[0,1.08,.03,.14]].forEach(function(q){sp(g,q[3]*s,0x7fbf7f,q[0]*s,q[1]*s,q[2]*s,1,.9,1);});return g;}


var _s=11;function rn(){_s=(_s*16807)%2147483647;return (_s-1)/2147483646;}
function sgn(p,w,h,lines,o,x,y,z,ry,glow){return PL(p,SIGN(Math.max(160,Math.round(w*380)),Math.max(80,Math.round(h*380)),lines,o),w,h,x,y,z,ry,glow);}
function POST(bg,fg,t1,t2,acc,w,h){return CV(w||200,h||280,function(x,W,H){x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle=acc;x.beginPath();x.arc(W*.68,H*.28,W*.3,0,7);x.fill();
  x.fillStyle='rgba(255,255,255,.25)';x.fillRect(W*.1,H*.12,W*.3,H*.08);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
  x.font='900 '+Math.round(H*.13)+'px '+FONT;x.fillText(t1,W/2,H*.6,W*.9);x.font='700 '+Math.round(H*.075)+'px '+FONT;x.fillText(t2,W/2,H*.78,W*.9);x.fillRect(W*.15,H*.88,W*.7,H*.025);});}
function stool(p,x,z,c,h,r){h=h||.32;r=r||.14;cy(p,r,r,.04,c,x,h,z,0,12);cy(p,.035,.05,h,0x777b84,x,h/2,z,0,8);cy(p,r*.85,r*.85,.015,0x555a62,x,.008,z,0,10);}
function laptop(p,x,y,z,ry,col){var l=grp(p,x,y,z,ry);col=col||0xc6cad2;bx(l,.3,.016,.21,col,0,.008,0);bx(l,.2,.004,.09,0x8a8f98,0,.018,.04);
  var s=grp(l,0,.016,-.1);s.rotation.x=-.28;bx(s,.3,.2,.012,col,0,.1,0);eb(s,.27,.17,.006,0x9ad0ff,0x6ab0ff,.9,0,.1,.008);return l;}
function mug(p,x,y,z,c){cy(p,.035,.03,.07,c||0xffffff,x,y+.035,z,0,10);}
function pend(p,x,y,z,c,e,r){cy(p,.006,.006,2.9-y,0x222222,x,y+(2.9-y)/2,z,0,4);return es(p,r||.1,c,e,1.1,x,y,z,1,.8,1);}
function bag(p,x,z,col,r){r=r||.32;sp(p,r,col,x,r*.72,z,1,.75,1);sp(p,r*.5,col,x+r*.15,r*1.2,z,1,.6,1);}
function seatArms(P,t,k,type){var e=Math.sin(t*(k||9));P.arms[0].rotation.x=-1.25-Math.max(0,e)*.12;P.arms[1].rotation.x=-1.25-Math.max(0,-e)*.12;}
function guitar(P,col){var gt=grp(P.up,.02,.34,.16);gt.rotation.z=.55;sp(gt,.1,col,0,0,0,1,1,.32);sp(gt,.07,col,0,.11,0,1,1,.32);cy(gt,.02,.02,.04,0x222222,0,0,.04,0,8);bx(gt,.035,.36,.025,0x4a3020,0,.31,0);bx(gt,.06,.07,.03,0x3a2a20,0,.52,0);return gt;}
function shelf(p,x,z,w,rows,ry,body,back,gap,topc){var u=grp(p,x,0,z,ry),H=rows*gap+.2;bx(u,w,H,.03,back,0,H/2,-.16);bx(u,.04,H,.34,body,-w/2,H/2,0);bx(u,.04,H,.34,body,w/2,H/2,0);bx(u,w+.06,.06,.38,topc||body,0,H,0);for(var r=0;r<=rows;r++)bx(u,w,.03,.34,body,0,.1+r*gap,0);return u;}
function bench(p,x,z,w,ry,c1,c2){var b=grp(p,x,0,z,ry);bx(b,w,.05,.38,c1,0,.38,0);bx(b,w,.4,.04,c1,0,.62,-.19);[-1,1].forEach(function(s){bx(b,.05,.38,.34,c2,s*(w/2-.08),.19,0);});return b;}

/* ───────── H 공통 ───────── */
var ST=(window.STORIES=window.STORIES||{});
function story(id,t,s){ST[id]={t:t,s:s};}
function SEED(n){var s=(n*7919+13)%2147483647||1;return function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};}
function hx(n){return '#'+('000000'+n.toString(16)).slice(-6);}
var TC={};
function tcache(k,f){return TC[k]||(TC[k]=f());}
/* 바닥 덧판(타일/널판) */
function floorOver(p,kind,c1,c2,rx,rz){
  var t=CV(128,128,function(x,W,H){x.fillStyle=hx(c1);x.fillRect(0,0,W,H);x.fillStyle=hx(c2);
    if(kind==='chk'){x.fillRect(0,0,W/2,H/2);x.fillRect(W/2,H/2,W/2,H/2);}
    else if(kind==='plank'){for(var i=0;i<4;i++){x.fillRect(0,i*32+29,W,3);}x.fillRect(40,0,3,32);x.fillRect(90,64,3,32);}
    else if(kind==='tile'){x.fillRect(0,0,W,4);x.fillRect(0,0,4,H);}
    else {x.fillRect(0,0,W,H/2);}});
  t.t.wrapS=t.t.wrapT=T.RepeatWrapping;t.t.repeat.set(rx||7,rz||6.5);
  var m=M(new T.PlaneGeometry(5.5,5.1),TM(t.t),p,0,.008,1.2);m.rotation.x=-PI/2;return m;}
/* 가족 사진 (얼굴 없는 치비 일러스트: 점눈+미소) */
function famTex(seed,n){var r=SEED(seed);var cols=['#e8896a','#6aa0d8','#f0c858','#8ac07a','#c88ad8','#f08aa0'];
  return CV(200,150,function(x,W,H){x.fillStyle=['#f6ead2','#e8f0f4','#f4e4e4'][seed%3];x.fillRect(0,0,W,H);
    x.fillStyle='rgba(0,0,0,.08)';x.fillRect(0,H*.78,W,H*.22);
    for(var i=0;i<n;i++){var cx=W*(i+1)/(n+1),sz=i===0&&n>2?.9:(i%2?.7:1),cy2=H*.55;
      x.fillStyle=cols[Math.floor(r()*6)];x.beginPath();x.ellipse(cx,cy2+H*.2,W*.09*sz,H*.17*sz,0,0,7);x.fill();
      x.fillStyle='#f6d4b4';x.beginPath();x.arc(cx,cy2-H*.04*sz,W*.07*sz,0,7);x.fill();
      x.fillStyle='#3a2a20';x.beginPath();x.arc(cx-W*.025*sz,cy2-H*.05*sz,2.2,0,7);x.arc(cx+W*.025*sz,cy2-H*.05*sz,2.2,0,7);x.fill();
      x.strokeStyle='#a04040';x.lineWidth=1.8;x.beginPath();x.arc(cx,cy2-H*.03*sz,W*.02*sz,.2,PI-.2);x.stroke();
      x.fillStyle=['#3a2a20','#8a6a50','#d8d8d8'][Math.floor(r()*3)];x.beginPath();x.arc(cx,cy2-H*.1*sz,W*.07*sz,PI,0);x.fill();}
    x.strokeStyle='#8a6a3a';x.lineWidth=8;x.strokeRect(0,0,W,H);});}
function photoFrame(p,seed,n,x,y,z,ry,w){w=w||.5;var f=grp(p,x,y,z,ry||0);bx(f,w+.06,w*.75+.06,.03,0x7a5230,0,0,0);PL(f,famTex(seed,n),w,w*.75,0,0,-.02,PI);return f;}
/* 스크롤 창 풍경 */
function sceneTex(kind){return tcache('sc'+kind,function(){return CV(512,128,function(x,W,H){
  var g=x.createLinearGradient(0,0,0,H);
  if(kind==='night'){g.addColorStop(0,'#0b1030');g.addColorStop(1,'#34305a');}
  else if(kind==='dusk'){g.addColorStop(0,'#f0a070');g.addColorStop(1,'#f8dca8');}
  else {g.addColorStop(0,'#7cc4f0');g.addColorStop(1,'#d8f0f8');}
  x.fillStyle=g;x.fillRect(0,0,W,H);
  var i;
  if(kind==='night'){x.fillStyle='#fff8d0';for(i=0;i<26;i++){x.fillRect((i*83)%W,10+(i*37)%40,2,2);}x.fillStyle='#1a1a30';
    for(i=0;i<9;i++){var bh=30+((i*47)%40),bw=36+(i%3)*10;x.fillRect(i*57,H-bh,bw,bh);x.fillStyle='#ffd870';for(var k=0;k<5;k++)x.fillRect(i*57+5+(k%3)*10,H-bh+6+Math.floor(k/3)*14,5,6);x.fillStyle='#1a1a30';}
    x.fillStyle='#ffcf70';for(i=0;i<7;i++){x.beginPath();x.arc(30+i*74,H-8,4,0,7);x.fill();}return;}
  x.fillStyle=kind==='dusk'?'#a85a4a':'#8ac07a';x.beginPath();x.moveTo(0,H);for(i=0;i<=W;i+=16)x.lineTo(i,H*.62+Math.sin(i/W*PI*4)*14);x.lineTo(W,H);x.fill();
  x.fillStyle=kind==='dusk'?'#7a3a3a':'#5aa05a';x.beginPath();x.moveTo(0,H);for(i=0;i<=W;i+=16)x.lineTo(i,H*.8+Math.sin(i/W*PI*6+1)*8);x.lineTo(W,H);x.fill();
  for(i=0;i<8;i++){var tx=i*64+20;x.fillStyle='#6a4a30';x.fillRect(tx,H*.64,4,H*.2);x.fillStyle=kind==='dusk'?'#d8884a':'#4a9a4a';x.beginPath();x.arc(tx+2,H*.58,13,0,7);x.fill();}
  x.fillStyle='rgba(255,255,255,.8)';for(i=0;i<3;i++){x.beginPath();x.ellipse(60+i*170,24+i*7,32,9,0,0,7);x.fill();}
  if(kind==='rail'){x.fillStyle='#555';for(i=0;i<4;i++)x.fillRect(i*128+60,H*.35,3,H*.5);x.strokeStyle='#444';x.lineWidth=1.5;x.beginPath();x.moveTo(0,H*.4);x.lineTo(W,H*.4);x.stroke();}
});});}
function swin(p,A,kind,spd,w,h,x,y,z,ry,frame){
  var tx=sceneTex(kind).t.clone();tx.needsUpdate=true;tx.wrapS=T.RepeatWrapping;tx.repeat.x=Math.max(.3,w/(h*4));
  var pl=PL(p,tx,w,h,x,y,z,ry,.35);
  var f=grp(p,x,y,z,ry);var c=frame||0xe8e4dc;
  bx(f,w+.1,.06,.05,c,0,h/2+.02,0);bx(f,w+.1,.06,.05,c,0,-h/2-.02,0);bx(f,.06,h,.05,c,-w/2-.02,0,0);bx(f,.06,h,.05,c,w/2+.02,0,0);bx(f,.03,h,.03,c,0,0,0);
  var off=Math.random();A(function(t){tx.offset.x=(off+t*spd)%1;});return pl;}
function led(p,text,w,h,x,y,z,ry,col,sub){var L=[[text,sub?.55:.7,col||'#ff8a30','700']];if(sub)L.push([sub,.3,'#ffd9a0','500']);
  var m=sgn(p,w,h,L,{bg:'#150c08',bd:'#3a3a40',bw:6,neon:1},x,y,z,ry,.95);return m;}
function vseat(p,x,z,w,col,col2,ry,bh){var s=grp(p,x,0,z,ry||0);bh=bh||.5;bx(s,w,.1,.46,col,0,.3,0);bx(s,w,bh,.1,col,0,.3+bh/2,-.2);bx(s,w,.12,.12,col2,0,.3+bh+.04,-.2);bx(s,.06,.28,.4,0x2a2a30,-w/2+.04,.14,0);bx(s,.06,.28,.4,0x2a2a30,w/2-.04,.14,0);return s;}
function strap(p,A,x,z,col,ph){var h=grp(p,x,2.55,z);cy(h,.008,.008,.38,0x888,0,-.19,0,0,4);var r=M(TOR(.065,.014,PI*2),MAT(col||0xe8e8e8),h,0,-.45,0);
  A(function(t){h.rotation.z=Math.sin(t*1.4+ph)*.06;h.rotation.x=Math.sin(t*1.1+ph*1.3)*.04;});return h;}
function sitAt(g,pr,seatY){sitP(pr,seatY||.3);}
function fall(p,A,n,cols,x0,x1,y0,z0,z1,spd,r){ // 꽃잎/눈송이
  var ms=[];for(var i=0;i<n;i++){var m=M(SPH(r||.022),MAT(cols[i%cols.length]),p,0,0,0);m.scale.set(1.3,.35,1);ms.push(m);}
  var rr=SEED(n*5+1),ph=[],px=[],pz=[];for(i=0;i<n;i++){ph.push(rr());px.push(x0+(x1-x0)*rr());pz.push(z0+(z1-z0)*rr());}
  A(function(t){for(var i=0;i<n;i++){var k=(t*spd+ph[i])%1;ms[i].position.set(px[i]+Math.sin(t*1.3+i*2)*.25+k*.4,y0*(1-k)+.03,pz[i]+Math.cos(t*1.1+i)*.15);ms[i].rotation.set(t*2+i,t*1.5,t);}});}
function pigBow(P,t,ph,lo,hi){}
/* 요리 팔 동작 */
function cookArms(P,t,kind,ph){ph=ph||0;
  if(kind==='stir'){P.arms[0].rotation.x=-1.0+Math.sin(t*4+ph)*.25;P.arms[0].rotation.z=Math.cos(t*4+ph)*.25;P.arms[1].rotation.x=-.9;}
  else if(kind==='flip'){var f=Math.max(0,Math.sin(t*2.6+ph));P.arms[0].rotation.x=-.9-f*.8;P.arms[1].rotation.x=-1.0-Math.max(0,Math.sin(t*2.6+ph+1.5))*.4;}
  else if(kind==='shake'){P.arms[0].rotation.x=-1.4+Math.sin(t*11+ph)*.2;P.arms[1].rotation.x=-1.4+Math.sin(t*11+ph+.4)*.2;P.up.rotation.z=Math.sin(t*5.5+ph)*.04;}
  else if(kind==='fan'){P.arms[0].rotation.x=-1.1;P.arms[1].rotation.x=-1.0;P.arms[1].rotation.z=Math.sin(t*9+ph)*.35;}
  else {P.arms[0].rotation.x=-.9+Math.sin(t*1.6+ph)*.25;P.arms[1].rotation.x=-1.0+Math.sin(t*1.3+ph)*.2;}
  P.head.rotation.x=.18;}

/* ───────── 야시장 장비 (p: 카운터 위 그룹) ───────── */
var EQ={
  steam:function(p,A,o){var st=grp(p,0,0,0);cy(st,.27,.22,.14,0xc8ccd4,0,.07,0,0,16);for(var i=0;i<3;i++){cy(st,.27,.27,.1,o.c||0xd8b878,0,.19+i*.11,0,0,16);cy(st,.285,.285,.02,0xa88850,0,.24+i*.11,0,0,16);}
    cy(st,.01,.28,.07,o.c||0xd8b878,0,.55,0,0,16);sp(st,.03,0xa88850,0,.6,0);
    var pl=grp(p,.5,0,.05);cy(pl,.14,.14,.02,0xffffff,0,.01,0,0,14);for(var j=0;j<5;j++)sp(pl,.04,0xfff2dc,Math.cos(j*1.26)*.07,.05,Math.sin(j*1.26)*.07,1,.8,1);
    puffs(A,p,0,.6,0,4,0xffffff,.9,.35,.08);},
  wok:function(p,A,o){bx(p,.62,.2,.5,0x3a3a42,0,.1,0);bx(p,.5,.04,.4,0x25252a,0,.22,0);var fl=es(p,.1,0xff8a2a,0xff6a10,1.3,0,.26,0,1.5,.6,1.5);
    sp(p,.3,0x2a2a2e,0,.32,0,1,.42,1);sp(p,.24,o.c||0xc87a3a,0,.4,0,1,.2,1);for(var i=0;i<6;i++)sp(p,.03,[0xe85a4a,0x7ac05a,0xf0d050][i%3],Math.cos(i*1.1)*.12,.46,Math.sin(i*1.1)*.12);
    bx(p,.3,.03,.04,0x3a2a20,.4,.45,0);var sp1=grp(p,-.1,.5,.1);bx(sp1,.04,.02,.22,0xc8ccd4,0,0,0);
    A(function(t){fl.scale.set(1.5+Math.sin(t*14)*.25,.6+Math.sin(t*11)*.2,1.5);sp1.rotation.y=Math.sin(t*4)*.5;});puffs(A,p,0,.5,0,4,0xffffff,.8,.4,.07);},
  fryer:function(p,A,o){bx(p,.7,.26,.46,0xc8ccd4,0,.13,0);bx(p,.58,.02,.34,o.oil||0xe8a830,0,.27,0);var bk=grp(p,0,.3,0);bx(bk,.28,.1,.24,0x888c94,0,0,0);bx(bk,.2,.04,.18,o.c||0xd8883a,0,.05,0);bx(bk,.3,.02,.02,0x2a2a2a,.28,.04,0);
    var bs=[];for(var i=0;i<6;i++)bs.push(sp(p,.018,0xfff0a0,0,.3,0));
    A(function(t){bk.position.y=.31+Math.max(0,Math.sin(t*1.2))*.12;for(var i=0;i<6;i++){var k=(t*.9+i/6)%1;bs[i].position.set(-.25+i*.1+Math.sin(t*3+i)*.02,.28+k*.04,Math.sin(i*2)*.12);bs[i].scale.setScalar(.5+k);}});
    bx(p,.3,.08,.2,0xd0d4d8,.5,.04,.1);for(var j=0;j<4;j++)bx(p,.07,.05,.09,o.c||0xd8883a,.4+j*.06,.1,.1);puffs(A,p,0,.35,0,4,0xffffff,.8,.5,.07);},
  griddle:function(p,A,o){cy(p,.32,.28,.2,0x3a3a42,0,.1,0,0,18);cy(p,.36,.36,.04,0x55555a,0,.22,0,0,22);
    var c=o.c||0xe8c070;for(var i=0;i<5;i++){var a=i*1.26;cy(p,.075,.075,.025,i%2?c:0xd8a85a,Math.cos(a)*.18,.26,Math.sin(a)*.18,0,12);}
    var sp1=grp(p,.1,.3,-.1);bx(sp1,.14,.01,.1,0xc8ccd4,0,0,.14);cy(sp1,.012,.012,.25,0x3a2a20,0,.02,.3,0,5).rotation.x=PI/2;
    A(function(t){sp1.rotation.y=Math.sin(t*2.6)*.6;sp1.position.y=.3+Math.max(0,Math.sin(t*2.6))*.06;});
    if(o.lid){var ld=cy(p,.34,.34,.07,0xaaaeb6,.0,.5,0,0,18);ld.visible=false;A(function(t){ld.visible=Math.sin(t*.7)>.3;ld.position.y=.31;});}
    bx(p,.2,.18,.2,0xe8dcc0,.55,.09,.05);puffs(A,p,0,.3,0,4,0xffffff,.8,.45,.07);},
  grill:function(p,A,o){bx(p,.72,.2,.36,0x3a3a42,0,.1,0);var co=eb(p,.64,.03,.28,0xff4a1a,0xff3a0a,1.0,0,.215,0);
    var sk=[];var ic=o.c||0xc0603a;for(var i=0;i<6;i++){var s=grp(p,-.26+i*.105,.26,0);cy(s,.012,.012,.42,0x8a8a90,0,0,0,0,4).rotation.x=PI/2;
      var it=o.corn?cy(s,.035,.032,.26,0xf0c030,0,0,0,0,8):cy(s,.03,.03,.26,ic,0,0,0,0,8);it.rotation.x=PI/2;sk.push(s);}
    A(function(t){co.material.emissiveIntensity=.8+Math.sin(t*9)*.3;for(var i=0;i<6;i++)sk[i].rotation.z=Math.sin(t*1.5+i)*.08;});
    var fan=grp(p,.45,.3,.1);bx(fan,.16,.12,.01,0xd8c080,0,0,0);bx(fan,.02,.16,.01,0x6a4a2a,0,-.12,0);A(function(t){fan.rotation.z=Math.sin(t*9)*.4;});
    puffs(A,p,0,.3,0,3,0xdddddd,.7,.45,.06);},
  pot:function(p,A,o){cy(p,.3,.27,.3,0xb8bcc4,0,.15,0,0,18);cy(p,.28,.28,.01,o.c||0x7a4a2a,0,.3,0,0,18);cy(p,.31,.31,.025,0x8a8e96,0,.3,0,0,18);
    bx(p,.07,.04,.04,0x3a2a20,-.36,.28,0);bx(p,.07,.04,.04,0x3a2a20,.36,.28,0);var ld=grp(p,.1,.34,.0);cy(ld,.012,.012,.4,0x6a5a4a,.1,.15,0,0,5).rotation.z=-.5;sp(ld,.05,0xaaaeb6,.23,.0,0,1,.5,1);
    for(var i=0;i<6;i++){var e=sp(p,.04,o.item||0xf0e0b0,Math.cos(i*1.1)*.15,.32,Math.sin(i*1.1)*.15,1,.6,1);}
    A(function(t){ld.rotation.y=t*1.8;});if(o.rack){for(var j=0;j<5;j++){bx(p,.02,.28,.02,0xd8c8a0,.42+j*.045,.2,.1);sp(p,.03,[0xe85a4a,0x7ac05a,0xf0d050,0xf0e0b0,0xc08a5a][j],.42+j*.045,.38,.1);}}
    puffs(A,p,0,.35,0,5,0xffffff,.9,.35,.09);},
  ice:function(p,A,o){bx(p,.34,.4,.34,o.c||0xf0a0b8,-.15,.2,0);cy(p,.14,.14,.05,0xc8ccd4,-.15,.43,0,0,12);var bl=cy(p,.07,.07,.03,0xaaaeb6,-.15,.3,.2,0,12);bl.rotation.x=PI/2;
    A(function(t){bl.rotation.y=t*8;});bx(p,.2,.25,.2,0xcfeaf8,.0,.12,0,{roughness:.2,transparent:true,opacity:.6});
    var bw=grp(p,.35,0,.0);cy(bw,.19,.12,.1,0xffffff,0,.12,0,0,16);sp(bw,.2,0xfdfdff,0,.2,0,1,.7,1);
    var fr=o.fruit||[0xffb830,0xff9a20];for(var i=0;i<7;i++)bx(bw,.07,.045,.07,fr[i%2],Math.cos(i*.9)*.1,.31+(i%2)*.02,Math.sin(i*.9)*.1);sp(bw,.04,0xff6a8a,0,.34,0);
    cy(p,.025,.025,.2,0xf4f4f4,.65,.1,.1,0,8);cy(p,.1,.1,.012,0xeeeeee,.65,.01,.1,0,10);},
  tea:function(p,A,o){var i;for(i=0;i<3;i++){cy(p,.11,.1,.26,[0xe8e8ee,0xf0b8c8,0xc8e8c8][i],-.4+i*.26,.13,.12,0,12);cy(p,.11,.11,.02,0x4a3a30,-.4+i*.26,.27,.12,0,12);}
    for(i=0;i<5;i++){cy(p,.05,.04,.14,0xf3e2c8,.15+i*.12,.07,-.1,{roughness:.3,transparent:true,opacity:.8},10);cy(p,.036,.036,.04,0x3a2418,.15+i*.12,.04,-.1,0,10);bx(p,.012,.1,.012,[0xff7aa8,0x6ae8ff,0xffd24a][i%3],.15+i*.12,.2,-.1);}
    var sh=grp(p,.0,.4,.0);cy(sh,.05,.04,.2,0xc8ccd4,0,0,0,0,10);cy(sh,.052,.052,.04,0x2a2a30,0,.12,0,0,10);A(function(t){sh.position.y=.42+Math.abs(Math.sin(t*11))*.04;sh.rotation.z=Math.sin(t*11)*.12;});
    bx(p,.2,.2,.16,0xa0a8b8,.55,.1,.1);eb(p,.1,.04,.01,0xe0f0ff,0x88ccff,.9,.55,.14,-.0);},
  oven:function(p,A,o){cy(p,.3,.34,.6,o.c||0x9a6a4a,0,.3,0,0,18);cy(p,.2,.2,.04,0x222222,0,.62,0,0,14);var gl=es(p,.14,0xff7a2a,0xff5a10,1.3,0,.62,0,1,.35,1);
    A(function(t){gl.material.emissiveIntensity=1+Math.sin(t*8)*.3;});for(var i=0;i<7;i++)sp(p,.05,0xd8a050,.5,.07+(i>4?.08:0),(i%5)*.08-.14,1,.8,1);bx(p,.3,.03,.3,0x888c94,.5,.02,0);
    cy(p,.01,.01,.5,0x555,-.3,.55,.2,0,5).rotation.z=.4;puffs(A,p,0,.7,0,4,0xdddddd,.8,.4,.07);},
  display:function(p,A,o){bx(p,.9,.04,.42,0xc8c4b8,0,.02,0);bx(p,.9,.36,.42,0xdff0f8,0,.22,0,{roughness:.1,transparent:true,opacity:.28});
    for(var r=0;r<2;r++){bx(p,.86,.015,.38,0xe8e4d8,0,.16+r*.16,0);for(var i=0;i<5;i++){bx(p,.12,.07,.12,o.c||0xe8b858,-.34+i*.17,.2+r*.16,0);if(o.top)sp(p,.035,o.top,-.34+i*.17,.265+r*.16,0);}}
    for(var j=0;j<3;j++)bx(p,.16,.12,.12,[0xd8302a,0xf0c030,0x8a3a2a][j],.65,.06+j*.12,.1);},
  candy:function(p,A,o){cy(p,.2,.24,.12,0xb8a070,0,.06,0,0,14);var st=grp(p,0,.12,0);cy(st,.09,.09,.5,0xf0e0b0,0,.25,0,0,12);
    for(var i=0;i<8;i++){var a=i*.785,s=grp(st,Math.cos(a)*.1,.35,Math.sin(a)*.1);cy(s,.008,.008,.5,0xd8c090,0,0,0,0,4);for(var k=0;k<3;k++)sp(s,.04,o.c||0xd8203a,0,-.08+k*.1,0);}
    A(function(t){st.rotation.y=t*.5;});cy(p,.1,.1,.02,0xffffff,.45,.01,.0,0,12);}
};
/* 특수 소품 (왼쪽 슬롯) */
var SPEC={
  trophy:function(p,A){var sh=shelf(p,-2.55,2.4,1.1,3,PI/2,0x7a5230,0x8a6240,.34);for(var r=0;r<3;r++)for(var i=0;i<2;i++){var x=-2.5,z=1.95+i*.45+r*.0;cy(p,.05,.03,.1,0xf0c030,x,.38+r*.34,z,0,8);sp(p,.05,0xf0c030,x,.5+r*.34,z);}
    var rb=bx(p,.01,.5,.2,0xd83030,-2.7,1.5,1.5);bx(p,.01,.12,.12,0xf0c030,-2.69,1.25,1.5);},
  net:function(p,A){var nt=CV(160,160,function(x,W,H){x.clearRect(0,0,W,H);x.strokeStyle='#d8c898';x.lineWidth=2;for(var i=0;i<=10;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16,H);x.stroke();x.beginPath();x.moveTo(0,i*16);x.lineTo(W,i*16);x.stroke();}});
    PL(p,nt,1.5,1.4,-2.69,1.6,1.6,PI/2,0,1);for(var i=0;i<3;i++){sp(p,.14,[0xe8402a,0xffffff,0xe8402a][i],-2.4,.14+.0,.7+i*.3);}sp(p,.13,0xf0d870,-2.4,.4,1.0);
    for(var j=0;j<6;j++)sp(p,.05,0xd8d0c0,-2.2+(j%3)*.1,.04,2.1+Math.floor(j/3)*.12,1.4,.5,1);},
  owl:function(p,A){var w=grp(p,-2.69,1.9,1.5);w.rotation.y=PI/2;cy(w,.3,.3,.04,0xf4eed8,0,0,0,0,24).rotation.x=PI/2;var h=bx(w,.02,.2,.01,0x2a2a2a,0,.1,.03);var h2=bx(w,.016,.14,.01,0x2a2a2a,.05,0,.03);
    A(function(t){h.rotation.z=-t*.2;h2.rotation.z=-t*.02;});sp(w,.1,0xf8e890,.15,.28,-.0,1,1,.2);
    var ow=grp(p,-2.4,0,.8);sp(ow,.16,0x8a6a4a,0,.2,0,1,1.1,.9);sp(ow,.12,0xe8d8b8,0,.18,.08,1,1.1,.5);[-1,1].forEach(function(s){sp(ow,.05,0xffffff,s*.06,.3,.12);sp(ow,.022,0x222,s*.06,.3,.16);});M(CONE(.03,.06),MAT(0xe8a030),ow,0,.26,.16).rotation.x=PI/2;[-1,1].forEach(function(s){M(CONE(.03,.1),MAT(0x8a6a4a),ow,s*.09,.42,0);});
    A(function(t){ow.rotation.y=1.2+Math.sin(t*.6)*.3;});},
  knives:function(p,A){bx(p,.02,.16,1.2,0x6a4a2a,-2.7,1.55,2.0);for(var i=0;i<5;i++){var k=grp(p,-2.67,1.5,1.5+i*.2);bx(k,.01,.2,.07,0xd0d4dc,0,-.06,0);bx(k,.02,.12,.03,0x3a2a20,0,.1,0);}
    var ch=sp(p,.15,0xffffff,-2.4,.34,.7,1,.8,1);cy(p,.12,.15,.2,0xffffff,-2.4,.42,.7,0,12);sp(p,.14,0xfafafa,-2.4,.55,.7,1,.5,1);},
  crates:function(p,A){for(var i=0;i<3;i++){bx(p,.5,.28,.4,0xc8a066,-2.4,.14+i*.28,1.6+(i%2)*.04);for(var k=0;k<4;k++)sp(p,.06,[0xf0b030,0xf08a20,0xe8d040][k%3],-2.5+(k%2)*.17,.3+i*.28,1.5+Math.floor(k/2)*.2);}
    sp(p,.09,0xf0b030,-2.35,1.2,1.6,1,1.3,1);bx(p,.3,.2,.3,0xc8a066,-2.3,.1,2.6);},
  lanterns:function(p,A){[[-2.1,.7],[-2.3,1.6],[-2.1,2.5]].forEach(function(q,i){cy(p,.004,.004,.5,0x222,q[0],2.65,q[1],0,4);var l=es(p,.14,0xe02a2a,0xff2a1a,.8,q[0],2.3,q[1],1,1.25,1);bx(p,.12,.03,.12,0xf0c030,q[0],2.5,q[1]);bx(p,.12,.03,.12,0xf0c030,q[0],2.07,q[1]);cy(p,.003,.003,.25,0xf0c030,q[0],1.93,q[1],0,3);A(function(t){l.rotation.z=Math.sin(t*1.5+i)*.08;});});},
  sacks:function(p,A){for(var i=0;i<5;i++)sp(p,.2,i%2?0xe8dcc0:0xd8c8a0,-2.35+(i%2)*.02,.18+Math.floor(i/2)*.22,1.2+(i%2)*.4+(i>3?.2:0),1,.7,1);bx(p,.14,.1,.01,0xc83a2a,-2.15,.2,1.2);},
  book:function(p,A){shelf(p,-2.55,2.0,1.2,4,PI/2,0x6a4a2a,0x7a5a3a,.3);for(var r=0;r<4;r++)for(var i=0;i<5;i++)bx(p,.05,.22,.1,[0xa83a2a,0x3a5a8a,0x4a7a4a,0xd8a830,0x6a3a6a][(i+r)%5],-2.55,.3+r*.3,1.55+i*.18);
    cy(p,.02,.02,.5,0x888,-2.35,.25,2.7,0,6);es(p,.1,0xfff0c0,0xffd890,1.0,-2.35,.55,2.7,1,.8,1);},
  bike:function(p,A){var b=grp(p,-2.3,0,1.5,PI/2);[-.35,.35].forEach(function(z){var w=M(TOR(.22,.022,PI*2),MAT(0x222222),b,0,.24,z);w.rotation.y=PI/2;});bx(b,.03,.03,.7,0xd8302a,0,.38,0);cy(b,.012,.012,.3,0x888,0,.52,-.3,0,4);bx(b,.2,.03,.04,0x222,0,.68,-.3);bx(b,.18,.04,.12,0x6a4a2a,0,.55,.3);bx(b,.3,.18,.26,0xc8a066,0,.4,.5);
    var tn=cy(b,.14,.14,.4,0xf0f0f0,0,.55,.5,0,10);},
  tv:function(p,A){var tv=grp(p,-2.5,0,2.2,PI/2);bx(tv,.7,.5,.4,0x3a3a42,0,.7,0);bx(tv,.6,.04,.5,0x6a4a2a,0,.43,0);bx(tv,.7,.4,.5,0x7a5a3a,0,.2,0);var sc=eb(tv,.5,.36,.02,0x88aacc,0x88aacc,.8,0,.7,-.2);
    A(function(t){sc.material=EMI(Math.sin(t*3)>0?0x88cc88:0x88aacc,Math.sin(t*3)>0?0x66cc66:0x6688cc,.8);});},
  pillow:function(p,A){bx(p,.9,.08,1.4,0xe8a0a8,-2.2,.04,1.5);bx(p,.4,.1,.3,0xffffff,-2.2,.12,.95);sp(p,.12,0xd8b070,-2.0,.15,1.9);sp(p,.09,0xd8b070,-2.0,.28,1.9);sp(p,.07,0xf8f0d8,-2.25,.12,1.4,1.2,.8,1.2);
    bx(p,.5,.04,.7,0x7ab0d8,-2.25,.1,1.7);},
  radio:function(p,A){var r=grp(p,-2.5,.0,2.4,PI/2);bx(r,.6,.45,.14,0x6a4a2a,0,.2+.0,0);bx(r,.4,.1,.02,0xd8c890,0,.28,-.08);bx(r,.2,.2,.02,0x222,.18,.2,-.08);cy(r,.04,.04,.04,0xe8d8a0,-.15,.16,-.09,0,10);
    var n=[];for(var i=0;i<3;i++)n.push(sp(r,.025,0xf0c030,0,.6,0));A(function(t){for(var i=0;i<3;i++){var k=(t*.5+i/3)%1;n[i].position.set(-.1+k*.2,.5+k*.5,-.05);n[i].scale.setScalar(.8*(1-k));}});},
  umbrella:function(p,A){cy(p,.02,.02,1.5,0x888,-2.4,.75,1.4,0,6);var u=M(CONE(.7,.3),MAT(0xe85a4a),p,-2.4,1.55,1.4);cy(p,.16,.16,.5,0xc8a066,-2.4,.25,1.4,0,10);},
  plants:function(p,A){p.add(potPlant(p,-2.4,1.0,1.1,0xd8c0a0));p.add(potPlant(p,-2.4,2.4,.9,0xc88a5a));bx(p,.8,.04,.6,0x8a6a4a,-2.2,.3,1.7);for(var i=0;i<4;i++)sp(p,.07,0x6aaa5a,-2.4+(i%2)*.15,.4,1.6+(i>1?.2:0));}
};

/* ───────── 야시장 노점 24 ───────── */
var NM=[
 {zh:'小籠包',ko:'소룡포',tag:'三代祖傳 · 士林夜市',eq:'steam',cook:'tend',eo:{},awn:[0xc82a2a,0xf4ecd8],wall:0x8a3a2a,floor:[0x3a2a22,0x2a1e18],neon:'#ffe27a',spec:'lanterns',
  v:{hs:'bun',hair:0xdadada,top:0xe8e0d0,apron:0xc83a3a},pet:'cat',who:'린 할머니',menu:[['小籠包 8入',120],['蝦仁燒賣',90],['酸辣湯',60],['豆漿',30]],
  t:'할머니의 열여덟 번 주름',s:'린 할머니는 만두 하나에 주름을 꼭 열여덟 번 잡아요.<br>돌아가신 남편이 "주름이 많을수록 복도 많다"고 했거든요.<br>오늘도 찜기 위로 하얀 김이 폴폴 올라와요.'},
 {zh:'臭豆腐',ko:'취두부',tag:'三十年老味 · 陳記',eq:'fryer',cook:'flip',eo:{c:0xb8803a},awn:[0x2a6a4a,0xe8e0c0],wall:0x3a4a3a,floor:[0x30302c,0x24241f],neon:'#9af0a0',spec:'tv',
  v:{hs:'short',hair:0x2a2018,top:0x4a6a8a,apron:0xeeeeee,hat:'cap',hatc:0x2a6a4a},pet:'dog',who:'천 아저씨',menu:[['炸臭豆腐',70],['麻辣臭豆腐',80],['泡菜',20],['紅茶',25]],
  t:'냄새는 멀리, 마음은 가까이',s:'"냄새가 고약하다고 사람도 고약한 건 아니지!" 천 아저씨의 단골 농담이에요.<br>삼십 년째 같은 소스를 쓰는데, 비법은 아들에게만 알려 줄 거래요.<br>튀김 소리가 꼭 빗소리 같아요.'},
 {zh:'珍珠奶茶',ko:'버블티',tag:'畢業前開店',eq:'tea',cook:'shake',eo:{},awn:[0xf0a0b8,0xffffff],wall:0xe8c8d0,floor:[0x6a5a60,0x5a4a50],neon:'#ff9ac8',spec:'plants',
  v:{hs:'twin',hair:0x3a2418,top:0xff9ac0,apron:0xffffff,glasses:1},pet:'cat',who:'샤오위',menu:[['珍珠奶茶',55],['黑糖鮮奶',65],['百香綠茶',50],['芋頭牛奶',70]],cust:1,
  t:'기말고사 대신 타피오카',s:'대학생 샤오위는 시험 기간에 친구들에게 밀크티를 만들어 주다가 아예 가게를 열었어요.<br>벽에는 아직도 학점 계산기가 붙어 있죠.<br>"졸업장 대신 걸어 둔 건 첫 영수증이에요!"'},
 {zh:'大雞排',ko:'대왕 닭튀김',tag:'冠軍認證 · 比臉還大',eq:'fryer',cook:'flip',eo:{c:0xd89a40},awn:[0xe8a020,0xfff4d0],wall:0x8a5a1a,floor:[0x3a2c20,0x2a2018],neon:'#fff07a',spec:'trophy',
  v:{hs:'short',hair:0x1a1410,top:0xf0c030,apron:0xc83a2a,hat:'cap',hatc:0xc83a2a},pet:'dog',who:'왕 사부',menu:[['招牌大雞排',90],['辣味雞排',95],['地瓜薯條',50],['甜不辣',40]],
  t:'챔피언의 닭튀김',s:'야시장 닭튀김 대회에서 세 번 우승한 왕 사부의 가게예요.<br>트로피 옆엔 이웃 꼬마가 그려 준 "1등 아저씨" 그림이 더 소중하게 걸려 있어요.<br>얼굴보다 큰 치킨 한 장, 한번 맛보면 못 잊어요.'},
 {zh:'蚵仔煎',ko:'굴전',tag:'海邊直送 · 阿美',eq:'griddle',cook:'flip',eo:{c:0xf0d8a0},awn:[0x2a7aa8,0xf0f4f4],wall:0x2a5a78,floor:[0x2a3a44,0x1e2c36],neon:'#8ae8ff',spec:'net',
  v:{hs:'long',hair:0x2a1c14,top:0x4aa0c8,apron:0xf4f4f0},pet:'cat',who:'메이',menu:[['蚵仔煎',70],['蚵仔湯',60],['海鮮粥',65],['青草茶',20]],cust:1,
  t:'바다에서 온 굴',s:'아빠는 새벽 바다로 나가 굴을 따고, 딸 메이는 밤에 야시장에서 굴전을 부쳐요.<br>벽의 부표는 아빠의 첫 배에서 떼어 온 기념품.<br>"아빠, 오늘도 풍어예요!" 전화 한 통이면 하루가 가요.'},
 {zh:'鹽酥雞',ko:'소금 바삭 닭',tag:'深夜食堂 · 營業到天亮',eq:'fryer',cook:'shake',eo:{c:0xe0b060},awn:[0x24284a,0xf0c030],wall:0x24284a,floor:[0x22222c,0x181820],neon:'#ffd24a',spec:'owl',
  v:{hs:'short',hair:0x1a1a22,top:0x5a5a8a,apron:0x2a2a3a,glasses:1},pet:'cat',who:'올빼미 사장님',menu:[['鹽酥雞',60],['杏鮑菇',50],['甜不辣',40],['米血糕',35]],cust:1,
  t:'올빼미 사장님',s:'새벽 두 시까지 불을 켜 두는 올빼미 사장님. 밤샘 공부하는 학생에게는 한 줌 더 얹어 줘요.<br>달 모양 시계가 멈추면 오늘 장사는 끝!<br>올빼미 인형은 단골 손님의 선물이에요.'},
 {zh:'烤香腸',ko:'숯불 소시지',tag:'炭火現烤',eq:'grill',cook:'fan',eo:{c:0xa8502a},awn:[0x7a1e1e,0xf0e4cc],wall:0x5a2a22,floor:[0x30241e,0x241a14],neon:'#ffb070',spec:'knives',
  v:{hs:'bald',hair:0xcccccc,top:0xffffff,hat:'chef',apron:0x2a2a2a},pet:'dog',who:'지 할아버지',menu:[['烤香腸',45],['大腸包小腸',70],['烤玉米筍',40],['蒜片',10]],
  t:'은퇴한 요리사의 소시지',s:'호텔 주방에서 40년을 일한 지 할아버지는 은퇴 후 가장 소박한 소시지를 구워요.<br>"화려한 요리보다 숯불 향이 사람을 웃게 하더라."<br>벽의 칼들은 이제 구경만 해요.'},
 {zh:'芒果冰',ko:'망고빙수',tag:'雙胞胎姊妹 · 夏天不打烊',eq:'ice',cook:'tend',eo:{c:0xf8a8c0,fruit:[0xffb830,0xff9a20]},awn:[0xffb830,0xfff6d8],wall:0xf0d890,floor:[0x7a6a50,0x6a5a42],neon:'#ff9a30',spec:'crates',
  v:{hs:'twin',hair:0x2a1c14,top:0xffe27a,apron:0xffffff},v2:{hs:'twin',hair:0x2a1c14,top:0xffb0a0,apron:0xffffff},pet:'cat',who:'하오와 란',menu:[['芒果冰',150],['草莓牛奶冰',130],['芒果雪花',160],['杏仁豆腐',60]],
  t:'망고빙수 자매',s:'쌍둥이 자매 하오와 란은 한 사람은 얼음을 갈고 한 사람은 망고를 썰어요.<br>싸우다가도 빙수 그릇 앞에선 늘 한마음!<br>엄마의 망고 농장에서 매주 상자가 도착해요.'},
 {zh:'滷肉飯',ko:'루러우판',tag:'老鍋三十年',eq:'pot',cook:'stir',eo:{c:0x6a3a1e,item:0xd8a070},awn:[0x7a4a22,0xf0e0b8],wall:0x6a4a2a,floor:[0x3a2c22,0x2c2018],neon:'#ffd090',spec:'sacks',
  v:{hs:'bun',hair:0xcfcfcf,top:0x8a5a7a,apron:0xe8d8c8},pet:'cat',who:'쑤 할머니',menu:[['滷肉飯',35],['控肉飯',70],['貢丸湯',30],['燙青菜',40]],
  t:'오래 끓인 정',s:'남편이 남긴 낡은 솥에 오늘도 간장 조림을 끓이는 쑤 할머니.<br>솥은 삼십 년째 불이 꺼진 적이 없대요.<br>밥 한 그릇엔 계란 반쪽이 서비스랍니다.'},
 {zh:'鳳梨酥',ko:'파인애플 케이크',tag:'手工烘焙 · 凌晨三點',eq:'display',cook:'tend',eo:{c:0xe0a830,top:0xf0d850},awn:[0xf0c030,0x3a7a3a],wall:0xf0e0b0,floor:[0x8a7a5a,0x7a6a4a],neon:'#ffe060',spec:'radio',
  v:{hs:'short',hair:0x2a1c14,top:0xffffff,hat:'chef',apron:0xf0c030},pet:'cat',who:'제빵사 아저씨',menu:[['鳳梨酥 6入',280],['蛋黃酥',65],['太陽餅',40],['牛軋糖',120]],
  t:'새벽 세 시의 오븐',s:'제빵사 아저씨는 새벽 세 시에 일어나 파인애플 과자를 구워요.<br>선물 상자마다 직접 쓴 "평안" 글씨를 붙이는 게 습관.<br>낡은 라디오에서는 옛 노래가 흘러나와요.'},
 {zh:'刈包',ko:'궈바오',tag:'福氣包 · 咬一口',eq:'steam',cook:'tend',eo:{c:0xe8dcc0},awn:[0xd8302a,0xf0e8d0],wall:0xb83a2a,floor:[0x34262a,0x281c20],neon:'#fff0a0',spec:'lanterns',
  v:{hs:'bun',hair:0x2a1c14,top:0xf08a5a,apron:0xffffff},pet:'dog',who:'푸 아줌마',menu:[['刈包',60],['豬肉刈包',70],['素食刈包',55],['花生湯',40]],cust:1,
  t:'복주머니 번',s:'"먹으면 복이 들어온다"는 꽃무늬 번 속에 고기와 땅콩가루를 듬뿍!<br>푸 아줌마는 아침마다 복(福) 글자를 한 장씩 써서 붙여요.<br>오늘의 복은 어떤 손님에게 갈까요?'},
 {zh:'豆花',ko:'또우화',tag:'祖傳手工豆花',eq:'pot',cook:'stir',eo:{c:0xf6f0e0,item:0xf6f0e0,rack:0},awn:[0x4a8a5a,0xf4f0e0],wall:0xcfe0c8,floor:[0x6a6a58,0x5a5a48],neon:'#c8ffb8',spec:'bike',
  v:{hs:'bald',hair:0xe0e0e0,top:0xf0f0e8,apron:0x4a8a5a,hat:'cap',hatc:0xffffff},pet:'dog',who:'두 할아버지',menu:[['傳統豆花',45],['花生豆花',55],['紅豆豆花',55],['珍珠豆花',60]],
  t:'두부푸딩 할아버지의 자전거',s:'새벽 시장에서 자전거로 두부푸딩을 싣고 오던 할아버지.<br>가게는 작아도 자전거는 여전히 문 앞에 모셔 두었어요.<br>땅콩, 팥, 타피오카 - 토핑은 손님 마음대로.'},
 {zh:'烤玉米',ko:'구운 옥수수',tag:'醬油香 · 鄉下直送',eq:'grill',cook:'fan',eo:{corn:1},awn:[0xf0c030,0x3a8a3a],wall:0x5a7a3a,floor:[0x3a3a28,0x2c2c1e],neon:'#ffe86a',spec:'crates',
  v:{hs:'short',hair:0x3a2418,top:0xf4e8a0,apron:0x4a7a3a,hat:'cap',hatc:0xf0c030},pet:'dog',who:'아주',menu:[['烤玉米',50],['奶油玉米',60],['烤香菇',45],['烤魷魚',90]],cust:1,
  t:'옥수수밭 소년',s:'시골 옥수수밭에서 자란 아들이 직접 가져온 옥수수를 구워요.<br>간장 향이 퍼지면 멀리서도 줄이 서요.<br>부모님이 보내 준 편지는 가게 한켠에 소중히 접혀 있어요.'},
 {zh:'胡椒餅',ko:'후추빵',tag:'碳烤爐 · 現烤現賣',eq:'oven',cook:'flip',eo:{c:0x8a5a3a},awn:[0x1a1a1a,0xe0c050],wall:0x3a2a22,floor:[0x2a2622,0x201c18],neon:'#ffb050',spec:'tv',
  v:{hs:'short',hair:0x1a1410,top:0x8a8a8a,apron:0x2a2a2a,hat:'cap',hatc:0x1a1a1a},pet:'cat',who:'황 사장',menu:[['胡椒餅',60],['黑胡椒餅',65],['蔥肉餅',55],['綠豆湯',30]],
  t:'화덕 속의 후추 마법',s:'뜨거운 화덕 벽에 반죽을 척 붙이는 소리가 이 가게의 시계예요.<br>호호 불며 먹는 첫입의 후추 향은 겨울밤 최고의 선물.<br>황 사장은 화덕 앞에서 눈썹이 그을린 적이 세 번이나 있대요.'},
 {zh:'蔥油餅',ko:'파전병',tag:'阿嬤的味道',eq:'griddle',cook:'flip',eo:{c:0xe0b060},awn:[0x3a8a4a,0xf0f0d8],wall:0xe0e8c8,floor:[0x7a8068,0x6a7058],neon:'#b0ff90',spec:'book',
  v:{hs:'bun',hair:0x2a1c14,top:0x7ac07a,apron:0xffffff},pet:'cat',who:'아링',menu:[['蔥油餅',35],['加蛋蔥油餅',45],['九層塔蛋餅',50],['豆漿',25]],
  t:'파 향기 아침상',s:'어릴 적 할머니가 새벽마다 부쳐 주던 파전병 맛을 잊지 못해 아링은 가게를 열었어요.<br>접시 옆의 낡은 밀대는 할머니의 유품.<br>오늘도 파 향이 골목 끝까지 퍼져요.'},
 {zh:'水煎包',ko:'수전빵',tag:'底部酥脆 · 蓋子掀開',eq:'griddle',cook:'flip',eo:{c:0xe8d8b0,lid:1},awn:[0xe85a2a,0xfff0d8],wall:0xd88a4a,floor:[0x3a2e26,0x2c221c],neon:'#ffe0a0',spec:'plants',
  v:{hs:'short',hair:0x2a1c14,top:0xe8e8e0,apron:0xe85a2a,glasses:1},pet:'dog',who:'랑 아저씨',menu:[['高麗菜水煎包',15],['韭菜水煎包',15],['豬肉水煎包',18],['酸辣湯',50]],cust:1,
  t:'바삭한 바닥의 비밀',s:'뚜껑을 열면 치이익- 하고 바닥이 노릇하게 구워진 만두들이 나타나요.<br>랑 아저씨는 "황금빛 날개"를 위해 물 한 숟갈을 정확히 넣죠.<br>그 숟가락은 사십 년째 같은 것이에요.'},
 {zh:'炸彈蔥油餅',ko:'폭탄 파전병',tag:'蛋爆 · 一天三百個',eq:'griddle',cook:'flip',eo:{c:0xf0c860},awn:[0xd83a2a,0xffe27a],wall:0x7a2a2a,floor:[0x34242a,0x281a20],neon:'#ff6a4a',spec:'pillow',
  v:{hs:'short',hair:0x2a1410,top:0xd83a2a,apron:0x2a2a2a,hat:'cap',hatc:0xd83a2a},pet:'cat',who:'아바오',menu:[['炸彈蔥油餅',60],['起司炸彈',75],['培根炸彈',80],['奶茶',35]],
  t:'폭탄 전병과 꼬마 손님',s:'계란을 터뜨려 넣는 "폭탄" 전병은 꼬마 손님이 "폭탄 주세요!" 하고 외쳐서 이름이 붙었어요.<br>그 꼬마는 이제 단골 중학생이 되었답니다.<br>구석 이불은 낮잠 자는 아바오의 막내를 위한 거예요.'},
 {zh:'地瓜球',ko:'고구마공',tag:'外酥內Q · 現炸',eq:'fryer',cook:'shake',eo:{c:0xe8a850,oil:0xd89820},awn:[0x8a4a9a,0xffe8c0],wall:0x6a3a7a,floor:[0x2e2432,0x221a26],neon:'#ffc8ff',spec:'umbrella',
  v:{hs:'long',hair:0x4a2a3a,top:0xc88ad8,apron:0xffffff},pet:'dog',who:'오빠와 여동생',menu:[['地瓜球',50],['芋頭球',55],['梅粉',5],['桂花茶',30]],cust:1,
  t:'동글동글 고구마공',s:'튀길수록 부풀어 오르는 고구마공은 모양이 제각각. 사장님은 "못난이"도 다 귀하다며 덤으로 줘요.<br>비 오는 날엔 빗방울 장단에 맞춰 튀기는 게 철칙!'},
 {zh:'糖葫蘆',ko:'탕후루',tag:'冬日紅珠 · 冰糖脆',eq:'candy',cook:'tend',eo:{c:0xd8203a},awn:[0xd8203a,0xffffff],wall:0xf0d0d0,floor:[0x7a6068,0x6a5058],neon:'#ff7a8a',spec:'lanterns',
  v:{hs:'bald',hair:0xe0e0e0,top:0xc8302a,apron:0xf4e8c8,hat:'gat'},pet:'cat',who:'리 할아버지',menu:[['草莓糖葫蘆',60],['山楂糖葫蘆',50],['葡萄糖葫蘆',60],['橘子',50]],
  t:'겨울 빨간 구슬',s:'산사 열매를 설탕에 코팅한 빨간 구슬 꼬치. 리 할아버지는 겨울이 오면 어린 시절 골목길 장수를 떠올리며 가게를 열어요.<br>반짝이는 설탕이 유리처럼 사각 깨져요.'},
 {zh:'草莓大福',ko:'딸기 찹쌀떡',tag:'手寫小卡 · 每日限定',eq:'display',cook:'tend',eo:{c:0xf8e8ee,top:0xe8284a},awn:[0xf8a0b8,0xffffff],wall:0xfce8ee,floor:[0x8a7a80,0x7a6a70],neon:'#ff8aa8',spec:'plants',
  v:{hs:'long',hair:0x3a2418,top:0xffd0dc,apron:0xffffff,bow:1},pet:'cat',who:'아이',menu:[['草莓大福',90],['抹茶大福',80],['芒果大福',85],['紅豆麻糬',55]],cust:1,
  t:'딸기 편지',s:'일본에서 유학하던 아이는 고향 대만에 돌아와 딸기 찹쌀떡을 만들어요.<br>상자마다 작은 손편지가 들어 있는데 문장은 매일 달라요.<br>오늘의 편지는 누구에게 갈까요?'},
 {zh:'麻辣燙',ko:'마라탕',tag:'三兄弟熬湯 · 自選串',eq:'pot',cook:'stir',eo:{c:0xc8302a,item:0xe85a3a,rack:1},awn:[0xb81a1a,0x1a1a1a],wall:0x8a1e1e,floor:[0x2a1e1e,0x201414],neon:'#ff8a5a',spec:'knives',
  v:{hs:'short',hair:0x1a1410,top:0xd83a2a,apron:0x2a2a2a},v2:{hs:'short',hair:0x2a1c14,top:0xf0a040,apron:0x2a2a2a},pet:'dog',who:'삼형제',menu:[['麻辣燙',120],['鴛鴦鍋',130],['花椒雞',90],['酸梅湯',25]],
  t:'매운맛 삼형제',s:'삼형제가 번갈아 육수를 맡아요. 큰형은 맵게, 둘째는 더 맵게, 막내는 순하게!<br>손님이 고른 꼬치가 바구니 가득 찰 때가 제일 신나요.'},
 {zh:'車輪餅',ko:'수레바퀴빵',tag:'紅豆 · 奶油 · 起司',eq:'griddle',cook:'flip',eo:{c:0xd8a850},awn:[0xf0b830,0x2a6aa8],wall:0xf4e0a0,floor:[0x7a6a48,0x6a5a38],neon:'#ffd24a',spec:'tv',
  v:{hs:'short',hair:0x3a2a1a,top:0x2a6aa8,apron:0xf0b830,hat:'cap',hatc:0x2a6aa8},pet:'cat',who:'차 사장',menu:[['紅豆輪餅',20],['奶油輪餅',20],['起司輪餅',25],['芋頭輪餅',25]],
  t:'수레바퀴 붕어빵',s:'동그란 틀에서 노릇하게 구워지는 수레바퀴빵. 속은 팥, 크림, 치즈.<br>"한 바퀴 돌면 또 한 번 행복해져요" 가게 구호예요.<br>가게 고양이 이름은 팥이.'},
 {zh:'鴨血',ko:'오리피 푸딩탕',tag:'清晨熬湯 · 香菜加倍',eq:'pot',cook:'stir',eo:{c:0xa83a2a,item:0x6a2a2a},awn:[0x5a2a6a,0xf0e4d0],wall:0x4a2a50,floor:[0x2e2630,0x241c26],neon:'#e8b8ff',spec:'sacks',
  v:{hs:'bun',hair:0x3a2a3a,top:0x8a5a9a,apron:0xf0e4d0},pet:'dog',who:'펑 아줌마',menu:[['鴨血臭豆腐',90],['鴨血湯',60],['大腸',65],['香菜',0]],cust:1,
  t:'새벽 육수 고수 아줌마',s:'매운 국물에 부드러운 오리피 푸딩을 담아내는 펑 아줌마는 새벽부터 육수 뼈를 고아요.<br>단골 할아버지는 20년째 같은 자리에서 고수를 듬뿍 부탁한대요.'},
 {zh:'愛玉',ko:'아이위 젤리',tag:'山上野果 · 手搓凝凍',eq:'ice',cook:'tend',eo:{c:0x9ad0a0,fruit:[0xf0e060,0xc0f0a0]},awn:[0x7ac0a0,0xf8f4d8],wall:0xd8ecd0,floor:[0x6a7a68,0x5a6a58],neon:'#d8ffb0',spec:'umbrella',
  v:{hs:'bald',hair:0xdddddd,top:0xa8d0b0,apron:0xf8f4d8,hat:'gat'},v2:{hs:'twin',hair:0x2a1c14,top:0xffe0a0,apron:0xf8f4d8,s:.7},pet:'cat',who:'궈 할아버지와 손녀',menu:[['愛玉冰',55],['檸檬愛玉',60],['愛玉仙草',60],['金桔檸檬',50]],
  t:'비밀의 투명 젤리',s:'산에서 따 온 열매를 손으로 비벼 만드는 아이위 젤리는 맑은 레몬 시럽과 함께.<br>할아버지는 손녀에게 "젤리가 굳을 때까지 기다리는 법"을 가르치고 있어요.'}
];

function buildStall(G3,Kit,D,idx){
  G=G3;var g=new T.Group(),A=rig(g),rd=SEED(idx*31+7),v=idx%4;
  g.add(Kit.shell(D.floor[0],D.wall,{side:D.wall,base:0x2a1a12}));
  floorOver(g,['chk','plank','tile','chk'][idx%4],D.floor[0],D.floor[1]);
  light(g,0xffe2b0,.85,0,2.3,1.6,9);
  var neon=D.neon,rev=(v===1);
  // 뒷벽 차양 + 간판
  var stp=CV(256,32,function(x,W,H){for(var i=0;i<16;i++){x.fillStyle=hx(i%2?D.awn[1]:D.awn[0]);x.fillRect(i*16,0,16,H*.72);x.beginPath();x.arc(i*16+8,H*.72,8,0,PI);x.fill();}});
  PL(g,stp.t&&stp,5.5,.34,0,2.7,3.58,PI,.3,1);
  sgn(g,2.7,.72,[[D.zh,.5,neon,'900'],[D.ko+'  ·  '+D.tag,.2,'#ffffff','700']],{bg:'#14100e',bd:neon,bw:6,neon:1},0,2.2,3.57,PI,.5);
  // 메뉴판 2
  var m1=NM_MENU(D,0),m2=NM_MENU(D,1);
  PL(g,m1,1.0,1.1,-2.0,1.55,3.57,PI,.2);PL(g,m2,1.0,1.1,2.0,1.55,3.57,PI,.2);
  bx(g,1.06,1.16,.04,0x5a3a22,-2.0,1.55,3.6);bx(g,1.06,1.16,.04,0x5a3a22,2.0,1.55,3.6);
  // 추억 선반(가족 사진 + 레시피 노트)
  bx(g,1.7,.04,.2,0x7a5230,0,1.22,3.52);photoFrame(g,idx*3+1,3,-.55,1.5,3.57,PI,.5);photoFrame(g,idx*3+2,2,.05,1.46,3.57,PI,.42);photoFrame(g,idx*3+3,4,.6,1.5,3.57,PI,.5);
  // 카운터 (구조 변형)
  var cw=v===1?3.1:3.6,cx=v===1?-.5:(v===3?.6:0),cz=3.12;
  if(v===3)cw=2.9;
  var ctc=D.awn[0];
  bx(g,cw,.42,.55,0x5a3a22,cx,.21,cz);bx(g,cw+.08,.05,.62,0xcfc8b8,cx,.445,cz);bx(g,cw,.12,.02,ctc,cx,.34,cz-.285);
  sgn(g,Math.min(1.6,cw*.5),.26,[[D.zh+' '+D.ko,.5,'#ffffff','900']],{bg:hx(ctc),bd:'#ffffff',bw:3},cx,.2,cz-.29,PI,.15);
  var ex=cx-(v===1?.5:.9);
  var ep=grp(g,ex,.47,cz);if(EQ[D.eq])EQ[D.eq](ep,A,D.eo||{});
  // 상인
  var V=person({top:D.v.top,bot:0x3a3a44,apron:D.v.apron,hs:D.v.hs,hair:D.v.hair,hat:D.v.hat,hatc:D.v.hatc,glasses:D.v.glasses,bow:D.v.bow,s:D.v.s||1,skin:(idx%5===0?0xeccaa8:0xf4d3b5)});
  V.position.set(ex+.62,0,3.4);V.rotation.y=PI+.4;g.add(V);
  A(function(t){var P=V.userData.P;idleP(P,t,idx);cookArms(P,t,D.cook,idx);P.head.rotation.y=Math.sin(t*.5+idx)*.35;});
  if(D.v2){var V2=person({top:D.v2.top,bot:0x3a3a44,apron:D.v2.apron,hs:D.v2.hs,hair:D.v2.hair,hat:D.v2.hat,s:D.v2.s||1});V2.position.set(ex+1.45,0,3.42);V2.rotation.y=PI+.2;g.add(V2);
    A(function(t){var P=V2.userData.P;idleP(P,t,idx+2);cookArms(P,t,'tend',idx+1);P.head.rotation.y=Math.sin(t*.6+2)*.4;});}
  // 계산대 + 노트 + 저금통 + 복고양이
  var rx=cx+cw/2-.55;
  bx(g,.34,.14,.24,0x3a3a42,rx,.54,cz);eb(g,.2,.05,.01,0xcfeaff,0x66ccff,.8,rx,.58,cz-.13);bx(g,.28,.02,.2,0xe8e0c8,rx-.45,.48,cz-.05);
  var nb=CV(128,96,function(x,W,H){x.fillStyle='#fbf3dc';x.fillRect(0,0,W,H);x.fillStyle='#6a4a3a';x.font='700 15px '+FONT;x.textAlign='left';x.fillText('家傳食譜',8,20);x.fillStyle='#8a6a5a';for(var i=0;i<5;i++)x.fillRect(8,32+i*11,W-16-(i%2)*20,2);});
  PL(g,nb,.3,.22,rx-.45,.5,cz-.05,PI).rotation.x=-PI/2-.05;
  var mc=grp(g,rx+.5-.1,.47,cz-.05);if(rx+.45<cx+cw/2){sp(mc,.07,0xffffff,0,.07,0,1,1.1,1);sp(mc,.055,0xffffff,0,.17,0);var ar=grp(mc,.06,.1,0);sp(ar,.025,0xffffff,0,.04,0,1,2,1);bx(mc,.1,.02,.03,0xe8c030,0,.1,-.05);A(function(t){ar.rotation.z=-.5+Math.sin(t*3)*.4;});}
  // 오른쪽/왼쪽 바(손님 의자)
  var bs=rev?-1:1,bxp=bs*2.62;
  if(v===1){ // 진열대 카운터를 오른쪽 벽에 + 바는 왼쪽
    bx(g,.52,.42,2.0,0x5a3a22,2.45,.21,1.5);bx(g,.58,.05,2.06,0xcfc8b8,2.45,.445,1.5);for(var i=0;i<5;i++){cy(g,.09,.07,.05,0xffffff,2.45,.5,.7+i*.38,0,12);sp(g,.05,[0xe8b858,0xd8883a,0xf0e0b0][i%3],2.45,.55,.7+i*.38);}
  }
  var bar=grp(g,rev?-2.62:2.62,0,1.6);bx(bar,.34,.05,2.1,0x7a5230,0,.5,0);bx(bar,.04,.5,2.0,0x5a3a22,bs*.15,.25,0);
  for(var i=0;i<3;i++){mug(bar,0,.51,-.7+i*.7,[0xffffff,0xe8a0a0,0xa0c8e8][i]);}
  var sts=[.7,1.4,2.1];if(v===1)sts=[.5,1.2,1.9];
  sts.forEach(function(z,k){var sx=rev?-2.24:2.24;stool(g,sx,z,[0xe85a4a,0x4a90d8,0xf0c030][(k+idx)%3],.3,.14);});
  // 손님
  if(D.cust){var Cu=person({top:[0x6aa0d8,0xf0a050,0x8ac07a,0xc88ad8][idx%4],bot:0x3a4258,hs:(idx%3?'short':'long'),hair:0x2a2018,s:.92});
    Cu.position.set(rev?-2.24:2.24,0,1.4);Cu.rotation.y=rev?-PI/2:PI/2;g.add(Cu);sitP(Cu,.3);var bw=cy(bar,.07,.05,.05,0xffffff,0,.55,.0,0,12);
    A(function(t){var P=Cu.userData.P;idleP(P,t,idx+4,true);var e=Math.max(0,Math.sin(t*1.5));P.arms[0].rotation.x=-1.0-e*.7;P.arms[1].rotation.x=-1.1;P.head.rotation.x=e*.15;});}
  // 특수 소품 (왼쪽 슬롯) + 구조 변형
  if(v===3){ // 다락 단 + 가족 매트
    bx(g,1.6,.3,1.0,0x7a5230,-2.0,.15,3.1);bx(g,1.5,.03,.9,0xe8c8a8,-2.0,.315,3.1);bx(g,.5,.2,.5,0x5a4a6a,-2.4,.4,3.0);sp(g,.14,0xf0d090,-1.6,.42,3.1,1,.7,1);
    if(D.spec!=='pillow'){var kd=person({top:0xf0a0a0,bot:0x6a7ab0,hs:'twin',hair:0x2a1c14,s:.62});kd.position.set(-1.55,.3,3.1);kd.rotation.y=PI;g.add(kd);sitP(kd,.1);A(function(t){var P=kd.userData.P;idleP(P,t,idx,true);P.head.rotation.x=.3;P.arms[0].rotation.x=-1.0;P.arms[1].rotation.x=-1.0+Math.sin(t*3)*.15;});}
  }
  if(v===2){ // 노렌(뒷주방 입구)
    var nr=CV(200,200,function(x,W,H){x.fillStyle=hx(D.awn[0]);x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='900 90px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(D.zh.charAt(0),W/2,H*.4);x.fillRect(W/2-1,H*.7,2,H*.3);x.fillRect(W*.25,0,3,H);x.fillRect(W*.75,0,3,H);});
    var no=PL(g,nr,.8,.7,-2.2,1.7,3.5,PI,.2);A(function(t){no.rotation.z=Math.sin(t*1.2+idx)*.03;});bx(g,.9,.04,.04,0x3a2a1a,-2.2,2.06,3.52);
  }
  var sp0=SPEC[D.spec];if(sp0&&!(v===3&&(D.spec==='pillow'))){try{sp0(g,A);}catch(e){}}
  if(D.spec==='pillow'&&v===3){}
  // 펫
  var pet;
  if(D.pet==='cat'){pet=cat({c:[0xe9a45d,0x9a9a9a,0x2a2a2e,0xf4efe4][idx%4],c2:0xfbeed9,dk:0xa86a38});pet.position.set(cx+cw/2-1.3,.49,cz-.05);pet.rotation.y=PI+.3;g.add(pet);loafCat(pet);pet.userData.A.rig.position.y=.04;A(function(t){catIdle(pet.userData.A,t,idx);});}
  else{pet=dog({c:[0xdca565,0xf0e6d0,0x6a4a30][idx%3],c2:0xf6e6c8});pet.position.set(rev?2.2:-2.2,0,.5);pet.rotation.y=rev?-.6:.6;g.add(pet);sitDog(pet);A(function(t){var D2=pet.userData.A;D2.tail.rotation.y=Math.sin(t*(7+idx%3))*.6;D2.head.rotation.x=-.1+Math.sin(t*1.4+idx)*.1;});}
  // 전구 줄
  var wr=grp(g,0,0,2.4);for(var li=0;li<2;li++){var zz=li?1.0:2.5;for(var b=0;b<9;b++){var bxx=-2.5+b*.625,yy=2.62-Math.sin(b/8*PI)*.18;es(g,.055,0xfff0b8,0xffd070,1.3,bxx,yy,zz);if(b<8)bx(g,.625,.008,.008,0x222222,bxx+.31,yy+.04,zz);}}
  // 사연 표지 + 플라스틱 의자 줄
  sgn(g,.95,.62,[['오늘의 사연',.17,'#f4dc8a','700'],[D.t,.24,'#ffffff','900']],{bg:'#2a1c14',bd:'#d8b060',bw:5},rev?-2.69:2.69,1.9,2.5,rev?PI/2:-PI/2,.3);
  return g;
}
function NM_MENU(D,side){return CV(200,220,function(x,W,H){x.fillStyle='#1c1612';x.fillRect(0,0,W,H);x.strokeStyle=hx(D.awn[0]);x.lineWidth=4;x.strokeRect(5,5,W-10,H-10);x.textBaseline='middle';
  var items=D.menu.slice(side*2,side*2+2);x.textAlign='center';x.fillStyle='#ffe27a';x.font='900 24px '+FONT;x.fillText(side?'人氣推薦':'菜單 MENU',W/2,24);
  items.forEach(function(it,i){var y=70+i*70;x.fillStyle='#ffffff';x.font='700 28px '+FONT;x.textAlign='center';x.fillText(it[0],W/2,y,W-20);x.fillStyle=D.neon;x.font='700 22px '+FONT;x.fillText(it[1]?'NT$ '+it[1]:'免費',W/2,y+28);});});}
NM.forEach(function(D,i){var id='nmstall'+(i+1);story(id,D.t,D.s);R[id]=function(G3,Kit){return buildStall(G3,Kit,D,i);};});

/* ───────── 탈것 공통 ───────── */
var ZT=null;
function zzz(p,A,x,y,z,ph){var t0=tcache('zz',function(){return CV(64,64,function(c,W,H){c.clearRect(0,0,W,H);c.fillStyle='#ffffff';c.font='900 44px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillText('Z',W/2,H/2);});});
  var ms=[];for(var i=0;i<2;i++){ms.push(PL(p,t0.t,.14,.14,x,y,z,PI,.9,1));}
  A(function(t){for(var i=0;i<2;i++){var k=(t*.35+i*.5+ph)%1;ms[i].position.set(x+k*.15,y+k*.35,z);ms[i].scale.setScalar(.6+k*.8);ms[i].material.opacity=1-k;}});}
function pax(g,A,o,x,z,ry,mode,ph,sy){var pr=person(o);pr.position.set(x,0,z);pr.rotation.y=ry;g.add(pr);sitP(pr,sy||.3);ph=ph||0;
  A(function(t){var P=pr.userData.P;idleP(P,t,ph,true);
    if(mode==='sleep'){P.head.rotation.z=(o.lean||.55);P.head.rotation.x=.25;P.head.rotation.y=0;P.arms[0].rotation.x=P.arms[1].rotation.x=-.5;P.up.position.y=Math.sin(t*1.4+ph)*.012;}
    else if(mode==='phone'){P.arms[0].rotation.x=-1.25;P.arms[1].rotation.x=-1.15+Math.sin(t*2.3+ph)*.05;P.head.rotation.x=.35;P.head.rotation.y=0;}
    else if(mode==='read'){P.arms[0].rotation.x=-1.3;P.arms[1].rotation.x=-1.3;P.head.rotation.x=.3+Math.max(0,Math.sin(t*.4+ph))*.1;P.head.rotation.y=0;}
    else if(mode==='window'){P.head.rotation.y=(o.look||.9)+Math.sin(t*.7+ph)*.15;P.up.position.y=Math.abs(Math.sin(t*3+ph))*.025;P.arms[0].rotation.x=-.5+Math.sin(t*3)*.3;P.arms[1].rotation.x=-.3;}
    else if(mode==='camera'){var c=Math.max(0,Math.sin(t*.9+ph));P.arms[0].rotation.x=-1.4*c-.2;P.arms[1].rotation.x=-1.4*c-.2;P.head.rotation.y=Math.sin(t*.5+ph)*.6;}
    else if(mode==='talk'){P.head.rotation.y=(o.look||0)+Math.sin(t*2.3+ph)*.12;P.arms[1].rotation.x=-.4+Math.sin(t*4+ph)*.3;P.head.rotation.x=.05+Math.sin(t*6)*.04;}
    else if(mode==='wave'){P.arms[1].rotation.x=-2.4+Math.sin(t*5+ph)*.3;P.arms[1].rotation.z=-.4;P.head.rotation.y=Math.sin(t*.8)*.4;}
    else if(mode==='sip'){var e=Math.max(0,Math.sin(t*1.2+ph));P.arms[1].rotation.x=-.3-e*1.2;P.arms[0].rotation.x=-.3;P.head.rotation.x=e*.12;P.head.rotation.y=Math.sin(t*.4+ph)*.3;}
    else {P.head.rotation.y=Math.sin(t*.6+ph)*.5;}
  });return pr;}
function carrier(p,x,y,z,col,catCol){var c=grp(p,x,y,z);bx(c,.34,.22,.24,col||0xd85a6a,0,.11,0);bx(c,.34,.02,.26,0x3a3a40,0,.23,0);bx(c,.01,.16,.2,0x222,.17,.12,0);
  for(var i=0;i<4;i++)bx(c,.01,.17,.012,0xdddddd,.172,.12,-.08+i*.053);bx(c,.34,.02,.02,0x3a3a40,0,.2,-.13);
  var k=cat({c:catCol||0xe9a45d,c2:0xfbeed9,dk:0xa86a38,s:.7});k.position.set(-.02,.0,0);k.rotation.y=PI/2;c.add(k);loafCat(k);k.userData.A.rig.position.y=.02;return k;}
function noteSign(p,id,x,y,z,ry,w,h){var s=ST[id];return sgn(p,w||.95,h||.6,[['오늘의 사연',.17,'#f4dc8a','700'],[s.t,.24,'#ffffff','900']],{bg:'#2a1c14',bd:'#d8b060',bw:5},x,y,z,ry,.35);}

/* ═════════ BUS ═════════ */
story('bus','창가 꼬마와 졸린 보리','동탄역에서 성균관대로 가는 오후 광역버스. 기사님은 졸린 승객들을 위해 라디오 볼륨을 살짝 낮춰 줘요.<br>창가의 꼬마는 처음 보는 캠퍼스가 궁금해 눈을 못 떼고, 이동장 속 고양이 "보리"는 어느새 코를 골아요.');
R.bus=function(G3,Kit){
  G=G3;var g=new T.Group(),A=rig(g);
  g.add(Kit.shell(0x3a3c46,0xc9d4e0,{side:0xd8d4c6,base:0x44464e}));
  light(g,0xfff4e0,.8,0,2.4,1.6,10);
  // 통로 러그
  var rg=CV(64,256,function(x,W,H){x.fillStyle='#7a2a38';x.fillRect(0,0,W,H);x.fillStyle='#caa24a';x.fillRect(4,0,4,H);x.fillRect(W-8,0,4,H);x.fillStyle='rgba(255,255,255,.12)';for(var i=0;i<12;i++)x.fillRect(W/2-2,i*22,4,12);});
  var r=M(new T.PlaneGeometry(1.0,5.0),TM(rg.t),g,0,.014,1.2);r.rotation.x=-PI/2;
  // 창문(양쪽) + 짐칸
  [-1,1].forEach(function(s){[.3,1.45,2.6].forEach(function(z){swin(g,A,'day',.04,.95,.8,s*2.69,1.55,z,s*PI/2,0xf0ece0);});
    bx(g,.34,.05,5.0,0xd8dce4,s*2.55,2.25,1.2);bx(g,.03,.14,5.0,0xb8bcc4,s*2.4,2.3,1.2);bx(g,.5,.5,5.1,0xc0b8a8,s*2.54,.28,1.2);});
  // 좌석 (양쪽 3열 x 2석)
  var seatC=[0x2f4f8a,0x3a5a9a];
  var rows=[.5,1.4,2.3];
  [-1,1].forEach(function(s){rows.forEach(function(z){[1.55,2.25].forEach(function(ax){vseat(g,s*ax,z,.66,seatC[(z>1?1:0)],0xeeeeee,0,.5);});});});
  // 승객
  var kid=pax(g,A,{top:0xf0c030,bot:0x3a4a78,hs:'short',hair:0x2a1c14,s:.72,look:-.9},-2.25,2.3,0,'window',1);kid.rotation.y=PI/2;kid.position.x=-2.25;  // 창쪽을 봄
  pax(g,A,{top:0xe85a6a,bot:0x3a3a48,hs:'long',hair:0x2a1c14,s:.95},-1.55,2.3,0,'talk',2);
  pax(g,A,{top:0x8a8a98,bot:0x2a2d3a,hs:'short',hair:0x2a2018,s:.95,lean:-.6},-2.25,1.4,0,'sleep',3);zzz(g,A,-2.15,1.35,1.4,0);
  pax(g,A,{top:0x6aa0c8,bot:0x3a3a48,hs:'bun',hair:0x3a2418,s:.95,glasses:1},-1.55,.5,0,'phone',4);
  var cr=carrier(g,-2.25,.34,.55,0xd85a6a,0xc8a050);A(function(t){cr.userData.A.body.scale.y=.9*(1+Math.sin(t*1.8)*.03);});
  pax(g,A,{top:0xa8c8a0,bot:0x7a6a5a,hs:'gray',hair:0xd8d8d8,s:.95,hs2:1},2.25,.5,0,'look',5);
  pax(g,A,{top:0x2a2a2a,bot:0x4a4a58,hs:'short',hair:0x1a1410,s:.95,pack:0x3a7a5a},1.55,1.4,0,'read',6);
  pax(g,A,{top:0xf0a050,bot:0x3a3a48,hs:'twin',hair:0x2a1c14,s:.95,pack:0xe86a8a},2.25,2.3,0,'sip',7);
  bag(g,1.55,.55,0x5a7ab0,.2);
  // 뒷벽(앞유리 = 기사석)
  var ws=sceneTex('day');var wt=ws.t.clone();wt.needsUpdate=true;wt.wrapS=T.RepeatWrapping;wt.repeat.x=1.2;PL(g,wt,4.8,1.45,0,1.55,3.58,PI,.4);A(function(t){wt.offset.x=(t*.03)%1;});
  bx(g,5.0,.1,.1,0x2a2a30,0,.95+.58+.08,3.58);bx(g,.1,1.5,.1,0x2a2a30,-1.2,1.55,3.58);bx(g,.1,1.5,.1,0x2a2a30,1.2,1.55,3.58);
  bx(g,5.4,.5,.55,0x2a2a32,0,.25,3.4);bx(g,5.4,.04,.58,0x555966,0,.52,3.4);
  for(var i=0;i<6;i++)eb(g,.1,.04,.02,[0x66e8ff,0xffb030,0x66ff88][i%3],[0x66e8ff,0xffb030,0x66ff88][i%3],.8,-1.7+i*.2,.53,3.15);
  // 운전석 + 기사
  vseat(g,1.0,2.82,.7,0x33363e,0x33363e,0,.62);
  var dr=person({top:0x2a3a5a,bot:0x2a2a30,hs:'short',hair:0x2a2018,hat:'cap',hatc:0x2a3a5a,glasses:1,s:1.0});dr.position.set(1.0,0,3.0);dr.rotation.y=0;g.add(dr);sitP(dr,.3);
  var wh=grp(g,1.0,.75,3.32);wh.rotation.x=-1.0;M(TOR(.2,.025,PI*2),MAT(0x222226),wh,0,0,0);bx(wh,.4,.025,.025,0x222226,0,0,0);bx(wh,.025,.2,.025,0x222226,0,-.1,0);cy(wh,.025,.025,.12,0x555,0,0,.06,0,6);
  A(function(t){var P=dr.userData.P;idleP(P,t,9,true);P.arms[0].rotation.x=-1.3;P.arms[1].rotation.x=-1.3;P.arms[0].rotation.z=Math.sin(t*.8)*.1;P.head.rotation.y=Math.sin(t*.5)*.3;wh.rotation.z=Math.sin(t*.8)*.12;});
  // 룸미러 + 방향제
  bx(g,.5,.12,.03,0x1a1a1e,0,2.1,3.5);var hh=grp(g,.0,2.04,3.46);cy(hh,.004,.004,.2,0x666,0,-.1,0,0,3);var tr=M(CONE(.05,.14),MAT(0x4aa86a),hh,0,-.28,0);A(function(t){hh.rotation.z=Math.sin(t*1.7)*.12;});
  // 행선지 표시 + 다음 정류장
  led(g,'동탄역 → 성균관대',2.6,.42,0,2.55,3.55,PI,'#ff9a30','TO SKKU · 성균관대 방면');
  led(g,'다음 정류장 곧 도착',1.5,.3,-1.9,2.1,3.55,PI,'#7aff9a');
  noteSign(g,'bus',1.9,2.15,3.55,PI);
  // 손잡이 + 하차벨 봉
  [-.75,.75].forEach(function(x,i){bx(g,.05,.05,4.6,0xc8ccd4,x,2.6,1.2);for(var k=0;k<5;k++)strap(g,A,x,-.7+k*.82,k%2?0xffcf40:0xe8e8e8,k+i);});
  [[-1.2,1.0],[1.2,2.0],[-1.2,2.8]].forEach(function(q){cy(g,.02,.02,2.6,0xd8dce4,q[0],1.3,q[1],0,8);es(g,.05,0xe83a3a,0xff2a2a,.9,q[0],1.2,q[1]);});
  // 앞문 쪽 요금함·안내문
  sgn(g,.8,.3,[['교통카드를 찍어 주세요',.4,'#ffffff','700']],{bg:'#2a6a9a'},-2.69,2.0,3.2,PI/2,.2);
  return g;
};

/* ═════════ TAXI 1 / 2 ═════════ */
story('taxi1','삼십 년 모범기사의 방향제','첫 손님을 태우던 날부터 박 기사님은 같은 자리에 방향제를 걸어 두었어요.<br>손님이 내릴 때마다 "조심히 들어가세요"는 빠뜨리지 않는 인사.<br>뒷좌석의 강아지 "콩이"는 단골 손님들의 인기 스타랍니다.');
story('taxi2','새벽 별을 태우는 택시','야간 근무를 마치고 첫차 시간 손님들을 태우는 김 기사님.<br>계기판 옆에는 딸이 그려 준 그림이 붙어 있어요.<br>"엄마, 오늘도 안전운전!" 한 줄이 가장 든든한 내비게이션이에요.');
function buildTaxi(G3,Kit,o){
  G=G3;var g=new T.Group(),A=rig(g);
  g.add(Kit.shell(o.floor,o.wall,{side:o.side,base:o.base}));
  light(g,o.lamp||0xfff0d0,.7,0,2.3,1.6,9);
  // 바닥 매트
  var mt=M(new T.PlaneGeometry(3.0,3.6),MAT(o.mat,{roughness:1}),g,0,.012,1.2);mt.rotation.x=-PI/2;
  // 도어 패널 + 창
  [-1,1].forEach(function(s){bx(g,.1,1.0,3.6,o.door,s*2.7,.5,1.2);bx(g,.06,.12,3.6,o.trim,s*2.65,1.02,1.2);swin(g,A,o.scene,.07,2.2,.9,s*2.69,1.55,1.2,s*PI/2,o.trim);
    bx(g,.1,.06,.4,0xc8ccd4,s*2.62,.9,.3);bx(g,.1,.4,.5,0x2a2a2e,s*2.65,.45,2.2);cy(g,.1,.1,.03,0x333,s*2.6,.35,2.5,0,12);});
  // 앞좌석 등받이(운전석 +x 쪽 / 조수석 -x 쪽)
  var sc=o.seat;
  [1,-1].forEach(function(s){var u=grp(g,s*1.05,0,2.55);bx(u,.8,.78,.22,sc,0,.5,0);bx(u,.34,.2,.14,sc,0,1.0,0);bx(u,.8,.14,.46,sc,0,.1,.12);bx(u,.04,.2,.04,0x555,-.12,.9,0);bx(u,.04,.2,.04,0x555,.12,.9,0);bx(u,.7,.04,.04,o.trim,0,.8,-.1);});
  // 운전자
  var dp=person(o.driver);dp.position.set(1.05,0,2.9);dp.rotation.y=0;g.add(dp);sitP(dp,.34);
  var wh=grp(g,1.05,.78,3.22);wh.rotation.x=-.95;M(TOR(.2,.024,PI*2),MAT(0x1c1c20),wh,0,0,0);bx(wh,.4,.022,.022,0x1c1c20,0,0,0);bx(wh,.022,.2,.022,0x1c1c20,0,-.1,0);
  A(function(t){var P=dp.userData.P;idleP(P,t,3,true);P.arms[0].rotation.x=-1.25;P.arms[1].rotation.x=-1.25;P.head.rotation.y=Math.sin(t*.45)*.4;wh.rotation.z=Math.sin(t*.7)*.15;});
  // 조수석 플러시
  var pl=grp(g,-1.05,.93,2.55);sp(pl,.17,o.plush,0,.2,0,1,1,.8);sp(pl,.13,o.plush,0,.44,0);[-1,1].forEach(function(s){sp(pl,.05,o.plush,s*.1,.56,0);sp(pl,.018,0x222,s*.045,.46,-.12);});sp(pl,.05,0xf6e6d0,0,.42,-.12,1.2,.8,.5);sp(pl,.02,0x222,0,.43,-.16);
  [-1,1].forEach(function(s){sp(pl,.05,o.plush,s*.14,.2,-.06,.6,1.3,.6);});A(function(t){pl.rotation.z=Math.sin(t*1.2)*.05;});
  // 앞유리 + 대시보드
  var ws=sceneTex(o.scene).t.clone();ws.needsUpdate=true;ws.wrapS=T.RepeatWrapping;ws.repeat.x=1.3;PL(g,ws,4.9,1.4,0,1.7,3.58,PI,.4);A(function(t){ws.offset.x=(t*.05)%1;});
  bx(g,5.2,.1,.1,o.trim,0,2.43,3.55);bx(g,.1,1.4,.1,o.trim,-2.4,1.7,3.55);bx(g,.1,1.4,.1,o.trim,2.4,1.7,3.55);
  bx(g,5.4,.55,.5,o.dash,0,.28,3.4);bx(g,5.4,.05,.54,o.dash2,0,.57,3.4);
  // 미터기
  bx(g,.8,.24,.2,0x1a1a1e,0,.72,3.3);
  sgn(g,.7,.16,[['4,800원',.7,'#ff5a3a','900']],{bg:'#150808',neon:1},0,.73,3.19,PI,1.0);
  sgn(g,.34,.07,[[o.meter,.8,'#6aff8a','700']],{bg:'#081408',neon:1},.0,.83,3.19,PI,.9);
  // 방향제 / 룸미러 / 대시 소품
  bx(g,.55,.13,.03,0x1c1c20,0,2.25,3.5);var hh=grp(g,.12,2.2,3.45);cy(hh,.004,.004,.2,0x666,0,-.1,0,0,3);M(CONE(.05,.14),MAT(o.fresh),hh,0,-.28,0);
  A(function(t){hh.rotation.z=Math.sin(t*1.9)*.14;});var h2=grp(g,-.12,2.2,3.45);cy(h2,.004,.004,.16,0xd8a830,0,-.08,0,0,3);sp(h2,.045,0xc8302a,0,-.19,0);bx(h2,.02,.12,.02,0xc8302a,0,-.3,0);A(function(t){h2.rotation.z=Math.sin(t*1.5+1)*.16;});
  var hu=grp(g,-1.6,.6,3.3);sp(hu,.08,0xe85a8a,0,.1,0,1,1.2,1);sp(hu,.05,0xf4d3b5,0,.24,0);bx(hu,.14,.02,.14,0x3a8a4a,0,.0,0);A(function(t){hu.rotation.z=Math.sin(t*4)*.12;});
  if(o.extra)o.extra(g,A);
  sgn(g,.8,.34,[[o.sign[0],.42,'#ffd24a','900'],[o.sign[1],.3,'#ffffff','700']],{bg:'#14141a',bd:'#ffd24a',bw:4,neon:1},2.0,1.35,3.55,PI,.5);
  noteSign(g,o.id,-1.95,1.05,3.55,PI);
  // 천장 등 + 빈차 표시
  es(g,.16,0xfff4d0,0xffe8a0,.9,0,2.62,1.8,1.4,.5,1);
  // 뒷좌석 개
  var dg=dog(o.dog);dg.position.set(-1.8,0,.9);dg.rotation.y=-.25;g.add(dg);sitDog(dg);
  bx(g,.7,.04,.6,o.blanket,-1.8,.025,.85);cy(g,.17,.17,.02,0xd8302a,-1.55,.03,.55,0,12);
  A(function(t){var D=dg.userData.A;D.tail.rotation.y=Math.sin(t*8)*.6;D.head.rotation.x=-.1+Math.sin(t*1.2)*.1;D.head.rotation.y=Math.sin(t*.7)*.5;});
  return g;
}
R.taxi1=function(G3,Kit){return buildTaxi(G3,Kit,{id:'taxi1',floor:0x2a2a30,wall:0x34343c,side:0x3a3a42,base:0x1c1c20,mat:0x4a4a54,door:0x2e2e36,trim:0x8a8a94,seat:0x6a5a4a,dash:0x1e1e24,dash2:0x3a3a42,scene:'night',meter:'모범',plush:0xc89a6a,fresh:0x4aa86a,lamp:0xffe8b8,
  driver:{top:0xf4f4f4,bot:0x1e1e28,hs:'short',hair:0xd0d0d0,hat:'cap',hatc:0x1e1e28,glasses:1,s:1.0},blanket:0xc8a860,dog:{c:0xdca565,c2:0xf6e6c8},sign:['모범택시','MODEL TAXI'],
  extra:function(g,A){bx(g,.14,.2,.14,0xe8e8e8,1.9,.65,3.25);cy(g,.06,.06,.2,0x888,1.9,.8,3.25,0,10);}});};
R.taxi2=function(G3,Kit){return buildTaxi(G3,Kit,{id:'taxi2',floor:0x3a2e2a,wall:0x5a4a40,side:0x66544a,base:0x2a1c18,mat:0x8a4a3a,door:0x6a5448,trim:0xe8d0a0,seat:0xc86a4a,dash:0x4a3430,dash2:0x6a4a3e,scene:'dusk',meter:'일반',plush:0xf0a0b0,fresh:0xf08ab0,lamp:0xffd8a0,
  driver:{top:0xf0a050,bot:0x2a2a38,hs:'bun',hair:0x2a1c14,s:1.0,bow:1},blanket:0x7ab0d8,dog:{c:0xf0e6d0,c2:0xffffff,ear:0xc8a070},sign:['일반택시','TAXI 24'],
  extra:function(g,A){var dw=CV(120,90,function(x,W,H){x.fillStyle='#fffbe8';x.fillRect(0,0,W,H);x.fillStyle='#ffcf40';x.beginPath();x.arc(30,28,14,0,7);x.fill();x.fillStyle='#e85a4a';x.fillRect(60,40,40,26);x.fillStyle='#4a9a5a';x.fillRect(0,70,W,20);x.fillStyle='#e8402a';x.font='700 12px '+FONT;x.fillText('엄마 최고!',34,16);x.strokeStyle='#8a6a3a';x.lineWidth=4;x.strokeRect(0,0,W,H);});
    PL(g,dw,.4,.3,-.85,.72,3.17,PI,.3);cy(g,.03,.03,.1,0xdddddd,.9,.64,3.25,0,8);es(g,.04,0xff4040,0xff2020,1,.9,.7,3.25);}});};

/* ═════════ SKKU TRAIN (1호선) ═════════ */
story('skkutrain','통학열차의 졸린 아침','1호선 첫차에 오르면 같은 얼굴들이 매일 같은 자리에 앉아요.<br>졸린 직장인 아저씨는 늘 성균관대 한 정거장 전에 스스로 눈을 떠요.<br>가방에서 얼굴을 내민 고양이 "라떼"는 승무원 할아버지의 비밀 단골이에요.');
R.skkutrain=function(G3,Kit){
  G=G3;var g=new T.Group(),A=rig(g);
  g.add(Kit.shell(0x5a5e68,0xe6e2d6,{side:0xe0dccf,base:0x3a3e48}));
  light(g,0xf4f8ff,.85,0,2.4,1.5,10);
  // 노란 안전선 + 바닥 줄무늬
  var yl=M(new T.PlaneGeometry(.08,5.0),MAT(0xe8c030),g,-.85,.013,1.2);yl.rotation.x=-PI/2;var y2=M(new T.PlaneGeometry(.08,5.0),MAT(0xe8c030),g,.85,.013,1.2);y2.rotation.x=-PI/2;
  // 벤치 (양쪽, 벽 따라)
  [-1,1].forEach(function(s){
    for(var k=0;k<4;k++){var z=-.15+k*.95;var col=(k===3)?0xe89a3a:0x2f6aa8;bx(g,.62,.12,.84,col,s*2.35,.32,z);bx(g,.1,.62,.84,col,s*2.65,.65,z);bx(g,.5,.2,.8,0x3a3e48,s*2.35,.1,z);}
    swin(g,A,'rail',.22,.9,.75,s*2.69,1.6,.3,s*PI/2,0xc8ccd4);swin(g,A,'rail',.22,.9,.75,s*2.69,1.6,1.5,s*PI/2,0xc8ccd4);swin(g,A,'rail',.22,.9,.75,s*2.69,1.6,2.7,s*PI/2,0xc8ccd4);
    bx(g,.1,.06,5.0,0xc8ccd4,s*2.6,2.3,1.2);cy(g,.025,.025,2.6,0xd8dce4,s*1.35,1.3,1.0,0,8);cy(g,.025,.025,2.6,0xd8dce4,s*1.35,1.3,2.4,0,8);});
  // 손잡이 (천장 레일)
  [-.9,.9].forEach(function(x,i){bx(g,.04,.04,4.6,0xd8dce4,x,2.6,1.2);for(var k=0;k<5;k++)strap(g,A,x,-.7+k*.85,0xffcf40,k+i*2);});
  // 승객
  pax(g,A,{top:0x3a3a4a,bot:0x2a2a30,hs:'short',hair:0x1a1410,s:.95,lean:.5},-2.3,1.75,PI/2,'sleep',1);zzz(g,A,-2.2,1.75,1.7,0.2);
  pax(g,A,{top:0xe86a6a,bot:0x3a4a78,hs:'long',hair:0x2a1c14,s:.95,pack:0x5a7ab0},-2.3,.8,PI/2,'phone',2);
  var tote=pax(g,A,{top:0x8aba8a,bot:0x3a3a48,hs:'twin',hair:0x3a2a1a,s:.95},-2.3,-.15,PI/2,'read',3);
  var ct=cat({c:0xf4efe4,c2:0xffffff,dk:0xc8b8a0,s:.7});ct.position.set(-2.3,.43,.4);ct.rotation.y=PI/2+.3;g.add(ct);loafCat(ct);ct.userData.A.rig.position.y=.04;A(function(t){catIdle(ct.userData.A,t,1);});
  bx(g,.26,.2,.2,0xc87a4a,-2.28,.42,.3);
  pax(g,A,{top:0xf0c030,bot:0x3a3a48,hs:'short',hair:0x3a2418,s:.95,pack:0x2a2a30,glasses:1},2.3,-.15,-PI/2,'talk',4);
  pax(g,A,{top:0x6aa0e8,bot:0x4a4a58,hs:'bun',hair:0x2a1c14,s:.95,pack:0xe8a0a0},2.3,.8,-PI/2,'talk',5);
  pax(g,A,{top:0xd8d8d8,bot:0x5a5a68,hs:'gray',hair:0xe8e8e8,s:.95},2.3,2.7,-PI/2,'sip',6);
  var st1=person({top:0x2a3a5a,bot:0x2a2a38,hs:'short',hair:0x1a1410,hat:'cap',hatc:0x2a3a5a,s:.95});st1.position.set(2.0,0,1.9);st1.rotation.y=-PI/2+.5;g.add(st1);
  A(function(t){var P=st1.userData.P;idleP(P,t,8);P.arms[0].rotation.x=-.7;P.arms[1].rotation.z=-.1+Math.sin(t*.5)*.05;P.head.rotation.y=Math.sin(t*.4)*.5;});
  // 뒷벽: 연결문 + 노선도 + 전광판
  bx(g,1.6,2.0,.08,0x8a909c,0,1.05,3.58);bx(g,.04,1.9,.1,0x555a66,0,1.05,3.55);swin(g,A,'rail',.1,.5,.7,-.38,1.6,3.5,PI,0xc8ccd4);swin(g,A,'rail',.1,.5,.7,.38,1.6,3.5,PI,0xc8ccd4);
  var mp=CV(900,110,function(x,W,H){x.fillStyle='#f8f8f8';x.fillRect(0,0,W,H);x.fillStyle='#0052a4';x.fillRect(0,H*.36,W,16);var n=['수원','화서','성균관대','의왕','당정'];
    x.textAlign='center';x.textBaseline='middle';n.forEach(function(s,i){var cx=90+i*180,hot=i===2;x.fillStyle=hot?'#e83a3a':'#ffffff';x.strokeStyle=hot?'#e83a3a':'#0052a4';x.lineWidth=6;x.beginPath();x.arc(cx,H*.36+8,hot?18:12,0,7);x.fill();x.stroke();x.fillStyle=hot?'#e83a3a':'#222';x.font=(hot?'900 ':'700 ')+(hot?30:24)+'px '+FONT;x.fillText(s,cx,H*.82);});
    x.fillStyle='#0052a4';x.font='900 24px '+FONT;x.textAlign='left';x.fillText('1',14,H*.18);});
  PL(g,mp,3.4,.42,0,2.55,3.55,PI,.3);
  led(g,'이번 역은 성균관대',2.2,.34,0,2.15,3.55,PI,'#7aff9a','Sungkyunkwan Univ.');
  noteSign(g,'skkutrain',-2.0,1.5,3.55,PI);
  // 광고 포스터
  PL(g,POST('#f0c850','#1d3a2a','동아리 모집','CLUB 2026','#ff7a5a',200,280),.5,.7,1.85,1.5,3.55,PI);
  sgn(g,.9,.3,[['우선좌석',.4,'#ffffff','900']],{bg:'#e89a3a'},-2.69,1.0,2.9,PI/2,.2);
  return g;
};

/* ═════════ SRT ═════════ */
story('srt','300km/h 속의 간식 카트','수서에서 부산까지, 승무원 은지 씨는 오늘도 간식 카트를 밀며 두 시간을 걸어요.<br>창밖 풍경이 흐릿하게 지나가도 승객의 "수고하세요" 한마디면 힘이 나요.<br>처음 한국에 온 관광객 자매는 삶은 계란에 환호했답니다.');
R.srt=function(G3,Kit){
  G=G3;var g=new T.Group(),A=rig(g);
  g.add(Kit.shell(0x4a3048,0xe8e0e8,{side:0xe0d8e0,base:0x3a2a3a}));
  light(g,0xfff0f4,.85,0,2.4,1.5,10);
  var cp=M(new T.PlaneGeometry(1.3,5.0),MAT(0x6a2a5a,{roughness:1}),g,0,.014,1.2);cp.rotation.x=-PI/2;
  var cs=M(new T.PlaneGeometry(.08,5.0),MAT(0xd8b0d0),g,0,.016,1.2);cs.rotation.x=-PI/2;
  [-1,1].forEach(function(s){
    [.2,1.45,2.7].forEach(function(z){swin(g,A,'rail',.32,.95,.7,s*2.69,1.4,z,s*PI/2,0xd8c8d8);});
    // 짐칸(유리 선반) + 짐
    bx(g,.42,.04,5.0,0xd8d0dc,s*2.5,2.15,1.2);bx(g,.03,.3,5.0,0xb8a8c0,s*2.3,2.3,1.2);
    var bg=[0x5a3a7a,0x2a6a8a,0xc84a3a,0x3a3a3a,0x8a6a3a];for(var i=0;i<5;i++)bx(g,.34,.2+(i%2)*.06,.5,bg[(i+(s>0?2:0))%5],s*2.5,2.3+(i%2)*.03,-.5+i*.95);
    bx(g,.4,.7,5.0,0x4a3a5a,s*2.55,.35,1.2);
    [.5,1.45,2.4].forEach(function(z,ri){[1.35,2.1].forEach(function(ax){var q=vseat(g,s*ax,z,.7,0x7a3a6a,0xffffff,0,.6);q.children[1].rotation.x=-.18;q.children[2].rotation.x=-.18;q.children[2].position.z=-.27;});});
  });
  // 승객
  pax(g,A,{top:0xf0e0a0,bot:0x3a4a78,hs:'long',hair:0xc8902a,s:.95,hat:'cap',hatc:0xe85a5a},-2.1,.5,0,'camera',1);
  pax(g,A,{top:0x6ab0e8,bot:0x4a4a58,hs:'short',hair:0x5a3a1a,s:.95},-1.35,.5,0,'camera',2);
  pax(g,A,{top:0xd8d8e0,bot:0x2a2a38,hs:'short',hair:0x2a2018,s:.95,glasses:1,lean:-.5},-2.1,1.45,0,'sleep',3);zzz(g,A,-2.0,1.4,1.45,0);
  pax(g,A,{top:0xe85a8a,bot:0x3a3a48,hs:'bun',hair:0x2a1c14,s:.95},-1.35,2.4,0,'phone',4);
  pax(g,A,{top:0x4a9a6a,bot:0x3a3a48,hs:'twin',hair:0x2a1c14,s:.7},2.1,1.45,0,'window',5);
  pax(g,A,{top:0x2a3a5a,bot:0x3a3a48,hs:'short',hair:0x1a1410,s:.95,glasses:1},1.35,2.4,0,'read',6);
  pax(g,A,{top:0xf0a050,bot:0x4a4a58,hs:'gray',hair:0xe0e0e0,s:.95},2.1,2.4,0,'sip',7);
  // 스낵 카트 + 승무원 (뒤쪽 통로)
  var ct=grp(g,0,0,2.95);bx(ct,.8,.7,.4,0xd8d8e0,0,.45,0);bx(ct,.84,.04,.44,0x8a8a98,0,.82,0);for(var i=0;i<3;i++){bx(ct,.78,.02,.38,0xb8b8c4,0,.2+i*.2,0);}
  [-1,1].forEach(function(s){cy(ct,.06,.06,.04,0x222,s*.34,.06,-.15,0,10).rotation.z=PI/2;});
  var cn=[0xe8402a,0x2a8ae8,0xf0c030,0x4aa86a];for(i=0;i<4;i++)cy(ct,.04,.035,.14,cn[i],-.28+i*.1,.9,-.08,0,10);
  for(i=0;i<4;i++)sp(ct,.045,0xfff4e0,.12+i*.08,.86,.0,1,1.25,1);bx(ct,.22,.06,.16,0xf0d8a0,.2,.86,.12);
  bx(ct,.74,.14,.02,0x7a2a6a,0,.62,-.21);
  var at=person({top:0x6a2a6a,bot:0x2a2a38,hs:'bun',hair:0x2a1c14,hat:'cap',hatc:0x6a2a6a,apron:0xd8b0d0,s:1.0,bow:1});at.position.set(.75,0,3.3);at.rotation.y=PI+.5;g.add(at);
  A(function(t){var P=at.userData.P;idleP(P,t,5);P.arms[0].rotation.x=-1.0+Math.sin(t*1.5)*.3;P.arms[1].rotation.x=-.4;P.head.rotation.y=Math.sin(t*.7)*.5;ct.rotation.z=Math.sin(t*2)*.01;});
  // 뒷벽: 문 + 속도 전광판 + 노선 안내
  bx(g,1.5,2.0,.08,0x8a7a92,-.0,1.05,3.58);bx(g,.04,1.9,.1,0x5a4a62,0,1.05,3.55);swin(g,A,'rail',.3,.5,.8,-.38,1.6,3.5,PI,0xd8c8d8);swin(g,A,'rail',.3,.5,.8,.38,1.6,3.5,PI,0xd8c8d8);
  var spdc=CV(256,128,function(x,W,H){x.fillStyle='#120a14';x.fillRect(0,0,W,H);x.fillStyle='#ff4a6a';x.textAlign='center';x.textBaseline='middle';x.font='900 66px '+FONT;x.fillText('300',90,H*.5);x.font='700 28px '+FONT;x.fillText('km/h',200,H*.62);x.fillStyle='#ffc8d8';x.font='700 18px '+FONT;x.fillText('수서 → 부산 · SRT',W/2,H*.12);});
  var sm=PL(g,spdc.t,1.5,.75,0,2.35,3.55,PI,1.0);var sx=spdc.x,sc=0;
  A(function(t){var v=Math.round(298+Math.sin(t*.7)*3);if(v!==sc){sc=v;sx.fillStyle='#120a14';sx.fillRect(0,18,200,110);sx.fillStyle='#ff4a6a';sx.textAlign='center';sx.textBaseline='middle';sx.font='900 66px '+FONT;sx.fillText(''+v,90,64);sx.font='700 28px '+FONT;sx.fillText('km/h',200,80);spdc.t.needsUpdate=true;}});
  noteSign(g,'srt',-2.0,2.1,3.55,PI);
  sgn(g,1.0,.3,[['SRT  Super Rapid Train',.34,'#ffffff','700']],{bg:'#6a2a5a'},2.0,2.3,3.55,PI,.3);
  return g;
};
})();
