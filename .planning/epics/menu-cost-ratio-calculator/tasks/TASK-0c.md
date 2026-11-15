<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: menu-cost-ratio-calculator
task-id: TASK-0c
deps: [TASK-0a]
kind: scaffold
owner_function: infra
risk: low
decided-by: [ADR-0001]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator/brief.md
  - .planning/epics/menu-cost-ratio-calculator/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: CI 골격 workflow(CIC-0001~0005)와 Firebase 설정(firebase.json·.firebaserc)

## 1. 목적

대상 저장소에 CI 정의가 없다. ADR-0001 7절 CI 체크 목록의 다섯 job 을 `.github/workflows/ci.yml` 에 적는다. GitHub Actions 는 돌리지 않는다(ADR-0049). 이 파일은 하네스가 필수 job 을 로컬에서 돌릴 때 읽는 job 정의다.

같은 task 에서 인프라 소유 파일인 `firebase.json`(Firestore 규칙·에뮬레이터·Hosting)과 `.firebaserc` 를 ADR-0001 2절과 N절 「S6 확인 요청(배포 범위)」 대로 만든다. 인수 시험 실행기(`emulators:exec`)는 `firebase.json` 이 있어야 뜬다.

- 연결되는 brief 능력 (Capability): 진입 웨이브. 필수 체크 CIC-0001~0004 와 비필수 인수 시험 CIC-0005 의 job 앵커(`anchored-by` CIC→JOB)를 만들고, 에뮬레이터와 배포 대상 설정을 둔다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 하네스가 필수 job 넷을 로컬에서 돌려 green 을 보고, `npx firebase-tools emulators:exec` 가 Firestore 에뮬레이터를 띄운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `.github/workflows/ci.yml`
  - `firebase.json`: `firestore.rules: "firestore.rules"`, `emulators.firestore.port: 8080`, `hosting` 절(`site: "menu-wonga"`, `public: "apps/web/out"`, `trailingSlash: true`, `redirects` 에 `{ source: "/", destination: "/app/", type: 301 }`)
  - `.firebaserc`: `projects.default` 가 `menu-wonga-sean5940`(release.json 의 `project`)
- 명시적 제외 (non-goals): `ultra.config.json`(git 이 추적하지 않는 파일이라 이 task 가 만들거나 고치지 않는다. S4a 가 이미 썼다), 앱 코드, 시험 코드, `firestore.rules` 내용(TASK-0a 자리 규칙, TASK-2 실제 규칙), `.tool-versions`(TASK-0a 가 썼다). Firebase 웹 앱 등록·규칙 배포·GA4 설정은 S6 몫이다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-0a 가 만든 `apps/web/package.json` 스크립트와 루트 `package.json`.

## 3. 의존성

- 선행 task: TASK-0a(job 이 부르는 `apps/web` 와 그 lock 파일, `firebase.json` 이 가리키는 `firestore.rules` 가 있어야 게이트와 에뮬레이터가 돈다).
- 외부 자원·결정: ADR-0001 7절·2절·N절, release.json(context/TASK-0c.md 사본).

## 4. 검증 기준

- [ ] V1: `.github/workflows/ci.yml` 의 `on:` 에 `workflow_dispatch` 만 있고 `pull_request`·`push` 가 없다. `uses:` 단계(checkout·setup-node·setup-java·upload-artifact)는 런타임 준비와 artifact 올리기에만 쓰고 그 런타임 판은 `.tool-versions` 와 같다(static).
- [ ] V2: job id 가 `lint`·`typecheck`·`unit`·`build`·`acceptance` 다섯이고 job `name` 앞머리가 차례로 `CIC-0001`·`CIC-0002`·`CIC-0003`·`CIC-0004`·`CIC-0005` 다(앵커 `job:.github/workflows/ci.yml#<id>`, static).
- [ ] V3: 각 job 의 `run:` 명령이 ADR 7절 명령과 글자까지 같다. 필수 job 의 테스트 명령(`unit`)은 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 이고, 이 문자열이 Source 루트 `ultra.config.json` 의 `gates` 넷째 줄과 같다(인수 시험 제외. plan-infra-05). 각 job 은 그 명령 앞에 `cd apps/web && npm ci` 단계를 둔다(static).
- [ ] V4: `acceptance` job 은 루트 `npm ci` 뒤 ADR 7절 CIC-0005 명령을 돌리고, 실패해도 `apps/web/.vitest/ultra-acceptance-report.json` 을 artifact `ultra-acceptance-report` 로 올리는 단계에 `if: always()` 가 있다. job id 에 acceptance 가 들어 필수 체크가 아니다(static).
- [ ] V5: `run:` 단계를 워커 머신(macOS)에서 그대로 돌리면 `lint`·`typecheck`·`unit`·`build` 넷이 종료 코드 0 이다. 확인은 각 명령을 저장소 루트에서 차례로 돌린 결과로 한다: `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, V3 의 단위 시험 명령, `cd apps/web && npm ci && npx next build`(static·unit).
- [ ] V6: `firebase.json` 이 JSON 으로 읽히고 2절의 값(`firestore.rules`, `emulators.firestore.port` 8080, hosting `site`·`public`·`trailingSlash`·`/` → `/app/` 301)을 담는다. `.firebaserc` 의 `projects.default` 가 `menu-wonga-sean5940` 다(static).
- [ ] V7: `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run --exclude 'test/acceptance/**'"` 가 에뮬레이터를 띄운 뒤 종료 코드 0 으로 끝난다(Java 21 과 firebase.json 이 맞다는 확인, integration).

## N. Notes

- stack_references: `~/.ai-config/references/github-actions.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- 인수 시험 job(CIC-0005)은 진입 웨이브 동안 red 가 정상이다. 그래서 비필수다.
- `firebase.json`·`.firebaserc` 는 Product `pipeline.yaml` 의 `owns.infra.source` 라 인프라 task 인 이 task 가 만든다(S4a 1회차 findings). 뒤 task 는 이 두 파일을 고치지 않는다.
