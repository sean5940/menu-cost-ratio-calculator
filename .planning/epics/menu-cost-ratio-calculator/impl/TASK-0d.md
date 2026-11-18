<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: draft
epic-key: menu-cost-ratio-calculator
task-id: TASK-0d
input-docs:
  - .planning/epics/menu-cost-ratio-calculator/brief.md
  - .planning/epics/menu-cost-ratio-calculator/tasks/TASK-0d.md
  - .planning/epics/menu-cost-ratio-calculator/context/TASK-0d.md
  - .planning/epics/menu-cost-ratio-calculator/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 시험 실행 환경(vitest·Firestore 에뮬레이터)과 인수 시험 TC-001~008

## 판정 요약

- 만드는 것: `apps/web/vitest.config.ts` 하나, `test/acceptance/support/` 도우미 여섯, 인수 시험 `tc-001.test.tsx` ~ `tc-008.test.tsx` 여덟. 열다섯 파일이 모두 신규다. UI task 가 아니다(화면을 만들지 않고 TASK-0a 스텁 위에서 시험만 쓴다). 스텁 화면은 `<div />` 라 모든 시험이 첫 관측 단언에서 `AssertionError` 로 red 가 되는 것이 정상이다.
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다. 승인 때 볼 가정은 넷이다. G1 동의 저장값은 JSON 이 아닌 평문 `accepted`(A4). G2 열 고르기·요금 주기·재료 고르기·줄 펼침의 요소 모양이 명세에 없어 도우미가 select·라디오·버튼 어느 쪽이든 받는다(A6). G3 TC-007 원문 「골라진 `03.plan_monthly`」 를 화면 명세 03 의 「처음에는 월 구독이 골라져 있다」 로 읽는다. G4 task 2절 목록에 없는 도우미 `support/dom.ts` 하나를 더한다(V5 허용 경로 안).
- 남은 위험: (1) 하네스는 첫 `failureMessage` 가 `AssertionError` 로 시작해야 red 로 센다(`~/.ai-config/scripts/sdlc/vitest_report.py`). jest-dom 매처 실패는 그 머리를 안 달 수 있어 단언은 vitest 코어 매처로만 쓴다. (2) TC-008 은 `firestore.rules` 가 TASK-2 에서 채워지기 전엔 성공 쓰기가 막혀 green 이 못 된다(red-first 에는 영향 없음). (3) jsdom `AbortSignal` 과 Node `fetch` 가 어긋나는지는 스텁으로 못 본다(구현 뒤 드러남). (4) V3·V4 는 영구 검사 없이 한 번 읽는 확인이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 시험·설정만 쓴다. `lib/`·`components/`·`app/` 구현은 읽지도 쓰지도 않고 시그니처는 `context/TASK-0a.md` 1절만 본다. `apps/web/package.json`(시험 의존성·`test:acceptance`)은 0a 가 넣었으니 고치지 않는다. `firebase.json`(Firestore 8080)·`.firebaserc`·루트 `package.json`·`.tool-versions` 는 이미 있다(Glob 확인). 이 worktree 에 `ultra.config.json` 은 없다(0a 와 같다).
- A2: red 판정은 하네스 `vitest_report.py` 다. `failureMessages[0]` 이 `AssertionError` 로 시작해야 failure, 아니면 error 다. 그래서 (a) 단언은 코어 매처(`toBe`·`toEqual`·`toContain`·`toHaveLength`·`toBeNull`·`toHaveBeenCalledTimes`·`toHaveBeenCalledWith`·`toMatchObject`·`toHaveProperty`)만 쓰고 요소는 `textOf`·`valueOf`·`isDisabled` 로 값을 풀어 견준다. jest-dom 은 `setup.ts` 에 import 만 한다(task 요구). 배치 1 임시 확인에서 jest-dom 실패 머리가 `AssertionError` 로 확인되면 그때부터 써도 된다. (b) `getBy*`·`findBy*` 는 쓰지 않는다. (c) 누르거나 입력할 요소는 `requireKey` 로 먼저 `expect(el).not.toBeNull()` 해서 그 자리에서 AssertionError 로 멈춘다(`user.click(null)` TypeError 방지). (d) 시간 걸리는 단언은 `eventually(() => expect(...))` 로 감싼다. `waitFor` 가 마지막 AssertionError 를 그대로 다시 던지는지는 배치 1 임시 확인으로 본다.
- A3: TC 하나에 `test()` 하나(시험 수는 진입 웨이브에서 얼린다), 이름은 `TC-menu-cost-ratio-calculator-NNN <시나리오>`. skip·todo·`it.fails` 는 쓰지 않는다.
- A4(G1): 동의는 `localStorage.setItem('mcr.consent.v1', 'accepted')` 평문이다. ADR 은 `Consent = 'accepted' | 'rejected' | null` 이고 테스트 계획은 「`accepted` 로 두고」 라고만 적는다. TASK-1·2 가 JSON 문자열로 정하면 `spec_gap` 으로 올린다.
- A5: 전제 데이터는 `localStorage.setItem('mcr.data.v1', JSON.stringify(appData))` 로 직접 넣는다. 키 두 개와 프로젝트 ID `demo-menu-cost-ratio-calculator` 는 도우미에 글자로 적고 lib 상수를 import 하지 않는다(구현과 같은 상수를 보고 함께 틀리지 않게). `AppData` 는 `schemaVersion: 1`, `targetRatio: 30`, `firstMenuSavedAt` 는 메뉴가 있으면 `'2026-11-01T00:00:00.000Z'`, 없으면 `null` 이다(`days_since_first_save` 가 「숫자나 null」 이라 단언이 선다). lib 타입은 `import type` 으로만 가져온다.
- A6(G2): 요소 모양이 명세에 없는 곳(`02.item_column`·`02.amount_column`, `03.plan_monthly`·`03.plan_yearly`, `01.line_ingredient` 의 펼침 목록, `02.ingredient_row`)은 도우미가 모양을 가리지 않는다. `chooseOption` 은 SELECT 면 `selectOptions`, 아니면 키 요소 안(없으면 문서 안)에서 글자가 같은 `option`·`radio`·`button` 을 누른다. `valueOf` 는 SELECT 면 고른 옵션 글자, INPUT 이면 `value`, 그 밖엔 `aria-pressed`·`aria-checked`·`input:checked` 자식 글자(없으면 `textContent`). `pressableOf` 는 키 요소가 button 이 아니면 안의 첫 `button`·`[role=button]` 이다. 구현이 이 틀 밖이면 `needs_test_fix` 로 올린다.
- A7: 붙여넣기는 `user.click(el)` 뒤 `user.paste(text)` 다(`user.type` 은 `\t`·`\n` 을 키 입력으로 해석할 수 있다. paste 는 paste·input 이벤트를 모두 내 `onPaste`·`onChange` 구현을 다 받는다). 일반 입력은 `typeInto`(`user.clear` 뒤 `user.type`)다.
- A8: `dataLayer` 항목은 배열이거나 gtag 의 `arguments` 객체일 수 있어 `Array.from` 으로 풀고 첫 칸이 `'event'` 인 것만 이벤트로 센다. `window.dataLayer` 타입은 전역 선언 없이 도우미 안에서 좁혀 읽는다(lib 선언과 충돌 방지).
- A9: 가짜 navigator 의 `canGoBack` 기본은 `true` 다(TC-006 「앱 안에서 온 경우」). 호출 횟수는 시험 전체 누적이다.
- A10: TC-002 만 `vi.mock('next/navigation', async () => await import('./support/next-navigation'))` 을 쓴다(factory 안 동적 import). 가짜 모듈은 `useRouter`(공유 `routerMock`: `push`·`back`·`replace`·`prefetch`·`forward`·`refresh` 가 `vi.fn`), `useSearchParams`(모듈 상수 빈 `URLSearchParams`. 매 호출 새로 만들면 의존 배열이 흔들린다), `usePathname`('/app/'), `useParams`({})를 낸다. `importOriginal` 은 쓰지 않는다(원본은 CJS). 구현이 다른 export 를 쓰면 그때 더한다.
- A11: `navigator.onLine` 은 `Object.defineProperty(window.navigator, 'onLine', { configurable: true, get: () => value })` 로 바꾸고 `afterEach` 에서 `Reflect.deleteProperty(window.navigator, 'onLine')` 로 되돌린다.
- A12: 에뮬레이터 주소는 `process.env.FIRESTORE_EMULATOR_HOST ?? process.env.PREREGISTER_EMULATOR_HOST ?? '127.0.0.1:8080'`. 비우기는 `DELETE http://<host>/emulator/v1/projects/demo-menu-cost-ratio-calculator/databases/(default)/documents`, 관리자 읽기는 `GET http://<host>/v1/projects/demo-menu-cost-ratio-calculator/databases/(default)/documents/preregistrations` 에 `Authorization: Bearer owner`(규칙 우회)다. 빈 컬렉션은 `{}` 라 `documents` 가 없으면 0건이다. 연결 실패·비 2xx 는 던진다(환경 오류를 단언 실패로 가리지 않는다. V1 이 그런 red 0건을 센다). Node 전역 `fetch` 를 쓰고 `signal` 은 넘기지 않는다.
- A13: `vitest.config.ts`: `const config = defineConfig({...}); export default config;`(eslint 설정과 같은 모양). `plugins: [react()]`, `test.environment` 는 두지 않는다(기본 node, jsdom 은 시험 파일 머리 `// @vitest-environment jsdom` 으로만). `setupFiles: ['test/acceptance/support/setup.ts']`, `exclude: [...configDefaults.exclude, 'out/**', '.next/**']`(`configDefaults` 는 `vitest/config`, 기본 제외에 `node_modules` 가 든다), `include` 는 기본값, `testTimeout: 20000`(구현 뒤 기본 5초에 깨지지 않게. TC-008 `test()` 는 세 번째 인자 `30000`). `@/` 별칭은 풀지 않는다(0a 가 상대 경로로 썼다). setup 은 단위 시험(`lib/store.test.ts`, node 환경)에도 걸리므로 `window` 없이 던지지 않아야 한다.
- A14: 시험 파일은 tsconfig `include` 에 걸려 `tsc --noEmit`·`next build`·`eslint .` 를 받는다. `any` 를 쓰지 않고 `vi.fn` 은 시그니처를 제네릭으로 준다.

## 2. 영향 파일

열다섯 파일이 모두 신규다. Glob 으로 `apps/web/vitest.config.ts`·`apps/web/test/` 가 없고 `lib/`·`components/`·`app/app/page.tsx`·`firebase.json` 은 있음을 확인했다. qmd 인덱스가 0건이고 trace·seed 입력이 없어 출처는 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/vitest.config.ts` | 신규 | plugin-react·setupFiles·exclude·timeout(A13) | read |
| `apps/web/test/acceptance/support/setup.ts` | 신규 | jest-dom import, `afterEach(cleanup)`, `beforeEach` 저장소·`dataLayer` 비우기 | read |
| `apps/web/test/acceptance/support/dom.ts` | 신규 | UX Key 셀렉터·값 읽기·입력·고르기·`dataLayer`·`onLine`·`eventually`(G4) | read |
| `apps/web/test/acceptance/support/seed.ts` | 신규 | `AppData` 직접 넣기·동의 값·전제 상수 | read |
| `apps/web/test/acceptance/support/fake-navigator.ts` | 신규 | `AppNavigator` 가짜 | read |
| `apps/web/test/acceptance/support/next-navigation.ts` | 신규 | TC-002 `next/navigation` 가짜(A10) | read |
| `apps/web/test/acceptance/support/firestore-emulator.ts` | 신규 | 주소·비우기·관리자 읽기·첫 `submit` 붙잡는 감싸개(A12) | read |
| `apps/web/test/acceptance/tc-001.test.tsx` ~ `tc-008.test.tsx` | 신규 | TC-001~007 widget, TC-008 integration. 파일 여덟 개이고 TC 하나에 파일 하나다 | read |

임시 `apps/web/test/acceptance/probe.test.tsx` 는 배치 1·2 안에서만 만들고 커밋 전에 지운다(5절).

**손대지 말 것**: `apps/web/package.json`·lock·`tsconfig.json`·`eslint.config.mjs`·`next.config.ts`, `lib/**`·`components/**`·`app/**`(TASK-1·2), `apps/web/lib/store.test.ts`(단위 시험이 설정을 읽은 뒤에도 green 이어야 하는 회귀 대상), `firebase.json`·`.firebaserc`(0c), `firestore.rules`·`.tool-versions`(0a·TASK-2), `.github/`·`ultra.config.json`, 다른 task 의 구현 문서와 `tasks/`·INDEX.

## 3. Commit 로드맵

1 책임 ≤ 1 commit, 파일 5개·200줄 이하로 나눈다. TC 파일은 한 책임이라 중간에서 자르지 않는다. 한 배치가 200줄을 넘으면 파일 단위로 둘로 나눠 커밋하고(번호 뒤에 `a`·`b`) 6절에 적는다. 결함 종류 다섯을 새로 쓰거나 고치지 않는다(시험이 곧 산출물이고 판정은 TASK-1·2 몫). 각 커밋 끝에 `Refs: TASK-menu-cost-ratio-calculator-0d` 를 둔다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | vitest 설정과 시험 공통 준비 | `apps/web/vitest.config.ts`, `apps/web/test/acceptance/support/setup.ts`, `apps/web/test/acceptance/support/dom.ts` | V2 단위 명령(node 환경 `lib/store.test.ts` 1건 실행·종료 코드 0), eslint·tsc, 임시 `probe.test.tsx`(5절 「배치 1 임시 확인」), V5 |
| 2 | 전제 데이터·가짜 navigator·next/navigation 가짜·에뮬레이터 도우미 | `apps/web/test/acceptance/support/seed.ts`, `apps/web/test/acceptance/support/fake-navigator.ts`, `apps/web/test/acceptance/support/next-navigation.ts`, `apps/web/test/acceptance/support/firestore-emulator.ts` | eslint·tsc, 단위 명령, `emulators:exec` 안 임시 `probe.test.tsx`(5절 「배치 2 임시 확인」) |
| 3 | 빈 메뉴 원가 흐름과 레시피 저장 시험 | `apps/web/test/acceptance/tc-001.test.tsx`, `apps/web/test/acceptance/tc-002.test.tsx` | 두 파일만 `cd apps/web && npx vitest run <두 파일> --reporter=default --reporter=json --outputFile.json=<저장소 밖 경로>` 후 5절 「red 결과 확인」. eslint·tsc, 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator` |
| 4 | 구매가 수정과 거래명세서 붙여넣기 시험 | `apps/web/test/acceptance/tc-003.test.tsx`, `apps/web/test/acceptance/tc-004.test.tsx` | 두 파일만 돌려 「red 결과 확인」, eslint·tsc |
| 5 | 목표 초과·메뉴 한도·가격 안내 시험 | `apps/web/test/acceptance/tc-005.test.tsx`, `apps/web/test/acceptance/tc-006.test.tsx`, `apps/web/test/acceptance/tc-007.test.tsx` | 세 파일만 돌려 「red 결과 확인」, eslint·tsc |
| 6 | 사전 등록 통합 시험 | `apps/web/test/acceptance/tc-008.test.tsx` | `emulators:exec` 안에서 tc-008 만 돌려 「red 결과 확인」. 이어서 V1 전체 명령(여덟 개)·V2 두 명령·래퍼·V3·V4·V5 |

커밋 메시지 초안(`test:`).

1. `test: vitest 설정과 시험 공통 준비(setup·UX Key 도우미)를 더한다`
2. `test: 인수 시험용 전제 데이터·가짜 navigator·next/navigation 가짜·에뮬레이터 도우미를 더한다`
3. `test: TC-001·002 빈 메뉴 원가 흐름과 레시피 저장 인수 시험을 red 로 쓴다`
4. `test: TC-003·004 구매가 수정과 붙여넣기 적용 인수 시험을 red 로 쓴다`
5. `test: TC-005~007 목표 초과·메뉴 한도·가격 안내 인수 시험을 red 로 쓴다`
6. `test: TC-008 사전 등록 통합 시험을 에뮬레이터 대상으로 red 로 쓴다`

도우미 계약(TC 파일은 `./support/...`, 도우미에서 구현은 `../../../lib/...` 타입 import 만).

- `dom.ts`(런타임 import 는 `vitest` 의 `expect` 뿐. `waitFor` 는 `eventually` 안에서 `await import('@testing-library/react')` 로 늦게 가져와 setup 이 node 환경에서 RTL 을 끌어오지 않게 한다): `uxKey(short)`(`[data-ux-key="ux.menu_cost_ratio_calculator.<short>"]`, short 는 `01.menu_save` 꼴), `queryKey`·`queryAllKeys`(`root?`), `requireKey`(`expect(el, 'UX Key ' + short).not.toBeNull()` 뒤 요소), `rowOf(rowKey, nameKey, name)`(없으면 `null`), `textOf`(`null` 이면 `''`, 공백 한 칸으로 줄여 trim), `valueOf`·`pressableOf`·`typeInto`·`pasteInto`·`chooseOption`(A6·A7), `isDisabled`(`disabled` 또는 `aria-disabled="true"`), `eventsOf(name)`·`allEvents()`(A8, `{ name, params }[]`), `resetBrowserState()`(`typeof window !== 'undefined'` 일 때만 두 저장소 비우기와 `dataLayer` 삭제), `setOnLine`·`restoreOnLine`(A11), `eventually(fn, timeoutMs = 1500)`(`waitFor(fn, { timeout, interval: 25 })`).
- `setup.ts`: jest-dom import, `afterEach(cleanup)`, `beforeEach(resetBrowserState)`. 단언 없음. `seed.ts`: `buildData`·`seedData(partial)`·`seedConsent(value = 'accepted')`, 재료 `beans`(원두·1000·g·30000)·`milk`(우유·1000·ml·2500), `recipeLine`·`makeMenu`. `fake-navigator.ts`: `createFakeNavigator({ canGoBack? })`.
- `firestore-emulator.ts`: `emulatorHost()`, `clearEmulatorData()`, `listPreregistrations()` → `{ count, documents: { keys: string[], fields }[] }`, `holdFirstSubmit(inner: PreregisterClient)` → `{ client, release(), submitCalls() }`. 첫 `submit` 은 안쪽 `submit` 을 바로 시작하고 결과를 `release()` 까지 붙잡는다. 안쪽 Promise 에 일찍 `.catch(() => {})` 를 달아 붙잡힌 동안 거부돼도 unhandled rejection 이 안 난다. 둘째 호출부터 통과시키고 `release()` 는 여러 번 불러도 안전하다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | widget | tc-001·002 를 jsdom 으로 돌려 둘 다 failed, 첫 `failureMessage` 가 `AssertionError`, 이름 앞머리 TC-ID 둘 | `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance"` 를 돌리면 TC-001~008 시험 여덟이 모두 컴파일되어 실행되고 각각 assertion 실패(expect 불일치)로 red 다. import 실패·타입 오류·에뮬레이터 연결 오류·시간 초과로 red 인 것이 없다. 테스트 이름은 `TC-menu-cost-ratio-calculator-NNN <시나리오>` 꼴로 TC-ID 가 앞머리에 있다(TC-001~007 widget, TC-008 integration, red-first). 승인된 테스트 계획에 `baseline: green` TC 가 없어서 green 예외가 없다. |
| V1 | 4 | widget | tc-003·004 같은 방식 | 위 V1 문구와 같다 |
| V1 | 5 | widget | tc-005·006·007 같은 방식 | 위 V1 문구와 같다 |
| V1 | 6 | integration | `emulators:exec` 안에서 tc-008 failed·`AssertionError`. 이어서 V1 전체 명령(`--reporter=default --reporter=json --outputFile.json=<저장소 밖 경로>` 추가)으로 여덟 개를 돌려 5절 「red 결과 확인」 | 위 V1 문구와 같다 |
| V2 | 1 | unit | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 종료 코드 0, 리포트에 `lib/store.test.ts` 1건 이상. setup 이 node 환경 시험에도 걸린다는 점이 핵심 | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이고 `lib/store.test.ts` 가 실행된다. 인수 시험은 이 명령(CIC-0003·`gates`)에 들지 않는다(unit). `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 종료 코드 0 이다(static). |
| V2 | 1 | static | `cd apps/web && npx eslint .` 와 `npx tsc --noEmit` 종료 코드 0 | 위 V2 문구와 같다 |
| V2 | 6 | unit | 래퍼 vitest 단계 ok, `lib/store.test.ts` 실행 1건 이상, 실행 목록에 `test/acceptance` 없음 | 위 V2 문구와 같다 |
| V2 | 6 | static | 래퍼 eslint·tsc·next build 단계 ok(`GATE_VERIFY_RESULT=green`), 시험 열네 파일이 타입 검사에 들어간 상태 | 위 V2 문구와 같다 |
| V3 | 3 | static | tc-001·002·support 를 Grep·Read 로 읽는다. (a) `beforeEach`·`beforeAll`·`afterEach` 본문에 `expect(` 없음. (b) `rg -n "[가-힣]" apps/web/test/acceptance/support` 에 화면 문구·숫자 기대값 없음(주석 외). (c) 시험 본문 `expect(` 순서가 5절 TC 별 단언 순서와 같다 | 시험 파일마다 그 TC 관측 결과(context/TASK-0d.md 원문)만 단언한다. 파일 공통 머리(`beforeEach`·`beforeAll`)는 저장소·`dataLayer`·동의 값·에뮬레이터 데이터 준비만 하고 문구 상수나 다른 TC 의 값, 다른 task 가 채울 함수의 결과를 단언하지 않는다. 각 시험은 렌더 직후 첫 단언에서 모두 멈추지 않도록 관측 순서대로 단언한다(plan-qa-07, static). |
| V3 | 4 | static | tc-003·004 같은 (a)(b)(c) | 위 V3 문구와 같다 |
| V3 | 5 | static | tc-005·006·007 같은 (a)(b)(c) | 위 V3 문구와 같다 |
| V3 | 6 | static | tc-008 같은 (a)(b)(c). `beforeEach` 는 에뮬레이터 비우기뿐 | 위 V3 문구와 같다 |
| V4 | 6 | static | tc-008 을 Read 로 읽는다. (a) `beforeEach` 가 `clearEmulatorData()` 를 부른다. (b) 문서 수·키는 `listPreregistrations()`(안에서 `Bearer owner`)로만 읽는다. (c) 5절 TC-008 의 (가)(나)(다) 단언이 모두 있다. 줄 번호를 6절에 적는다 | TC-008 시험은 시작 전에 에뮬레이터 데이터를 비우고, 문서 확인을 관리자 읽기로 하며, 단언이 관측 결과의 (가)(나)(다) 세 갈래를 모두 담는다(static). |
| V5 | 1 | static | `git diff --name-only epic/menu-cost-ratio-calculator...HEAD`(로컬 ref 없으면 `origin/` 접두) 줄이 `apps/web/test/acceptance/` 아래와 `apps/web/vitest.config.ts` 뿐. `git status --short -uall` 에 `probe.test.tsx` 없음 | `git diff --name-only epic/menu-cost-ratio-calculator...HEAD` 결과가 `apps/web/test/acceptance/` 아래 파일과 `apps/web/vitest.config.ts` 만이다(QA 소유 경로 밖을 쓰지 않는다, static). |
| V5 | 6 | static | 같은 명령. 이 task 구현 문서(`.planning/epics/menu-cost-ratio-calculator/impl/TASK-0d.md`) 한 줄은 QA 규칙상 허용, 그 밖 0건 | 위 V5 문구와 같다 |

## 5. 리스크·트레이드오프

### TC 별 단언 순서

각 `test()` 는 전제(seed·`userEvent.setup()`) 뒤 관측 결과 원문 순서대로 단언한다. 누르기 앞에는 `requireKey`. `unmount()` 는 render 가 돌려준 함수다. 스텁 위에서는 **굵게** 표시한 첫 단언에서 AssertionError 로 멈춘다. 이것이 정상 red 이고 뒤 단언은 구현 뒤 순서대로 선다. 숫자·문구는 TC 원문 그대로다.

**TC-001** `TC-menu-cost-ratio-calculator-001 빈 메뉴 원가에서 재료 단가표로 가 재료를 저장하면 단위당 단가가 보이고 다시 열어도 남는다` (`nav = createFakeNavigator()`, 저장소 비어 있음)

1. `MenuCostScreen` 렌더 → **본문 글자가 「메뉴 원가율을 계산해 보세요」 를 담는다.**
2. `01.empty_add_menu` `isDisabled` 가 `true`, 본문에 「재료를 하나 넣으면 열립니다.」.
3. `01.empty_add_ingredient` 클릭 → `nav.push` 1회, `toHaveBeenCalledWith('/app/ingredients/')`.
4. `unmount()` 뒤 `IngredientsScreen` 렌더. `02.name_input` 「원두」, `02.qty_input` 1000, `02.unit_g` 클릭, `02.price_input` 30000, `02.ingredient_save` 클릭.
5. `expectBeansRow()`(시험 안 함수): `02.ingredient_row` 길이 1, `02.row_name` 「원두」, `02.row_purchase` 「1,000g」, `02.row_price` 「30,000원」, `02.row_unit_price` 「30원/g」.
6. `unmount()` 뒤 같은 `localStorage` 로 `IngredientsScreen` 재렌더 → `expectBeansRow()` 다시, `loadData().ingredients` 길이 1.

**TC-002** `TC-menu-cost-ratio-calculator-002 레시피를 저장하면 메뉴 줄에 원가 1,156원·원가율 25.7%·마진 3,344원이 보인다` (파일 머리 `vi.mock`, 원두·우유, 메뉴 0, 목표 30, `seedConsent()`)

1. `../../app/app/page` 의 `Page` 렌더 → **`eventsOf('page_view')` 길이 1, `params.page_location` 이 `/app/` 를 담는다.**
2. `01.empty_add_menu` 클릭. `01.name_input` 「카페라테」, `01.price_input` 4500, 첫 줄 `01.line_ingredient` 원두·`01.line_qty` 20·`01.line_loss` 0.
3. `01.line_add` 클릭 → `01.line_ingredient` 길이 2 단언 → 둘째 줄 우유·200·10 → `01.menu_save` 클릭.
4. `01.menu_row` 길이 1. `01.menu_name` 「카페라테」, `01.menu_price` 「4,500원」, `01.menu_cost` 「1,156원」, `01.menu_ratio` 「25.7%」, `01.menu_margin` 「3,344원」. `01.over_target`·`01.suggested_price` `queryKey` 가 `null`.
5. `01.menu_count` 「메뉴 1 / 10개」, `queryKey('01.menu_save')` `null`.
6. `eventsOf('menu_saved')` 길이 1, `params` `toEqual({ menu_count: 1, ingredient_count: 2 })`.

**TC-003** `TC-menu-cost-ratio-calculator-003 원두 구매가를 36000원으로 고치면 원두를 쓰는 두 메뉴만 새 값이 된다` (원두·우유, 메뉴 카페라테 4500[원두 20 g 0%·우유 200 ml 10%]·아메리카노 3500[원두 20 g 0%]·따뜻한 우유 3000[우유 250 ml 0%], 목표 30, `seedConsent()`)

1. `MenuCostScreen` 렌더 → **`rowOf('01.menu_row','01.menu_name','카페라테')` 가 `null` 이 아니다.** `expectMenuRow(name, cost, ratio, margin)`(시험 안 함수)로 카페라테 「1,156원」「25.7%」「3,344원」, 아메리카노 「600원」「17.1%」「2,900원」, 따뜻한 우유 「625원」「20.8%」「2,375원」.
2. `unmount()` 뒤 `IngredientsScreen` 렌더. 원두 줄을 `pressableOf` 로 눌러 펼치고 `02.price_input` 36000, `02.ingredient_save` 클릭.
3. 원두 줄 `02.row_price` 「36,000원」, `02.row_unit_price` 「36원/g」, `02.row_purchase` 「1,000g」.
4. `eventsOf('price_updated')` 길이 1, `params` `toMatchObject({ method: 'manual', item_count: 1 })`, `toHaveProperty('days_since_first_save')`, 그 값이 `null` 또는 `number`.
5. `unmount()` 뒤 `MenuCostScreen` 재렌더. 카페라테 「1,276원」「28.4%」「3,224원」, 아메리카노 「720원」「20.6%」「2,780원」, 따뜻한 우유 「625원」「20.8%」「2,375원」 그대로.

**TC-004** `TC-menu-cost-ratio-calculator-004 붙여 넣은 세 줄은 미리보기를 거쳐 적용할 때만 원두·우유 구매가를 바꾼다` (원두·우유만, 메뉴 0, `seedConsent()`)

1. `IngredientsScreen` 렌더 → **`requireKey('02.paste_input')`** 에 `pasteInto(... '원두\t36000\n우유\t2700\n설탕\t5000')`.
2. `02.item_column` `valueOf` 「1열」, `02.amount_column` 「2열」(처음 값). `chooseOption` 으로 품목 열 1열, 금액 열 2열.
3. `02.preview_row` 길이 3. 첫 줄 `02.preview_before` 「30,000원」·`02.preview_after` 「36,000원」, 둘째 줄 「2,500원」·「2,700원」. 셋째 줄 `02.preview_nomatch` 「맞는 재료 없음」, 그 줄 안 `02.preview_pick`·`02.preview_skip` 이 있다.
4. 적용 전: `02.row_price` 「30,000원」「2,500원」 그대로, `loadData().ingredients` 의 `purchasePrice` 가 30000·2500.
5. `02.paste_apply` 클릭. 원두 「36,000원」·「36원/g」, 우유 「2,700원」·「2.7원/ml」, `02.row_purchase` 「1,000g」「1,000ml」, `02.ingredient_row` 길이 2, `loadData().ingredients` 길이 2.
6. `eventsOf('price_updated')` 길이 1, `params` `toMatchObject({ method: 'paste', item_count: 2 })`.

**TC-005** `TC-menu-cost-ratio-calculator-005 목표 30% 를 넘은 메뉴 줄에만 「목표 초과」 와 맞춤 판매가 5,000원이 보인다` (원두·우유, 메뉴 바닐라라테 4500[원두 50 g]·카페라테 4500[원두 20 g·우유 200 ml 10%]·진한 라테 4500[원두 45 g], 목표 30)

1. `MenuCostScreen` 렌더 → **바닐라라테 `rowOf(...)` 가 `null` 이 아니다.** 줄 안 `01.menu_ratio` 「33.3%」, `01.over_target` 「목표 초과」, 줄 글자에 「목표 30%에 맞춘 판매가」, `01.suggested_price` 「5,000원」.
2. 카페라테 줄 `01.menu_ratio` 「25.7%」, `01.over_target`·`01.suggested_price` 가 `null`.
3. 진한 라테 줄 `01.menu_ratio` 「30.0%」, 위 둘이 `null`.

**TC-006** `TC-menu-cost-ratio-calculator-006 11번째 메뉴는 저장되지 않고 가격 안내로 가며 돌아오면 입력이 남는다` (원두, 「메뉴 1」~「메뉴 10」 각 3000원·원두 10 g 0%, `seedConsent()`, `nav = createFakeNavigator()`)

1. `MenuCostScreen` 렌더 → **`requireKey('01.menu_add')`** 클릭. `01.name_input` 「녹차라테」, `01.price_input` 5000, 첫 줄 원두·15·5, `01.menu_save` 클릭.
2. `loadData().menus` 길이 10, `01.menu_count` 「메뉴 10 / 10개」, `nav.push` 1회·`toHaveBeenCalledWith('/pricing/?source=limit_reached')`.
3. `eventsOf('menu_limit_reached')` 길이 1·`params` `toEqual({ menu_count: 10 })`, `eventsOf('menu_saved')` 길이 0.
4. `unmount()` 뒤 `PricingScreen`(`source: 'limit_reached'`, 같은 `nav`) 렌더. `requireKey('03.limit_notice')`, `eventsOf('pricing_viewed')` 길이 1·`params` `toEqual({ source: 'limit_reached' })`.
5. `03.close` 클릭 → `nav.back` 1회.
6. `unmount()` 뒤 `MenuCostScreen` 재렌더. `01.name_input` `valueOf` 「녹차라테」, `01.price_input` 「5000」, 첫 줄 `01.line_ingredient` 「원두」, `01.line_qty` 「15」, `01.line_loss` 「5」.

**TC-007** `TC-menu-cost-ratio-calculator-007 가격 안내에 유료 기능 셋·월 3,900원·연 39,000원과 사전 등록 폼이 보이고 동의 뒤에 가격 노출이 한 번 잡힌다` (저장소 비어 있고 동의 없음, `nav = createFakeNavigator()`)

1. `MenuCostScreen` 렌더 → **`requireKey('01.nav_pricing')`** 클릭 → `nav.push` 1회·`toHaveBeenCalledWith('/pricing/?source=nav')`.
2. `unmount()` 뒤 `PricingScreen`(`source: 'nav'`)과 `ConsentBanner` 를 한 `render` 로 렌더. `03.feature_unlimited` 「메뉴 무제한」, `03.feature_history` 「단가 변동 이력」, `03.feature_print` 「인쇄용 원가표」, `03.price_monthly` 「3,900원」, `03.price_yearly` 「39,000원」.
3. `03.email_input` 의 `labels` 글자가 「이메일」 을 담는다. `03.plan_monthly` 가 골라진 상태(G3)이고 `03.plan_yearly` 가 있다. 본문에 「이메일은 출시 알림을 보내는 데만 씁니다.」. `03.privacy_link` `href` `/privacy/`·글자 「개인정보 처리방침」. `03.preregister_submit` 「출시 알림 받기」. `03.limit_notice` `null`.
4. 동의 전 `allEvents()` 길이 0.
5. `[data-sdlc-consent="accept"]` 클릭 → `eventsOf('pricing_viewed')` 길이 1·`params` `toEqual({ source: 'nav' })`.
6. `unmount()`·`resetBrowserState()` 뒤 같은 둘을 재렌더. `[data-sdlc-consent="reject"]` 클릭 → `allEvents()` 길이 0.

**TC-008** `TC-menu-cost-ratio-calculator-008 사전 등록은 성공·형식 오류·연결 끊김을 각각 알리고 성공만 저장소에 한 건 남긴다` (파일 머리 `// @vitest-environment jsdom`, `beforeEach` 는 `await clearEmulatorData()` 뿐, `afterEach` 는 `restoreOnLine()`·`release()`. 전제 `seedConsent()`, `held = holdFirstSubmit(createFirestorePreregisterClient({ emulatorHost: emulatorHost() }))`, `PricingScreen`(`source: 'nav'`, `navigator: nav`, `client: held.client`) 렌더)

0. `listPreregistrations().count` 가 0(스텁에서도 통과하는 전제 확인).
1. (가) **`requireKey('03.email_input')`** 에 「abc」, `03.preregister_submit` 클릭. `03.email_error` 글자 「이메일 형식이 아닙니다. name@example.com 처럼 @ 뒤에 주소를 넣어 주세요.」, `document.activeElement` 가 `03.email_input`(`toBe`), `count` 0, `eventsOf('preregister_submitted')` 길이 0.
2. (나) 「owner@example.com」 입력, `03.plan_yearly` 클릭, 제출 클릭. `eventually` 로 버튼 글자가 「보내는 중」 이 된 뒤 버튼·`03.email_input` `isDisabled` 가 `true`, `held.submitCalls()` 1. 그다음 `held.release()`.
3. `eventually` 로 `03.submit_done` 「등록되었습니다.」, `03.back_to_app` 있음. `count` 1, 그 문서 `keys` 정렬이 `['createdAt','email','plan']`, `fields.email.stringValue` 「owner@example.com」, `fields.plan.stringValue` 「yearly」, `fields.createdAt.timestampValue` 가 문자열. `eventsOf('preregister_submitted')` 길이 1, `params` `toEqual({ plan: 'yearly' })`, `JSON.stringify(params)` 가 이메일을 담지 않는다.
4. (다) `unmount()` 뒤 같은 `held.client` 로 새로 렌더, `setOnLine(false)`, 「cafe@example.com」 입력·제출. `eventually` 로 `03.submit_failed` 가 「연결이 끊겨 보내지 못했습니다. 입력한 이메일은 그대로 있습니다.」, `03.retry` 「다시 보내기」. `03.email_input` `valueOf` 「cafe@example.com」, `count` 여전히 1, `preregister_submitted` 길이 1 그대로.
5. `setOnLine(true)`, `03.retry` 클릭. `eventually` 로 `03.submit_done` 「등록되었습니다.」, `eventually` 로 `count` 2.

### 결과 확인 절차

- **red 결과 확인**(배치 3~6): 결과 JSON 을 저장소 밖 경로에 받고(못 쓰면 `.gitignore` 의 `apps/web/.vitest/`, 사유를 6절에) Grep 으로 넷을 센다. (1) `"status": "failed"` 수가 그 배치 TC 수와 같고 passed·skipped·pending·todo 가 0. (2) 실패마다 `failureMessages` 첫 문자열이 `AssertionError` 로 시작한다(`TestingLibraryElementError`·`TypeError`·`Error: ` 머리 0). (3) `assertionResults` 가 빈 failed 파일(로딩 실패) 0. (4) 이름 앞머리 `TC-menu-cost-ratio-calculator-00N` 집합이 `authors` 여덟과 같다(배치 6 전체 실행에서 여덟, 배치별은 부분집합). `env:` 시험은 없다.
- **배치 1 임시 확인**(`probe.test.tsx`, jsdom, 확인 뒤 삭제): (i) `eventually(() => expect(1).toBe(2), 100)` 가 `name` 이 `AssertionError` 인 오류로 거부되고 메시지가 「Timed out」 이 아니다. (ii) jest-dom 매처를 일부러 틀리게 써 첫 `failureMessage` 머리를 기록한다. (iii) jsdom 에 `typeof fetch === 'function'`, `setOnLine(false)` 뒤 `navigator.onLine` 이 `false`, `restoreOnLine()` 뒤 원래 값 `true`.
- **배치 2 임시 확인**(`emulators:exec` 안 `probe.test.tsx`): (i) `clearEmulatorData()` 뒤 `count` 0. (ii) REST `POST .../documents/preregistrations`(`Bearer owner`, `email`·`plan` 문자열·`createdAt` 타임스탬프)로 한 건 만들면 `count` 1, `keys` 정렬 `['createdAt','email','plan']`, 다시 비우면 0. (iii) `holdFirstSubmit` 에 가짜 안쪽 클라이언트를 넘겨 첫 호출은 `release()` 전엔 안 풀리고 둘째는 바로 풀리며 안쪽이 거부해도 unhandled rejection 이 없다.
- 임시 확인 뒤 `probe.test.tsx` 를 지우고 `git status --short -uall` 로 남지 않았음을 본다. 결과를 6절에 적는다.

### 리스크

- 리스크: jest-dom 실패가 `AssertionError` 머리를 안 달아 error 로 센다. 대응: A2(a) 코어 매처만 쓰고 임시 확인 (ii) 로 기록한다.
- 리스크: `waitFor` 가 시간 초과를 다른 오류로 바꾼다. 대응: 임시 확인 (i). 어긋나면 `eventually` 를 직접 폴링 루프로 바꿔 마지막 AssertionError 를 그대로 던진다.
- 리스크: 요소 모양 짐작이 어긋난다(A6). 스텁 위에선 안 드러난다. 대응: 도우미에 모양별 분기를 두고, 구현 뒤 어긋나면 `needs_test_fix` 로 올린다.
- 리스크: setup 이 단위 시험(node)을 깨뜨린다. 대응: `dom.ts` 가 RTL 을 늦게 가져오고 배치 1 에서 V2 단위 명령으로 바로 본다. setup 의 RTL import 가 node 에서 던지면 `cleanup` 을 `typeof window !== 'undefined'` 일 때만 동적 import 로 등록한다.
- 리스크: TC-008 을 에뮬레이터 없이 돌리면 환경 오류로 던진다. 대응: 연결 실패를 가리지 않는 것이 맞다. V1 은 `emulators:exec` 안에서만 돌리고 연결 오류 0건을 센다. 0a 의 모두 거부 규칙은 스텁에서 클라이언트가 불리기 전에 요소 단언에서 멈추므로 영향이 없다.
- 리스크: jsdom `AbortSignal` 과 Node `fetch` 불일치로 구현 뒤 TC-008 이 깨진다. 대응: 관리자 읽기는 `signal` 없이 Node `fetch` 를 쓰고(A12) 임시 확인 (iii) 로 `fetch` 존재를 본다. 구현 쪽에서 어긋나면 TASK-2 가 `vitest.config.ts`(QA 소유)를 `needs_test_fix` 로 올린다.
- 리스크: V3·V4 는 영구 검사가 아니다. 대응: 확인한 줄 번호를 6절에 남긴다. 구현이 paste 에 반응하지 않으면 TC-004 가 막히나 명세가 「붙여 넣으면」 이라 paste 가 기본이고, 어긋나면 `needs_test_fix`.
- graphify skip 사유: 영향 파일이 모두 신규 시험·설정이라 공용 심볼 fan-in 이 없다. graphify MCP 는 연결 실패(CONNECTION_CLOSED)였고 qmd 인덱스가 0건이라 `git ls-files`·Glob·Read 로 대체했다. brief 에 `ontology_domains` 가 없어 시드를 쓰지 않았다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · 래퍼 `GATE_VERIFY_RESULT=green checks=5`(eslint·tsc·단위 vitest·next build), 단위 리포트 `numTotalTests 1`·`numFailedTests 0`·실행 파일 `lib/store.test.ts` 하나(setup 이 node 환경에서도 던지지 않음). V5 충족 · 커밋 대상은 `apps/web/test/acceptance/**`·`apps/web/vitest.config.ts`·이 구현 문서뿐, `.planning/.edit-scope.txt` 는 하네스 파일이라 커밋하지 않음 | skip · 신규 시험·설정만이라 공용 심볼 fan-in 없음, graphify MCP 연결 실패 | 해당 없음 · 시험이 곧 산출물이고 스텁 위 red 가 목표 상태다 | 테스트: 없음(설정·도우미 batch)<br>임시 확인 `probe.test.tsx`(jsdom): (i) `eventually(() => expect(1).toBe(2), 100)` 이 `AssertionError`·「expected 1 to be 2」 로 거부(시간 초과 메시지 아님) (ii) jest-dom `toHaveTextContent` 실패 머리는 `Error:` 라 하네스가 error 로 센다 → 시험은 코어 매처만 쓴다(Grep 으로 TC 파일에 jest-dom 매처 0건 확인) (iii) jsdom `typeof fetch` 는 `function`, `setOnLine(false)` 뒤 `navigator.onLine` false, `restoreOnLine()` 뒤 true. 확인 뒤 `git add`·`git rm -f` 로 지움<br>주석 문체: 동료에게 설명하는 평서문 |
| 2 | V4 준비 충족 · 에뮬레이터 안 임시 확인 | skip · 위와 같음 | 해당 없음 | 테스트: 없음(도우미 batch)<br>`emulators:exec` 안 `probe.test.tsx`: (i) `clearEmulatorData()` 뒤 `count` 0 (ii) REST POST(`Bearer owner`) 응답 200·호스트 `127.0.0.1:8080`, `count` 1·`keys` 정렬 `["createdAt","email","plan"]`, 다시 비우면 0 (iii) `holdFirstSubmit` 첫 호출은 100ms 동안 안 풀리고 둘째는 바로 `{ ok: true }`, `release()` 두 번 불러도 안전, 안쪽 거부에도 unhandled rejection 없음. 확인 뒤 지움<br>주석 문체: 평서문 |
| 3 | V1·V3 충족(tc-001·002) · 아래 6번 전체 실행에 포함 | skip | 해당 없음 | 테스트: `apps/web/test/acceptance/tc-001.test.tsx`, `apps/web/test/acceptance/tc-002.test.tsx`<br>테스트 이름: `TC-menu-cost-ratio-calculator-001 빈 메뉴 원가에서 재료 단가표로 가 재료를 저장하면 단위당 단가가 보이고 다시 열어도 남는다`, `TC-menu-cost-ratio-calculator-002 레시피를 저장하면 메뉴 줄에 원가 1,156원·원가율 25.7%·마진 3,344원이 보인다`<br>케이스 판단: TC 하나에 시험 하나, 관측 순서대로 단언. 리뷰 반영으로 tc-002 의 원문에 없는 줄 수 단언을 지우고 렌더 전에 주소를 `/app/` 로 둠(구현이 `location` 을 읽어도 같은 값)<br>주석 문체: 평서문 |
| 4 | V1·V3 충족(tc-003·004) | skip | 해당 없음 | 테스트: `apps/web/test/acceptance/tc-003.test.tsx`, `apps/web/test/acceptance/tc-004.test.tsx`<br>테스트 이름: `TC-menu-cost-ratio-calculator-003 원두 구매가를 36000원으로 고치면 원두를 쓰는 두 메뉴만 새 값이 된다`, `TC-menu-cost-ratio-calculator-004 붙여 넣은 세 줄은 미리보기를 거쳐 적용할 때만 원두·우유 구매가를 바꾼다`<br>케이스 판단: TC 하나에 시험 하나<br>주석 문체: 평서문 |
| 5 | V1·V3 충족(tc-005·006·007) | skip | 해당 없음 | 테스트: `apps/web/test/acceptance/tc-005.test.tsx`, `apps/web/test/acceptance/tc-006.test.tsx`, `apps/web/test/acceptance/tc-007.test.tsx`<br>테스트 이름: `TC-menu-cost-ratio-calculator-005 목표 30% 를 넘은 메뉴 줄에만 「목표 초과」 와 맞춤 판매가 5,000원이 보인다`, `TC-menu-cost-ratio-calculator-006 11번째 메뉴는 저장되지 않고 가격 안내로 가며 돌아오면 입력이 남는다`, `TC-menu-cost-ratio-calculator-007 가격 안내에 유료 기능 셋·월 3,900원·연 39,000원과 사전 등록 폼이 보이고 동의 뒤에 가격 노출이 한 번 잡힌다`<br>케이스 판단: TC 하나에 시험 하나<br>주석 문체: 평서문 |
| 6 | V1 충족 · `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance --reporter=json --outputFile.json=<저장소 밖>"` 결과 `numTotalTests 8`·`numFailedTests 8`·passed/pending/todo 0·실패 8건의 `failureMessages[0]` 이 모두 `AssertionError`, `fullName` 앞머리 TC-001~008 이 authors 여덟과 같음. V3 충족 · 리뷰 subagent 가 TC 원문과 줄 단위로 견줘 오타·누락 없음, `beforeEach`·`afterEach`·`setup.ts` 에 `expect` 없음. V4 충족 · 비우기 `tc-008.test.tsx` `beforeEach`, 관리자 읽기 `firestore-emulator.ts` `listPreregistrations`(`Bearer owner`), (가) 형식 오류·(나) 성공·(다) 연결 끊김과 다시 보내기 블록이 모두 있음. V2 충족 · 래퍼 green | skip | 해당 없음 | 테스트: `apps/web/test/acceptance/tc-008.test.tsx`<br>테스트 이름: `TC-menu-cost-ratio-calculator-008 사전 등록은 성공·형식 오류·연결 끊김을 각각 알리고 성공만 저장소에 한 건 남긴다`<br>케이스 판단: 세 갈래를 한 시험 안에서 관측 순서대로. 리뷰 반영으로 에뮬레이터 왕복 대기를 8초로 늘림(기본 1.5초면 구현 뒤 느린 CI 에서 시간 초과 red 가 날 수 있음)<br>주석 문체: 평서문 |

## N. Notes

- 구현이 붙을 때까지 시험은 모두 red 다. `baseline: green` TC 가 없어 green 예외가 없고, 구현 task 는 시험 수를 늘리거나 줄이지 못한다.
- `emulators:exec` 는 자식 프로세스에 `FIRESTORE_EMULATOR_HOST` 를 넣는다. 시험이 그 값을 먼저 읽으므로 V 명령에 환경값 접두를 붙이지 않는다. ADR CIC-0005 원문의 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 접두가 있어도 결과는 같다.
- TC-ID 는 하네스가 leaf 이름의 첫 토큰으로 읽는다. 이름 맨 앞을 `TC-menu-cost-ratio-calculator-NNN` 으로 시작하고 뒤에 공백을 둔다.
