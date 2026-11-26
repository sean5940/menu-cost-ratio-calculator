<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: menu-cost-ratio-calculator-i3
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-menu-cost-ratio-calculator-i3-001, TC-menu-cost-ratio-calculator-i3-002, TC-menu-cost-ratio-calculator-i3-003, TC-menu-cost-ratio-calculator-i3-004, TC-menu-cost-ratio-calculator-i3-005, TC-menu-cost-ratio-calculator-i3-006, TC-menu-cost-ratio-calculator-i3-007]
decided-by: [ADR-0003]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i3/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i3/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 TC-001~007 작성과 증분 2 미배포 인수 시험 고쳐 쓰기, CIC-0006 명령 글자 그대로 실행

## 1. 목적

테스트 계획의 자동 TC 일곱(TC-001·002 widget, TC-003·004 integration·Firestore, TC-005·006·007 integration·브라우저)을 red 로 쓴다. 증분 2 에서 배포되지 않은 인수 시험 다섯(TC-menu-cost-ratio-calculator-i2-003·004·005·007·008)은 이번 증분 TC 로 고쳐 쓰고 옛 파일을 지운다(ADR-0003 2절). ADR-0003 이 요청한 대로 CI 인수 시험 job(CIC-0006)의 본 명령을 글자 그대로 한 번 돌려 본다.

- 연결되는 brief 능력 (Capability): 진입 웨이브. AC-001~007 을 화면 렌더, 실제 저장소 쓰기, 실제 브라우저 레이아웃으로 관측할 길을 연다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 4절 V1 의 명령 하나로 이 증분 TC 일곱과 앞 증분 회귀 TC 가 모두 돌고, 구현 전이라 이 증분 일곱이 assertion 으로 red 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/test/acceptance/tc-i3-001.test.tsx`·`tc-i3-002.test.tsx`·`tc-i3-003.test.tsx`·`tc-i3-004.test.tsx`(새 파일, 머리 `// @vitest-environment jsdom`, TC 하나에 파일 하나)
  - `apps/web/test/acceptance/browser/tc-i3-005.test.ts`·`tc-i3-006.test.ts`·`tc-i3-007.test.ts`(새 파일, `describe.skipIf(!process.env.ACCEPTANCE_BASE_URL)`)
  - 지우는 파일: `apps/web/test/acceptance/tc-i2-003.test.tsx`·`tc-i2-004.test.tsx`·`tc-i2-005.test.tsx`, `apps/web/test/acceptance/browser/tc-i2-007.test.ts`·`tc-i2-008.test.ts`(context/TASK-0d.md 6절 표)
  - `apps/web/test/acceptance/support/`·`browser/geometry.ts`·`browser/harness.ts`: 필요하면 `_i3` Key 접두 도우미와 세로 겹침 길이 함수만 더한다. 지우는 시험만 쓰던 도우미가 남으면 그대로 두거나 지워도 된다(다른 시험이 쓰지 않을 때만 지운다)
- 명시적 제외 (non-goals): `apps/web/lib/`·`apps/web/components/`·`apps/web/app/` 구현(TASK-1·TASK-2). `apps/web/package.json`(스크립트·의존성은 증분 2 에서 이미 들어왔다). `apps/web/vitest.config.ts`(시험 파일을 차례로 도는 설정을 그대로 둔다. 시간 제한이 꼭 필요할 때만 고친다). 증분 1 시험 `tc-001`~`tc-008` 과 증분 2 시험 `tc-i2-002`·`tc-i2-009`·`browser/tc-i2-001`·`browser/tc-i2-006`(회귀라 고치지 않는다). 순수 함수 경계값 단위 시험(구현 task 가 `lib/*.test.ts` 로 쓴다). `firebase.json`·`.github/`(인프라 소유. 바꿀 것이 없다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 증분 1 TC-menu-cost-ratio-calculator-001~007 과 증분 2 TC-menu-cost-ratio-calculator-i2-001·002·006·009(이 task 뒤에도 green). 단위 시험 명령(CIC-0003).

## 3. 의존성

- 선행 task: TASK-0a(`lib/ux-keys.ts` 의 `UX_I3`. 시험이 Key 를 글자로 적어도 되지만 import 하면 이 파일이 있어야 컴파일된다).
- 외부 자원·결정: Java 21(`.tool-versions`), `firebase-tools`(루트 devDependency), Chromium(`playwright` 가 고정한 판). TC 원문·실행 환경·회귀 보존·ADR 발췌는 context/TASK-0d.md, ADR-0003 6절 사본은 context/TASK-0a.md 1절.

## 4. 검증 기준

- [ ] V1: `npm ci`, `npm --prefix apps/web ci`, `npm --prefix apps/web run playwright:install`, `npm --prefix apps/web run build:acceptance` 를 차례로 돌린 뒤 CIC-0006 본 명령을 글자 그대로 돌린다: `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 ACCEPTANCE_BASE_URL=http://127.0.0.1:5005 npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json"`. TC-menu-cost-ratio-calculator-i3-001~007 시험 일곱이 모두 컴파일되어 실행되고(건너뛴 것 0) 각각 assertion 실패(expect 불일치)로 red 다. import 실패·타입 오류·에뮬레이터 연결 오류·시간 초과로 red 인 것이 없다. 테스트 이름은 `TC-menu-cost-ratio-calculator-i3-NNN <시나리오>` 꼴이다(TC-001·002 widget, TC-003~007 integration, red-first). 승인된 테스트 계획에 `baseline: green` TC 가 없어서 green 예외가 없다.
- [ ] V2: 같은 실행에서 증분 1 TC-menu-cost-ratio-calculator-001~007 과 증분 2 TC-menu-cost-ratio-calculator-i2-001·002·006·009 가 green 이다. 증분 1 TC-menu-cost-ratio-calculator-008 은 에픽 루트에서처럼 `source: 'nav'` 단언으로 red 인 채다(TASK-1 이 green 으로 만든다). 결과 리포트(`apps/web/.vitest/ultra-acceptance-report.json`)에 TC-menu-cost-ratio-calculator-i2-003·004·005·007·008 이름의 시험이 없다(integration·회귀).
- [ ] V3: V1 의 앞 단계 넷이 CIC-0006 앞 단계(`cd apps/web && npm ci && npx playwright install chromium && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:5005 npx next build`)와 같은 일을 하는지 `apps/web/package.json` 의 `build:acceptance`·`playwright:install` 값을 읽어 대조하고 PR 본문에 적는다. 다르면 고치지 말고 PR 본문에 다른 점을 적는다(static).
- [ ] V4: 시험 파일마다 그 TC 관측 결과(context/TASK-0d.md 2절 원문)만 단언한다. 파일 공통 머리(`beforeEach`·`beforeAll`·`afterEach`)는 저장소·`dataLayer`·동의 값·에뮬레이터 데이터·브라우저 컨텍스트 준비만 하고 문구나 다른 task 가 채울 함수의 결과를 단언하지 않는다. TC-001 (나)와 TC-004 는 「나가지 않음」 과 같은 시험 안에 원문의 대조 경우를 둔다. 단언은 vitest 코어 매처만 쓴다(jest-dom 매처 0건, static).
- [ ] V5: 브라우저 시험은 요소가 없을 때 기다림의 시간 초과가 아니라 expect 불일치로 실패한다(최대 2초 기다린 뒤 개수나 영역을 읽어 `expect` 로 견준다). TC-005 는 넘침을 재기 전에 `/` 의 응답 상태 200·최종 경로 `/` 와 새 요소(`02.locked_group`, `03.locked_notice`)를 단언한다. TC-006 은 세로 겹침 길이 `< 1` 로 판정한다(넓이 0 비교 0건). 실패 메시지에 주소·폭·대상 Key·잰 값을 싣는다. 저장 데이터는 `saveData` 로 만든 문자열을 `addInitScript` 로 넣는다(static).
- [ ] V6: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit` 가 모두 종료 코드 0 이다. 인수 시험은 단위 시험 명령(CIC-0003·`gates`)에 들지 않는다(unit·static).
- [ ] V7: `git diff --name-only epic/menu-cost-ratio-calculator-i3...HEAD` 결과가 `apps/web/test/acceptance/` 아래 파일(과 고쳤다면 `apps/web/vitest.config.ts`)뿐이다. 그 가운데 지운 파일이 context/TASK-0d.md 6절 표의 다섯과 같다(static).

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`, `~/.ai-config/stacks/nextjs/*.md`
- lite 경로의 기본은 TASK-0a 가 인수 시험을 함께 쓰는 것이다. 이 프로젝트는 시험 경로가 QA 소유라 이 task 가 자동 TC 를 모두 쓴다(INDEX N절). 자동 TC 가 일곱이라 TASK-0p·0q 로 나누지 않는다.
- V1 의 본 명령은 ADR-0003 이 「글자 그대로 돌려 보라」 고 한 CIC-0006 명령이다. 바깥 명령이 `npx firebase-tools emulators:exec` 로 시작해 환경값은 따옴표 안 인자에만 있다. 앞 단계는 환경값 접두가 붙은 조각이 있어 허용 목록에 걸리므로 같은 값을 품은 패키지 스크립트로 돌리고 V3 에서 대조한다(plan-qa-12).
- 지금 에픽 루트에서 `isLockedSource`·`parsePricingSource`·`LockedFeatures` 는 스텁이다. 그래서 TC-001·002·005·006 은 잠금 요소가 없다는 단언에서, TC-003·004 는 `source` 가 실리지 않거나 `locked_*` 가 없다는 단언에서, TC-007 은 `/app/` 의 `02.operator_link` 가 없다는 단언에서 red 가 된다. TC-007 의 `/` 경우만 지금도 맞을 수 있으나 한 시험 안에서 세 주소를 보므로 시험은 red 다.
- 지운 증분 2 TC 다섯의 S4b 앵커가 사라진다. 증분 2 는 배포를 마쳤고 그 TC 들은 시간 상자 기한에 범위에서 빠졌다(ADR-0003 1절). 이번 증분 TC 가 같은 AC 를 대신 본다.
- 남은 위험: 인수 시험용 빌드(`build:acceptance`)는 `apps/web/out` 을 `http://127.0.0.1:5005` 주소로 다시 만든다. 그 뒤 단위 시험만 돌리면 `lib/build-output.test.ts` 가 주소 불일치로 실패할 수 있다. 게이트를 볼 때는 운영 빌드 줄(`cd apps/web && npm ci && npx next build`)부터 다시 돌린다.
