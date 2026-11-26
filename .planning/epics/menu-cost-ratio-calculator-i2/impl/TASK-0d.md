<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-25
last-reviewed: 2026-11-25
status: active
epic-key: menu-cost-ratio-calculator-i2
task-id: TASK-0d
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i2/tasks/TASK-0d.md
  - .planning/epics/menu-cost-ratio-calculator-i2/context/TASK-0d.md
  - .planning/epics/menu-cost-ratio-calculator-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 브라우저 시험 실행 환경(Chromium·Hosting 에뮬레이터)과 인수 시험 TC-001~009, 증분 1 TC-008 단언 수정

## 판정 요약

- 만드는 것: 새 인수 시험 아홉(TC-menu-cost-ratio-calculator-i2-001~009)을 스텁 위에서 assertion 으로 red 가 되게 쓴다. jsdom 다섯(TC-002·003·004·005·009)은 `apps/web/test/acceptance/tc-i2-00N.test.tsx`, 브라우저 넷(TC-001·006·007·008)은 `apps/web/test/acceptance/browser/tc-i2-00N.test.ts` 에 둔다. 이 증분 Key 를 찾는 도우미 `support/i2-dom.ts` 와 브라우저 도우미 셋(`browser/harness.ts`·`geometry.ts`·`stored-data.ts`)을 더한다. 증분 1 `tc-008.test.tsx` 77행을 한 줄만 고친다. 앱 코드·`package.json`·`firebase.json`·`.github/` 는 건드리지 않는다. UI task 가 아니다.
- 지금 판정할 것(task V·brief 와 다르게 가는 결정은 없다. 아래는 근거 없이 정한 기본값이다):
  - J1. `apps/web/vitest.config.ts` 에 `fileParallelism` 을 `FIRESTORE_EMULATOR_HOST` 가 없을 때만 켠다(1 의 A6). 새 TC-005 와 증분 1 `tc-008` 이 같은 에뮬레이터 데이터를 비우고 세서, 파일을 나란히 돌리면 서로 문서 수를 틀리게 만든다. task 2절은 이 파일을 「필요할 때만」 고치라고 했다.
  - J2. 브라우저 시험은 화면이 그려질 때까지 최대 2~3초 센다. 던지지 않는 `countKey`·`pathOf` 로 센 값을 읽고 `expect` 로 견준다(1 의 A5). 요소가 끝내 없으면 시간 초과 예외가 아니라 expect 불일치로 red 다. 역할 지침의 「요소가 없을 때는 기다리지 않고」 와 글자는 다르고 V5 의 뜻(시간 초과로 실패하지 않는다)은 지킨다.
  - J3. TC-008 의 가격 안내 주소는 TC 원문에 `source` 가 없어 TC-007 과 같은 `/pricing/?source=history_locked` 로 정했다(1 의 A9).
- 남은 위험:
  - V4~V8 의 `static` 은 전용 검사 스크립트가 없다. 워커가 Grep·`git diff` 명령을 돌려 6절에 적는다.
  - 브라우저 시험의 green 쪽 동작(첫 화면 좌표, 배너 겹침)은 스텁 위에서 확인할 수 없다. 이 task 는 red 만 확인하고 green 은 TASK-1·TASK-2 가 처음 본다.
  - 스텁 시그니처에서 확인하지 못한 것이 있다(5절).
  - 인수 시험 빌드(`build:acceptance`) 뒤에는 `apps/web/out` 이 인수 시험 주소로 남는다. 게이트를 볼 때는 운영 빌드부터 다시 도는 래퍼를 쓴다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 이 증분 Key 도우미는 새 파일 `support/i2-dom.ts` 에 둔다. `support/dom.ts` 는 한 줄도 고치지 않는다(task 2절 「증분 1 도우미의 동작은 바꾸지 않는다」). 증분 1 Key 는 기존 `queryKey`·`requireKey`·`queryAllKeys` 로, 이 증분 Key 는 `queryI2`·`requireI2`·`queryAllI2` 로 찾는다.
- A2: 시험 이름은 `TC-menu-cost-ratio-calculator-i2-NNN <시나리오>` 이고 시나리오는 context/TASK-0d.md 2절의 TC 제목을 그대로 쓴다. TC 하나에 파일 하나다. 브라우저 시험은 JSX 가 없어 확장자가 `.test.ts` 다. 도우미 파일 이름에는 `.test.` 를 넣지 않는다.
- A3: 공통 머리는 준비만 한다. jsdom 시험은 `support/setup.ts` 의 `beforeEach(resetBrowserState)` 가 저장소·`dataLayer` 를 비우므로 새 `beforeEach` 를 두지 않는다. TC-005 만 `beforeEach` 로 `clearEmulatorData()` 를 부른다. 브라우저 시험은 `beforeAll` 로 Chromium 을 띄우고 `afterAll` 로 닫는다. 어느 머리에도 `expect` 를 두지 않는다.
- A4: 단언은 vitest 코어 매처만 쓴다. jest-dom 매처는 쓰지 않는다. 요소는 `requireI2`·`requireKey` 로 먼저 null 이 아님을 단언한 뒤 읽어, 스텁이 요소를 안 그려도 TypeError 가 아니라 AssertionError 로 멈춘다.
- A5: 브라우저 시험은 `page.goto(url, { waitUntil: 'networkidle' })` 뒤 `requestAnimationFrame` 을 두 번 기다린 다음 읽는다(`settle`). 하이드레이션 뒤에야 그려지는 요소(동의 배너, 저장 데이터를 읽는 메뉴 화면)는 `countKey(page, selector, until, timeoutMs = 2000)` 로 센다. 이 함수는 조건이 참이 되거나 시간이 다하면 그때의 개수를 돌려주고 던지지 않는다. 클릭 같은 동작은 개수를 `expect` 로 확인한 다음에만 한다. Playwright 의 `locator.click()` 이 요소를 기다리다 시간 초과로 실패하는 경로가 없어야 한다.
- A6: TC-005 와 증분 1 `tc-008` 은 같은 `preregistrations` 를 비우고 문서 수를 센다. 파일이 나란히 돌면 한쪽이 비우는 사이 다른 쪽이 센다. 에뮬레이터 안(`emulators:exec` 가 `FIRESTORE_EMULATOR_HOST` 를 넣는다, `support/firestore-emulator.ts` 주석)에서만 `test.fileParallelism: false` 가 되게 한다. 단위 시험 명령(에뮬레이터 밖)은 지금처럼 나란히 돈다. CIC-0005 job 도 에뮬레이터 안이라 직렬이 된다.
- A7: 브라우저 시험의 저장 데이터는 `storedDataString()` 이 만든다. 메모리 `Storage` 대역을 만들어 `globalThis.localStorage` 로 잠시 두고 `saveData(data, storage)` 를 부른 뒤 `storage.getItem('mcr.data.v1')` 를 꺼낸다. `saveData` 의 둘째 인자(`storage?: Storage`)가 export 줄에 있어 둘 다 한다(전역을 읽는 구현과 인자를 읽는 구현 모두 받는다). 꺼낸 값이 null 이면 환경 오류로 `Error` 를 던진다(준비 단계라 단언이 아니다). 이 문자열을 `context.addInitScript` 로 `localStorage` 에 넣되 이미 값이 있으면 덮지 않는다(동의 버튼 뒤 재진입에서 사용자 상태를 보존한다). 저장 꼴을 손으로 적지 않는다.
- A8: 브라우저 TC 는 이벤트를 보지 않는다(테스트 계획 1절). 브라우저 시험에서 `dataLayer` 를 읽지 않는다.
- A9: TC-008 의 가격 안내 주소는 `/pricing/?source=history_locked` 로 한다(TC 원문에 source 없음, 테스트 계획 N절이 TC-007 에 같은 주소를 쓴 이유와 같다: 진입 안내가 그려진 채로 잰다). 대상 버튼은 증분 1 `03.preregister_submit` 이다.
- A10: TC-007 의 `/app/` 은 `01.menu_row` 의 머리 버튼을 눌러 편집기를 펼친다. 버튼 선택자는 `button[data-ux-key="…01.menu_row"], [data-ux-key="…01.menu_row"] button` 의 첫 요소다. 줄 요소가 버튼이든 줄 안의 버튼이든 닿는다. 개수 확인(≥ 1) 뒤에 누른다.
- A11: 스텁이 예외를 던지는 경로는 확인되지 않았다(5절). `LandingScreen`·`LockedFeatures` 는 빈 `<div />` 라 예외 보호용 `try/catch` 를 쓰지 않고 `requireI2` 가 AssertionError 로 멈추게 한다. 새 화면 컨테이너를 띄우는 task 가 아니라 컨테이너 대안 검토는 해당 없다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test/acceptance/support/i2-dom.ts` | 신규 | 이 증분 Key(`ux.menu_cost_ratio_calculator_i2.`)·증분 1 Key 의 선택자와 jsdom 조회 도우미, `clearDataLayer`·`dataLayerText` | read |
| `apps/web/test/acceptance/tc-i2-002.test.tsx` | 신규 | TC-002 widget. `LandingScreen` 계산 시작 둘의 `href`·`push`·`landing_cta_clicked` | read |
| `apps/web/test/acceptance/tc-i2-009.test.tsx` | 신규 | TC-009 widget. `landing_viewed`·`landing_search_viewed` 네 갈래 | read |
| `apps/web/test/acceptance/tc-i2-003.test.tsx` | 신규 | TC-003 widget. 잠금 묶음 노출·`locked_feature_viewed`, 메뉴 0개 쪽 | read |
| `apps/web/test/acceptance/tc-i2-004.test.tsx` | 신규 | TC-004 widget. 잠금 버튼 클릭·가격 안내 진입·이벤트 순서 | read |
| `apps/web/test/acceptance/tc-i2-005.test.tsx` | 신규 | TC-005 integration. Firestore 에뮬레이터 실제 쓰기, 관리자 읽기 | read |
| `apps/web/vitest.config.ts` | 수정 | 에뮬레이터 안에서만 `fileParallelism: false` (A6) | read |
| `apps/web/test/acceptance/tc-008.test.tsx` | 수정 | 77행 한 줄: `{ plan: 'yearly' }` → `{ plan: 'yearly', source: 'nav' }` | read |
| `apps/web/test/acceptance/browser/harness.ts` | 신규 | `acceptanceBaseUrl`·`describeAcceptance`(`describe.skipIf`)·`launchChromium`·`openPage`·`settle`·`countKey`·`pathOf` | read |
| `apps/web/test/acceptance/browser/tc-i2-006.test.ts` | 신규 | TC-006 integration. HTML 머리·PNG·sitemap 을 HTTP 로 읽는다 | read |
| `apps/web/test/acceptance/browser/geometry.ts` | 신규 | `boxOf`·`visibilityOf`·`overlapArea`·`scrollExtent`·스크롤 도우미 | read |
| `apps/web/test/acceptance/browser/tc-i2-001.test.ts` | 신규 | TC-001 integration. 375x667 첫 화면 | read |
| `apps/web/test/acceptance/browser/stored-data.ts` | 신규 | `storedDataString()`: `saveData` 로 만든 `mcr.data.v1` 문자열 | read |
| `apps/web/test/acceptance/browser/tc-i2-007.test.ts` | 신규 | TC-007 integration. 세 주소 x 두 폭의 가로 넘침 | read |
| `apps/web/test/acceptance/browser/tc-i2-008.test.ts` | 신규 | TC-008 integration. 배너와 주 버튼 겹침 | read |
| `.planning/epics/menu-cost-ratio-calculator-i2/impl/TASK-0d.md` | 신규 | 이 구현 문서(task 소유 경로) | read |

**손대지 말 것**: `apps/web/lib/`·`components/`·`app/`·`public/` 전체, `apps/web/package.json`(스크립트는 TASK-0a 가 넣었다), `firebase.json`, `.github/`. 증분 1 시험 `tc-001`~`tc-007.test.tsx` 와 `tc-008.test.tsx` 의 77행 밖(예: 83행 이후 `render(<PricingScreen source="nav" …/>)` 는 그대로). `support/dom.ts`·`seed.ts`·`firestore-emulator.ts`·`fake-navigator.ts`·`next-navigation.ts`·`setup.ts` 는 읽기만 하고 고치지 않는다. 브라우저 시험이 새로 import 하는 `seed.ts`(`buildData`·`beans`·`milk`·`makeMenu`·`recipeLine`)도 그대로 쓴다.

## 3. Commit 로드맵

각 batch 는 1 책임이고 커밋 하나다. 승인된 TC 문구는 context/TASK-0d.md 2절이 정본이다. 아래 표는 batch 별 파일과 확인법이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 소개 화면 widget(TC-002·009)과 이 증분 Key 도우미 | `support/i2-dom.ts`, `tc-i2-002.test.tsx`, `tc-i2-009.test.tsx` | 게이트 래퍼. `cd apps/web && npx vitest run test/acceptance/tc-i2-002.test.tsx test/acceptance/tc-i2-009.test.tsx` 가 두 시험 모두 assertion(`01.cta_top`·`01.headline` 없음)으로 red 이고 import·타입 오류가 없다 |
| 2 | 잠금 버튼 widget(TC-003·004) | `tc-i2-003.test.tsx`, `tc-i2-004.test.tsx` | 게이트 래퍼. `npx vitest run test/acceptance/tc-i2-003.test.tsx test/acceptance/tc-i2-004.test.tsx` 두 시험이 `02.locked_group`·`02.locked_history` 없음으로 red |
| 3 | 사전 등록 Firestore 시험(TC-005)과 에뮬레이터 직렬 실행 | `tc-i2-005.test.tsx`, `vitest.config.ts` | 게이트 래퍼(단위 시험 병렬 유지 확인). `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "npm --prefix apps/web exec -- vitest run test/acceptance/tc-i2-005.test.tsx test/acceptance/tc-008.test.tsx"` 로 TC-005 가 `preregister_submitted` 매개변수 불일치로 red, 증분 1 `tc-008` 은 이 batch 에서는 아직 green |
| 4 | 증분 1 TC-008 단언 한 줄(회귀 고침) | `tc-008.test.tsx` | `git diff origin/epic/menu-cost-ratio-calculator-i2...HEAD -- apps/web/test/acceptance/tc-008.test.tsx` 가 77행 한 줄만 보인다. 같은 에뮬레이터 명령으로 `tc-008` 이 `source: 'nav'` 불일치로 red |
| 5 | 브라우저 시험 뼈대와 머리 정보 시험(TC-006) | `browser/harness.ts`, `browser/tc-i2-006.test.ts` | 게이트 래퍼. `ACCEPTANCE_BASE_URL` 없이 `npx vitest run test/acceptance/browser` 가 시험 하나 skipped, 실패 0. 에뮬레이터 둘을 띄운 실행에서 TC-006 이 `<title>` 불일치로 red |
| 6 | 첫 화면 시험(TC-001)과 좌표 도우미 | `browser/geometry.ts`, `browser/tc-i2-001.test.ts` | 게이트 래퍼. 에뮬레이터 둘을 띄운 실행에서 TC-001 이 `01.service_name` 개수 0 으로 red(이동 없음·200·경로 `/` 는 통과) |
| 7 | 가로 넘침 시험(TC-007)과 저장 데이터 도우미 | `browser/stored-data.ts`, `browser/tc-i2-007.test.ts` | 게이트 래퍼. 같은 실행에서 TC-007 이 첫 경우(`/` 폭 375)의 `01.headline` 개수 0 으로 red |
| 8 | 배너 겹침 시험(TC-008) | `browser/tc-i2-008.test.ts` | 게이트 래퍼. 같은 실행에서 TC-008 이 첫 주소의 `[data-consent-banner]` 또는 `01.cta_bottom` 개수 0 으로 red. 마지막에 V1~V8 전수 실행(4절) |

batch 번호 순서가 의존 순서다. batch 6 의 `geometry.ts` 를 batch 7·8 이 쓰고, batch 7 의 `stored-data.ts` 를 batch 8 이 쓴다. 이 task 는 시험을 쓰는 task 라 batch 마다 "새 테스트 파일"이 포함 파일에 이미 있다. 판정 로직을 바꾸는 batch 가 없다.

### 시험 본문 설계(워커가 그대로 옮긴다)

공통 도우미 시그니처(이름과 인자만 고정한다).

```ts
// support/i2-dom.ts
export function i2Selector(short: string): string        // [data-ux-key="ux.menu_cost_ratio_calculator_i2.<short>"]
export function baseSelector(short: string): string      // [data-ux-key="ux.menu_cost_ratio_calculator.<short>"]
export function queryI2(short: string, root?: ParentNode): HTMLElement | null
export function queryAllI2(short: string, root?: ParentNode): HTMLElement[]
export function requireI2(short: string, root?: ParentNode): HTMLElement   // expect(el, `UX Key i2 ${short}`).not.toBeNull()
export function clearDataLayer(): void                   // Reflect.deleteProperty(window, 'dataLayer'). 저장소는 건드리지 않는다
export function dataLayerText(): string                  // dataLayer 항목을 Array.from 으로 풀어 JSON.stringify
```

```ts
// browser/harness.ts
export function acceptanceBaseUrl(): string              // process.env.ACCEPTANCE_BASE_URL 의 끝 '/' 를 뗀 값, 없으면 ''
export const describeAcceptance: typeof describe         // describe.skipIf(acceptanceBaseUrl() === '')
export async function launchChromium(): Promise<Browser>
export async function openPage(browser: Browser, options: { path: string; width: number; height: number; storedData?: string }):
  Promise<{ context: BrowserContext; page: Page; response: Response | null }>   // 새 컨텍스트, 새 페이지, goto networkidle, settle
export async function settle(page: Page): Promise<void>
export async function countKey(page: Page, selector: string, until?: (n: number) => boolean, timeoutMs?: number): Promise<number>
export async function pathOf(page: Page, expected: string, timeoutMs?: number): Promise<string>   // 경로가 expected 가 되거나 시간이 다하면 그때의 pathname
```

```ts
// browser/geometry.ts (Box = { top, bottom, left, right, width, height })
export async function boxOf(page: Page, selector: string): Promise<{ count: number; box: Box | null }>   // 첫 요소의 getBoundingClientRect
export async function visibilityOf(page: Page, selector: string): Promise<{ count: number; display: string; visibility: string; width: number; height: number; text: string }>
export function overlapArea(a: Box, b: Box): number
export async function scrollExtent(page: Page): Promise<{ scrollWidth: number; innerWidth: number }>
export async function scrollToTop(page: Page): Promise<void>
export async function scrollToDocumentEnd(page: Page): Promise<void>
export async function scrollIntoViewEnd(page: Page, selector: string): Promise<void>   // block: 'end' 뒤 settle

// browser/stored-data.ts
export function storedDataString(): string   // 재료 셋(원두·우유·바닐라시럽)·메뉴 「바닐라라테」 5000원·목표 원가율 30
```

시험별 단언 순서(관측 순서 그대로, 앞 단언이 깨지면 뒤는 돌지 않는다).

- TC-002(`tc-i2-002.test.tsx`): `seedConsent()` · `seedData` 없음. `render(<LandingScreen navigator={nav} referrer="" />)`. (1) `requireI2('01.cta_top')` 의 글자 「계산 시작」, `getAttribute('href')` `/app/`. (2) 클릭 뒤 `nav.push` 호출 1회, 인자 `/app/`. (3) `eventsOf('landing_cta_clicked')` 길이 1, `params` `{ position: 'top' }`. `unmount()` · `clearDataLayer()` · `nav.push.mockClear()` 뒤 다시 렌더해 `01.cta_bottom` 에 같은 순서(글자·href·push 1회·`{ position: 'bottom' }` 한 건). `landing_viewed` 는 단언하지 않는다(TC-009 몫).
- TC-009(`tc-i2-009.test.tsx`): 경우마다 `resetBrowserState()` 로 시작한다. (가) `seedConsent()`, `referrer=""`: `requireI2('01.headline')` 글자 「카페·식당 메뉴 원가율 계산기」, `eventsOf('landing_viewed')` 길이 1 이고 `params` `{}`, `eventsOf('landing_search_viewed')`·`eventsOf('page_view')` 길이 0. (나) `seedConsent()`, `referrer="https://www.google.com/"`: `allEvents()` 이름 중 `landing_viewed`·`landing_search_viewed` 만 고른 배열이 정확히 그 두 이름 차례, `landing_search_viewed` `params` `{}`, `JSON.stringify(params)` 에 `google` 이 없다. (다) 동의 값 없이 `<LandingScreen referrer="https://search.naver.com/search.naver?query=원가율+계산기" /><ConsentBanner />` 렌더: `allEvents()` 길이 0, `consentButton('accept')` 클릭 뒤 두 이름이 이 순서로 한 건씩. (라) (다) 와 같게 렌더하고 `consentButton('reject')` 클릭 뒤 `allEvents()` 길이 0.
- TC-003(`tc-i2-003.test.tsx`): (가) `seedConsent()`, `seedData({ ingredients: [beans, milk], menus: [카페라테 4500(원두 20 g 0%, 우유 200 ml 10%), 아메리카노 3500(원두 20 g 0%)], targetRatio: 30 })`, `MenuCostScreen` 렌더. `queryAllI2('02.locked_group')` 길이 1, `aria-label` 「유료 예정 기능」. 그 안에서 `queryAllI2('02.locked_history')`·`('02.locked_print')` 각 1. 앞 `02.locked_label` 「단가 변동 이력」, 뒤 「인쇄용 원가표」(group 안 `queryAllI2` 의 0·1번째). 두 버튼 각각 `02.locked_badge` 「유료 예정」 1, `svg[aria-hidden="true"]` 1. `02.locked_note` 「아직 준비 중인 기능입니다. 누르면 가격과 출시 알림 신청을 봅니다.」. 증분 1 `queryAllKeys('01.menu_row')` 길이 2, 문서 전체 `queryAllI2('02.locked_history')` 길이 1. `eventsOf('locked_feature_viewed')` 길이 1, `params` `{ menu_count: 2 }`. (나) `unmount()` · `resetBrowserState()` · `seedConsent()` · 재료만 있고 `menus: []` 로 다시 렌더: 세 Key 모두 길이 0, `eventsOf('locked_feature_viewed')` 길이 0.
- TC-004(`tc-i2-004.test.tsx`): 재료 원두, 메뉴 「아메리카노」 3500(원두 20 g 0%), `seedConsent()`. 도우미 `async function openFrom(feature: 'history' | 'print')` 안에서: `MenuCostScreen` 렌더 → `requireI2('02.locked_<feature>')` 의 `href` 를 읽고 클릭 → `nav.push` 호출 1회와 인자 → `eventsOf('locked_feature_clicked')` 길이 1 `{ feature }` → push 인자 주소의 `source` 쿼리를 `parsePricingSource` 에 넘겨 값 확인 → `MenuCostScreen` 내리고 `PricingScreen source={값}` 렌더 → `03.price_monthly`「3,900원」·`03.price_yearly`「39,000원」·`03.email_input` 있음·`03.preregister_submit`「출시 알림 받기」·`03.locked_notice` 문구·`queryKey('03.limit_notice')` null → `pricing_viewed` 한 건 `{ source }`, `locked_pricing_viewed` 한 건 `{ source }` → 이름 `[locked_feature_clicked, pricing_viewed, locked_pricing_viewed]` 만 고른 순서가 정확히 이 셋. history 쪽 주소 `/pricing/?source=history_locked`·문구 「단가 변동 이력은 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.」, print 쪽 `/pricing/?source=print_locked`·「인쇄용 원가표는 …」. 사이에 `unmount()`·`clearDataLayer()`·`nav.push.mockClear()`. `queryKey` 는 `support/dom.ts` 것(증분 1 Key `03.*`), `03.locked_notice` 만 `queryI2`.
- TC-005(`tc-i2-005.test.tsx`): `beforeEach` 에서 `clearEmulatorData()`. `seedConsent()`, `createFirestorePreregisterClient({ emulatorHost: emulatorHost() })`, `listPreregistrations().count` 0 확인으로 시작. (가) `PricingScreen source="print_locked"` 렌더, `typeInto` 로 「owner@example.com」, `03.plan_yearly` 클릭, `03.preregister_submit` 클릭, `eventually` 로 `03.submit_done` 「등록되었습니다.」(대기 8000 ms). `eventsOf('preregister_submitted')` 길이 1 이고 `params` `{ plan: 'yearly', source: 'print_locked' }`. 이어 `locked_preregister_submitted` 길이 1 `{ plan: 'yearly', source: 'print_locked' }`, 전체 이름 순서에서 앞의 것이 먼저. 두 이벤트의 `Object.keys(params).sort()` 가 `['plan', 'source']`. `dataLayerText()` 에 「owner@example.com」 없음. 관리자 읽기(`listPreregistrations`) 문서 1건, 키 정렬이 `['createdAt', 'email', 'plan']`(`source` 없음). (나) `unmount()` · `clearDataLayer()` 뒤 `source="nav"` 로 렌더, 「cafe@example.com」, 월 구독 그대로 제출, `submit_done` 보임. `preregister_submitted` 길이 1 `{ plan: 'monthly', source: 'nav' }`, `locked_preregister_submitted` 길이 0, 문서 수 2. 시험 시간 제한 30000.
- TC-006(`browser/tc-i2-006.test.ts`): 브라우저를 띄우지 않고 Node `fetch` 로 `${base}/` HTML 을 받는다. `<meta>` 는 태그 하나씩 속성을 풀어 읽고 `&amp;`·`&quot;`·`&#x27;` 를 되돌린다(속성 순서에 기대지 않는다). (1) `<title>` 「메뉴 원가표: 카페·식당 메뉴 원가율 계산기」. (2) `meta[name=description]` content 가 화면 명세 01 3절 문구(context 2절 끝)와 같고 「원가율 계산기」 를 담는다. (3) `link[rel=canonical]` href `${base}/`. (4) `meta[property="og:image"]` 가 있고(null 아님) `.png` 로 끝난다 → 그 주소(상대면 `new URL(src, base)`)를 받아 상태 200, 첫 8바이트 `89 50 4E 47 0D 0A 1A 0A`, `readUInt32BE(16)` 1200, `readUInt32BE(20)` 630. (5) `${base}/sitemap.xml` 에 `<loc>${base}/</loc>`. 이름 앞머리 TC-ID.
- TC-001(`browser/tc-i2-001.test.ts`): `openPage({ path: '/', width: 375, height: 667 })`(저장소 비어 있음). (1) `response.status()` 200, `response.request().redirectedFrom()` null, `new URL(page.url()).pathname` `/`. (2) `01.service_name`·`01.headline`·`01.summary`·`01.cta_top` 각 `boxOf` 의 `count` 1, `box.top >= 0`, `box.bottom <= 667`, 글자 「메뉴 원가표」·「카페·식당 메뉴 원가율 계산기」·`01.summary` 가 「재료 단가표와 메뉴 레시피를 한 번 넣어 두면」 으로 시작·「계산 시작」. (3) `countKey(page, '[data-consent-banner]')` 1 이고 네 요소 모두 `overlapArea(box, banner) === 0`. (4) `scrollToDocumentEnd` 뒤 `01.step_title` 개수 3, 글자 차례로 「재료 단가 넣기」·「메뉴 레시피 넣기」·「원가율과 맞춤 판매가 보기」. `01.example` 글자에 「카페라테」, `01.example_ratio` 「25.7%」. `visibilityOf('01.cta_bottom')` 의 `count` 1, `display !== 'none'`, `visibility !== 'hidden'`, `width * height > 0`, 글자 「계산 시작」. (5) `scrollToTop` 뒤 `01.cta_top` 클릭, `pathOf(page, '/app/')` 가 `/app/`, `countKey` 로 `baseSelector('01.empty_add_ingredient')` 개수 1, 본문 `innerText` 에 「메뉴 원가율을 계산해 보세요」. 클릭 전에 (2)의 개수 단언이 이미 통과한 뒤라 클릭이 없는 요소를 기다리지 않는다.
- TC-007(`browser/tc-i2-007.test.ts`): `storedDataString()` 을 `openPage` 의 `storedData` 로 넣는다. 동의 값은 넣지 않는다. 폭 `[[375, 667], [1280, 800]]` 바깥 반복, 안쪽 `['/', '/app/', '/pricing/?source=history_locked']`. 경우마다 새 컨텍스트로 열고 닫는다. 재기 전 화면 확인: `/` 는 `i2Selector('01.headline')` 개수 1. `/app/` 은 `i2Selector('02.locked_group')` 개수 1 을 센 뒤 A10 의 버튼으로 `01.menu_row` 를 눌러 펼치고 `baseSelector('01.line_ingredient')` 개수 3. `/pricing/` 은 `i2Selector('03.locked_notice')` 와 `baseSelector('03.preregister_submit')` 각 개수 1. 그 다음 `scrollExtent(page)` 로 `expect(scrollWidth <= innerWidth, `${path} 폭 ${width}: scrollWidth ${sw} innerWidth ${iw}`).toBe(true)`. 시험 시간 제한 90000.
- TC-008(`browser/tc-i2-008.test.ts`): `storedDataString()` 을 넣고 동의 값은 없다. 폭 375 높이 667. 주소마다 새 컨텍스트로 연다(동의 버튼이 저장소를 바꾸므로). 대상은 `/` 의 `i2Selector('01.cta_bottom')`, `/app/` 의 `i2Selector('02.locked_history')`·`('02.locked_print')`, `/pricing/?source=history_locked` 의 `baseSelector('03.preregister_submit')`. 주소마다: (1) `countKey('[data-consent-banner]')` 1, 그 안 `[data-sdlc-consent=accept]`·`[data-sdlc-consent=reject]` 각 1. (2) 대상마다 개수 1 확인 뒤 방식 둘. 첫째 `scrollIntoViewEnd`, 둘째 `scrollToDocumentEnd`(둘째는 버튼 `box.top < 0 || box.bottom > 667` 이면 그 경우를 재지 않고 건너뛴다). 잰 경우마다 `box.top >= 0`, `box.bottom <= 667`, `overlapArea(box, bannerBox) === 0`, `box.bottom <= bannerBox.top`. 실패 메시지에 주소·대상 이름·방식·두 영역을 싣는다. (3) `[data-sdlc-consent=accept]` 클릭 뒤 `countKey('[data-consent-banner]', (n) => n === 0)` 가 0. 시험 시간 제한 90000.

## 4. 검증 매핑

task 의 V1~V8 전수다. 마지막 열은 task 문구 그대로다. 한 V 에 게이트가 여럿이면 행을 나눴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | widget | TC-002·003·004·009 jsdom 시험. 4절 아래 「인수 시험 실행 순서」 로 돌려 넷이 skipped 0 으로 실행되고 expect 불일치로 red. 이름 앞머리 TC-ID | `npm ci`, `npm --prefix apps/web ci`, `npm --prefix apps/web run playwright:install`, `npm --prefix apps/web run build:acceptance` 를 차례로 돌린 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 를 돌리면 TC-menu-cost-ratio-calculator-i2-001~009 시험 아홉이 모두 컴파일되어 실행되고(건너뛴 것 0) 각각 assertion 실패(expect 불일치)로 red 다. import 실패·타입 오류·에뮬레이터 연결 오류·시간 초과로 red 인 것이 없다. 테스트 이름은 `TC-menu-cost-ratio-calculator-i2-NNN <시나리오>` 꼴로 TC-ID 가 앞머리에 있다(TC-002·003·004·009 widget, TC-001·005·006·007·008 integration, red-first). 승인된 테스트 계획에 `baseline: green` TC 가 없어서 green 예외가 없다. |
| V1 | 3, 5, 6, 7, 8 | integration | TC-005·006·001·007·008. 같은 실행에서 다섯 모두 skipped 0. 첫 실패가 expect 다(TC-005 `preregister_submitted` 매개변수, TC-006 `<title>`, TC-001 `01.service_name` 개수, TC-007 `01.headline` 개수, TC-008 배너 개수). 리포트 JSON 의 실패 메시지에 연결 오류·`Timeout`·`Cannot find module` 0건 | `npm ci`, `npm --prefix apps/web ci`, `npm --prefix apps/web run playwright:install`, `npm --prefix apps/web run build:acceptance` 를 차례로 돌린 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 를 돌리면 TC-menu-cost-ratio-calculator-i2-001~009 시험 아홉이 모두 컴파일되어 실행되고(건너뛴 것 0) 각각 assertion 실패(expect 불일치)로 red 다. import 실패·타입 오류·에뮬레이터 연결 오류·시간 초과로 red 인 것이 없다. 테스트 이름은 `TC-menu-cost-ratio-calculator-i2-NNN <시나리오>` 꼴로 TC-ID 가 앞머리에 있다(TC-002·003·004·009 widget, TC-001·005·006·007·008 integration, red-first). 승인된 테스트 계획에 `baseline: green` TC 가 없어서 green 예외가 없다. |
| V2 | 4 | integration | 같은 실행에서 증분 1 `tc-008` 이 `toEqual({ plan: 'yearly', source: 'nav' })` 불일치로 red, `tc-001`~`tc-007` 은 passed | 같은 실행에서 증분 1 TC-menu-cost-ratio-calculator-008 이 고친 단언(`{ plan: 'yearly', source: 'nav' }`)의 expect 불일치로 red 이고 증분 1 TC-menu-cost-ratio-calculator-001~007 은 green 이다. `git diff epic/menu-cost-ratio-calculator-i2...HEAD -- apps/web/test/acceptance/tc-008.test.tsx` 가 그 한 줄만 바꿨다(integration·회귀, static). |
| V2 | 4 | static | `git diff origin/epic/menu-cost-ratio-calculator-i2...HEAD -- apps/web/test/acceptance/tc-008.test.tsx` 가 `-` 한 줄 `+` 한 줄(77행)뿐 | 같은 실행에서 증분 1 TC-menu-cost-ratio-calculator-008 이 고친 단언(`{ plan: 'yearly', source: 'nav' }`)의 expect 불일치로 red 이고 증분 1 TC-menu-cost-ratio-calculator-001~007 은 green 이다. `git diff epic/menu-cost-ratio-calculator-i2...HEAD -- apps/web/test/acceptance/tc-008.test.tsx` 가 그 한 줄만 바꿨다(integration·회귀, static). |
| V3 | 3 | unit | V3 첫 줄의 단위 시험 명령 종료 코드 0. `vitest.config.ts` 를 고친 batch 3 와 마지막 batch 8 에서 돌린다 | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다. 인수 시험은 이 명령(CIC-0003·`gates`)에 들지 않는다(unit). `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 종료 코드 0 이다(static). |
| V3 | 1, 2, 3, 4, 5, 6, 7, 8 | static | eslint·tsc 종료 코드 0. batch 마다 게이트 래퍼(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i2`)로 돈다 | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다. 인수 시험은 이 명령(CIC-0003·`gates`)에 들지 않는다(unit). `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 종료 코드 0 이다(static). |
| V4 | 1, 2, 3, 5, 6, 7, 8 | static | 새 시험 파일마다 Grep: jest-dom 매처(`toBeInTheDocument`·`toHaveTextContent`·`toBeVisible`·`toHaveAttribute`·`toBeDisabled`·`toHaveValue`) 0건. 공통 머리 안 `expect` 0건. 단언 순서가 3절 설계와 같다 | 시험 파일마다 그 TC 관측 결과(context/TASK-0d.md 2절 원문)만 단언한다. 파일 공통 머리(`beforeEach`·`beforeAll`·`afterEach`)는 저장소·`dataLayer`·동의 값·에뮬레이터 데이터·브라우저 컨텍스트 준비만 하고 문구 상수나 다른 TC 의 값, 다른 task 가 채울 함수의 결과를 단언하지 않는다. 각 시험은 관측 순서대로 단언한다(plan-qa-07). 단언은 vitest 코어 매처만 쓴다(jest-dom 매처 0건, static). |
| V5 | 6, 7, 8 | static | `.click(` 앞에 개수 `expect` 가 있다. `waitForSelector`·`waitForURL` 0건. TC-007 은 새 요소 개수를 재기 전에 단언하고 메시지에 주소·폭·두 값을 싣는다. `addInitScript` 의 값이 `storedDataString()` 한 곳에서만 나온다 | 브라우저 시험은 요소가 없을 때 기다림의 시간 초과가 아니라 expect 불일치로 실패한다(요소 수나 영역을 읽은 뒤 `expect` 로 견준다). TC-007 은 넘침을 재기 전에 새 요소(`01.headline`, `02.locked_group`, `03.locked_notice` 등)가 있는지 먼저 단언하고 실패 메시지에 주소·폭·`scrollWidth`·`innerWidth` 를 싣는다. TC-007·008 의 저장 데이터는 `saveData` 로 만든 문자열을 `addInitScript` 로 넣는다(저장 꼴을 손으로 적지 않는다, static). |
| V6 | 5, 6, 7, 8 | static | `ACCEPTANCE_BASE_URL` 없이 시험 넷 모두 skipped, 실패 0. 게이트 래퍼에 `--only apps/web/test/acceptance/browser/<파일>` 을 붙여 파일마다 본다. batch 8 에서 넷으로 최종 확인 | `cd apps/web && npx vitest run test/acceptance/browser` 를 `ACCEPTANCE_BASE_URL` 없이 돌리면 브라우저 시험 넷이 모두 건너뛰어지고 실패가 없다(ADR-0002: 값이 없으면 건너뛴다, static). |
| V7 | 1, 3 | static | TC-005 는 `clearEmulatorData` 가 `beforeEach` 에 있고 문서 확인이 `listPreregistrations`(관리자 읽기)뿐이며 (가)(나)를 담는다. TC-009 는 (가)~(라)를 담는다(Grep 으로 `google.com`·`search.naver.com`·`reject`·`accept` 확인) | TC-005 시험은 시작 전에 에뮬레이터 데이터를 비우고, 문서 확인을 관리자 읽기로 하며, 단언이 관측 결과의 (가)(나) 두 갈래를 모두 담는다. TC-009 는 (가)~(라) 네 갈래를 모두 담는다(static). |
| V8 | 8 | static | `git diff --name-only origin/epic/menu-cost-ratio-calculator-i2...HEAD` 가 `apps/web/test/acceptance/` 아래 파일, `apps/web/vitest.config.ts`, 이 구현 문서(`.planning/epics/menu-cost-ratio-calculator-i2/impl/TASK-0d.md`)뿐 | `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과가 `apps/web/test/acceptance/` 아래 파일과 `apps/web/vitest.config.ts` 만이다(QA 소유 경로 밖을 쓰지 않는다, static). |

V8 의 이 구현 문서는 task 소유 경로라 diff 에 들어간다(TASK-0c 의 A7 과 같은 처리). 이 문서 경로를 제외한 나머지가 task 문구의 두 경로 안이어야 한다.

인수 시험 실행 순서(V1·V2): `npm ci`(루트, firebase-tools) → `npm --prefix apps/web ci` → `npm --prefix apps/web run playwright:install` → `npm --prefix apps/web run build:acceptance` → `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"`. 결과는 `apps/web/.vitest/ultra-acceptance-report.json` 에서 파일·시험 이름·상태·실패 메시지로 읽는다. 이 실행 뒤 `apps/web/out` 은 인수 시험 주소(`http://127.0.0.1:5005`)로 빌드되어 있다. 게이트는 운영 빌드부터 다시 도는 래퍼(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i2`)로 본다. 단위 시험만 따로 돌리면 `lib/build-output.test.ts` 가 주소 불일치로 실패한다.

## 5. 리스크·트레이드오프

스텁 시그니처에서 확인한 것(export 줄을 Grep 으로 좁혀 본 범위).

- `LandingScreen(props: { navigator: AppNavigator; referrer?: string }): JSX.Element` 는 본문이 `return <div />;` 뿐이다(`apps/web/components/landing-screen.tsx` 6~8행). `LockedFeatures(props: { navigator: AppNavigator })` 도 같다(`locked-features.tsx` 6~8행). 둘 다 예외를 던지지 않고 Key 요소가 없다.
- `MenuCostScreen(props: { navigator: AppNavigator })`, `PricingScreen(props: { source: PricingSource; navigator: AppNavigator; client?: PreregisterClient })`, `ConsentBanner(): JSX.Element | null` 은 export 줄만 확인했다. 본문은 읽지 않았다(QA 소유 task 의 읽기 범위). `PricingFallback()` 도 export 되어 있다. 시험은 쓰지 않는다.
- `nav.ts`: `AppNavigator` 인터페이스(`push`·`back`·`canGoBack`), `ROUTES`, `PricingSource`·`LockedSource`·`LockedFeature`, `LOCKED_SOURCE`, `isLockedSource(source)`, `parsePricingSource(value: string | null | undefined): PricingSource`. TASK-0a 의 표(context/TASK-0a.md 2절)대로 `parsePricingSource` 는 아직 타입 기본값 `'nav'` 를 돌려준다고 읽었다. 본문은 확인하지 않았다.
- `store.ts`: `STORAGE_KEY = 'mcr.data.v1'`, `AppData`, `saveData(data: AppData, storage?: Storage): void`. `preregister.ts`: `Plan`, `PreregisterClient`, `createFirestorePreregisterClient(options?: { emulatorHost?: string; timeoutMs?: number })`.
- `consent-banner.tsx`: `CONSENT_BANNER_HEIGHT_VAR = '--consent-banner-h'` 가 export 되어 있다.

확인하지 못한 것.

- `ConsentBanner` 루트에 `data-consent-banner` 가 지금 달려 있는지는 확인하지 않았다. 달려 있든 없든 TC-001·008 은 red 이고 TC-009 는 이 속성을 쓰지 않는다.
- `saveData` 가 둘째 인자를 실제로 쓰는지, 모듈이 import 시점에 `window` 를 읽는지는 확인하지 않았다. 후자라면 node 환경 `stored-data.ts` import 가 `ReferenceError` 로 TC-007·008 을 시험 시작 전에 깬다. 그 경우 V1 의 「import 실패로 red 인 것이 없다」 가 어긋나므로 batch 7 에서 먼저 `npx vitest run test/acceptance/browser/tc-i2-007.test.ts` 를 `ACCEPTANCE_BASE_URL` 있이 돌려 첫 실패가 expect 인지 본다. `ReferenceError` 면 `storedDataString()` 안에서 `await import('../../../lib/store')` 로 늦게 불러 `globalThis.localStorage` 를 둔 뒤 부른다.
- `MenuCostScreen` 이 `locked_feature_viewed` 를 이미 내는지는 확인하지 않았다. TC-003 (가)는 어느 쪽이어도 `02.locked_group` 개수에서 먼저 red 다.
- Playwright `^1.65.1` 의 `response.request().redirectedFrom()` 을 이 버전에서 직접 호출해 보지 않았다.

리스크와 대응.

- 리스크: 에뮬레이터 데이터 경합(A6). 대응: `vitest.config.ts` 의 `fileParallelism` 을 에뮬레이터 안에서만 끈다. 단위 시험 명령에는 변화가 없다. batch 3 에서 단위 시험 명령이 여전히 green 인지 본다.
- 리스크: jsdom 에서 `<a href="/app/">` 를 누르면 구현이 `preventDefault` 를 안 할 때 "Not implemented: navigation" 오류 로그가 난다. 대응: 오류 로그는 red 판정과 무관하고 단언은 `push` 인자로만 한다. 시험은 로그를 단언하지 않는다. 시험 자체가 이 로그로 깨지면 TASK-1·2 가 `preventDefault` 를 넣는다.
- 리스크: 하이드레이션 대기가 느린 환경에서 `countKey` 2초가 모자라 green 때 가짜 red 가 난다. 대응: 기본 2000 ms 는 harness 한 곳이라 TASK-1 이후 늘린다. 이 task 의 red 판정에는 영향이 없다(요소가 아예 없는 쪽).
- 리스크: Chromium 이 없는 환경(CIC-0005 의 jsdom 전용 job)에서 브라우저 시험이 돌면 깨진다. 대응: `describeAcceptance` 가 `ACCEPTANCE_BASE_URL` 이 없으면 건너뛴다. CIC-0005 는 그 값을 주지 않는다(`.github/workflows/ci.yml` 84행). `launchChromium` 은 `beforeAll` 안에서만 부른다.
- 리스크: 포트 5005 를 병행 세션이 쓰면 Hosting 에뮬레이터가 못 뜬다(TASK-0c 5절). 대응: V1 실행 출력의 시작 오류를 먼저 본다.
- 리스크: `/` 가 아직 `/app/` 화면이라 TC-001 은 `01.*` 요소 없음에서 red 가 된다는 전제(task N절). 이동이 남아 있어도 `redirectedFrom` 단언이 먼저 red 라 assertion 이다.
- 트레이드오프: Chromium 을 시험 파일마다 한 번씩 띄운다. 느리지만 파일 사이 상태가 새지 않는다.
- 공용 심볼 fan-in: 이 task 는 앱의 export 를 수정하지 않는다(신규 시험·도우미 파일과 설정 한 줄). graphify skip 사유: graphify MCP 연결이 끊겨 있고(`CONNECTION_CLOSED`) 변경에 export 심볼 수정이 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — 비어 있다는 것 자체가 미실행 신호다.
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(widget) · TC-002 는 `UX Key i2 01.cta_top: expected null not to be null`, TC-009 는 `UX Key i2 01.headline: expected null not to be null` 로 red<br>V3 충족 · 게이트 래퍼 green<br>V4 충족 · jest-dom 매처 0건, 공통 머리 없음<br>V7 충족 · TC-009 가 (가)~(라) 를 담는다 | skip: 앱 export 를 고치지 않았다. graphify MCP 연결도 끊겨 있다 | revert-to-red: 안 돌렸다. red-first 시험이라 스텁 위 실행이 곧 빨간불이다(판별자: 리포트 JSON 의 실패 메시지) | - 테스트: `tc-i2-002.test.tsx`, `tc-i2-009.test.tsx` ← V1 — 케이스 2개 / 화면 동작 2<br>- 테스트 이름: `TC-menu-cost-ratio-calculator-i2-002 계산 시작 둘은 /app/ 으로 보내고 누른 자리를 position 으로 싣는다`, `TC-menu-cost-ratio-calculator-i2-009 소개 화면이 그려지면 landing_viewed 가 한 번 나가고 검색에서 왔으면 landing_search_viewed 가 뒤따르며 동의 전에는 아무것도 나가지 않는다`<br>- 케이스 판단: TC 하나에 시험 하나<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(widget) · TC-003 은 `02.locked_group` 개수 `expected [] to have a length of 1`, TC-004 는 `UX Key i2 02.locked_history: expected null not to be null` 로 red<br>V4 충족 · jest-dom 매처 0건 | skip: 위와 같다 | revert-to-red: 안 돌렸다. 위와 같다 | - 테스트: `tc-i2-003.test.tsx`, `tc-i2-004.test.tsx` ← V1 — 케이스 2개 / 화면 동작 2<br>- 테스트 이름: `TC-menu-cost-ratio-calculator-i2-003 저장된 메뉴가 있을 때만 잠금 버튼 둘이 자물쇠·「유료 예정」 과 함께 보이고 노출 이벤트가 menu_count 로 한 번 나간다`, `TC-menu-cost-ratio-calculator-i2-004 잠금 버튼을 누르면 그 버튼의 feature 가 나가고 같은 source 로 가격 안내가 열려 월 3,900원·연 39,000원과 사전 등록 폼이 보인다`<br>- 케이스 판단: TC 하나에 시험 하나<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족(integration) · TC-005 는 `expected { plan: 'yearly' } to deeply equal { plan: 'yearly', …(1) }` 로 red(「등록되었습니다.」 까지는 통과)<br>V3 충족 · `vitest.config.ts` 를 고친 뒤 게이트 래퍼 green(단위 시험 명령 그대로)<br>V7 충족 · `beforeEach` 가 `clearEmulatorData()`, 문서 확인은 `listPreregistrations`, (가)(나) 를 담는다 | skip: 위와 같다 | revert-to-red: 안 돌렸다. 위와 같다 | - 테스트: `tc-i2-005.test.tsx` ← V1 — 케이스 1개 / 저장·이벤트 1<br>- 테스트 이름: `TC-menu-cost-ratio-calculator-i2-005 인쇄용 원가표 버튼으로 온 사전 등록은 source print_locked 와 plan yearly 를 싣고 이메일은 싣지 않는다`<br>- 케이스 판단: TC 하나에 시험 하나<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족 · 같은 실행에서 증분 1 `tc-008` 이 `expected { plan: 'yearly' } to deeply equal { plan: 'yearly', source: 'nav' }` 로 red, `tc-001`~`tc-007` 은 통과. `git diff` 는 `-` 한 줄 `+` 한 줄 | skip: 위와 같다 | revert-to-red: 안 돌렸다. 고친 단언이 스텁 위에서 red 다 | - 테스트: 미작성 — 증분 1 `tc-008.test.tsx` 의 단언 한 줄만 고쳤다<br>- 테스트 이름: 해당 없음<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 주석을 더하지 않았다 |
| 5 | V1 충족(integration) · TC-006 은 `expected '메뉴 원가율 계산기 \| 메뉴 원가표' to be '메뉴 원가표: 카페·식당 메뉴 원가율 계산기'` 로 red<br>V6 충족 · 주소 없이 브라우저 시험 넷 `GATE_PARTIAL_RESULT=green`(모두 건너뜀, 실패 0) | skip: 위와 같다 | revert-to-red: 안 돌렸다. 위와 같다 | - 테스트: `browser/tc-i2-006.test.ts` ← V1 — 케이스 1개 / 문서 머리 1<br>- 테스트 이름: `TC-menu-cost-ratio-calculator-i2-006 빌드된 첫 주소 문서 머리에 원가율 계산기 제목·설명, 자기 주소 canonical, 1200x630 PNG 공유 그림이 있고 sitemap 에 첫 주소가 있다`<br>- 케이스 판단: TC 하나에 시험 하나<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족(integration) · TC-001 은 200·이동 없음·경로 `/` 를 지난 뒤 `01.service_name 개수: expected +0 to be 1` 로 red<br>V5 충족 · `.click(` 앞에 개수 `expect`, `waitForSelector`·`waitForURL` 0건 | skip: 위와 같다 | revert-to-red: 안 돌렸다. 위와 같다 | - 테스트: `browser/tc-i2-001.test.ts` ← V1 — 케이스 1개 / 화면 배치 1<br>- 테스트 이름: `TC-menu-cost-ratio-calculator-i2-001 폭 375·높이 667 에서 첫 주소가 소개 화면으로 뜨고 첫 화면에 이름·설명·계산 시작이 보이며 계산 시작이 메뉴 원가 화면을 연다`<br>- 케이스 판단: TC 하나에 시험 하나<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 충족(integration) · TC-007 은 `/ 폭 375: 01.headline 개수: expected +0 to be 1` 로 red. `stored-data.ts` 는 node 환경에서 import 오류 없이 돌았다<br>V5 충족 · 새 요소 개수를 먼저 단언하고 메시지에 주소·폭·두 값을 싣는다. `addInitScript` 값은 `storedDataString()` 한 곳 | skip: 위와 같다 | revert-to-red: 안 돌렸다. 위와 같다 | - 테스트: `browser/tc-i2-007.test.ts` ← V1 — 케이스 1개 / 화면 배치 1<br>- 테스트 이름: `TC-menu-cost-ratio-calculator-i2-007 소개·메뉴 원가(레시피 줄 셋을 펼친 채)·가격 안내는 폭 375 와 1280 에서 가로로 넘치지 않는다`<br>- 케이스 판단: TC 하나에 시험 하나<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족(integration) · TC-008 은 `/: [data-consent-banner] 개수: expected +0 to be 1` 로 red<br>V1 전수 · 시험 17건 가운데 실패 10, 통과 7, 건너뜀 0, todo 0. 실패 10건의 메시지가 모두 `AssertionError` 다<br>V8 충족 · 바뀐 경로는 `apps/web/test/acceptance/` 아래, `apps/web/vitest.config.ts`, 이 구현 문서뿐 | skip: 위와 같다 | revert-to-red: 안 돌렸다. 위와 같다 | - 테스트: `browser/tc-i2-008.test.ts` ← V1 — 케이스 1개 / 화면 배치 1<br>- 테스트 이름: `TC-menu-cost-ratio-calculator-i2-008 동의 배너가 떠 있는 폭 375 창에서 세 화면의 주 버튼을 화면 안으로 스크롤해 오면 배너와 겹치지 않는다`<br>- 케이스 판단: TC 하나에 시험 하나<br>- 주석 문체: 직역·의인화·자리 0건 |

실행 기록(2026-11-25, 메인 세션이 한 번에 돌렸다. 워커 넷은 같은 worktree 에서 동시에 파일만 썼다).

- 인수 시험: `npm --prefix apps/web run playwright:install`, `npm --prefix apps/web run build:acceptance` 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"`. 결과는 `Test Files 10 failed | 7 passed (17)`, `Tests 10 failed | 7 passed (17)` 다. 리포트 JSON 은 `numPendingTests 0`, `numTodoTests 0` 이다.
- 통과 7건은 증분 1 TC-menu-cost-ratio-calculator-001~007 이다. 실패 10건은 이 증분 TC 아홉과 증분 1 TC-008 이다.
- 리포트 JSON 에 `Cannot find module`·`ECONNREFUSED`·`TypeError`·`ReferenceError`·시간 초과 메시지는 없다.
- 게이트: 인수 시험 뒤 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i2` 가 `GATE_VERIFY_RESULT=green checks=4` 다(운영 빌드부터 다시 돈다).
- 리뷰 반영(2026-11-26, 재개 세션): TC-001 의 이름·제목·계산 시작 글자는 앞부분이 아니라 글자 전체를 견주게 고쳤다. TC 원문에서 「으로 시작」 은 설명(`01.summary`)뿐이다. 스텁 위 첫 실패는 그 앞의 `01.service_name 개수` 라 red 이유는 그대로다. 같은 리뷰의 나머지 제안(TC-003 라벨 개수, TC-005 시작 전 문서 수 0 확인, 컨텍스트 정리 모양, `expect.soft`)은 red 판정과 TC 원문 충실도에 손실이 없어 그대로 두었다. 배너 겹침의 소수점 판정은 TC 원문이 넓이 0 을 요구해 그대로 두고 TASK-2 에서 green 이 처음 보일 때 다시 본다.
- 설계와 다르게 간 곳: `describeAcceptance` 에 `typeof describe` 타입 주석을 달지 않았다(vitest 5 의 `skipIf` 반환 타입이 달라 대입되지 않는다). `storedDataString()` 은 전역을 바꾸지 않고 `saveData` 의 둘째 인자로만 메모리 `Storage` 를 넘긴다. TC-006 의 상대 `og:image` 주소는 `${base}/` 기준으로 푼다.

## N. Notes

- 착수 지점: 222a520

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`(테스트 배치: Vitest `vitest run`, Playwright 는 빌드 결과를 연다), `~/.ai-config/references/infra/firebase-gcp.md`(에뮬레이터 절은 리디렉트 매칭 한 줄뿐이고 이 task 에 닿는 규칙은 없다).
- 뒤 task 인계: TASK-1 이 `01.*` 와 `[data-consent-banner]` 를 채우면 TC-001·009·002 가 green 으로 가고, TASK-2 가 `source` 와 잠금 버튼을 채우면 TC-003·004·005·007·008 과 증분 1 TC-008 이 green 으로 돌아온다. 브라우저 시험의 green 쪽 좌표 값은 그때 처음 확인된다.
- 환경값 접두는 V 명령에 붙이지 않는다. 스크립트가 품는다(`apps/web/package.json` 8·9행).
