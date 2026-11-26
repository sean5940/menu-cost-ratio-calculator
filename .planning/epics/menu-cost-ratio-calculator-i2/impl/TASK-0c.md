<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-25
last-reviewed: 2026-11-25
status: draft
epic-key: menu-cost-ratio-calculator-i2
task-id: TASK-0c
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i2/tasks/TASK-0c.md
  - .planning/epics/menu-cost-ratio-calculator-i2/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI 인수 시험 job(CIC-0006)과 firebase.json 의 첫 주소 이동 삭제·Hosting 에뮬레이터 포트

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml` 에 job `acceptance-browser`(CIC-0006)를 더하고 기존 `acceptance` job 의 artifact 이름을 `ultra-acceptance-report-jsdom` 으로 바꾼다. `firebase.json` 에서 `/` → `/app/` 301 이동을 지우고 `emulators.hosting.port` 5005 를 더한다. 앱 코드와 시험 코드는 바꾸지 않는다. UI task 가 아니다.
- 지금 판정할 것: task V·brief·context 와 다르게 가는 결정은 없다.
- 남은 위험: `http://127.0.0.1:5005/` 가 이동 없이 응답하는지는 HTTP 요청으로 직접 보지 않았다(5절). 포트 5005 를 병행 세션이 쓰면 Hosting 에뮬레이터가 뜨지 못한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 바꿀 파일이 둘이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 구현했다(무인 워커의 작은 변경 예외).
- A2: 새 job 의 단계 순서는 기존 `acceptance` job 을 따른다. checkout, setup-node, setup-java, 루트 `npm ci`, 「앞 단계」, 「명령」, 리포트 올리기 순이다.
- A3: 「앞 단계」 와 「명령」 의 `run:` 값은 context/TASK-0c.md 1절 CIC-0006 의 두 명령을 글자 그대로 옮긴다. 환경값 접두도 그대로 둔다(task N절).
- A4: 새 job 의 `name` 은 ADR 절 제목을 따라 `CIC-0006 인수 시험(acceptance, 브라우저 포함)` 으로 한다.
- A5: `hosting.redirects` 는 항목이 하나뿐이라 지우면 빈 배열이 남는다. 빈 배열 대신 키째 지운다. V5 의 「`source` 가 `/` 인 항목이 없다」 는 어느 쪽이든 만족한다.
- A6: `emulators.hosting` 은 `emulators.firestore` 바로 아래에 둔다. 나머지 키의 순서와 값은 그대로다.
- A7: 이 구현 문서는 task 소유 경로라 V8 의 두 파일에 더해 diff 에 들어간다(인프라 역할 규칙 「쓰기 범위」).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 수정 | job `acceptance-browser` 추가, `acceptance` job artifact 이름 변경, 머리 주석을 CIC-0006 까지 맞춤 | read |
| `firebase.json` | 수정 | `hosting.redirects` 삭제, `emulators.hosting.port` 5005 추가 | read |

**손대지 말 것**: `ultra.config.json`, 앱 코드, 시험 코드, `firestore.rules`, `.firebaserc`, `.tool-versions`, 필수 job 넷의 명령, 기존 job 다섯의 id·name.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | CIC-0006 job 과 배포 설정 변경 | `.github/workflows/ci.yml`, `firebase.json` | 게이트 래퍼 한 번, 에뮬레이터 둘을 띄운 인수 시험 한 번, Read 로 두 파일 대조 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1 | static | `on:` 에 `workflow_dispatch` 만 있다. `uses:` 는 checkout·setup-node·setup-java·upload-artifact 뿐이고 런타임 판은 `.tool-versions` 를 읽는다 |
| V2 | 1 | static | job id 여섯, 새 job `name` 앞머리 `CIC-0006`, 기존 다섯의 id·name 그대로 |
| V3 | 1 | static | diff 에 필수 job 넷의 `run:` 줄이 없다. `unit` 명령이 `ultra.config.json` `gates` 넷째 줄과 같다 |
| V4 | 1 | static | 새 job 의 두 `run:` 줄을 context 1절과 대조. 리포트 단계의 `if: always()`·이름·경로. `acceptance` job artifact 이름 |
| V5 | 1 | static | `firebase.json` 을 에뮬레이터가 읽는다(JSON 유효). `redirects` 없음, `emulators.hosting.port` 5005, 나머지 값 그대로 |
| V6 | 1 | integration | `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` |
| V7 | 1 | static·unit | 게이트 래퍼가 필수 job 넷의 명령을 차례로 돈다 |
| V8 | 1 | static | `git diff --name-only origin/epic/menu-cost-ratio-calculator-i2...HEAD` |

## 5. 리스크·트레이드오프

- 리스크: `/` 가 이동 없이 `apps/web/out/index.html` 을 내보내는지를 HTTP 응답으로 직접 보지 않았다. 워커 권한에 HTTP 요청 명령이 없다. 에뮬레이터 로그가 `Serving hosting files from: apps/web/out` 과 `Local server: http://127.0.0.1:5005` 를 냈고 `redirects` 키가 없다는 것까지만 확인했다. 응답 자체는 TASK-0d 의 브라우저 인수 시험(AC-001 「주소가 `/` 그대로」)이 본다.
- 리스크: 포트 5005 를 다른 세션이 쓰면 Hosting 에뮬레이터가 뜨지 못한다(ADR-0002 Risks). 시작 오류가 출력에 남는다.
- 리스크: 이 시점에 브라우저 시험 파일이 없어 CIC-0006 명령은 증분 1 의 시험 여덟만 돈다. Chromium 설치(`npx playwright install chromium`)는 워커 권한 밖이라 돌리지 않았다. V6 는 Chromium 을 요구하지 않는다.
- 트레이드오프: `acceptance` job(CIC-0005)을 남겨 둔다. CIC-0006 이 같은 시험을 모두 포함하지만 task 가 기존 job 의 id·name·명령을 그대로 두라고 했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static `on:` 은 `workflow_dispatch` 뿐. `uses:` 넷 종류뿐<br>V2 충족 · static job id 여섯, `CIC-0006 인수 시험(acceptance, 브라우저 포함)`<br>V3 충족 · static 필수 job 넷의 `run:` 줄은 diff 에 없다<br>V4 충족 · static 두 `run:` 줄이 context 1절과 같다. `if: always()`, `ultra-acceptance-report`, `apps/web/.vitest/ultra-acceptance-report.json`, `ultra-acceptance-report-jsdom`<br>V5 충족 · static 에뮬레이터가 파일을 읽어 두 서비스를 띄웠다. `.firebaserc` 는 diff 에 없다<br>V6 충족 · integration 에뮬레이터 둘이 뜨고 종료 코드 0. 시험 파일 8개, 시험 8건(TC-menu-cost-ratio-calculator-001~008) 통과<br>V7 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=4`<br>V8 충족 · static 두 파일과 이 구현 문서(A7) | skip: 설정 파일 둘이고 코드 심볼이 없다. graphify MCP 연결도 끊겨 있다 | revert-to-red: 안 돌렸다. 시험 단언을 더하지 않았다 | - 테스트: 미작성 — CI 정의와 배포 설정 값 변경이라 판정 로직이 없다<br>- 테스트 이름: 해당 없음<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- V6 를 돌리기 전에 루트 `npm ci` 로 firebase-tools 를 깔았다. Java 는 `Zulu21.54+109` 다.
- 뒤 task 인계: 브라우저 인수 시험 파일은 TASK-0d, 소개 화면은 TASK-1 이 채운다. 그 전까지 `/` 는 `/app/` 과 같은 화면을 내보낸다.
