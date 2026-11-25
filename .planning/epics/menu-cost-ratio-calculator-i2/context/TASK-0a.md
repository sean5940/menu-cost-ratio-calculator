# TASK-0a 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. 화면 문구·UX Key·DESIGN.md 는 Source `brief.md` 4절에 있다.

## 1. ADR-0002 6절 공개 API 시그니처(원문 전체)

- 원본: Product `decisions/adr/0002-landing-page-locked-entry.md`, git_blob `f7de7f13eabb82b3405fdf27e97861703b063f11`
- 다른 task 의 맥락 사본(`context/TASK-0d.md`·`TASK-1.md`·`TASK-2.md`)이 이 절을 가리킨다.

> 경로는 Source 저장소 기준이다. 이 증분이 더하거나 바꾸는 심볼만 적는다. 적지 않은 심볼은 ADR-0001 6절 그대로다.
> 화면 컴포넌트는 이 증분의 UX Key(`epics/menu-cost-ratio-calculator-i2/ux/keys.md`)를 해당 요소의 `data-ux-key` 속성에 `uxkey:` 를 뗀 값으로 단다. 증분 1 요소의 Key 는 바꾸지 않는다.
> 화면 이동은 `AppNavigator` 로만 한다. 시험은 가짜를 넘겨 `push` 인자를 본다. 이벤트는 `window.dataLayer` 에 쌓인 `['event', <이름>, <매개변수>]` 로 본다.

```text
apps/web/lib/nav.ts
  export type PricingSource = 'limit_reached' | 'nav' | 'history_locked' | 'print_locked'      // 바뀜: 뒤 둘을 더했다
  export type LockedSource = 'history_locked' | 'print_locked'
  export type LockedFeature = 'history' | 'print'
  export const LOCKED_SOURCE: Record<LockedFeature, LockedSource>      // { history: 'history_locked', print: 'print_locked' }
  export function isLockedSource(source: PricingSource): source is LockedSource
  export function parsePricingSource(value: string | null | undefined): PricingSource   // 넷 밖의 값·null·undefined 는 'nav'
  export const ROUTES: { home: '/'; app: '/app/'; ingredients: '/app/ingredients/'; pricing(source: PricingSource): string }   // 바뀜: home 을 더했다. pricing('history_locked') -> '/pricing/?source=history_locked'

apps/web/lib/analytics.ts
  export type AnalyticsEvent =                                         // 바뀜: 아래 가지를 더했고 preregister_submitted 에 source 를 더했다. 나머지 가지는 그대로
    | { name: 'landing_viewed'; params: Record<string, never> }
    | { name: 'landing_search_viewed'; params: Record<string, never> }
    | { name: 'landing_cta_clicked'; params: { position: 'top' | 'bottom' } }
    | { name: 'locked_feature_viewed'; params: { menu_count: number } }
    | { name: 'locked_feature_clicked'; params: { feature: LockedFeature } }
    | { name: 'locked_pricing_viewed'; params: { source: LockedSource } }
    | { name: 'preregister_submitted'; params: { plan: Plan; source: PricingSource } }
    | { name: 'locked_preregister_submitted'; params: { plan: Plan; source: LockedSource } }
    | ...                                                              // page_view · pricing_viewed · menu_saved · price_updated · menu_limit_reached (ADR-0001)
  export type ViewEventName = 'page_view' | 'pricing_viewed' | 'landing_viewed' | 'landing_search_viewed' | 'locked_feature_viewed' | 'locked_pricing_viewed'
  export function trackView(event: Extract<AnalyticsEvent, { name: ViewEventName }>): void   // 바뀜: 동의 전이면 이벤트 이름마다 한 건 보류. setConsent('accepted') 가 보류한 순서대로 보낸다
  export function isSearchReferrer(referrer: string, pageUrl?: string): boolean   // 리퍼러 호스트가 검색 엔진이고 pageUrl 의 utm_medium 이 없거나 organic 일 때 true. 빈 문자열·잘못된 주소는 false. pageUrl 기본은 window.location.href

apps/web/lib/site.ts
  export const OG_IMAGE_PATH = '/og-image.png'                         // 바뀜: SVG 에서 PNG 로
  export const OG_IMAGE_SIZE: { width: 1200; height: 630 }

apps/web/components/landing-screen.tsx
  export function LandingScreen(props: { navigator: AppNavigator; referrer?: string }): JSX.Element
    // UX-menu-cost-ratio-calculator-i2-01, Key ux.menu_cost_ratio_calculator_i2.01.*
    // 마운트 뒤 trackView(landing_viewed) 한 번, isSearchReferrer(referrer) 면 trackView(landing_search_viewed) 한 번. referrer 기본은 document.referrer
    // 01.cta_top·01.cta_bottom: <a href="/app/">. 누르면 track(landing_cta_clicked { position }) 뒤 navigator.push(ROUTES.app)

apps/web/components/menu-row-summary.tsx
  export function MenuRowSummary(props: { name: string; priceText: string; ratioText: string; costText: string; marginText: string; ratioKey?: string }): JSX.Element
    // 표시 전용. 값은 이미 꼴을 갖춘 문자열로 받는다. ratioKey 가 있으면 원가율 숫자 요소의 data-ux-key 로 단다(소개 화면은 ux.menu_cost_ratio_calculator_i2.01.example_ratio)

apps/web/components/locked-features.tsx
  export function LockedFeatures(props: { navigator: AppNavigator }): JSX.Element
    // Key ux.menu_cost_ratio_calculator_i2.02.locked_group(aria-label 「유료 예정 기능」)·locked_history·locked_print·locked_label·locked_badge·locked_note
    // 02.locked_history·02.locked_print: <a href={ROUTES.pricing(LOCKED_SOURCE[feature])}>. 누르면 track(locked_feature_clicked { feature }) 뒤 navigator.push(같은 주소)

apps/web/components/menu-cost-screen.tsx
  export function MenuCostScreen(props: { navigator: AppNavigator }): JSX.Element   // 시그니처 그대로
    // 바뀜: 저장된 메뉴가 하나 이상이면 「메뉴 추가」 아래에 LockedFeatures 를 그리고, 마운트된 동안 처음 그릴 때 trackView(locked_feature_viewed { menu_count }) 한 번. 0개면 그리지도 보내지도 않는다

apps/web/components/pricing-screen.tsx
  export function PricingScreen(props: { source: PricingSource; navigator: AppNavigator; client?: PreregisterClient }): JSX.Element   // 시그니처 그대로(source 타입이 넓어졌다)
    // 바뀜: isLockedSource(source) 면 맨 위에 ux.menu_cost_ratio_calculator_i2.03.locked_notice 를 그린다
    // 바뀜: 가격 숫자를 그린 뒤 trackView(pricing_viewed { source }) 에 이어 잠금 source 면 trackView(locked_pricing_viewed { source })
    // 바뀜: 저장 성공 뒤 track(preregister_submitted { plan, source }) 에 이어 잠금 source 면 track(locked_preregister_submitted { plan, source })

apps/web/components/consent-banner.tsx
  export const CONSENT_BANNER_HEIGHT_VAR = '--consent-banner-h'
  export function ConsentBanner(): JSX.Element | null                  // 시그니처 그대로
    // 바뀜: 루트 요소에 data-consent-banner. 떠 있는 동안 document.documentElement 의 CONSENT_BANNER_HEIGHT_VAR 에 자기 높이(px)를 넣고 사라질 때 지운다

apps/web/components/page-frame.tsx
  export function PageFrame(props: { children: React.ReactNode; as?: 'div' | 'header' | 'main' | 'nav' | 'footer' }): JSX.Element   // 최대 폭 1080 안쪽 틀. 머리줄·탭·본문이 함께 쓴다

apps/web/components/screen-hosts.tsx
  export function LandingHost(): JSX.Element                           // useAppNavigator() 를 만들어 LandingScreen 에 넘긴다
    // 바뀜: 가격 안내 host 는 useSearchParams().get('source') 를 parsePricingSource 로 읽는다

apps/web/app/page.tsx                     export default function Page(): JSX.Element; export const metadata: Metadata
    // 새 파일. title·description 은 화면 명세 01 3절, alternates.canonical '/', openGraph.images [OG_IMAGE_PATH], SoftwareApplication JSON-LD
apps/web/app/app/page.tsx                 export const metadata: Metadata   // 바뀜: alternates.canonical '/app/', openGraph.images [OG_IMAGE_PATH]
apps/web/app/pricing/page.tsx             export const metadata: Metadata   // 바뀜: alternates.canonical '/pricing/', openGraph.images [OG_IMAGE_PATH]. title·description 은 그대로
apps/web/app/sitemap.ts                   export default function sitemap(): MetadataRoute.Sitemap   // 바뀜: '/'·'/app/'·'/pricing/'
apps/web/app/llms.txt/route.ts            export function GET(): Response   // 바뀜: '/' 줄을 더한다

apps/web/public/og-image.png              // 1200x630 PNG 정적 파일. og-image.svg 는 지운다
apps/web/scripts/make-og-image.mjs        // og-image.png 를 다시 만드는 스크립트(Chromium 으로 1200x630 캡처). 빌드와 시험이 부르지 않는다

firebase.json
  hosting.redirects: '/' -> '/app/' 301 을 지운다
  emulators.hosting.port: 5005
```

인수 시험이 쓰는 환경 값:

```text
ACCEPTANCE_BASE_URL          // 브라우저 인수 시험이 여는 주소. 없으면 test/acceptance/browser/** 는 건너뛴다
SDLC_SITE_URL                // 인수 시험 앞 빌드에서 ACCEPTANCE_BASE_URL 과 같은 값
PREREGISTER_EMULATOR_HOST    // ADR-0001 과 같다(127.0.0.1:8080)
[data-consent-banner]        // 배너 루트. AC-008 이 이 요소와 주 버튼의 getBoundingClientRect 를 견준다
[data-sdlc-consent=accept|reject]   // 배너 버튼(ADR-0001)
```

## 2. 이 task 가 세우는 스텁과 뒤 task 로 넘기는 것

위 6절 가운데 TASK-0a 가 하는 것과 하지 않는 것이다(S4a 계획의 구분이고 ADR 원문이 아니다).

| 심볼 | TASK-0a | 채우는 task |
|---|---|---|
| `nav.ts` 의 타입 넷·`LOCKED_SOURCE`·`ROUTES.home` | ADR 값 그대로 | - |
| `isLockedSource`·`parsePricingSource` | 타입 기본값(`false`·`'nav'`) | TASK-2 |
| `AnalyticsEvent` 의 새 가지 일곱·`ViewEventName` | 타입만 더한다 | - |
| `preregister_submitted` 의 `source` 칸 | 더하지 않는다(더하면 지금 호출이 컴파일되지 않는다) | TASK-2 |
| `trackView` | 받는 타입만 `ViewEventName` 으로 넓힌다. 보류 동작은 지금 그대로 | TASK-1 |
| `isSearchReferrer` | 늘 `false` | TASK-1 |
| `OG_IMAGE_SIZE` | ADR 값 그대로 | - |
| `OG_IMAGE_PATH` | 바꾸지 않는다(PNG 파일이 아직 없다) | TASK-1 |
| `LandingScreen`·`LockedFeatures`·`MenuRowSummary` | Key 없는 빈 요소 하나 | TASK-1(앞·뒤 둘), TASK-2(`LockedFeatures`) |
| `PageFrame` | `as` 요소로 children 을 감싸기만 한다 | TASK-1 |
| `CONSENT_BANNER_HEIGHT_VAR` | 지금 있는 상수를 이 이름으로 내보낸다 | - |
| `LandingHost` | `LandingScreen` 에 navigator 를 넘긴다 | TASK-1 |
| `app/page.tsx`·`app/*/page.tsx` 의 metadata·sitemap·llms·og-image·`make-og-image.mjs` | 건드리지 않는다 | TASK-1 |
| `firebase.json` | 건드리지 않는다(인프라 소유) | TASK-0c |

## 3. ADR-0002 7절 필수 체크 명령(원문 발췌)

- 원본: 같은 파일, git_blob `f7de7f13eabb82b3405fdf27e97861703b063f11`

> 필수 체크는 ADR-0001 7절의 CIC-0001~0004 그대로이고 이 증분은 그 명령을 바꾸지 않는다. CIC 번호는 프로젝트 누적이라 여기서 다시 정의하지 않는다. 그 넷의 명령은 입력 사본 `settings/local-gates.json` 의 `gates` 와 같다: `cd apps/web && npx eslint .`(CIC-0001), `cd apps/web && npx tsc --noEmit`(CIC-0002), `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`(CIC-0003), `cd apps/web && npm ci && npx next build`(CIC-0004. CI job 은 `npm ci` 를 앞 단계로 두고 로컬 게이트는 한 줄에 잇는다). 단위 시험 게이트는 `test/acceptance/**` 를 빼므로 새 브라우저 시험(`test/acceptance/browser/**`)도 필수 체크에 들지 않는다.

## 4. `apps/web/package.json` 에 두는 스크립트(S4a 계획 값)

task V 명령에 환경값 접두를 붙이지 않으려고 환경값을 스크립트 안에 둔다. 값은 ADR-0002 7절 CIC-0006 의 명령과 앞 단계에서 왔다.

```text
"test:acceptance": "PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 ACCEPTANCE_BASE_URL=http://127.0.0.1:5005 vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json"
"build:acceptance": "PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:5005 next build"
"playwright:install": "playwright install chromium"
```

- `dev`·`build` 스크립트는 그대로 둔다.
- devDependency 로 `playwright`(라이브러리. `@playwright/test` 가 아니다)를 더하고 `package-lock.json` 을 함께 고친다.
