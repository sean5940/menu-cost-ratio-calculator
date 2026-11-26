<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: menu-cost-ratio-calculator-i2
task-id: TASK-0c
deps: [TASK-0a]
kind: scaffold
owner_function: infra
risk: low
decided-by: [ADR-0002]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i2/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: CI 인수 시험 job(CIC-0006)과 firebase.json 의 첫 주소 이동 삭제·Hosting 에뮬레이터 포트

## 1. 목적

저장소에 CI 정의는 이미 있다(증분 1). 이 증분이 인프라 소유 파일 둘을 고쳐야 해서 이 task 를 둔다(INDEX N절). `.github/workflows/ci.yml` 에 ADR-0002 7절의 CIC-0006 job 을 더하고, `firebase.json` 에서 `/` → `/app/` 301 이동을 지우고 Hosting 에뮬레이터 포트를 5005 로 고정한다. 브라우저 인수 시험은 Hosting 에뮬레이터가 이 `firebase.json` 으로 `apps/web/out` 을 내보내야 돈다.

- 연결되는 brief 능력 (Capability): 진입 웨이브. 비필수 인수 시험 CIC-0006 의 job 앵커(`anchored-by` CIC→JOB)를 만들고, 첫 주소가 소개 화면을 내보낼 수 있게 배포 설정을 바꾼다(REQ-001 의 「계산 화면으로 넘기지 않고」).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: `npx firebase-tools emulators:exec --only firestore,hosting` 이 두 에뮬레이터를 띄우고 `http://127.0.0.1:5005/` 가 이동 없이 `apps/web/out/index.html` 을 내보낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `.github/workflows/ci.yml`: job `acceptance-browser`(name 앞머리 `CIC-0006`)를 더한다. 단계는 checkout, setup-node, setup-java(`.tool-versions`), 루트 `npm ci`, ADR 7절 「앞 단계」 명령, ADR 7절 「명령」, 리포트 올리기(artifact `ultra-acceptance-report`, `if: always()`)다. 기존 `acceptance` job 의 artifact 이름을 `ultra-acceptance-report-jsdom` 으로 바꾼다. 파일 머리 주석의 체크 목록 설명을 CIC-0006 까지 맞춘다
  - `firebase.json`: `hosting.redirects` 의 `/` → `/app/` 301 한 건을 지우고 `emulators.hosting.port` 5005 를 더한다
- 명시적 제외 (non-goals): `ultra.config.json`(git 이 추적하지 않는 파일이라 이 task 가 만들거나 고치지 않는다. Source 루트의 사람 관리 파일이다), 앱 코드, 시험 코드, `firestore.rules`, `.firebaserc`, `.tool-versions`. 필수 job 넷(`lint`·`typecheck`·`unit`·`build`)의 명령. 운영 배포와 GA4 설정(S6 몫).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `firebase.json` 의 나머지 값(`firestore.rules`, `emulators.firestore.port` 8080, `emulators.ui.enabled` false, `singleProjectMode`, hosting `site`·`public`·`trailingSlash`·`ignore`), 기존 job 다섯의 id·name·명령.

## 3. 의존성

- 선행 task: TASK-0a. `apps/web/lib/build-output.test.ts` 가 `firebase.json` 의 301 규칙을 단언하는 단위 시험을 갖고 있다. TASK-0a 가 그 시험을 지운 뒤에야 이 task 의 게이트가 green 이 된다. V6 가 쓰는 `test:acceptance` 스크립트도 TASK-0a 가 넣는다.
- 외부 자원·결정: ADR-0002 7절·2절·6절(context/TASK-0c.md 사본), Java 21(`.tool-versions` 의 `java zulu-21.54.109`), `firebase-tools`(루트 devDependency).

## 4. 검증 기준

- [ ] V1: `.github/workflows/ci.yml` 의 `on:` 에 `workflow_dispatch` 만 있고 `pull_request`·`push` 가 없다. `uses:` 단계는 런타임 준비와 artifact 올리기에만 쓰고 런타임 판은 `.tool-versions` 를 읽는다(static).
- [ ] V2: job id 가 `lint`·`typecheck`·`unit`·`build`·`acceptance`·`acceptance-browser` 여섯이다. 새 job 의 `name` 앞머리가 `CIC-0006` 이고 기존 다섯의 id 와 `name` 앞머리(`CIC-0001`~`CIC-0005`)는 그대로다(앵커 `job:.github/workflows/ci.yml#acceptance-browser`, static).
- [ ] V3: 필수 job 넷의 `run:` 명령이 바뀌지 않았다. `unit` 의 테스트 명령은 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 이고 ADR 7절 CIC-0003 명령, Source 루트 `ultra.config.json` `gates` 의 단위 시험 줄과 글자까지 같다(인수 시험 제외. plan-infra-05, static).
- [ ] V4: `acceptance-browser` job 의 「앞 단계」 와 「명령」 `run:` 줄이 context/TASK-0c.md 1절 CIC-0006 의 두 명령과 글자까지 같다. 리포트 올리기 단계에 `if: always()` 가 있고 artifact 이름이 `ultra-acceptance-report`, 경로가 `apps/web/.vitest/ultra-acceptance-report.json` 이다. `acceptance` job 의 artifact 이름은 `ultra-acceptance-report-jsdom` 이다. 두 job 모두 id 에 acceptance 가 들어 필수 체크가 아니다(static).
- [ ] V5: `firebase.json` 이 JSON 으로 읽히고 `hosting.redirects` 에 `source` 가 `/` 인 항목이 없으며 `emulators.hosting.port` 가 5005 다. 2절 「건드리면 회귀 나는 것」 의 값은 그대로다. `.firebaserc` 는 diff 에 없다(static).
- [ ] V6: `cd apps/web && npm ci && npx next build` 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 가 Firestore 와 Hosting 에뮬레이터를 둘 다 띄우고 종료 코드 0 으로 끝난다. 증분 1 인수 시험 TC-menu-cost-ratio-calculator-001~008 이 모두 통과한다(Java 21 과 `firebase.json` 이 맞다는 확인, integration·회귀).
- [ ] V7: 필수 job 넷의 명령을 저장소 루트에서 차례로 돌리면 모두 종료 코드 0 이다: `cd apps/web && npm ci && npx next build`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, V3 의 단위 시험 명령. 빌드 뒤에 도는 `lib/build-output.test.ts` 가 301 규칙이 없어도 통과한다(static·unit).
- [ ] V8: `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과가 `.github/workflows/ci.yml` 과 `firebase.json` 둘뿐이다(static).

## N. Notes

- stack_references: `~/.ai-config/references/github-actions.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- GitHub Actions 는 돌리지 않는다(ADR-0049). workflow 파일은 하네스가 필수 job 을 로컬에서 돌릴 때 읽는 job 정의다. `run:` 단계는 워커 머신(macOS)에서 그대로 돌 명령으로 쓴다.
- CIC-0006 의 두 명령은 환경값 접두(`PREREGISTER_EMULATOR_HOST=…` 등)를 담는다. ADR 7절 명령이라 workflow 파일에는 글자 그대로 적는다. 워커가 직접 돌려 확인할 때는 V6 처럼 환경값을 품은 `test:acceptance` 스크립트를 쓴다.
- 인수 시험 job 둘은 진입 웨이브 동안 red 가 정상이다. 그래서 비필수다.
- 이 task 가 머지된 뒤 에픽 루트의 `/` 는 이동 없이 `apps/web/out/index.html`(지금은 `/app/` 과 같은 화면, 증분 1 S6 보정)을 내보낸다. 소개 화면은 TASK-1 이 채운다. 운영 배포는 S6 가 에픽이 끝난 뒤에 하므로 그 사이 상태는 운영에 나가지 않는다.
- 남은 위험: Hosting 에뮬레이터 포트 5005 를 병행 세션이 쓰면 에뮬레이터가 뜨지 못한다(ADR-0002 Risks). 시작 오류가 출력에 남는다.
