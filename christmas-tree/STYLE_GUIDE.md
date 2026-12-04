# 3D 허브 STYLE GUIDE — 모듈 작성 계약

> 대상: `app/src/main/assets/js/{terrain,characters,buildings}.js`
> 콘셉트: **아늑한 3D 생활 미니어처**(둥글둥글·파스텔·장난감 느낌). 특정 게임을 베끼지 않는 독자 디자인.
> 엔진: Three.js r128 UMD (`window.THREE`, `file://`에서 동작, ES 모듈 금지).

---

## 0. 절대 규칙 (어기면 리젝)
- **자기 파일만** 수정. 다른 모듈/`engine.js`/`index.html`/Java/Gradle 건드리지 말 것.
- ES import/export 금지. 전역 `G3` 와 `THREE` 만 사용. (파일은 `<script>` 로 로드됨)
- 새 라이브러리·CDN·네트워크 금지. 이미지는 `G3.state().imgs` 만.
- 게임 상태(`G3.state()`)는 **읽기 전용**. 쓰지 말 것.
- 메시 재질은 **반드시** `G3.mat(color, opt)` 또는 `G3.curveMat(material)` 로 생성(곡면 월드 셰이더가 주입돼야 함). 생짜 `MeshStandardMaterial`을 `scene`에 올리면 곡률이 안 먹어 떠 보임.
- 자기 콘텐츠는 하나의 `THREE.Group`에 담아 `G3.scene.add(group)` 한 번만. (정리·디버그 쉬움)

---

## 1. 좌표계 (중요)
- 월드 = Three 월드: **x = px**(좌우), **z = pz**(깊이, 카메라에서 멀어질수록 +), **y = 위**.
- 지면은 y=0. 오브젝트는 바닥을 y=0에 맞추고 위로 쌓는다.
- 플레이어 시작 (px,pz)=(0,0). 카메라는 플레이어 뒤·위(높이 7.2, 뒤 6.2)에서 앞(+z)을 본다.
- 마을 경계 `TOWN = {minX:-9.5, maxX:9.5, minZ:-3.0, maxZ:22}`.
- **고정 배치**: 건물·조경은 절대 월드 좌표 `(px, 0, pz)`에 둔다(플레이어 따라 움직이지 않음 → 지나가며 시차). 베이스 지면만 엔진이 플레이어 밑으로 따라다닌다.
- 곡면 셰이더가 깊이²로 아래로 휘므로, 먼 오브젝트는 자연히 지평선 아래로 둥글게 내려간다(의도된 효과). 보정 불필요.

## 2. 팔레트 (파스텔·저채도·따뜻)
- 잔디 `0x9ec98a` / 짙은 잔디 `0x86b974` / 흙길 `0xc69f68` / 모래 `0xe6d2a8` / 물 `0x8fc7d8`(반투명) / 눈 `0xeaf1f6`.
- 지붕 빨강 `0xd98b7a`·파랑 `0x7a9ccf`·초록 `0x79b38a`·노랑 `0xe8c06a` / 벽 크림 `0xf3e7d6`·베이지 `0xe4d4bd`.
- 나무 잎 `0xa9cdb0`(눈잎)·`0x8bbf86`(여름잎) / 몸통 `0x8a6a44` / 꽃 분홍 `0xe79ab0`·노랑 `0xf0d86a`.
- **순흑/순백/쨍한 원색 금지.** 회색은 `0x9aa0a8` 이상 밝게. 재질 roughness 0.9±.
- 모서리는 둥글게(가능하면 radius 있는 지오/스케일된 구·실린더). 각진 큐브 단독 사용 자제.

## 3. 비율
- 캐릭터: 2~2.5등신 치비(머리 큼). 여자 키 ≈ 1.0 월드유닛, 남자 ≈ 1.08, 강아지 ≈ 0.5(길이 0.7).
- 건물 높이 ≈ 캐릭터의 1.6~2.2배(입장 건물은 좀 더 큼, 주민 집은 작게). 과하게 크지 않게.
- 조경 나무 ≈ 1.3~2.0, 덤불 ≈ 0.4, 꽃 ≈ 0.25.

## 4. 조명·낮밤
- 엔진이 Hemi+Directional+Ambient와 낮/밤(`G3.night()` = 0 낮~1 밤)을 관리. 모듈은 조명 추가 금지(필요하면 창문용 약한 PointLight 1~2개까지, 밤에만).
- 창문/가로등은 밤(`G3.night()>0.4`)에 emissive 켜면 분위기↑ (선택).

---

## 5. G3 API (엔진이 제공)
```js
G3.THREE            // THREE 네임스페이스
G3.scene            // 여기에 자기 Group을 add
G3.camera, G3.renderer
G3.mat(color, opt)  // 곡면 셰이더 적용된 MeshStandardMaterial. opt:{roughness,opacity,transparent,flat}
G3.curveMat(mat)    // 임의 재질에 곡면 셰이더 주입(반환 동일 객체)
G3.night()          // 0..1 (낮→밤)
G3.toScreen(x,y,z)  // 월드→화면px {x,y,vis}
G3.state()          // 게임 상태 읽기(매번 호출해 최신값):
  // {
  //   P:{px,pz,vx,vz,dir,bob,moving},   // 여자(플레이어)
  //   M3:{px,pz,dir,bob,moving},        // 남자
  //   D3:{px,pz,dir,bob,moving},        // 강아지
  //   BUILDINGS:[{id,emoji,label,style,c1,c2,px,pz}], // 입장 4채
  //   DECOR:[{style,c1,c2,px,pz,name}],               // 장식 10채
  //   SCENERY:[{t,px,pz}],  // t: tree|palm|snowman|bench|table|lamp|bush|pond|fence|rock|grass|rose|flowerY
  //   TOWN:{minX,maxX,minZ,maxZ}, MODE:'hub'|..., imgs:{woman,man,dog}
  // }
G3.register(name, { build(G3){...}, update(dt,G3){...} })  // 이미 각 파일 하단에 호출돼 있음
```
- `build(G3)`는 최초 1회(엔진 첫 프레임). `update(dt,G3)`는 매 프레임(dt=초). 둘 다 try/catch로 감싸여 호출됨.
- `c1`/`c2`는 CSS hex 문자열(예 `'#4a6aa0'`) → `new THREE.Color('#4a6aa0')` 로 변환해 사용.
- `dir`: +1/-1 바라보는 좌우. `bob`: 걷기 위상(sin용). `moving`: 이동 중 bool.

## 6. 데이터 ↔ 담당
| 모듈 | 생성 대상 | 읽는 상태 |
|---|---|---|
| terrain.js (A) | 지형 영역 + SCENERY 조경 | `SCENERY`, `TOWN`, `BUILDINGS`/`DECOR`(배치 피하기용 참고) |
| characters.js (B) | P·M3·D3 치비 + 얼굴 텍스처 | `P,M3,D3,imgs` |
| buildings.js (C) | BUILDINGS 4 + DECOR 10 | `BUILDINGS,DECOR` |

## 7. 얼굴 텍스처(캐릭터 전용)
- `imgs.woman/man/dog` 는 **HTMLImageElement**(로드 완료 전 null일 수 있음). base64라 cross-origin 안전.
- `var tex = new THREE.Texture(img); tex.needsUpdate = true;` → 머리 "정면" 평면/약간 볼록한 면에 매핑.
- 로드 전이면 `build`에서 임시 단색 머리로 두고, `update`에서 `img && img.complete && !tex.image` 체크해 텍스처 1회 세팅(또는 `img.onload`).
- 얼굴은 머리 앞면에만. 뒤통수/옆은 살색/모자색 단색.

## 8. 자가 검증 (각 에이전트 필수)
1. `node --check` 로 자기 JS 문법 확인.
2. Playwright(헤드리스 Chromium)로 `index.html` 로드 → 콘솔 에러 0 확인 → 스크린샷 1장 저장해 눈으로 확인:
```js
const {chromium}=require('/usr/lib/node_modules/playwright'||'playwright');
const b=await chromium.launch({args:['--no-sandbox','--use-gl=swiftshader']});
const p=await b.newPage({viewport:{width:900,height:1600,deviceScaleFactor:2}});
p.on('console',m=>{ if(m.type()==='error') console.log('ERR',m.text()); });
await p.goto('file://.../index.html');
await p.evaluate(()=>{ const g=document.getElementById('gate'); if(g) g.style.display='none'; });
await p.waitForTimeout(1500);
await p.screenshot({path:'/tmp/.../check.png'});
await b.close();
```
3. 게이트가 가리면 `document.getElementById('gate').style.display='none'` 로 숨기고 확인.
4. 자기 콘텐츠가 화면에 보이고, 다른 모듈을 깨지 않았는지(에러 로그) 확인.

---
_이 가이드는 3D 전환 Phase ②의 모듈 인터페이스 계약이다._

---

# 부록 — 확장 마을 구역 설계도 (병렬 작업 충돌 방지)

> `TOWN = {minX:-34, maxX:34, minZ:-8, maxZ:80}`. 기존 코어(`|x|≤10, z -3..22`, 입장 건물 4채 `pz=7.6`, 기존 DECOR/SCENERY)는 **절대 옮기거나 지우지 말고** 그 둘레를 채운다.
> 좌표는 월드 좌표. **월드 +x 는 화면 왼쪽, −x 는 화면 오른쪽**, +z 는 화면 안쪽(위). 플레이어 시작 (0,0).

## 예약 구역(모듈별 담당) — 이 사각형 안에서만 자기 것을 짓는다
| 구역 | 월드 범위 | 담당 |
|---|---|---|
| **바다 + 해변** | 해변 x 22..27, 바다 x ≥ 27 (z 전체) | terrain(물/모래/파도·바위) |
| **호수 + 섬** | 중심 (-4, 58), 반지름 ≈ 11 | terrain |
| **강** | 호수 출구 (-4,47) → (6,38) → (16,30) → 바다 (27,26), 폭 ≈ 2.4. 다리: (6,38), (16,30), 호수 가로지르는 x=0 나무다리 z 46..70 | terrain(물/다리) |
| **광장/상점가** | x -10..10, z 24..40 | buildings(분수·시계탑·상점 줄) · terrain(바닥 타일/화단) |
| **동쪽 해안 마을** | x 10..26, z -6..34 (강 제외) | buildings(등대·부두·생선가게·보트하우스·해변카페) · life(갈매기·보트) |
| **농장 지대** | x -34..-12, z -6..40 | buildings(농가·헛간·풍차·사일로·온실) · terrain(밭고랑·과수원·울타리) · life(양·소·닭) |
| **언덕 마을(북동/북서)** | x -34..-10 및 10..34, z 42..80 | buildings(학교·교회·도서관·시청·천문대·산장) · terrain(언덕·숲·길) |
| **북쪽 숲/산** | z 70..80 (전 x), 먼 배경 산 z 78~ | terrain |
| **남쪽 들판(입구)** | z -8..0 | terrain(꽃밭) |

- 건물은 **물(바다/호수/강) 위에 짓지 말 것**(부두·다리 예외). 겹침 방지: 건물 중심 간격 ≥ 3.
- 길: 중앙 길은 엔진이 x=0 따라 이미 깖. terrain 은 구역을 잇는 **갈래길(흙/자갈)** 을 추가해도 좋다.

## 성능 예산(모바일 WebView)
- **시작 화면 draw call ≤ 400**, 총 메시 ≤ 1500. 확인: `G3.renderer.info.render.calls`.
- 같은 모양 반복(나무·꽃·울타리·집 창문·풀)은 **`THREE.InstancedMesh`** 로. `G3.mat` 재질은 `USE_INSTANCING` 곡면 셰이더를 이미 지원함.
- 정적 지오메트리는 재질별로 **병합**(BufferGeometryUtils 없음 → 직접 `merge` 하거나 InstancedMesh).
- 멀리(플레이어 거리 > 60) 있는 Group은 `update` 에서 `visible=false` 로 컬링(청크 Group 권장: 16×16).
- 지오/재질 공유 필수, 텍스처 새로 만들지 말 것(필요하면 작은 CanvasTexture 1~2개).

## 미니맵 표시
`window.MINI_EXTRA = window.MINI_EXTRA || []; MINI_EXTRA.push({px, pz, r, color})` — 호수/바다/숲/마을 구역을 대표하는 원 몇 개(≤ 12개)를 `build` 에서 push.

## 자가 검증 확장
- 스크린샷은 구역마다 따로: `P.px=…; P.pz=…;` 로 텔레포트(허브 모드) 후 700ms 대기 → 캡처. (`P` 는 전역)
- 최소 **4개 구역 스크린샷** + 콘솔 에러 0 + draw call 수치 보고.
