<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: draft
epic-key: menu-cost-ratio-calculator
task-id: TASK-0c
input-docs:
  - .planning/epics/menu-cost-ratio-calculator/brief.md
  - .planning/epics/menu-cost-ratio-calculator/tasks/TASK-0c.md
  - .planning/epics/menu-cost-ratio-calculator/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI 골격 workflow(CIC-0001~0005)와 Firebase 설정

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml`(job 다섯), `firebase.json`(Firestore 규칙·에뮬레이터·Hosting), `.firebaserc`(기본 프로젝트) 세 파일이다. 모두 신규이고 앱 코드·시험 코드는 건드리지 않는다. UI task 가 아니다.
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다. 승인 때 눈으로 볼 가정은 둘이다. A2(런타임 판을 `.tool-versions` 파일에서 읽게 해 판 숫자를 workflow 에 따로 적지 않았다), A3(`firebase.json` 에 task 가 적지 않은 `emulators.ui.enabled: false`·`singleProjectMode`·`hosting.ignore` 를 더했다).
- 남은 위험: workflow 는 GitHub 에서 돌리지 않으므로(ADR-0049) `uses:` 단계의 문법은 원격 실행으로 확인하지 못했다. `run:` 명령은 워커 머신에서 모두 돌려 확인했다.
- 작은 변경 예외: 바꿀 파일이 셋이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 구현했다. 리뷰 단계는 그대로 돌렸다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 각 job 은 `checkout` → `setup-node` → `cd apps/web && npm ci` → ADR 7절 명령 순서다. `build` job 의 실행 명령은 ADR 글자 그대로 `cd apps/web && npx next build` 이고 설치는 앞 단계가 맡는다(context 3절). 로컬 게이트 마지막 줄 `cd apps/web && npm ci && npx next build` 와 실질이 같다.
- A2: `setup-node` 는 `node-version-file: .tool-versions`, `setup-java` 는 `distribution: zulu` 와 `java-version-file: .tool-versions` 로 둔다. 두 action 모두 asdf 형식 `.tool-versions` 를 읽는다. 판 숫자를 workflow 에 다시 적지 않아 두 곳이 어긋날 일이 없다(V1 「런타임 판은 `.tool-versions` 와 같다」).
- A3: `firebase.json` 은 task 2절 값에 더해 `emulators.ui.enabled: false`(인수 시험에 UI 가 필요 없고 기동이 빨라진다), `emulators.singleProjectMode: true`(firebase-tools 기본값을 명시), `hosting.ignore`(firebase init 기본값)를 둔다. 셋 다 2절 값을 바꾸지 않는다.
- A4: 시크릿은 쓰지 않는다(ADR 7절). `permissions: contents: read` 만 둔다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 신규 | job 다섯(V1~V4) | read |
| `firebase.json` | 신규 | Firestore 규칙·에뮬레이터 8080·Hosting(V6·V7) | read |
| `.firebaserc` | 신규 | `projects.default`(V6) | read |

**손대지 말 것**: `ultra.config.json`, `apps/web/**`, `firestore.rules`, `.tool-versions`, 루트 `package.json`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | CI workflow 와 Firebase 설정 | `.github/workflows/ci.yml`, `firebase.json`, `.firebaserc`, 이 문서 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator`, 루트 `npm ci` 뒤 V7 의 `emulators:exec` 명령. 새 판정 로직이 없어 시험 파일은 없다 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `on:` 블록과 `uses:` 줄을 Read 로 대조 | `on:` 에 `workflow_dispatch` 만 있고 `uses:` 는 checkout·setup-node·setup-java·upload-artifact 뿐이며 판은 `.tool-versions` 를 읽는다 |
| V2 | 1 | static | job id 와 `name:` 앞머리를 Read 로 대조 | `lint`·`typecheck`·`unit`·`build`·`acceptance` 의 name 이 `CIC-0001`~`CIC-0005` 로 시작한다 |
| V3 | 1 | static | `run:` 문자열을 context 1절과 대조하고 `unit` 명령을 `ultra.config.json` gates 와 Grep 으로 대조 | 다섯 명령이 ADR 7절과 글자까지 같고 각 job 앞에 `cd apps/web && npm ci` 단계가 있다 |
| V4 | 1 | static | `acceptance` job 단계 순서와 업로드 단계의 `if: always()` 확인 | 루트 `npm ci` 뒤 CIC-0005 명령, artifact `ultra-acceptance-report` 업로드에 `if: always()` |
| V5 | 1 | static·unit | 게이트 래퍼가 npm ci·eslint·tsc·vitest·next build 를 돌린다 | `GATE_VERIFY_RESULT=green` |
| V6 | 1 | static | 두 JSON 파일을 Read 로 대조. 에뮬레이터 기동(V7)이 `firebase.json` 을 JSON 으로 읽은 증거다 | 2절 값과 `menu-wonga-sean5940` |
| V7 | 1 | integration | 루트 `npm ci` 뒤 V7 명령 실행 | 에뮬레이터가 뜨고 `Script exited successfully (code 0)` |

## 5. 리스크·트레이드오프

- 리스크: `setup-java` 가 `.tool-versions` 의 `zulu-21.54.109` 를 어떻게 해석하는지 원격에서 확인하지 못했다. 대응: 하네스는 `uses:` 를 건너뛰고 로컬 Java(Zulu 21.54+109)로 돌므로 드레인에는 영향이 없다. 원격 실행을 켤 때 이 단계를 먼저 본다.
- 리뷰 지적(반영): `actions/upload-artifact@v4` 는 4.4 부터 숨김 경로를 기본으로 뺀다. 리포트 경로가 `apps/web/.vitest/` 아래라 `include-hidden-files: true` 를 더했다.
- graphify skip 사유: 영향 파일이 모두 신규 설정 파일이라 기존 caller 가 없고 graphify MCP 가 CONNECTION_CLOSED 다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static Read 대조: `on:` 은 `workflow_dispatch` 하나, `uses:` 는 `actions/checkout@v4`·`actions/setup-node@v4`(`node-version-file: .tool-versions`)·`actions/setup-java@v4`(`zulu`, `java-version-file: .tool-versions`)·`actions/upload-artifact@v4` 뿐<br>V2 충족 · static job id 다섯과 name 앞머리 `CIC-0001`~`CIC-0005` 대조<br>V3 충족 · static `run:` 다섯 줄을 context 1절 명령과 대조, `unit` 명령이 Source 루트 `ultra.config.json` gates 넷째 줄(파일 13행)과 같음(Grep). 각 job 에 `cd apps/web && npm ci` 단계 있음<br>V4 충족 · static `acceptance` 는 루트 `npm ci` → 앱 `npm ci` → CIC-0005 명령 → `if: always()` 업로드(`ultra-acceptance-report`)<br>V5 충족 · static·unit `gate_verify.sh` 결과 `GATE_VERIFY_RESULT=green checks=5 sha=3c78962`(npm ci·eslint·tsc·vitest·`npm ci && next build` 모두 ok)<br>V6 충족 · static 두 JSON 을 Read 로 대조, V7 에서 firebase-tools 가 `firebase.json` 을 읽어 에뮬레이터를 띄움<br>V7 충족 · integration 루트 `npm ci`(626 패키지) 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run --exclude 'test/acceptance/**'"` → Firestore 에뮬레이터 기동, 시험 1건 통과, `Script exited successfully (code 0)`. Java 는 `Zulu21.54+109-CA`(21.0.13) | skip: 영향 파일이 모두 신규 설정이라 caller 가 없고 graphify MCP 가 CONNECTION_CLOSED 다 | 해당 없음: 판정 로직이 없는 설정 파일이다 | 테스트: 미작성 — 새 판정 로직이 없다(CI 정의와 Firebase 설정뿐)<br>테스트 이름: 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: `ci.yml` 머리 주석 4줄 점검, 직역·의인화 0건 |

## N. Notes

- 인수 시험 job(CIC-0005)은 진입 웨이브 동안 red 가 정상이다. 인수 시험은 TASK-0d 가 쓴다.
- 브랜치 보호의 원격 적용(필수 체크 CIC-0001~0004)은 사람이 한다.
