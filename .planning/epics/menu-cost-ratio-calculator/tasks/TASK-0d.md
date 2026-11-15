<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: menu-cost-ratio-calculator
task-id: TASK-0d
deps: [TASK-0a, TASK-0c]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-menu-cost-ratio-calculator-001, TC-menu-cost-ratio-calculator-002, TC-menu-cost-ratio-calculator-003, TC-menu-cost-ratio-calculator-004, TC-menu-cost-ratio-calculator-005, TC-menu-cost-ratio-calculator-006, TC-menu-cost-ratio-calculator-007, TC-menu-cost-ratio-calculator-008]
decided-by: [ADR-0001]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator/brief.md
  - .planning/epics/menu-cost-ratio-calculator/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 시험 실행 환경(vitest·Firestore 에뮬레이터)과 인수 시험 TC-001~008

## 1. 목적

인수 시험을 돌릴 시험 실행 환경(vitest 설정, 공통 준비, Firestore 에뮬레이터 도우미)을 세우고, 테스트 계획의 자동 TC 여덟(TC-001~007 widget, TC-008 integration)을 TASK-0a 스텁 대상으로 red 로 쓴다.

- 연결되는 brief 능력 (Capability): 진입 웨이브. AC-001~008 을 화면 렌더와 실제 저장소 쓰기로 관측할 길을 연다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: ADR 7절 CIC-0005 명령 하나로 TC-001~008 이 모두 돌고, 구현 전이라 assertion 으로 red 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/vitest.config.ts`: `@vitejs/plugin-react`, 기본 환경 node, `setupFiles: ['test/acceptance/support/setup.ts']`, `out/`·`.next/` 제외
  - `apps/web/test/acceptance/support/setup.ts`: 시험마다 `localStorage`·`sessionStorage`·`window.dataLayer` 를 비운다(jsdom 일 때만), jest-dom 매처
  - `apps/web/test/acceptance/support/`(시험 파일이 아니라 `.test.` 를 이름에 넣지 않는다): 전제 데이터 넣기(시험 안 `AppData` JSON 을 `localStorage.setItem('mcr.data.v1', ...)` 로 직접), `AppNavigator` 가짜, `next/navigation` 가짜, 에뮬레이터 도우미(`firestore-emulator.ts`: 주소 `process.env.FIRESTORE_EMULATOR_HOST ?? process.env.PREREGISTER_EMULATOR_HOST ?? '127.0.0.1:8080'`, 데이터 비우기 REST `DELETE /emulator/v1/projects/demo-menu-cost-ratio-calculator/databases/(default)/documents`, 관리자 읽기 `Authorization: Bearer owner` 로 `preregistrations` 목록, 첫 `submit` 응답을 붙잡아 두는 클라이언트 감싸개)
  - `apps/web/test/acceptance/tc-001.test.tsx` ~ `tc-008.test.tsx`(TC 하나에 파일 하나, 파일 머리 `// @vitest-environment jsdom`)
- 명시적 제외 (non-goals): `apps/web/lib/`·`apps/web/components/`·`apps/web/app/` 구현(TASK-1·TASK-2), `apps/web/package.json`(시험 의존성과 `test:acceptance` 스크립트는 TASK-0a 가 넣었다. 고치지 않는다), `firebase.json`·`.firebaserc`(TASK-0c), `.tool-versions`(TASK-0a), `firestore.rules`(TASK-2).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-0a 의 `apps/web/lib/store.test.ts`(단위 시험 명령이 vitest 설정을 읽은 뒤에도 green 이어야 한다).

## 3. 의존성

- 선행 task: TASK-0a(스텁·시험 의존성·`test:acceptance` 스크립트·`.tool-versions`), TASK-0c(`firebase.json` 이 있어야 `emulators:exec` 가 뜬다).
- 외부 자원·결정: Java 21(`.tool-versions` 의 `java zulu-21.54.109`, asdf 에 설치돼 있다), `firebase-tools` 15(루트 devDependency). TC 원문과 ADR 6절 사본은 context/TASK-0d.md.

## 4. 검증 기준

- [ ] V1: `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance"` 를 돌리면 TC-001~008 시험 여덟이 모두 컴파일되어 실행되고 각각 assertion 실패(expect 불일치)로 red 다. import 실패·타입 오류·에뮬레이터 연결 오류·시간 초과로 red 인 것이 없다. 테스트 이름은 `TC-menu-cost-ratio-calculator-NNN <시나리오>` 꼴로 TC-ID 가 앞머리에 있다(TC-001~007 widget, TC-008 integration, red-first). 승인된 테스트 계획에 `baseline: green` TC 가 없어서 green 예외가 없다.
- [ ] V2: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이고 `lib/store.test.ts` 가 실행된다. 인수 시험은 이 명령(CIC-0003·`gates`)에 들지 않는다(unit). `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 종료 코드 0 이다(static).
- [ ] V3: 시험 파일마다 그 TC 관측 결과(context/TASK-0d.md 원문)만 단언한다. 파일 공통 머리(`beforeEach`·`beforeAll`)는 저장소·`dataLayer`·동의 값·에뮬레이터 데이터 준비만 하고 문구 상수나 다른 TC 의 값, 다른 task 가 채울 함수의 결과를 단언하지 않는다. 각 시험은 렌더 직후 첫 단언에서 모두 멈추지 않도록 관측 순서대로 단언한다(plan-qa-07, static).
- [ ] V4: TC-008 시험은 시작 전에 에뮬레이터 데이터를 비우고, 문서 확인을 관리자 읽기로 하며, 단언이 관측 결과의 (가)(나)(다) 세 갈래를 모두 담는다(static).
- [ ] V5: `git diff --name-only epic/menu-cost-ratio-calculator...HEAD` 결과가 `apps/web/test/acceptance/` 아래 파일과 `apps/web/vitest.config.ts` 만이다(QA 소유 경로 밖을 쓰지 않는다, static).

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`, `~/.ai-config/stacks/nextjs/*.md`
- lite 경로의 기본은 TASK-0a 가 인수 시험을 함께 쓰는 것이다. 이 프로젝트는 시험 경로가 QA 소유라 이 task 가 자동 TC 를 모두 쓴다(INDEX N절).
- `emulators:exec` 는 자식 프로세스에 `FIRESTORE_EMULATOR_HOST` 를 넣는다. 시험은 그 값을 먼저 읽으므로 V 명령에 환경값 접두를 붙이지 않는다.
- TC-002 는 `/app/` Page(`apps/web/app/app/page.tsx` 기본 내보내기)를 렌더하므로 `next/navigation` 을 `vi.mock` 으로 바꾼다. 나머지 화면 이동은 `AppNavigator` 가짜로 본다.
- 전제 데이터는 스텁 `saveData` 가 아무것도 쓰지 않아도 서도록 `localStorage.setItem('mcr.data.v1', ...)` 로 직접 넣는다. 같은 키·같은 모양이라 테스트 계획의 전제와 같다.
