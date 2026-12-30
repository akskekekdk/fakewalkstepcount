# CLAUDE.md — christmas-tree (다윤의 숲) 프로젝트 지침

## 프로젝트
- `christmas-tree/` : Three.js r128 기반 3D 마을 게임. Android WebView에서 `file://` 로 로드.
- 게임 자산 위치: `christmas-tree/app/src/main/assets/` (`index.html`, `js/*.js`).
- 모듈은 `G3.register(name,{build,update})` 로 등록하고, 실행 순서는 `index.html`의 script 태그 순서.
- 월드: x∈[-300,300], z 0~약 1054. 화면이 좌우 반전되어 있음(+x가 화면 왼쪽).
- 남쪽 땅(z≈2–904)과 북쪽 땅(z≈899–1052)은 물로 끊겨 있고, 수영으로만 건널 수 있음.

## 작업 규칙
- 개발 브랜치: `release_branch`. 다른 브랜치에는 푸시하지 않는다.
- 사용자가 요청하기 전에는 PR을 만들지 않는다.
- 커밋 메시지 끝에 항상 다음 두 줄을 붙인다.
  ```
  Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_011VyqfhaxeeA9uu9SkdpWSZ
  ```
- 사용자 개인정보(이메일 등)는 외부 서비스로 보내지 않는다. 저장소 산출물에 모델 이름을 넣지 않는다.
- 사용자에게 보고할 때는 한국어로, 검증하지 못한 것은 못 했다고 그대로 쓴다.
- 진행 기록은 `docs/overnight_progress.md` 에 이어서 적는다.

## 서브에이전트
- 정의 파일은 `.claude/agents/*.md` (frontmatter에 name / description / tools).
- 현재: `graphics-enhancer`(다른 게임의 그래픽 기법 조사·적용), `naver-map-builder` — 네이버지도 스크린샷·지역을 보고 도로 위계, 곡선 도로, 블록 안 건물, 하천, 보도·횡단보도, 우측주행 차선을 3D 마을에 구현.
- `game-designer`: 기존 체험과 겹치지 않는 게임·체험을 기획·구현(먼저 `docs/experiences_catalog.md`와 대조, 한 번에 하나).
- `agent-manager`: 서브에이전트 작업이 끝나면 결과를 검증하고 다음 주제로 다시 시작시키는 매니저(최대 5라운드, 오류 증가 시 중단). 서브에이전트는 스스로를 재시작하지 못하므로 메인 세션이 이 절차로 라운드를 돌린다. 서브에이전트는 결과를 매니저에게만 보고하고, 모두 끝나면 매니저가 한 번에 통합 보고한다.
- 서브에이전트가 작업 중일 때는 그 편집을 중간에 커밋하지 않는다. 끝난 뒤 결과를 검증하고 커밋한다.
- 이번 세션에서만 쓸 에이전트는 파일을 커밋하지 말고 호출할 때 지침을 프롬프트로 넘긴다.

## 구현된 시스템 (요약)
- 충돌: `COL` (circle/box/water/bridge/door/resolve/move/inWater). 수영 시 `COL.move(...,{swim:true})`.
- 도로·교통: `window.ROADS/ROADS2`, `js/citynet.js`(도로망), `js/traffic.js`(`TRAFFIC.nearestRoad/roadPath/adopt/release`, `driveRoute`).
- 택시 `js/taxi.js`: 도로 그래프 경로(`planRoad`) + 격자 A* 폴백. 목적지가 물/장애물이면 가까운 빈 땅으로 스냅. 지나가는 경로에 지형/물건/건물이 있으면 투과하지않고 피해서 간다.
- 마을버스 `js/bus.js`: 6개 노선, 30개 정류장, 버스 12대. 탑승/하차 훅은 `index.html`.
- 수영 `js/swim.js`, 이케아 가구 `js/ikea.js`, 핀치 줌(`CAM_ZOOM` 0.45–2.6), 미니맵 도로·정류장 표시.
- 도로 주변 지면은 `ROAD_LIFT`(0.17)로 올려 캐릭터 하반신이 묻히지 않게 함.
- 오디오: 모든 AudioContext를 추적해 앱이 백그라운드/종료될 때 전부 정지(`index.html`, `MainActivity.java`).

## 검증 방법
- Playwright(Chromium, swiftshader)로 페이지를 열어 `page.evaluate`로 상태를 확인한다. 테스트 스크립트는 저장소 밖 스크래치패드에 둔다.
- 변경 후 확인: 콘솔 오류 0, 걷기/도로 이동 시 `INSOLID`·`GHNaN` 0, 차량 `vehBad` 0.
- 무거운 전수 테스트(택시 912개 목적지 전체 등)는 한 번에 돌리지 말고 표본·작은 청크로 나눠서 단독 실행한다.

## 알려진 미해결
- 택시 경로 표본 검사에서 일부 위반: 가는 기둥(r 0.1–0.4) 근처 통과 지점 (-45,84), (-16,26), (23,28), (37,210), (-151,765), (3,621). 북쪽 육지(z>900) 건물은 남쪽 출발 시 경로 없음.
- 하천(신갈천 같은 강)은 아직 없음.
- 남쪽 중심부(x±60, z<160)의 손배치 건물 밀집은 그대로.

## 추가 요청사항
- 건물간 간격은 건물 크기의 최소 5배부터 최대 100배로 해주고 모든 건물의 입구에는 길이 있어서 이 길이 대로까지 모두 이어진다.
- 전체 영역에 대해서 아무것도 없는데 막히는 영역은 없도록 한다.
- 실제 지도처럼 지도상으로 보면 대로가 건물에 까지 이어진 모습이 잘보인다.
- 맵의 전체 영역에 대해 건물/지형등의 밀도가 균일하게 퍼져있도록 한다.
