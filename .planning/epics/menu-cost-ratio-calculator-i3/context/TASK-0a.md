# TASK-0a 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. 화면 명세·UXDR·DESIGN.md 요지는 Source `brief.md` 4절에 있다.

## 1. ADR-0003 6절 공개 API 시그니처(원문 전체)

- 원본: Product `decisions/adr/0003-locked-entry-banner-root.md`, git_blob `e9c6df8ed348093b14a8671de6117d27563be31b`
- 여기 적지 않은 심볼은 ADR-0002 6절 그대로다. 그 원문 전체 사본은 `.planning/epics/menu-cost-ratio-calculator-i2/context/TASK-0a.md` 1절(ADR-0002 git_blob `f7de7f13eabb82b3405fdf27e97861703b063f11`)이다.

> 경로는 Source 저장소 기준이다. 이번 증분에서 달라지는 것만 적는다. 적지 않은 심볼은 ADR-0002 6절(그다음 ADR-0001 6절) 그대로이고 아직 코드에 없으면 그 시그니처대로 만든다.
> 화면 컴포넌트는 이 증분의 UX Key(`epics/menu-cost-ratio-calculator-i3/ux/keys.md`)를 요소의 `data-ux-key` 에 `uxkey:` 를 뗀 값으로 단다. 증분 1·2 에서 이미 달린 Key(소개 화면 전부, 메뉴 줄·편집기, 가격 안내의 폼·가격·「출시 알림 받기」)는 바꾸지 않는다.
> 화면 이동은 `AppNavigator` 로만 하고 시험은 가짜의 `push` 인자를 본다. 이벤트는 `window.dataLayer` 의 `['event', <이름>, <매개변수>]` 로 본다.

```text
apps/web/lib/ux-keys.ts                                                // 새 파일. 이번 증분 Key 상수(값은 keys.md 그대로)
  export const UX_I3: {
    lockedGroup: 'ux.menu_cost_ratio_calculator_i3.02.locked_group';
    lockedHistory: 'ux.menu_cost_ratio_calculator_i3.02.locked_history';
    lockedPrint: 'ux.menu_cost_ratio_calculator_i3.02.locked_print';
    lockedLabel: 'ux.menu_cost_ratio_calculator_i3.02.locked_label';
    lockedBadge: 'ux.menu_cost_ratio_calculator_i3.02.locked_badge';
    lockedNote: 'ux.menu_cost_ratio_calculator_i3.02.locked_note';
    appOperatorLink: 'ux.menu_cost_ratio_calculator_i3.02.operator_link';
    pricingLockedNotice: 'ux.menu_cost_ratio_calculator_i3.03.locked_notice';
    pricingOperatorLink: 'ux.menu_cost_ratio_calculator_i3.03.operator_link';
  }

apps/web/lib/nav.ts                                                    // ADR-0002 6절 그대로
  export type PricingSource = 'limit_reached' | 'nav' | 'history_locked' | 'print_locked'
  export type LockedSource = 'history_locked' | 'print_locked'
  export type LockedFeature = 'history' | 'print'
  export const LOCKED_SOURCE: Record<LockedFeature, LockedSource>
  export function isLockedSource(source: PricingSource): source is LockedSource
  export function parsePricingSource(value: string | null | undefined): PricingSource

apps/web/lib/analytics.ts
  export function isSearchReferrer(referrer: string, pageUrl?: string): boolean
    // 시그니처 그대로. 바뀜: 앞의 'www.'·'m.' 하나를 뗀 리퍼러 호스트가 google.com · google.<cc> · google.co.<cc> · google.com.<cc>
    //   · search.naver.com · search.daum.net · bing.com · search.yahoo.com · duckduckgo.com 와 정확히 같을 때만 참(<cc> 는 영문 소문자 2자).
    //   blog.naver.com · cafe.naver.com · cafe.daum.net · news.google.com 은 거짓. utm_medium 규칙과 빈 문자열·잘못된 주소 처리는 그대로
  // AnalyticsEvent · ViewEventName · track · trackView: ADR-0002 6절 그대로

apps/web/components/locked-features.tsx
  export function LockedFeatures(props: { navigator: AppNavigator }): JSX.Element
    // 바뀜: Key 를 UX_I3.locked* 로 단다(locked_label·locked_badge 는 버튼마다). 묶음 aria-label 「유료 예정 기능」
    // locked_history·locked_print: <a href={ROUTES.pricing(LOCKED_SOURCE[feature])}>. 누르면 track(locked_feature_clicked { feature }) 뒤 navigator.push(같은 주소)

apps/web/components/menu-cost-screen.tsx
  export function MenuCostScreen(props: { navigator: AppNavigator }): JSX.Element   // 시그니처 그대로
    // 저장된 메뉴가 하나 이상이면 LockedFeatures 를 그리고(폭 960 미만 「메뉴 추가」 아래, 이상은 오른쪽 단 sticky)
    //   마운트된 동안 처음 그릴 때 trackView(locked_feature_viewed { menu_count }) 한 번. 0개면 그리지도 보내지도 않는다
    // 바뀜: 접힌 메뉴 줄을 MenuRowSummary 로 그린다. 증분 1 메뉴 줄 Key 는 keys 인자로 넘겨 값이 그대로다

apps/web/components/menu-row-summary.tsx
  export function MenuRowSummary(props: {
    name: string; priceText: string; ratioText: string; costText: string; marginText: string;
    ratioKey?: string;                                                 // 그대로(소개 화면이 쓴다)
    keys?: { row?: string; name?: string; price?: string; ratio?: string; cost?: string; margin?: string };   // 새 선택 인자. 각 표시 요소의 data-ux-key. ratio 가 있으면 ratioKey 보다 앞선다
    overTarget?: boolean;                                              // 새 선택 인자. 목표 초과 표시(증분 1 메뉴 줄 그대로의 모양). 기본 false
  }): JSX.Element

apps/web/components/pricing-screen.tsx
  export function PricingScreen(props: { source: PricingSource; navigator: AppNavigator; client?: PreregisterClient }): JSX.Element   // 시그니처 그대로
    // isLockedSource(source) 면 맨 위에 UX_I3.pricingLockedNotice(화면 명세 i3-03 3절 문구, 기능 이름으로 시작)를 그린다. limit_reached 면 증분 1 한도 안내, nav 면 둘 다 없다
    // 가격 숫자를 그린 뒤 trackView(pricing_viewed { source }) 에 이어 잠금 source 일 때만 trackView(locked_pricing_viewed { source })
    // 저장 성공 뒤 track(preregister_submitted { plan, source }) 에 이어 잠금 source 일 때만 track(locked_preregister_submitted { plan, source }). 「다시 보내기」 성공도 같은 source

apps/web/components/consent-banner.tsx
  export const CONSENT_BANNER_HEIGHT_VAR = '--consent-banner-h'
  export function ConsentBanner(): JSX.Element | null                  // 시그니처 그대로
    // 루트 요소에 data-consent-banner(값 없음). position fixed, bottom 0.
    // 떠 있는 동안 document.documentElement 의 CONSENT_BANNER_HEIGHT_VAR 에 자기 높이(px)를 넣고 사라질 때 지운다

apps/web/components/site-footer.tsx
  export function footerOperatorKey(pathname: string): string | undefined
    // '/app/' -> UX_I3.appOperatorLink, '/pricing/' -> UX_I3.pricingOperatorLink('/app'·'/pricing' 처럼 끝 '/' 가 없어도 같다), 그 밖('/app/ingredients/' 포함) -> undefined
  export function SiteFooter(): JSX.Element | null
    // pathname 이 '/' 면 null. 링크 「개인정보 처리방침」·「운영자 정보」(/operator/). 「운영자 정보」 에 footerOperatorKey(pathname) 를 data-ux-key 로 단다
    // 바닥 링크 줄은 위 여백 8, 아래 여백 16. 배너 여백을 따로 갖지 않는다

apps/web/app/layout.tsx                                                // 바뀜: body 가 화면 루트. 마지막 자식이 SiteFooter, 그 뒤 ConsentBanner(fixed)
apps/web/app/globals.css
  // 바뀜: body { min-height: 100vh; min-height: 100dvh; box-sizing: border-box; display: flex; flex-direction: column;
  //               padding-bottom: var(--consent-banner-h, 0px) }   main { flex: 1 0 auto }
  // html { scroll-padding-bottom: calc(var(--consent-banner-h, 0px) + 16px) } 는 그대로
  // pb-consent 유틸리티와 그 쓰임(/app/·/pricing/ 본문)을 지운다
```

> 인수 시험이 쓰는 환경 값과 선택자(ADR-0002 와 같다):

```text
ACCEPTANCE_BASE_URL                 // 브라우저 인수 시험이 여는 주소. 없으면 test/acceptance/browser/** 는 건너뛴다
SDLC_SITE_URL                       // 인수 시험 앞 빌드에서 ACCEPTANCE_BASE_URL 과 같은 값
PREREGISTER_EMULATOR_HOST           // 127.0.0.1:8080
[data-consent-banner]               // 배너 루트. AC-006·007 이 getBoundingClientRect 로 잰다
[data-sdlc-consent=accept|reject]   // 배너 버튼
localStorage 'mcr.data.v1'          // 메뉴·재료 저장(ADR-0001). 브라우저 시험이 메뉴를 미리 넣을 때 쓴다
```

## 2. 이 task 가 세우는 것과 뒤 task 로 넘기는 것(S4a 계획)

지금 에픽 루트(2026-11-27, 증분 2 병합 뒤)에는 ADR-0002 6절 심볼이 모두 있다. `isLockedSource`·`parsePricingSource`·`LockedFeatures` 는 아직 스텁이다(증분 2 TASK-2 가 병합되지 않았다). 그래서 이 task 는 ADR-0003 이 새로 더한 것만 세운다.

| 심볼 | 이 task | 채우는 task |
|---|---|---|
| `lib/ux-keys.ts` `UX_I3` | 값까지 다 쓴다(상수라 스텁이 아니다). 두 구현 task 가 이 파일을 import 만 하게 미리 자리를 만든다 | 고치지 않는다 |
| `components/site-footer.tsx` `footerOperatorKey` | 시그니처만. 늘 `undefined` 를 돌려준다. `SiteFooter` 는 아직 부르지 않는다 | TASK-2 |
| `components/menu-row-summary.tsx` 의 `keys`·`overTarget` | 선택 인자를 타입에 더한다. 아직 그리기에 쓰지 않는다(지금 렌더가 그대로다) | TASK-2 |
| `lib/nav.ts`·`LockedFeatures`·`PricingScreen`·`MenuCostScreen` | 고치지 않는다(시그니처가 이미 있다) | TASK-1 |
| `lib/analytics.ts` `isSearchReferrer`·`preregister_submitted` 의 `source` | 고치지 않는다 | `source` 는 TASK-1, `isSearchReferrer` 는 TASK-2 |
| `globals.css`·`layout.tsx`·`consent-banner.tsx` | 고치지 않는다(`data-consent-banner` 는 이미 있다) | TASK-2 |

## 3. UX Key 레지스트리(원문 2절 표)

- 원본: Product `epics/menu-cost-ratio-calculator-i3/ux/keys.md`, git_blob `6a35be98d18d06f02d20fb7d16571d5a4805907e`

> | UXKEY | 화면 UX ID | 설명 |
> |---|---|---|
> | uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_group | UX-menu-cost-ratio-calculator-i3-02 | 잠금 버튼 묶음(메뉴 하나 이상일 때만) |
> | uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_history | UX-menu-cost-ratio-calculator-i3-02 | 단가 변동 이력 잠금 버튼(source history_locked) |
> | uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_print | UX-menu-cost-ratio-calculator-i3-02 | 인쇄용 원가표 잠금 버튼(source print_locked) |
> | uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_label | UX-menu-cost-ratio-calculator-i3-02 | 잠금 버튼 이름(둘) |
> | uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_badge | UX-menu-cost-ratio-calculator-i3-02 | 유료 예정 배지(둘) |
> | uxkey:ux.menu_cost_ratio_calculator_i3.02.locked_note | UX-menu-cost-ratio-calculator-i3-02 | 잠금 안내 한 줄 |
> | uxkey:ux.menu_cost_ratio_calculator_i3.02.operator_link | UX-menu-cost-ratio-calculator-i3-02 | 바닥 링크 줄의 운영자 정보 링크(/app/) |
> | uxkey:ux.menu_cost_ratio_calculator_i3.03.locked_notice | UX-menu-cost-ratio-calculator-i3-03 | 잠금 진입 안내(source history_locked·print_locked) |
> | uxkey:ux.menu_cost_ratio_calculator_i3.03.operator_link | UX-menu-cost-ratio-calculator-i3-03 | 바닥 링크 줄의 운영자 정보 링크(/pricing/) |

> 웹 코드에서는 요소의 `data-ux-key` 속성에 `uxkey:` 를 뗀 값을 단다. 여러 번 나오는 요소(잠금 버튼 이름, 배지)는 같은 Key 를 요소마다 단다.

## 4. ADR-0003 7절 CI 체크(원문 발췌)

- 원본: 같은 파일, git_blob `e9c6df8ed348093b14a8671de6117d27563be31b`

> - 필수 체크는 ADR-0001 7절의 CIC-0001~0004 그대로다. 명령은 입력 사본 `settings/local-gates.json` 의 `gates` 와 같다: `cd apps/web && npx eslint .`(CIC-0001), `cd apps/web && npx tsc --noEmit`(CIC-0002), `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`(CIC-0003), `cd apps/web && npm ci && npx next build`(CIC-0004). 단위 시험 게이트가 `test/acceptance/**` 를 빼므로 인수 시험은 필수 체크에 들지 않는다. `isSearchReferrer` 의 새 범위는 `test/acceptance` 밖의 단위 시험으로 두어 CIC-0003 이 돈다.
