<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: draft
epic-key: menu-cost-ratio-calculator-i3
task-id: TASK-0d
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i3/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i3/tasks/TASK-0d.md
  - .planning/epics/menu-cost-ratio-calculator-i3/context/TASK-0d.md
  - .planning/epics/menu-cost-ratio-calculator-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 TC-001~007 작성과 증분 2 미배포 인수 시험 고쳐 쓰기, CIC-0006 명령 글자 그대로 실행

## 판정 요약

- 만드는 것: 이번 증분 자동 TC 일곱(jsdom 넷, 브라우저 셋)을 스텁 위에서 assertion 으로 red 가 되게 쓴다. 증분 2 인수 시험 다섯을 지우고 같은 AC 를 이번 TC 가 본다. 도우미는 `support/i3-dom.ts` 하나를 새로 만들고 `browser/geometry.ts` 에 함수 둘을 더한다. 마지막에 메인이 CIC-0006 본 명령을 글자 그대로 돌려 V1~V3 를 판정한다.
- 지금 판정할 것: 없음. 필수 상태(실패·빈 상태·재진입·권한)를 추정이나 기본값으로 정한 것이 없고, task V·brief·테스트 계획과 다르게 가는 결정도 없다.
- 남은 위험: (1) 이 task 는 구현 코드를 읽지 않아 스텁이 `parsePricingSource` 밖에서도 예외를 던질 수 있다. 그 red 는 메인의 CIC-0006 리포트 검사에서 잡는다. (2) TC-007 은 `/` 경우가 스텁 위에서도 맞을 수 있다. 시험 전체는 `/app/` 경우에서 red 다. (3) `build:acceptance` 뒤 `lib/build-output.test.ts` 가 주소 불일치로 실패할 수 있다(task Notes). (4) 인수 시험은 게이트 래퍼가 돌리지 않는다. red 의 최종 확인은 메인 실행 하나뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 구현 코드(`apps/web/lib/`·`components/`·`app/`)는 읽지 않았다. 컴포넌트 import 경로와 props 는 옛 시험(`tc-i2-003`·`004`·`005`, `tc-008`)이 쓰는 그대로이고 시그니처는 `context/TASK-0a.md` 1절 ADR 사본으로 본다. `lib/ux-keys.ts` 는 Key 값 대조에만 읽었다.
- A2: UX Key 는 `UX_I3` 를 import 하지 않고 글자로 적는다. 접두 `ux.menu_cost_ratio_calculator_i3.` 를 `support/i3-dom.ts` 한 곳에 둔다. 구현이 상수를 틀리게 써도 시험이 함께 틀리지 않게 하려는 것이다(`support/seed.ts` 가 저장소 키를 글자로 적는 이유와 같다).
- A3: `parsePricingSource` 는 스텁이라 예외를 던질 수 있다. 시험은 이 호출을 `parseSourceSafely` 로 감싼다. 예외가 나면 `'nav'` 를 돌려줘 기대값(`history_locked`·`print_locked`)과 다르게 비교되게 한다. TC-004 (가)·(나)가 쓰는 값은 원래 `nav`·`limit_reached` 라 (가)에서만 같은 값이 나오고, 그 TC 의 red 는 다른 단언이 맡는다.
- A4: 브라우저 시험은 `harness.ts` 의 `describeAcceptance`(= `describe.skipIf(acceptanceBaseUrl() === '')`)로 감싼다. 요구된 `describe.skipIf(!process.env.ACCEPTANCE_BASE_URL)` 와 같은 뜻이다. 이 값을 그대로 쓰므로 `harness.ts` 는 고치지 않는다.
- A5: 파일 공통 머리(`beforeEach` 등)는 저장소·`dataLayer`·에뮬레이터 데이터·브라우저 컨텍스트 준비만 한다. 전역 `support/setup.ts` 가 시험마다 `localStorage`·`sessionStorage`·`dataLayer` 를 이미 비운다. TC-003·004 만 `beforeEach` 에서 `clearEmulatorData()` 를 더한다. 문구와 다른 task 가 채울 함수의 결과는 머리에서 단언하지 않는다.
- A6: 새 화면·뷰를 띄우는 task 가 아니다(시험 task). 결함 수정 task 도 아니다. 그래서 컨테이너 대안과 근본 원인 표는 넣지 않는다.
- A7: qmd 색인이 0건이라 Glob 과 단일 파일 Read 로 영향 파일을 확인했다. graphify MCP 는 연결 실패였다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test/acceptance/support/i3-dom.ts` | 신규 | `_i3` Key 선택자·조회 도우미와 `parseSourceSafely` | read |
| `apps/web/test/acceptance/tc-i3-001.test.tsx` | 신규 | TC-i3-001 (`tc-i2-003` 고쳐 쓰기) | read |
| `apps/web/test/acceptance/tc-i3-002.test.tsx` | 신규 | TC-i3-002 (`tc-i2-004` 고쳐 쓰기) | read |
| `apps/web/test/acceptance/tc-i3-003.test.tsx` | 신규 | TC-i3-003 (`tc-i2-005` 의 (가) 고쳐 쓰기) | read |
| `apps/web/test/acceptance/tc-i3-004.test.tsx` | 신규 | TC-i3-004 (`tc-i2-005` 의 (나)를 넓혀 새로 씀) | read |
| `apps/web/test/acceptance/browser/tc-i3-005.test.ts` | 신규 | TC-i3-005 (`browser/tc-i2-007` 고쳐 쓰기) | read |
| `apps/web/test/acceptance/browser/tc-i3-006.test.ts` | 신규 | TC-i3-006 (`browser/tc-i2-008` 고쳐 쓰기) | read |
| `apps/web/test/acceptance/browser/tc-i3-007.test.ts` | 신규 | TC-i3-007 (새로 씀) | read |
| `apps/web/test/acceptance/browser/geometry.ts` | 수정 | `verticalOverlap`·`scrollToEndSettled` 추가. 기존 export 는 그대로 | read |
| `apps/web/test/acceptance/tc-i2-003.test.tsx` | 삭제 | 배포되지 않은 `_i2` 잠금 Key 를 찾아 영영 fail 이다(ADR-0003 2절) | read |
| `apps/web/test/acceptance/tc-i2-004.test.tsx` | 삭제 | 같은 사유 | read |
| `apps/web/test/acceptance/tc-i2-005.test.tsx` | 삭제 | 같은 사유 | read |
| `apps/web/test/acceptance/browser/tc-i2-007.test.ts` | 삭제 | 같은 사유 | read |
| `apps/web/test/acceptance/browser/tc-i2-008.test.ts` | 삭제 | 같은 사유 | read |

**손대지 말 것**:

- 회귀 시험: `tc-001`~`tc-008`, `tc-i2-002`, `tc-i2-009`, `browser/tc-i2-001`, `browser/tc-i2-006`. `tc-008` 은 에픽 루트에서 `source: 'nav'` 단언으로 red 인 채가 정상이다.
- 기존 도우미 동작: `support/dom.ts`, `support/seed.ts`, `support/fake-navigator.ts`, `support/firestore-emulator.ts`, `support/i2-dom.ts`, `support/next-navigation.ts`, `support/setup.ts`, `browser/harness.ts`, `browser/stored-data.ts`. 새 시험은 이 파일들을 import 만 한다.
- `geometry.ts` 의 기존 export(`overlapArea`·`scrollIntoViewEnd`·`scrollToDocumentEnd` 등)는 `browser/tc-i2-001` 이 쓰므로 이름과 동작을 바꾸지 않는다.
- `apps/web/lib/`·`components/`·`app/`, `apps/web/package.json`, `apps/web/vitest.config.ts`, `firebase.json`, `.github/`.
- 지운 시험만 쓰던 도우미(`i2-dom.ts` 의 `queryAllI2` 등)는 그대로 둔다.

## 3. Commit 로드맵

batch 는 여섯이다. 권장 묶음(jsdom·Firestore·브라우저 세 덩어리)을 파일 5개·200줄 규칙에 맞춰 쪼갰다. 한 batch 는 시험 TC 하나와 그 옛 파일 삭제를 함께 담는다. 단위 시험 명령은 이 batch 들의 새 파일을 돌리지 않는다. 모든 batch 의 확인 명령은 게이트 래퍼 한 줄이다. 래퍼는 인수 시험을 돌리지 않는다.

`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i3` (batch 중간에는 `--only <그 batch 시험 파일>`, 커밋 전 마지막 한 번은 `--only` 없이)

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | TC-i3-001 잠금 버튼 노출과 노출 이벤트 | `support/i3-dom.ts`(신규), `tc-i3-001.test.tsx`(신규), `tc-i2-003.test.tsx`(삭제) | 래퍼(eslint·tsc·단위 시험). 새 테스트 `TC-menu-cost-ratio-calculator-i3-001 …`. red 사전 점검은 아래 3.0 |
| 2 | TC-i3-002 잠금 버튼 클릭에서 가격 안내까지 | `tc-i3-002.test.tsx`(신규), `tc-i2-004.test.tsx`(삭제) | 래퍼. 새 테스트 `TC-menu-cost-ratio-calculator-i3-002 …` |
| 3 | TC-i3-003·004 사전 등록의 source 와 잠금 이벤트 | `tc-i3-003.test.tsx`(신규), `tc-i3-004.test.tsx`(신규), `tc-i2-005.test.tsx`(삭제) | 래퍼. 새 테스트 `TC-menu-cost-ratio-calculator-i3-003 …`, `…-i3-004 …`. 에뮬레이터 안에서 사전 점검 |
| 4 | TC-i3-005 넘침과 첫 주소 응답 | `browser/tc-i3-005.test.ts`(신규), `browser/tc-i2-007.test.ts`(삭제) | 래퍼. 새 테스트 `TC-menu-cost-ratio-calculator-i3-005 …`. 브라우저 사전 점검 |
| 5 | TC-i3-006 배너와 주 버튼의 세로 겹침 | `browser/geometry.ts`(수정: `verticalOverlap`), `browser/tc-i3-006.test.ts`(신규), `browser/tc-i2-008.test.ts`(삭제) | 래퍼. 새 테스트 `TC-menu-cost-ratio-calculator-i3-006 …` |
| 6 | TC-i3-007 운영자 정보 링크 아래 간격 | `browser/geometry.ts`(수정: `scrollToEndSettled`), `browser/tc-i3-007.test.ts`(신규) | 래퍼. 새 테스트 `TC-menu-cost-ratio-calculator-i3-007 …` |
| 메인 | CIC-0006 본 명령 실행과 리포트 검사 | 파일 없음 | 3.7 의 명령과 검사. 메인이 한다 |

결함 종류 다섯 중 하나를 새로 쓰거나 고치는 batch 는 없다. 이 task 는 제품 판정을 바꾸지 않고 시험만 쓴다. 그래서 위 시험 파일이 곧 batch 의 새 테스트 파일이고 포함 파일에도 들어 있다.

### 3.0 모든 batch 의 공통 규칙

- 테스트 이름은 `TC-menu-cost-ratio-calculator-i3-NNN <테스트 계획 TC 제목 원문>` 이다. 증분 2 이름(`…-i2-003` 등)을 새 파일에 남기지 않는다.
- 단언은 vitest 코어 매처만 쓴다(`toBe`·`toEqual`·`toHaveLength`·`toBeNull`·`toContain`·`toBeGreaterThan`·`toBeGreaterThanOrEqual`). jest-dom 매처(`toBeInTheDocument`·`toHaveAttribute`·`toHaveTextContent`·`toBeVisible`·`toHaveValue`)는 0건이다.
- 요소 조회는 옛 시험 도우미(`queryAllKeys`·`requireKey`·`queryKey`·`textOf`·`eventsOf`·`allEvents`)를 쓴다. 이번 증분 Key 는 `support/i3-dom.ts` 의 도우미를 쓴다.
- red 는 assertion 실패로만 난다. 요소를 못 찾으면 `requireI3`·`requireKey`(안에서 `expect(el).not.toBeNull()`)나 개수 `expect` 로 멈춘다. `null` 을 눌러 `TypeError` 가 나거나 기다림 시간 초과로 끝나지 않게 한다. 스텁이 던질 수 있는 `parsePricingSource` 는 `parseSourceSafely` 로 부른다.
- red 사전 점검(선택, 환경이 있을 때): 결과 JSON 을 저장소 밖 경로에 받아 네 가지를 본다. (1) 실패가 모두 `AssertionError` 이고 (2) 수집·import 오류와 skip·todo 가 0건이고 (3) 그 batch 의 TC 개수와 같고 (4) 통과가 없다. 환경이 없어 못 돌리면 6절에 사유를 적는다. 최종 확인은 메인의 CIC-0006 이다.
  - jsdom(batch 1·2): `cd apps/web && npx vitest run test/acceptance/tc-i3-001.test.tsx --reporter=json --outputFile.json=/tmp/mcr-i3-0d-001.json`
  - 에뮬레이터(batch 3): `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 npx vitest run test/acceptance/tc-i3-003.test.tsx test/acceptance/tc-i3-004.test.tsx --reporter=json --outputFile.json=/tmp/mcr-i3-0d-003.json"`
  - 브라우저(batch 4~6): 먼저 `npm --prefix apps/web run build:acceptance`, 이어서 위 명령의 `--only firestore` 를 `--only firestore,hosting` 으로 바꾸고 `ACCEPTANCE_BASE_URL=http://127.0.0.1:5005` 를 더한 뒤 시험 파일을 `test/acceptance/browser/tc-i3-005.test.ts` 로 바꾼다.

### 3.1 batch 1 — `support/i3-dom.ts`

```ts
// 증분 3 Key. 값은 keys.md 그대로이고 lib 에서 가져오지 않는다.
const I3_PREFIX = 'ux.menu_cost_ratio_calculator_i3.';
export function i3Selector(short: string): string { return `[data-ux-key="${I3_PREFIX}${short}"]`; }
export function queryI3(short, root = document): HTMLElement | null
export function queryAllI3(short, root = document): HTMLElement[]
export function requireI3(short, root = document): HTMLElement   // 없으면 expect(el, `UX Key i3 ${short}`).not.toBeNull() 로 멈춘다
export function parseSourceSafely(value: string | null): PricingSource {
  try { return parsePricingSource(value); } catch { return 'nav'; }
}
```

- `PricingSource`·`parsePricingSource` 는 `../../../lib/nav` 에서 가져온다. 이 파일이 시험에서 `lib` 를 import 하는 유일한 도우미다. 호출은 `parseSourceSafely` 안 한 곳이다.
- 브라우저 시험은 `i3Selector` 만 쓴다.

### 3.2 batch 1 — TC-i3-001 단언 (`tc-i3-001.test.tsx`, 머리 `// @vitest-environment jsdom`)

옛 `tc-i2-003` 의 구조(가)·(나)를 따르고 Key 만 `_i3` 로 바꾼다. 전제 데이터는 `support/seed.ts` 의 `beans`·`milk`·`makeMenu`·`recipeLine`·`seedConsent`·`seedData` 를 쓴다.

| 순서 | 경우 | 단언 (테스트 계획 TC-001 관측 결과 원문과 1:1) |
|---|---|---|
| 1 | (가) 메뉴 둘 렌더 | `02.locked_group` 이 하나다(`queryAllI3` 길이 1). 그 `aria-label` 이 「유료 예정 기능」 이다 |
| 2 | (가) | 그룹 안에 `02.locked_history` 하나, `02.locked_print` 하나 |
| 3 | (가) | 그룹 안 `02.locked_label` 둘. 첫째 글자 「단가 변동 이력」, 둘째 「인쇄용 원가표」 |
| 4 | (가) | 두 버튼(history·print) 각각에 `02.locked_badge` 하나(글자 「유료 예정」)와 `svg[aria-hidden="true"]` 하나 |
| 5 | (가) | `02.locked_note` 하나. 글자 「아직 준비 중인 기능입니다. 누르면 가격과 출시 알림 신청을 봅니다.」 |
| 6 | (가) | 증분 1 `01.menu_row` 가 둘이다. `02.locked_history` 가 문서 전체에 하나다(줄 안에서 되풀이되지 않는다) |
| 7 | (가) | `eventsOf('locked_feature_viewed')` 가 한 건이고 `params` 가 `{ menu_count: 2 }` 다 |
| 8 | (나) 메뉴 0개 | (가) 컴포넌트를 `unmount` 한 뒤 `resetBrowserState()`, `seedConsent()`, 같은 재료에 `menus: []` 로 `seedData`, 같은 가짜 navigator 로 다시 렌더한다. `02.locked_group`·`02.locked_history`·`02.locked_print` 가 모두 0개다 |
| 9 | (나) | `locked_feature_viewed` 가 0건이다 |

- 「나가지 않음」(순서 9)은 같은 시험 안 (가) 순서 7 이 나가야 할 때 실제로 나가는 대조 경우다(V4).
- 스텁 위 red: 순서 1 에서 `queryAllI3('02.locked_group')` 길이가 0 이라 `toHaveLength(1)` 이 `AssertionError` 로 실패한다. 예외 호출은 없다.

### 3.3 batch 2 — TC-i3-002 단언 (`tc-i3-002.test.tsx`)

옛 `tc-i2-004` 의 `openFrom(feature)` 구조를 따른다. 전제: `beans` 와 메뉴 하나 「아메리카노」 3500원(`recipeLine(beans, 20, 0)`), `seedConsent()`. 같은 순서를 `history`, 이어서 `print` 로 두 번 돈다. 둘째 순서 앞에 모든 컴포넌트를 내리고 `clearDataLayer()` 를 부르고 가짜 navigator 를 새로 만든다(가짜를 비우는 일).

`openFrom(feature)` 한 번의 단언(`CASES.history`: href `/pricing/?source=history_locked`, feature `history`, source `history_locked`, 안내 「단가 변동 이력은 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.」. `CASES.print`: href `/pricing/?source=print_locked`, feature `print`, source `print_locked`, 안내 「인쇄용 원가표는 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.」):

| 순서 | 단언 (TC-002 관측 결과 원문과 1:1) |
|---|---|
| 1 | `MenuCostScreen` 을 렌더하고 `requireI3('02.locked_<feature>')` 로 버튼을 얻는다. 버튼의 `href` 속성이 위 href 와 같다 |
| 2 | 버튼을 누르면 `nav.push` 가 한 번, 인자가 위 href 다 |
| 3 | `locked_feature_clicked` 가 한 건이고 `params` 가 `{ feature }` 다 |
| 4 | `nav.push.mock.calls[0][0]` 의 `source` 쿼리 값을 `parseSourceSafely` 에 넘긴 값이 위 source 와 같다(`parsePricingSource` 가 돌려준 값) |
| 5 | `MenuCostScreen` 을 내리고 그 값으로 `PricingScreen`(`navigator` 는 같은 가짜)을 렌더한다. `03.price_monthly` 글자에 「3,900원」, `03.price_yearly` 에 「39,000원」이 있다 |
| 6 | `03.email_input` 이 있고 `03.preregister_submit` 글자가 「출시 알림 받기」 다 |
| 7 | `requireI3('03.locked_notice')` 글자가 위 안내와 같다. 증분 1 `03.limit_notice` 는 없다(`queryKey` 가 `null`) |
| 8 | `pricing_viewed` 가 한 건이고 `params` 가 `{ source }` 다 |
| 9 | `locked_pricing_viewed` 가 한 건이고 `params` 가 `{ source }` 다 |
| 10 | `allEvents()` 이름 중 `locked_feature_clicked`·`pricing_viewed`·`locked_pricing_viewed` 만 골라 순서를 견주면 `['locked_feature_clicked', 'pricing_viewed', 'locked_pricing_viewed']` 다(셋 사이에 다른 `locked_*`·`pricing_viewed` 가 없다) |

- 스텁 위 red: 순서 1 의 `requireI3` 가 잠금 버튼 없음으로 `AssertionError` 를 낸다. 스텁이 버튼을 그려도 `href`·`push`·이벤트 단언이 먼저 실패한다. `nav.push.mock.calls[0][0]` 는 순서 2 의 `toHaveBeenCalledTimes(1)` 이 통과한 뒤에만 읽힌다.
- `parsePricingSource` 가 던져도 `parseSourceSafely` 가 `'nav'` 를 돌려줘 순서 4 의 `toBe` 가 `AssertionError` 로 실패한다.

### 3.4 batch 3 — TC-i3-003 단언 (`tc-i3-003.test.tsx`)

옛 `tc-i2-005` 의 (가)를 가져온다. (나)(nav 월 구독)는 TC-004 (가)로 옮기므로 이 파일에서 뺀다. 머리에 `beforeEach(clearEmulatorData)`. `NETWORK_WAIT_MS = 8000`, 시험 제한 시간 30000. `PricingScreen` 의 `client` 는 `createFirestorePreregisterClient({ emulatorHost: emulatorHost() })` 다. 전제: `seedConsent()`.

| 순서 | 단언 (TC-003 관측 결과 원문과 1:1) |
|---|---|
| 1 | `source` 는 `parseSourceSafely('print_locked')` 로 얻는다. 렌더 전 `listPreregistrations().count` 가 0 이다(전제 확인) |
| 2 | `03.email_input` 에 「owner@example.com」 을 넣고 `03.plan_yearly` 를 고른 뒤 `03.preregister_submit` 을 누른다. `eventually(..., NETWORK_WAIT_MS)` 안에서 `03.submit_done` 글자가 「등록되었습니다.」 다 |
| 3 | `preregister_submitted` 가 한 건이고 `params` 가 `{ plan: 'yearly', source: 'print_locked' }` 다 |
| 4 | `locked_preregister_submitted` 가 한 건이고 `params` 가 `{ plan: 'yearly', source: 'print_locked' }` 다 |
| 5 | `allEvents()` 이름 중 `preregister_submitted`·`locked_preregister_submitted` 만 골라 순서가 `['preregister_submitted', 'locked_preregister_submitted']` 다(사이에 다른 사전 등록 이벤트 없음) |
| 6 | 두 이벤트의 `Object.keys(params).sort()` 가 모두 `['plan', 'source']` 다 |
| 7 | `dataLayerText()` 에 「owner@example.com」 이 없다 |
| 8 | 에뮬레이터 `listPreregistrations()` 의 `count` 가 1 이고 그 문서의 `keys.sort()` 가 `['createdAt', 'email', 'plan']` 이다(`source` 없음) |

- 스텁 위 red: `source` 가 안 실리거나 `locked_preregister_submitted` 가 없어 순서 3 이나 4 에서 `AssertionError` 다. 순서 2 의 `eventually` 는 마지막 단언 오류를 그대로 던지므로 시간 초과도 `AssertionError` 다.

### 3.5 batch 3 — TC-i3-004 단언 (`tc-i3-004.test.tsx`)

새 파일이다. 머리·`client`·시간 제한은 TC-003 과 같다. 사전 등록 도우미는 `support/firestore-emulator.ts` 의 `clearEmulatorData`·`emulatorHost`·`listPreregistrations` 를 쓴다. 전제: `seedConsent()`. 한 시험 안에서 (가)→(나)→(다)를 순서대로 돈다. 경우 사이에 컴포넌트를 내리고 `clearDataLayer()` 를 부른다.

| 순서 | 경우 | 단언 (TC-004 관측 결과 원문과 1:1) |
|---|---|---|
| 1 | (가) `source: parseSourceSafely('nav')` | `03.email_input` 에 「cafe@example.com」 을 넣고 요금 주기는 건드리지 않은 채 `03.preregister_submit` 을 누른다. `queryI3('03.locked_notice')` 가 `null` 이다 |
| 2 | (가) | `pricing_viewed` 가 한 건이고 `params` 가 `{ source: 'nav' }` 다 |
| 3 | (가) | `eventually(..., NETWORK_WAIT_MS)` 안에서 `03.submit_done` 글자가 「등록되었습니다.」 다. 그 뒤 `preregister_submitted` 가 한 건이고 `params` 가 `{ plan: 'monthly', source: 'nav' }` 다 |
| 4 | (가) | `locked_pricing_viewed` 가 0건, `locked_preregister_submitted` 가 0건이다. 에뮬레이터 문서가 1건이다 |
| 5 | (나) `source: 'limit_reached'` 로 렌더만 | `pricing_viewed` 가 한 건이고 `params` 가 `{ source: 'limit_reached' }` 다. `locked_pricing_viewed` 가 0건이다 |
| 6 | (다) 대조 `source: parseSourceSafely('history_locked')` 로 렌더만 | `pricing_viewed` 가 한 건이고 `params` 가 `{ source: 'history_locked' }` 다. `locked_pricing_viewed` 가 한 건이고 `params` 가 `{ source: 'history_locked' }` 다 |

- 대조 경우(순서 6)가 같은 시험 안에 있어 이벤트를 하나도 보내지 않는 구현은 이 TC 를 통과하지 못한다(V4).
- 스텁 위 red: (가)는 `source` 가 안 실려 순서 3 에서, 안 그러면 (다)가 순서 6 에서 `AssertionError` 다. `parsePricingSource` 가 던지면 `'nav'` 로 대체돼 (다)의 `toEqual` 이 실패한다.

### 3.6 batch 4~6 — 브라우저 시험 공통과 TC 별 단언

공통: `describeAcceptance('TC-menu-cost-ratio-calculator-i3-00N', () => {...})` 안에서 `beforeAll` 로 `launchChromium()`, `afterAll` 로 `browser.close()`. TC 마다 새 컨텍스트(`openPage`)를 연다. 저장 데이터는 `storedDataString()`(`saveData` 로 만든 `mcr.data.v1` 문자열)를 `openPage` 의 `storedData` 로 넘긴다. `openPage` 가 `addInitScript` 로 넣는다. 동의 값은 넣지 않아 배너가 뜬다. 요소 개수는 `countKey`(최대 2초)로 읽어 `expect` 로 견준다. 클릭은 개수 `expect` 를 통과한 뒤에만 한다. 모든 `expect` 메시지에 주소(`${acceptanceBaseUrl()}${path}`)·폭·대상 Key·잰 값을 싣는다. 시험 제한 시간은 90000.

#### batch 4 — TC-i3-005 (`browser/tc-i3-005.test.ts`)

`SIZES = [[375, 667], [1280, 800]]` 가 바깥, `PATHS = ['/', '/app/', '/pricing/?source=history_locked']` 가 안쪽이다. 여섯 경우마다 `openPage`(`response` 를 돌려받는다)로 연다.

| 순서 | 경우 | 단언 (TC-005 관측 결과 원문과 1:1) |
|---|---|---|
| 1 | `/` | `response?.status()` 가 200 이다. `pathOf(page, '/')` 가 `'/'` 다(이동 없음). 넘침을 재기 전에 한다 |
| 2 | `/` | 증분 2 `01.headline` 이 하나다(`i2Selector`) |
| 3 | `/app/` | `02.locked_group` 이 하나다. 줄 머리 버튼(`button[data-ux-key=…01.menu_row], […01.menu_row] button`)이 1개 이상이다. 누른 뒤 증분 1 `01.line_ingredient` 가 3개다(`countKey` 의 `until` 은 `n >= 3`) |
| 4 | `/pricing/?source=history_locked` | `03.locked_notice` 가 하나, 증분 1 `03.preregister_submit` 이 하나다 |
| 5 | 여섯 경우 모두 | `settle(page)` 뒤 `scrollExtent` 의 `scrollWidth <= innerWidth` 가 참이다. 메시지는 `` `${주소} 폭 ${width}: scrollWidth ${scrollWidth} innerWidth ${innerWidth}` `` 다 |

- 순서 1 은 `/` 경우에만 건다. `/app/`·`/pricing/` 의 응답 상태는 원문에 없어 단언하지 않는다.
- 스텁 위 red: `/` 경우는 맞을 수 있다. `/app/` 경우의 `02.locked_group` 개수 0 이 `toBe(1)` 을 `AssertionError` 로 실패시킨다. 줄 머리 버튼 클릭은 개수 단언 뒤라 클릭 시간 초과가 없다.

#### batch 5 — TC-i3-006 (`browser/tc-i3-006.test.ts`, `geometry.ts` 에 `verticalOverlap`)

```ts
// 세로 겹침 길이. 닿거나 떨어져 있으면 0 이다. 판정선은 호출한 시험이 1 미만으로 둔다.
export function verticalOverlap(a: Box, b: Box): number {
  return Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
}
```

창 375x667 고정. 주소별 대상: `/` → 증분 2 `01.cta_bottom`(`i2Selector`), `/app/` → `02.locked_history`·`02.locked_print`(`i3Selector`), `/pricing/?source=print_locked` → 증분 1 `03.preregister_submit`(`baseSelector`). 동의 버튼이 저장소를 바꾸므로 주소마다 새 컨텍스트다.

| 순서 | 단언 (TC-006 관측 결과 원문과 1:1) |
|---|---|
| 1 | 세 주소 모두 `[data-consent-banner]` 가 하나다. 그 안에 `[data-sdlc-consent=accept]` 와 `[data-sdlc-consent=reject]` 가 각각 하나다 |
| 2 | 대상 넷 각각 둘째 방법 앞에 개수 1 을 단언한다. 첫째 방법: `scrollIntoViewEnd`(`scrollIntoView({ block: 'end' })`)로 들인 뒤 `boxOf` 로 잰 버튼 영역의 `top >= 0`, `bottom <= 667`, `verticalOverlap(button, banner) < 1` 이다 |
| 3 | 둘째 방법: `scrollToDocumentEnd` 뒤 같은 세 단언. 버튼이 창 밖(`top < 0` 이거나 `bottom > 667`)이면 그 경우는 재지 않고 다음 대상으로 간다 |
| 4 | 주소마다 `[data-sdlc-consent=accept]` 를 누른 뒤 `[data-consent-banner]` 가 0개다(`countKey` 의 `until` 은 `n === 0`) |

- 겹침 판정은 `verticalOverlap(...) < 1` 이다. 넓이 0 비교(`expect(overlapArea(...)).toBe(0)`)는 쓰지 않는다. 옛 시험의 `button.bottom <= banner.top` 도 원문에 없어 뺀다.
- 메시지는 `` `${주소} ${대상 Key} ${들인 방법}: 버튼 ${JSON.stringify(button)} 배너 ${JSON.stringify(banner)} 겹침 ${겹침 길이}` `` 꼴이다.
- 스텁 위 red: `/` 는 맞을 수 있다. `/app/` 의 `02.locked_history` 개수 0 이 `toBe(1)` 을 실패시킨다.

#### batch 6 — TC-i3-007 (`browser/tc-i3-007.test.ts`, `geometry.ts` 에 `scrollToEndSettled`)

```ts
// 문서 끝으로 스크롤한 뒤 scrollY 가 두 번 읽어 같아질 때까지 기다린다. 시간이 다해도 던지지 않는다.
export async function scrollToEndSettled(page: Page, timeoutMs = 2000): Promise<void>
```

구현 순서: 반복마다 `window.scrollTo(0, document.documentElement.scrollHeight)` 를 부르고 `scrollY` 를 읽는다. 앞 값과 같으면 끝낸다. 마지막에 `settle(page)` 를 부른다.

창 375x667, 동의 값 없음. 주소와 링크: `/` → 증분 2 `01.operator_link`(`i2Selector`), `/app/` → `02.operator_link`(`i3Selector`, 먼저 줄 머리 버튼을 눌러 편집기를 펼친다), `/pricing/?source=print_locked` → `03.operator_link`(`i3Selector`).

| 순서 | 단언 (TC-007 관측 결과 원문과 1:1) |
|---|---|
| 1 | 링크 개수가 하나다. `visibilityOf` 의 `text` 가 「운영자 정보」 다. `href` 속성이 `/operator/` 로 끝난다(`locator.getAttribute('href', { timeout: 2000 })`, 개수 단언 뒤에 읽는다) |
| 2 | `scrollToEndSettled` 뒤 배너(`[data-consent-banner]`)가 하나이고 영역이 있다. 간격 A = `배너.top − 링크.bottom` 을 잰다 |
| 3 | `[data-sdlc-consent=reject]` 를 누르고 배너가 0개가 될 때까지 기다린다(`countKey` 의 `until` 은 `n === 0`). 다시 `scrollToEndSettled` 뒤 간격 B = `window.innerHeight − 링크.bottom` 을 잰다 |
| 4 | `Math.abs(A − B) < 1` 이 참이다 |
| 5 | A 가 0 보다 크다(`toBeGreaterThan(0)`. 링크가 배너 밑에 깔리지 않았다) |

- 메시지는 `` `${주소}: A ${A} B ${B}` `` 꼴이다. 순서 1~3 의 개수·영역 단언도 같은 앞머리를 쓴다.
- 순서 2 의 배너 단언은 A 를 정의하려는 전제다. 배너가 없으면 `null` 을 눌러 깨지지 않고 `expect` 로 실패한다.
- 스텁 위 red: `/` 는 맞을 수 있다(task Notes). `/app/` 의 `02.operator_link` 개수 0 이 `toBe(1)` 을 실패시킨다.

### 3.7 메인 단계 — CIC-0006 본 명령과 리포트 검사

메인이 마지막 batch 뒤에 한다. 앞 단계 넷을 차례로 돈 뒤 본 명령을 글자 그대로 돈다.

1. `npm ci`, `npm --prefix apps/web ci`, `npm --prefix apps/web run playwright:install`, `npm --prefix apps/web run build:acceptance`
2. `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 ACCEPTANCE_BASE_URL=http://127.0.0.1:5005 npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json"`
3. `apps/web/.vitest/ultra-acceptance-report.json` 을 `python3 -I` 로 읽어 확인한다.
   - 이번 증분 TC 일곱(`TC-menu-cost-ratio-calculator-i3-001`~`007`)이 각각 시험 한 건 이상이고 모두 `failed` 이며 건너뜀·todo 가 0건이다.
   - 그 일곱의 `failureMessages` 가 모두 `AssertionError` 로 시작한다. import·타입·에뮬레이터 연결·시간 초과(`Test timed out`, `Timeout`, `ECONNREFUSED`)가 없다.
   - 파일 단위로 `assertionResults` 가 비어 있고 `status` 가 `failed` 인 수집 실패가 0건이다.
   - 증분 1 `…-001`~`007` 과 증분 2 `…-i2-001`·`002`·`006`·`009` 가 `passed` 다. 증분 1 `…-008` 은 `source: 'nav'` 단언으로 `failed` 인 채다.
   - 이름에 `…-i2-003`·`004`·`005`·`007`·`008` 이 든 시험이 0건이다.
4. 앞 단계 대조(V3): `apps/web/package.json` 의 `build:acceptance`·`playwright:install` 값을 `.github/workflows/ci.yml` `acceptance-browser` job 의 앞 단계(루트 `npm ci`, `cd apps/web && npm ci && npx playwright install chromium && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:5005 npx next build`)와 견줘 PR 본문에 적는다. 이 task 가 읽은 값은 같았다(`playwright install chromium`, `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:5005 next build`). 다르면 고치지 말고 다른 점만 적는다.
5. 게이트(V6)와 diff(V7)는 4절에 적은 명령으로 돌린다. 인수 시험용 빌드가 `apps/web/out` 을 바꿨으므로 단위 시험 전에 운영 빌드 줄(`cd apps/web && npm ci && npx next build`)부터 다시 돈다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~6 작성, 메인 실행 | integration | `test/acceptance` 전체를 에뮬레이터(firestore·hosting) 안에서 돈다. 이번 증분 일곱의 시험이 컴파일·실행되고 각각 assertion 으로 red 다. 메인이 3.7 의 3 번 검사를 한다 | V1: `npm ci`, `npm --prefix apps/web ci`, `npm --prefix apps/web run playwright:install`, `npm --prefix apps/web run build:acceptance` 를 차례로 돌린 뒤 CIC-0006 본 명령을 글자 그대로 돌린다: `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 ACCEPTANCE_BASE_URL=http://127.0.0.1:5005 npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json"`. TC-menu-cost-ratio-calculator-i3-001~007 시험 일곱이 모두 컴파일되어 실행되고(건너뛴 것 0) 각각 assertion 실패(expect 불일치)로 red 다. import 실패·타입 오류·에뮬레이터 연결 오류·시간 초과로 red 인 것이 없다. 테스트 이름은 `TC-menu-cost-ratio-calculator-i3-NNN <시나리오>` 꼴이다(TC-001·002 widget, TC-003~007 integration, red-first). 승인된 테스트 계획에 `baseline: green` TC 가 없어서 green 예외가 없다. |
| V2 | 메인 | integration | V1 과 같은 실행의 리포트에서 증분 1·2 회귀 TC 의 상태와 지운 다섯 이름의 부재를 검사한다(3.7 의 3 번) | V2: 같은 실행에서 증분 1 TC-menu-cost-ratio-calculator-001~007 과 증분 2 TC-menu-cost-ratio-calculator-i2-001·002·006·009 가 green 이다. 증분 1 TC-menu-cost-ratio-calculator-008 은 에픽 루트에서처럼 `source: 'nav'` 단언으로 red 인 채다(TASK-1 이 green 으로 만든다). 결과 리포트(`apps/web/.vitest/ultra-acceptance-report.json`)에 TC-menu-cost-ratio-calculator-i2-003·004·005·007·008 이름의 시험이 없다(integration·회귀). |
| V3 | 메인 | static | `apps/web/package.json` 의 `build:acceptance`·`playwright:install` 값을 읽어 CIC-0006 앞 단계와 대조하고 결과를 PR 본문에 적는다(3.7 의 4 번) | V3: V1 의 앞 단계 넷이 CIC-0006 앞 단계(`cd apps/web && npm ci && npx playwright install chromium && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:5005 npx next build`)와 같은 일을 하는지 `apps/web/package.json` 의 `build:acceptance`·`playwright:install` 값을 읽어 대조하고 PR 본문에 적는다. 다르면 고치지 말고 PR 본문에 다른 점을 적는다(static). |
| V4 | 1~6 | static | batch 마다 게이트 래퍼(eslint·tsc)로 새 시험을 컴파일한다. 새 파일 일곱에 단일 파일 Grep 으로 `toBeInTheDocument\|toHaveAttribute\|toHaveTextContent\|toBeVisible\|toHaveValue\|toBeDisabled` 0건을 본다. 단언 목록은 3.2~3.6 이 원문과 1:1 이고 머리(`beforeEach`)는 `clearEmulatorData` 뿐이다 | V4: 시험 파일마다 그 TC 관측 결과(context/TASK-0d.md 2절 원문)만 단언한다. 파일 공통 머리(`beforeEach`·`beforeAll`·`afterEach`)는 저장소·`dataLayer`·동의 값·에뮬레이터 데이터·브라우저 컨텍스트 준비만 하고 문구나 다른 task 가 채울 함수의 결과를 단언하지 않는다. TC-001 (나)와 TC-004 는 「나가지 않음」 과 같은 시험 안에 원문의 대조 경우를 둔다. 단언은 vitest 코어 매처만 쓴다(jest-dom 매처 0건, static). |
| V5 | 4~6 | static | 래퍼(eslint·tsc)와 새 브라우저 시험 셋에 단일 파일 Grep: `waitForSelector\|waitFor(\|toBeVisible` 0건, `overlapArea` 0건(TC-006), `getAttribute` 호출은 개수 단언 뒤에만. 개수는 `countKey`(최대 2초)로 읽어 `expect` 로 견준다. TC-005 의 `/` 응답 상태 200·최종 경로 `/` 단언이 넘침 측정 앞에 있고, TC-006 은 `verticalOverlap(...) < 1`, 메시지에 주소·폭·Key·잰 값이 든다. `addInitScript` 는 `openPage` 가 쓰고 `storedDataString()` 가 만든 문자열을 넘긴다 | V5: 브라우저 시험은 요소가 없을 때 기다림의 시간 초과가 아니라 expect 불일치로 실패한다(최대 2초 기다린 뒤 개수나 영역을 읽어 `expect` 로 견준다). TC-005 는 넘침을 재기 전에 `/` 의 응답 상태 200·최종 경로 `/` 와 새 요소(`02.locked_group`, `03.locked_notice`)를 단언한다. TC-006 은 세로 겹침 길이 `< 1` 로 판정한다(넓이 0 비교 0건). 실패 메시지에 주소·폭·대상 Key·잰 값을 싣는다. 저장 데이터는 `saveData` 로 만든 문자열을 `addInitScript` 로 넣는다(static). |
| V6 | 1~6 | unit | 단위 시험 명령(CIC-0003)이 `test/acceptance/**` 를 빼고 돌아 종료 코드 0 이다. batch 마다 게이트 래퍼가 이 명령을 포함해 돈다 | V6: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit` 가 모두 종료 코드 0 이다. 인수 시험은 단위 시험 명령(CIC-0003·`gates`)에 들지 않는다(unit·static). |
| V6 | 1~6 | static | `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 종료 코드 0 이다. 새 시험·도우미가 타입과 lint 를 통과한다 | V6: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit` 가 모두 종료 코드 0 이다. 인수 시험은 단위 시험 명령(CIC-0003·`gates`)에 들지 않는다(unit·static). |
| V7 | 1~6, 메인 | static | `git diff --name-only epic/menu-cost-ratio-calculator-i3...HEAD`(로컬에 그 가지가 없으면 `origin/epic/menu-cost-ratio-calculator-i3...HEAD`)의 줄이 모두 `apps/web/test/acceptance/` 로 시작한다. `--diff-filter=D` 로 뽑은 지운 파일이 이 문서 2절 삭제 행 다섯(context/TASK-0d.md 6절 표)과 같다 | V7: `git diff --name-only epic/menu-cost-ratio-calculator-i3...HEAD` 결과가 `apps/web/test/acceptance/` 아래 파일(과 고쳤다면 `apps/web/vitest.config.ts`)뿐이다. 그 가운데 지운 파일이 context/TASK-0d.md 6절 표의 다섯과 같다(static). |

## 5. 리스크·트레이드오프

- 리스크: 스텁 렌더나 훅이 `parsePricingSource` 말고도 예외를 던질 수 있다. 이 task 는 구현 코드를 읽지 않아 지금은 모른다.
  - 대응: 메인이 3.7 의 3 번에서 `failureMessages` 가 모두 `AssertionError` 인지 본다. 예외로 red 인 시험이 있으면 그 호출을 `try` 로 감싸고 기대값과 다른 값으로 비교되게 고친다.
- 리스크: TC-007·TC-005 의 `/` 경우는 스텁 위에서 맞을 수 있다.
  - 대응: 한 시험 안에서 `/app/`(잠금 요소·운영자 링크가 없는 주소)를 함께 본다. 시험 전체는 red 다.
- 리스크: `build:acceptance` 뒤 `lib/build-output.test.ts` 가 주소 불일치로 실패할 수 있다(task Notes).
  - 대응: 게이트를 볼 때는 운영 빌드 줄 `cd apps/web && npm ci && npx next build` 부터 다시 돈다.
- 리스크: TC-003·004 와 증분 1 `tc-008` 이 같은 `preregistrations` 컬렉션을 비우고 센다. 파일이 나란히 돌면 문서 수가 틀어진다.
  - 대응: `vitest.config.ts` 가 에뮬레이터 안(`FIRESTORE_EMULATOR_HOST` 있음)에서 파일을 차례로 돈다. 설정은 그대로 둔다. 새 시험은 `beforeEach` 에서 컬렉션을 비운다. 한 시험 안 (가) 뒤 문서 수(1건)는 (나)·(다)가 문서를 더 만들지 않아 유지된다.
- 리스크: 브라우저 시험 한 건이 여섯 경우(TC-005)나 세 주소(TC-006·007)를 돈다. 앞 경우가 실패하면 뒤 경우는 보지 못한다. red 판정에는 지장이 없지만 green 이 된 뒤 실패 원인이 한 번에 하나씩만 나온다.
  - 대응: 메시지에 주소·폭·Key·잰 값을 싣는다(V5). 경우마다 시험을 쪼개면 TC 당 테스트 수가 늘어 진입 웨이브에서 얼린 개수와 어긋난다.
- 리스크: `tc-008` 은 에픽 루트에서 red 인 채다. CIC-0006 리포트에 실패가 남아 보인다.
  - 대응: V2 가 이 실패를 정상으로 정했다. 메인이 3.7 의 3 번에서 `source: 'nav'` 단언 실패임을 확인한다.
- graphify skip 사유: `geometry.ts` 는 시험 도우미이고 이 task 는 함수 둘을 추가만 한다(기존 export 의 이름·인수·동작 불변). 나머지는 신규 파일과 삭제뿐이다. graphify MCP 는 연결 실패였다.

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
| 1 | V4 충족 · static 래퍼(eslint·tsc 통과)와 단일 파일 Grep(jest-dom 매처·`i2-00` 0건). V6 충족 · 래퍼 GATE_VERIFY_RESULT=green. V1 은 메인 CIC-0006 실행 몫이라 작성만(widget 시험 `tc-i3-001.test.tsx` 은 `--only` 로 red 확인) | skip: 시험 도우미 신규와 옛 시험 삭제뿐이고 기존 export 의 이름·인수를 바꾸지 않았다 | 시험 전용 task 라 되돌릴 제품 판정이 없다. 스텁 위 `--only` 실행에서 `expected [] to have a length of 1 but got +0`(`02.locked_group` 개수)으로 AssertionError red 를 직접 확인했다 | 테스트: `apps/web/test/acceptance/tc-i3-001.test.tsx` ← V1 — 케이스 1개 / 화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응 ((나) 메뉴 0개는 같은 시험 안 대조 경우)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V4 충족 · static 래퍼(eslint·tsc)와 Grep 0건. V6 충족 · 래퍼 green. V1 은 메인 CIC-0006 몫(widget 시험 `tc-i3-002.test.tsx` 은 `--only` 로 red 확인) | skip: 시험 신규와 옛 시험 삭제뿐 | 시험 전용 task. 스텁 위 `--only` 실행에서 `UX Key i3 02.locked_history: expected null not to be null` 로 AssertionError red 를 직접 확인했다 | 테스트: `apps/web/test/acceptance/tc-i3-002.test.tsx` ← V1 — 케이스 1개 / 화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응 (history·print 두 순서는 같은 관측 결과를 두 feature 로 되풀이한 한 시나리오)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V4 충족 · static 래퍼(eslint·tsc)와 Grep 0건(TC-004 의 (가)·(나)·(다) 대조 경우 포함). V6 충족 · 래퍼 green. V1 은 메인 CIC-0006 몫. `--only` 실행은 에뮬레이터가 없어 `clearEmulatorData` 의 `ECONNREFUSED 127.0.0.1:8080` 로 끝났다(환경 오류, 메인 CIC-0006 에서 확인) | skip: 시험 신규와 옛 시험 삭제뿐 | 시험 전용 task. `--only` 는 두 파일 모두 `beforeEach` 의 에뮬레이터 연결 오류로 끝나 assertion red 는 못 봤다. 에뮬레이터 안 red 확인은 메인 몫 | 테스트: `apps/web/test/acceptance/tc-i3-003.test.tsx`, `apps/web/test/acceptance/tc-i3-004.test.tsx` ← V1 — 케이스 2개 / 화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응 (TC-004 는 (가)(나) 부정 단언에 (다) 양성 대조를 같은 시험 안에 둠)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 작성 완료·메인 실행 대기 (게이트 integration, 인수 시험은 래퍼가 안 돌림 — `--only` 로 컴파일·수집만 확인, ACCEPTANCE_BASE_URL 없어 skip)<br>V4 충족 · static (jest-dom 매처·`i2-00` Grep 0건)<br>V5 충족 · static (`waitForSelector`·`waitFor(`·`toBeVisible` Grep 0건, `/` 응답 200·최종 경로 `/` 단언이 넘침 재기 앞, 메시지에 주소·폭·Key·잰 값)<br>V6 · 마지막 래퍼 `GATE_VERIFY_RESULT` 로 보고 | skip: 신규 시험 파일과 옛 파일 삭제뿐, export 변경 없음 | 안 돌림: 시험 task 라 제품 판정을 바꾸지 않음. red 확인은 메인의 CIC-0006 실행 | - 테스트: apps/web/test/acceptance/browser/tc-i3-005.test.ts ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응(TC 하나에 시험 한 건으로 얼린 개수)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 작성 완료·메인 실행 대기 (게이트 integration, `--only` 로 컴파일·수집만 확인, skip 정상)<br>V4 충족 · static<br>V5 충족 · static (`overlapArea` 0건, `verticalOverlap(...) < 1`, 메시지에 주소·폭·대상 Key·들인 방법·잰 값·겹침 길이)<br>V6 · 마지막 래퍼 `GATE_VERIFY_RESULT` 로 보고 | skip: `geometry.ts` 시험 도우미에 `verticalOverlap` 추가뿐이고 기존 export 의 이름·인수·동작 불변. graphify MCP 연결 실패 | 안 돌림: 시험 task, red 확인은 메인의 CIC-0006 실행 | - 테스트: apps/web/test/acceptance/browser/tc-i3-006.test.ts ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 작성 완료·메인 실행 대기 (게이트 integration, `--only` 로 컴파일·수집만 확인, skip 정상)<br>V4 충족 · static<br>V5 충족 · static (`getAttribute` 는 링크 개수 `expect` 뒤에만, 요소 없음은 개수·영역 `expect` 로 실패)<br>V6 · 마지막 래퍼 `GATE_VERIFY_RESULT` 로 보고 | skip: `geometry.ts` 시험 도우미에 `scrollToEndSettled` 추가뿐이고 기존 export 불변. graphify MCP 연결 실패 | 안 돌림: 시험 task, red 확인은 메인의 CIC-0006 실행 | - 테스트: apps/web/test/acceptance/browser/tc-i3-007.test.ts ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 메인 | V1 충족 · CIC-0006 본 명령을 글자 그대로 돌렸다(앞 단계는 루트 `npm ci`, `cd apps/web && npm ci`, `npm --prefix apps/web run playwright:install`, `npm --prefix apps/web run build:acceptance`). 결과 19건 가운데 실패 8건·통과 11건이고 skip 0건이다. i3 일곱은 모두 `AssertionError` 로 red 다(TC-001 `02.locked_group` 개수 0, TC-002 `02.locked_history` 없음, TC-003·004 `preregister_submitted` 에 `source` 없음, TC-005·006·007 `/app/` 에서 잠금 요소·`02.operator_link` 개수 0).<br>V2 충족 · 증분 1 TC-001~007 과 증분 2 TC-i2-001·002·006·009 가 passed 다. 증분 1 TC-008 은 `source: 'nav'` 단언의 `AssertionError` 로 failed 다(TASK-1 몫). 리포트에 `i2-003`·`004`·`005`·`007`·`008` 이름이 없다.<br>V3 충족 · `build:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:5005 next build`, `playwright:install` 은 `playwright install chromium` 으로 CIC-0006 앞 단계와 같다. 루트 `npm ci` 는 firebase-tools 설치로 CIC-0006 앞 단계에 없는 한 단계다.<br>V6 충족 · 인수 시험 실행 뒤 래퍼를 다시 돌려 `GATE_VERIFY_RESULT=green checks=4` 다(운영 빌드 줄이 먼저 돌아 `build-output` 주소 불일치가 없다).<br>V7 충족 · 시험 diff 는 `apps/web/test/acceptance/` 아래뿐이고 지운 파일은 6절 표 다섯과 같다(git 은 다섯을 새 파일로의 이름 바꾸기로 보여 준다). 이 구현 문서는 QA 규칙상 task 소유 경로다 | 해당 없음 | 해당 없음 | 테스트: 메인 단계는 새 시험을 쓰지 않았다 |

## N. Notes

- 구현 순서: batch 1 → 6. batch 5·6 이 `geometry.ts` 를 각각 한 번씩 고치므로 batch 6 은 batch 5 위에서 시작한다.
- 새 시험 파일 일곱은 모두 TC 하나에 시험 하나(`test(...)` 한 건)로 쓴다. TC 별 테스트 수는 진입 웨이브에서 얼린다.
- 삭제한 옛 시험의 TC 이름(`…-i2-003`·`004`·`005`·`007`·`008`)을 새 파일의 이름·주석·메시지에 남기지 않는다. 끝낼 때 새 파일 일곱에 단일 파일 Grep 으로 `i2-00` 이 0건인지 본다. 옛 증분 2 Key 접두를 쓰는 곳은 `01.cta_bottom`·`01.headline`·`01.operator_link`(소개 화면 Key, 그대로 배포되는 증분 2 Key)뿐이다.
- 권장 batch 3개를 파일 5개·200줄 규칙에 맞춰 6개로 쪼갰다. 파일 수와 시험 내용은 권장과 같다.
- 쓰기 범위는 `apps/web/test/acceptance/**` 와 이 문서뿐이다. 마지막에 `git diff --name-only` 가 그 밖의 경로를 보이면 되돌린다(V7).
- 정본 red 확인은 메인의 CIC-0006 실행이다. 게이트 래퍼는 인수 시험을 돌리지 않는다.
