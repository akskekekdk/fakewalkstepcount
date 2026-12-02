# 크리스마스 트리 앱 — 기술 스택 정리

> 위치: `christmas-tree/` · 패키지: `com.xmastree.app`
> 한마디로 **"Canvas/JS 단일 파일 게임을 WebView로 감싼 Java 안드로이드 앱 + Gradle/GitHub Actions 자동 릴리즈"**

---

## 1. 앱 본체 (화면 · 게임 로직)

| 항목 | 내용 |
|---|---|
| 렌더링 | **HTML5 Canvas 2D API** (직접 draw) |
| 언어 | **바닐라 JavaScript** (프레임워크·빌드툴 없음) |
| 구조 | `app/src/main/assets/index.html` **단일 파일**에 HTML · CSS · JS 전부 |
| 외부 라이브러리 | **없음** (유일한 외부 리소스: Google Fonts `Space Grotesk` CSS 1줄) |
| 이미지 | 얼굴 사진 등은 **base64 Data URI**로 HTML에 인라인 임베드 → 네트워크 의존 X |
| 저장소 | 브라우저 **`localStorage`** (기기 승인 상태 등) |
| 입력 | Pointer 이벤트 기반 **플로팅 조이스틱** (`touch-action:none`) |

구현된 것: 의사 3D 마을(원근 투영 + 둥근 월드 곡률), 캐릭터/동반자/강아지 이동·추적, 리액션 휠·말풍선·ⓐ 상호작용 칩, 시계 HUD·미니맵·낮/밤 틴트, 눈/파티클, 방(크리스마스·사진·집·편지) 장면 등.

---

## 2. 안드로이드 래퍼 (네이티브)

| 항목 | 내용 |
|---|---|
| 언어 | **Java** (Kotlin 아님) |
| 핵심 클래스 | `MainActivity.java`, `Updater.java` |
| 뷰 | **WebView** 전체화면 → `file:///android_asset/index.html` 로드 |
| JS ↔ 네이티브 | `WebView.addJavascriptInterface(..., "AndroidApp")` 브리지 (`appVersion()`, `checkUpdate()`, `window.onUpdateAvailable/onUpToDate`) |
| 앱 내 업데이트 | GitHub Releases API 조회 → 새 APK 다운로드 → **`PackageInstaller`** 세션 설치 |
| SDK | `compileSdk 35` · `targetSdk 35` · `minSdk 26` (Android 8.0+) |
| 자바 버전 | **Java 17** |

---

## 3. 빌드 · 서명

| 항목 | 내용 |
|---|---|
| 빌드 시스템 | **Gradle (Kotlin DSL, `.kts`)** |
| Android Gradle Plugin | **8.9.1** |
| Gradle Wrapper | **8.14.3** |
| 플러그인 | `com.android.application` |
| 서명 | 공유 keystore `app/signing/xmas.keystore` 로 모든 빌드 **동일 서명** (앱 내 업데이트 호환 필수) |
| 버전 | `versionName = "1.<buildNumber>"`, `versionCode = 1 + buildNumber` — CI의 `-PbuildNumber=<run_number>` 로 자동 증가 |

---

## 4. CI / 배포 (GitHub Actions)

워크플로우: `.github/workflows/xmas.yml`

```
push (대상 브랜치, christmas-tree/** 변경 시)
      ↓
Temurin JDK 17 설정
      ↓
./gradlew assembleDebug -PbuildNumber=<run_number>
      ↓
APK 복사 → ChristmasTree-1.<N>.apk
      ↓
gh release create  xmas-v1.<N>   (GitHub Releases 자동 업로드)
```

- 브랜치에 push할 때마다 **버전 자동 증가 + 릴리즈 자동 생성**.
- 앱의 **"업데이트 확인"** 버튼/자동 체크가 이 릴리즈(`xmas-v*` 태그)를 읽어 최신 APK로 업데이트.
- (PhotoClean 앱의 `v2.1.x` 릴리즈와 태그로 분리.)

---

## 5. 개발 · 검증 도구 (로컬/세션)

| 도구 | 용도 |
|---|---|
| **Playwright + Chromium** | 실제 브라우저로 Canvas 렌더링/상호작용 스크린샷 검증 |
| **Node.js** (`node --check`) | `<script>` 추출 후 JS 문법 검증 |
| **Python + Pillow (PIL)** | 사진 얼굴 크롭·리사이즈 → base64 인코딩 |

---

## 6. 아키텍처 한눈에

```
┌─────────────────────────────────────────────┐
│  Android (Java)                              │
│  MainActivity  ──addJavascriptInterface──►   │
│     │  WebView (전체화면)                     │
│     │     └─ file:///android_asset/index.html │
│     │           = HTML + CSS + Canvas2D + JS  │
│     │             (게임/마을/캐릭터 전부)       │
│     └─ Updater → GitHub Releases → 설치       │
└─────────────────────────────────────────────┘
          ▲                         │
          │ gh release(xmas-v*)     │ push
          │                         ▼
   GitHub Actions (Gradle 8.9.1 / JDK17 / assembleDebug)
```

---

_문서 생성: Claude Code_
