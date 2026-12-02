/* engine.js — Phase ① : Three.js(WebGL) 허브 렌더러 (박스 플레이스홀더)
 * 기존 index.html 인라인 스크립트의 게임 상태(P, M3, D3, BUILDINGS, DECOR, SCENERY,
 * TOWN, nightAmt, MODE)를 그대로 읽어서 3D로 렌더한다. 2D 렌더러는 USE_3D=false로 보존.
 * - 카메라: 좁은 FOV(28) 망원 + 약 45도 내려다보기(회전 없음) + 부드러운 팔로우
 * - 곡면 월드: 뷰공간에서 깊이² 만큼 y를 내려 '둥근 세상'(AC 느낌)
 * - 조명: 따뜻한 방향광 1 + 반구광, 매트 머티리얼
 * - 낮/밤: nightAmt()로 하늘색·조명색 보간
 */
(function(){
  if(typeof THREE==='undefined'){ console.warn('[engine] THREE 미로딩'); return; }

  // ── 상수(수치는 여기서 조정) ──
  var FOV=36, CAM_H=7.2, CAM_BACK=6.2, LOOK_AHEAD=2.6, LOOK_H=0.35;
  var CURVE=0.009;                 // 뷰공간 곡률(z²에 곱하므로 작은 값)
  var FOLLOW=0.14;                 // 카메라 지연 추적 계수

  var gl=document.getElementById('gl');
  if(!gl){ gl=document.createElement('canvas'); gl.id='gl'; document.body.insertBefore(gl, document.body.firstChild); }

  var renderer=new THREE.WebGLRenderer({canvas:gl, antialias:true, alpha:false});
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio||1));
  renderer.outputEncoding=THREE.sRGBEncoding;
  var scene=new THREE.Scene();
  scene.fog=new THREE.Fog(0xdfe6ea, 36, 90);
  var camera=new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  var camPos=new THREE.Vector3(0,CAM_H,-CAM_BACK), camLook=new THREE.Vector3(0,LOOK_H,LOOK_AHEAD);

  // ── 곡면 월드: 모든 머티리얼의 project_vertex에 곡률 주입 ──
  function curveMat(m){
    m.onBeforeCompile=function(sh){
      sh.uniforms.uCurve={value:CURVE};
      sh.vertexShader='uniform float uCurve;\n'+sh.vertexShader.replace(
        '#include <project_vertex>',
        [ 'vec4 mvPosition = vec4( transformed, 1.0 );',
          '#ifdef USE_INSTANCING',
          '  mvPosition = instanceMatrix * mvPosition;',
          '#endif',
          'mvPosition = modelViewMatrix * mvPosition;',
          'mvPosition.y -= uCurve * mvPosition.z * mvPosition.z;',   // 깊이² 만큼 아래로
          'gl_Position = projectionMatrix * mvPosition;'
        ].join('\n'));
    };
    m.customProgramCacheKey=function(){ return 'curve'; };
    return m;
  }
  function mat(color){ return curveMat(new THREE.MeshStandardMaterial({color:color, roughness:0.95, metalness:0.0})); }

  // ── 조명 ──
  var hemi=new THREE.HemisphereLight(0xdfeaff, 0xcdbfae, 0.9); scene.add(hemi);
  var sun=new THREE.DirectionalLight(0xfff0d8, 1.05); sun.position.set(6,12,4); scene.add(sun);
  var ambient=new THREE.AmbientLight(0xffffff, 0.25); scene.add(ambient);

  // ── 지면(잔디 평면) ──
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(130,130,56,56), mat(0x9ec98a));
  ground.rotation.x=-Math.PI/2; scene.add(ground);
  // 가운데 길(흙색 띠) — z방향 세그먼트로 곡면을 따라감
  var path=new THREE.Mesh(new THREE.PlaneGeometry(1.7,130,1,56), mat(0xc69f68));
  path.rotation.x=-Math.PI/2; path.position.y=0.01; scene.add(path);

  // ── 박스 건물(입장 4채 + 장식 10채) : 1회 생성 ──
  var bldGroup=new THREE.Group(); scene.add(bldGroup);
  function addBoxBuildings(){
    var all=[]; try{ all=(BUILDINGS||[]).concat(DECOR||[]); }catch(e){}
    all.forEach(function(b){
      var h=1.4, w=1.1, d=1.0;
      var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat(new THREE.Color(b.c1||'#cdd4dc')));
      m.position.set(b.px, h/2, b.pz); bldGroup.add(m);
      // 지붕(삼각 느낌 원뿔)
      var r=new THREE.Mesh(new THREE.ConeGeometry(w*0.8,0.6,4), mat(new THREE.Color(b.c2||'#8a8f98')));
      r.position.set(b.px, h+0.3, b.pz); r.rotation.y=Math.PI/4; bldGroup.add(r);
    });
  }

  // ── 박스 조경(나무/바위 등) : 1회 생성 ──
  var propGroup=new THREE.Group(); scene.add(propGroup);
  function addBoxProps(){
    var S=[]; try{ S=SCENERY||[]; }catch(e){}
    S.forEach(function(o){
      if(o.t==='tree'||o.t==='palm'){ var t=new THREE.Mesh(new THREE.ConeGeometry(0.5,1.4,6), mat(0xffffff));
        t.position.set(o.px,0.8,o.pz); propGroup.add(t);
        var tr=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.1,0.5), mat(0x8a6a44)); tr.position.set(o.px,0.25,o.pz); propGroup.add(tr); }
      else if(o.t==='rock'){ var k=new THREE.Mesh(new THREE.DodecahedronGeometry(0.28), mat(0x9aa0a6)); k.position.set(o.px,0.2,o.pz); propGroup.add(k); }
      else if(o.t==='bush'||o.t==='snowman'){ var s=new THREE.Mesh(new THREE.SphereGeometry(0.3,10,8), mat(0xeaf2f6)); s.position.set(o.px,0.28,o.pz); propGroup.add(s); }
    });
  }

  // ── 캐릭터 박스(머리+몸통) ──
  function person(bodyColor){
    var g=new THREE.Group();
    var bodyGeo = THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.28,0.3,4,8) : new THREE.CylinderGeometry(0.3,0.34,0.72,12);
    var body=new THREE.Mesh(bodyGeo, mat(bodyColor));
    body.position.y=0.42; g.add(body);
    var head=new THREE.Mesh(new THREE.SphereGeometry(0.33,16,14), mat(0xf0d9c0)); head.position.y=0.95; g.add(head);
    scene.add(g); return {g:g, head:head};
  }
  var heroM=person(0xe35d5b), manM=person(0x5b8de3);
  var dogM=(function(){ var g=new THREE.Group(); var b=new THREE.Mesh(new THREE.SphereGeometry(0.26,12,10),mat(0xb9793f)); b.position.y=0.26; g.add(b);
    var h=new THREE.Mesh(new THREE.SphereGeometry(0.2,12,10),mat(0xcf9a62)); h.position.set(0,0.4,0.18); g.add(h); scene.add(g); return {g:g}; })();

  var built=false;
  function buildOnce(){ if(built) return; built=true; addBoxBuildings(); addBoxProps(); }

  // ── 낮/밤 ──
  function lerpC(a,b,t){ return a.clone().lerp(b,t); }
  var skyDay=new THREE.Color(0xbfd7ea), skyNight=new THREE.Color(0x14204a);
  var sunDay=new THREE.Color(0xffe9c8), sunNight=new THREE.Color(0x5a6ea0);
  function applyDayNight(){ var na=0; try{ na=nightAmt(); }catch(e){}
    var sky=lerpC(skyDay,skyNight,na); renderer.setClearColor(sky,1); scene.fog.color.copy(sky);
    sun.color.copy(lerpC(sunDay,sunNight,na)); sun.intensity=0.72*(1-na)+0.28*na;
    hemi.intensity=0.5*(1-na)+0.32*na; ambient.intensity=0.16*(1-na)+0.32*na;
  }

  function resize(){ var w=window.innerWidth, h=window.innerHeight;
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); }
  window.addEventListener('resize',resize); resize();

  var active=false;
  function setActive(on){ if(on===active) return; active=on; gl.style.display=on?'block':'none'; if(on) resize(); }

  function render(ts,dt){
    buildOnce();
    // 지면/길을 플레이어를 따라 재중심(항상 덮이도록)
    try{ ground.position.set(P.px,0,P.pz); path.position.set(0,0.01,P.pz); }catch(e){}
    // 플레이어/동행 위치 반영
    try{
      heroM.g.position.set(P.px,0,P.pz); heroM.g.rotation.y=(P.dir<0?Math.PI*0.08:-Math.PI*0.08);
      manM.g.position.set(M3.px,0,M3.pz);
      dogM.g.position.set(D3.px,0,D3.pz);
    }catch(e){}
    // 카메라 부드러운 팔로우
    var tx=P.px, tz=P.pz;
    camPos.x += ((tx) - camPos.x)*FOLLOW; camPos.z += ((tz-CAM_BACK) - camPos.z)*FOLLOW; camPos.y=CAM_H;
    camLook.x += ((tx) - camLook.x)*FOLLOW; camLook.z += ((tz+LOOK_AHEAD) - camLook.z)*FOLLOW; camLook.y=LOOK_H;
    camera.position.copy(camPos); camera.lookAt(camLook);
    applyDayNight();
    renderer.render(scene,camera);
  }

  // 월드→스크린 좌표 (HUD 칩/말풍선용)
  function toScreen(px,py,pz){ var v=new THREE.Vector3(px,py||0,pz).project(camera);
    return { x:(v.x*0.5+0.5)*window.innerWidth, y:(-v.y*0.5+0.5)*window.innerHeight, vis:v.z<1 }; }

  window.engine3d={ render:render, setActive:setActive, resize:resize, toScreen:toScreen,
    setCurve:function(v){ CURVE=v; }, _info:function(){ return {active:active, built:built}; } };
  console.log('[engine] ready (three r'+THREE.REVISION+')');
})();
