<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: active
epic-key: menu-cost-ratio-calculator-i2
task-id: TASK-2
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i2/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 잠금 버튼과 가격 안내 잠금 진입, 사전 등록 이벤트의 source, 세 화면의 넓은 폭 두 단(통합 흐름)

## 판정 요약

- 만드는 것: 메뉴 원가 화면의 「단가 변동 이력」·「인쇄용 원가표」 잠금 링크 묶음, 가격 안내 맨 위의 잠금 진입 안내, `preregister_submitted` 의 `source` 와 잠금 보조 이벤트, `source` 네 값 파서. 메뉴 원가·재료 단가표·가격 안내가 `PageFrame` 을 쓰고 폭 960 이상에서 메뉴 원가(680 + 320)와 가격 안내(왼쪽 + 400)가 두 단이 된다. 코드는 5개 batch 로 나눈다. 단위 시험이 붙는 batch 는 1·2·3·4 이고 batch 5 는 인수 시험과 화면 찍기로 본다.
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다. 아래 여섯은 brief 에 원문이 없어 가장 관습적인 값으로 정했다. 틀리면 batch 5 와 batch 2 에서 고친다.
  1. 잠금 링크의 `locked_feature_clicked`·`push` 는 일반 왼쪽 클릭에서만 한다. 수정키·가운데 클릭(새 탭)은 브라우저에 맡기고 이벤트도 보내지 않는다. 근거: 화면 명세 02 는 「누른 순간」 만 말하고, 소개 화면의 `startClick`(`landing-screen.tsx`)이 같은 방식이다.
  2. 레시피 줄 격자 `92px minmax(0,1fr) 80px 44px` 의 열 배정은 화면 명세 02 의 산술(줄 안쪽 317 에서 사용량 칸 77)을 따라 `재료 92 / 사용량 1fr / 로스율 80 / 삭제 44` 로 한다. 지금 코드는 flex 이고 재료 칸이 늘어나는 쪽이라 재료 이름 칸이 111 에서 92 로 줄어든다. 명세가 "증분 1 그대로" 라고 적었지만 코드와 다르다. 글자가 잘려 읽기 어렵다고 보이면 사람이 정한다.
  3. 폭 960 이상에서 탭 둘은 늘어나지 않고 글자 폭에 `px-6` 만 둔다(`wide:flex-none wide:px-6`). 왼쪽 정렬이다. DESIGN.md·화면 명세에 탭의 넓은 폭 모양이 없다.
  4. 두 단 사이 간격은 16 이다. 1016(1080 - 좌우 32씩)에 680 + 320 이 딱 들어가는 값이다. DESIGN.md 「묶음 사이 12」 와 다르지만 12 면 두 단이 넘친다.
  5. 폭 토큰은 `globals.css` 에 더하지 않고 Tailwind 임의 값(`minmax(0,680px)`·`320px`·`25rem`)을 쓴다. `--breakpoint-wide`·`--container-frame` 이 이미 있다. 그래서 `globals.css` 는 바꾸지 않는다.
  6. `ingredients-screen.tsx` 는 고치지 않는다. 안쪽 틀·왼쪽 최대 680 한 열은 `AppShell` 이 `aside` 가 없을 때의 기본 모양으로 처리한다. task 범위 2절 목록에 이 파일이 있지만 편집이 필요 없다.
- 남은 위험:
  - V7 의 「메뉴가 있을 때 메뉴 원가 두 단」 은 `web_shot.py` 로 못 찍는다. 이 래퍼는 저장소를 채우는 옵션이 없고 `/app/` 은 메뉴 0개 빈 상태로 열린다. 워커는 저장 값을 넣어 두 폭을 찍는 임시 playwright 스크립트를 `/tmp` 에 두고(repo 안에 두지 않는다) 돌려 PR 에 적는다. 이것이 막히면 V7 의 이 항목은 미확인으로 PR 본문에 남긴다.
  - task N절이 받아들인 위험: `locked_feature_viewed` 가 실제로 본 사람보다 많이 센다, 폰에서 메뉴가 많으면 잠금 묶음이 아래로 밀린다. 고치지 않는다.
  - 다크 모드와 키보드만으로 도는 흐름(Tab → 잠금 링크 → 가격 안내 → 폼)은 자동 TC 가 없다. V7 화면 찍기 때 한 번 보고 PR 에 적는다.
  - graphify 를 못 써서 호출자 수는 Grep 으로 셌다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 이 task 는 새 화면을 만들지 않는다. 잠금 링크는 이미 있는 `/pricing/` 라우트로 `navigator.push` 한다. 컨테이너 대안(모달·바텀시트·같은 화면 안 펼침)은 배제한다. 근거: ADR-0002 2절이 `ROUTES.pricing(source)` 링크와 `navigator.push` 로 정했고, UXDR-0001 이 가격 안내를 "쌓고(push) 닫으면 돌아오는(pop)" 라우트 화면으로 정했다. 정적 export 라 `?source=` 만 달라지는 같은 라우트가 쓰기 쉽다. 시안 헤더의 닫기(X) 모양은 근거로 쓰지 않았다.
- A2: TASK-0m 이 만든 스텁(`isLockedSource`·`parsePricingSource`·`LockedFeatures`)과 `LockedSource`·`LockedFeature`·`LOCKED_SOURCE`·`AnalyticsEvent` 의 잠금 이벤트 타입은 이미 있다. 이 task 는 스텁 본문을 채운다. 스텁에 붙은 `eslint-disable ... 스텁` 줄은 채우면서 지운다.
- A3: TASK-1 이 `trackView`(이름별 보류), `PageFrame`, 동의 배너(`data-consent-banner`, `--consent-banner-h`), `globals.css` 의 `html scroll-padding-bottom`·`body padding-bottom` 을 채웠다. 이 task 는 부르기만 한다. `pb-consent`(`AppShell`·`PricingView` 바깥 div)는 그대로 둔다. `body` 여백과 겹쳐 여백이 늘 뿐이고 TC-i2-008 은 겹침만 본다.
- A4: 보내는 이벤트 이름·매개변수는 context/TASK-2.md 3절(EVT-01~06)이 정본이다. 화면을 연 이벤트(`locked_feature_viewed`·`pricing_viewed`·`locked_pricing_viewed`)는 `trackView`, 행동 이벤트(`locked_feature_clicked`·`preregister_submitted`·`locked_preregister_submitted`)는 `track` 으로 보낸다. 이메일 값은 어떤 이벤트에도 싣지 않는다. 측정 ID 는 코드에 적지 않는다.
- A5: Firestore 문서(`email`·`plan`·`createdAt`)와 `firestore.rules` 는 바꾸지 않는다. `source` 는 분석 이벤트에만 싣는다.
- A6: `PreregisterForm` 에 필수 prop `source: PricingSource` 를 더한다. 호출자는 `PricingScreen` 과 `PricingFallback` 둘뿐이고 둘 다 같은 batch(4)에서 고친다. `PricingFallback` 은 `source="nav"` 를 넘기고 지표를 보내지 않는다.
- A7: 새 시험은 엔지니어 소유 단위 시험(`apps/web/lib/`·`apps/web/components/` 아래)에만 둔다. `apps/web/test/**`(QA 소유)에서는 `seed`·`dom`·`i2-dom`·`fake-navigator` 같은 보조 모듈을 import 만 한다. 고치지 않는다.
- A8: 분석 이벤트를 보낼지 가르는 판정은 원칙적으로 시험 대상이 아니다(`test-conventions.md`). 그래도 task V3 (다)가 "다시 나가지 않는다" 를 명시하므로 V3 가 지목한 케이스만 쓴다. 인수 시험이 이미 보는 양성 경로(잠금 source 로 보내진다)는 되풀이하지 않는다.

### 인수 시험이 구현에 거는 조건 (읽은 결과, QA 소유라 고치지 않는다)

| 시험 | 구현이 맞출 것 |
|---|---|
| TC-i2-003 (`tc-i2-003.test.tsx`) | 메뉴 둘이면 `i2.02.locked_group` 이 문서에 1개이고 `aria-label` 이 「유료 예정 기능」이다. 그 안에 `locked_history`·`locked_print` 가 각 1개다. `locked_label` 이 정확히 2개이고 순서는 「단가 변동 이력」, 「인쇄용 원가표」다. 두 버튼 각각 안에 `locked_badge` 가 1개(「유료 예정」)이고 `svg[aria-hidden="true"]` 가 정확히 1개다(자물쇠 하나, 다른 아이콘 없음). `locked_note` 가 문서 전체에 1개이고 글은 「아직 준비 중인 기능입니다. 누르면 가격과 출시 알림 신청을 봅니다.」다. `01.menu_row` 는 2개 그대로다. `locked_feature_viewed` 가 1건이고 매개변수는 `{ menu_count: 2 }` 뿐이다. 메뉴 0개면 묶음 Key 셋이 모두 0개이고 이벤트도 0건이다. 동의는 `accepted` 로 시드된다. |
| TC-i2-004 (`tc-i2-004.test.tsx`) | `locked_history` 의 `href` 가 정확히 `/pricing/?source=history_locked`, `locked_print` 가 `/pricing/?source=print_locked` 다. 클릭하면 `nav.push` 가 그 주소로 1번 불리고 `locked_feature_clicked` 가 `{ feature }` 한 건이다. 받은 주소를 `parsePricingSource` 로 읽으면 `history_locked`·`print_locked` 가 나온다. `PricingScreen` 은 `i2.03.locked_notice` 글이 「단가 변동 이력은 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.」(print 는 「인쇄용 원가표는 ...」)와 같고 `03.limit_notice` 는 없다. 이벤트 순서는 `locked_feature_clicked` → `pricing_viewed` → `locked_pricing_viewed` 이고 `pricing_viewed` 매개변수는 `{ source }`, `locked_pricing_viewed` 도 `{ source }` 다. 글에 월 `3,900원`·연 `39,000원` 이 이미 있다(증분 1 그대로). |
| TC-i2-005 (`tc-i2-005.test.tsx`) | `print_locked` 로 연 구독 등록 성공 뒤 `preregister_submitted` 가 `{ plan: 'yearly', source: 'print_locked' }`, 바로 이어 `locked_preregister_submitted` 가 같은 매개변수로 1건씩이다. 두 이벤트의 키 집합은 `['plan','source']` 뿐이고 `dataLayer` 글에 이메일이 없다. Firestore 문서 키는 `['createdAt','email','plan']` 그대로다. `nav` 로 월 구독 등록하면 `{ plan: 'monthly', source: 'nav' }` 이고 `locked_preregister_submitted` 는 0건이다. |
| TC-008 증분 1 (`tc-008.test.tsx`) | `nav` 로 연 구독 등록 뒤 `preregister_submitted` 가 `{ plan: 'yearly', source: 'nav' }` 다. 형식 오류·연결 끊김 때는 이 이벤트가 0건이다. 지금은 `source` 가 없어 red 이고 batch 4 가 green 으로 만든다. |
| TC-i2-007 (`browser/tc-i2-007.test.ts`) | 저장 값(메뉴 1개·레시피 줄 셋)으로 `/`·`/app/`·`/pricing/?source=history_locked` 를 폭 375·1280 으로 열어 `scrollWidth <= innerWidth` 다. `/app/` 은 `i2.02.locked_group` 1개이고 메뉴 줄을 펼치면 `01.line_ingredient` 가 3개다. 가격 안내는 `i2.03.locked_notice` 1개, `03.preregister_submit` 1개다. 첫 HTML 이 `PricingFallback`(`nav`)이라 notice 는 하이드레이션 뒤에 나타난다. |
| TC-i2-008 (`browser/tc-i2-008.test.ts`) | 폭 375·높이 667, 배너(`[data-consent-banner]`)가 떠 있다. `/app/` 의 `locked_history`·`locked_print`, `/pricing/?source=history_locked` 의 `03.preregister_submit` 을 `scrollIntoView({block:'end'})` 와 문서 끝 스크롤로 들였을 때 배너와 겹침 0, `bottom <= banner.top` 이다. `html scroll-padding-bottom` 이 받치므로 요소에 `scroll-margin` 을 따로 두지 않는다. |

## 2. 영향 파일

3·4번 단계의 qmd 색인은 문서 0건이라 쓰지 못했고, 아래 경로는 모두 Read·Grep(단일 디렉토리)으로 실재를 확인했다. 그래서 출처는 모두 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/nav.ts` | 수정 | `isLockedSource`·`parsePricingSource` 스텁을 채우고 스텁 eslint 주석 두 줄을 지운다 | read |
| `apps/web/lib/nav.test.ts` | 수정 | V3 (가)(나): 파서 네 값·밖의 값·대소문자와 `isLockedSource` | read |
| `apps/web/lib/analytics.ts` | 수정 | `preregister_submitted` 매개변수에 `source: PricingSource` 한 칸. `trackView`·`isSearchReferrer` 는 그대로 | read |
| `apps/web/components/icons.tsx` | 수정 | `LockIcon`(선 아이콘 한 세트, 20px, `currentColor`, 기본 `aria-hidden`)을 더한다 | read |
| `apps/web/components/locked-features.tsx` | 수정 | 스텁 `<div />` 를 잠금 묶음 본문으로 채운다. Key 여섯·`locked_feature_clicked`·push | read |
| `apps/web/components/menu-cost-screen.tsx` | 수정 | 메뉴 1개 이상이면 `LockedFeatures`, 마운트 동안 `locked_feature_viewed` 한 번, 넓은 폭에서 `aside` 로 옮김 | read |
| `apps/web/components/menu-cost-screen.test.tsx` | 수정 | V3 (다): 더 저장·편집기 여닫기·다시 마운트 | read |
| `apps/web/components/ux-keys.test.ts` | 수정 | `locked-features.tsx` 의 i2 Key 여섯과 화면 명세 02 문구 정적 검사를 더한다 | read |
| `apps/web/components/screen-hosts.tsx` | 수정 | `PricingHost` 가 `parsePricingSource` 로 `?source` 를 읽는다 | read |
| `apps/web/components/pricing/pricing-view.tsx` | 수정 | 잠금 진입 안내(`i2.03.locked_notice`), `PageFrame` 머리줄·본문, 폭 960 이상 두 단(왼쪽 + 400) | read |
| `apps/web/components/pricing/preregister-form.tsx` | 수정 | `source` prop, `preregister_submitted` 의 `source`, 잠금이면 `locked_preregister_submitted` | read |
| `apps/web/components/pricing-screen.tsx` | 수정 | 잠금이면 `pricing_viewed` 뒤에 `locked_pricing_viewed`, `PreregisterForm` 에 `source` 전달, `PricingFallback` 은 `nav` | read |
| `apps/web/components/pricing-screen.test.tsx` | 수정 | V3 (라): 진입 안내 조건부 렌더, 다시 보내기·한도 진입의 이벤트 | read |
| `apps/web/components/pricing-keys.test.ts` | 수정 | `locked_notice` Key 와 두 안내 문구 정적 검사를 더한다 | read |
| `apps/web/components/app-shell.tsx` | 수정 | 머리줄·탭·본문이 `PageFrame` 을 쓴다. `aside` prop 으로 폭 960 이상 두 단(680 + 320, 붙박이 오른쪽) | read |
| `apps/web/components/menu-cost/menu-editor.tsx` | 수정 | 레시피 줄·머리를 `92px minmax(0,1fr) 80px 44px` 격자로, 입력란 `min-w-0` | read |

**손대지 말 것** (읽기만 한다. 아래 파일은 어느 batch 의 포함 파일에도 없다)

| 파일 | 이유 |
|---|---|
| `apps/web/components/ingredients-screen.tsx` | `AppShell` 기본 모양(`aside` 없음)이 안쪽 틀·왼쪽 최대 680 한 열이라 편집이 필요 없다. 거래명세서 붙여넣기 묶음은 오른쪽 단으로 옮기지 않는다(ADR-0002). 호출자 2곳(`screen="02"`)이 회귀하지 않는지 시험이 본다 |
| `apps/web/components/page-frame.tsx`·`consent-banner.tsx`·`landing-screen.tsx`·`site-footer.tsx`·`menu-row-summary.tsx` | TASK-1 이 채웠다. TC-i2-001·002·006·009 를 green 으로 유지한다 |
| `apps/web/app/globals.css` | 폭 토큰은 임의 값으로 쓰고 색 토큰은 TASK-1 이 맞췄다. 바꾸지 않는다 |
| `apps/web/app/**/page.tsx` | 페이지 메타는 TASK-1 소관이다. `/pricing/` 첫 HTML 의 `PricingFallback`(지표를 보내지 않고 h1 하나)을 유지한다 |
| `apps/web/lib/preregister.ts`·`store.ts`·`firestore.rules` | 문서 키 셋과 규칙을 바꾸지 않는다(TC-005, V8) |
| `apps/web/test/**`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` | QA·인프라 소유다(V9) |
| 증분 1 UX Key(`ux.menu_cost_ratio_calculator.0N.*`) | 바꾸지 않는다. i2 Key 는 `ux.menu_cost_ratio_calculator_i2.*` 접두로 새로 단다 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 가격 안내 source 파서와 잠금 판정(화면 파일 없음) | `apps/web/lib/nav.ts`, `apps/web/lib/nav.test.ts` | `gate_verify.sh --only apps/web/lib/nav.test.ts`. 새 시험 파일: `nav.test.ts`(경계값·null 빈값 종류. 파서의 밖의 값) |
| 2 | 메뉴 원가의 잠금 링크 묶음과 노출 이벤트(화면 파일 있음: `locked-features.tsx`, `menu-cost-screen.tsx`) | `apps/web/components/icons.tsx`, `apps/web/components/locked-features.tsx`, `apps/web/components/menu-cost-screen.tsx`, `apps/web/components/menu-cost-screen.test.tsx`, `apps/web/components/ux-keys.test.ts` | `--only apps/web/components/menu-cost-screen.test.tsx`, `--only apps/web/components/ux-keys.test.ts`. 인수 시험 TC-i2-003 이 이 batch 에서 green 이 된다. 새 시험 파일: `menu-cost-screen.test.tsx`(화면 동작 판정: 한 번만 보내기) |
| 3 | 가격 안내 잠금 진입 안내와 source 읽기(화면 파일 있음: `pricing-view.tsx`) | `apps/web/components/screen-hosts.tsx`, `apps/web/components/pricing/pricing-view.tsx`, `apps/web/components/pricing-screen.test.tsx`, `apps/web/components/pricing-keys.test.ts` | `--only apps/web/components/pricing-screen.test.tsx`, `--only apps/web/components/pricing-keys.test.ts`. 새 시험 파일: `pricing-screen.test.tsx`(화면 동작 판정: 조건부 렌더 게이트) |
| 4 | 가격 안내·사전 등록 이벤트의 source(화면 파일 있음: `preregister-form.tsx`, 보이는 변화 없음) | `apps/web/lib/analytics.ts`, `apps/web/components/pricing-screen.tsx`, `apps/web/components/pricing/preregister-form.tsx`, `apps/web/components/pricing-screen.test.tsx` | `--only apps/web/components/pricing-screen.test.tsx`. 인수 시험 TC-i2-004·005 와 증분 1 TC-008 이 이 batch 에서 green 이 된다. 새 시험 파일: `pricing-screen.test.tsx`(판정 순서: 다시 보내기의 source) |
| 5 | 세 화면 PageFrame 두 단 배치(화면 파일 있음: 네 파일 모두) | `apps/web/components/app-shell.tsx`, `apps/web/components/menu-cost-screen.tsx`, `apps/web/components/locked-features.tsx`, `apps/web/components/pricing/pricing-view.tsx`, `apps/web/components/menu-cost/menu-editor.tsx` | 인수 시험 TC-i2-007·008 green, 단위 전체, `npx eslint .`, `npx tsc --noEmit`, 운영 빌드 + `seo_static`, `ui_lint`, `web_shot`(V4~V7) |

커밋 순서는 1 → 2 → 3 → 4 → 5 다. batch 4 는 `pricing-screen.test.tsx` 를 batch 3 에 이어 다시 고친다.

### batch 별 구현 메모

**batch 1 — `nav.ts`**
```ts
const PRICING_SOURCES: readonly PricingSource[] = ['limit_reached', 'nav', 'history_locked', 'print_locked'];
export function isLockedSource(source: PricingSource): source is LockedSource {
  return source === 'history_locked' || source === 'print_locked';
}
export function parsePricingSource(value: string | null | undefined): PricingSource {
  return PRICING_SOURCES.find((source) => source === value) ?? 'nav';
}
```
`nav.test.ts` 에 새 `describe('가격 안내 source 읽기')` 를 더한다. 케이스: 네 값은 그대로(`test.each`), `null`·`undefined`·`''`·`'unknown'`·`'Nav'`·`'HISTORY_LOCKED'`·`' print_locked'` 는 `nav`. `isLockedSource` 는 네 값에 대해 `history_locked`·`print_locked` 만 `true`.

**batch 2 — `LockedFeatures`**
- `LockIcon`: 기존 `LineIcon`(`aria-hidden` 자동)에 몸통 `<rect x="5" y="11" width="14" height="9" rx="2" />` 와 고리 `<path d="M8 11V8a4 4 0 0 1 8 0v3" />`. 링크 안에는 이 아이콘 하나만 둔다(TC-i2-003).
- 묶음 뼈대:
  - 바깥 `<section data-ux-key="ux.menu_cost_ratio_calculator_i2.02.locked_group" aria-label="유료 예정 기능" className="flex flex-col gap-3 border-t border-hairline pt-4">`.
  - 링크 두 개는 `FEATURES` 배열(`feature`·`key`·`name`)을 돌려 그린다. Key 리터럴은 이 파일에 전체 값으로 적는다(V8: `02.locked_history`·`02.locked_print` 는 이 파일에만 있다).
  - 링크: `<a href={ROUTES.pricing(LOCKED_SOURCE[feature])} data-ux-key={key} onClick={open(feature)} className="flex min-h-12 items-center gap-3 rounded-control border border-line bg-surface px-4 text-body font-semibold text-ink">`. 안은 `<LockIcon className="shrink-0 text-muted" />`, `<span data-ux-key="…locked_label" className="min-w-0 flex-1 break-keep">이름</span>`, `<span data-ux-key="…locked_badge" className="shrink-0 rounded-badge bg-canvas px-2 text-badge font-bold text-muted">유료 예정</span>`.
  - 아래에 `<p data-ux-key="…locked_note" className="text-sm break-keep text-muted">아직 준비 중인 기능입니다. 누르면 가격과 출시 알림 신청을 봅니다.</p>`.
- 클릭: 같은 파일에 `isPlainClick` 을 지역 함수로 둔다(`app-shell.tsx`·`landing-screen.tsx` 도 지역 사본을 쓴다. 이번에 공용으로 뽑지 않는다). 일반 클릭이면 `preventDefault` → `track({ name: 'locked_feature_clicked', params: { feature } })` → `props.navigator.push(ROUTES.pricing(LOCKED_SOURCE[feature]))`.
- 색은 주 행동 색을 쓰지 않는다(`bg-primary`·`text-primary` 금지). 아이콘은 `text-muted`, 글은 `text-ink`.
- `MenuCostScreen`: 메뉴 1개 이상 분기의 「메뉴 추가」 버튼 뒤(`addingNew` 와 무관하게)에 `<LockedFeatures navigator={props.navigator} />` 를 둔다. 이 batch 에서는 좁은 폭 모양(한 열) 그대로다. 마운트 동안 한 번 보내는 효과:
```ts
const lockedViewSent = useRef(false);
const menuCount = data.menus.length;
useEffect(() => {
  if (menuCount === 0 || lockedViewSent.current) return;
  lockedViewSent.current = true;
  trackView({ name: 'locked_feature_viewed', params: { menu_count: menuCount } });
}, [menuCount]);
```
  첫 렌더(서버·하이드레이션)는 메뉴 0개라 `0` 에서는 보내지 않고, 저장소를 읽어 1 이상이 되는 첫 시점에 한 번 보낸다. 메뉴 0개 상태에서 첫 메뉴를 저장해 1 이 되는 경우도 그때 한 번이다. `menu-cost-screen.tsx` 에는 `02.locked_*` Key 를 적지 않는다.
- `ux-keys.test.ts`: `locked-features.tsx` 를 읽는 새 `describe` 를 더한다. i2 Key 여섯(`02.locked_group`·`locked_history`·`locked_print`·`locked_label`·`locked_badge`·`locked_note`) 리터럴 존재, 문구 다섯(「단가 변동 이력」·「인쇄용 원가표」·「유료 예정」·「아직 준비 중인 기능입니다. 누르면 가격과 출시 알림 신청을 봅니다.」·`aria-label` 「유료 예정 기능」). 기존 `0[12]` 정규식 시험은 `_i2.` 접두를 잡지 않으므로 그대로 둔다.
- `menu-cost-screen.test.tsx` 새 케이스(동의 `accepted` 시드, `eventsOf('locked_feature_viewed')` 로 센다):
  1. 메뉴가 하나 있을 때 메뉴를 하나 더 저장해도 `locked_feature_viewed` 는 한 건 그대로다.
  2. 메뉴 줄의 편집기를 열고 닫아도 `locked_feature_viewed` 는 한 건 그대로다.
  3. 메뉴가 없는 빈 상태에서 첫 메뉴를 저장하면 그때 `menu_count` 1 로 한 건 나간다.
  4. 화면을 닫았다가 다시 열면 `locked_feature_viewed` 가 한 번 더 나간다.

**batch 3 — 가격 안내 진입 안내**
- `PricingHost`: `const source: PricingSource = parsePricingSource(useSearchParams().get('source'));` 로 바꾸고 `import` 를 맞춘다.
- `PricingView`: 문구는 소스에 문장 통째로 적는다(조사를 코드로 고르지 않는다. `pricing-keys.test.ts` 가 문장 리터럴을 찾는다).
```ts
const LOCKED_NOTICE: Record<LockedSource, string> = {
  history_locked: '단가 변동 이력은 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.',
  print_locked: '인쇄용 원가표는 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.',
};
```
  `source === 'limit_reached'` 면 한도 안내만, `isLockedSource(source)` 면 `<p data-ux-key="ux.menu_cost_ratio_calculator_i2.03.locked_notice" ...><LockIcon className="mt-0.5 shrink-0 text-muted" />{LOCKED_NOTICE[source]}</p>` 만, `nav` 면 둘 다 없다. 두 안내는 같은 자리(제목 위)이고 함께 나오지 않는다. 모양은 한도 안내와 같다(`rounded-group border border-line bg-surface px-4 py-3`, 아이콘이 있어 `flex items-start gap-2`). 시험은 `textOf` 로 글을 견주므로 아이콘 옆 글자를 별도 요소로 쪼개도 합친 글이 같아야 한다.
- `pricing-screen.test.tsx` 의 `describe('한도 안내')` 옆에 `describe('잠금 진입 안내')` 를 더한다. 케이스: (a) `history_locked` 면 `i2.03.locked_notice` 글이 단가 변동 이력 문장이고 `03.limit_notice` 는 없다. (b) `print_locked` 도 같다(인쇄 문장). (c) `limit_reached` 면 `03.limit_notice` 만 있고 `i2.03.locked_notice` 는 없다. (d) `nav` 면 둘 다 없다. 기존 한도 안내 두 케이스는 (c)(d)와 겹치므로 (c)(d)는 기존 케이스에 `locked_notice` 부재 단언을 더하는 방식으로 합친다.
- `pricing-keys.test.ts`: i2 Key `ux.menu_cost_ratio_calculator_i2.03.locked_notice` 리터럴과 두 문장 존재를 `pricing-view.tsx` 에서 본다. 기존 `03` 정규식 시험은 `_i2.` 를 잡지 않는다.

**batch 4 — 이벤트**
- `analytics.ts`: `{ name: 'preregister_submitted'; params: { plan: Plan; source: PricingSource } }` 한 줄만 고친다.
- `PricingScreen` 효과:
```ts
trackView({ name: 'pricing_viewed', params: { source } });
if (isLockedSource(source)) trackView({ name: 'locked_pricing_viewed', params: { source } });
```
  `viewed` ref 로 한 번만 보내는 기존 구조를 유지한다. 동의 전이면 `trackView` 가 이름마다 한 건씩 보류하고 허용할 때 넣은 순서대로 보낸다(TASK-1 소관).
- `PreregisterForm`: `props` 에서 `const { source } = props` 로 꺼내 `submit` 안에서 쓴다. 성공 분기에서 `track({ name: 'preregister_submitted', params: { plan, source } })` 뒤에 `if (isLockedSource(source)) track({ name: 'locked_preregister_submitted', params: { plan, source } })`, 그다음 `setStatus('done')`. 실패·형식 오류 분기는 건드리지 않는다. 「다시 보내기」 는 같은 `submit` 이라 같은 `source` 가 실린다.
- `PricingScreen` 은 `<PreregisterForm source={source} ... />`, `PricingFallback` 은 `<PreregisterForm source="nav" ... />`.
- `pricing-screen.test.tsx` 새 케이스(`fakeClient` 로 저장소 대체, 동의 `accepted` 시드):
  1. 잠금 source 로 온 첫 전송이 실패한 뒤 「다시 보내기」 로 성공하면 `preregister_submitted` 와 `locked_preregister_submitted` 가 처음 진입의 source 로 한 번씩 나간다.
  2. `limit_reached` 로 온 사전 등록이 성공해도 `locked_preregister_submitted` 는 나가지 않고 `preregister_submitted` 는 `source: 'limit_reached'` 를 싣는다.

**batch 5 — 두 단 배치**
- `AppShell`: 시그니처에 `aside?: ReactNode` 를 더한다.
  - 바깥: `<div className="flex min-h-dvh w-full flex-col pb-consent">`(`mx-auto max-w-shell` 은 뺀다. 폭 제한은 `PageFrame` 이 한다).
  - 머리줄: `<header className="border-b border-hairline"><PageFrame className="flex h-13 items-center justify-between">…</PageFrame></header>`. 내용은 그대로.
  - 탭: `<PageFrame as="nav" className="flex h-11.5">`. `tabClass` 끝에 `wide:flex-none wide:px-6` 를 더한다. 좁은 폭은 지금처럼 `flex-1` 이다.
  - 본문: `<PageFrame as="main" className="grid grid-cols-1 gap-3 py-4 wide:grid-cols-[minmax(0,680px)_320px] wide:gap-4">` 안에 왼쪽 `<div className="flex min-w-0 flex-col gap-3">{children}</div>` 와, `aside` 가 있을 때만 `<aside className="wide:sticky wide:top-4 wide:self-start">{aside}</aside>`. `aside` 가 없으면 `wide:grid-cols-[minmax(0,680px)]` 로 바꿔 왼쪽 한 열을 최대 680 으로 둔다(재료 단가표, 메뉴 0개 빈 상태). 좁은 폭에서 `aside` 는 왼쪽 열 아래에 온다.
- `MenuCostScreen`: 잠금 묶음을 children 에서 빼 `aside={data.menus.length > 0 ? <LockedFeatures navigator={props.navigator} /> : undefined}` 로 넘긴다. 빈 상태 분기에는 `aside` 를 넘기지 않는다. 효과(한 번 보내기)는 그대로 둔다.
- `LockedFeatures`: 바깥 section 클래스에 `wide:border-t-0 wide:pt-0` 를 더한다(오른쪽 단에서는 구분선이 필요 없다).
- `PricingView`:
  - 머리줄: `<header className="border-b border-hairline"><PageFrame className="flex h-13 items-center gap-1">…</PageFrame></header>`(닫기 버튼·이름은 그대로).
  - 본문: `<PageFrame as="main" className="grid grid-cols-1 gap-3 py-4 wide:grid-cols-[minmax(0,1fr)_25rem] wide:gap-8">` 안에 왼쪽 `<div className="flex min-w-0 flex-col gap-3">`(안내·`h1`·기능 셋)와 오른쪽 `<div className="min-w-0">{children}</div>`(폼). `h1` 은 하나만 둔다. 좁은 폭은 한 열이라 순서가 지금과 같다.
- `MenuEditor`: 머리 줄과 각 레시피 줄 컨테이너를 `grid grid-cols-[92px_minmax(0,1fr)_80px_44px] items-center gap-2` 로 바꾼다. 각 칸은 `min-w-0`. 재료 칸(select)은 `w-full min-w-0`, 사용량·로스율 칸은 `flex min-w-0 items-center gap-1` 안에 입력란(`min-w-0`, 이미 `controlClass` 에 있다)과 단위 글자. 지금 `w-21`·`w-15`·`flex-1` 고정 폭 클래스는 걷는다. 오류 문구 줄(`lossError`)은 격자 밖 같은 `li` 안에 그대로 둔다. 기존 Key·`aria-labelledby`·삭제 버튼 `size-11` 은 바꾸지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | integration | `build:acceptance` 뒤 에뮬레이터로 `test:acceptance`. TC-i2-003·004·005(`tc-i2-00N.test.tsx`)와 증분 1 `tc-008.test.tsx`. 1절 표의 Key·문구·이벤트 순서를 단언한다 | V1: `npm --prefix apps/web run build:acceptance` 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 가 종료 코드 0 이다. TC-menu-cost-ratio-calculator-i2-003·004(widget), TC-menu-cost-ratio-calculator-i2-005·007·008(integration), 증분 1 TC-menu-cost-ratio-calculator-008(고친 단언 `{ plan: 'yearly', source: 'nav' }`)이 green 이고 건너뛴 시험이 없다. |
| V1 | 5 | integration | 같은 실행의 브라우저 시험 TC-i2-007(폭 375·1280 가로 넘침 없음)·TC-i2-008(폭 375 배너와 주 버튼 겹침 0). `ACCEPTANCE_BASE_URL=http://127.0.0.1:5005` 가 있어야 건너뛰지 않는다 | V1: `npm --prefix apps/web run build:acceptance` 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 가 종료 코드 0 이다. TC-menu-cost-ratio-calculator-i2-003·004(widget), TC-menu-cost-ratio-calculator-i2-005·007·008(integration), 증분 1 TC-menu-cost-ratio-calculator-008(고친 단언 `{ plan: 'yearly', source: 'nav' }`)이 green 이고 건너뛴 시험이 없다. |
| V2 | 5 | integration | 같은 실행에서 TC-i2-001·002·006·009 와 증분 1 TC-001~007 이 green. 새 두 단 배치가 소개·편집기·붙여넣기·한도 안내·가격 안내 닫기를 깨지 않는지 본다 | V2: 같은 실행에서 TASK-1 의 TC-menu-cost-ratio-calculator-i2-001·002·006·009 와 증분 1 TC-menu-cost-ratio-calculator-001~007 이 모두 green 이다(회귀). |
| V3 | 1 | unit | `lib/nav.test.ts`: `parsePricingSource` 네 값 그대로, `null`·`undefined`·`''`·`'unknown'`·`'Nav'`·`'HISTORY_LOCKED'` 는 `nav`. `isLockedSource` 는 `history_locked`·`print_locked` 에만 참 | V3: 단위 시험에 다음 단언이 있고 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다(unit). (가) `parsePricingSource` 가 `limit_reached`·`nav`·`history_locked`·`print_locked` 를 그대로 돌려주고 `null`·`undefined`·빈 문자열·모르는 값·대소문자가 다른 값에 `nav` 를 돌려준다. (나) `isLockedSource` 가 잠금 둘에만 참이다. (다) `MenuCostScreen` 에서 메뉴를 하나 더 저장하거나 편집기를 여닫아도 `locked_feature_viewed` 가 다시 나가지 않는다. (라) `PricingScreen` 이 `source` limit_reached 면 한도 안내만, 잠금 값이면 진입 안내만, nav 면 둘 다 그리지 않는다. |
| V3 | 3 | widget | (다) batch 2 의 `menu-cost-screen.test.tsx`: 메뉴 하나를 시드하고 다른 메뉴 저장, 편집기 열고 닫기 뒤 `eventsOf('locked_feature_viewed')` 가 1건. 빈 상태에서 첫 저장 시 `menu_count: 1` 한 건. 다시 마운트하면 한 번 더. (라) batch 3 의 `pricing-screen.test.tsx`: `PricingScreen` 을 `history_locked`·`print_locked`·`limit_reached`·`nav` 로 그려 `i2.03.locked_notice`·`03.limit_notice` 유무와 글을 단언 | V3: 단위 시험에 다음 단언이 있고 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다(unit). (가) `parsePricingSource` 가 `limit_reached`·`nav`·`history_locked`·`print_locked` 를 그대로 돌려주고 `null`·`undefined`·빈 문자열·모르는 값·대소문자가 다른 값에 `nav` 를 돌려준다. (나) `isLockedSource` 가 잠금 둘에만 참이다. (다) `MenuCostScreen` 에서 메뉴를 하나 더 저장하거나 편집기를 여닫아도 `locked_feature_viewed` 가 다시 나가지 않는다. (라) `PricingScreen` 이 `source` limit_reached 면 한도 안내만, 잠금 값이면 진입 안내만, nav 면 둘 다 그리지 않는다. |
| V4 | 5 | static | `cd apps/web && npm ci && npx next build`, `npx eslint .`, `npx tsc --noEmit` 종료 코드 0. batch 마다 eslint·tsc 는 돌린다 | V4: `cd apps/web && npm ci && npx next build`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit` 가 모두 종료 코드 0 이다(static). |
| V5 | 5 | static | 운영 빌드(`out`) 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --no-faq` 찾은 것 0건 | V5: V4 의 운영 빌드에 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --no-faq` 를 돌리면 찾은 것이 0건이다(static). |
| V6 | 5 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0. `raw_color`·`caps_label`·`arrow_suffix`·`vague_cta` 와 색 이탈을 본다 | V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(static). |
| V7 | 5 | static | `python3 ~/.ai-config/scripts/ultra/web_shot.py --out .shots/TASK-2 / /app/ '/pricing/?source=history_locked'` 로 두 폭을 찍어 넘침 수치를 읽고 PR 에 적는다. 메뉴가 있는 `/app/` 두 단은 임시 스크립트(`/tmp`)로 따로 찍는다. 넘침·배너 겹침의 기계 판정은 V1 batch 5 행(TC-i2-007·008)이 받는다 | V7: `web_shot.py` 로 `/`·`/app/`·`/pricing/?source=history_locked` 를 폭 375·1280 에서 찍어 PR 에 적는다(static). 볼 것: 두 폭 모두 가로 넘침이 없다. 폭 1280 에서 머리줄 이름과 본문의 왼쪽 기준선이 같고 메뉴 원가(메뉴가 있을 때)·가격 안내가 두 단이다. 잠금 버튼이 주 행동 색을 쓰지 않는다. 동의 배너가 주 버튼을 가리지 않는다. 견주는 글은 brief 4.2·4.3·4.5절과 context/TASK-2.md 2절의 폭 규칙이다. |
| V8 | 5 | static | `apps/web/components/` 에서 Grep 으로 `02.locked_history`·`02.locked_print` 를 찾아 시험 파일(`*.test.*`)을 뺀 결과가 `locked-features.tsx` 한 파일뿐이다(batch 2 에서 한 번 보고 batch 5 가 `menu-cost-screen.tsx` 를 다시 고친 뒤 한 번 더). 마지막 batch 뒤 `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 에 `firestore.rules` 가 없다 | V8: `apps/web/components/` 에서 Grep 으로 `02.locked_history` 와 `02.locked_print` 를 찾으면 시험 파일을 빼고 `locked-features.tsx` 한 파일에만 있다(메뉴 줄마다 되풀이하지 않는다). `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과에 `firestore.rules` 가 없다(문서 칸과 규칙을 바꾸지 않는다. TC-005 가 문서 키 셋을 관측한다, static). | V8: `apps/web/components/` 에서 Grep 으로 `02.locked_history` 와 `02.locked_print` 를 찾으면 시험 파일을 빼고 `locked-features.tsx` 한 파일에만 있다(메뉴 줄마다 되풀이하지 않는다). `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과에 `firestore.rules` 가 없다(문서 칸과 규칙을 바꾸지 않는다. TC-005 가 문서 키 셋을 관측한다, static). |
| V9 | 5 | static | `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과에 `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다. 새 시험은 모두 `lib/`·`components/` 아래다 | V9: `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과에 `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(static). |

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 fan-in.
  - graphify skip 사유: graphify MCP 가 이 worktree 에서 연결 실패(`CONNECTION_CLOSED`)했다. 대신 `apps/web` 에서 Grep(`!node_modules`) 으로 호출자를 셌다. `AppShell` 호출자 2곳(`menu-cost-screen.tsx`, `ingredients-screen.tsx` 의 두 곳 `screen="02"`)을 대조군으로 같은 Grep 이 실제 호출을 잡는 것을 확인했다.
  - `AppShell`: 호출자 파일 2개. `aside` 는 선택 prop 이라 `ingredients-screen.tsx` 호출은 수정 없이 그대로 컴파일된다. 위험은 모양(안쪽 틀로 폭이 바뀜)뿐이고 `ingredients-screen.test.tsx`·TC-001~007 이 본다.
  - `PricingView`: 호출자 2곳(`PricingScreen`, `PricingFallback`), 시그니처 그대로. `PreregisterForm`: 호출자 2곳, 필수 prop 을 더하지만 batch 4 에서 두 호출을 함께 고친다. `MenuEditor`: 호출자 1곳, Key·props 그대로. `preregister_submitted` `track` 호출은 `preregister-form.tsx` 한 곳이다.
  - `parsePricingSource`·`isLockedSource`: 지금 시험 밖 호출자가 0이다(스텁 단계). batch 1 에서 시험이, batch 3·4 에서 `screen-hosts.tsx`·`pricing-view.tsx`·`pricing-screen.tsx`·`preregister-form.tsx` 가 처음 부른다. 모두 5 이하라 batch 분할 이상의 호환성 전략이 필요 없다.
- 리스크: 레시피 줄 격자가 재료 select 를 111 에서 92 로 줄이고 사용량 입력란이 약 49 가 된다(375 폭). 가로 넘침은 `min-w-0` 로 막지만 긴 재료 이름·네 자리 사용량이 입력란 안에서 잘려 보일 수 있다. 대응: TC-i2-007 이 넘침을 본다. 읽기 어려우면 6절에 적고 사람이 열 배정(판정 요약 2)을 다시 정한다.
- 리스크: 첫 HTML 은 `PricingFallback`(`nav`)이라 잠금 진입 안내는 하이드레이션 뒤에 나타난다. 잠금 링크로 들어오면 안내가 한 박자 늦게 뜬다. 대응: 첫 HTML 을 `?source` 로 바꿀 수 없는 정적 export 의 한계다. TC-i2-007 은 이를 기다린다. `/pricing/` 의 h1 하나·지표 없음은 유지한다.
- 리스크: `aside` 의 `sticky` 는 왼쪽 열이 길 때만 보인다. 대응: V7 임시 스크립트에서 메뉴 여러 개로 스크롤해 붙어 보이는지 본다.
- 리스크: 비일반 클릭(새 탭)에는 `locked_feature_clicked` 가 안 나가 클릭 수가 조금 모자란다. 대응: 판정 요약 1 에 적었다. 소개 화면 `landing_cta_clicked` 와 같은 방식이라 지표 간 비교가 어긋나지 않는다.
- 대응: batch 마다 단위 시험·`eslint`·`tsc` 를 돌린다. 인수 시험용 빌드 뒤에 단위 시험만 돌리면 `lib/build-output.test.ts` 가 주소 불일치로 실패하므로 게이트는 운영 빌드 줄부터 다시 돌린다(task N절).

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
| 1 | V3 (가)(나) 충족 · unit apps/web/lib/nav.test.ts (V3 (다)(라)는 batch 2·3 몫이라 이 batch 에서는 대상 밖). `gate_verify.sh --only apps/web/lib/nav.test.ts` green, 전체 게이트(next build·eslint·tsc·vitest) green | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). export 시그니처·타입은 스텁 그대로이고 본문만 채웠다. Grep 으로 `apps/web` 호출자를 세면 시험 밖 0, 인수 시험 `tc-i2-004.test.tsx` 1곳이 `parsePricingSource` 를 읽는다 | 스텁(항상 `false`·`nav`)이 든 상태에서 새 시험이 5건 red(잠금 둘의 `isLockedSource` 2건, 그대로 돌려줄 `parsePricingSource` 3건)였고 본문을 채우자 green | - 테스트: apps/web/lib/nav.test.ts ← V3 — 케이스 3개(`it.each` 전개 15건) / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V3 (가)(나)·결함 종류 대응. 대소문자·앞 공백 값은 정확히 일치할 때만 읽는 경계라 `nav` 쪽 한 케이스에 묶었다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 (다) 충족 · widget apps/web/components/menu-cost-screen.test.tsx (매핑 표는 V3 행 batch 3 에 적었지만 시나리오 칸이 batch 2 시험을 지목해 이 batch 에서 돌렸다). `gate_verify.sh --only menu-cost-screen.test.tsx --only ux-keys.test.ts` green, 인수 시험 TC-i2-003 도 `--only apps/web/test/acceptance/tc-i2-003.test.tsx` 로 green(V1 의 에뮬레이터 전체 실행은 batch 4·5 몫이라 돌리지 않았다). 전체 게이트(next build·eslint·tsc·vitest) green. V8 중간 확인: `apps/web/components/` 에서 `02.locked_history`·`02.locked_print` 는 시험 파일을 빼면 `locked-features.tsx` 한 파일에만 있다(batch 5 뒤 다시 본다). `ui_lint.py apps/web` 종료 0 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 바꾼 export 는 새 함수 `LockIcon` 추가뿐이고 `LockedFeatures` 시그니처는 스텁 그대로다. 호출자는 이 batch 가 만든 `menu-cost-screen.tsx` 한 곳이다 | 변이 넷을 하나씩 넣어 모두 red 를 봤다. 한 번 보내기 표지 확인을 빼면 1번(새 메뉴 저장) red, 표지 확인을 빼고 효과를 매 렌더 돌리면 1·2번 red, 효과를 마운트 한 번만 돌리면 3번(첫 메뉴 저장) red, 표지를 모듈 전역으로 옮기면 4번(다시 열기)을 포함해 4건 red. `ux-keys.test.ts` 는 `locked_note` Key 를 `locked_notes` 로 바꾸자 1건 red. 모두 되돌리고 green | - 테스트: apps/web/components/menu-cost-screen.test.tsx ← V3 (다) — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4<br>- 테스트: apps/web/components/ux-keys.test.ts ← 화면 명세 02 Key·문구 정적 검사(구현 메모가 지정, 결함 종류 밖) — 케이스 2개(`test.each` 전개 11건)<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3 (다)·화면 동작 대응. 편집기 여닫기 케이스가 잡는 매 렌더 전송 변이는 새 메뉴 저장 케이스도 잡는다. V3 (다)가 이 조작을 따로 지목해 남겼다. 이벤트 전송 판정은 원래 시험 대상 밖이지만 1절 A8 대로 V3 가 지목한 케이스만 썼다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 (라) 충족 · widget apps/web/components/pricing-screen.test.tsx. `gate_verify.sh --only pricing-screen.test.tsx --only pricing-keys.test.ts` green, 전체 게이트(next build·eslint·tsc·vitest) green. V3 (다)는 batch 2 행에 적었다. 인수 시험 TC-i2-004 는 이벤트 단언이 batch 4 몫이라 이 batch 에서 돌리지 않았다. `ui_lint.py apps/web` 종료 0. `web_shot.py` 로 `/pricing/?source=history_locked`·`limit_reached` 를 375·1280·375 다크로 찍어 넘침 0·`scrollY` 0·콘솔 오류 0(`.shots/TASK-2-batch3/`). 1280 은 아직 한 열이고 두 단은 batch 5 몫이다 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 바꾼 export 가 없다. `PricingView`·`PricingHost` 시그니처 그대로이고 새 상수 `LOCKED_NOTICE` 는 파일 안에만 있다 | 변이 넷을 하나씩 넣어 모두 red 를 봤다. 잠금 안내 조건을 `false` 로 바꾸면 잠금 케이스 2건 red, `true` 로 바꾸면 한도·nav 케이스 2건 red, 두 문장을 맞바꾸면 잠금 케이스 2건 red. `pricing-keys.test.ts` 는 Key 를 `locked_notices` 로, 단가 변동 이력 문장 끝 마침표를 지우자 2건 red. 모두 되돌리고 green | - 테스트: apps/web/components/pricing-screen.test.tsx ← V3 (라) — 케이스 3개(새 `test.each` 전개 2건, 기존 한도 안내 두 케이스에 잠금 안내 부재 단언을 더함) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3<br>- 테스트: apps/web/components/pricing-keys.test.ts ← 화면 명세 03 잠금 진입 안내 Key·문구 정적 검사(구현 메모가 지정, 결함 종류 밖) — 케이스 2개(`test.each` 전개 2건)<br>- 테스트 이름: 제목 5개 대조, 기존 두 제목 「한도 안내가 보인다」·「한도 안내가 없다」 → 「한도 안내만 보이고 잠금 진입 안내는 없다」·「한도 안내도 잠금 진입 안내도 없다」<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V3 (라)·화면 동작 대응. 구현 메모대로 (c)(d)는 기존 한도 안내 케이스에 합쳤다. 잠금 두 값은 문장이 달라 한 `test.each` 로 묶었다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 (batch 4 행) 미확인 · integration 미실행 — 이 워커는 Firestore 에뮬레이터를 띄울 수 없다(래퍼에 에뮬레이터 실행이 없고 npm·firebase 직접 호출은 거부된다). 래퍼 `--only` 로 돌린 결과: TC-i2-004 green, TC-i2-005·TC-008 은 `clearEmulatorData` 가 `127.0.0.1:8080` 연결 거부로 단언 전에 실패했다(코드 단언 실패 아님). 에뮬레이터를 쓰는 `test:acceptance` 실행은 메인 또는 batch 5 가 돌려야 한다. `gate_verify.sh --only pricing-screen.test.tsx --only tc-i2-004.test.tsx` green, 전체 게이트(next build·eslint·tsc·vitest) green | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 바꾼 export 는 `PreregisterForm` 필수 prop `source` 추가와 `AnalyticsEvent` 의 `preregister_submitted` 매개변수 한 칸이다. Grep(`!node_modules`, 빌드 산출물 제외)으로 `PreregisterForm` 호출자 2곳(`pricing-screen.tsx` 의 `PricingScreen`·`PricingFallback`)을 모두 이 batch 에서 고쳤다. `preregister_submitted` 를 보내는 곳은 `preregister-form.tsx` 한 곳이다 | 변이 넷을 하나씩 넣어 모두 red 를 봤다. 잠금 판정을 `source !== 'nav'` 로 넓히면 한도 진입 케이스 red, 잠금 진입에서 잠금 등록 이벤트를 빼면 다시 보내기 케이스 red, 등록 이벤트에서 `source` 를 빼면 두 케이스 red, `locked_pricing_viewed` 를 끄면 인수 시험 TC-i2-004 red. 모두 되돌리고 green | - 테스트: apps/web/components/pricing-screen.test.tsx ← V1 (TC-i2-005 가 보는 등록 이벤트 매개변수를 다시 보내기·한도 진입으로 넓힘) — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 1<br>- 테스트 이름: 제목 2개 대조, 「한 번 실패한 뒤」 → 「실패한 뒤」(군더더기 한 어절)<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 구현 메모 batch 4 가 지정했다. 분석 이벤트 전송 판정은 `test-conventions.md` 「쓰지 않는 것」 대상이지만 승인된 구현 메모가 두 케이스를 지정해 따랐다. 인수 시험이 보지 않는 두 경로(실패 뒤 다시 보내기의 `source`, `limit_reached` 를 잠금으로 세는 변이)만 남겼다. 부정 단언(잠금 등록 이벤트 0건)은 첫 케이스가 양성 짝이다<br>- 주석 문체: 새 주석 0줄. 제목 2개에서 직역·의인화·자리 0건 |
| 5 | | | | |

## N. Notes

- 착수 지점: 2603d48
- 5개 batch 는 책임 단위다. 1 파서, 2 잠금 묶음과 노출 이벤트, 3 가격 안내 진입 안내, 4 이벤트 `source`, 5 두 단 배치. 화면에 보이는 첫 변화는 batch 2 부터다. batch 3 은 가격 안내를 `?source=history_locked` 로 열면 안내가 보인다. batch 4 는 보이는 변화가 없고 이벤트 매개변수만 바뀐다.
- 화면 파일 여부(편집 경계): batch 1 은 없음. batch 2 는 `locked-features.tsx`·`menu-cost-screen.tsx`(아이콘 `icons.tsx` 포함). batch 3 은 `pricing-view.tsx`. batch 4 는 `preregister-form.tsx`·`pricing-screen.tsx`(보이는 변화 없음). batch 5 는 `app-shell.tsx`·`menu-cost-screen.tsx`·`locked-features.tsx`·`pricing-view.tsx`·`menu-editor.tsx`.
- 화면 명세 대조: 02 의 구분선·세로 두 링크·높이 48·surface/line/ink·배지·안내 한 줄은 batch 2, 오른쪽 단 320 붙박이는 batch 5. 03 의 진입 안내는 batch 3, 오른쪽 단 400 은 batch 5. 다르게 가는 곳은 판정 요약의 여섯 항목이다.
- 동의 배너 규칙(본문 아래 여백, `scroll-padding-bottom`, 높이 166 미만)은 TASK-1 이 채웠다. 이 task 는 TC-i2-008 로만 본다.
