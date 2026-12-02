/* terrain.js — 지형·조경 모듈 (Agent A)
 * 책임: 지형 영역(잔디/눈/흙/모래/연못) + 조경(나무/덤불/꽃/벤치/가로등/눈사람/바위/울타리/야자/테이블).
 * G3.state().SCENERY 를 읽어 각 오브젝트를 (px,0,pz) 고정 월드 위치에 3D 메시로 배치.
 * 베이스 지면/길은 engine.js가 그린다. 이 모듈은 그 위에 디테일을 올린다.
 * 규칙: 모든 재질은 G3.mat()/G3.curveMat() 로만 생성(곡면 셰이더 주입). 하나의 Group에 담아 scene.add.
 */
(function(){
  var THREE = (typeof G3!=='undefined' && G3.THREE) ? G3.THREE : window.THREE;
  var swayers = [];   // {o, ph, amp, spd}  — 미풍 흔들림
  var lamps   = [];   // {mat} — 밤에 발광
  var T = 0;

  G3.register('terrain', {
    build: function(G3){
      var group = new THREE.Group();
      group.name = 'terrain';

      // ── 공유 지오메트리(반복 아이템 간 재사용) ──
      var SPH  = new THREE.SphereGeometry(1, 10, 8);
      var CYL  = new THREE.CylinderGeometry(1, 1, 1, 12);
      var CONE = new THREE.ConeGeometry(1, 1, 9);
      var BOX  = new THREE.BoxGeometry(1, 1, 1);
      var DISC = new THREE.CircleGeometry(1, 28);

      // ── 공유 재질(반드시 G3.mat) ──
      var mTrunk  = G3.mat(0x8a6a44);
      var mLeaf   = G3.mat(0xa9cdb0);           // 눈잎
      var mLeaf2  = G3.mat(0x8bbf86);           // 여름잎/야자
      var mBush   = G3.mat(0x8bbf86);
      var mStem   = G3.mat(0x86b974);
      var mPink   = G3.mat(0xe79ab0);           // 장미
      var mYellow = G3.mat(0xf0d86a);           // 노란꽃
      var mGrass  = G3.mat(0x86b974);
      var mWood   = G3.mat(0x9c7a4e, {roughness:0.85}); // 따뜻한 나무(벤치/울타리/가로등)
      var mWoodL  = G3.mat(0xb7905c, {roughness:0.85});
      var mRattan = G3.mat(0xd8b98a, {roughness:0.8});
      var mSnow   = G3.mat(0xeaf1f6, {roughness:0.7});
      var mRock1  = G3.mat(0x9aa0a8, {roughness:1.0});
      var mRock2  = G3.mat(0x8a7f70, {roughness:1.0});
      var mNose   = G3.mat(0xd9a06a);
      var mEye    = G3.mat(0x5a5048);
      var mWater  = G3.mat(0x8fc7d8, {transparent:true, opacity:0.8, roughness:0.35});
      var mWRim   = G3.mat(0x6fa9bd, {transparent:true, opacity:0.85, roughness:0.5});
      var mSand   = G3.mat(0xe6d2a8, {roughness:1.0});
      var mDirt   = G3.mat(0xc69f68, {roughness:1.0});

      function msh(geo, mat){ return new THREE.Mesh(geo, mat); }
      function rnd(a,b){ return a + Math.random()*(b-a); }

      // ── 지형 영역(둥근 블롭, 베이스 잔디 위 살짝) ──
      function region(mat, x, z, sx, sz, y, rot){
        var m = msh(DISC, mat);
        m.rotation.x = -Math.PI/2;
        if(rot) m.rotation.z = rot;
        m.position.set(x, y, z);
        m.scale.set(sx, sz, 1);
        group.add(m);
        return m;
      }
      // 눈밭(눈사람 주변), 모래밭(연못 옆), 흙 공터(테이블/길가)
      region(mSnow, 1.2, 2.7,  1.9, 1.5, 0.016, 0.3);
      region(mSnow, -4.0, 8.0, 1.7, 1.4, 0.016, -0.2);
      region(mSand, -1.1, 9.6, 1.5, 1.1, 0.018, 0.4);
      region(mDirt, 1.45, 7.0, 1.7, 1.35, 0.020, 0.0);
      region(mDirt, -1.4, 4.6, 1.3, 1.1, 0.020, 0.5);

      // ── 모델 빌더(각 Group, 바닥 y=0) ──
      function mkTree(){
        var g = new THREE.Group();
        var tr = msh(CYL, mTrunk); tr.scale.set(0.11, 0.6, 0.11); tr.position.y = 0.3; g.add(tr);
        var leaves = new THREE.Group();
        var l1 = msh(SPH, mLeaf); l1.scale.set(0.62, 0.44, 0.62); l1.position.y = 0.86; leaves.add(l1);
        var l2 = msh(SPH, mLeaf); l2.scale.set(0.50, 0.38, 0.50); l2.position.y = 1.18; leaves.add(l2);
        var l3 = msh(SPH, mLeaf); l3.scale.set(0.36, 0.32, 0.36); l3.position.y = 1.46; leaves.add(l3);
        g.add(leaves);
        var s = rnd(0.9, 1.15); g.scale.setScalar(s);
        g.rotation.y = rnd(0, 6.28);
        swayers.push({o:leaves, ph:rnd(0,6.28), amp:0.035, spd:rnd(1.0,1.4)});
        return g;
      }
      function mkPalm(){
        var g = new THREE.Group();
        var tr = msh(CYL, mTrunk); tr.scale.set(0.08, 1.6, 0.08); tr.position.y = 0.8; tr.rotation.z = 0.07; g.add(tr);
        var top = msh(SPH, mLeaf2); top.scale.set(0.14, 0.12, 0.14); top.position.set(0.11, 1.58, 0); g.add(top);
        var crown = new THREE.Group(); crown.position.set(0.11, 1.56, 0);
        for(var i=0;i<7;i++){
          var fr = msh(CONE, mLeaf2); fr.scale.set(0.1, 0.66, 0.05);
          fr.rotation.order = 'YXZ';
          fr.rotation.y = i/7*Math.PI*2;
          fr.rotation.x = 1.25;
          fr.position.y = -0.02;
          crown.add(fr);
        }
        g.add(crown);
        swayers.push({o:crown, ph:rnd(0,6.28), amp:0.05, spd:rnd(0.8,1.1)});
        return g;
      }
      function mkBush(){
        var g = new THREE.Group();
        var offs = [[0,0.20,0,0.22],[0.19,0.16,0.05,0.18],[-0.17,0.17,-0.04,0.19],[0.06,0.28,0.14,0.16],[-0.07,0.23,-0.13,0.15]];
        for(var i=0;i<offs.length;i++){
          var b = msh(SPH, mBush); var o = offs[i];
          b.scale.setScalar(o[3]); b.position.set(o[0], o[1], o[2]); g.add(b);
        }
        g.rotation.y = rnd(0,6.28);
        return g;
      }
      function mkFlower(mat){
        var g = new THREE.Group();
        var st = msh(CYL, mStem); st.scale.set(0.022, 0.2, 0.022); st.position.y = 0.1; g.add(st);
        var bl = msh(SPH, mat); bl.scale.set(0.095, 0.085, 0.095); bl.position.y = 0.25; g.add(bl);
        // 작은 꽃잎 느낌 2개
        var p1 = msh(SPH, mat); p1.scale.setScalar(0.055); p1.position.set(0.07, 0.24, 0); g.add(p1);
        var p2 = msh(SPH, mat); p2.scale.setScalar(0.055); p2.position.set(-0.05, 0.25, 0.05); g.add(p2);
        swayers.push({o:g, ph:rnd(0,6.28), amp:0.07, spd:rnd(1.4,1.9)});
        return g;
      }
      function mkGrass(){
        var g = new THREE.Group();
        var pts = [[0,0],[0.08,0.05],[-0.07,0.04],[0.02,-0.08]];
        for(var i=0;i<pts.length;i++){
          var c = msh(CONE, mGrass); c.scale.set(0.045, 0.22, 0.045);
          c.position.set(pts[i][0], 0.11, pts[i][1]);
          c.rotation.z = rnd(-0.18,0.18); c.rotation.x = rnd(-0.18,0.18);
          g.add(c);
        }
        swayers.push({o:g, ph:rnd(0,6.28), amp:0.06, spd:rnd(1.5,2.0)});
        return g;
      }
      function mkBench(){
        var g = new THREE.Group();
        var seat = msh(BOX, mWoodL); seat.scale.set(0.9, 0.07, 0.34); seat.position.y = 0.26; g.add(seat);
        var back = msh(BOX, mWoodL); back.scale.set(0.9, 0.28, 0.06); back.position.set(0, 0.42, -0.14); g.add(back);
        var lx = [[-0.38,-0.12],[0.38,-0.12],[-0.38,0.12],[0.38,0.12]];
        for(var i=0;i<lx.length;i++){
          var lg = msh(CYL, mWood); lg.scale.set(0.045, 0.26, 0.045); lg.position.set(lx[i][0], 0.13, lx[i][1]); g.add(lg);
        }
        g.rotation.y = Math.PI; // 등받이 뒤로
        return g;
      }
      function mkLamp(){
        var g = new THREE.Group();
        var post = msh(CYL, mWood); post.scale.set(0.05, 1.0, 0.05); post.position.y = 0.5; g.add(post);
        var cap = msh(CONE, mWood); cap.scale.set(0.16, 0.14, 0.16); cap.position.y = 1.28; g.add(cap);
        var mLantern = G3.mat(0xffe0a8, {roughness:0.5});
        mLantern.emissive = new THREE.Color(0xffd79a);
        mLantern.emissiveIntensity = 0.12;
        var lant = msh(SPH, mLantern); lant.scale.set(0.14, 0.17, 0.14); lant.position.y = 1.12; g.add(lant);
        lamps.push({mat:mLantern});
        return g;
      }
      function mkSnowman(){
        var g = new THREE.Group();
        var bot = msh(SPH, mSnow); bot.scale.setScalar(0.24); bot.position.y = 0.24; g.add(bot);
        var head = msh(SPH, mSnow); head.scale.setScalar(0.17); head.position.y = 0.56; g.add(head);
        var nose = msh(CONE, mNose); nose.scale.set(0.035, 0.14, 0.035);
        nose.rotation.x = Math.PI/2; nose.position.set(0, 0.57, 0.17); g.add(nose);
        var e1 = msh(SPH, mEye); e1.scale.setScalar(0.028); e1.position.set(-0.06, 0.62, 0.14); g.add(e1);
        var e2 = msh(SPH, mEye); e2.scale.setScalar(0.028); e2.position.set(0.06, 0.62, 0.14); g.add(e2);
        return g;
      }
      function mkTable(){
        var g = new THREE.Group();
        var base = msh(CYL, mRattan); base.scale.set(0.22, 0.04, 0.22); base.position.y = 0.02; g.add(base);
        var ped  = msh(CYL, mRattan); ped.scale.set(0.08, 0.5, 0.08); ped.position.y = 0.26; g.add(ped);
        var top  = msh(CYL, mRattan); top.scale.set(0.42, 0.055, 0.42); top.position.y = 0.53; g.add(top);
        return g;
      }
      function mkFence(){
        var g = new THREE.Group();
        var px = [-0.36, 0, 0.36];
        for(var i=0;i<px.length;i++){
          var p = msh(CYL, mWood); p.scale.set(0.05, 0.5, 0.05); p.position.set(px[i], 0.25, 0); g.add(p);
        }
        var r1 = msh(BOX, mWoodL); r1.scale.set(0.78, 0.06, 0.05); r1.position.y = 0.20; g.add(r1);
        var r2 = msh(BOX, mWoodL); r2.scale.set(0.78, 0.06, 0.05); r2.position.y = 0.38; g.add(r2);
        g.rotation.y = rnd(-0.3,0.3);
        return g;
      }
      function mkRock(){
        var g = new THREE.Group();
        var r = msh(SPH, (Math.random()<0.5?mRock1:mRock2));
        r.scale.set(rnd(0.28,0.36), rnd(0.17,0.22), rnd(0.26,0.32));
        r.position.y = 0.11; r.rotation.set(rnd(0,0.4), rnd(0,6.28), rnd(0,0.4));
        g.add(r);
        // 작은 곁돌
        var r2 = msh(SPH, mRock2); r2.scale.set(0.14,0.1,0.13); r2.position.set(0.28,0.05,0.1); g.add(r2);
        return g;
      }
      function mkPond(){
        var g = new THREE.Group();
        var sand = msh(DISC, mSand); sand.rotation.x = -Math.PI/2; sand.position.y = 0.022; sand.scale.set(1.75, 1.4, 1); g.add(sand);
        var rim  = msh(DISC, mWRim); rim.rotation.x = -Math.PI/2; rim.position.y = 0.032; rim.scale.set(1.5, 1.2, 1); g.add(rim);
        var water= msh(DISC, mWater); water.rotation.x = -Math.PI/2; water.position.y = 0.042; water.scale.set(1.3, 1.02, 1); g.add(water);
        return g;
      }

      var builders = {
        tree:mkTree, palm:mkPalm, bush:mkBush, grass:mkGrass,
        rose:function(){ return mkFlower(mPink); },
        flowerY:function(){ return mkFlower(mYellow); },
        bench:mkBench, lamp:mkLamp, snowman:mkSnowman, table:mkTable,
        fence:mkFence, rock:mkRock, pond:mkPond
      };

      // ── SCENERY 배치 ──
      var SC = G3.state().SCENERY || [];
      for(var i=0;i<SC.length;i++){
        var o = SC[i]; var f = builders[o.t];
        if(!f) continue;
        var m = f();
        m.position.x = o.px; m.position.z = o.pz;
        group.add(m);
      }

      G3.scene.add(group);
    },

    update: function(dt, G3){
      T += dt;
      for(var i=0;i<swayers.length;i++){
        var s = swayers[i];
        s.o.rotation.z = Math.sin(T * s.spd + s.ph) * s.amp;
      }
      if(lamps.length){
        var n = G3.night();
        var on = n > 0.4;
        var inten = on ? (0.35 + n*1.05) : 0.1;
        for(var j=0;j<lamps.length;j++){ lamps[j].mat.emissiveIntensity = inten; }
      }
    }
  });
})();
