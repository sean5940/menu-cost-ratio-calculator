<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-25
last-reviewed: 2026-11-25
status: draft
epic-key: menu-cost-ratio-calculator-i2
task-id: TASK-0a
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i2/tasks/TASK-0a.md
  - .planning/epics/menu-cost-ratio-calculator-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0002 6절 인터페이스 스텁과 인수 시험용 스크립트·playwright 의존성

## 판정 요약

- 만드는 것: 증분 1 코드 위에 ADR-0002 6절의 타입·상수·컴포넌트 스텁을 세운다. 새 파일 4개, 수정 파일 9개이고 그중 시험 하나는 지운다. `package.json` 스크립트 셋을 맞추고 `playwright` 의존성(메인 세션이 이미 넣었다)을 함께 커밋한다. 이 task 는 UI task 가 아니다. 화면 문구·배치·`data-ux-key` 는 TASK-1·TASK-2 몫이라 UI 명세 표를 만들지 않는다. 사용자 기능은 바뀌지 않는다.
- 지금 판정할 것: task V·brief·context 와 다르게 가는 결정은 없다. 승인 때 눈으로 볼 가정은 둘이다. A3(`PricingHost` 는 이번에 고치지 않는다. 스텁 `parsePricingSource` 를 쓰면 한도 안내가 사라진다), A5(`data-consent-banner` 속성은 이 task 범위 밖이다).
- 남은 위험: V5(시그니처 일치)는 CI 에 영구 게이트가 없고 `tsc` 와 뒤 task 의 인수 시험이 이어서 본다. V7 은 Firestore 에뮬레이터가 필요해 메인이 따로 돌린다. 이 worktree 에 `ultra.config.json` 이 없다(래퍼가 메인 체크아웃에서 찾는다). V8 의 기준 ref 이름이 worktree 에 없을 수 있다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 task·context·brief 셋이다. Gate 1 은 통과한다. 영향 심볼과 시그니처가 context 1절에 글자로 있고 V1~V8 은 명령·Grep 으로 판정된다.
- A2: 스텁 작성 규칙이다.
  - 선언문은 context 1절 사본에서 글자 그대로 복사하고 본문만 채운다. 그래야 V5 대조가 부분 문자열 포함으로 끝난다.
  - 스텁은 성공을 흉내 내지 않는다. `isLockedSource` 는 `false`, `parsePricingSource` 는 `'nav'`, `isSearchReferrer` 는 `false` 다(context 2절 값). 성공 값을 돌리면 TASK-0d 인수 시험이 구현 없이 우연히 green 이 될 수 있다.
  - 쓰지 않는 매개변수가 있는 줄 바로 위에 `// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다` 를 둔다. 매개변수 이름을 바꾸지 않아 V5 의 이름이 ADR 과 같게 남고 lint 규칙 자체는 약해지지 않는다.
  - `lib/` 와 `components/` 의 import 는 상대 경로만 쓰고 타입은 `import type` 으로 가져온다(증분 1 과 같은 규칙).
- A3: `screen-hosts.tsx` 의 `PricingHost` 는 이번에 고치지 않는다. context 2절 표가 `LandingHost` 만 뒤 task 와 나누고 있고 ADR 의 "`parsePricingSource` 로 읽는다" 는 TASK-2 몫이다. 스텁 `parsePricingSource` 는 늘 `'nav'` 라서 지금 호스트에 쓰면 `?source=limit_reached` 도 `'nav'` 가 되어 한도 안내가 사라진다. `PricingSource` 를 넓혀도 `PricingHost` 의 기존 줄(`=== 'limit_reached' ? 'limit_reached' : 'nav'`)은 새 타입에 그대로 컴파일된다.
- A4: `PricingSource` 를 넷으로 넓혀도 타입 오류가 날 자리는 없다. 쓰는 곳 넷을 읽어 확인했다.
  - `components/pricing/pricing-view.tsx`: `props.source === 'limit_reached'` 비교 하나뿐이다. switch·`never` 검사가 없다.
  - `components/pricing-screen.tsx`: `trackView({ name: 'pricing_viewed', params: { source } })` 는 `PricingSource` 를 그대로 받는다. `PricingFallback` 은 리터럴 `"nav"` 다.
  - `components/screen-hosts.tsx`: `const source: PricingSource = ... ? 'limit_reached' : 'nav'` 는 넓은 타입에 들어간다.
  - `lib/analytics.ts`: `pricing_viewed` 가지의 `source` 가 `PricingSource` 라 같이 넓어진다.
- A5: ADR 6절은 `ConsentBanner` 루트에 `data-consent-banner` 를 단다고 적는다. 그러나 task 2절과 context 2절 표는 이 task 가 하는 일을 상수 내보내기 하나로 한정한다. 이 문서는 속성을 더하지 않는다. 누가 더하는지는 이 입력 셋으로 알 수 없어 5절에 적는다.
- A6: 새 컴포넌트 파일의 `'use client'` 기준이다. 이벤트·navigator 를 받는 `LandingScreen`·`LockedFeatures` 는 `'use client'` 를 둔다(뒤 task 가 훅을 쓸 때 깜빡하지 않게 한다. 증분 1 스텁과 같은 규칙). 표시 전용인 `MenuRowSummary`·`PageFrame` 은 지시문을 두지 않는다. 서버 페이지에서도 쓸 수 있어야 한다.
- A7: 반환 타입 `JSX.Element` 는 `import type { JSX } from 'react'` 로 ADR 글자 그대로 쓴다(증분 1 코드와 같다). 컴포넌트가 돌리는 "빈 요소" 는 `<div />` 다. `PageFrame` 만 `as` 요소(기본 `div`)로 children 을 감싼다. 클래스·스타일은 달지 않는다.
- A8: 새 컴포넌트 이름(`LandingScreen`·`MenuRowSummary`·`LockedFeatures`·`PageFrame`)을 Glob 으로 확인했다. `apps/web/components/` 에 같은 이름의 파일이 없다. 위치는 context 1절 경로를 따른다.
- A9: `CONSENT_BANNER_HEIGHT_VAR` 는 `consent-banner.tsx` 안의 지금 상수 `HEIGHT_VAR` 이름을 바꿔 내보낸다. 값 `'--consent-banner-h'` 와 쓰는 두 줄(`setProperty`·`removeProperty`)은 이름만 바뀐다. `consent-banner.test.tsx` 는 자기 상수 `HEIGHT_VAR` 를 따로 갖고 있어 고치지 않는다(시험 파일은 건드리지 않는다).
- A10: `playwright`·`package-lock.json` 은 메인 세션이 이미 설치해 작업 트리에 미커밋으로 있다(`devDependencies` 에 `"playwright": "^1.65.1"`, lock 에 `"node_modules/playwright"` 항목을 Grep 으로 확인). 이 task 는 `npm install` 을 다시 돌리지 않는다. 워커가 batch 4 에서 `package.json` 스크립트만 고치고 두 파일을 함께 커밋한다.
- A11: 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i2` 래퍼 하나가 eslint·tsc·vitest 단위·next build 를 돈다. 이 래퍼가 V1·V2·V3 을 덮는다. V7 은 래퍼 밖이다.
- 새 화면을 띄우는 task 가 아니라 컨테이너 대안은 적지 않는다(화면 구현은 TASK-1).

## 2. 영향 파일

실재 확인은 Read·Glob·Grep 으로 했다. qmd 인덱스가 0건이라 qmd 는 쓰지 않았고 trace·seed 입력이 없어 출처는 `read` 다. graphify 는 이 세션에서 연결이 끊겨 쓰지 못했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/nav.ts` | 수정 | `PricingSource` 넷, `LockedSource`·`LockedFeature`·`LOCKED_SOURCE`, `isLockedSource`·`parsePricingSource` 스텁, `ROUTES.home` | read |
| `apps/web/lib/nav.test.ts` | 수정 | 상수 단언 셋 추가(`LOCKED_SOURCE`, `ROUTES.home`, `ROUTES.pricing('history_locked')`) | read |
| `apps/web/lib/analytics.ts` | 수정 | `AnalyticsEvent` 새 가지 일곱, `ViewEventName`, `trackView` 받는 타입 확장, `isSearchReferrer` 스텁 | read |
| `apps/web/lib/site.ts` | 수정 | `OG_IMAGE_SIZE` 추가(`OG_IMAGE_PATH` 는 그대로) | read |
| `apps/web/components/landing-screen.tsx` | 신규 | `LandingScreen` 스텁(Key 없는 `<div />`) | read |
| `apps/web/components/menu-row-summary.tsx` | 신규 | `MenuRowSummary` 스텁 | read |
| `apps/web/components/locked-features.tsx` | 신규 | `LockedFeatures` 스텁 | read |
| `apps/web/components/page-frame.tsx` | 신규 | `PageFrame` 스텁(`as` 요소로 children 감싸기) | read |
| `apps/web/components/consent-banner.tsx` | 수정 | `HEIGHT_VAR` 를 `CONSENT_BANNER_HEIGHT_VAR` 로 이름을 바꿔 내보낸다 | read |
| `apps/web/components/screen-hosts.tsx` | 수정 | `LandingHost` 추가 | read |
| `apps/web/package.json` | 수정 | 스크립트 `test:acceptance` 값 교체, `build:acceptance`·`playwright:install` 추가(`playwright` devDependency 는 이미 있다) | read |
| `apps/web/package-lock.json` | 수정 | 메인 세션이 이미 고친 `playwright` 항목을 package.json 과 함께 커밋 | read |
| `apps/web/lib/build-output.test.ts` | 수정 | `redirects` 를 단언하는 시험 하나를 지운다 | read |

**손대지 말 것**:

- `apps/web/test/`, `apps/web/vitest.config.ts`(QA 소유, TASK-0d).
- `firebase.json`, `.firebaserc`, `.github/`(인프라 소유, TASK-0c).
- `apps/web/app/`, `apps/web/public/`(TASK-1). `OG_IMAGE_PATH`(`/og-image.svg`)는 PNG 파일이 없어 바꾸지 않는다. `build-output.test.ts` 와 `site.test.ts` 가 이 값을 단언한다.
- `ultra.config.json`, `.tool-versions`.
- `trackView` 의 보류 동작(이벤트 이름마다 한 건 보류는 TASK-1)과 `lib/analytics.test.ts`. `preregister_submitted` 의 `source` 칸(TASK-2).
- `components/pricing/`, `components/pricing-screen.tsx`, `components/menu-cost-screen.tsx` 와 `PricingHost`(기존 분기 동작 유지).
- `components/consent-banner.tsx` 의 `data-consent-banner` 속성(A5).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | lib 타입·상수 스텁과 단위 시험 | `apps/web/lib/nav.ts`, `apps/web/lib/nav.test.ts`, `apps/web/lib/analytics.ts`, `apps/web/lib/site.ts` | 게이트 래퍼 한 번(eslint·tsc·vitest 단위). `nav.test.ts` 새 단언 셋 통과. 기존 `analytics.test.ts`·`site.test.ts` 그대로 green |
| 2 | 컴포넌트 스텁 넷 | `apps/web/components/landing-screen.tsx`, `apps/web/components/menu-row-summary.tsx`, `apps/web/components/locked-features.tsx`, `apps/web/components/page-frame.tsx` | 게이트 래퍼(eslint·tsc). 스텁이 import 하는 `ROUTES`·`trackView`·`AppNavigator` 가 batch 1 뒤 타입에 맞는다 |
| 3 | 기존 파일에 스텁 export 연결 | `apps/web/components/consent-banner.tsx`, `apps/web/components/screen-hosts.tsx` | 게이트 래퍼. `consent-banner.test.tsx` 의 높이 변수 시험이 그대로 green. `LandingHost` 가 batch 2 의 `LandingScreen` 을 import 한다 |
| 4 | 인수 시험용 스크립트와 playwright 의존성 | `apps/web/package.json`, `apps/web/package-lock.json` | Grep(스크립트 셋 값, `"playwright"`, lock 의 `node_modules/playwright`). 게이트 래퍼의 `npm ci` 가 lock 과 맞는다 |
| 5 | 게이트를 막을 단위 시험 하나 삭제 | `apps/web/lib/build-output.test.ts` | Grep 으로 그 파일에서 `redirects` 0건. 게이트 래퍼(빌드 뒤 `out/` 이 있어 이 파일의 나머지 시험이 돈다) |

batch 별 작업 요지다.

**batch 1**

- `nav.ts`: `ROUTES` 의 타입 주석에 `home: '/'` 를 더하고 객체에 `home: '/'` 를 더한다. `PricingSource` 를 `'limit_reached' | 'nav' | 'history_locked' | 'print_locked'` 로 바꾼다. 이어서 아래를 선언한다.
  - `export type LockedSource = 'history_locked' | 'print_locked'`
  - `export type LockedFeature = 'history' | 'print'`
  - `export const LOCKED_SOURCE: Record<LockedFeature, LockedSource> = { history: 'history_locked', print: 'print_locked' }`
  - `export function isLockedSource(source: PricingSource): source is LockedSource { return false; }`
  - `export function parsePricingSource(value: string | null | undefined): PricingSource { return 'nav'; }`
  - 두 함수 위에 A2 의 eslint-disable 줄을 둔다.
- `nav.test.ts`: `ROUTES` 와 `LOCKED_SOURCE` 를 import 에 더하고 `describe('경로와 잠금 source 상수')` 하나에 시험 셋을 둔다. (1) `LOCKED_SOURCE` 가 `{ history: 'history_locked', print: 'print_locked' }` 와 같다. (2) `ROUTES.home` 이 `'/'` 다. (3) `ROUTES.pricing('history_locked')` 가 `'/pricing/?source=history_locked'` 다. 시험 이름은 기존처럼 한국어 문장으로 쓴다.
- `analytics.ts`: `import type { LockedFeature, LockedSource, PricingSource } from './nav'`. `AnalyticsEvent` 에 새 가지 일곱(`landing_viewed`·`landing_search_viewed`·`landing_cta_clicked`·`locked_feature_viewed`·`locked_feature_clicked`·`locked_pricing_viewed`·`locked_preregister_submitted`)을 context 1절 모양 그대로 더한다. 기존 `preregister_submitted` 는 지금 모양 `{ plan: Plan }` 그대로 둔다(`source` 칸은 TASK-2). `export type ViewEventName = 'page_view' | 'pricing_viewed' | 'landing_viewed' | 'landing_search_viewed' | 'locked_feature_viewed' | 'locked_pricing_viewed'` 를 더하고 `trackView` 의 매개변수를 `Extract<AnalyticsEvent, { name: ViewEventName }>` 로 바꾼다. 본문은 한 글자도 바꾸지 않는다. `export function isSearchReferrer(referrer: string, pageUrl?: string): boolean { return false; }` 를 더한다(A2 의 eslint-disable 줄을 위에 둔다).
- `site.ts`: `OG_IMAGE_PATH` 아래에 `export const OG_IMAGE_SIZE: { width: 1200; height: 630 } = { width: 1200, height: 630 };` 를 더한다.

**batch 2**

- `landing-screen.tsx`: `'use client'`. `import type { JSX } from 'react'`, `import type { AppNavigator } from '../lib/nav'`. `export function LandingScreen(props: { navigator: AppNavigator; referrer?: string }): JSX.Element { return <div />; }`.
- `menu-row-summary.tsx`: `export function MenuRowSummary(props: { name: string; priceText: string; ratioText: string; costText: string; marginText: string; ratioKey?: string }): JSX.Element { return <div />; }`.
- `locked-features.tsx`: `'use client'`. `export function LockedFeatures(props: { navigator: AppNavigator }): JSX.Element { return <div />; }`.
- `page-frame.tsx`: `export function PageFrame(props: { children: React.ReactNode; as?: 'div' | 'header' | 'main' | 'nav' | 'footer' }): JSX.Element`. 본문은 `const Tag = props.as ?? 'div'; return <Tag>{props.children}</Tag>;`. ADR 글자의 `React.ReactNode` 를 그대로 쓰려면 `import type { JSX, ReactNode } from 'react'` 로 받은 `ReactNode` 로 적어도 된다. V5 는 이름·매개변수·반환 타입만 보므로 둘 다 받아들인다.
- 세 스텁은 매개변수를 쓰지 않으므로 A2 의 eslint-disable 줄을 함수 위에 둔다. `PageFrame` 은 `props` 를 쓴다.

**batch 3**

- `consent-banner.tsx`: `const HEIGHT_VAR = '--consent-banner-h';` 를 `export const CONSENT_BANNER_HEIGHT_VAR = '--consent-banner-h';` 로 바꾸고 `setProperty`·`removeProperty` 의 두 곳을 새 이름으로 바꾼다. 위 주석 한 줄은 그대로 둔다. 다른 줄은 건드리지 않는다.
- `screen-hosts.tsx`: `import { LandingScreen } from './landing-screen';` 를 더하고 `export function LandingHost(): JSX.Element { const navigator = useAppNavigator(); return <LandingScreen navigator={navigator} />; }` 를 더한다. 파일 맨 위 `'use client'` 와 `PricingHost` 는 그대로다.

**batch 4**

- `test:acceptance` 값을 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 ACCEPTANCE_BASE_URL=http://127.0.0.1:5005 vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json` 로 바꾼다.
- `build:acceptance`: `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:5005 next build`.
- `playwright:install`: `playwright install chromium`.
- 세 값은 context 4절을 글자 그대로 옮긴다. `dev`·`build` 는 그대로 둔다. `devDependencies` 의 `playwright` 줄과 lock 은 이미 있어 손대지 않고 커밋에 포함만 한다. `playwright install chromium` 은 이 task 에서 돌리지 않는다.

**batch 5**

- `it('배포 설정은 `/` 를 /app/ 로 301 이동시키는 규칙을 그대로 가진다', ...)` 블록 전체(약 6줄)와 그 앞뒤 빈 줄 하나를 지운다. 다른 시험은 그대로다. `existsSync`·`readFileSync`·`fileURLToPath` 는 파일의 다른 곳에서 계속 쓰므로 import 는 건드리지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3, 4, 5 | static | 게이트 래퍼가 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 을 돌린다. batch 마다 종료 코드 0 이어야 한다. 쓰지 않는 매개변수는 A2 의 eslint-disable 줄로 가린다. | `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 둘 다 종료 코드 0 이다(CIC-0001·0002, static). |
| V2 | 1, 5 | unit | 게이트 래퍼가 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 를 돌린다. batch 1 의 `nav.test.ts` 새 단언 셋과 기존 `analytics.test.ts`·`site.test.ts`·`consent-banner.test.tsx` 가 통과한다. batch 5 뒤 `build-output.test.ts` 가 `firebase.json` 에 의존하지 않는다. | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다. 이 명령은 CI 필수 체크 CIC-0003 과 `ultra.config.json` `gates` 의 단위 시험 줄과 같은 명령이고 인수 시험(`test/acceptance/**`)을 `--exclude` 로 뺀다. 그래서 진입 웨이브 동안 red 인 인수 시험이 필수 체크를 막지 않는다(lite, plan-infra-07, unit). |
| V3 | 4(최종 트리 기준) | static | 게이트 래퍼가 `cd apps/web && npm ci && npx next build` 를 돈다. `npm ci` 는 batch 4 의 lock 과 package.json 이 맞아야 통과한다. 뒤이어 `apps/web/out/index.html`·`apps/web/out/app/index.html`·`apps/web/out/pricing/index.html` 이 있는지 Glob 으로 본다. | `cd apps/web && npm ci && npx next build` 가 종료 코드 0 이고 `apps/web/out/index.html`·`apps/web/out/app/index.html`·`apps/web/out/pricing/index.html` 이 그대로 생긴다(CIC-0004, static). |
| V4 | 4 | static | Grep: `package.json` 에서 `"test:acceptance"`·`"build:acceptance"`·`"playwright:install"` 줄이 context 4절 값과 글자까지 같다. `"playwright"` 가 `devDependencies` 에 있다. `package-lock.json` 에서 `"node_modules/playwright"` 가 있다. | `apps/web/package.json` 의 `scripts` 에 `test:acceptance`·`build:acceptance`·`playwright:install` 이 context/TASK-0a.md 4절 값 그대로 있고 `devDependencies` 에 `playwright` 가 있으며 `apps/web/package-lock.json` 에 `node_modules/playwright` 항목이 있다(Grep, static). |
| V5 | 1, 2, 3 | static | `tsc` 가 새 export 를 읽는지 확인하고, Grep 으로 `nav.ts`·`analytics.ts`·`site.ts`·새 컴포넌트 넷·`consent-banner.tsx`·`screen-hosts.tsx` 의 선언문이 context 1절 사본의 글자를 부분 문자열로 포함하는지 본다. `LOCKED_SOURCE` 는 `{ history: 'history_locked', print: 'print_locked' }`, `OG_IMAGE_SIZE` 는 `{ width: 1200, height: 630 }` 이다. `preregister_submitted` 의 `source` 와 `OG_IMAGE_PATH` 만 사본과 다르다(뒤 task 로 넘긴 둘). | `lib/nav.ts`·`lib/analytics.ts`·`lib/site.ts` 와 새 컴포넌트 넷, `consent-banner.tsx`·`screen-hosts.tsx` 의 export 이름·매개변수·반환 타입이 context/TASK-0a.md 1절 사본과 같다. 다른 것은 같은 문서 2절 표가 뒤 task 로 넘긴 둘(`preregister_submitted` 의 `source`, `OG_IMAGE_PATH`)뿐이다. `LOCKED_SOURCE` 는 `{ history: 'history_locked', print: 'print_locked' }`, `OG_IMAGE_SIZE` 는 `{ width: 1200, height: 630 }` 이다(static). |
| V6 | 5 | static | Grep: `apps/web/lib/build-output.test.ts` 에서 `redirects` 0건. | `apps/web/lib/build-output.test.ts` 에 `redirects` 를 단언하는 시험이 없다(Grep 으로 그 파일에서 `redirects` 0건, static). |
| V7 | 4(전 batch 뒤) | integration | 메인이 `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 를 돌린다. 종료 코드 0 이고 TC-menu-cost-ratio-calculator-001~008 이 모두 통과해야 한다. 이 시점에 브라우저 시험 파일이 없어 `ACCEPTANCE_BASE_URL` 은 쓰이지 않는다. | 증분 1 인수 시험이 그대로 green 이다. `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 가 종료 코드 0 이고 TC-menu-cost-ratio-calculator-001~008 여덟이 모두 통과한다(이 시점에는 브라우저 시험 파일이 아직 없다, integration·회귀). |
| V8 | 5(최종 트리 기준) | static | `git diff --name-only <epic 기준 ref>...HEAD` 결과에서 `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 로 시작하는 경로가 0건이다. 기준 ref 는 `origin/epic/menu-cost-ratio-calculator-i2` 를 쓴다. | `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과에 `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(다른 역할 소유 경로를 쓰지 않는다, static). |

## 5. 리스크·트레이드오프

- 리스크: 공용 타입 `PricingSource` 를 넓힌다. 사용처 넷(`analytics.ts`·`pricing-screen.tsx`·`pricing/pricing-view.tsx`·`screen-hosts.tsx`)은 Grep 으로 모두 읽었다. 비교·대입뿐이고 exhaustive switch 가 없어 타입 오류가 나는 자리가 없다. `ROUTES` 는 호출 파일이 다섯(`app-shell.tsx`·`empty-state.tsx`·`menu-editor.tsx`·`pricing-screen.tsx`·`preregister-form.tsx`)이지만 `home` 키만 더해서 기존 호출은 그대로다. graphify skip 사유: 이 세션에서 graphify MCP 연결이 끊겨 caller 수를 질의하지 못했다. 대신 `apps/web` 전체를 `PricingSource|trackView|ROUTES\.` 로 Grep 한 결과로 갈음한다. 이 Grep 은 같은 패턴이 실제로 잡히는 곳이 있어(예: `ROUTES.pricing('nav')` 가 `app-shell.tsx` 에 잡힌다) 빈 결과로 오판할 위험이 낮다.
- 대응: `trackView` 는 받는 타입만 넓히고 본문과 `pending` 한 건 보류 동작을 그대로 둔다. `analytics.test.ts` 가 `page_view`·`pricing_viewed` 로 지금 동작을 지킨다.
- 리스크: `parsePricingSource` 스텁이 `'nav'` 만 돌려준다. 이 함수를 `PricingHost` 에 먼저 연결하면 증분 1 의 한도 안내가 사라져 한도 안내를 보는 인수 시험이 red 가 된다. 대응: A3 대로 `PricingHost` 를 고치지 않는다. 연결은 함수를 구현하는 TASK-2 가 한다.
- 리스크: 새 `AnalyticsEvent` 가지의 `params: Record<string, never>` 는 `landing_viewed`·`landing_search_viewed` 를 `{}` 로만 받는다. 뒤 task 가 다른 값을 넣으면 컴파일 오류로 잡힌다. 의도한 제약이다.
- 리스크: `data-consent-banner` 속성(ADR 6절 `ConsentBanner` "바뀜")을 누가 더하는지 이 입력 셋으로 알 수 없다. AC-008 인수 시험(TASK-0d)이 이 속성을 selector 로 쓴다. 대응: 이 task 는 task 2절대로 상수 내보내기만 한다. 오케스트레이터가 이 속성의 소유 task 를 확인한다.
- 리스크: V8 의 `epic/menu-cost-ratio-calculator-i2` 는 로컬 브랜치 이름이다. 이 worktree 에는 `origin/epic/menu-cost-ratio-calculator-i2` 만 있을 수 있다. 대응: 워커는 `origin/` 접두를 붙인 ref 로 돌린다.
- 리스크: `test:acceptance` 가 `ACCEPTANCE_BASE_URL` 을 늘 넣는다. TASK-0d 에 브라우저 시험이 생긴 뒤 `--only firestore` 만으로 돌리면 그 시험이 연결 실패로 red 다(task N절 위험). 이 task 시점에는 브라우저 시험 파일이 없어 영향이 없다. 그때부터는 `--only firestore,hosting` 으로 감싼다.
- 리스크: 무인 환경의 위험 명령 훅이 `npm install` 을 막을 수 있다는 task N절 위험은 메인 세션이 이미 설치해 사라졌다. 워커는 `npm install` 을 다시 돌리지 않는다. `npm ci` 가 lock 과 맞지 않으면 값을 지어내지 말고 `needs_human` 으로 멈춘다.
- 트레이드오프: batch 5 개로 잘게 나눴다. 파일 5개·200줄 기준에 모두 여유 있게 들지만 batch 3·5 는 몇 줄뿐이다. batch 1 에 시험이 함께 들어 있어 게이트가 한 번에 판정한다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 게이트 래퍼 eslint·tsc 통과<br>V2 충족 · unit apps/web/lib/nav.test.ts 새 단언 셋과 기존 시험 통과(전체 래퍼 green)<br>V5 충족 · static 선언문을 context 1절 사본과 대조(`PricingSource`·`LockedSource`·`LockedFeature`·`LOCKED_SOURCE`·`ROUTES.home`·새 가지 일곱·`ViewEventName`·`trackView`·`isSearchReferrer`·`OG_IMAGE_SIZE`) | skip: graphify MCP 연결이 끊겨 호출하지 못했다. `PricingSource`·`ROUTES`·`trackView` 는 받는 타입·키를 넓히기만 했고 기존 호출은 tsc 전체 통과로 확인했다 | 판별자 `LOCKED_SOURCE.print` 와 `ROUTES.home` 값을 잠깐 틀리게 바꿨다. `--only apps/web/lib/nav.test.ts` 가 red(시험 2건 실패: `print` 가 `history_locked`, `ROUTES.home` 이 `/app/`)였고 Edit 로 되돌린 뒤 green | - 테스트: apps/web/lib/nav.test.ts ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 상수 값을 고정하는 단언이라 결함 종류 다섯에 들지 않는다. task 가 상수 단언 셋을 명시해 넣었다<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음(`잠금 기능마다 가격 안내로 보낼 source 가 정해져 있다`·`첫 화면 경로는 \`/\` 다`·`잠금 source 로 가격 안내 경로를 만들면 source 가 쿼리에 실린다`)<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2 대응. 결함 종류 칸은 0 이라 합계가 다르다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static 게이트 래퍼 eslint·tsc 통과(스텁 매개변수는 eslint-disable 줄로 가렸다)<br>V5 충족 · static `LandingScreen`·`MenuRowSummary`·`LockedFeatures`·`PageFrame` 선언문을 사본과 대조. `PageFrame` 은 `React.ReactNode` 글자 그대로 썼고 tsc 가 받는다 | skip: 새 파일이라 기존 호출자가 없다 | revert-to-red: 안 돌렸다. 시험 단언을 더하지 않은 스텁 batch | - 테스트: 미작성 — 스텁은 판정이 없고 결함 종류 다섯에 해당하지 않는다<br>- 테스트 이름: 해당 없음<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static 게이트 래퍼 eslint·tsc 통과<br>V2 충족 · unit 기존 `consent-banner.test.tsx` 높이 변수 시험이 그대로 green(전체 래퍼)<br>V5 충족 · static `CONSENT_BANNER_HEIGHT_VAR`·`LandingHost` 대조 | skip: `HEIGHT_VAR` 는 파일 안 상수였고 내보낸 새 이름은 새 export 다. `LandingHost` 는 새 export 라 호출자가 없다. graphify MCP 연결도 끊겨 있다 | revert-to-red: 안 돌렸다. 이름 바꾸기와 스텁 연결이라 새 단언이 없다 | - 테스트: 미작성 — 이름 바꾸기와 호스트 연결이라 판정이 없다<br>- 테스트 이름: 해당 없음<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족 · static 래퍼의 `npm ci && next build` 통과. `out/index.html`·`out/app/index.html`·`out/pricing/index.html` 을 Glob 으로 확인<br>V4 충족 · static Grep: 스크립트 셋이 context 4절 값과 같다. `devDependencies` 에 `playwright`, lock 에 `node_modules/playwright` 있음 | skip: 스크립트·의존성 변경이고 코드 심볼이 없다 | revert-to-red: 안 돌렸다. 시험 단언이 없다 | - 테스트: 미작성 — 설정 값 변경이라 판정이 없다<br>- 테스트 이름: 해당 없음<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V6 충족 · static Grep: build-output.test.ts 에서 `redirects` 0건<br>V8 충족 · static `git diff --name-only origin/epic/menu-cost-ratio-calculator-i2` 에 `apps/web/test/`·`vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 경로 없음<br>V2 충족 · unit 전체 래퍼 green | skip: 시험 파일 삭제라 코드 심볼이 없다 | revert-to-red: 안 돌렸다. 시험을 지우는 batch | - 테스트: 삭제 1건 — build-output.test.ts 에서 `배포 설정은 \`/\` 를 /app/ 로 301 이동시키는 규칙을 그대로 가진다` 를 지웠다. `firebase.json` 의 301 규칙은 TASK-0c 가 지워서 이 시험이 게이트를 막는다<br>- 테스트 이름: 해당 없음(새 시험 없음)<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |

전 batch 뒤 확인(2026-11-25):

- V7 충족 · integration. `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 가 종료 코드 0 이었다. 시험 파일 8개, 시험 8건(TC-menu-cost-ratio-calculator-001~008)이 모두 통과했다. 새 `test:acceptance` 스크립트 값으로 돌린 결과다.
- 패키지 추가는 A10 대로 메인 세션이 batch 전에 한 번 했고 batch 워커는 다시 설치하지 않았다. 메인 세션이 쓴 명령은 `cd apps/web && npm install --save-dev playwright` 다. task N절이 적은 `npm --prefix apps/web install` 꼴은 무인 권한 목록에 없어 거부됐고 목록이 열어 둔 같은 뜻의 명령을 썼다. 받은 판은 `^1.65.1` 이다.
- 이 설치로 `package-lock.json` 에 playwright 와 무관한 메타 변동이 4건 함께 들어갔다. `@emnapi/core`·`@emnapi/wasi-threads`·`@napi-rs/wasm-runtime`·`@tybys/wasm-util` 항목에 `"peer": true` 가 붙었다. 판과 integrity 는 그대로이고 게이트의 `npm ci` 가 통과한다.

리뷰 반영(2026-11-25):

- 차단 소견은 없었다. 위 설치 서술이 A10 과 어긋나 보인다는 지적을 받아 누가 설치했는지를 한 줄로 맞췄다.
- 배너 루트의 `data-consent-banner` 속성을 맡은 task 가 이 입력으로는 보이지 않는다는 지적은 5절 리스크와 같다. 코드는 바꾸지 않았고 PR 본문 「먼저 볼 곳」에 올렸다.

## N. Notes

- 이 문서는 증분 1 의 `epics/menu-cost-ratio-calculator/impl/TASK-0a.md` 에서 스텁 작성 규칙(A2)의 형식을 가져왔다.
- 이 task 는 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치지 않는다. 스텁은 상수 기본값만 돌려주고 판정 로직이 없다. 그래서 새 시험은 `nav.test.ts` 의 상수 단언 셋뿐이다.
- 뒤 task 인계: `isLockedSource`·`parsePricingSource`(TASK-2), `isSearchReferrer`·`trackView` 보류 규칙·`OG_IMAGE_PATH`·`LandingScreen`·`MenuRowSummary`·`PageFrame`·`LandingHost` 채우기(TASK-1), `LockedFeatures`·`preregister_submitted` 의 `source`·`PricingHost` 의 `parsePricingSource` 연결(TASK-2). 인수 시험은 TASK-0d, 배포 설정의 301 규칙 삭제는 TASK-0c.
