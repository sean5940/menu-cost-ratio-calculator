<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: menu-cost-ratio-calculator-i2
task-id: TASK-0d
deps: [TASK-0a, TASK-0c]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-menu-cost-ratio-calculator-i2-001, TC-menu-cost-ratio-calculator-i2-002, TC-menu-cost-ratio-calculator-i2-003, TC-menu-cost-ratio-calculator-i2-004, TC-menu-cost-ratio-calculator-i2-005, TC-menu-cost-ratio-calculator-i2-006, TC-menu-cost-ratio-calculator-i2-007, TC-menu-cost-ratio-calculator-i2-008, TC-menu-cost-ratio-calculator-i2-009, TC-menu-cost-ratio-calculator-008]
decided-by: [ADR-0002]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 브라우저 시험 실행 환경(Chromium·Hosting 에뮬레이터)과 인수 시험 TC-001~009, 증분 1 TC-008 단언 수정

## 1. 목적

테스트 계획이 integration 층(TC-001·005·006·007·008)을 배정했다. Chromium 으로 Hosting 에뮬레이터를 여는 브라우저 시험 도우미를 세우고, 자동 TC 아홉(TC-002·003·004·009 widget, TC-001·005·006·007·008 integration)을 TASK-0a 스텁 대상으로 red 로 쓴다. 테스트 계획 5절 「회귀 보존」 의 「고칠 것」 인 증분 1 TC-menu-cost-ratio-calculator-008 의 단언 한 줄도 여기서 고친다(`PricingScreen` 구현 task 인 TASK-2 보다 앞).

- 연결되는 brief 능력 (Capability): 진입 웨이브. AC-001~008 을 화면 렌더, 실제 저장소 쓰기, 실제 브라우저 레이아웃으로 관측할 길을 연다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 4절 V1 의 명령 하나로 이 증분 TC 아홉과 증분 1 TC 여덟이 모두 돌고, 구현 전이라 이 증분 아홉과 증분 1 TC-008 이 assertion 으로 red 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/test/acceptance/browser/`(새 디렉토리): 브라우저 도우미(시험 파일이 아니라 이름에 `.test.` 를 넣지 않는다)와 `TC-001`·`006`·`007`·`008` 시험. 도우미는 `chromium.launch()`, TC 마다 새 컨텍스트, 창 크기, `process.env.ACCEPTANCE_BASE_URL`, 영역 재기(`getBoundingClientRect`)와 겹침 넓이, `scrollWidth`·`innerWidth` 읽기, `mcr.data.v1` 넣기(node 에서 메모리 `Storage` 대역을 `globalThis.localStorage` 로 두고 `saveData` 를 불러 얻은 문자열을 `context.addInitScript` 로 넣는다)를 맡는다. 시험은 `describe.skipIf(!process.env.ACCEPTANCE_BASE_URL)` 로 감싼다
  - `apps/web/test/acceptance/`: `TC-002`·`003`·`004`·`005`·`009` 시험(파일 머리 `// @vitest-environment jsdom`, TC 하나에 파일 하나). 파일 이름은 증분 1 의 `tc-00N.test.tsx` 와 겹치지 않게 `tc-i2-00N.test.tsx` 꼴로 둔다
  - `apps/web/test/acceptance/support/`: 이 증분 Key 접두(`ux.menu_cost_ratio_calculator_i2.`)를 찾는 도우미를 더한다. 증분 1 도우미의 동작은 바꾸지 않는다
  - `apps/web/test/acceptance/tc-008.test.tsx`: `expect(submitted[0].params).toEqual({ plan: 'yearly' })` 를 `{ plan: 'yearly', source: 'nav' }` 로 고친다. 그 한 줄만 고친다
  - `apps/web/vitest.config.ts`: 브라우저 시험에 필요할 때만 고친다(시간 제한 등). 단위 시험 명령의 동작은 그대로여야 한다
- 명시적 제외 (non-goals): `apps/web/lib/`·`apps/web/components/`·`apps/web/app/` 구현(TASK-1·TASK-2). `apps/web/package.json`(`playwright` 와 스크립트는 TASK-0a 가 넣었다. 고치지 않는다). `firebase.json`·`.github/`(TASK-0c). 증분 1 의 다른 인수 시험(`tc-001`~`tc-007`). 순수 함수의 경계값 단위 시험(구현 task 가 `lib/*.test.ts` 로 쓴다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 증분 1 인수 시험 TC-menu-cost-ratio-calculator-001~007(이 task 뒤에도 green), 단위 시험 명령(vitest 설정을 고친 뒤에도 green), `support/` 의 기존 도우미를 쓰는 증분 1 시험.

## 3. 의존성

- 선행 task: TASK-0a(스텁, `playwright` 의존성, `test:acceptance`·`build:acceptance`·`playwright:install` 스크립트), TASK-0c(`firebase.json` 의 Hosting 에뮬레이터 포트 5005 와 `/` 이동 삭제가 있어야 브라우저 시험이 `/` 를 연다).
- 외부 자원·결정: Java 21(`.tool-versions`), `firebase-tools`(루트 devDependency), Chromium(`playwright` 가 고정한 판). TC 원문과 실행 환경·회귀 보존 원문은 context/TASK-0d.md, ADR-0002 6절 사본은 context/TASK-0a.md 1절.

## 4. 검증 기준

- [ ] V1: `npm ci`, `npm --prefix apps/web ci`, `npm --prefix apps/web run playwright:install`, `npm --prefix apps/web run build:acceptance` 를 차례로 돌린 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 를 돌리면 TC-menu-cost-ratio-calculator-i2-001~009 시험 아홉이 모두 컴파일되어 실행되고(건너뛴 것 0) 각각 assertion 실패(expect 불일치)로 red 다. import 실패·타입 오류·에뮬레이터 연결 오류·시간 초과로 red 인 것이 없다. 테스트 이름은 `TC-menu-cost-ratio-calculator-i2-NNN <시나리오>` 꼴로 TC-ID 가 앞머리에 있다(TC-002·003·004·009 widget, TC-001·005·006·007·008 integration, red-first). 승인된 테스트 계획에 `baseline: green` TC 가 없어서 green 예외가 없다.
- [ ] V2: 같은 실행에서 증분 1 TC-menu-cost-ratio-calculator-008 이 고친 단언(`{ plan: 'yearly', source: 'nav' }`)의 expect 불일치로 red 이고 증분 1 TC-menu-cost-ratio-calculator-001~007 은 green 이다. `git diff epic/menu-cost-ratio-calculator-i2...HEAD -- apps/web/test/acceptance/tc-008.test.tsx` 가 그 한 줄만 바꿨다(integration·회귀, static).
- [ ] V3: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다. 인수 시험은 이 명령(CIC-0003·`gates`)에 들지 않는다(unit). `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 종료 코드 0 이다(static).
- [ ] V4: 시험 파일마다 그 TC 관측 결과(context/TASK-0d.md 2절 원문)만 단언한다. 파일 공통 머리(`beforeEach`·`beforeAll`·`afterEach`)는 저장소·`dataLayer`·동의 값·에뮬레이터 데이터·브라우저 컨텍스트 준비만 하고 문구 상수나 다른 TC 의 값, 다른 task 가 채울 함수의 결과를 단언하지 않는다. 각 시험은 관측 순서대로 단언한다(plan-qa-07). 단언은 vitest 코어 매처만 쓴다(jest-dom 매처 0건, static).
- [ ] V5: 브라우저 시험은 요소가 없을 때 기다림의 시간 초과가 아니라 expect 불일치로 실패한다(요소 수나 영역을 읽은 뒤 `expect` 로 견준다). TC-007 은 넘침을 재기 전에 새 요소(`01.headline`, `02.locked_group`, `03.locked_notice` 등)가 있는지 먼저 단언하고 실패 메시지에 주소·폭·`scrollWidth`·`innerWidth` 를 싣는다. TC-007·008 의 저장 데이터는 `saveData` 로 만든 문자열을 `addInitScript` 로 넣는다(저장 꼴을 손으로 적지 않는다, static).
- [ ] V6: `cd apps/web && npx vitest run test/acceptance/browser` 를 `ACCEPTANCE_BASE_URL` 없이 돌리면 브라우저 시험 넷이 모두 건너뛰어지고 실패가 없다(ADR-0002: 값이 없으면 건너뛴다, static).
- [ ] V7: TC-005 시험은 시작 전에 에뮬레이터 데이터를 비우고, 문서 확인을 관리자 읽기로 하며, 단언이 관측 결과의 (가)(나) 두 갈래를 모두 담는다. TC-009 는 (가)~(라) 네 갈래를 모두 담는다(static).
- [ ] V8: `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과가 `apps/web/test/acceptance/` 아래 파일과 `apps/web/vitest.config.ts` 만이다(QA 소유 경로 밖을 쓰지 않는다, static).

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`, `~/.ai-config/stacks/nextjs/*.md`
- lite 경로의 기본은 TASK-0a 가 인수 시험을 함께 쓰는 것이다. 이 프로젝트는 시험 경로가 QA 소유라 이 task 가 자동 TC 를 모두 쓴다(INDEX N절). 자동 TC 가 아홉이라 TASK-0p·0q 로 나누지 않는다.
- V 명령에 환경값 접두를 붙이지 않는다. `test:acceptance` 스크립트가 `PREREGISTER_EMULATOR_HOST`·`ACCEPTANCE_BASE_URL` 을, `build:acceptance` 가 `PREREGISTER_EMULATOR_HOST`·`SDLC_SITE_URL` 을 품는다(TASK-0a).
- 이 task 시점의 `/` 는 이동 없이 `/app/` 과 같은 화면(증분 1 S6 보정의 `app/page.tsx`)을 내보낸다. 그래서 브라우저 시험은 연결 오류가 아니라 「`01.*` 요소가 없다」 는 단언에서 red 가 된다.
- 증분 1 TC-008 은 이 task 에서 red 가 되어 TASK-2 가 `source` 를 실을 때 green 으로 돌아온다. 그 TC 를 TASK-2 의 `tested-by` 에 함께 두었다(INDEX N절).
- 증분 1 시험 가운데 `dataLayer` 전체 길이를 세는 곳은 `tc-007.test.tsx`(`PricingScreen` `source: 'nav'`)뿐이라 `locked_feature_viewed` 가 더해져도 깨지지 않는다(context/TASK-0d.md 6절). 그래서 「고칠 수 있는 것」 은 고치지 않는다.
- 남은 위험: 인수 시험용 빌드(`build:acceptance`)는 `apps/web/out` 을 `http://127.0.0.1:5005` 주소로 다시 만든다. 그 뒤 단위 시험 명령만 돌리면 `lib/build-output.test.ts` 가 주소 불일치로 실패한다. 게이트를 볼 때는 운영 빌드 줄(`cd apps/web && npm ci && npx next build`)부터 다시 돌린다.
