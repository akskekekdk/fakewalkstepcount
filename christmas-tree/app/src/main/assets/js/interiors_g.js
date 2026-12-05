/* interiors_g.js — 작은 방들: stall1-8 tent1-24 boat1-6 balloon gatehouse silo2-4 hut1-12 shed1-8
 * window.ROOM_BUILDERS[id]=function(G3,Kit){...return group}; window.STORIES[id]={t,s}. 치비 주민/동물은 이 파일 안의 미니 키트로 만든다. */
(function(){
  var T=window.THREE; if(!T) return;
  window.ROOM_BUILDERS=window.ROOM_BUILDERS||{};
  var R=window.ROOM_BUILDERS;
  var G=null,K=null,MC={},GEO={},A=null,TT=0;
  var PI=Math.PI, BZ=0;

  /* ---------- 공유 지오/재질/프리미티브 ---------- */
  function geo(){ if(GEO.s) return;
    GEO.s=new T.SphereGeometry(1,14,10); GEO.c=new T.CylinderGeometry(1,1,1,14); GEO.b=new T.BoxGeometry(1,1,1);
    GEO.k=new T.ConeGeometry(1,1,12); GEO.t=new T.CylinderGeometry(0.6,1,1,12); GEO.sm=new T.TorusGeometry(1,0.18,6,12,PI);
    GEO.tor=new T.TorusGeometry(1,0.12,6,16); GEO.pl=new T.PlaneGeometry(1,1); GEO.ci=new T.CircleGeometry(1,20); }
  function M(c,o){ o=o||{}; var k=c+'|'+(o.e||'')+'|'+(o.ei||'')+'|'+(o.op||'')+'|'+(o.ds?1:0)+'|'+(o.r||'');
    if(MC[k]) return MC[k];
    var m=K.mat(c,{roughness:o.r||0.9,opacity:o.op,transparent:!!o.op});
    if(o.e){ m.emissive=new T.Color(o.e); m.emissiveIntensity=o.ei||0.6; }
    if(o.ds) m.side=T.DoubleSide; if(o.op) m.depthWrite=false;
    return (MC[k]=m); }
  function pose(m,x,y,z,rot){ m.position.set(x,y,z); if(rot){ m.rotation.set(rot[0]||0,rot[1]||0,rot[2]||0); } return m; }
  function S(p,m,x,y,z,rx,ry,rz){ var s=new T.Mesh(GEO.s,m); s.position.set(x,y,z); s.scale.set(rx,ry===undefined?rx:ry,rz===undefined?rx:rz); p.add(s); return s; }
  function C(p,m,x,y,z,r,h,rot){ var s=new T.Mesh(GEO.c,m); s.scale.set(r,h,r); pose(s,x,y,z,rot); p.add(s); return s; }
  function TP(p,m,x,y,z,r,h,rot){ var s=new T.Mesh(GEO.t,m); s.scale.set(r,h,r); pose(s,x,y,z,rot); p.add(s); return s; }
  function B(p,m,x,y,z,w,h,d,rot){ var s=new T.Mesh(GEO.b,m); s.scale.set(w,h,d); pose(s,x,y,z,rot); p.add(s); return s; }
  function KN(p,m,x,y,z,r,h,rot){ var s=new T.Mesh(GEO.k,m); s.scale.set(r,h,r); pose(s,x,y,z,rot); p.add(s); return s; }
  function TOR(p,m,x,y,z,r,rot,sy){ var s=new T.Mesh(GEO.tor,m); s.scale.set(r,sy||r,r); pose(s,x,y,z,rot); p.add(s); return s; }
  function PL(p,m,x,y,z,w,h,rot){ var s=new T.Mesh(GEO.pl,m); s.scale.set(w,h,1); pose(s,x,y,z,rot); p.add(s); return s; }
  function FLAT(p,m,x,z,w,d,y){ var s=new T.Mesh(GEO.pl,m); s.scale.set(w,d,1); s.rotation.x=-PI/2; s.position.set(x,y||0.012,z); p.add(s); return s; }
  function DISC(p,m,x,z,r,y,sz){ var s=new T.Mesh(GEO.ci,m); s.scale.set(r,sz||r,1); s.rotation.x=-PI/2; s.position.set(x,y||0.012,z); p.add(s); return s; }
  function GRP(p,x,y,z){ var g=new T.Group(); g.position.set(x,y||0,z||0); if(p) p.add(g); return g; }
  function sw(p,x,y,z,s,rgb){ return S(p,M(rgb||0xffffff),x,y,z,s); }

  /* 벽 게시판(뒷벽, 카메라 방향) */
  function board(g,lines,o,x,y,w,h,fc){
    var f=B(g,M(fc||0x9c7a4e,{r:0.8}),x,y,3.61-BZ,w+0.16,h+0.16,0.08);
    var p=K.panel(K.textTex(lines,o),w,h); p.position.set(x,y,3.55-BZ); g.add(p); return p; }
  function clockFace(g,x,y,z,r,A_){
    var rim=C(g,M(0x8a6a44),x,y,z,r,0.06,[PI/2,0,0]);
    var face=C(g,M(0xfff6e0),x,y,z-0.035,r*0.9,0.02,[PI/2,0,0]);
    var hh=GRP(g,x,y,z-0.07), mh=GRP(g,x,y,z-0.08);
    B(hh,M(0x5a4632),0,r*0.2,0,r*0.08,r*0.5,0.015); B(mh,M(0x5a4632),0,r*0.3,0,r*0.05,r*0.75,0.015);
    S(g,M(0x5a4632),x,y,z-0.09,r*0.08);
    for(var i=0;i<12;i++){ var a=i/12*PI*2; S(g,M(0x8a6a44),x+Math.sin(a)*r*0.78,y+Math.cos(a)*r*0.78,z-0.06,r*0.05); }
    A.push(function(t){ mh.rotation.z=-t*0.4; hh.rotation.z=-t*0.033; });
  }
  function flame(g,x,y,z,s,key){
    var f=GRP(g,x,y,z);
    var m1=M(0xffb04a,{e:0xff8a2a,ei:1.2,r:0.5}), m2=M(0xffe08a,{e:0xffd060,ei:1.3,r:0.5});
    KN(f,m1,0,s*0.5,0,s*0.5,s*1.2); KN(f,m2,0,s*0.38,0,s*0.28,s*0.8);
    var ph=Math.random()*6;
    A.push(function(t){ var q=1+Math.sin(t*11+ph)*0.14+Math.sin(t*17+ph)*0.08; f.scale.set(1/q*0.5+0.55,q,1/q*0.5+0.55); });
    return f; }
  function light(g,c,i,d,x,y,z){ var l=new T.PointLight(c,i*0.6,d,2); l.position.set(x,y,z); g.add(l); return l; }
  function lantern(g,x,y,z,s){ s=s||1; var q=GRP(g,x,y,z);
    C(q,M(0x6a5a48),0,0.13*s,0,0.09*s,0.03*s); C(q,M(0x6a5a48),0,-0.13*s,0,0.09*s,0.03*s);
    C(q,M(0xffe3a0,{e:0xffc866,ei:1,r:0.4}),0,0,0,0.075*s,0.24*s);
    TOR(q,M(0x6a5a48),0,0.2*s,0,0.06*s,[PI/2,0,0]);
    return q; }
  function plant(g,x,z,s){ var p=K.plant(x,0,z); if(s) p.scale.setScalar(s); g.add(p); return p; }
  function fenceRail(p,m,x,z,len,alongZ,h){ // 낮은 울타리
    var r1=alongZ?B(p,m,x,h*0.7,z,0.05,0.05,len):B(p,m,x,h*0.7,z,len,0.05,0.05);
    var r2=alongZ?B(p,m,x,h*0.3,z,0.05,0.05,len):B(p,m,x,h*0.3,z,len,0.05,0.05);
    var n=Math.round(len/0.4);
    for(var i=0;i<=n;i++){ var o=-len/2+len*i/n; if(alongZ) B(p,m,x,h/2,z+o,0.07,h,0.07); else B(p,m,x+o,h/2,z,0.07,h,0.07); } }

  /* ---------- 치비 사람 ---------- */
  function person(o){
    var g=new T.Group(), skin=M(o.skin||0xf6d5b8), cloth=M(o.cloth||0x7a9ccf), pant=M(o.pant||0x6b6f8a), dark=M(0x3a3028);
    var hairM=M(o.hair===undefined?0x6a4a38:o.hair);
    var legL=GRP(g,-0.08,0.32,0), legR=GRP(g,0.08,0.32,0);
    [legL,legR].forEach(function(l){ C(l,pant,0,-0.16,0,0.075,0.32); S(l,M(o.shoe||0x7a5a44),0,-0.31,-0.03,0.085,0.05,0.11); });
    var body=GRP(g,0,0,0);
    TP(body,cloth,0,0.5,0,0.2,0.4); if(o.apron) B(body,M(o.apron),0,0.48,-0.17,0.22,0.34,0.03);
    if(o.skirt){ TP(g,M(o.skirt),0,0.3,0,0.27,0.22); }
    var head=GRP(g,0,0.86,0);
    S(head,skin,0,0,0,0.23,0.21,0.21);
    if(o.hair!==null){ S(head,hairM,0,0.05,0.04,0.235,0.19,0.215); S(head,hairM,0,0.11,-0.1,0.2,0.08,0.1);
      if(o.hairStyle==='long'){ S(head,hairM,0,-0.14,0.1,0.22,0.24,0.1); }
      if(o.hairStyle==='bun'){ S(head,hairM,0,0.27,0.02,0.09); }
      if(o.hairStyle==='pig'){ S(head,hairM,-0.24,-0.04,0.02,0.07); S(head,hairM,0.24,-0.04,0.02,0.07); } }
    S(head,dark,-0.075,0.0,-0.195,0.026,0.03,0.015); S(head,dark,0.075,0.0,-0.195,0.026,0.03,0.015);
    var sm=new T.Mesh(GEO.sm,dark); sm.scale.set(0.05,0.05,0.05); sm.rotation.z=PI; sm.position.set(0,-0.05,-0.205); head.add(sm);
    S(head,M(0xf4a8a0),-0.13,-0.05,-0.18,0.04,0.025,0.012); S(head,M(0xf4a8a0),0.13,-0.05,-0.18,0.04,0.025,0.012);
    if(o.glasses){ var gm=M(0x5a4632); TOR(head,gm,-0.075,0.0,-0.205,0.055); TOR(head,gm,0.075,0.0,-0.205,0.055); }
    if(o.beard){ S(head,hairM,0,-0.14,-0.1,0.14,0.09,0.08); }
    if(o.hat){ var hc=M(o.hatC||0xd98b7a);
      if(o.hat==='cap'){ S(head,hc,0,0.1,0,0.24,0.13,0.23); B(head,hc,0,0.06,-0.22,0.3,0.03,0.14); }
      else if(o.hat==='straw'){ C(head,M(0xe8c878),0,0.14,0,0.4,0.03); S(head,M(0xe8c878),0,0.14,0,0.22,0.15,0.22); C(head,hc,0,0.15,0,0.225,0.03); }
      else if(o.hat==='top'){ C(head,hc,0,0.14,0,0.3,0.03); C(head,hc,0,0.3,0,0.17,0.3); C(head,M(0xe8c06a),0,0.2,0,0.175,0.05); }
      else if(o.hat==='beanie'){ S(head,hc,0,0.1,0,0.245,0.18,0.24); S(head,M(0xffffff),0,0.29,0,0.07); }
      else if(o.hat==='wizard'){ KN(head,hc,0,0.38,0,0.22,0.5); C(head,hc,0,0.14,0,0.34,0.03); S(head,M(0xf4d56a,{e:0xf4d56a,ei:0.8}),0,0.3,-0.12,0.05); }
      else if(o.hat==='sailor'){ C(head,M(0xf4f4ec),0,0.16,0,0.22,0.1); C(head,M(0x4a5a8a),0,0.12,0,0.235,0.03); }
      else if(o.hat==='hard'){ S(head,M(0xf0c040),0,0.1,0,0.24,0.14,0.23); B(head,M(0xf0c040),0,0.06,-0.22,0.28,0.03,0.12); }
    }
    var armL=GRP(g,-0.22,0.68,0), armR=GRP(g,0.22,0.68,0);
    [armL,armR].forEach(function(a){ C(a,cloth,0,-0.14,0,0.055,0.3); S(a,skin,0,-0.3,0,0.06); });
    g.userData={legL:legL,legR:legR,armL:armL,armR:armR,head:head,body:body,k:o.k||1};
    g.scale.setScalar(o.k||1);
    return g; }
  function sitPose(p,h){ var u=p.userData; u.legL.rotation.x=u.legR.rotation.x=-PI/2; p.position.y=h-0.32*u.k; }
  function idle(p,ph,amt){ var u=p.userData; ph=ph||0; amt=amt||1;
    A.push(function(t){ var s=Math.sin(t*2+ph); u.body.position.y=s*0.008*amt; u.head.rotation.z=Math.sin(t*1.3+ph)*0.05*amt; u.head.rotation.x=Math.sin(t*0.9+ph)*0.03; u.armL.rotation.z=-0.1-s*0.04*amt; u.armR.rotation.z=0.1+s*0.04*amt; }); }
  function pacer(p,x0,x1,z,sp,faceY){ var u=p.userData, x=x0, dir=1, wait=1+Math.random()*2, ph=Math.random()*5; p.position.set(x,p.position.y,z);
    A.push(function(t,dt){
      if(wait>0){ wait-=dt; p.rotation.y+=((faceY||0)-p.rotation.y)*Math.min(1,dt*6); u.legL.rotation.x*=0.8; u.legR.rotation.x*=0.8;
        u.armL.rotation.z=-0.1+Math.sin(t*2.5+ph)*0.05; u.armR.rotation.z=0.1-Math.sin(t*2.5+ph)*0.05; u.head.rotation.y=Math.sin(t*0.7+ph)*0.3; return; }
      x+=dir*sp*dt; if(x>x1){ x=x1; dir=-1; wait=2+Math.random()*2; } if(x<x0){ x=x0; dir=1; wait=2+Math.random()*2; }
      p.position.x=x; var ty=dir>0?-PI/2:PI/2; p.rotation.y+=(ty-p.rotation.y)*Math.min(1,dt*8); u.head.rotation.y=0;
      var s=Math.sin(t*9+ph); u.legL.rotation.x=s*0.6; u.legR.rotation.x=-s*0.6; u.armL.rotation.x=-s*0.5; u.armR.rotation.x=s*0.5; }); }
  function hop(m,ph,hh,sp){ var y0=m.position.y; A.push(function(t){ var v=Math.max(0,Math.sin(t*(sp||5)+ph)); m.position.y=y0+v*(hh||0.08); }); }

  /* ---------- 동물 ---------- */
  function quad(c){
    var g=new T.Group(), s=c.s||1, lh=c.lh===undefined?0.16:c.lh, br=c.br||0.15, bl=c.bl||0.2, hr=c.hr||0.12;
    var col=M(c.body), bel=M(c.belly||c.body), dk=M(0x3a3028);
    var by=lh+br*0.9;
    var body=S(g,col,0,by,0,br,br*0.95,bl+br*0.3);
    if(c.wool){ var wm=M(c.body); [[-0.1,0.07,-0.1],[0.1,0.07,-0.1],[0,0.1,0.02],[-0.09,0.05,0.12],[0.09,0.05,0.12],[0,0.04,0.2]].forEach(function(q){ S(g,wm,q[0]*br/0.15*1,by+q[1],q[2]*bl/0.2,br*0.62); }); }
    if(c.spots){ c.spots.forEach(function(q,i){ S(g,M(q),(i%2?1:-1)*br*0.75,by+br*0.25*(i%3-1),-bl*0.5+i*bl*0.35,br*0.4,br*0.38,br*0.4); }); }
    var legs=[];
    for(var i=0;i<4;i++){ var lx=(i%2?1:-1)*br*0.55, lz=(i<2?-1:1)*bl*0.7; if(lh>0.05){ C(g,c.legC?M(c.legC):col,lx,lh/2,lz,0.035,lh); S(g,c.hoof?M(c.hoof):col,lx,0.02,lz-0.01,0.042,0.03,0.05); } }
    var head=GRP(g,0,by+br*0.55,-bl-hr*0.35);
    S(head,col,0,0,0,hr,hr*0.95,hr);
    if(c.snout){ S(head,M(c.snout),0,-hr*0.3,-hr*0.75,hr*0.55,hr*0.42,hr*0.4); }
    S(head,dk,0,-hr*0.15,-hr*1.02,hr*0.17,hr*0.12,hr*0.1);
    S(head,dk,-hr*0.45,hr*0.15,-hr*0.88,hr*0.14,hr*0.17,hr*0.1); S(head,dk,hr*0.45,hr*0.15,-hr*0.88,hr*0.14,hr*0.17,hr*0.1);
    var sm=new T.Mesh(GEO.sm,dk); sm.scale.set(hr*0.3,hr*0.3,hr*0.3); sm.rotation.z=PI; sm.position.set(0,-hr*0.42,-hr*0.9); head.add(sm);
    S(head,M(0xf4a8a0),-hr*0.75,-hr*0.2,-hr*0.65,hr*0.2,hr*0.12,hr*0.08); S(head,M(0xf4a8a0),hr*0.75,-hr*0.2,-hr*0.65,hr*0.2,hr*0.12,hr*0.08);
    var ec=M(c.earC||c.body), ears=[];
    if(c.ear==='floppy'){ [-1,1].forEach(function(d){ var e=GRP(head,d*hr*0.85,hr*0.5,0); S(e,ec,d*0.01,-hr*0.5,0,hr*0.35,hr*0.7,hr*0.28); ears.push(e); }); }
    else if(c.ear==='point'){ [-1,1].forEach(function(d){ var e=KN(head,ec,d*hr*0.6,hr*1.05,0,hr*0.34,hr*0.7); e.rotation.z=-d*0.25; ears.push(e); }); }
    else if(c.ear==='round'){ [-1,1].forEach(function(d){ S(head,ec,d*hr*0.7,hr*0.85,0.01,hr*0.3,hr*0.3,hr*0.14); }); }
    else if(c.ear==='long'){ [-1,1].forEach(function(d){ var e=S(head,ec,d*hr*0.4,hr*1.6,0.02,hr*0.28,hr*1.05,hr*0.15); e.rotation.z=-d*0.12; ears.push(e); }); }
    else if(c.ear==='side'){ [-1,1].forEach(function(d){ var e=S(head,ec,d*hr*1.05,hr*0.35,0,hr*0.5,hr*0.2,hr*0.2); e.rotation.z=d*0.3; ears.push(e); }); }
    if(c.horn){ [-1,1].forEach(function(d){ KN(head,M(0xf4e8c8),d*hr*0.6,hr*1.0,0,hr*0.14,hr*0.5).rotation.z=-d*0.5; }); }
    if(c.antler){ var am=M(0xc9a070); [-1,1].forEach(function(d){ C(head,am,d*hr*0.4,hr*1.35,0,0.014,hr*0.9,[0,0,-d*0.3]); C(head,am,d*hr*0.75,hr*1.55,0,0.012,hr*0.45,[0,0,-d*0.9]); }); }
    if(c.scarf){ TOR(g,M(c.scarf),0,by+br*0.45,-bl*0.8,hr*1.0,[PI/2+0.3,0,0]); }
    var tail;
    if(c.tail==='up'){ tail=GRP(g,0,by+br*0.2,bl+br*0.2); C(tail,col,0,0.14,0,0.022,0.3); }
    else if(c.tail==='puff'){ tail=GRP(g,0,by+br*0.2,bl+br*0.5); S(tail,M(c.tailC||0xffffff),0,0.02,0.02,0.07); }
    else if(c.tail==='curl'){ tail=GRP(g,0,by+br*0.4,bl+br*0.3); TOR(tail,col,0,0,0.03,0.05,[0,0,0]); }
    else { tail=GRP(g,0,by+br*0.35,bl+br*0.3); S(tail,col,0,0.04,0.06,0.03,0.04,0.1).rotation.x=-0.6; }
    g.scale.setScalar(s);
    g.userData={head:head,tail:tail,ears:ears,body:body,s:s};
    return g; }
  function animIdle(an,ph,mode){ var u=an.userData; ph=ph||0; var y0=an.position.y;
    A.push(function(t){ u.body.scale.y=u.body.scale.y; u.head.rotation.x=Math.sin(t*1.6+ph)*(mode==='graze'?0.4:0.08)+(mode==='graze'?0.25:0); u.head.rotation.y=Math.sin(t*0.8+ph)*0.25;
      u.tail.rotation.y=Math.sin(t*(mode==='wag'?9:2.2)+ph)*(mode==='wag'?0.7:0.25); u.tail.rotation.x=0; var b=1+Math.sin(t*2.4+ph)*0.012; u.body.scale.x=u.body.scale.x; an.scale.y=u.s*b;
      u.ears.forEach(function(e,i){ e.rotation.x=Math.sin(t*3+ph+i)*0.08; }); }); }
  function bird(c){ var g=new T.Group(), s=c.s||1, col=M(c.body);
    var body=S(g,col,0,0.16,0,0.12,0.12,0.15);
    if(c.belly) S(g,M(c.belly),0,0.13,-0.05,0.1,0.1,0.1);
    var head=GRP(g,0,0.3,-0.08); S(head,col,0,0,0,0.085);
    KN(head,M(c.beak||0xf0a040),0,-0.01,-0.1,0.03,0.07,[-PI/2,0,0]);
    S(head,M(0x3a3028),-0.04,0.015,-0.07,0.015); S(head,M(0x3a3028),0.04,0.015,-0.07,0.015);
    if(c.comb) S(head,M(0xe05a4a),0,0.09,-0.01,0.03,0.04,0.05);
    if(c.wing){ var wc=M(c.wing); [-1,1].forEach(function(d){ var w=S(g,wc,d*0.115,0.17,0.02,0.03,0.08,0.11); w.rotation.z=d*0.15; }); }
    var tail=KN(g,M(c.wing||c.body),0,0.2,0.15,0.06,0.14,[-1.0,0,0]);
    [-1,1].forEach(function(d){ C(g,M(0xf0a040),d*0.04,0.04,0,0.01,0.08); });
    g.scale.setScalar(s); g.userData={head:head,body:body,tail:tail,s:s}; return g; }
  function birdIdle(b,ph,hopH){ var u=b.userData, y0=b.position.y; A.push(function(t){ u.head.rotation.x=Math.sin(t*5+ph)*0.35*(Math.sin(t*0.9+ph)>0.3?1:0.1); u.head.rotation.y=Math.sin(t*0.7+ph)*0.5; if(hopH){ var v=Math.max(0,Math.sin(t*2.2+ph*3)); b.position.y=y0+(v>0.95?(v-0.95)*hopH*20:0); } }); }
  function owl(s){ var g=new T.Group(), c=M(0xb08a62), l=M(0xe8d4b0);
    var body=S(g,c,0,0.2,0,0.16,0.2,0.14); S(g,l,0,0.17,-0.1,0.11,0.14,0.05);
    var head=GRP(g,0,0.42,-0.01); S(head,c,0,0,0,0.15,0.12,0.12);
    [-1,1].forEach(function(d){ S(head,M(0xfff4dc),d*0.06,0.01,-0.09,0.055); S(head,M(0x3a3028),d*0.06,0.01,-0.135,0.028,0.032,0.015); KN(head,c,d*0.1,0.12,0,0.04,0.09).rotation.z=-d*0.3; });
    KN(head,M(0xf0a040),0,-0.03,-0.12,0.025,0.05,[-PI/2,0,0]);
    [-1,1].forEach(function(d){ S(g,M(0x8a6a48),d*0.15,0.2,0.02,0.04,0.14,0.08); });
    g.scale.setScalar(s||1); g.userData={head:head,body:body};
    var ph=Math.random()*5; A.push(function(t){ head.rotation.y=Math.sin(t*0.5+ph)*0.6*(Math.sin(t*0.23)>0?1:0.3); head.rotation.z=Math.sin(t*0.7)*0.05; });
    return g; }

  /* ---------- 프리셋 ---------- */
  function begin(G3,Kit){ G=G3; K=Kit; geo(); A=[]; BZ=0; }
  function shellK(fc,wc,o){ var g=K.shell(fc,wc,o); g.children.forEach(function(m){ var mt=m.material; if(!mt||!mt.color) return; if(m.geometry.type==='PlaneGeometry') mt.color.multiplyScalar(0.8); else mt.emissive=mt.color.clone().multiplyScalar(0.25); }); return g; }
  function finish(g){ var arr=A, t=0; g.userData.update=function(dt){ if(dt>0.1) dt=0.1; t+=dt; for(var i=0;i<arr.length;i++) arr[i](t,dt); }; return g; }
  function place(o,x,y,z,ry,g){ o.position.set(x,y,z); if(ry) o.rotation.y=ry; g.add(o); return o; }
  function dog(c){ c=c||{}; return quad({s:c.s||1,body:c.body||0xf6efe0,earC:c.earC||0xe6d2ae,ear:'floppy',snout:c.snout||0xfff8ec,tail:'wag',lh:0.13,scarf:c.scarf,spots:c.spots,br:0.15,bl:0.2,hr:0.12}); }
  function cat(c){ c=c||{}; return quad({s:c.s||1,body:c.body||0xe8b070,ear:'point',earC:c.earC||c.body||0xe8b070,tail:'up',lh:c.lh===undefined?0.03:c.lh,br:0.13,bl:0.17,hr:0.115,spots:c.spots}); }
  function rabbit(c){ c=c||{}; return quad({s:c.s||1,body:c.body||0xf4eee6,ear:'long',earC:c.earC||0xf6c8c4,tail:'puff',lh:0.03,br:0.14,bl:0.14,hr:0.11}); }
  function sheep(){ var s=quad({s:1.0,body:0xf6f1e6,wool:true,ear:'side',earC:0x4a3c34,snout:0x4a3c34,tail:'stub',lh:0.14,br:0.17,bl:0.2,hr:0.11,legC:0x4a3c34}); return s; }
  function cow(){ return quad({s:1.0,body:0xf8f2e6,spots:[0x5a4638,0x5a4638,0x5a4638],ear:'side',earC:0xf0c8b8,snout:0xf4b8b0,tail:'stub',horn:true,lh:0.2,br:0.22,bl:0.3,hr:0.15,legC:0xf8f2e6,hoof:0x5a4638}); }
  function pig(){ return quad({s:1.0,body:0xf4b8b0,ear:'floppy',earC:0xe8a0a0,snout:0xf0a0a0,tail:'curl',lh:0.07,br:0.17,bl:0.19,hr:0.12}); }
  function deer(){ return quad({s:1.0,body:0xd2a070,belly:0xf0dcc0,spots:[0xfff2dc,0xfff2dc,0xfff2dc,0xfff2dc],ear:'side',earC:0xd2a070,snout:0xf0dcc0,antler:false,tail:'puff',tailC:0xfff2dc,lh:0.26,br:0.14,bl:0.24,hr:0.11,legC:0xc29060}); }
  function addAnimal(g,an,x,y,z,ry,ph,mode){ place(an,x,y,z,ry,g); animIdle(an,ph,mode); return an; }
  function addPerson(g,p,x,y,z,ry,ph){ place(p,x,y,z,ry,g); idle(p,ph); return p; }
  function notes(g,x,y,z,n){ // 떠오르는 음표
    var cv=document.createElement('canvas'); cv.width=cv.height=64; var c=cv.getContext('2d'); c.fillStyle='#5a4632'; c.beginPath(); c.ellipse(22,48,11,8,-0.4,0,7); c.fill(); c.fillRect(30,12,5,38); c.beginPath(); c.moveTo(34,12); c.quadraticCurveTo(52,22,44,40); c.quadraticCurveTo(48,26,34,24); c.fill();
    var tex=K.unmirror(new T.CanvasTexture(cv)), arr=[];
    for(var i=0;i<(n||4);i++){ var m=G.curveMat(new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,color:[0xe86a8a,0x5a9ad0,0xe0a030,0x6ab070][i%4]})); var p=new T.Mesh(GEO.pl,m); p.scale.set(0.22,0.22,1); g.add(p); arr.push({p:p,m:m,ph:i/(n||4)}); }
    A.push(function(t){ arr.forEach(function(q){ var u=(t*0.4+q.ph)%1; q.p.position.set(x+Math.sin(u*7+q.ph*6)*0.25+(q.ph-0.4)*0.5,y+u*1.0,z); q.p.rotation.z=Math.sin(u*9)*0.3; q.m.opacity=u<0.15?u/0.15:(1-u)*1.1; var sc=0.18+0.08*Math.sin(u*3); q.p.scale.set(sc,sc,1); }); }); }

  /* ---------- 이 파일 전용 확장 헬퍼 ---------- */
  function goat(){ return quad({s:0.95,body:0xf2ead8,ear:'side',earC:0xd8c8a8,snout:0xe8dcc0,horn:true,tail:'up',lh:0.2,br:0.16,bl:0.22,hr:0.115,legC:0xe0d4b8,hoof:0x4a3c34}); }
  function mouse(){ return quad({s:0.5,body:0xc4b8ac,ear:'round',earC:0xf0c0c0,snout:0xf0c8c8,tail:'curl',lh:0.02,br:0.12,bl:0.14,hr:0.1}); }
  function stroll(a,x0,x1,z,sp,bob){ var x=x0+Math.random()*(x1-x0), dir=Math.random()<0.5?1:-1, wait=Math.random()*2, y0=a.position.y, ph=Math.random()*6; a.position.set(x,y0,z);
    A.push(function(t,dt){ if(wait>0){ wait-=dt; a.position.y=y0; a.rotation.y+=(0-a.rotation.y)*Math.min(1,dt*5); return; }
      x+=dir*sp*dt; if(x>x1){ x=x1; dir=-1; wait=1.5+Math.random()*3; } if(x<x0){ x=x0; dir=1; wait=1.5+Math.random()*3; }
      a.position.x=x; a.position.y=y0+Math.abs(Math.sin(t*9+ph))*(bob===undefined?0.02:bob); a.rotation.y+=((dir>0?-PI/2:PI/2)-a.rotation.y)*Math.min(1,dt*8); }); }
  function flapBird(b,ph){ var u=b.userData; A.push(function(t){ u.head.rotation.x=Math.sin(t*4+ph)*0.3*(Math.sin(t*0.8+ph)>0.2?1:0.1); u.head.rotation.y=Math.sin(t*0.6+ph)*0.6; }); }
  function horse(c){
    var g=new T.Group(), col=M(c.body), mane=M(c.mane||0x3a2a20), dk=M(0x3a3028), s=c.s||1;
    var body=S(g,col,0,0.5,0.02,0.2,0.21,0.36);
    [[-0.1,-0.24],[0.1,-0.24],[-0.1,0.26],[0.1,0.26]].forEach(function(q){ C(g,col,q[0],0.17,q[1],0.04,0.34); S(g,M(c.sock||0x3a3028),q[0],0.03,q[1]-0.005,0.045,0.035,0.055); });
    var neck=GRP(g,0,0.62,-0.3); neck.rotation.x=-1.0; C(neck,col,0,0.14,0,0.1,0.3); S(g,col,0,0.62,-0.3,0.15,0.17,0.15);
    var head=GRP(neck,0,0.33,-0.02); head.rotation.x=1.25;
    S(head,col,0,0,-0.02,0.11,0.13,0.15); S(head,M(c.snout||c.body),0,-0.06,-0.14,0.07,0.065,0.09); S(head,dk,0,-0.07,-0.22,0.04,0.03,0.02);
    S(head,dk,-0.075,0.03,-0.1,0.02,0.025,0.012); S(head,dk,0.075,0.03,-0.1,0.02,0.025,0.012);
    if(c.blaze) S(head,M(0xfff6ea),0,0.02,-0.115,0.025,0.07,0.015);
    var ears=[]; [-1,1].forEach(function(d){ var e=KN(head,col,d*0.06,0.13,0.0,0.03,0.09); e.rotation.z=-d*0.15; ears.push(e); });
    for(var i=0;i<4;i++) S(neck,mane,0,0.05+i*0.08,0.09,0.045,0.07,0.05);
    S(head,mane,0,0.12,0.01,0.04,0.05,0.07);
    var tail=GRP(g,0,0.6,0.38); C(tail,mane,0,-0.17,0.03,0.035,0.4,[0.1,0,0]);
    g.scale.setScalar(s); g.userData={head:neck,tail:tail,body:body,s:s,ears:ears};
    var ph=Math.random()*6; A.push(function(t){ neck.rotation.x=-1.0+Math.sin(t*0.9+ph)*0.07+(Math.sin(t*0.25+ph)>0.8?0.4:0); tail.rotation.z=Math.sin(t*2+ph)*0.25; ears.forEach(function(e,i){ e.rotation.x=Math.sin(t*3+i+ph)*0.1; }); });
    return g; }
  function crab(){ var g=new T.Group(), r=M(0xe8584a), dk=M(0x3a3028);
    S(g,r,0,0.07,0,0.13,0.07,0.09); [-1,1].forEach(function(d){ C(g,r,d*0.05,0.12,-0.05,0.01,0.06); S(g,M(0xffffff),d*0.05,0.16,-0.05,0.025); S(g,dk,d*0.05,0.16,-0.07,0.012);
      var cl=GRP(g,d*0.15,0.09,-0.07); S(cl,r,0,0,0,0.045,0.04,0.05); S(cl,r,d*0.03,0.03,-0.02,0.03); for(var i=0;i<3;i++) C(g,r,d*(0.11+i*0.02),0.025,0.03*i-0.02,0.008,0.07,[0,0,d*1.2]); });
    return g; }
  function crane(){ var g=new T.Group(), w=M(0xfaf8f4), bl=M(0x2f2f38);
    S(g,w,0,0.42,0,0.12,0.12,0.2); S(g,bl,0,0.42,0.17,0.09,0.06,0.1);
    [-1,1].forEach(function(d){ C(g,M(0x4a4038),d*0.05,0.15,0,0.008,0.32); });
    var neck=GRP(g,0,0.5,-0.14); neck.rotation.x=-0.2; C(neck,w,0,0.2,0,0.025,0.4); var head=GRP(neck,0,0.42,0); S(head,w,0,0,0,0.045); S(head,M(0xd83a3a),0,0.04,-0.01,0.03,0.015,0.03); KN(head,M(0xe8c060),0,-0.01,-0.07,0.012,0.09,[-PI/2,0,0]); S(head,dk0(),-0.025,0.01,-0.04,0.01);
    [-1,1].forEach(function(d){ var wg=S(g,M(0xf0eee8),d*0.12,0.43,0.04,0.03,0.09,0.18); wg.rotation.z=d*0.15; });
    g.userData={head:neck,body:g}; var ph=Math.random()*5; A.push(function(t){ neck.rotation.x=-0.2+Math.sin(t*0.9+ph)*0.12+(Math.sin(t*0.3+ph)>0.85?0.6:0); head.rotation.y=Math.sin(t*0.5+ph)*0.4; });
    return g; }
  function dk0(){ return M(0x3a3028); }
  function butterfly(c){ var g=new T.Group(), wm=M(c,{ds:true,e:c,ei:0.35}), L=GRP(g,0,0,0), Rr=GRP(g,0,0,0);
    PL(L,wm,-0.06,0.01,0,0.12,0.1); PL(Rr,wm,0.06,0.01,0,0.12,0.1); S(g,dk0(),0,0,0,0.012,0.012,0.04);
    var ph=Math.random()*5; A.push(function(t){ var f=Math.sin(t*16+ph)*0.9; L.rotation.y=f; Rr.rotation.y=-f; }); return g; }
  function fly(b,cx,cy,cz,rx,ry,rz,sp,ph){ A.push(function(t){ var a=t*sp+ph; b.position.set(cx+Math.sin(a)*rx,cy+Math.sin(a*2.3)*ry,cz+Math.cos(a*0.7)*rz); b.rotation.y=Math.cos(a)*0.8; b.rotation.z=Math.sin(a*2)*0.2; }); }
  function winB(g,x,y,w,h,sky,fr){ var f=M(fr||0x7a5232); B(g,f,x,y,3.6,w+0.14,h+0.14,0.06); PL(g,M(sky||0xbfe3f4,{e:sky||0xbfe3f4,ei:0.35,ds:true}),x,y,3.56,w,h); B(g,f,x,y,3.54,0.04,h,0.03); B(g,f,x,y,3.54,w,0.04,0.03); }
  function gear(p,x,y,z,r,n,col,spd,ph){ var q=GRP(p,x,y,z), m=M(col); TOR(q,m,0,0,0,r,[0,0,0],r);
    for(var i=0;i<n;i++){ var a=i/n*PI*2; B(q,m,Math.cos(a)*r*1.1,Math.sin(a)*r*1.1,0,r*0.3,r*0.26,r*0.3,[0,0,a]); }
    for(var j=0;j<3;j++) B(q,m,0,0,0,r*1.9,r*0.1,r*0.14,[0,0,j*PI/3]); S(q,M(0x6a5030),0,0,0,r*0.2,r*0.2,r*0.2);
    A.push(function(t){ q.rotation.z=t*spd+(ph||0); }); return q; }
  function crate(p,x,y,z,w,h,d,c){ var q=GRP(p,x,y,z), m=M(c||0xc9a070), dm=M(0x8a6a44); B(q,m,0,h/2,0,w,h,d); B(q,dm,0,h*0.5,-d/2-0.004,w+0.02,0.045,0.01); B(q,dm,0,h*0.12,-d/2-0.004,w+0.02,0.045,0.01); B(q,dm,0,h*0.88,-d/2-0.004,w+0.02,0.045,0.01); return q; }
  function barrel(p,x,z,r,h,c){ var q=GRP(p,x,0,z), m=M(c||0x9a6a40); C(q,m,0,h/2,0,r,h); C(q,M(0x4a3a30),0,h*0.2,0,r*1.03,0.035); C(q,M(0x4a3a30),0,h*0.8,0,r*1.03,0.035); return q; }
  function table(p,x,z,w,d,h,c){ var q=GRP(p,x,0,z), m=M(c||0xc9a070); B(q,m,0,h,0,w,0.06,d); [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){ B(q,M(0x8a6a44),s[0]*(w/2-0.05),h/2,s[1]*(d/2-0.05),0.05,h,0.05); }); return q; }
  function shelf(p,x,y,z,w,m){ B(p,m||M(0x9a6a40),x,y,z,w,0.04,0.28); }
  function jar(p,x,y,z,c,s){ s=s||1; C(p,M(c,{r:0.4}),x,y+0.07*s,z,0.05*s,0.14*s); C(p,M(0xf4ecd8),x,y+0.15*s,z,0.052*s,0.03*s); }
  function mist(p,x,y,z,n,col){ var arr=[]; for(var i=0;i<n;i++){ var m=S(p,M(col||0xffffff,{op:0.5}),x,y,z,0.04); arr.push({m:m,ph:i/n}); }
    A.push(function(t){ arr.forEach(function(q){ var u=(t*0.5+q.ph)%1; q.m.position.set(x+Math.sin(u*5+q.ph*9)*0.05,y+u*0.5,z+Math.sin(q.ph*20)*0.04); var s=0.03+u*0.08; q.m.scale.set(s,s,s); }); }); }
  function drip(p,x,y0,z,h,col){ var d=S(p,M(col||0x8ac4e8,{e:0x6ab0e0,ei:0.4}),x,y0,z,0.015,0.025,0.015), ph=Math.random(); A.push(function(t){ var u=(t*0.9+ph)%1; d.position.y=y0-u*u*h; d.visible=u<0.95; }); }
  function netTex(){ var cv=document.createElement('canvas'); cv.width=cv.height=128; var c=cv.getContext('2d'); c.strokeStyle='#d8c690'; c.lineWidth=3; for(var i=-128;i<256;i+=16){ c.beginPath(); c.moveTo(i,0); c.lineTo(i+128,128); c.stroke(); c.beginPath(); c.moveTo(i+128,0); c.lineTo(i,128); c.stroke(); } var t=new T.CanvasTexture(cv); t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(3,4); return t; }
  function glow(c,i){ return M(c,{e:c,ei:i||0.9,r:0.5}); }
  function oar(p,x,y,z,len,a){ var q=GRP(p,x,y,z); q.rotation.z=a; B(q,M(0xb98c58),0,0,0,0.05,len,0.04); B(q,M(0xd8b078),0,len/2,0,0.15,0.34,0.03); B(q,M(0x8a6a44),0,-len/2,0,0.09,0.06,0.06); return q; }
  function sign(g,lines,x,y,w,h,bg,fg,o){ o=o||{}; return board(g,lines,{w:o.w||640,h:o.h||Math.round(640*h/w),bg:bg,fg:fg,border:o.border||'#e8d6a8',bw:10,size:o.size||0.2,top:o.top||0.34,lh:o.lh||0.42,firstBig:o.fb!==false},x,y,w,h,o.fc||0x6a4a30); }
  function sit(p,h){ sitPose(p,h); }
  function walker(g,o,x0,x1,z,sp,ph){ var p=person(o); place(p,x0,0,z,0,g); pacer(p,x0,x1,z,sp,0); return p; }
  function fpanel(p,lines,o,x,y,z,w,h){ var m=K.panel(K.textTex(lines,o),w,h); m.position.set(x,y,z); p.add(m); return m; }
  function A_sway(q,i){ A.push(function(t){ q.rotation.z=Math.sin(t*1.2+i*1.4)*0.06; }); }

  function M(c,o){ o=o||{}; var k=c+'|'+(o.e||'')+'|'+(o.ei||'')+'|'+(o.op||'')+'|'+(o.ds?1:0)+'|'+(o.r||'');
    if(MC[k]) return MC[k];
    var m=K.mat(c,{roughness:o.r||0.9,opacity:o.op,transparent:!!o.op});
    if(o.e){ m.emissive=new T.Color(o.e); m.emissiveIntensity=o.ei||0.6; } else { m.emissive=new T.Color(c).multiplyScalar(0.2); }
    if(o.ds) m.side=T.DoubleSide; if(o.op) m.depthWrite=false;
    return (MC[k]=m); }


  window.STORIES=window.STORIES||{};
  /* =====================================================================
   * G 전용 확장: 텍스처/자세/구조 헬퍼
   * ===================================================================== */
  var ST={}, TX={}, SEED=1;
  function hash(s){ var h=2166136261; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
  function seed(id){ SEED=hash(id)||1; }
  function rnd(){ SEED=(Math.imul(SEED,1664525)+1013904223)>>>0; return SEED/4294967296; }
  function pick(a){ return a[Math.floor(rnd()*a.length)]; }
  function ctex(w,h,fn){ var cv=document.createElement('canvas'); cv.width=w; cv.height=h; fn(cv.getContext('2d'),w,h); return K.unmirror(new T.CanvasTexture(cv)); }
  function bmat(tex,tr){ return G.curveMat(new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:!!tr,depthWrite:!tr})); }
  function bpanel(g,tex,x,y,z,w,h,tr){ var m=new T.Mesh(GEO.pl,bmat(tex,tr)); m.scale.set(w,h,1); m.position.set(x,y,z); g.add(m); return m; }
  function shape(g,pts,mt,x,y,z){ var sh=new T.Shape(); pts.forEach(function(p,i){ if(i) sh.lineTo(p[0],p[1]); else sh.moveTo(p[0],p[1]); });
    var geo=new T.ShapeGeometry(sh), pos=geo.attributes.position, uv=geo.attributes.uv, x0=1e9,x1=-1e9,y0=1e9,y1=-1e9, i;
    for(i=0;i<pos.count;i++){ x0=Math.min(x0,pos.getX(i)); x1=Math.max(x1,pos.getX(i)); y0=Math.min(y0,pos.getY(i)); y1=Math.max(y1,pos.getY(i)); }
    for(i=0;i<pos.count;i++) uv.setXY(i,(pos.getX(i)-x0)/(x1-x0),(pos.getY(i)-y0)/(y1-y0));
    var m=new T.Mesh(geo, mt.isTexture?bmat(mt):mt); m.position.set(x||0,y||0,z||3.56); g.add(m); return m; }
  function ngon(cx,cy,rx,ry,n){ var a=[]; for(var i=0;i<n;i++){ var t=i/n*PI*2; a.push([cx+Math.cos(t)*rx,cy+Math.sin(t)*ry]); } return a; }
  function rod(p,m,x1,y1,z1,x2,y2,z2,r){ var a=new T.Vector3(x1,y1,z1), b=new T.Vector3(x2,y2,z2), d=b.clone().sub(a), L=d.length(); if(L<1e-4) return null;
    var s=new T.Mesh(GEO.c,m); s.scale.set(r||0.015,L,r||0.015); s.position.copy(a).add(b).multiplyScalar(0.5); s.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()); p.add(s); return s; }
  function edge(p,pts,m,x,y,z,w,close){ var n=pts.length; for(var i=0;i<(close?n:n-1);i++){ var a=pts[i], b=pts[(i+1)%n]; rod(p,m,x+a[0],y+a[1],z,x+b[0],y+b[1],z,w||0.02); } }
  function arcRib(p,m,x,y,z,r,rz,tube,arc){ var s=new T.Mesh(new T.TorusGeometry(r,tube||0.03,6,28,arc||PI),m); s.position.set(x,y,z); s.rotation.z=rz||0; p.add(s); return s; }

  function skyTex(kind){ if(TX[kind]) return TX[kind];
    var P={night:['#0b1233','#262a66','#4a3a78'],dawn:['#6a7ac0','#f4b0b0','#ffe0b0'],day:['#5aaae8','#a0d4f8','#e8f6ff'],dusk:['#34346e','#d8607a','#ffb060'],rain:['#6a7480','#86909a','#a6b0b6'],snow:['#a0b0c8','#c4d0e0','#eef2f8'],aurora:['#05122a','#0a3446','#1a2a5a'],sea:['#78c0f0','#a8dcf8','#d8f0fa'],gold:['#f0a048','#f8c878','#fff0c0'],green:['#8ac8a8','#b8e0b0','#e8f4c8']}[kind]||['#5aaae8','#a0d4f8','#e8f6ff'];
    TX[kind]=ctex(256,256,function(c,w,h){ var gr=c.createLinearGradient(0,0,0,h); gr.addColorStop(0,P[0]); gr.addColorStop(0.62,P[1]); gr.addColorStop(1,P[2]); c.fillStyle=gr; c.fillRect(0,0,w,h);
      var s=11; function r(){ s=(s*9301+49297)%233280; return s/233280; } var i;
      if(kind==='night'||kind==='aurora'||kind==='dusk'){ c.fillStyle='#fff'; for(i=0;i<(kind==='dusk'?24:80);i++){ c.globalAlpha=0.35+r()*0.65; var q=r()>0.88?2:1; c.fillRect(r()*w,r()*h*0.62,q,q); } c.globalAlpha=1; }
      if(kind==='night'){ c.fillStyle='#fff6d0'; c.beginPath(); c.arc(185,52,17,0,7); c.fill(); c.fillStyle='#262a66'; c.beginPath(); c.arc(194,48,15,0,7); c.fill(); }
      if(kind==='aurora'){ for(i=0;i<3;i++){ c.strokeStyle='rgba(90,255,170,'+(0.22+i*0.06)+')'; c.lineWidth=22-i*5; c.beginPath(); c.moveTo(-10,60+i*26); c.bezierCurveTo(70,10+i*20,150,110-i*10,270,40+i*26); c.stroke(); } }
      if(kind==='rain'){ c.strokeStyle='rgba(255,255,255,0.4)'; c.lineWidth=1.5; for(i=0;i<70;i++){ var x=r()*w, y=r()*h; c.beginPath(); c.moveTo(x,y); c.lineTo(x-5,y+15); c.stroke(); } }
      if(kind==='snow'){ c.fillStyle='#fff'; for(i=0;i<70;i++){ c.beginPath(); c.arc(r()*w,r()*h,1.5+r()*2,0,7); c.fill(); } }
      if(kind==='day'||kind==='sea'||kind==='dawn'||kind==='green'){ c.fillStyle='rgba(255,255,255,0.8)'; for(i=0;i<5;i++){ var cx=r()*w, cy=30+r()*80; c.beginPath(); c.ellipse(cx,cy,28,10,0,0,7); c.ellipse(cx+16,cy-6,18,10,0,0,7); c.fill(); } }
      if(kind==='dawn'||kind==='gold'){ c.fillStyle='#fff6c8'; c.beginPath(); c.arc(128,150,26,0,7); c.fill(); }
      var gc={night:'#0e1c26',dawn:'#4a6a60',day:'#5aa860',dusk:'#241c34',rain:'#44544c',snow:'#f4f8ff',aurora:'#08161c',sea:'#2a78c0',gold:'#6a5a30',green:'#4a9a58'}[kind]||'#3a5a40';
      c.fillStyle=gc; c.beginPath(); c.moveTo(0,h); c.lineTo(0,185); for(i=0;i<=8;i++) c.lineTo(i*32,172+Math.sin(i*1.7)*16+r()*8); c.lineTo(w,h); c.fill();
      if(kind==='night'||kind==='dusk'||kind==='aurora'||kind==='dawn'||kind==='rain'){ c.fillStyle=kind==='dawn'?'#34584e':'#07121a'; for(i=0;i<9;i++){ var px=14+i*28+r()*8, ph=34+r()*30; c.beginPath(); c.moveTo(px-12,h); c.lineTo(px,h-ph-30); c.lineTo(px+12,h); c.fill(); } }
      if(kind==='dawn'){ c.fillStyle='rgba(255,230,200,0.5)'; c.fillRect(0,196,w,22); }
    }); return TX[kind]; }
  function skyWin(g,x,y,w,h,kind,round,fr){ var f=M(fr||0x7a5232);
    if(round){ var r=Math.min(w,h)/2; shape(g,ngon(0,0,r,r,24),skyTex(kind),x,y,3.56); TOR(g,f,x,y,3.57,r,[0,0,0]); }
    else { bpanel(g,skyTex(kind),x,y,3.56,w,h); B(g,f,x,y+h/2+0.03,3.55,w+0.14,0.07,0.06); B(g,f,x,y-h/2-0.03,3.55,w+0.14,0.07,0.06); B(g,f,x-w/2-0.03,y,3.55,0.07,h,0.06); B(g,f,x+w/2+0.03,y,3.55,0.07,h,0.06); } }
  function floaters(g,x,y,z,ch,col,n,spread){ var cv=document.createElement('canvas'); cv.width=cv.height=64; var c=cv.getContext('2d'); c.fillStyle='#fff'; c.font='bold 46px sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(ch,32,34);
    var tex=K.unmirror(new T.CanvasTexture(cv)), arr=[], k=n||3;
    for(var i=0;i<k;i++){ var m=G.curveMat(new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,color:col})); var p=new T.Mesh(GEO.pl,m); p.scale.set(0.2,0.2,1); g.add(p); arr.push({p:p,m:m,ph:i/k}); }
    A.push(function(t){ arr.forEach(function(q){ var u=(t*0.3+q.ph)%1; q.p.position.set(x+Math.sin(u*6+q.ph*9)*(spread||0.2),y+u*0.7,z); q.m.opacity=u<0.2?u/0.2:(1-u)*1.2; var s=0.14+0.08*Math.sin(u*3); q.p.scale.set(s,s,1); }); }); }

  /* ---------- 자세/동작 ---------- */
  function sitP(p,h){ var u=p.userData; u.legL.rotation.x=u.legR.rotation.x=PI/2; p.position.y=h-0.32*u.k; }
  function lieP(p,x,y,z,ry){ p.rotation.order='YXZ'; p.rotation.set(PI/2,ry||0,0); p.position.set(x,y,z); }
  function act(p,type,ph){ var u=p.userData; ph=ph||0; type=type||'idle';
    A.push(function(t){ var s=Math.sin(t*2+ph), f=Math.sin(t*7+ph), aL=-0.1-s*0.04, aR=0.1+s*0.04, xL=0, xR=0, hx=Math.sin(t*0.9+ph)*0.03, hy=0;
      switch(type){
        case 'wave': aR=2.6+f*0.35; break;
        case 'point': xR=-1.5; aR=0.05; hx=-0.25; hy=Math.sin(t*0.5+ph)*0.3; break;
        case 'write': xR=-0.9+f*0.1; xL=-0.7; aL=0.05; aR=-0.05; hx=0.3; break;
        case 'stir': xR=-0.9+Math.sin(t*5+ph)*0.15; aR=-0.1+Math.cos(t*5+ph)*0.2; xL=-0.5; aL=0.05; hx=0.25; break;
        case 'sleep': hx=0.5+s*0.03; aL=-0.05; aR=0.05; break;
        case 'read': xL=-1.0; xR=-1.0; aL=0.15; aR=-0.15; hx=0.35+Math.sin(t*0.3+ph)*0.05; break;
        case 'cheer': aL=-2.6-f*0.3; aR=2.6+f*0.3; break;
        case 'hold': xR=-0.8; xL=-0.8; aL=0.2; aR=-0.2; break;
        case 'shh': xR=-1.2; aR=-0.4; hx=0.05; break;
        case 'drum': xL=-1.0+Math.sin(t*9+ph)*0.5; xR=-1.0-Math.sin(t*9+ph)*0.5; aL=0.1; aR=-0.1; hx=Math.sin(t*4.5)*0.1; break;
        case 'strum': xR=-1.0; xL=-0.7; aR=-0.2+Math.sin(t*10+ph)*0.15; aL=0.3; hx=0.25; break;
        case 'sway': p.rotation.z=Math.sin(t*1.2+ph)*0.06; break;
        case 'salute': xR=-2.2; aR=-0.9; break;
        case 'up': aL=-2.9; aR=2.9; hx=-0.15; break;
        case 'hammer': xR=-1.6+Math.abs(Math.sin(t*5+ph))*1.0; xL=-0.5; hx=0.2; break;
      }
      u.armL.rotation.z=aL; u.armR.rotation.z=aR; u.armL.rotation.x=xL; u.armR.rotation.x=xR; u.head.rotation.x=hx; if(hy||type==='point'||type==='look') u.head.rotation.y=hy;
    }); }
  function who(g,o,x,z,ry,a,ph,sitH){ var p=person(o); place(p,x,0,z,ry||0,g); if(sitH!==undefined&&sitH!==null) sitP(p,sitH); act(p,a||'idle',ph||0); return p; }

  /* ---------- 재사용 소품 ---------- */
  function bag(p,x,z,len,col,o){ o=o||{}; var q=GRP(p,x,0,z); if(o.rot) q.rotation.y=o.rot;
    S(q,M(col),0,0.11,0,len/2,0.11,0.29); S(q,M(o.pil||0xfff6e8),-len/2+0.22,0.19,0,0.2,0.07,0.2); B(q,M(o.zip||0xfff4e0),0.1,0.215,0,len*0.55,0.012,0.04); return q; }
  function bed(p,x,z,w,d,qc,fc,pc){ var q=GRP(p,x,0,z); B(q,M(fc||0x8a6a44),0,0.18,0,w,0.18,d); B(q,M(0xf4ecd8),0,0.32,0,w-0.06,0.1,d-0.06); B(q,M(qc),0.1,0.39,0,w*0.7,0.07,d-0.02); S(q,M(pc||0xfff6e8),-w/2+0.2,0.42,0,0.17,0.07,0.2); return q; }
  function bookTex(w,h){ return ctex(w,h,function(c){ var s=3, r=function(){ s=(s*9301+49297)%233280; return s/233280; }; c.fillStyle='#4a3a28'; c.fillRect(0,0,w,h); var rows=Math.max(1,Math.round(h/54)), rh=h/rows;
    for(var k=0;k<rows;k++){ var x=4; c.fillStyle='#6a5030'; c.fillRect(0,(k+1)*rh-6,w,6); while(x<w-10){ var bw=8+r()*14, bh=rh*(0.62+r()*0.3); c.fillStyle=['#d8685a','#e8b04a','#5a9ac8','#6ab878','#a878c8','#f0e0c0','#c88a5a','#4a7a8a'][Math.floor(r()*8)]; c.fillRect(x,(k+1)*rh-6-bh,bw,bh); c.fillStyle='rgba(255,255,255,0.35)'; c.fillRect(x+bw*0.3,(k+1)*rh-6-bh+6,2,bh*0.4); x+=bw+1; } } }); }
  function bookwall(g,x,y,z,w,h){ B(g,M(0x6a4a30),x,y,z+0.04,w+0.12,h+0.12,0.08); bpanel(g,bookTex(Math.round(w*180),Math.round(h*180)),x,y,z-0.02,w,h); }
  function rope(g,x1,y1,z1,x2,y2,z2,c){ return rod(g,M(c||0xc9a878),x1,y1,z1,x2,y2,z2,0.012); }
  function ropeCoil(p,x,z,c,s){ s=s||1; var q=GRP(p,x,0.04*s,z); for(var i=0;i<3;i++) TOR(q,M(c||0xd8c090),0,i*0.035*s,0,0.15*s-i*0.01,[PI/2,0,0],0.15*s); return q; }
  function pennants(g,x0,x1,y,z,n,cols,sag){ var m=null; rope(g,x0,y,z,x1,y,z,0x8a6a44); for(var i=0;i<n;i++){ var u=(i+0.5)/n, x=x0+(x1-x0)*u, yy=y-(sag||0.1)*Math.sin(u*PI); KN(g,M(cols[i%cols.length]),x,yy-0.1,z-0.01,0.07,0.2,[0,0,PI]); } }
  function bunting(g,y,cols,z){ pennants(g,-2.4,2.4,y,z||3.54,12,cols,0.18); }
  function hearts(g,y,n){ for(var i=0;i<n;i++){ var u=(i+0.5)/n; S(g,M(0xf08a9a,{e:0xf06a8a,ei:0.4}),-2.3+4.6*u,y-0.12*Math.sin(u*PI),3.52,0.06,0.06,0.02); } }
  function fairy(g,y,n,cols,sag){ for(var i=0;i<n;i++){ var u=(i+0.5)/n; var c=cols[i%cols.length]; S(g,glow(c,1.0),-2.4+4.8*u,y-(sag||0.25)*Math.sin(u*PI),3.5,0.04); } rope(g,-2.4,y,3.5,0,y-(sag||0.25),3.5,0x3a3a3a); rope(g,0,y-(sag||0.25),3.5,2.4,y,3.5,0x3a3a3a); }
  function swing(q,amp,sp,ph){ A.push(function(t){ q.rotation.z=Math.sin(t*(sp||1.2)+(ph||0))*(amp||0.08); }); }
  function hang(g,x,y,z,len,obj,amp,ph){ var q=GRP(g,x,y,z); rod(q,M(0x6a5a48),0,0,0,0,-len,0,0.008); obj.position.y=-len; q.add(obj); swing(q,amp||0.07,1.1,ph||0); return q; }
  function chest(g,x,z,open,gold){ var q=GRP(g,x,0,z); B(q,M(0x7a4a2a),0,0.2,0,0.7,0.4,0.42); B(q,M(0xd8b048),0,0.2,-0.215,0.72,0.06,0.02); B(q,M(0xd8b048),0,0.2,-0.215,0.06,0.4,0.02);
    var lid=GRP(q,0,0.4,0.21); B(lid,M(0x8a5a32),0,0.09,-0.21,0.72,0.1,0.44); if(open) lid.rotation.x=PI/2+0.45+0.0; if(gold){ for(var i=0;i<7;i++) S(q,glow(0xffd24a,1.0),-0.22+(i%4)*0.15,0.43+(i>3?0.04:0),-0.08+(i>3?0.1:-0.05),0.07,0.045,0.07); }
    return q; }
  function tag(g,lines,x,y,z,w,h,bg,fg,ry){ var m=fpanel(g,lines,{w:256,h:Math.round(256*h/w),bg:bg||'#fdf4e3',fg:fg||'#5a4632',size:0.34,top:0.5,lh:1,border:'#c8a878',bw:6},x,y,z,w,h); if(ry) m.rotation.y=ry; return m; }
  function ttl(g,id,x,y,w,h,bg,fg,o){ var t=ST[id]?ST[id][0]:id, ls=[t], si=-1, bd=1e9; for(var qi=1;qi<t.length-1;qi++){ if(t[qi]===' '&&Math.abs(qi-t.length/2)<bd){ bd=Math.abs(qi-t.length/2); si=qi; } } if(si>0&&t.length>5) ls=[t.slice(0,si),t.slice(si+1)];
    var mx=0; ls.forEach(function(l){ mx=Math.max(mx,l.length); }); var H=Math.round(640*h/w), px=Math.min(H*0.55/(ls.length>1?1.35:1),600/Math.max(2,mx)), sz=px/H;
    return sign(g,ls,x,y,w,h,bg||'#6a4a30',fg||'#fdf4e0',Object.assign({fb:false,size:sz,top:ls.length>1?0.32:0.5,lh:ls.length>1?0.4:1},o||{})); }
  function pegs(g,x,y,z,w,h,items){ B(g,M(0xb08a5a),x,y,z,w,h,0.05); for(var i=0;i<items.length;i++){ var it=items[i], px=x-w/2+w*(i+0.5)/items.length; B(g,M(0xd8c098),px,y,z-0.03,0.2,h*0.62,0.01); B(g,M(it[0]),px,y+h*0.12,z-0.045,it[1],it[2],0.03); B(g,M(0x6a5a48),px,y-h*0.2,z-0.045,0.06,h*0.28,0.03); } }
  function shine(g,x,y,z,c,r){ var s=S(g,glow(c||0xffe9a0,0.7),x,y,z,r||0.03); return s; }
  function cone(g,x,y,z,r,h,c,rot,o){ return KN(g,M(c,{op:o||0.22,e:c,ei:0.8}),x,y,z,r,h,rot); }
  function dust(g,x,y,z,n,w,h){ var arr=[]; for(var i=0;i<n;i++){ arr.push({m:S(g,M(0xfff4d0,{e:0xfff4d0,ei:0.8,op:0.6}),x,y,z,0.012),ph:i/n}); } A.push(function(t){ arr.forEach(function(q,i){ q.m.position.set(x+Math.sin(t*0.3+q.ph*9)*w,y+Math.sin(t*0.4+i)*h,z+Math.cos(t*0.25+i*3)*0.15); }); }); }
  function stool(p,x,z,h,c){ var q=GRP(p,x,0,z); C(q,M(c||0x9a7a50),0,h,0,0.17,0.05); [-1,1].forEach(function(a){ [-1,1].forEach(function(b){ B(q,M(0x7a5a38),a*0.1,h/2,b*0.1,0.04,h,0.04); }); }); return q; }
  function cloak(p,x,y,z,c,w,h,ph){ var q=GRP(p,x,y,z); B(q,M(c,{ds:true}),0,-h/2,0,w,h,0.03); A.push(function(t){ q.rotation.z=Math.sin(t*1.3+(ph||0))*0.05; q.rotation.x=Math.sin(t*0.9+(ph||0))*0.04; }); return q; }
  function wavePanel(g,x,y,z,w,h,rot,c1,c2,ph){ var q=GRP(g,x,y,z); var sg=0; for(var i=0;i<4;i++){ S(q,M(i%2?c1:c2),0,-h*0.2+i*h*0.14,-0.01*i,w*0.5,h*0.07,0.02); } A.push(function(t){ q.rotation.z=Math.sin(t*1.1+(ph||0))*0.05; }); return q; }

  /* 포트홀: 파도가 움직이고 수평선이 흔들리는 동그란 창 */
  function seaTex(c1,c2,line){ var key='sea'+c1+c2+line; if(TX[key]) return TX[key];
    TX[key]=ctex(256,128,function(c,w,h){ c.clearRect(0,0,w,h); var gr=c.createLinearGradient(0,h*0.35,0,h); gr.addColorStop(0,c1); gr.addColorStop(1,c2); c.fillStyle=gr; c.beginPath(); c.moveTo(0,h*0.4); for(var x=0;x<=w;x+=8) c.lineTo(x,h*0.4+Math.sin(x/w*PI*4)*5); c.lineTo(w,h); c.lineTo(0,h); c.fill();
      c.strokeStyle=line; c.lineWidth=3; for(var r=0;r<4;r++){ c.beginPath(); for(var x2=0;x2<=w;x2+=8){ var y=h*(0.52+r*0.12)+Math.sin(x2/w*PI*(4+r)*1+r)*5; if(x2) c.lineTo(x2,y); else c.moveTo(x2,y); } c.stroke(); } });
    TX[key].repeat.x=-0.5; return TX[key]; }
  function porthole(g,x,y,z,r,sky,c1,c2,ph,ring){ var q=GRP(g,x,y,z), rm=M(ring||0xb8964a,{r:0.4});
    var rk=GRP(q,0,0,0); var d=new T.Mesh(GEO.ci,bmat(skyTex(sky))); d.scale.set(r,r,1); d.position.z=0.02; rk.add(d);
    var st=seaTex(c1||'#3a8ac8',c2||'#1a4a88','rgba(255,255,255,0.45)'); var sm=new T.Mesh(GEO.ci,bmat(st,true)); sm.scale.set(r,r,1); sm.position.z=0.01; rk.add(sm);
    TOR(q,rm,0,0,0,r*1.08,[0,0,0]); for(var i=0;i<6;i++){ var a=i/6*PI*2; S(q,rm,Math.cos(a)*r*1.18,Math.sin(a)*r*1.18,0,0.03); }
    A.push(function(t){ rk.rotation.z=Math.sin(t*0.9+ph)*0.1; rk.position.y=Math.sin(t*0.9+ph+1)*0.03; st.offset.x=1+t*0.04; st.offset.y=Math.sin(t*1.3+ph)*0.03; });
    return q; }
  function sunTex(){ return null; }
  function plankWall(g,c,n,y0,dy){ var m=M(c); for(var i=0;i<n;i++) B(g,m,0,y0+i*dy,3.585,5.4,0.025,0.02); }
  function ribs(g,m,zs){ zs.forEach(function(z){ [-1,1].forEach(function(d){ B(g,m,d*2.7,1.45,z,0.14,2.9,0.2); B(g,m,d*2.5,2.8,z,0.5,0.14,0.2,[0,0,-d*0.5]); }); }); }
  function mapTex(kind){ var key='map'+kind; if(TX[key]) return TX[key];
    TX[key]=ctex(256,192,function(c,w,h){ c.fillStyle=kind==='sea'?'#e8d8a8':'#ecdcb4'; c.fillRect(0,0,w,h); c.strokeStyle='#b89a60'; c.lineWidth=4; c.strokeRect(5,5,w-10,h-10);
      if(kind==='sea'){ c.fillStyle='#9ac8d8'; c.fillRect(10,10,w-20,h-20); c.fillStyle='#e0c890'; c.beginPath(); c.ellipse(70,70,40,24,0.3,0,7); c.ellipse(180,120,34,26,-0.4,0,7); c.fill(); c.strokeStyle='#c0402a'; c.lineWidth=3; c.setLineDash([6,5]); c.beginPath(); c.moveTo(70,70); c.quadraticCurveTo(120,30,150,100); c.lineTo(180,120); c.stroke(); c.setLineDash([]); c.strokeStyle='#c0402a'; c.lineWidth=6; c.beginPath(); c.moveTo(168,108); c.lineTo(192,132); c.moveTo(192,108); c.lineTo(168,132); c.stroke(); }
      else { c.fillStyle='#b8d4a0'; c.beginPath(); c.moveTo(14,150); c.quadraticCurveTo(60,40,110,110); c.quadraticCurveTo(160,20,240,140); c.lineTo(240,176); c.lineTo(14,176); c.fill(); c.fillStyle='#7ab4d8'; c.beginPath(); c.ellipse(150,140,40,16,0,0,7); c.fill(); c.strokeStyle='#c0402a'; c.lineWidth=3; c.setLineDash([5,5]); c.beginPath(); c.moveTo(30,160); c.quadraticCurveTo(80,70,130,120); c.lineTo(200,60); c.stroke(); c.setLineDash([]); c.fillStyle='#d83a3a'; [[30,160],[130,120],[200,60]].forEach(function(p){ c.beginPath(); c.arc(p[0],p[1],6,0,7); c.fill(); }); } });
    return TX[key]; }
  function paintTex(kind){ var key='paint'+kind; if(TX[key]) return TX[key];
    TX[key]=ctex(128,96,function(c,w,h){ var gr=c.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#f8b878'); gr.addColorStop(0.6,'#f4d098'); gr.addColorStop(1,'#88b8d0'); c.fillStyle=gr; c.fillRect(0,0,w,h); c.fillStyle='#5a8aa8'; c.fillRect(0,60,w,36); c.fillStyle='#4a6a58'; c.beginPath(); c.moveTo(0,62); c.lineTo(30,34); c.lineTo(60,62); c.lineTo(90,40); c.lineTo(128,62); c.fill(); c.fillStyle='#fff0b0'; c.beginPath(); c.arc(90,28,10,0,7); c.fill(); });
    return TX[key]; }

  /* =====================================================================
   * 텐트 24종
   * ===================================================================== */
  function tentBase(id,o){
    var g=shellK(o.floor||0x6a5a40,o.fab,{rug:o.rug,side:o.fab2||o.fab,base:o.fab2||0x5a4a38});
    var zip=M(o.zip||0xf4ecd8), fl=M(o.fab2||0x8a6a50,{ds:true}), pole=M(0x6a5a48), ty=o.type, sk=o.sky, i;
    if(ty==='ridge'){ var P=[[-0.95,0],[0.95,0],[0.14,2.2],[-0.14,2.2]]; shape(g,P,skyTex(sk),0,0.35,3.57); edge(g,P,zip,0,0.35,3.55,0.025,true);
      shape(g,[[-0.95,0],[-1.6,0],[-0.16,2.5],[-0.14,2.2]],fl,0,0.35,3.575); shape(g,[[0.95,0],[1.6,0],[0.16,2.5],[0.14,2.2]],fl,0,0.35,3.575);
      B(g,pole,0,2.84,3.5,5.5,0.07,0.07); S(g,zip,-1.1,0.75,3.54,0.05); S(g,zip,1.1,0.75,3.54,0.05); }
    else if(ty==='dome'){ shape(g,ngon(0,1.55,1.0,1.0,26),skyTex(sk),0,0,3.57); TOR(g,zip,0,1.55,3.55,1.0,[0,0,0]); arcRib(g,pole,0,0.02,3.5,2.62,0,0.04); arcRib(g,pole,-1.55,0.02,3.5,1.0,0,0.035); arcRib(g,pole,1.55,0.02,3.5,1.0,0,0.035); S(g,zip,0,0.55,3.54,0.05); }
    else if(ty==='wall'){ var W=[[-1.05,0.55],[1.05,0.55],[1.05,2.05],[0,2.4],[-1.05,2.05]]; shape(g,W,skyTex(sk),0,0,3.57); edge(g,W,zip,0,0,3.55,0.03,true);
      B(g,fl,-1.2,1.35,3.55,0.4,1.85,0.05); B(g,fl,1.2,1.35,3.55,0.4,1.85,0.05); S(g,M(0xf0d070),-1.0,1.3,3.52,0.07); S(g,M(0xf0d070),1.0,1.3,3.52,0.07);
      [-1,1].forEach(function(d){ B(g,pole,d*2.6,1.45,3.5,0.1,2.9,0.1); }); B(g,pole,0,2.86,3.5,5.4,0.08,0.08); }
    else { shape(g,[[-0.5,0],[0.5,0],[0.4,1.9],[0,2.3],[-0.4,1.9]],skyTex(sk),0,0.3,3.57); edge(g,[[-0.5,0],[0.5,0],[0.4,1.9],[0,2.3],[-0.4,1.9]],zip,0,0.3,3.55,0.03,true);
      for(i=0;i<7;i++) rod(g,pole,0,2.85,3.5,(i-3)*0.8,0,3.5,0.035); TOR(g,pole,0,2.85,3.48,0.12,[0,0,0]); S(g,fl,-1.2,1.0,3.5,0.5,1.4,0.03); S(g,fl,1.2,1.0,3.5,0.5,1.4,0.03); }
    var sd=o.sd||1; ttl(g,id,sd*1.85,2.33,1.05,0.5,o.sbg||'#4a3a2a',o.sfg||'#fdf4e0');
    var lt=GRP(null,0,0,0); lantern(lt,0,0,0,1.0); hang(g,o.lx===undefined?-sd*1.75:o.lx,2.86,o.lz||3.25,0.55,lt.children[0],0.06,o.ph||0);
    light(g,o.lc||0xffd8a0,0.9,9,0,2.3,1.6);
    return g; }

  var TENTS={
  1:{type:'ridge',fab:0xe8b8a0,fab2:0xb87868,floor:0x6a4a40,rug:0xa85a64,sky:'night',fn:function(g){
      bag(g,-0.1,3.3,3.1,0xc8707e,{pil:0xfff0f0,zip:0xffe8ee});
      who(g,{cloth:0x7a9ccf,hair:0x3a2a20},0.45,3.25,0,'idle',0,0.22); who(g,{cloth:0xf4a8b0,hair:0x6a3a28,hairStyle:'long',skirt:0xf08a9a},-0.3,3.25,0,'idle',1.5,0.22);
      hearts(g,2.1,11); floaters(g,0.05,1.2,3.1,'♥',0xf06a8a,3,0.25);
      var t=table(g,1.85,3.05,0.5,0.4,0.45,0xc9a070); C(t,M(0xf4ecd8),-0.1,0.58,0,0.06,0.22); C(t,M(0xe86a5a),0.1,0.52,0,0.05,0.1); C(t,M(0x5a9ad0),0.17,0.52,0.05,0.05,0.1);
      [[-2.0,2.7],[-1.8,2.55]].forEach(function(q,i){ S(g,M(0x8a4a3a),q[0],0.07,q[1],0.1,0.07,0.17); });
      tag(g,['우리 첫 사진','♥ 2019'],-2.05,1.15,3.55,0.7,0.5); }},
  2:{type:'dome',fab:0x9ac8e8,fab2:0x6a98c8,floor:0x5a6a80,rug:0xe8a0b8,sky:'night',sd:-1,fn:function(g){
      [[-1.5,3.15,0xe8707a],[0.0,3.3,0x6ab0e8],[1.45,3.15,0xf4c84a]].forEach(function(q,i){ bag(g,q[0],q[1],1.5,q[2]);
        var k=person({cloth:[0xf08a8a,0x7ab0f0,0xf4d870][i],hair:[0x3a2a20,0x8a5a38,0x2a2a2a][i],hairStyle:i===1?'pig':null,k:0.78}); place(k,q[0]+0.3,0,q[1]-0.02,0,g); sitP(k,0.22); act(k,['point','cheer','hold'][i],i*1.3); });
      cone(g,1.2,0.62,3.0,0.2,0.5,0xfff0b0,[0.3,0,0.4]);
      var gh=GRP(null,0,0,0); S(gh,M(0xffffff),0,0,0,0.15,0.19,0.13); KN(gh,M(0xffffff),0,-0.2,0,0.15,0.2,[PI,0,0]); S(gh,M(0x3a3028),-0.05,0.04,-0.12,0.025); S(gh,M(0x3a3028),0.05,0.04,-0.12,0.025); hang(g,-0.8,2.85,3.3,0.7,gh,0.1,1);
      [[-2.45,2.2,0xf4a8c0],[-2.45,2.55,0xa8d0f0],[-2.4,2.9,0xf8e8a0],[-2.45,2.4,0xc8e8b0]].forEach(function(q,i){ S(g,M(q[2]),q[0],0.12+(i>2?0.17:0),q[1],0.22,0.1,0.2); });
      var cr=crate(g,2.45,0,2.2,0.4,0.3,0.4,0xe8c070); [0xf08a3a,0x5ab0e8,0xe8584a].forEach(function(c,i){ B(g,M(c),2.4+i*0.03,0.35,2.2+(i-1)*0.1,0.2,0.1,0.09,[0,i*0.4,0]); }); jar(g,2.45,0.3,2.7,0xf08a9a,1.1);
      tag(g,['어른 출입금지','(엄마 빼고)'],-1.95,1.3,3.55,0.7,0.45); }},
  3:{type:'ridge',fab:0x6a7a98,fab2:0x4a5a78,floor:0x4a4a50,rug:0x8a5a4a,sky:'night',sd:-1,sbg:'#2a3050',lc:0xffe0b0,fn:function(g){
      var tp=GRP(g,0.55,0,2.95); [[-0.25,-0.2],[0.25,-0.2],[0,0.28]].forEach(function(q){ rod(tp,M(0x8a6a44),0,0.95,0,q[0],0,q[1],0.02); }); C(tp,M(0xe8e0c8),0,1.15,0.12,0.07,0.95,[0.8,0,0]); C(tp,M(0x3a3a48),0,0.75,-0.17,0.09,0.2,[0.8,0,0]); S(tp,M(0xf0d070,{e:0xf0d070,ei:0.6}),0,1.5,0.5,0.08);
      who(g,{cloth:0xc87a4a,hair:0xe8e4dc,beard:true,hat:'beanie',hatC:0x8a3a3a,k:1.05,pant:0x5a5a6a},-1.0,2.85,PI,'point',0,0.28); stool(g,-1.0,2.85,0.28);
      bag(g,1.45,3.3,1.7,0xe8a0b0,{zip:0xffffff}); var gd=person({cloth:0xf4d870,hair:0x3a2a20,hairStyle:'pig',k:0.8}); lieP(gd,1.95,0.2,3.3,-PI/2); g.add(gd); act(gd,'sleep',0); floaters(g,0.9,0.7,3.2,'z',0xffffff,3,0.1);
      var m=table(g,-1.9,3.2,0.5,0.4,0.4,0xc9a070); C(m,M(0xe8e0d0),0,0.52,0,0.06,0.18); mist(g,-1.9,0.7,3.2,3,0xffffff);
      bpanel(g,skyTex('night'),-1.9,1.35,3.5,0.6,0.8); B(g,M(0x6a4a30),-1.9,1.35,3.53,0.7,0.9,0.04); tag(g,['별 지도','777개째'],-1.9,0.8,3.5,0.55,0.3);
      floaters(g,-0.4,1.6,2.9,'✦',0xffe890,4,0.35); }},
  4:{type:'wall',fab:0x9aae74,fab2:0x6a7e50,floor:0x5a5a3a,rug:0x8a7a4a,sky:'day',sd:-1,fn:function(g){
      C(g,M(0x8a6a44),2.2,1.2,2.95,0.03,2.4); var fg=GRP(g,2.2,2.1,2.95); B(fg,M(0xe8584a),-0.28,0,0,0.5,0.32,0.02); S(fg,M(0xffffff),-0.28,0,-0.015,0.1,0.1,0.01); A.push(function(t){ fg.rotation.y=Math.sin(t*2.4)*0.2; });
      B(g,M(0x8a6a44),-1.95,1.2,3.55,1.2,0.95,0.06); for(var i=0;i<12;i++) S(g,M([0xe8584a,0xf4c84a,0x5ab0e8,0x6ab070][i%4]),-2.35+(i%4)*0.26,1.5-Math.floor(i/4)*0.3,3.5,0.075,0.075,0.02); tag(g,['배지 12/13'],-1.95,0.55,3.55,0.7,0.2);
      B(g,M(0x8a6a44),1.95,1.15,3.55,1.1,0.8,0.06); [0xe8d8b0,0xe8584a,0x5ab0e8].forEach(function(c,i){ TOR(g,M(c),1.6+i*0.35,1.15+(i%2)*0.1,3.5,0.1,[0,0,0.5*i]); TOR(g,M(c),1.6+i*0.35,1.15+(i%2)*0.1,3.5,0.06,[0,PI/2,0.5*i]); });
      var sc=who(g,{cloth:0x7a9a5a,hair:0x6a4a38,hat:'cap',hatC:0x6a8a4a,k:0.85,pant:0x8a7a5a},-0.3,2.85,0,'salute',0); S(sc,M(0xf0c040),0,0.62,-0.2,0.07,0.1,0.04);
      var dg=dog({scarf:0xe8584a}); addAnimal(g,dg,0.7,0,2.9,0,1,'wag');
      var cb=barrel(g,-1.2,3.2,0.2,0.4,0x7a6a4a); B(g,M(0xd8c898),-1.2,0.45,3.2,0.3,0.03,0.2); }},
  5:{type:'wall',fab:0x7aa8b8,fab2:0x4a7888,floor:0x5a5a50,rug:0x6a8a9a,sky:'dawn',fn:function(g){
      [[-2.35,-2.0],[-2.2,-1.85],[-2.05,-1.7]].forEach(function(q,i){ rod(g,M(0x8a6a44),q[0],0,3.35,q[1],2.1+i*0.1,3.5,0.012); });
      rope(g,1.1,2.05,3.4,2.5,2.05,3.4,0x8a6a44); for(var i=0;i<4;i++){ var f=GRP(g,1.35+i*0.35,1.85,3.38); rod(f,M(0x8a6a44),0,0.2,0,0,0,0,0.006); S(f,M(0xc8d4dc),0,-0.04,0,0.05,0.14,0.025); KN(f,M(0xb8c4cc),0,-0.2,0,0.05,0.07,[PI,0,0]); A_sway(f,i); }
      B(g,M(0x4a8ac8),-1.5,0.22,3.25,0.8,0.45,0.45); B(g,M(0xf4f4f4),-1.5,0.47,3.25,0.84,0.06,0.48); TP(g,M(0x8a8a90),-0.6,0.2,3.3,0.17,0.4); S(g,M(0xc8d4dc),-0.6,0.42,3.28,0.07,0.04,0.03);
      var fi=who(g,{cloth:0xf0c040,pant:0x4a5a6a,hair:0x6a4a38,hat:'straw',k:1.02},0.7,2.95,0,'hold',0,0.28); stool(g,0.7,2.95,0.28); rod(g,M(0x8a6a44),0.55,0.8,2.8,-0.1,2.2,3.3,0.014); rope(g,-0.1,2.2,3.3,-0.1,0.7,3.1,0xffffff);
      var ct=cat({body:0xe8b070}); addAnimal(g,ct,-0.2,0,2.85,0,1); stroll(ct,-1.0,0.0,2.85,0.12,0.0); }},
  6:{type:'wall',fab:0xf0e0b0,fab2:0xc8b078,floor:0x7a6a50,rug:0xd8a860,sky:'gold',sd:-1,fn:function(g){
      var ea=GRP(g,1.45,0,2.95); [[-0.3,-0.1],[0.3,-0.1],[0,0.3]].forEach(function(q){ rod(ea,M(0x9a7a50),0,1.4,0.05,q[0],0,q[1],0.018); });
      B(ea,M(0xf8f4e8),0,1.1,-0.02,0.85,0.65,0.03); bpanel(ea,paintTex('a'),0,1.1,-0.05,0.78,0.58); B(ea,M(0x9a7a50),0,0.74,-0.03,0.9,0.04,0.08);
      who(g,{cloth:0xe8e4d8,pant:0x5a6a8a,hair:0x5a3a2a,hat:'cap',hatC:0xd83a3a,apron:0xf4a8b0},0.45,2.8,0,'write',0);
      var t=table(g,-1.6,3.1,0.9,0.45,0.7,0xc9a070); [0xe8584a,0xf4c84a,0x5ab0e8,0x6ab070].forEach(function(c,i){ C(t,M(c),-0.3+i*0.18,0.78,0,0.05,0.1); }); C(t,M(0xe8e0d0),0.32,0.82,0,0.06,0.2); S(t,M(0xd8b078),-0.05,0.76,0.1,0.14,0.02,0.1);
      [[-2.3,0xe8a8b8],[-2.05,0x88c0d8],[-1.8,0xf0d080]].forEach(function(q,i){ var cv=B(g,M(q[1]),q[0]+0.0,0.37,3.4,0.5,0.62,0.04,[0,0,0.12*(i-1)]); S(g,M(0xffffff),q[0],0.4,3.37,0.12,0.1,0.01); });
      floaters(g,0.6,1.4,2.8,'✿',0xf08a9a,3,0.3); }},
  7:{type:'ridge',fab:0xc8a070,fab2:0x9a7a50,floor:0x6a5040,rug:0x8a6a4a,sky:'night',fn:function(g){
      bag(g,-1.3,3.3,1.9,0x5a8ab8); var br=quad({s:1.3,body:0x8a5a38,belly:0xb88a60,ear:'round',snout:0xd8b088,tail:'stub',lh:0.03,br:0.2,bl:0.24,hr:0.15}); addAnimal(g,br,-1.0,0.2,3.3,PI/2,0,'idle'); floaters(g,-0.9,0.8,3.3,'z',0xffffff,3,0.1);
      jar(g,-0.2,0,3.3,0xe8a030,1.4); DISC(g,M(0xe8a030,{e:0xe8a030,ei:0.3}),0.1,3.15,0.22,0.014,0.14);
      who(g,{cloth:0xd86a4a,hair:0x3a2a20,hat:'beanie',hatC:0x3a6a9a,k:0.95},0.9,2.8,0,'shh',0); tag(g,['쉿!','손님 주무시는 중'],0.8,1.5,3.55,0.7,0.5,'#fdf4e3','#8a3a2a');
      [[0.9,1.9],[0.5,1.5],[0.1,2.0],[-0.3,1.6],[-0.6,2.2]].forEach(function(q,i){ DISC(g,M(0x4a3020),q[0],q[1],0.12,0.014,0.09); }); }},
  8:{type:'wall',fab:0xb898d8,fab2:0x8a6ab0,floor:0x3a3040,rug:0x6a4a8a,sky:'dusk',fn:function(g){
      var dm=GRP(g,-1.5,0,3.2); C(dm,M(0xe8584a),0,0.4,0,0.28,0.2,[PI/2,0,0]); C(dm,M(0xe8584a),-0.28,0.85,-0.05,0.14,0.14); C(dm,M(0xe8584a),0.28,0.85,-0.05,0.14,0.14); C(dm,M(0xf0f0e8),0.0,0.5,-0.45,0.14,0.14); C(dm,M(0xd8b048),-0.5,1.2,0,0.2,0.015); C(dm,M(0xd8b048),0.55,1.1,0.05,0.2,0.015);
      who(g,{cloth:0xf4d040,hair:0x2a2a2a,k:0.95},-1.5,2.6,PI,'drum',0,0.28); stool(g,-1.5,2.6,0.28);
      var gt=who(g,{cloth:0x5ab0e8,hair:0xd8a070,hairStyle:'long',k:1.0},1.0,2.85,0,'strum',2); var gb=GRP(gt,0.1,0.4,-0.2); S(gb,M(0xd8884a),0,0,0,0.14,0.12,0.04); S(gb,M(0xd8884a),0,0.12,0,0.1,0.1,0.04); B(gb,M(0x5a3a28),0,0.4,0,0.04,0.5,0.03); S(gb,M(0x2a2a2a),0,0,-0.03,0.04,0.04,0.01);
      var am=GRP(g,2.0,0,3.2); B(am,M(0x2a2a2e),0,0.3,0,0.6,0.6,0.35); B(am,M(0x6a6a50),0,0.28,-0.18,0.5,0.4,0.01); for(var i=0;i<4;i++) S(am,M(0xe8e0c0),-0.2+i*0.13,0.55,-0.18,0.03);
      C(g,M(0x3a3a3a),-0.1,0.7,3.1,0.015,1.4); S(g,M(0x3a3a3a),-0.1,1.42,3.1,0.05); notes(g,0.2,1.2,3.0,4);
      tag(g,['연습 중','볼륨 작게!'],-1.95,2.05,3.55,0.6,0.4,'#f4d040','#3a2a40'); }},
  9:{type:'ridge',fab:0xf0a070,fab2:0xc87848,floor:0x6a5040,rug:0xe8c070,sky:'rain',sd:-1,fn:function(g){
      var t=table(g,0.1,3.15,1.1,0.6,0.7,0xc9a070); B(t,M(0x4a4a50),0,0.78,0,0.4,0.1,0.35); C(t,M(0xc8ccd0),0,0.9,0,0.2,0.18); C(t,M(0x3a3a40),0,0.99,0,0.21,0.02); flame(t,0,0.74,0,0.12); mist(g,0.1,1.15,3.15,4,0xffffff);
      for(var i=0;i<3;i++){ C(g,M(0xf4f0e0),-1.6+i*0.0,0.08+i*0.08,3.2,0.14,0.07); C(g,M(0xd83a3a),-1.6,0.1+i*0.08,3.2,0.145,0.02); }
      [0xf08a3a,0xe8584a,0xf4c84a].forEach(function(c,i){ B(g,M(c),1.7,0.05+i*0.09,3.2,0.34,0.08,0.24,[0,i*0.3,0]); });
      who(g,{cloth:0xffffff,pant:0x4a4a5a,hair:0x2a2a2a,apron:0xe8584a,k:1.0},0.1,2.65,PI,'stir',0); who(g,{cloth:0x7ab0e8,hair:0x8a5a38,hairStyle:'pig',k:0.8},-0.9,2.85,0,'cheer',1.4,0.2);
      clockFace(g,-1.9,1.9,3.55,0.3); tag(g,['3분만!'],-1.9,1.35,3.55,0.55,0.3,'#e8584a','#fff4e0'); }},
  10:{type:'dome',fab:0x88b0a0,fab2:0x588070,floor:0x4a5a50,rug:0x9ab8a0,sky:'dawn',sd:-1,fn:function(g){
      var tp=GRP(g,-0.2,0,3.0); [[-0.25,-0.2],[0.25,-0.2],[0,0.28]].forEach(function(q){ rod(tp,M(0x3a3a3a),0,1.1,0,q[0],0,q[1],0.018); }); B(tp,M(0x2a2a2e),0,1.2,0,0.3,0.2,0.2); C(tp,M(0x3a3a48),0,1.2,0.18,0.07,0.12,[PI/2,0,0]); S(tp,M(0x88c8f0,{e:0x88c8f0,ei:0.4}),0,1.2,0.25,0.05);
      who(g,{cloth:0xd8884a,pant:0x4a5a4a,hair:0x2a2a2a,k:1.0,hat:'cap',hatC:0x2a2a2e},0.9,2.8,PI,'point',0.5);
      rope(g,-2.3,2.0,3.45,2.3,2.0,3.45,0x6a5a48); for(var i=0;i<7;i++){ var x=-2.0+i*0.65; B(g,M(0xf8f4ec),x,1.75-Math.sin(i/6*PI)*0.0,3.43,0.24,0.3,0.02); if(i<6) B(g,M([0xf0a870,0x88b8d8,0xe8c8a0,0x98c8a8,0xf0b0b0,0xc8d8e8][i]),x,1.78,3.42,0.2,0.2,0.02); }
      var bp=GRP(g,-2.0,0,3.2); B(bp,M(0xc8683a),0,0.35,0,0.5,0.7,0.3); B(bp,M(0x9a4a28),0,0.2,-0.17,0.4,0.25,0.06); S(bp,M(0x4a4a50),0.0,0.78,0,0.15,0.08,0.12); C(g,M(0x3a3a40),-1.3,0.1,3.0,0.07,0.2);
      tag(g,['마지막 한 장은','비워둠'],0.0,1.15,3.55,0.7,0.4); }},
  11:{type:'dome',fab:0x6a7ab0,fab2:0x4a5a88,floor:0x4a4a6a,rug:0xc8a0c8,sky:'night',fn:function(g){
      fairy(g,2.55,16,[0xffe090,0xffb0d0,0xa8e0ff,0xc8ffb0],0.3);
      var bb=S(g,M(0xe8a0a0),0.5,0.3,3.0,0.5,0.3,0.45); var gl=who(g,{cloth:0xf8f0e0,hair:0x3a2a20,hairStyle:'pig',glasses:true,k:0.85,skirt:0x9a6ab8},0.5,2.95,0,'read',0,0.3); B(gl,M(0xe86a5a),0,0.55,-0.28,0.22,0.03,0.18,[-0.5,0,0]);
      var rb=rabbit({}); addAnimal(g,rb,-0.3,0,2.85,0.3,2,'idle'); [[-1.9,0xe8584a],[-1.75,0x5ab0e8],[-1.55,0xf4c84a]].forEach(function(q,i){ for(var j=0;j<4-i;j++) B(g,M(j%2?q[1]:0x6ab070),q[0],0.05+j*0.1,3.2+i*0.02,0.5-j*0.04,0.09,0.36,[0,(j-1)*0.1,0]); });
      shine(g,0.3,1.4,2.9,0xfff0a0,0.04); floaters(g,0.5,1.3,2.9,'✦',0xfff0a0,3,0.2); tag(g,['읽다 만 곳','247쪽'],-0.9,1.1,3.55,0.55,0.4); }},
  12:{type:'ridge',fab:0x8aa0b0,fab2:0x60788a,floor:0x4a5a5a,rug:0xa8b8a0,sky:'rain',sbg:'#3a4a58',fn:function(g){
      [[-1.5,0xc8c8d0],[0.1,0xe8a870],[1.6,0x88a8d0]].forEach(function(q,i){ TP(g,M(q[1]),q[0],0.22,3.1,0.2,0.4); drip(g,q[0],2.6,3.1,2.3,0x9ac8f0); drip(g,q[0]+0.0,2.6,3.1,2.3,0x9ac8f0); });
      var fg=S(g,M(0x6ab858),0.1,0.46,3.1,0.1,0.07,0.1); S(g,M(0xffffff),0.07,0.52,3.03,0.025); S(g,M(0xffffff),0.13,0.52,3.03,0.025); hop(fg,1,0.1,3);
      who(g,{cloth:0xf4d040,pant:0x3a5a8a,hair:0x3a2a20,hat:'beanie',hatC:0xf4d040,k:0.9},-0.6,2.9,0,'read',0,0.25); KN(g,M(0xe8584a,{ds:true}),-0.6,1.65,2.9,0.55,0.25); C(g,M(0x8a6a44),-0.6,1.2,2.95,0.012,0.9);
      var ct=cat({body:0xa8a8b0}); addAnimal(g,ct,1.2,0,2.7,0,1); notes(g,0.5,1.3,3.0,4); tag(g,['도 · 레 · 미'],-2.0,1.2,3.55,0.7,0.3,'#e8f0f8','#4a6a8a'); }},
  13:{type:'teepee',fab:0xe8f0f8,fab2:0xb8c8e0,floor:0x8a8a98,rug:0xb86a6a,sky:'snow',sd:-1,sbg:'#3a5a7a',lc:0xffd0a0,fn:function(g){
      var sv=GRP(g,1.9,0,3.1); B(sv,M(0x2a2a2e),0,0.35,0,0.55,0.7,0.5); C(sv,M(0x2a2a2e),0.15,1.2,0.1,0.05,1.0); flame(sv,0,0.35,-0.26,0.1); S(sv,glow(0xff9a3a,1.0),0,0.35,-0.27,0.12,0.14,0.01);
      B(g,M(0xc9a070),1.3,0.15,2.6,0.4,0.3,0.4); C(g,M(0xf4f0e8),1.25,0.37,2.6,0.07,0.1); C(g,M(0xe86a5a),1.4,0.37,2.65,0.07,0.1); mist(g,1.25,0.5,2.6,2,0xffffff);
      var a=who(g,{cloth:0x5a9a6a,hair:0x3a2a20,hat:'beanie',hatC:0xe8584a,k:0.95},-0.3,3.05,0,'hold',0,0.2); var b=who(g,{cloth:0xe8a0b8,hair:0x8a5a38,hat:'beanie',hatC:0x5a9ad0,hairStyle:'long',k:0.9},0.3,3.05,0,'hold',1.7,0.2); B(g,M(0xc87a5a),0,0.3,2.85,1.0,0.14,0.4);
      var sn=GRP(g,-1.8,0,3.0); S(sn,M(0xffffff),0,0.25,0,0.3); S(sn,M(0xffffff),0,0.7,0,0.22); S(sn,M(0xffffff),0,1.05,0,0.16); KN(sn,M(0xf08a3a),0,1.05,-0.16,0.03,0.14,[-PI/2,0,0]); S(sn,M(0x2a2a2a),-0.05,1.1,-0.13,0.015); S(sn,M(0x2a2a2a),0.05,1.1,-0.13,0.015); TOR(sn,M(0xe8584a),0,0.9,0,0.2,[PI/2,0,0]); rod(sn,M(0x6a4a30),-0.2,0.75,0,-0.5,0.95,0,0.012); rod(sn,M(0x6a4a30),0.2,0.75,0,0.5,0.9,0,0.012);
      for(var i=0;i<8;i++) KN(g,M(0xdff0ff,{op:0.7}),-2.2+i*0.6,2.65,3.45,0.04,0.28+((i*7)%3)*0.08,[PI,0,0]);
      floaters(g,0,1.3,3.0,'♥',0xf08a9a,2,0.4); }},
  14:{type:'wall',fab:0xa8b878,fab2:0x788850,floor:0x5a5a3a,rug:0x9a9a58,sky:'green',sd:-1,fn:function(g){
      rod(g,M(0x6a4a30),-1.9,1.9,3.5,-1.9,1.9,3.45,0.01); TOR(g,M(0x2a2a30),-1.9,1.55,3.45,0.08,[0,0,0]); C(g,M(0x2a2a30),-1.97,1.3,3.45,0.07,0.2); C(g,M(0x2a2a30),-1.83,1.3,3.45,0.07,0.2); rope(g,-1.97,1.4,3.45,-1.9,1.9,3.45,0x2a2a30);
      B(g,M(0x8a6a44),1.95,1.4,3.55,1.1,0.85,0.05); [0xe8584a,0x5ab0e8,0xf4c84a,0x6ab070,0xf0f0e8,0xc8884a,0x9a6ab8].forEach(function(c,i){ KN(g,M(c),1.5+i*0.13,1.4+(i%2)*0.14,3.5,0.035,0.28,[0,0,0.4-0.15*i]); });
      tag(g,['오늘 본 새','참새 ✓ 박새 ✓','딱따구리 ?'],-0.0,1.2,3.55,0.9,0.5);
      C(g,M(0x8a6a44),0.5,0.7,3.0,0.025,1.4); B(g,M(0x8a6a44),0.5,1.3,3.0,0.55,0.04,0.04); var bb=bird({body:0x5a9ad0,belly:0xfff4d8,wing:0x3a6aa8,s:1.15}); place(bb,0.35,1.32,3.0,0,g); flapBird(bb,0); B(g,M(0xfdf8e8),0.52,1.45,2.95,0.1,0.13,0.01);
      who(g,{cloth:0x7a9a5a,pant:0x6a5a3a,hair:0x6a4a38,hat:'straw',k:1.0},-0.8,2.85,0,'point',0.3,0.25); stool(g,-0.8,2.85,0.25); }},
  15:{type:'ridge',fab:0xb8906a,fab2:0x8a6a48,floor:0x5a4a38,rug:0xc89a58,sky:'green',fn:function(g){
      [[-1.5,3.2],[-0.9,3.3]].forEach(function(q,i){ TP(g,M(0xc89a58),q[0],0.18,q[1],0.26,0.36); for(var j=0;j<5;j++){ var c=j%2?0xe8584a:0xf0e0c0; S(g,M(c),q[0]-0.14+j*0.07,0.4+(j%2)*0.04,q[1]+(j%3-1)*0.05,0.08,0.06,0.08); if(c===0xe8584a) S(g,M(0xffffff),q[0]-0.14+j*0.07,0.45,q[1]-0.04,0.015); } });
      rope(g,0.7,2.2,3.45,2.45,2.2,3.45,0x6a5a48); for(var i=0;i<7;i++){ var m=GRP(g,0.85+i*0.24,2.1,3.42); S(m,M(0xc8a070),0,0,0,0.07,0.05,0.07); C(m,M(0xe8d8b0),0,-0.06,0,0.015,0.08); }
      var sq=quad({s:0.7,body:0xc8783a,belly:0xf0d8b0,ear:'point',snout:0xf0d8b0,tail:'puff',tailC:0xd89050,lh:0.03,br:0.13,bl:0.15,hr:0.1}); addAnimal(g,sq,-0.2,0,2.75,-PI/2,1); hop(sq,0,0.1,4);
      who(g,{cloth:0xd86a5a,pant:0x6a5a4a,hair:0x3a2a20,hairStyle:'bun',hat:'straw',k:0.95,apron:0xf0e0c0},0.8,2.85,0,'hold',0.5); S(g,M(0xa8803a),0.9,0.3,2.55,0.1,0.06,0.08);
      tag(g,['버섯 1 = 도토리 2'],-1.9,1.2,3.55,0.8,0.3); [0,1,2].forEach(function(i){ S(g,M(0x8a5a30),0.0+i*0.08,0.04,2.4+i*0.05,0.04,0.035,0.04); }); }},
  16:{type:'ridge',fab:0xd8c0a0,fab2:0xb89870,floor:0x5a4a3a,rug:0x8a5a40,sky:'night',sd:-1,lc:0xffc080,fn:function(g){
      var sc=ctex(256,200,function(c,w,h){ var gr=c.createRadialGradient(w/2,h*0.7,10,w/2,h*0.6,w*0.7); gr.addColorStop(0,'#ffd890'); gr.addColorStop(1,'#c88a4a'); c.fillStyle=gr; c.fillRect(0,0,w,h); }); bpanel(g,sc,0,1.55,3.57,2.6,1.9);
      var sh=M(0x2a1a10); var rb=GRP(g,-0.3,0.8,3.5); S(rb,sh,0,0.35,0,0.3,0.22,0.02); S(rb,sh,0.35,0.5,0,0.14,0.12,0.02); var e1=S(rb,sh,0.38,0.8,0,0.05,0.2,0.02), e2=S(rb,sh,0.5,0.78,0,0.05,0.2,0.02); S(rb,sh,-0.32,0.38,0,0.07,0.07,0.02); A.push(function(t){ e1.rotation.z=Math.sin(t*3)*0.25; e2.rotation.z=-Math.sin(t*3+1)*0.25; rb.position.x=-0.3+Math.sin(t*0.5)*0.2; });
      lantern(g,0.2,0.2,2.95,1.2); who(g,{cloth:0xa86a4a,hair:0xe8e4dc,beard:true,k:1.0},1.2,2.9,0,'wave',0.4,0.22);
      who(g,{cloth:0x7ab0e8,hair:0x3a2a20,k:0.75},-0.9,2.8,0,'idle',1,0.2); who(g,{cloth:0xf08a9a,hair:0x6a3a28,hairStyle:'pig',k:0.72},-1.5,2.85,0,'idle',2,0.2);
      [-2.2,-1.9].forEach(function(x,i){ rod(g,M(0x8a6a44),x,0,2.7,x+0.4,0.95,3.2,0.012); S(g,M(0xfff0e0),x+0.4,0.97,3.2,0.04); }); }},
  17:{type:'dome',fab:0xc8e0c0,fab2:0x98b890,floor:0x6a7a5a,rug:0xf0e8c8,sky:'dawn',fn:function(g){
      FLAT(g,M(0xe86a8a),0.0,3.1,1.6,0.8,0.02); who(g,{cloth:0xf8f0e8,pant:0x6a5a8a,hair:0x3a2a20,hairStyle:'bun',k:0.95},0.0,3.1,PI,'up',0);
      var t=table(g,1.9,3.1,0.6,0.45,0.35,0xc9a070); C(t,M(0xf4f0e0),-0.12,0.45,0,0.08,0.1); C(t,M(0xf4f0e0),0.1,0.43,0.04,0.04,0.06); S(t,M(0xf4f0e0),0.1,0.5,0.04,0.04); mist(g,1.78,0.65,3.1,2,0xffffff);
      TP(g,M(0xd8b048),-1.7,0.14,3.0,0.14,0.14); C(g,M(0xe8c868),-1.7,0.25,3.0,0.16,0.04); plant(g,-2.3,3.0,0.9); plant(g,2.4,2.5,0.7);
      var ct=cat({body:0xe8d8c0}); addAnimal(g,ct,-1.0,0,2.9,0.5,2,'idle'); floaters(g,0.0,1.6,3.0,'☼',0xffd870,3,0.5); tag(g,['호흡','하나 · 둘'],-1.5,2.0,3.55,0.5,0.4); }},
  18:{type:'wall',fab:0xf0d8a0,fab2:0xc8a860,floor:0x6a5a3a,rug:0xd8b070,sky:'gold',fn:function(g){
      var ov=GRP(g,-0.6,0,3.1); C(ov,M(0x2a2a2e),0,0.35,0,0.35,0.3); TP(ov,M(0x3a3a3e),0,0.55,0,0.35,0.12); S(ov,M(0x3a3a3e),0,0.62,0,0.08); for(var i=0;i<5;i++) S(ov,glow(0xff8a3a,0.9),-0.25+i*0.12,0.08,-0.3+((i*5)%3)*0.15,0.07,0.05,0.07); mist(g,-0.6,1.0,3.1,4,0xffffff);
      shelf(g,1.7,1.0,3.45,1.4); shelf(g,1.7,1.6,3.45,1.4); for(var j=0;j<5;j++){ S(g,M(0xd8984a),1.15+j*0.28,1.12,3.45,0.12,0.08,0.09); if(j<4) S(g,M(0xe8b068),1.25+j*0.28,1.72,3.45,0.12,0.08,0.09); }
      [[-2.1,0.2],[-1.8,0.18],[-2.3,0.3]].forEach(function(q,i){ B(g,M(0xf4ecd8),q[0],0.22+i*0.0,3.2+q[1],0.4,0.44,0.28,[0,i*0.4,0]); });
      who(g,{cloth:0xffffff,pant:0x5a5a6a,hair:0x6a3a28,hat:'top',hatC:0xffffff,apron:0xf4f0e8,k:1.0},0.6,2.85,0,'stir',0); var dg=dog({body:0xd8b078}); addAnimal(g,dg,1.5,0,2.65,0,1,'wag');
      tag(g,['갓 구운 빵','나눠 먹기'],-1.2,1.6,3.55,0.7,0.45); }},
  19:{type:'ridge',fab:0xd0b090,fab2:0xa88a6a,floor:0x5a4a3a,rug:0x8a6a58,sky:'dusk',sd:-1,fn:function(g){
      var t=GRP(g,-0.5,0,3.15); crate(t,0,0,0,0.9,0.5,0.5,0x8a6a44); B(t,M(0x3a3a40),0,0.6,0,0.5,0.14,0.3); B(t,M(0xfdf8e8),0,0.8,0.1,0.3,0.22,0.01); for(var i=0;i<5;i++) S(t,M(0xe8e0d0),-0.15+i*0.07,0.69,-0.12,0.025);
      who(g,{cloth:0x8a6a9a,pant:0x4a4a5a,hair:0x2a2a2a,glasses:true,k:0.95},-0.5,2.6,PI,'write',0,0.28); stool(g,-0.5,2.6,0.28);
      [[-1.7,3.0],[-1.5,2.7],[-2.0,2.8],[0.6,3.1],[0.9,2.7],[-1.1,3.1],[1.2,3.2]].forEach(function(q){ S(g,M(0xf4f0e4),q[0],0.07,q[1],0.08,0.07,0.08); });
      rope(g,0.9,2.1,3.45,2.4,2.1,3.45,0x6a5a48); for(var j=0;j<5;j++){ B(g,M(0xfdf8e8),1.0+j*0.3,1.95,3.42,0.2,0.14,0.01); S(g,M(0xe86a8a),1.0+j*0.3,1.95,3.41,0.03); }
      var mb=bird({body:0x5a9ad0,belly:0xfff4d8,wing:0x3a6aa8,s:0.9}); g.add(mb); B(mb,M(0xfdf8e8),0,0.2,-0.17,0.12,0.08,0.01); fly(mb,1.3,1.6,2.9,0.9,0.12,0.2,0.5,0);
      tag(g,['내일의 나에게'],1.9,1.0,3.55,0.8,0.3); }},
  20:{type:'dome',fab:0x88c898,fab2:0x58a070,floor:0x6a5a40,rug:0x78a870,sky:'green',sd:-1,fn:function(g){
      var tr=GRP(g,-1.5,0,3.15); B(tr,M(0xd8f0f0,{op:0.35}),0,0.5,0,0.8,0.55,0.45); B(tr,M(0x6a4a30),0,0.2,0,0.84,0.08,0.48); for(var i=0;i<5;i++){ S(tr,M(0x6ab070),-0.3+i*0.15,0.5+(i%2)*0.1,0,0.08,0.14+(i%3)*0.04,0.08); } S(tr,M(0xe8584a),0.1,0.35,-0.1,0.06,0.04,0.06);
      [[0.3,0.7,0xe8a8b8],[1.3,0.55,0xf4d070],[2.1,0.8,0xa8d0f0]].forEach(function(q,i){ var p=GRP(null,0,0,0); TP(p,M(0xc98a5a),0,0,0,0.13,0.16); for(var j=0;j<4;j++) S(p,M(0x5aa860),(j-1.5)*0.07,0.16,0,0.09,0.12,0.06).rotation.z=(j-1.5)*0.3; hang(g,q[0],2.85,3.3,q[1],p,0.07,i); });
      B(g,M(0x6a4a30),0.4,0.3,3.2,0.8,0.1,0.4); [0,1,2,3,4,5].forEach(function(i){ var sp=S(g,M(0x6ab070),0.1+i*0.12,0.45,3.2,0.04,0.05,0.04); A.push(function(t){ var u=0.6+0.4*Math.sin(t*0.6+i); sp.scale.set(0.04,0.03+0.08*u,0.04); sp.position.y=0.36+0.03+0.08*u; }); });
      var wc=GRP(g,1.9,0,2.9); TP(wc,M(0x5a8ab8),0,0.2,0,0.14,0.34); rod(wc,M(0x5a8ab8),0.1,0.25,0,0.3,0.45,0,0.025);
      who(g,{cloth:0xf4f0d0,pant:0x6a5a3a,hair:0x6a4a38,hat:'straw',k:0.95},0.0,2.85,0,'stir',0.5); floaters(g,0.3,1.0,2.9,'✿',0xf4a0c0,2,0.3); }},
  21:{type:'wall',fab:0xe8a8a0,fab2:0xb87870,floor:0x5a4a50,rug:0xd8c070,sky:'dusk',fn:function(g){
      var t=table(g,0,3.1,1.3,0.75,0.42,0xb08a5a); var bd=bpanel(t,ctex(128,128,function(c,w,h){ for(var i=0;i<8;i++) for(var j=0;j<8;j++){ c.fillStyle=(i+j)%2?'#4a6a8a':'#f0e4c8'; c.fillRect(i*16,j*16,16,16); } }),0,0.46,0,0.6,0.6); bd.rotation.x=-PI/2;
      [0xe8584a,0xf4c84a,0x5ab0e8].forEach(function(c,i){ C(t,M(c),-0.15+i*0.15,0.5,(i%2)*0.1-0.05,0.04,0.08); }); B(t,M(0xffffff),0.45,0.47,0.1,0.06,0.06,0.06); B(t,M(0xffffff),0.53,0.47,-0.05,0.06,0.06,0.06,[0,0.5,0]);
      who(g,{cloth:0x9a6ab8,hair:0xe8e4dc,hairStyle:'bun',glasses:true,k:0.95,skirt:0x7a4a98},-1.2,3.0,-PI/2,'point',0,0.2); who(g,{cloth:0x5ab0e8,hair:0x3a2a20,k:0.75},1.2,3.05,PI/2,'cheer',1,0.2); who(g,{cloth:0xf4d040,hair:0x8a5a38,hairStyle:'pig',k:0.72},0.0,2.5,PI,'hold',2,0.2);
      var ct=cat({body:0x9a9aa8}); addAnimal(g,ct,2.1,0,2.55,0.3,1); tag(g,['올해의 규칙','이긴 사람이 간식 나누기'],-1.9,1.6,3.55,0.9,0.55); floaters(g,0,1.2,3.0,'!',0xf4c84a,3,0.5); }},
  22:{type:'ridge',fab:0xa0b0d0,fab2:0x7888a8,floor:0x5a5a68,rug:0xc8a060,sky:'rain',sd:-1,fn:function(g){
      var ob=[function(){ var q=GRP(null,0,0,0); KN(q,M(0xe8584a,{ds:true}),0,0,0,0.25,0.18); C(q,M(0x6a4a30),0,-0.2,0,0.012,0.35); return q; },
        function(){ var q=GRP(null,0,0,0); C(q,M(0x5a7a9a),0,0,0,0.14,0.07); C(q,M(0x5a7a9a),0,0.07,0,0.09,0.1); return q; },
        function(){ var q=GRP(null,0,0,0); S(q,M(0xc8884a),0,0,0,0.12); S(q,M(0xc8884a),-0.09,0.1,0,0.05); S(q,M(0xc8884a),0.09,0.1,0,0.05); S(q,M(0xc8884a),0,-0.14,0,0.09); return q; },
        function(){ var q=GRP(null,0,0,0); S(q,M(0xf0c040),0,0,0,0.07,0.12,0.04); S(q,M(0xf0c040),0.07,0.08,0,0.025,0.05,0.03); return q; },
        function(){ var q=GRP(null,0,0,0); TOR(q,M(0xc8c0a0),0,0,0,0.07,[0,0,0]); B(q,M(0xc8c0a0),0,-0.15,0,0.03,0.2,0.02); return q; }];
      for(var i=0;i<6;i++){ var q=ob[i%5](); hang(g,-1.9+i*0.75,2.85,3.35,0.8+((i*3)%3)*0.28,q,0.05,i); tag(g,['?'],-1.9+i*0.75,1.75-((i*3)%3)*0.28,3.3,0.12,0.12,'#fdf4e3'); }
      var tb=table(g,0.7,2.85,0.8,0.45,0.6,0xc9a070); B(tb,M(0xfdf8e8),0,0.7,0,0.4,0.03,0.28); who(g,{cloth:0x8a6a9a,hair:0xe8e4dc,hairStyle:'bun',glasses:true,k:0.95,skirt:0x5a4a7a},-0.2,2.8,-PI/2,'write',0,0.28);
      var bear=GRP(g,1.9,0.28,3.1); stool(g,1.9,3.1,0.28); S(bear,M(0xb88a5a),0,0.18,0,0.17,0.2,0.15); S(bear,M(0xb88a5a),0,0.46,0,0.14); S(bear,M(0xb88a5a),-0.1,0.58,0,0.05); S(bear,M(0xb88a5a),0.1,0.58,0,0.05); S(bear,M(0x2a2a2a),-0.04,0.48,-0.13,0.015); S(bear,M(0x2a2a2a),0.04,0.48,-0.13,0.015); B(bear,M(0xfdf4e3),0,0.12,-0.16,0.2,0.1,0.01); }},
  23:{type:'wall',fab:0x7a9070,fab2:0x587050,floor:0x5a5a40,rug:0x8a8a58,sky:'night',fn:function(g){
      bpanel(g,mapTex('land'),-1.85,1.45,3.5,1.1,0.85); B(g,M(0x6a4a30),-1.85,1.45,3.53,1.2,0.95,0.04);
      who(g,{cloth:0x5a7a50,pant:0x5a4a3a,hair:0x6a4a38,hat:'cap',hatC:0x4a6a40,k:1.0},-0.8,2.85,0,'point',0);
      var rd=GRP(g,1.0,0,3.2); B(rd,M(0xc9a070),0,0.25,0,0.7,0.5,0.4); B(rd,M(0x3a4a3a),0,0.62,0,0.4,0.22,0.2); S(rd,glow(0xff6a4a,1.2),0.12,0.68,-0.11,0.03); C(rd,M(0x3a3a3a),0.22,1.0,0.0,0.01,0.7);
      var fa=B(g,M(0xf8f8f4),0.4,0.3,3.2,0.35,0.3,0.25); B(g,M(0xd83a3a),0.4,0.3,3.07,0.18,0.05,0.01); B(g,M(0xd83a3a),0.4,0.3,3.07,0.05,0.18,0.01);
      C(g,M(0x8a6a44),2.0,0.7,3.0,0.03,1.4); B(g,M(0x8a6a44),2.0,1.4,3.0,0.5,0.04,0.04); var ow=owl(1.1); place(ow,1.95,1.42,3.0,0,g); tag(g,['오늘 순찰','이상 무'],0.0,1.9,3.55,0.6,0.4,'#f4f0d0','#3a5a3a'); floaters(g,-0.7,1.5,2.9,'★',0xffe890,2,0.4); }},
  24:{type:'dome',fab:0x6a5a98,fab2:0x4a3a78,floor:0x3a3050,rug:0x5a4a88,sky:'night',sd:-1,lc:0xc8b8ff,fn:function(g){
      var cr=GRP(g,1.8,0,3.1); B(cr,M(0x8a6a44),0,0.2,0,0.9,0.4,0.4); for(var i=0;i<4;i++){ var jx=-0.3+i*0.2; C(cr,M(0xe8f4f8,{op:0.4}),jx,0.55,0,0.07,0.2); S(cr,glow(0xf8f060,1.3),jx,0.55,0,0.035); }
      var ch=who(g,{cloth:0xf0a0b0,pant:0x5a4a7a,hair:0x2a2a2a,k:0.78},-0.4,2.85,0,'hold',0,0); var jr=GRP(ch,0.0,0.5,-0.3); C(jr,M(0xe8f4f8,{op:0.4}),0,0,0,0.08,0.22); S(jr,glow(0xf8f060,1.4),0,0,0,0.04);
      for(var k=0;k<16;k++){ var ff=S(g,glow(0xf8f060,1.6),0,0,0,0.022); fly(ff,-1.2+(k%5)*0.7,1.0+(k%4)*0.35,2.6+(k%3)*0.3,0.5,0.2,0.3,0.4+(k%5)*0.1,k); A.push((function(m,ph){ return function(t){ m.scale.setScalar(0.022*(0.6+0.6*Math.max(0,Math.sin(t*3+ph)))); }; })(ff,k)); }
      var pu=dog({body:0xe8d0a0}); addAnimal(g,pu,0.7,0,2.95,0,3,'wag'); tag(g,['새벽에 풀어주기','약속!'],-1.8,1.3,3.55,0.7,0.45,'#2a2a50','#f8f060'); }}
  };
  Object.keys(TENTS).forEach(function(n){ var o=TENTS[n], id='tent'+n;
    R[id]=function(G3,Kit){ begin(G3,Kit); seed(id); var g=tentBase(id,o); o.fn(g); return finish(g); }; });

  /* =====================================================================
   * 사연 (STORIES) — 텐트
   * ===================================================================== */
  function story(id,t,s){ ST[id]=[t,s]; window.STORIES[id]={t:t,s:s}; }
  story('tent1','두 사람의 첫 캠핑','결혼 전 처음 떠난 캠핑, 텐트 지퍼가 고장 나서 둘이 밤새 웃었다.<br>그 뒤로 해마다 같은 자리에서 같은 사진을 한 장 찍는다.<br>올해 벽에 붙은 메모: "내년에도 지퍼는 고치지 말자."');
  story('tent2','비밀 파자마 클럽','"유령 이야기는 한 명씩!" 손전등은 턱 밑에서만 켜는 게 규칙이다.<br>제일 무서운 이야기를 한 아이가 제일 먼저 잠든다.<br>천장의 유령은 어제 엄마가 몰래 달아 둔 것.');
  story('tent3','별 세던 할아버지','할아버지는 매일 밤 별을 세다 잠드셨다. 오늘은 777개째.<br>손녀는 그 숫자를 공책에 적어 두었다.<br>"다 세면 소원을 말해 줄게." 그 소원이 뭔지는 아직 비밀이다.');
  story('tent4','매듭 소년단','매듭 하나를 배울 때마다 배지가 하나씩 늘어난다.<br>마지막 한 칸이 비어 있는 건 "마음을 묶는 매듭"을 아직 못 배워서.<br>강아지 단원은 벌써 꼬리로 하트 매듭을 만들었다.');
  story('tent5','허탕 낚시꾼','오늘도 한 마리도 못 잡았다. 그런데 왜 말린 생선이 걸려 있을까?<br>사실은 매번 고양이가 잡아 오는 걸 낚시꾼만 모른다.<br>고양이는 모른 척, 낚시꾼은 흐뭇하다.');
  story('tent6','같은 호수 다른 그림','화가는 십 년째 같은 호수를 그린다. 같은 그림은 한 장도 없다.<br>"어제는 호수가 웃고 있었거든." 오늘 그림은 조금 졸려 보인다.<br>비어 있는 캔버스 하나는 당신을 위해 아껴 둔 것.');
  story('tent7','곰 손님은 쉿','한밤에 꿀 냄새를 따라 아기 곰이 들어와 그대로 잠들어 버렸다.<br>캠퍼는 곰이 깰까 봐 텐트 밖에서 자기로 했다.<br>아침에 발자국 편지가 남아 있었다. "고마워요, 또 올게요."');
  story('tent8','방음 안 되는 밴드','텐트는 방음이 하나도 안 된다. 그래서 이웃 텐트가 전부 관객이다.<br>드럼이 박자를 놓치면 어디선가 박수로 맞춰 주는 소리가 난다.<br>첫 번째 팬은 숲속의 사슴이었다고 한다.');
  story('tent9','3분 라면 맛집','비 오는 밤이면 이 텐트 앞에 줄이 선다. 메뉴는 딱 하나, 라면.<br>"3분만 기다려요." 요리사는 시계를 안 보고도 3분을 맞춘다.<br>마지막 국물은 늘 다음 사람 몫으로 남겨 둔다.');
  story('tent10','해 뜨는 순간','사진가는 삼 년째 같은 일출을 기다린다. 구름이 매번 훼방을 놓는다.<br>줄에 걸린 사진 중 마지막 한 장은 일부러 비워 뒀다.<br>"거긴 오늘 처음 만난 당신 얼굴을 넣을 거야."');
  story('tent11','별빛 독서회','이 아이는 읽다 만 책의 마지막 장을 별빛으로 마저 읽는다.<br>토끼는 페이지를 넘겨 주는 담당. 지금은 247쪽.<br>책갈피는 언제나 반딧불 한 마리다.');
  story('tent12','비 새는 음악회','지붕이 새는 세 군데에 양동이를 놓았더니 도레미가 났다.<br>비 오는 날이면 개구리가 지휘를 한다.<br>우비 소녀는 우산을 쓴 채 박자에 맞춰 책장을 넘긴다.');
  story('tent13','눈사람이 먼저 왔어','눈이 펑펑 온 아침, 텐트 문 앞에 눈사람이 먼저 와 서 있었다.<br>누가 만들었는지는 아무도 모른다. 장갑 한 짝만 남아 있었다.<br>그래서 둘은 코코아를 한 잔 더 탔다.');
  story('tent14','새가 보고 있다','탐조가가 새를 관찰하는 줄 알았지? 사실은 반대다.<br>박새가 매일 아침 수첩을 들고 와 "오늘의 사람"을 기록한다.<br>오늘 기록: 모자 쓴 사람, 쌍안경, 졸고 있음.');
  story('tent15','다람쥐와 버섯 거래','버섯 한 바구니를 따 오면 다람쥐가 도토리 두 개를 놓고 간다.<br>환율은 늘 같은데 오늘은 도토리가 세 개였다.<br>"덤이래요." 숲의 장터는 이렇게 열린다.');
  story('tent16','그림자 옛날이야기','랜턴 앞에서 손으로 토끼를 만들면 천막 벽에서 이야기가 시작된다.<br>"옛날 옛적에 달에 사는 토끼가…" 아이들은 숨을 멈춘다.<br>이야기의 끝은 늘 같다. "그래서 우린 이렇게 만났단다."');
  story('tent17','해보다 먼저','해보다 먼저 일어나 매트를 펴고 나무 자세로 하루를 연다.<br>고양이는 옆에서 자기 방식대로 기지개를 켠다.<br>찻물이 식기 전에 해가 오르면 오늘은 좋은 날.');
  story('tent18','새벽 빵 텐트','숯불 위 무쇠솥에서 빵이 부풀면 이웃 텐트들이 줄줄이 깬다.<br>제빵사는 첫 빵을 늘 강아지에게 한 입 떼어 준다.<br>"맛 검사 통과!" 꼬리가 대답한다.');
  story('tent19','못 부친 편지','작가는 매일 내일의 자신에게 편지를 쓴다. 구겨진 종이는 전부 첫 줄이다.<br>부치지 못한 편지는 파랑새가 몰래 물고 간다.<br>어느 날 답장이 왔다. 겉봉엔 "잘 가고 있어요."');
  story('tent20','텐트 속 작은 정원','비 오는 날에도 텐트 안에는 초록이 자란다.<br>새싹 하나가 오늘 처음 고개를 들었다. 정원사는 이름을 지어 줬다.<br>"넌 오늘부터 \'첫눈\'이야." 한여름인데도.');
  story('tent21','한 판만 더','"딱 한 판만 더!"가 벌써 열 번째. 할머니는 지는 척하는 중이다.<br>이 보드게임은 규칙이 해마다 바뀐다. 아이가 새 규칙을 만들어서.<br>올해의 규칙: 이긴 사람이 간식을 나눠 준다.');
  story('tent22','주인 찾는 물건들','산에서 주운 물건에 레인저 할머니가 하나하나 이름표를 단다.<br>곰 인형은 석 달째 기다리는 중. 누군가 "내 거예요" 하면 좋겠다.<br>이름표엔 작은 글씨로: "너를 기다리는 사람이 있어."');
  story('tent23','밤의 순찰대','산이 잠든 밤에도 레인저는 지도를 펴고 순찰길을 점검한다.<br>올빼미 대원은 "부엉" 한마디로 무전을 대신한다.<br>오늘 보고: 이상 무, 별이 많음.');
  story('tent24','반딧불을 놓아주는 밤','아이는 반딧불이를 병에 담아 세 밤을 함께 지냈다.<br>"새벽에는 꼭 놓아줄 거야." 약속은 지켜진다.<br>병뚜껑이 열리면 텐트 안이 온통 별밭이 된다.');

})();
