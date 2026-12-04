/* life.js — 생활감 모듈: 주민(NPC)·동물·탈것·하늘/분위기
 * G3.register('life', {build, update}). STYLE_GUIDE.md 부록의 구역 설계도/성능 예산을 따른다.
 * 모든 메시는 정점색 병합 지오메트리 + G3.mat(곡면 셰이더). 흩어진 군집은 InstancedMesh/Points.
 * 동물 모델은 로컬 +z 가 앞, NPC 는 -z 가 앞(카메라 쪽 얼굴).
 */
(function(){
'use strict';
var T, G, life, Pp, ents=[], built=false, frame=0, clock=0;
var seed=20241225;
function rnd(){ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; }
function rr(a,b){ return a+(b-a)*rnd(); }
function pick(a){ return a[(rnd()*a.length)|0]; }
function wrapv(v,w){ return v-w*Math.floor(v/w+0.5); }
function angd(a){ return Math.atan2(Math.sin(a),Math.cos(a)); }

/* ───────── 월드 지식: 물/장애물 ───────── */
var LAKE_X=-4, LAKE_Z=58, LAKE_R=11;
var RV=[[-4,47],[6,38],[16,30],[27,26]];
function segD(x,z,a,b){ var ax=b[0]-a[0], az=b[1]-a[1], l=ax*ax+az*az, u=((x-a[0])*ax+(z-a[1])*az)/l; u=u<0?0:(u>1?1:u);
  var dx=x-(a[0]+ax*u), dz=z-(a[1]+az*u); return Math.sqrt(dx*dx+dz*dz); }
function riverD(x,z){ var m=1e9; for(var i=0;i<RV.length-1;i++){ var d=segD(x,z,RV[i],RV[i+1]); if(d<m) m=d; } return m; }
function water(x,z){
  if(x>25.6) return true;
  var dx=x-LAKE_X, dz=z-LAKE_Z;
  if(dx*dx+dz*dz<(LAKE_R+0.8)*(LAKE_R+0.8) && Math.abs(x)>1.5) return true;
  if(riverD(x,z)<2.1){
    var a=(x-6)*(x-6)+(z-38)*(z-38), b=(x-16)*(x-16)+(z-30)*(z-30);
    if(a>7.8 && b>7.8) return true;
  }
  return false;
}
var OBS=[], OB=[];
function blocked(x,z,r){ for(var i=0;i<OB.length;i++){ var o=OB[i], dx=x-o[0], dz=z-o[1], q=o[2]+r; if(dx*dx+dz*dz<q*q) return true; } return false; }
function lineOK(x0,z0,x1,z1,r){ var dx=x1-x0, dz=z1-z0, n=Math.ceil(Math.sqrt(dx*dx+dz*dz)/0.9)+1;
  for(var i=1;i<=n;i++){ var u=i/n, x=x0+dx*u, z=z0+dz*u; if(water(x,z)||blocked(x,z,r)) return false; } return true; }
function scanBuildings(){
  var bg=G.scene.getObjectByName('buildings'); OB=OBS.slice(); if(!bg) return;
  var box=new T.Box3(), sz=new T.Vector3(), c=new T.Vector3();
  function visit(o,depth){ for(var i=0;i<o.children.length;i++){ var ch=o.children[i];
    if(ch.isInstancedMesh||ch.isLight||ch.isPoints) continue;
    box.setFromObject(ch); if(box.isEmpty()) continue; box.getSize(sz);
    if(sz.x<=10 && sz.z<=10){ if(sz.y>0.7){ box.getCenter(c); OB.push([c.x,c.z,Math.max(sz.x,sz.z)*0.46]); } }
    else if(depth<2) visit(ch,depth+1); } }
  visit(bg,0);
}

/* ───────── 지오메트리 빌더(정점색 병합) ───────── */
function NI(g){ var n=g.toNonIndexed(); g.dispose(); return n; }
var S,CY,CO,BX,TOR,ARC;
var _o, _col, _v, _nm;
function Builder(){ this.p=[]; this.n=[]; this.c=[]; }
Builder.prototype.add=function(geo,color,x,y,z,sx,sy,sz,rx,ry,rz){
  _o.position.set(x||0,y||0,z||0); _o.scale.set(sx,sy,sz); _o.rotation.set(rx||0,ry||0,rz||0); _o.updateMatrix();
  _nm.getNormalMatrix(_o.matrix);
  var pa=geo.attributes.position.array, na=geo.attributes.normal.array, fn=(typeof color==='function');
  if(!fn) _col.setHex(color);
  for(var i=0;i<pa.length;i+=3){
    _v.set(pa[i],pa[i+1],pa[i+2]);
    if(fn) _col.setHex(color(pa[i],pa[i+1],pa[i+2]));
    this.c.push(_col.r,_col.g,_col.b);
    _v.applyMatrix4(_o.matrix); this.p.push(_v.x,_v.y,_v.z);
    _v.set(na[i],na[i+1],na[i+2]).applyMatrix3(_nm).normalize(); this.n.push(_v.x,_v.y,_v.z);
  }
  return this;
};
Builder.prototype.sp=function(col,x,y,z,sx,sy,sz,rx,ry,rz){ return this.add(S,col,x,y,z,sx,sy===undefined?sx:sy,sz===undefined?sx:sz,rx,ry,rz); };
Builder.prototype.cy=function(col,x,y,z,rx,h,rz,a,b,c){ return this.add(CY,col,x,y,z,rx,h,rz===undefined?rx:rz,a,b,c); };
Builder.prototype.co=function(col,x,y,z,rx,h,rz,a,b,c){ return this.add(CO,col,x,y,z,rx,h,rz===undefined?rx:rz,a,b,c); };
Builder.prototype.bx=function(col,x,y,z,sx,sy,sz,a,b,c){ return this.add(BX,col,x,y,z,sx,sy,sz,a,b,c); };
Builder.prototype.tri=function(col,ax,ay,az,bx,by,bz,cx,cy,cz){
  var ux=bx-ax,uy=by-ay,uz=bz-az, vx=cx-ax,vy=cy-ay,vz=cz-az, nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx, l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
  _col.setHex(col); nx/=l; ny/=l; nz/=l;
  this.p.push(ax,ay,az,bx,by,bz,cx,cy,cz);
  for(var i=0;i<3;i++){ this.n.push(nx,ny,nz); this.c.push(_col.r,_col.g,_col.b); }
  return this;
};
Builder.prototype.geo=function(){ var g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
  g.setAttribute('color',new T.Float32BufferAttribute(this.c,3)); g.computeBoundingSphere(); return g; };
var MV, MVD;       // 정점색 재질(단면/양면)
function mesh(b,dbl){ var m=new T.Mesh(b.geo(), dbl?MVD:MV); return m; }

/* ───────── 엔티티 공통 ───────── */
function addEnt(e,R){ e.R2=(R||45)*(R||45); life.add(e.g); ents.push(e); return e; }
function randIn(rc){ return [rr(rc[0],rc[1]), rr(rc[2],rc[3])]; }
function spawnPt(rc,r){ for(var i=0;i<40;i++){ var p=randIn(rc); if(!water(p[0],p[1]) && !blocked(p[0],p[1],r)) return p; } return randIn(rc); }

/* ───────── 주민 NPC ───────── */
var SKINS=[0xf2c9a6,0xe8bf9c,0xd9a77f,0xc58c63,0x9c6b4a,0xf6d5b8];
var HAIRS=[0x4a3a2e,0x35302d,0x7a5540,0xb0583a,0xe0c070,0xc8c8c8,0x8a6a44,0xe79ab0];
var TOPS=[0xe79ab0,0x7a9ccf,0xf0d86a,0x8bbf86,0xd98b7a,0xb99be0,0xf3e7d6,0x79b38a,0x9fd4d8,0xe8c06a];
var BOTS=[0x4a6aa0,0x6a5a4a,0x8a7a9a,0x5a7a68,0xc69f68,0x7a6a8a,0x9a7a8a];
var limbCache={};
function limbMesh(len,rad,col,endc){ var k=len+'|'+rad+'|'+col+'|'+endc, g=limbCache[k];
  if(!g){ var b=new Builder(); b.cy(col,0,-len/2,0,rad,len,rad); b.sp(endc,0,-len,0,rad*1.25,rad*1.05,rad*1.3); g=limbCache[k]=b.geo(); }
  return new T.Mesh(g,MV); }
function npcBody(o){
  var b=new Builder(), skin=o.skin;
  b.sp(o.top,0,0.44,0,0.2,0.256,0.172);
  b.sp(o.bot,0,0.27,0,0.175,0.12,0.155);
  b.cy(skin,0,0.655,0,0.065,0.07,0.065);
  b.sp(skin,0,0.83,0,0.21);
  // 얼굴: 눈 두 점 + 작은 미소 + 볼
  b.sp(0x3a2c28,-0.07,0.85,-0.19,0.026,0.032,0.018); b.sp(0x3a2c28,0.07,0.85,-0.19,0.026,0.032,0.018);
  b.add(ARC,0x8a4a40,0,0.785,-0.2,0.045,0.045,0.03,0,0,Math.PI);
  b.sp(0xf0a0a0,-0.125,0.8,-0.16,0.03,0.02,0.012); b.sp(0xf0a0a0,0.125,0.8,-0.16,0.03,0.02,0.012);
  // 머리카락
  var hc=o.hair, hs=o.hs;
  if(hs!==3 && o.hat!==2){ b.sp(hc,0,0.865,0.085,0.22,0.22,0.21); b.sp(hc,0,0.985,-0.1,0.15,0.07,0.1); }
  if(hs===3 && o.hat===0){ b.sp(hc,0,0.88,0.09,0.2,0.18,0.2); }
  if(hs===1){ b.sp(hc,0,1.08,0.05,0.085); }
  if(hs===2){ b.sp(hc,-0.2,0.78,0.1,0.075); b.sp(hc,0.2,0.78,0.1,0.075); }
  if(hs===4){ b.sp(hc,0,0.7,0.17,0.2,0.2,0.1); }   // 긴 머리
  // 모자
  if(o.hat===1){ b.cy(0xe8c878,0,0.995,0,0.33,0.025,0.33); b.sp(0xe8c878,0,1.0,0,0.18,0.14,0.18); b.cy(o.hatc,0,1.03,0,0.186,0.035,0.186); }
  if(o.hat===2){ b.sp(o.hatc,0,1.0,0.02,0.225,0.15,0.225); b.sp(0xf3e7d6,0,1.17,0.02,0.05); b.cy(o.hatc,0,0.9,0.03,0.222,0.06,0.222); }
  if(o.hat===3){ b.sp(o.hatc,0,1.0,0.02,0.22,0.14,0.22); b.sp(o.hatc,0,0.97,-0.2,0.13,0.025,0.1); }
  // 액세서리
  if(o.scarf){ b.add(TOR,o.scarf,0,0.63,0,0.13,0.13,0.13,Math.PI/2,0,0); b.bx(o.scarf,0.06,0.5,-0.15,0.07,0.2,0.03,0.1,0,0); }
  if(o.pack){ b.sp(o.pack,0,0.46,0.19,0.15,0.2,0.1); b.sp(0xf3e7d6,0,0.52,0.28,0.09,0.06,0.04); }
  if(o.basket){ b.cy(0xc69f68,0.26,0.28,-0.1,0.09,0.09,0.09); b.add(TOR,0x8a6a44,0.26,0.33,-0.1,0.09,0.09,0.09,Math.PI/2,0,0); b.sp(0xe79ab0,0.26,0.35,-0.1,0.05,0.03,0.05); }
  if(o.rod){ b.cy(0x8a6a44,0.24,0.89,-0.57,0.012,1.3,0.012,-0.927,0,0); b.cy(0xdddddd,0.24,0.78,-1.09,0.004,1.0,0.004); b.sp(0xd98b7a,0.24,0.28,-1.09,0.025); }
  return b;
}
var npcs=[];
function makeNPC(o){
  var g=new T.Group(), rig=new T.Group(); g.add(rig);
  var body=new T.Mesh(npcBody(o).geo(),MV); rig.add(body);
  var legL=limbMesh(0.24,0.055,o.bot,o.shoe||0x6a5a4a), legR=limbMesh(0.24,0.055,o.bot,o.shoe||0x6a5a4a);
  legL.position.set(-0.075,0.24,0); legR.position.set(0.075,0.24,0); rig.add(legL); rig.add(legR);
  var armL=limbMesh(0.24,0.042,o.top,o.skin), armR=limbMesh(0.24,0.042,o.top,o.skin);
  armL.position.set(-0.185,0.555,0); armR.position.set(0.185,0.555,0); armL.rotation.z=0.18; armR.rotation.z=-0.18; rig.add(armL); rig.add(armR);
  g.scale.setScalar(o.sc||1);
  var e={g:g,rig:rig,legL:legL,legR:legR,armL:armL,armR:armR,upd:npcUpd,x:0,z:0,yaw:0,ty:0,mode:0,timer:rr(0.5,4),tx:0,tz:0,spd:rr(0.5,0.8),ph:rr(0,6),amp:0,
    rect:o.rect,step:o.step||9,fixed:!!o.fixed,wave:0,wcool:rr(2,10),leader:null,buddy:null,ox:0,oz:0,seed:rnd()*10,sc:o.sc||1};
  var p=spawnPt(o.rect,0.4); e.x=e.tx=p[0]; e.z=e.tz=p[1]; e.yaw=e.ty=rnd()*6.28;
  if(o.fixed){ e.x=e.tx=o.fx; e.z=e.tz=o.fz; e.yaw=e.ty=o.fyaw; armL.rotation.x=1.0; armR.rotation.x=1.15; armL.rotation.z=0.05; armR.rotation.z=-0.05; }
  g.position.set(e.x,0,e.z); g.rotation.y=e.yaw;
  npcs.push(e); return addEnt(e,44);
}
function npcPick(e){
  for(var i=0;i<8;i++){ var a=rnd()*6.283, d=rr(2.5,e.step), x=e.x+Math.sin(a)*d, z=e.z+Math.cos(a)*d, rc=e.rect;
    if(x<rc[0]||x>rc[1]||z<rc[2]||z>rc[3]) continue;
    if(water(x,z)||blocked(x,z,0.35)||!lineOK(e.x,e.z,x,z,0.35)) continue;
    e.tx=x; e.tz=z; e.mode=1; return; }
  e.timer=rr(1,3);
}
function npcUpd(e,dt,t){
  var L=e.leader, P=Pp;
  if(L && !e.fixed){ var gx=L.tx+e.ox, gz=L.tz+e.oz; if(Math.abs(gx-e.tx)+Math.abs(gz-e.tz)>0.05){ e.tx=gx; e.tz=gz; e.mode=1; } }
  if(e.mode===1){
    var dx=e.tx-e.x, dz=e.tz-e.z, d=Math.sqrt(dx*dx+dz*dz);
    if(d<0.12){ e.mode=0; e.timer=rr(3,8); }
    else { var st=Math.min(d,e.spd*(L?1.08:1)*dt); e.x+=dx/d*st; e.z+=dz/d*st; e.ph+=dt*e.spd*9; e.ty=Math.atan2(-dx,-dz); }
  } else if(!L && !e.fixed){ e.timer-=dt; if(e.timer<=0) npcPick(e); }
  e.amp+=((e.mode===1?1:0)-e.amp)*Math.min(1,dt*8);
  if(e.mode===0 && !e.fixed){
    var px=P.px-e.x, pz=P.pz-e.z, pd=px*px+pz*pz; e.wcool-=dt;
    if(e.wave<=0 && e.wcool<=0 && pd<42 && pd>2.5){ e.wave=2.2; e.wcool=rr(14,26); }
    if(e.wave>0){ e.ty=Math.atan2(-px,-pz); }
    else if(e.buddy){ e.ty=Math.atan2(-(e.buddy.x-e.x),-(e.buddy.z-e.z)); }
  }
  if(!e.fixed){ e.yaw+=angd(e.ty-e.yaw)*Math.min(1,dt*7); }
  var g=e.g; g.position.x=e.x; g.position.z=e.z; g.rotation.y=e.yaw;
  var rig=e.rig;
  if(e.fixed){ rig.rotation.x=Math.sin(t*0.9+e.seed)*0.03; rig.position.y=Math.sin(t*1.6+e.seed)*0.005; e.armL.rotation.x=1.0+Math.sin(t*0.9+e.seed)*0.08; e.armR.rotation.x=1.15+Math.sin(t*0.9+e.seed)*0.08; return; }
  var sw=Math.sin(e.ph)*0.75*e.amp;
  e.legL.rotation.x=sw; e.legR.rotation.x=-sw; e.armL.rotation.x=-sw*0.9; e.armR.rotation.x=sw*0.9; e.armR.rotation.z=-0.18;
  rig.position.y=Math.abs(Math.sin(e.ph))*0.03*e.amp+Math.sin(t*2+e.seed)*0.005*(1-e.amp);
  rig.rotation.z=Math.sin(e.ph)*0.04*e.amp;
  if(e.mode===0){
    if(e.buddy){ e.armL.rotation.x=Math.sin(t*3.1+e.seed)*0.3; e.armR.rotation.x=-0.5+Math.sin(t*2.3+e.seed)*0.3; rig.rotation.z=Math.sin(t*2.2+e.seed)*0.03; }
    if(e.wave>0){ e.wave-=dt; e.armR.rotation.x=0; e.armR.rotation.z=2.55+Math.sin(t*11)*0.35; }
  }
}
var NPC_ZONES=[
  {rect:[-8,8,-2.6,3.2],n:3,kind:'stroll'},
  {rect:[-7,7,16.5,21.5],n:3,kind:'stroll'},
  {rect:[-9,9,25,39],n:8,kind:'stroll'},
  {rect:[12,23,0,24],n:3,kind:'stroll'},
  {rect:[-32,-23,-4,10],n:3,kind:'farm'},
  {rect:[-32,-16,20,36],n:2,kind:'farm'},
  {rect:[14,32,44,76],n:3,kind:'hike'},
  {rect:[-32,-14,44,76],n:3,kind:'hike'},
  {rect:[-21,-12,46,56],n:2,kind:'kid'},
  {rect:[12,21,46,56],n:2,kind:'kid'}
];
function npcCfg(kind,rect){
  var o={rect:rect,skin:pick(SKINS),hair:pick(HAIRS),top:pick(TOPS),bot:pick(BOTS),hs:(rnd()*5)|0,hat:0,hatc:pick(TOPS),sc:rr(0.92,1.08)};
  if(kind==='stroll'){ if(rnd()<0.3) o.hat=1+((rnd()*3)|0); if(rnd()<0.3) o.scarf=pick(TOPS); if(rnd()<0.2) o.pack=pick(BOTS); }
  if(kind==='farm'){ o.hat=1; o.hatc=pick([0xd98b7a,0x7a9ccf,0xe79ab0]); o.basket=rnd()<0.6; o.top=pick([0xf3e7d6,0x8bbf86,0xe8c06a,0x7a9ccf]); o.bot=pick([0x6a5a4a,0x4a6aa0]); o.step=12; }
  if(kind==='hike'){ o.hat=(rnd()<0.5)?2:3; o.pack=pick([0xd98b7a,0x79b38a,0xe8c06a]); o.scarf=rnd()<0.5?pick(TOPS):0; o.spdm=1; o.step=14; }
  if(kind==='kid'){ o.sc=rr(0.7,0.78); o.hs=(rnd()<0.5)?2:1; if(rnd()<0.4){ o.hat=2; } o.step=6; }
  return o;
}

/* ───────── 동물 모델 ───────── */
function mkSheep(){ var b=new Builder(), W=0xf6f1e6, D=0x6b5a50;
  b.sp(W,0,0.36,0,0.24,0.22,0.32); b.sp(W,0.12,0.44,0.1,0.15,0.14,0.16); b.sp(W,-0.12,0.44,-0.1,0.15,0.14,0.16); b.sp(W,0,0.52,0,0.17,0.13,0.2);
  b.sp(D,0,0.4,0.32,0.1,0.11,0.12); b.sp(W,0,0.5,0.28,0.09,0.05,0.07);
  b.sp(D,0.11,0.44,0.3,0.07,0.03,0.04,0,0,0.4); b.sp(D,-0.11,0.44,0.3,0.07,0.03,0.04,0,0,-0.4);
  b.sp(0x2a2220,0.045,0.42,0.41,0.016); b.sp(0x2a2220,-0.045,0.42,0.41,0.016);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){ b.cy(D,q[0]*0.1,0.1,q[1]*0.15,0.032,0.2,0.032); });
  b.sp(W,0,0.38,-0.3,0.07); return b; }
function mkCow(){ var b=new Builder(), W=0xf7f2ea, B=0x7a5a44;
  b.sp(W,0,0.52,0,0.27,0.27,0.46); b.sp(B,0.14,0.6,0.1,0.14,0.12,0.15); b.sp(B,-0.16,0.5,-0.22,0.12,0.12,0.14); b.sp(B,0.2,0.46,-0.18,0.08,0.09,0.09);
  b.sp(W,0,0.58,0.5,0.15,0.14,0.17); b.sp(B,0.08,0.66,0.46,0.07,0.06,0.07); b.sp(0xe8a8a0,0,0.52,0.64,0.1,0.075,0.07);
  b.sp(0x2a2220,0.07,0.6,0.62,0.02); b.sp(0x2a2220,-0.07,0.6,0.62,0.02);
  b.co(0xf3e7d6,0.1,0.73,0.46,0.03,0.1,0.03,0,0,-0.4); b.co(0xf3e7d6,-0.1,0.73,0.46,0.03,0.1,0.03,0,0,0.4);
  b.sp(B,0.17,0.62,0.45,0.08,0.035,0.05,0,0,0.3); b.sp(W,-0.17,0.62,0.45,0.08,0.035,0.05,0,0,-0.3);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){ b.cy(W,q[0]*0.13,0.17,q[1]*0.27,0.045,0.34,0.045); b.cy(0x5a4636,q[0]*0.13,0.03,q[1]*0.27,0.048,0.06,0.048); });
  b.sp(0xe8a8a0,0,0.3,-0.12,0.08,0.06,0.09); b.cy(W,0,0.5,-0.5,0.014,0.32,0.014,0.4,0,0); b.sp(B,0,0.34,-0.57,0.04,0.07,0.04); return b; }
function mkPig(){ var b=new Builder(), P=0xf2b6b4;
  b.sp(P,0,0.3,0,0.22,0.2,0.3); b.sp(P,0,0.34,0.3,0.15,0.14,0.14); b.cy(0xe89a9a,0,0.31,0.43,0.065,0.06,0.065,Math.PI/2,0,0);
  b.sp(0x8a4a4a,0.02,0.31,0.465,0.012); b.sp(0x8a4a4a,-0.02,0.31,0.465,0.012);
  b.co(0xe89a9a,0.09,0.46,0.3,0.05,0.09,0.05,0,0,-0.5); b.co(0xe89a9a,-0.09,0.46,0.3,0.05,0.09,0.05,0,0,0.5);
  b.sp(0x2a2220,0.06,0.37,0.42,0.016); b.sp(0x2a2220,-0.06,0.37,0.42,0.016);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){ b.cy(0xe89a9a,q[0]*0.1,0.07,q[1]*0.17,0.04,0.14,0.04); });
  b.add(TOR,0xe89a9a,0,0.36,-0.31,0.06,0.06,0.06,0,0,0); return b; }
function mkChicken(){ var b=new Builder(), W=0xfbf6ea;
  b.sp(W,0,0.2,0,0.12,0.12,0.16); b.sp(W,0,0.33,0.12,0.065); b.co(0xf0a850,0,0.325,0.19,0.025,0.06,0.025,Math.PI/2,0,0);
  b.sp(0xd9564a,0,0.405,0.12,0.03,0.035,0.045); b.sp(0xd9564a,0,0.29,0.18,0.015,0.03,0.015);
  b.sp(0x2a2220,0.04,0.34,0.15,0.011); b.sp(0x2a2220,-0.04,0.34,0.15,0.011);
  b.sp(W,0,0.26,-0.15,0.04,0.1,0.08,-0.5,0,0); b.sp(0xe8d8b8,0.1,0.21,0,0.03,0.07,0.11); b.sp(0xe8d8b8,-0.1,0.21,0,0.03,0.07,0.11);
  b.cy(0xf0a850,0.04,0.06,0,0.01,0.12,0.01); b.cy(0xf0a850,-0.04,0.06,0,0.01,0.12,0.01); return b; }
function mkRabbit(c){ var b=new Builder(), W=c||0xece4da;
  b.sp(W,0,0.14,0,0.12,0.11,0.16); b.sp(W,0,0.21,0.15,0.085); b.sp(W,0.035,0.37,0.13,0.03,0.12,0.022,0.2,0,-0.15); b.sp(W,-0.035,0.37,0.13,0.03,0.12,0.022,0.2,0,0.15);
  b.sp(0xe8a8a8,0.036,0.36,0.14,0.016,0.08,0.01,0.2,0,-0.15); b.sp(0xe8a8a8,-0.036,0.36,0.14,0.016,0.08,0.01,0.2,0,0.15);
  b.sp(0x2a2220,0.04,0.23,0.22,0.013); b.sp(0x2a2220,-0.04,0.23,0.22,0.013); b.sp(0xe8a8a8,0,0.2,0.235,0.015);
  b.sp(0xffffff,0,0.15,-0.17,0.055); b.sp(W,0.07,0.04,0.08,0.04,0.04,0.09); b.sp(W,-0.07,0.04,0.08,0.04,0.04,0.09); return b; }
function mkDeer(){ var b=new Builder(), T1=0xc9966a, L=0xf3e7d6;
  b.sp(T1,0,0.66,0,0.2,0.2,0.38); b.sp(L,0,0.58,0.1,0.14,0.1,0.22);
  b.cy(T1,0,0.92,0.32,0.07,0.38,0.07,0.55,0,0); b.sp(T1,0,1.08,0.42,0.095,0.09,0.15);
  b.sp(0x5a4636,0,1.05,0.55,0.04); b.sp(0x2a2220,0.06,1.11,0.48,0.015); b.sp(0x2a2220,-0.06,1.11,0.48,0.015);
  b.sp(T1,0.09,1.17,0.36,0.04,0.07,0.025,0,0,-0.6); b.sp(T1,-0.09,1.17,0.36,0.04,0.07,0.025,0,0,0.6);
  b.cy(0xe6d2a8,0.05,1.27,0.34,0.012,0.2,0.012,0,0,-0.4); b.cy(0xe6d2a8,-0.05,1.27,0.34,0.012,0.2,0.012,0,0,0.4);
  [[0.07,0.3],[-0.07,0.3],[0.07,-0.3],[-0.07,-0.3]].forEach(function(q){ b.cy(T1,q[0]*1.4,0.26,q[1]*0.9,0.032,0.52,0.032); b.cy(0x5a4636,q[0]*1.4,0.02,q[1]*0.9,0.034,0.05,0.034); });
  [[0.1,0.76,0.05],[-0.12,0.74,-0.12],[0.14,0.7,-0.2],[-0.08,0.8,0.12]].forEach(function(q){ b.sp(L,q[0],q[1],q[2],0.03,0.02,0.03); });
  b.sp(L,0,0.7,-0.4,0.05); return b; }
function mkCat(c,sit){ var b=new Builder(), D=0xfaf4ea;
  if(sit){
    b.sp(c,0,0.18,0,0.12,0.17,0.12); b.sp(c,0,0.38,0.03,0.1,0.09,0.09); b.co(c,0.055,0.47,0.03,0.035,0.07,0.03,0,0,-0.2); b.co(c,-0.055,0.47,0.03,0.035,0.07,0.03,0,0,0.2);
    b.sp(0x2a2220,0.04,0.395,0.105,0.012); b.sp(0x2a2220,-0.04,0.395,0.105,0.012); b.sp(0xe8a8a8,0,0.37,0.115,0.012);
    b.sp(D,0,0.14,0.1,0.07,0.1,0.04); b.add(TOR,c,0.06,0.07,-0.1,0.13,0.13,0.13,Math.PI/2,0,0);
  } else {
    b.sp(c,0,0.2,0,0.1,0.1,0.2); b.sp(c,0,0.29,0.2,0.085); b.co(c,0.05,0.37,0.2,0.032,0.06,0.028,0,0,-0.2); b.co(c,-0.05,0.37,0.2,0.032,0.06,0.028,0,0,0.2);
    b.sp(0x2a2220,0.035,0.3,0.27,0.011); b.sp(0x2a2220,-0.035,0.3,0.27,0.011);
    b.cy(c,0,0.32,-0.3,0.022,0.3,0.022,-0.9,0,0); b.sp(D,0,0.1,0.13,0.07,0.04,0.06);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){ b.cy(c,q[0]*0.06,0.07,q[1]*0.14,0.025,0.14,0.025); });
  } return b; }
function mkSquirrel(){ var b=new Builder(), C=0xb5703a;
  b.sp(C,0,0.15,0,0.07,0.09,0.1,0.4,0,0); b.sp(C,0,0.25,0.07,0.06); b.sp(0xf3e7d6,0,0.12,0.08,0.05,0.06,0.04);
  b.sp(C,0.035,0.31,0.06,0.02,0.035,0.015); b.sp(C,-0.035,0.31,0.06,0.02,0.035,0.015);
  b.sp(0x2a2220,0.03,0.26,0.12,0.01); b.sp(0x2a2220,-0.03,0.26,0.12,0.01);
  b.sp(C,0,0.27,-0.13,0.06,0.17,0.07,-0.25,0,0); b.sp(0xd9965a,0,0.3,-0.14,0.04,0.12,0.045,-0.25,0,0); return b; }
function mkCrab(){ var b=new Builder(), R=0xe0705a;
  b.sp(R,0,0.07,0,0.11,0.06,0.08); b.sp(R,0.04,0.13,0.05,0.016,0.035,0.016); b.sp(R,-0.04,0.13,0.05,0.016,0.035,0.016);
  b.sp(0x2a2220,0.04,0.16,0.05,0.012); b.sp(0x2a2220,-0.04,0.16,0.05,0.012);
  b.sp(R,0.15,0.09,0.08,0.05,0.04,0.05); b.sp(R,-0.15,0.09,0.08,0.05,0.04,0.05); b.cy(R,0.12,0.08,0.06,0.012,0.08,0.012,0,0,-1.2); b.cy(R,-0.12,0.08,0.06,0.012,0.08,0.012,0,0,1.2);
  for(var i=0;i<3;i++){ var zz=-0.04+i*0.04; b.cy(0xc85a48,0.13,0.04,zz,0.008,0.1,0.008,0,0,-0.9); b.cy(0xc85a48,-0.13,0.04,zz,0.008,0.1,0.008,0,0,0.9); }
  return b; }
function mkDuck(m){ var b=new Builder(), W=m?0xb89a78:0xfbf6e8, H=m?0x4f9a7a:0xfbf6e8;
  b.sp(W,0,0.09,0,0.1,0.08,0.13); b.sp(W,0,0.13,-0.12,0.05,0.04,0.06,-0.5,0,0); b.sp(m?0x9a7a58:0xece4d4,0.085,0.11,-0.01,0.025,0.06,0.09); b.sp(m?0x9a7a58:0xece4d4,-0.085,0.11,-0.01,0.025,0.06,0.09);
  b.sp(H,0,0.21,0.1,0.06); b.sp(0xf0a850,0,0.2,0.17,0.04,0.016,0.04);
  b.sp(0x2a2220,0.04,0.225,0.14,0.011); b.sp(0x2a2220,-0.04,0.225,0.14,0.011); return b; }
function mkSwan(){ var b=new Builder(), W=0xfdfaf2;
  b.sp(W,0,0.17,0,0.17,0.12,0.24); b.sp(W,0,0.25,-0.16,0.08,0.07,0.1,-0.4,0,0); b.sp(W,0.15,0.23,-0.02,0.04,0.09,0.2,0,0,-0.2); b.sp(W,-0.15,0.23,-0.02,0.04,0.09,0.2,0,0,0.2);
  b.sp(W,0,0.3,0.2,0.055); b.sp(W,0,0.42,0.23,0.045); b.sp(W,0,0.53,0.22,0.042); b.sp(W,0,0.6,0.24,0.05);
  b.sp(0xf0a060,0,0.59,0.31,0.03,0.022,0.045); b.sp(0x2a2220,0,0.6,0.28,0.025,0.012,0.012); return b; }
function mkFish(c,s){ var b=new Builder();
  b.sp(c,0,0,0,0.05*s,0.06*s,0.14*s); b.co(c,0,0,-0.16*s,0.05*s,0.1*s,0.012*s,-Math.PI/2,0,0); b.sp(0xffffff,0.03*s,0.02*s,0.08*s,0.01*s); b.sp(0xffffff,-0.03*s,0.02*s,0.08*s,0.01*s); return b; }
function mkGull(){ var b=new Builder(), W=0xfbfbf8;
  b.sp(W,0,0.14,0,0.07,0.07,0.13); b.sp(0xb8c0c8,0.065,0.16,-0.03,0.022,0.05,0.1); b.sp(0xb8c0c8,-0.065,0.16,-0.03,0.022,0.05,0.1);
  b.sp(W,0,0.24,0.1,0.05); b.co(0xf0b050,0,0.235,0.17,0.016,0.06,0.016,Math.PI/2,0,0); b.sp(0x2a2220,0.03,0.255,0.13,0.01); b.sp(0x2a2220,-0.03,0.255,0.13,0.01);
  b.sp(0xb8c0c8,0,0.16,-0.15,0.04,0.02,0.06); b.cy(0xf0b050,0.03,0.04,0,0.007,0.08,0.007); b.cy(0xf0b050,-0.03,0.04,0,0.007,0.08,0.007); return b; }
function mkBoat(sail){ var b=new Builder(), H=sail?0xf3e7d6:0xa6744a;
  b.sp(H,0,0.04,0,0.5,0.2,1.25); b.sp(sail?0xd98b7a:0xc9a070,0,0.14,0,0.4,0.08,1.05);
  if(sail){ b.cy(0x8a6a44,0,1.2,0.1,0.035,2.2,0.035); b.tri(0xfdfaf2,0,2.2,0.1,0,0.35,0.1,0,0.35,-0.9); b.tri(sail===2?0xe8c06a:0x9fc4e8,0,2.05,0.18,0,0.35,0.18,0,0.35,1.0); b.sp(0xd98b7a,0,2.25,0.1,0.07); }
  else { b.cy(0x8a6a44,0.45,0.18,0.1,0.015,1.0,0.015,0,0,1.0); b.cy(0x8a6a44,-0.45,0.18,0.1,0.015,1.0,0.015,0,0,-1.0);
    b.sp(0x7a9ccf,0,0.3,-0.1,0.17,0.2,0.14); b.sp(0xf2c9a6,0,0.56,-0.1,0.12); b.sp(0xe8c878,0,0.64,-0.1,0.2,0.04,0.2); b.sp(0x8a4a40,0,0.56,-0.215,0.02); }
  return b; }
function mkKite(c1,c2){ var b=new Builder();
  b.tri(c1,0,0.6,0,0.4,0,0,0,-0.1,0.05); b.tri(c1,0,0.6,0,-0.4,0,0,0,-0.1,0.05); b.tri(c2,0,-0.1,0.05,0.4,0,0,0,-0.9,0.1); b.tri(c2,0,-0.1,0.05,-0.4,0,0,0,-0.9,0.1);
  for(var i=0;i<5;i++){ b.sp(i%2?0xe79ab0:0xf0d86a,Math.sin(i*1.3)*0.08,-1.1-i*0.28,0.1,0.07,0.1,0.02); } return b; }
function mkBalloon(){ var b=new Builder(), cols=[0xd98b7a,0xf3e7d6,0x7a9ccf,0xe8c06a,0x79b38a,0xf3e7d6];
  b.sp(function(x,y,z){ var a=Math.atan2(x,z); var k=Math.floor((a+Math.PI)/(Math.PI*2)*12)%6; return cols[(k+6)%6]; },0,1.9,0,1.5,1.8,1.5);
  b.co(0xd98b7a,0,0.35,0,0.5,0.5,0.5,Math.PI,0,0);
  b.bx(0xa6744a,0,-0.55,0,0.5,0.4,0.5); b.bx(0x8a6a44,0,-0.34,0,0.55,0.05,0.55);
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(q){ b.cy(0x8a6a44,q[0]*0.2,-0.05,q[1]*0.2,0.008,0.75,0.008,q[1]*0.15,0,-q[0]*0.15); });
  b.sp(0xf0a040,0,0.12,0,0.07,0.1,0.07); return b; }

/* ───────── 걷는 동물 일반 ───────── */
function walkPick(e){
  for(var i=0;i<8;i++){ var a=rnd()*6.283, d=rr(e.d0,e.d1), x=e.x+Math.sin(a)*d, z=e.z+Math.cos(a)*d, rc=e.rect;
    if(x<rc[0]||x>rc[1]||z<rc[2]||z>rc[3]) continue;
    if(water(x,z)||blocked(x,z,e.rad)||!lineOK(e.x,e.z,x,z,e.rad)) continue;
    e.tx=x; e.tz=z; e.moving=true; return; }
  e.timer=rr(1,2);
}
function walkUpd(e,dt,t){
  if(e.moving){
    var dx=e.tx-e.x, dz=e.tz-e.z, d=Math.sqrt(dx*dx+dz*dz);
    if(d<0.1){ e.moving=false; e.timer=rr(e.p0,e.p1); }
    else { var sp=e.spd; if(e.hop) sp*=0.1+Math.abs(Math.sin(e.ph))*1.1; var st=Math.min(d,sp*dt); e.x+=dx/d*st; e.z+=dz/d*st; e.ph+=dt*e.ps; if(!e.side) e.ty=Math.atan2(dx,dz); }
  } else { e.timer-=dt; if(e.timer<=0) walkPick(e); }
  e.yaw+=angd(e.ty-e.yaw)*Math.min(1,dt*6);
  var g=e.g, rig=e.rig; g.position.x=e.x; g.position.z=e.z; g.rotation.y=e.yaw;
  if(e.moving){
    if(e.hop){ var s=Math.sin(e.ph); rig.position.y=Math.abs(s)*e.hh; rig.rotation.x=-Math.cos(e.ph)*0.25; }
    else { rig.position.y=Math.abs(Math.sin(e.ph))*0.02*e.sc; rig.rotation.z=Math.sin(e.ph)*0.07; rig.rotation.x=0; }
  } else {
    rig.position.y=0; rig.rotation.z=0;
    if(e.idle===1) rig.rotation.x=0.32*(Math.sin(t*0.6+e.seed)*0.5+0.5);
    else if(e.idle===2) rig.rotation.x=0.55*Math.max(0,Math.sin(t*8+e.seed*3))*(Math.sin(t*0.9+e.seed)>0?1:0);
    else if(e.idle===3) rig.rotation.x=Math.sin(t*1.2+e.seed)*0.05;
    else rig.rotation.x=0;
  }
}
function addWalker(builder,rc,o){
  var g=new T.Group(), rig=new T.Group(); g.add(rig); rig.add(mesh(builder));
  var sc=o.sc||1; g.scale.setScalar(sc);
  var e={g:g,rig:rig,upd:walkUpd,rect:rc,x:0,z:0,yaw:rnd()*6.28,ty:0,tx:0,tz:0,moving:false,timer:rr(0,4),ph:rnd()*6,ps:o.ps||6,spd:o.spd||0.4,
    hop:!!o.hop,hh:o.hh||0.12,side:!!o.side,idle:o.idle||0,d0:o.d0||1.5,d1:o.d1||5,p0:o.p0||2,p1:o.p1||6,rad:o.rad||0.35,seed:rnd()*10,sc:sc,y0:0};
  var p=spawnPt(rc,e.rad); e.x=e.tx=p[0]; e.z=e.tz=p[1]; e.ty=e.yaw; if(o.yaw!==undefined) e.ty=e.yaw=o.yaw;
  g.position.set(e.x,o.y0||0,e.z); g.rotation.y=e.yaw; return addEnt(e,o.R||42);
}
function addStatic(builder,x,y,z,yaw,upd,R,sc){
  var g=new T.Group(), rig=new T.Group(); g.add(rig); rig.add(mesh(builder)); g.position.set(x,y,z); g.rotation.y=yaw; if(sc) g.scale.setScalar(sc);
  return addEnt({g:g,rig:rig,upd:upd,x:x,z:z,yaw:yaw,seed:rnd()*10,y0:y,ox:x,oz:z},R||42);
}

/* ───────── 물새/물고기/보트(타원·궤도 이동) ───────── */
var RVL=[], RVT=0;
function rvPoint(s,out){ var d=s*RVT; for(var i=0;i<RVL.length;i++){ if(d<=RVL[i]||i===RVL.length-1){ var a=RV[i], b=RV[i+1], u=Math.min(1,d/RVL[i]); out[0]=a[0]+(b[0]-a[0])*u; out[1]=a[1]+(b[1]-a[1])*u; return; } d-=RVL[i]; } }
var _rp=[0,0];
function lakeFowlUpd(e,dt,t){
  e.a+=dt*e.w; var r=e.r+Math.sin(t*0.2+e.seed)*1.0, ca=Math.cos(e.a), sa=Math.sin(e.a);
  var nx=LAKE_X+ca*r, nz=LAKE_Z+sa*r*0.95; var dx=nx-e.x, dz=nz-e.z; e.x=nx; e.z=nz;
  if(dx*dx+dz*dz>1e-8) e.ty=Math.atan2(dx,dz);
  e.yaw+=angd(e.ty-e.yaw)*Math.min(1,dt*5);
  e.g.position.set(e.x,e.wy+Math.sin(t*2+e.seed)*0.012,e.z); e.g.rotation.y=e.yaw; e.rig.rotation.z=Math.sin(t*1.5+e.seed)*0.04;
  if(e.dive){ e.rig.rotation.x=0.5*Math.max(0,Math.sin(t*0.5+e.seed*2)-0.6)*2.5; }
}
function riverDuckUpd(e,dt,t){
  e.s+=dt*e.v*e.dir; if(e.s>0.97){ e.s=0.97; e.dir=-1; } if(e.s<0.05){ e.s=0.05; e.dir=1; }
  rvPoint(e.s,_rp); var nx=_rp[0]+e.lane, nz=_rp[1]; var dx=nx-e.x, dz=nz-e.z; e.x=nx; e.z=nz;
  if(dx*dx+dz*dz>1e-9) e.ty=Math.atan2(dx,dz); e.yaw+=angd(e.ty-e.yaw)*Math.min(1,dt*3);
  e.g.position.set(e.x,e.wy+Math.sin(t*2.2+e.seed)*0.012,e.z); e.g.rotation.y=e.yaw;
}
function boatUpd(e,dt,t){
  e.a+=dt*e.w; var ca=Math.cos(e.a), sa=Math.sin(e.a), nx=e.cx+ca*e.rx, nz=e.cz+sa*e.rz, dx=(nx-e.x), dz=(nz-e.z); e.x=nx; e.z=nz;
  if(dx*dx+dz*dz>1e-9) e.ty=Math.atan2(dx,dz)*1; e.yaw+=angd((e.w<0?e.ty:e.ty)-e.yaw)*Math.min(1,dt*3);
  e.g.position.set(nx,e.wy+Math.sin(t*1.3+e.seed)*0.03,nz); e.g.rotation.y=e.yaw; e.rig.rotation.z=Math.sin(t*0.9+e.seed)*0.06; e.rig.rotation.x=Math.sin(t*0.7+e.seed*2)*0.03;
}
var rings=[], ringI=0;
function splash(x,z,s){ var r=rings[ringI]; ringI=(ringI+1)%rings.length; r.age=0; r.sz=s; r.m.position.set(x,r.wy,z); r.m.visible=true; r.m.scale.setScalar(0.2); r.m.material.opacity=0.7; }
function fishUpd(e,dt,t){
  e.timer-=dt;
  if(e.state===0){ if(e.timer<=0){ e.state=1; e.u=0; var a=rnd()*6.28; e.vx=Math.sin(a); e.vz=Math.cos(a); e.sx=e.hx+rr(-e.hr,e.hr); e.sz=e.hz+rr(-e.hr,e.hr); e.g.visible=true; e.g.rotation.y=Math.atan2(e.vx,e.vz); splash(e.sx,e.sz,e.big?1.6:1); } else { e.g.visible=false; } return; }
  e.u+=dt/e.dur; var u=e.u;
  if(u>=1){ e.state=0; e.timer=rr(e.t0,e.t1); splash(e.sx+e.vx*e.len,e.sz+e.vz*e.len,e.big?1.6:1); e.g.visible=false; return; }
  e.g.position.set(e.sx+e.vx*e.len*u,e.wy+e.H*4*u*(1-u),e.sz+e.vz*e.len*u); e.g.rotation.x=-(1-2*u)*0.9; e.g.rotation.y=Math.atan2(e.vx,e.vz);
}

/* ───────── 조립: 군집/배경/인스턴스 ───────── */
var inst={};       // 인스턴스 시스템 상태
var _D, _M4, _c4;
function mkInst(geo,mat,n,colored){ var m=new T.InstancedMesh(geo,mat,n); m.frustumCulled=false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); life.add(m); return m; }
function setM(m,i,x,y,z,rx,ry,rz,sx,sy,sz){ _D.position.set(x,y,z); _D.rotation.set(rx,ry,rz); _D.scale.set(sx,sy,sz); _D.updateMatrix(); m.setMatrixAt(i,_D.matrix); }
function skyY(d,a){ return 7.2+0.009*d*d-a*d; }

function wingBird(col,bodyc){ var b=new Builder();
  b.sp(bodyc,0,0,0,0.1,0.09,0.2); b.sp(col,-0.3,0.04,0,0.3,0.025,0.1,0,0,0.35); b.sp(col,0.3,0.04,0,0.3,0.025,0.1,0,0,-0.35); b.sp(bodyc,0,0.02,0.2,0.06); return b; }
function wingInsect(c1){ var b=new Builder();
  b.sp(0x3a2c28,0,0,0,0.035,0.035,0.11); b.sp(c1,-0.16,0.05,0,0.17,0.012,0.13,0,0,0.3); b.sp(c1,0.16,0.05,0,0.17,0.012,0.13,0,0,-0.3); return b; }
function bee(){ var b=new Builder(); b.sp(0xf0c040,0,0,0,0.05,0.05,0.08); b.sp(0x3a2c28,0,0,-0.04,0.052,0.052,0.02); b.sp(0x3a2c28,0,0,0.02,0.053,0.053,0.015); b.sp(0xffffff,-0.06,0.05,0,0.06,0.01,0.04,0,0,0.3); b.sp(0xffffff,0.06,0.05,0,0.06,0.01,0.04,0,0,-0.3); return b; }
function dragonfly(){ var b=new Builder(); b.cy(0x4ab0c0,0,0,-0.1,0.018,0.5,0.018,Math.PI/2,0,0); b.sp(0x3a8aa0,0,0,0.17,0.04); b.sp(0xe8f4f8,-0.1,0.02,0.1,0.11,0.006,0.035,0,0,0.1); b.sp(0xe8f4f8,0.1,0.02,0.1,0.11,0.006,0.035,0,0,-0.1); b.sp(0xe8f4f8,-0.1,0.02,0.04,0.11,0.006,0.035,0,0,0.1); b.sp(0xe8f4f8,0.1,0.02,0.04,0.11,0.006,0.035,0,0,-0.1); return b; }

function glowTex(){ var c=document.createElement('canvas'); c.width=c.height=32; var x=c.getContext('2d'), g=x.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(0.35,'rgba(255,255,255,0.55)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,32,32); return new T.CanvasTexture(c); }

var FL_CL=[[0,-4,12],[-8,6,3],[8,6,3],[0,66,26],[-4,58,12],[-24,24,8],[-22,2,8],[20,10,7],[22,48,10],[-22,50,10],[0,32,9],[-24,66,6],[24,66,6]];
var BF_CL=[[0,-4,10],[-3,6,3],[3,13,4],[-22,10,8],[-20,30,8],[20,14,5],[16,46,8],[-18,46,8],[0,32,8],[-4,50,10]];

/* ───────── build ───────── */
function build(Gx){
  G=Gx; T=G.THREE; Pp=G.state().P;
  _o=new T.Object3D(); _col=new T.Color(); _v=new T.Vector3(); _nm=new T.Matrix3(); _D=new T.Object3D();
  S=NI(new T.SphereGeometry(1,10,8)); CY=NI(new T.CylinderGeometry(1,1,1,8)); CO=NI(new T.ConeGeometry(1,1,8)); BX=NI(new T.BoxGeometry(1,1,1));
  TOR=NI(new T.TorusGeometry(1,0.2,6,14)); ARC=NI(new T.TorusGeometry(1,0.17,5,10,Math.PI));
  MV=G.mat(0xffffff); MV.vertexColors=true;
  MVD=G.mat(0xffffff); MVD.vertexColors=true; MVD.side=T.DoubleSide;
  life=new T.Group(); life.name='life'; G.scene.add(life);

  // 장애물(코어): 건물/조경
  var st=G.state(), i;
  (st.BUILDINGS||[]).forEach(function(b){ OBS.push([b.px,b.pz,1.0]); });
  (st.DECOR||[]).forEach(function(d){ OBS.push([d.px,d.pz,1.2]); });
  var SR={tree:0.55,palm:0.45,bush:0.4,rock:0.5,table:0.55,lamp:0.25,bench:0.7,snowman:0.45,pond:1.5,fence:0.6};
  (st.SCENERY||[]).forEach(function(s){ if(SR[s.t]) OBS.push([s.px,s.pz,SR[s.t]]); });
  OB=OBS.slice();
  var tl=0; for(i=0;i<RV.length-1;i++){ var l=Math.hypot(RV[i+1][0]-RV[i][0],RV[i+1][1]-RV[i][1]); RVL.push(l); tl+=l; } RVT=tl;
  var WY=0.1;

  /* 스플래시 링 */
  var rg=new T.RingGeometry(0.28,0.4,20); rg.rotateX(-Math.PI/2);
  for(i=0;i<8;i++){ var rm=G.mat(0xffffff,{transparent:true,opacity:0.7}); rm.depthWrite=false; var r=new T.Mesh(rg,rm); r.visible=false; life.add(r); rings.push({m:r,age:9,sz:1,wy:WY+0.03}); }

  /* NPC */
  NPC_ZONES.forEach(function(z){
    var made=[];
    for(var k=0;k<z.n;k++){ var o=npcCfg(z.kind,z.rect); made.push(makeNPC(o)); }
    if(made.length>=2){ made[1].leader=made[0]; made[0].buddy=made[1]; made[1].buddy=made[0]; made[1].ox=0.95; made[1].oz=0.25; made[1].x=made[0].x+0.95; made[1].z=made[0].z+0.25; made[1].tx=made[1].x; made[1].tz=made[1].z; }
  });
  // 낚시꾼(해변/강가)
  [[24.4,8],[24.4,19]].forEach(function(p){ makeNPC({rect:[p[0]-1,p[0]+1,p[1]-1,p[1]+1],fixed:true,fx:p[0],fz:p[1],fyaw:-Math.PI/2,skin:pick(SKINS),hair:pick(HAIRS),top:pick(TOPS),bot:0x4a6aa0,hs:1,hat:3,hatc:0x7a9ccf,rod:true,sc:1}); });
  makeNPC({rect:[11,14,34,38],fixed:true,fx:12.5,fz:35.7,fyaw:Math.atan2(0.6,1),skin:pick(SKINS),hair:pick(HAIRS),top:0xe8c06a,bot:0x6a5a4a,hs:0,hat:1,hatc:0x79b38a,rod:true,sc:1});

  /* 호수 새 */
  for(i=0;i<5;i++){ var d=addStatic(mkDuck(i%2),LAKE_X+6,WY,LAKE_Z,0,lakeFowlUpd,52); d.a=rnd()*6.28; d.w=(i%2?1:-1)*rr(0.06,0.11); d.r=rr(5.5,9); d.wy=WY; d.ty=0; d.dive=true; }
  for(i=0;i<3;i++){ var sw=addStatic(mkSwan(),LAKE_X+7,WY,LAKE_Z,0,lakeFowlUpd,52,1.1); sw.a=rnd()*6.28; sw.w=0.05*(i%2?1:-1); sw.r=rr(6,9); sw.wy=WY; sw.ty=0; }
  for(i=0;i<4;i++){ var rd=addStatic(mkDuck(i%2===0),RV[1][0],WY,RV[1][1],0,riverDuckUpd,50); rd.s=rr(0.1,0.9); rd.v=rr(0.012,0.02); rd.dir=i%2?1:-1; rd.lane=rr(-0.4,0.4); rd.wy=WY; rd.ty=0; }
  /* 보트 */
  [[40,10,6,12,0.05,1],[44,30,5,10,-0.045,2],[36,-2,4,8,0.06,1]].forEach(function(c){ var bt=addStatic(mkBoat(c[5]),c[0],WY,c[1],0,boatUpd,60); bt.cx=c[0]; bt.cz=c[1]; bt.rx=c[2]; bt.rz=c[3]; bt.w=c[4]; bt.a=rnd()*6.28; bt.wy=WY; bt.ty=0; bt.g.scale.setScalar(1.15); });
  var rb=addStatic(mkBoat(0),LAKE_X-1,WY,LAKE_Z,0,boatUpd,50); rb.cx=LAKE_X+2; rb.cz=LAKE_Z+1; rb.rx=5.5; rb.rz=5; rb.w=0.07; rb.a=1; rb.wy=WY; rb.ty=0;
  var lsb=addStatic(mkBoat(2),LAKE_X-4,WY,LAKE_Z,0,boatUpd,50,0.7); lsb.cx=LAKE_X; lsb.cz=LAKE_Z; lsb.rx=7.5; lsb.rz=7; lsb.w=-0.05; lsb.a=3; lsb.wy=WY; lsb.ty=0;
  /* 점프하는 물고기 */
  function addFish(hx,hz,hr,c,s,big,t0,t1){ var f=addStatic(mkFish(c,s),hx,WY,hz,0,fishUpd,55); f.state=0; f.timer=rr(0,t1); f.hx=hx; f.hz=hz; f.hr=hr; f.wy=WY; f.H=big?1.1:0.55; f.dur=big?1.3:0.8; f.len=big?3.4:1.8; f.big=big; f.t0=t0; f.t1=t1; f.g.visible=false; f.u=0; f.vx=0; f.vz=1; f.sx=hx; f.sz=hz; }
  for(i=0;i<5;i++) addFish(LAKE_X+rr(-2,2),LAKE_Z+rr(-7,7),3,pick([0xf0a05a,0xe8d070,0xf08a7a]),1.3,false,3,9);
  for(i=0;i<2;i++) addFish(rr(32,44),rr(2,34),4,0x8aa6c0,2.6,true,7,16);
  for(i=0;i<2;i++) addFish(rr(31,40),rr(0,30),3,0xf0a05a,1.4,false,4,10);

  /* 갈매기(서있는) */
  [[24.6,2],[25.0,10],[24.2,15.5],[24.9,22],[24.5,30]].forEach(function(p,idx){ var gl=addStatic(mkGull(),p[0],0,p[1],Math.PI/2+rr(-0.5,0.5),function(e,dt,t){ e.rig.rotation.y=Math.sin(t*0.4+e.seed)*0.5*(Math.sin(t*0.13+e.seed)>0.2?1:0); e.rig.rotation.x=0.2*Math.max(0,Math.sin(t*1.3+e.seed)-0.8)*5; },46); });

  /* 농장 동물 */
  for(i=0;i<7;i++) addWalker(mkSheep(),[-31,-22,-3,9],{spd:0.22,ps:5,idle:1,p0:3,p1:9,sc:rr(0.9,1.1),d1:3.5});
  for(i=0;i<4;i++) addWalker(mkCow(),[-32,-24,12,22],{spd:0.2,ps:4,idle:1,p0:4,p1:10,sc:rr(1,1.1),d1:4,rad:0.6});
  for(i=0;i<7;i++) addWalker(mkChicken(),[-22,-15,6,14],{spd:0.5,ps:12,idle:2,p0:1,p1:4,sc:rr(0.85,1.05),d0:0.8,d1:2.5,rad:0.2});
  for(i=0;i<3;i++) addWalker(mkPig(),[-31,-25,26,34],{spd:0.25,ps:6,idle:3,p0:3,p1:8,sc:rr(0.9,1.1),d1:3});
  /* 고양이 */
  [[0xe0a060],[0x9aa0a8],[0xf3e7d6]].forEach(function(c,k){ if(k<2) addWalker(mkCat(c[0]),[-9,9,24,40],{spd:0.45,ps:8,idle:3,p0:4,p1:10,sc:1,d1:5,rad:0.25}); });
  var sc=st.SCENERY||[], bench=null, fence=null; sc.forEach(function(s){ if(s.t==='bench'&&!bench) bench=s; if(s.t==='fence'&&!fence) fence=s; });
  if(bench) addStatic(mkCat(0xe0a060,true),bench.px,0.4,bench.pz,Math.PI,function(e,dt,t){ e.rig.rotation.y=Math.sin(t*0.5+e.seed)*0.15; e.rig.scale.y=1+Math.sin(t*1.8)*0.01; },30);
  if(fence) addStatic(mkCat(0xb0b6bc,true),fence.px,0.46,fence.pz,Math.PI,function(e,dt,t){ e.rig.rotation.y=Math.sin(t*0.4+e.seed)*0.2; },30);
  addStatic(mkCat(0x5a4a42,true),7.7,0,3.4,Math.PI,function(e,dt,t){ e.rig.rotation.y=Math.sin(t*0.45)*0.2; },30);
  /* 토끼/사슴/다람쥐/게 */
  [[-12,12,-7,-1.2],[-12,12,-7,-1.2],[-12,12,-7,-1.2],[-30,-14,40,48],[14,30,38,46],[14,30,38,46]].forEach(function(rc,k){ addWalker(mkRabbit(k%2?0xc8b8a8:0xece4da),rc,{spd:0.8,ps:9,hop:true,hh:0.14,idle:3,p0:2,p1:6,d0:1,d1:3.5,rad:0.2}); });
  [[-26,-10,66,74],[-26,-10,66,74],[10,28,64,74],[10,28,64,74]].forEach(function(rc){ addWalker(mkDeer(),rc,{spd:0.3,ps:4,idle:1,p0:4,p1:10,sc:rr(0.95,1.1),d1:4,rad:0.5,R:48}); });
  addWalker(mkSquirrel(),[-6.4,-3.0,10.4,13.6],{spd:0.9,ps:10,hop:true,hh:0.08,p0:1,p1:3,d0:0.6,d1:2,rad:0.2,sc:1.1});
  for(i=0;i<6;i++){ var cr=addWalker(mkCrab(),[23.2,25.2,0,34],{spd:0.3,ps:14,side:true,yaw:Math.PI/2,p0:1,p1:5,d0:0.5,d1:2.2,rad:0.15,sc:1}); }

  /* 하늘 새(V자 편대) + 갈매기(바다 위) */
  inst.birds=mkInst(wingBird(0x6a7488,0x5a6478).geo(),MV,14,false);
  inst.gulls=mkInst(wingBird(0xfbfbf8,0xfbfbf8).geo(),MV,8,false);
  /* 구름 */
  var cmat=G.mat(0xffffff,{transparent:true,opacity:0.92}); cmat.fog=false; cmat.emissive.setRGB(0.8,0.8,0.8); cmat.depthWrite=false; inst.cloudMat=cmat;
  var CN=34; inst.cloud=mkInst(S,cmat,CN*4,false); inst.cl=[];
  for(i=0;i<CN;i++){ var cl={x:rr(-150,150),z:rr(46,125),a:rr(0.37,0.5),s:rr(3.5,6.5),w:rr(0.25,0.7),p:[]}; for(var k=0;k<4;k++) cl.p.push([(k-1.5)*cl.s*0.8,rr(-0.2,0.3)*cl.s,(k%2?1:-1)*rr(0,0.4)*cl.s,cl.s*rr(0.65,1.0)*(k===1||k===2?1.15:0.85)]); inst.cl.push(cl); }
  /* 나비/벌/잠자리 */
  inst.bf=mkInst(wingInsect(0xffffff).geo(),MV,18,true); inst.bfd=[];
  var bcols=[0xe79ab0,0xf0d86a,0x9fd4f0,0xf0a070,0xb99be0,0xffffff];
  for(i=0;i<18;i++){ var cc=pick(BF_CL); inst.bf.setColorAt(i,_col.setHex(pick(bcols))); inst.bfd.push({c:cc,a:rnd()*6.28,w:rr(0.4,0.9),h:rr(0.5,1.4),r:rr(0.4,1)*cc[2],s:rnd()*10}); }
  inst.bee=mkInst(bee().geo(),MV,10,false); inst.beed=[];
  for(i=0;i<10;i++){ var c2=pick(BF_CL); inst.beed.push({c:c2,a:rnd()*6.28,w:rr(0.8,1.6),h:rr(0.4,1.0),r:rr(0.3,0.8)*c2[2],s:rnd()*10}); }
  inst.dfly=mkInst(dragonfly().geo(),MV,7,false); inst.dfd=[];
  for(i=0;i<7;i++){ var rp=[0,0]; if(i<4){ var an=rnd()*6.28; rp=[LAKE_X+Math.cos(an)*(LAKE_R+0.5),LAKE_Z+Math.sin(an)*(LAKE_R+0.5)]; } else rvPoint(rr(0.1,0.9),rp); inst.dfd.push({x:rp[0],z:rp[1],a:rnd()*6.28,w:rr(0.5,1.1),r:rr(1.2,2.6),h:rr(0.6,1.2),s:rnd()*10}); }
  /* 굴뚝 연기 */
  inst.sm=[]; (function(){ var list=[];
    (st.DECOR||[]).forEach(function(d){ if(d.style==='house'||d.style==='cafe'||d.style==='able'||d.style==='services') list.push([d.px+0.35,d.pz+0.15]); });
    (st.BUILDINGS||[]).forEach(function(b){ if(b.style==='cottage'||b.style==='shop') list.push([b.px+0.3,b.pz+0.1]); });
    var smat=G.mat(0xf3f0ea,{transparent:true,opacity:0.5}); smat.depthWrite=false;
    inst.smesh=mkInst(S,smat,list.length*5,false);
    list.forEach(function(p,ci){ for(var k=0;k<5;k++) inst.sm.push({x:p[0],z:p[1],o:k/5,sp:rr(0.18,0.26),d:rr(0.7,1.3)}); });
  })();
  /* 풍선/연 */
  var bal=new T.Group(); bal.add(mesh(mkBalloon())); bal.scale.setScalar(1.7); life.add(bal); inst.bal=bal;
  inst.kites=[]; [[0xe79ab0,0xf0d86a,-16,34],[0x7a9ccf,0xf3e7d6,18,42]].forEach(function(k){ var kg=new T.Group(), kr=new T.Group(); kg.add(kr); kr.add(mesh(mkKite(k[0],k[1]),true)); kg.scale.setScalar(1.6); life.add(kg); inst.kites.push({g:kg,r:kr,x:k[2],d:k[3],s:rnd()*9}); });
  /* 별/유성/반딧불/낙엽 */
  var n,pos,col;
  n=90; pos=new Float32Array(n*3); inst.stars=pos;
  var sg=new T.BufferGeometry(); sg.setAttribute('position',new T.BufferAttribute(pos,3));
  var smt=G.curveMat(new T.PointsMaterial({color:0xfff6d8,size:2.4,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}));
  inst.starp=new T.Points(sg,smt); inst.starp.frustumCulled=false; life.add(inst.starp);
  inst.starb=[]; for(i=0;i<n;i++) inst.starb.push([rr(-110,110),rr(55,130),rr(0.36,0.5)]);
  var sstar=new T.Mesh(S,G.curveMat(new T.MeshBasicMaterial({color:0xfff6d0,transparent:true,opacity:0,fog:false}))); sstar.scale.set(3.2,0.12,0.12); sstar.visible=false; sstar.frustumCulled=false; life.add(sstar);
  inst.shoot={m:sstar,t:-1,cool:rr(6,12),x:0,d:0,a:0,dir:1};
  var glow=glowTex();
  n=72; pos=new Float32Array(n*3); col=new Float32Array(n*3); inst.ffp=pos; inst.ffc=col;
  var fg=new T.BufferGeometry(); fg.setAttribute('position',new T.BufferAttribute(pos,3)); fg.setAttribute('color',new T.BufferAttribute(col,3));
  inst.ffm=G.curveMat(new T.PointsMaterial({map:glow,size:0.5,vertexColors:true,transparent:true,opacity:1,depthWrite:false,blending:T.AdditiveBlending}));
  inst.ff=new T.Points(fg,inst.ffm); inst.ff.frustumCulled=false; inst.ff.visible=false; life.add(inst.ff);
  inst.ffd=[]; for(i=0;i<n;i++){ var fc=pick(FL_CL); inst.ffd.push({c:fc,a:rnd()*6.28,w:rr(0.2,0.6),r:rr(0.2,1)*fc[2],h:rr(0.3,1.8),s:rnd()*10}); }
  n=110; pos=new Float32Array(n*3); col=new Float32Array(n*3); inst.lfp=pos; inst.lfc=col; inst.lfd=[];
  var lcs=[0xd98b7a,0xe8c06a,0xf3a8bc,0xe8c06a,0xc98a5a,0xffffff];
  for(i=0;i<n;i++){ inst.lfd.push({x:rr(-14,14),z:rr(-5,22),y:rr(0,9),s:rnd()*10,v:rr(0.35,0.7)}); _col.setHex(pick(lcs)); col[i*3]=_col.r; col[i*3+1]=_col.g; col[i*3+2]=_col.b; }
  var lg=new T.BufferGeometry(); lg.setAttribute('position',new T.BufferAttribute(pos,3)); lg.setAttribute('color',new T.BufferAttribute(col,3));
  inst.lfm=G.curveMat(new T.PointsMaterial({map:glow,alphaTest:0.05,size:0.26,vertexColors:true,transparent:true,opacity:0.9,depthWrite:false}));
  inst.lf=new T.Points(lg,inst.lfm); inst.lf.frustumCulled=false; life.add(inst.lf);
  built=true;
}

/* ───────── update ───────── */
var _tmpA=0;
function update(dt,Gx){
  if(!built||!life.visible) return;
  if(dt>0.1) dt=0.1; clock+=dt; frame++; var t=clock, P=Pp, px=P.px, pz=P.pz, i, night=Gx.night();
  if(frame===40){ try{ scanBuildings(); ents.forEach(function(e){ if(e.upd===npcUpd||e.upd===walkUpd){ if(blocked(e.x,e.z,0.3)||water(e.x,e.z)){ var rc=e.rect, p=spawnPt(rc,0.4); e.x=e.tx=p[0]; e.z=e.tz=p[1]; e.moving=false; e.mode=0; } } }); }catch(er){} }

  /* 엔티티 */
  for(i=0;i<ents.length;i++){ var e=ents[i], dx=e.x-px, dz=e.z-pz;
    if(dx*dx+dz*dz>e.R2){ if(e.g.visible && e.upd!==fishUpd) e.g.visible=false; continue; }
    if(!e.g.visible && e.upd!==fishUpd) e.g.visible=true;
    e.upd(e,dt,t); }
  /* 링 */
  for(i=0;i<rings.length;i++){ var r=rings[i]; if(r.age<1){ r.age+=dt; var u=r.age/1.0; r.m.scale.setScalar((0.3+u*2.6)*r.sz); r.m.material.opacity=0.7*(1-u); if(u>=1) r.m.visible=false; } }

  /* 새 V 편대: 플레이어 상대 좌표, 하늘 띠에 맞춰 y */
  var bm=inst.birds, k, f, base, d;
  for(f=0;f<2;f++){ var dir=f?-1:1, cx=wrapv(t*(2.2+f)*dir*1+f*70-px*0.2,300)*0.6, rz=52+f*18, ad=rz+6.2, yy=skyY(ad,0.44-f*0.03);
    for(k=0;k<7;k++){ var row=k===0?0:((k+1)>>1), side=(k&1)?1:-1; if(k===0) side=0;
      var bx=cx-dir*row*1.6, bz=rz+row*1.2*side*1.0, flap=0.55+0.45*Math.sin(t*7+k*0.7+f);
      setM(bm,f*7+k,px+bx,yy+Math.sin(t*0.8+k)*0.3-(row*0.02),pz+bz,0,dir>0?Math.PI/2:-Math.PI/2,0,1.6,flap*1.6,1.6); } }
  bm.instanceMatrix.needsUpdate=true;
  var gm=inst.gulls;
  for(k=0;k<8;k++){ var gcx=k<4?38:36, gcz=k<4?10:30, ga=t*(0.5+(k%4)*0.07)+k*1.7, rad=5+(k%4)*1.5, gx=gcx+Math.cos(ga)*rad, gzz=gcz+Math.sin(ga)*rad;
    setM(gm,k,gx,7+Math.sin(t*0.7+k)*0.8+(k%3),gzz,0.0,Math.atan2(-Math.sin(ga),Math.cos(ga)),Math.sin(t*0.9+k)*0.1,1.2,(0.5+0.5*Math.sin(t*6+k*2))*1.3+0.3,1.2); }
  gm.instanceMatrix.needsUpdate=true;
  /* 구름 */
  var cm=inst.cloud, ci=0; inst.cloudMat.color.setRGB(1-night*0.78,1-night*0.74,1-night*0.5); inst.cloudMat.emissive.setScalar(0.8*(1-night*0.9));
  for(i=0;i<inst.cl.length;i++){ var cl=inst.cl[i], cxx=wrapv(cl.x+t*cl.w-px*0.15,320), cd=cl.z+6.2, cy=skyY(cd,cl.a);
    for(k=0;k<4;k++){ var q=cl.p[k]; setM(cm,ci++,px+cxx+q[0],cy+q[1],pz+cl.z+q[2],0,0,0,q[3]*1.1,q[3]*0.55,q[3]*0.9); } }
  cm.instanceMatrix.needsUpdate=true;
  /* 나비/벌/잠자리 */
  var bf=inst.bf;
  var b, far;
  for(i=0;i<bf.count;i++){ b=inst.bfd[i]; b.a+=dt*b.w*0.5; var xx=b.c[0]+Math.cos(b.a+b.s)*b.r+Math.sin(t*0.7+b.s)*0.8, zz=b.c[1]+Math.sin(b.a*1.3+b.s)*b.r, yy2=0.5+b.h+Math.sin(t*1.3+b.s)*0.3;
    var hd=Math.atan2(-Math.sin(b.a+b.s)*b.r, Math.cos(b.a*1.3+b.s)*1.3*b.r);
    far=(xx-px)*(xx-px)+(zz-pz)*(zz-pz)>2025?0:1;
    setM(bf,i,xx,yy2,zz,0,hd,Math.sin(t*3+b.s)*0.15,(0.45+0.5*Math.abs(Math.sin(t*13+b.s)))*far,0.9*far,0.9*far); }
  bf.instanceMatrix.needsUpdate=true; if(bf.instanceColor) bf.instanceColor.needsUpdate=true;
  var be=inst.bee;
  for(i=0;i<be.count;i++){ b=inst.beed[i]; b.a+=dt*b.w; var bx2=b.c[0]+Math.cos(b.a+b.s)*b.r, bz2=b.c[1]+Math.sin(b.a*1.2+b.s)*b.r;
    far=(bx2-px)*(bx2-px)+(bz2-pz)*(bz2-pz)>2025?0:1;
    setM(be,i,bx2,0.4+b.h+Math.sin(t*3+b.s)*0.12,bz2,0,Math.atan2(-Math.sin(b.a+b.s),Math.cos(b.a*1.2+b.s)*1.2),0,far,(0.8+0.4*Math.sin(t*40+b.s))*far,far); }
  be.instanceMatrix.needsUpdate=true;
  var df=inst.dfly;
  for(i=0;i<df.count;i++){ var q2=inst.dfd[i], ph=t*q2.w+q2.s, ox=Math.sin(ph)*q2.r+Math.sin(ph*2.7)*0.4, oz=Math.cos(ph*0.8)*q2.r;
    far=(q2.x-px)*(q2.x-px)+(q2.z-pz)*(q2.z-pz)>1600?0:1.3;
    setM(df,i,q2.x+ox,0.45+q2.h+Math.sin(ph*3)*0.15,q2.z+oz,0,Math.atan2(Math.cos(ph)*q2.r,-Math.sin(ph*0.8)*q2.r*0.8),0,far,far*(0.8+0.4*Math.sin(t*50+i)),far); }
  df.instanceMatrix.needsUpdate=true;
  /* 굴뚝 연기 */
  var sm=inst.smesh;
  for(i=0;i<inst.sm.length;i++){ var s=inst.sm[i], u2=(t*s.sp+s.o)%1, sz=Math.sin(u2*3.1416)*(0.12+u2*0.3)*s.d;
    setM(sm,i,s.x+u2*0.6+Math.sin(u2*6+i)*0.05,2.3+u2*2.4,s.z+u2*0.2,0,0,0,sz,sz,sz); }
  sm.instanceMatrix.needsUpdate=true;
  /* 풍선/연 */
  var bal=inst.bal, bd=60, byy=skyY(bd+6.2,0.43); bal.position.set(px+Math.sin(t*0.035)*26-8,byy+Math.sin(t*0.4)*0.4,pz+bd+Math.cos(t*0.021)*6); bal.rotation.y=t*0.05; bal.rotation.z=Math.sin(t*0.3)*0.03;
  for(i=0;i<inst.kites.length;i++){ var kt=inst.kites[i], kd=kt.d, ky=skyY(kd+6.2,0.40);
    kt.g.position.set(px+kt.x+Math.sin(t*0.5+kt.s)*2.5,ky+Math.sin(t*0.9+kt.s)*0.5,pz+kd); kt.g.rotation.y=Math.sin(t*0.4+kt.s)*0.4+Math.PI; kt.r.rotation.z=Math.sin(t*1.3+kt.s)*0.25; kt.r.rotation.x=-0.5+Math.sin(t*1.7+kt.s)*0.12; }
  /* 별/유성 */
  var sp=inst.stars; inst.starp.material.opacity=Math.max(0,(night-0.25)*1.4);
  if(inst.starp.material.opacity>0.01){ inst.starp.visible=true;
    for(i=0;i<inst.starb.length;i++){ var sb=inst.starb[i], sd=sb[1]+6.2; sp[i*3]=px+sb[0]+(-px*0.02); sp[i*3+1]=skyY(sd,sb[2]); sp[i*3+2]=pz+sb[1]; }
    inst.starp.geometry.attributes.position.needsUpdate=true; } else inst.starp.visible=false;
  var sh=inst.shoot;
  if(night>0.5){ if(sh.t<0){ sh.cool-=dt; if(sh.cool<=0){ sh.t=0; sh.x=rr(-40,40); sh.d=rr(55,80); sh.a=rr(0.42,0.5); sh.dir=rnd()<0.5?1:-1; sh.cool=rr(9,22); sh.m.visible=true; } } }
  if(sh.t>=0){ sh.t+=dt; var su=sh.t/0.9; if(su>=1){ sh.t=-1; sh.m.visible=false; } else {
    var sx=px+sh.x-sh.dir*su*34*1.0+sh.dir*0, sy=skyY(sh.d+6.2,sh.a)-su*3; sh.m.position.set(px+sh.x+sh.dir*(su-0.5)*40,sy+2,pz+sh.d); sh.m.rotation.z=-sh.dir*0.07; sh.m.material.opacity=Math.sin(su*3.1416); } }
  /* 반딧불 */
  if(night>0.12){ inst.ff.visible=true; inst.ffm.opacity=Math.min(1,night*1.3); var fp=inst.ffp, fc=inst.ffc;
    for(i=0;i<inst.ffd.length;i++){ var o=inst.ffd[i], a=o.a+t*o.w; fp[i*3]=o.c[0]+Math.cos(a)*o.r+Math.sin(t*0.6+o.s)*0.5; fp[i*3+1]=o.h+Math.sin(t*0.9+o.s)*0.35; fp[i*3+2]=o.c[1]+Math.sin(a*1.3)*o.r;
      var br=0.15+0.85*Math.max(0,Math.sin(t*1.7+o.s*3)); fc[i*3]=0.85*br; fc[i*3+1]=1.0*br; fc[i*3+2]=0.35*br; }
    inst.ff.geometry.attributes.position.needsUpdate=true; inst.ff.geometry.attributes.color.needsUpdate=true; } else inst.ff.visible=false;
  /* 낙엽/꽃잎: 플레이어 주변 래핑 */
  var lp=inst.lfp; inst.lfm.opacity=0.95-night*0.6;
  for(i=0;i<inst.lfd.length;i++){ var l=inst.lfd[i]; l.y-=dt*l.v; if(l.y<0) l.y+=9; l.x+=dt*0.25;
    lp[i*3]=px+wrapv(l.x+Math.sin(t*0.8+l.s)*0.7-px,28); lp[i*3+1]=l.y+0.05; lp[i*3+2]=pz+6+wrapv(l.z+Math.cos(t*0.6+l.s)*0.7-pz-6,28); }
  inst.lf.geometry.attributes.position.needsUpdate=true;
}

G3.register('life',{build:build,update:update});
})();
