/* buildings.js — 건물 모듈 (Agent C)
 * 책임: 입장 가능 건물 4채(G3.state().BUILDINGS) + 장식 건물 10채(G3.state().DECOR)를
 * 서로 구분되는 3D 외관 모델로 (px,0,pz) 고정 위치에 배치.
 * 각 건물 style 문자열에 맞춰 형태 분화. 간판/door 색으로 입장 4채 식별.
 * 규칙: 모든 재질은 G3.mat / G3.curveMat 로만 생성(곡면 셰이더 주입). 전역 G3·THREE만 사용.
 */
G3.register('buildings', {
  build:function(G3){
    var THREE = G3.THREE;
    var root  = new THREE.Group(); root.name = 'buildings';
    this._root = root;
    this._winMats = [];     // 밤에 빛나는 창문 재질 모음
    var self = this;

    // 플레이어는 +z 를 향해 접근 → 건물 "정면"은 -z 쪽. door/창/간판을 -z 면에 둔다.

    // ── 팔레트 ──
    var WALL_CREAM = 0xf3e7d6, WALL_BEIGE = 0xe4d4bd, STONE = 0xc3bbac, WOOD = 0x8a6a44;
    var GLASS = 0xbcd2e4, TRIM = 0xf7eee0, STAR = 0xf0d86a;

    // ── 캐시(지오/재질 재사용, 집 5채 등 반복 대비) ──
    var geoCache = {}, matCache = {};
    function box(w,h,d){ var k='b'+w+'|'+h+'|'+d; return geoCache[k]||(geoCache[k]=new THREE.BoxGeometry(w,h,d)); }
    function cyl(rt,rb,h,s){ s=s||16; var k='c'+rt+'|'+rb+'|'+h+'|'+s; return geoCache[k]||(geoCache[k]=new THREE.CylinderGeometry(rt,rb,h,s)); }
    function cone(r,h,s){ s=s||18; var k='k'+r+'|'+h+'|'+s; return geoCache[k]||(geoCache[k]=new THREE.ConeGeometry(r,h,s)); }
    function sph(r,s){ s=s||14; var k='s'+r+'|'+s; return geoCache[k]||(geoCache[k]=new THREE.SphereGeometry(r,s,s)); }
    // 박공(게이블) 지붕: 폭 w(x), 깊이 d(z), 높이 rh. 바닥 y=0, 용마루는 x축을 따라 위쪽.
    function gable(w,d,rh){
      var k='g'+w+'|'+d+'|'+rh; if(geoCache[k]) return geoCache[k];
      var hw=w/2, hd=d/2;
      var g = new THREE.BufferGeometry();
      var v = new Float32Array([
        -hw,0,-hd,  hw,0,-hd,  hw,0,hd,  -hw,0,hd,  -hw,rh,0,  hw,rh,0  // A0 B1 C2 D3 E4 F5
      ]);
      var idx = [
        0,1,5, 0,5,4,   // -z 경사면
        3,2,5, 3,5,4,   // +z 경사면
        0,3,4,          // x- 박공 삼각
        1,5,2           // x+ 박공 삼각
      ];
      g.setAttribute('position', new THREE.BufferAttribute(v,3));
      g.setIndex(idx); g.computeVertexNormals();
      geoCache[k]=g; return g;
    }
    function M(color,opt){
      opt=opt||{}; var k='m'+color+'|'+(opt.roughness||'')+'|'+(opt.opacity||'')+'|'+(opt.flat?1:0)+'|'+(opt.transparent?1:0);
      if(matCache[k]) return matCache[k];
      var m=G3.mat(color,opt); matCache[k]=m; return m;
    }
    function mesh(g,m){ return new THREE.Mesh(g,m); }
    // 밤에 빛나는 창문(공유 재질 1개)
    function glassMat(){
      if(self._glass) return self._glass;
      var m=G3.mat(GLASS,{roughness:0.45});
      m.emissive = new THREE.Color(0x000000); m.emissiveIntensity = 0;
      self._glass = m; self._winMats.push(m); return m;
    }
    // 바닥 그림자(접지감)
    function shadow(g, r){
      var m = M(0x5a5048, {transparent:true, opacity:0.16, roughness:1});
      var s = mesh(cyl(r,r,0.02,20), m); s.position.y=0.011; s.scale.z=0.72; g.add(s);
    }
    // 정면 창문(유리 박스)
    function win(g, x, y, z, w, h){
      var m=mesh(box(w,h,0.06), glassMat()); m.position.set(x,y,z); g.add(m);
      var fr=mesh(box(w+0.08,h+0.08,0.04), M(TRIM)); fr.position.set(x,y,z+0.015); g.add(fr);
    }
    // 정면 문 (x 기본 0, 중앙)
    function door(g, color, z, w, h, x){
      x=x||0;
      var d=mesh(box(w,h,0.08), M(color)); d.position.set(x,h/2,z); g.add(d);
      var kn=mesh(sph(0.045,8), M(STAR)); kn.position.set(x+w*0.28, h*0.42, z-0.05); g.add(kn);
      return d;
    }
    // 서있는 간판(식별용). frontZ = -깊이/2
    function sign(g, frontZ, color, scale){
      scale=scale||1;
      var post=mesh(cyl(0.045,0.045,0.9*scale,8), M(WOOD));
      post.position.set(0, 0.45*scale, frontZ-0.5); g.add(post);
      var board=mesh(box(0.58*scale,0.34*scale,0.07), M(color));
      board.position.set(0, 0.84*scale, frontZ-0.5); g.add(board);
      var dot=mesh(box(0.15*scale,0.15*scale,0.04), M(TRIM));
      dot.position.set(0, 0.84*scale, frontZ-0.54); g.add(dot);
    }

    // ───────────────────────── 입장 건물 4채 ─────────────────────────

    // round(크리스마스): 둥근 몸통 + 원뿔 지붕 + 별 + 오너먼트 (축제 느낌)
    function buildRound(b){
      var g=new THREE.Group();
      var R=0.74, bodyH=1.15, roofH=1.12;
      shadow(g, R*1.15);
      var body=mesh(cyl(R,R*1.04,bodyH,20), M(WALL_CREAM)); body.position.y=bodyH/2; g.add(body);
      var band=mesh(cyl(R+0.02,R+0.02,0.14,20), M(b.c2)); band.position.y=bodyH-0.07; g.add(band);
      var roof=mesh(cone(R+0.28,roofH,22), M(b.c1)); roof.position.y=bodyH+roofH/2; g.add(roof);
      var trunkTop=bodyH+roofH;
      var star=mesh(sph(0.16,12), M(STAR)); star.position.y=trunkTop+0.12; g.add(star);
      // 오너먼트(축제): 지붕 둘레에 작은 공
      var cols=[0xe79ab0,0xf0d86a,0x8fc7d8,0xd98b7a];
      for(var i=0;i<4;i++){
        var a=i*Math.PI/2 + 0.5, rr=R+0.05;
        var o=mesh(sph(0.1,10), M(cols[i%cols.length]));
        o.position.set(Math.cos(a)*rr, bodyH+0.5, Math.sin(a)*rr); g.add(o);
      }
      var fz=-R-0.02;
      door(g, b.c1, fz, 0.36, 0.62);
      // 둥근 창
      var wl=mesh(cyl(0.13,0.13,0.05,14), glassMat()); wl.rotation.x=Math.PI/2; wl.position.set(-0.36,0.78,fz); g.add(wl);
      var wr=wl.clone(); wr.position.x=0.36; g.add(wr);
      sign(g, fz, b.c1, 1);
      return g;
    }

    // stone(사진관): 돌벽 블록 몸통 + 박공 지붕 + 렌즈 장식
    function buildStone(b){
      var g=new THREE.Group();
      var W=1.52, D=1.26, bodyH=1.3, roofH=0.82;
      shadow(g, 0.95);
      var body=mesh(box(W,bodyH,D), M(STONE)); body.position.y=bodyH/2; g.add(body);
      // 돌 느낌 코너 기둥
      var corner=M(0xb3a99a);
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(c){
        var p=mesh(box(0.14,bodyH,0.14), corner); p.position.set(c[0]*W/2, bodyH/2, c[1]*D/2); g.add(p);
      });
      var roof=mesh(gable(W+0.18,D+0.2,roofH), M(b.c1)); roof.material.side=THREE.DoubleSide; roof.position.y=bodyH; g.add(roof);
      var fz=-D/2-0.02;
      door(g, b.c2, fz, 0.42, 0.68);
      win(g, -0.46, 0.84, fz, 0.34, 0.34);
      win(g,  0.46, 0.84, fz, 0.34, 0.34);
      // 사진 렌즈 장식(식별)
      var ring=mesh(cyl(0.2,0.2,0.1,18), M(b.c2)); ring.rotation.x=Math.PI/2; ring.position.set(0,1.06,fz-0.02); g.add(ring);
      var lens=mesh(cyl(0.12,0.12,0.06,16), glassMat()); lens.rotation.x=Math.PI/2; lens.position.set(0,1.06,fz-0.06); g.add(lens);
      sign(g, fz, b.c1, 1);
      return g;
    }

    // shop(집=아파트): 현대식 블록 타워 + 창 격자 + 파란 문
    function buildShop(b){
      var g=new THREE.Group();
      var W=1.2, D=1.12, bodyH=2.05;
      shadow(g, 0.8);
      var body=mesh(box(W,bodyH,D), M(WALL_CREAM)); body.position.y=bodyH/2; g.add(body);
      var bandTop=mesh(box(W+0.08,0.2,D+0.08), M(b.c1)); bandTop.position.y=bodyH-0.1; g.add(bandTop);
      var slab=mesh(box(W+0.14,0.1,D+0.14), M(b.c2)); slab.position.y=bodyH+0.05; g.add(slab);
      var tank=mesh(box(0.42,0.34,0.42), M(b.c2)); tank.position.set(0.25,bodyH+0.22,0.1); g.add(tank);
      var fz=-D/2-0.02;
      // 창 격자 2x3 (밤에 점등)
      var ys=[0.62,1.14,1.66], xs=[-0.32,0.32];
      for(var r=0;r<3;r++) for(var c=0;c<2;c++) win(g, xs[c], ys[r], fz, 0.26, 0.3);
      door(g, b.c1, fz, 0.42, 0.56);   // 파란 문 = 식별
      sign(g, fz, b.c1, 1);
      return g;
    }

    // cottage(편지집): 아늑한 박공 오두막 + 굴뚝 + 우체통
    function buildCottage(b){
      var g=new THREE.Group();
      var W=1.26, D=1.16, bodyH=1.08, roofH=0.9;
      shadow(g, 0.86);
      var body=mesh(box(W,bodyH,D), M(WALL_CREAM)); body.position.y=bodyH/2; g.add(body);
      var roof=mesh(gable(W+0.22,D+0.22,roofH), M(b.c1)); roof.material.side=THREE.DoubleSide; roof.position.y=bodyH; g.add(roof);
      var chim=mesh(box(0.22,0.6,0.22), M(b.c2)); chim.position.set(0.42,bodyH+0.28,0.08); g.add(chim);
      var fz=-D/2-0.02;
      door(g, b.c1, fz, 0.4, 0.64);    // 분홍 문
      win(g, -0.44, 0.74, fz, 0.3, 0.32);
      win(g,  0.44, 0.74, fz, 0.3, 0.32);
      // 우체통(편지 테마 식별)
      var post=mesh(cyl(0.05,0.05,0.56,8), M(WOOD)); post.position.set(-0.88,0.28,fz-0.3); g.add(post);
      var mbox=mesh(box(0.2,0.16,0.3), M(b.c1)); mbox.position.set(-0.88,0.58,fz-0.3); g.add(mbox);
      var flag=mesh(box(0.04,0.14,0.1), M(STAR)); flag.position.set(-0.98,0.62,fz-0.3); g.add(flag);
      sign(g, fz, b.c1, 1);
      return g;
    }

    // ───────────────────────── 장식 건물 10채 ─────────────────────────

    // services(안내소): 둥근 지붕 정보 부스 + 깃발
    function buildServices(b){
      var g=new THREE.Group();
      var R=0.56, bodyH=0.82;
      shadow(g, R*1.2);
      var body=mesh(cyl(R,R,bodyH,18), M(WALL_CREAM)); body.position.y=bodyH/2; g.add(body);
      var dome=mesh(sph(R+0.08,16), M(b.c1)); dome.scale.y=0.5; dome.position.y=bodyH+0.04; g.add(dome);
      var pole=mesh(cyl(0.028,0.028,0.7,6), M(0x9aa0a8)); pole.position.set(R-0.04,bodyH+0.35,0); g.add(pole);
      var fl=mesh(box(0.3,0.2,0.03), M(b.c1)); fl.position.set(R+0.1,bodyH+0.55,0); g.add(fl);
      var fz=-R-0.02;
      door(g, b.c2, fz, 0.3, 0.52);
      win(g, 0.34, 0.56, fz*0.9, 0.24, 0.24);
      return g;
    }

    // museum(박물관): 넓은 몸통 + 열주 포르티코 + 페디먼트
    function buildMuseum(b){
      var g=new THREE.Group();
      var W=1.64, D=1.0, bodyH=1.0;
      shadow(g, 1.0);
      var body=mesh(box(W,bodyH,D), M(b.c1)); body.position.y=bodyH/2; g.add(body);
      var fz=-D/2-0.02;
      var colM=M(WALL_CREAM);
      [-0.62,-0.21,0.21,0.62].forEach(function(cx){
        var col=mesh(cyl(0.1,0.1,0.92,12), colM); col.position.set(cx,0.46,fz-0.16); g.add(col);
      });
      var slab=mesh(box(W+0.16,0.16,D+0.44), M(b.c2)); slab.position.set(0,bodyH+0.08,-0.1); g.add(slab);
      var ped=mesh(gable(W+0.16,D+0.44,0.34), M(b.c1)); ped.material.side=THREE.DoubleSide;
      ped.position.set(0,bodyH+0.16,-0.1); g.add(ped);
      door(g, b.c2, fz-0.16, 0.42, 0.6);
      return g;
    }

    // able(재봉소 부티크): 차양 + 큰 창
    function buildAble(b){
      var g=new THREE.Group();
      var W=1.12, D=1.0, bodyH=1.12;
      shadow(g, 0.78);
      var body=mesh(box(W,bodyH,D), M(WALL_CREAM)); body.position.y=bodyH/2; g.add(body);
      var roof=mesh(cone(0.92,0.5,4), M(b.c1)); roof.rotation.y=Math.PI/4; roof.position.y=bodyH+0.24; g.add(roof);
      var fz=-D/2-0.02;
      var awn=mesh(box(0.9,0.08,0.4), M(b.c1)); awn.position.set(0.2,0.98,fz-0.18); awn.rotation.x=-0.32; g.add(awn);
      win(g, 0.2, 0.62, fz, 0.52, 0.5);
      door(g, b.c2, fz, 0.32, 0.5, -0.38);
      return g;
    }

    // cafe: 파라솔 + 작은 테이블 + 차양 간판
    function buildCafe(b){
      var g=new THREE.Group();
      var W=1.02, D=0.96, bodyH=0.98;
      shadow(g, 0.74);
      var body=mesh(box(W,bodyH,D), M(WALL_CREAM)); body.position.y=bodyH/2; g.add(body);
      var slab=mesh(box(W+0.1,0.12,D+0.1), M(b.c2)); slab.position.y=bodyH+0.06; g.add(slab);
      var fz=-D/2-0.02;
      var awn=mesh(box(0.9,0.08,0.34), M(b.c1)); awn.position.set(0,0.86,fz-0.15); awn.rotation.x=-0.3; g.add(awn);
      win(g, 0.26, 0.56, fz, 0.34, 0.34);
      door(g, b.c1, fz, 0.32, 0.56, -0.3);
      // 파라솔 + 테이블(야외)
      var ppole=mesh(cyl(0.03,0.03,0.9,6), M(0x9aa0a8)); ppole.position.set(-0.85,0.45,fz-0.5); g.add(ppole);
      var para=mesh(cone(0.5,0.34,14), M(b.c1)); para.position.set(-0.85,0.95,fz-0.5); g.add(para);
      var tleg=mesh(cyl(0.04,0.04,0.42,6), M(WOOD)); tleg.position.set(-0.85,0.21,fz-0.5); g.add(tleg);
      var ttop=mesh(cyl(0.24,0.24,0.05,14), M(WALL_BEIGE)); ttop.position.set(-0.85,0.44,fz-0.5); g.add(ttop);
      return g;
    }

    // tent(캠핑): A자 텐트(박공 프리즘, 2톤) + 깃발 + 입구
    function buildTent(b){
      var g=new THREE.Group();
      var W=1.1, D=1.5, rh=1.0;
      shadow(g, 0.78);
      var tent=mesh(gable(W,D,rh), M(b.c1)); tent.material.side=THREE.DoubleSide; g.add(tent);
      // 용마루/바닥 2톤
      var ridge=mesh(box(W+0.04,0.07,0.07), M(b.c2)); ridge.position.set(0,rh,0); ridge.rotation.y=0; g.add(ridge);
      var fz=-D/2;
      var flap=mesh(box(0.34,0.72,0.04), M(b.c2)); flap.position.set(0,0.36,fz+0.03); g.add(flap);
      var pole=mesh(cyl(0.02,0.02,0.4,6), M(WOOD)); pole.position.set(0,rh+0.2,0); g.add(pole);
      var flag=mesh(box(0.22,0.14,0.02), M(b.c2)); flag.position.set(0.12,rh+0.3,0); g.add(flag);
      return g;
    }

    // house(주민집 ×5): 심플 박공집 + 문 + 창2 (색은 c1/c2 로 변주, 지오 재사용)
    function buildHouse(b){
      var g=new THREE.Group();
      var W=1.0, D=0.96, bodyH=0.9, roofH=0.62;
      shadow(g, 0.7);
      var body=mesh(box(W,bodyH,D), M(WALL_CREAM)); body.position.y=bodyH/2; g.add(body);
      var roof=mesh(gable(W+0.2,D+0.2,roofH), M(b.c1)); roof.material.side=THREE.DoubleSide; roof.position.y=bodyH; g.add(roof);
      var fz=-D/2-0.02;
      door(g, b.c1, fz, 0.32, 0.52);
      win(g, -0.3, 0.6, fz, 0.26, 0.28);
      win(g,  0.3, 0.6, fz, 0.26, 0.28);
      return g;
    }

    var MK = {
      round:buildRound, stone:buildStone, shop:buildShop, cottage:buildCottage,
      services:buildServices, museum:buildMuseum, able:buildAble, cafe:buildCafe,
      tent:buildTent, house:buildHouse
    };

    function place(b, isDecor){
      var fn = MK[b.style] || buildHouse;
      var g;
      try { g = fn(b); } catch(e){ g = buildHouse(b); }
      g.position.set(b.px, 0, b.pz);
      // 장식 중 name 있으면 작은 간판(선택)
      if(isDecor && b.name){
        try{ sign(g, -0.75, b.c1, 0.72); }catch(e){}
      }
      root.add(g);
    }

    var st = G3.state();
    var B  = st.BUILDINGS || [], Dc = st.DECOR || [];
    for(var i=0;i<B.length;i++)  place(B[i], false);
    for(var j=0;j<Dc.length;j++) place(Dc[j], true);

    G3.scene.add(root);
  },

  update:function(dt, G3){
    var w = this._winMats;
    if(!w || !w.length) return;
    var n = G3.night();
    var lit = n > 0.4 ? Math.min(1,(n-0.4)/0.45) : 0;
    for(var i=0;i<w.length;i++){
      var m = w[i];
      if(lit>0){ m.emissive.setHex(0xffc772); m.emissiveIntensity = 0.7*lit; }
      else { m.emissiveIntensity = 0; }
    }
  }
});
