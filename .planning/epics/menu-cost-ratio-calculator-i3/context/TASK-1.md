# TASK-1 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. 화면 명세 02·03 의 상태별 명세·문구·UX Key 와 UXDR-0002·0003·DESIGN.md 는 Source `brief.md` 4.2·4.3·4.5·4.6·4.7절에 있다.

## 1. ADR-0003 6절 시그니처

- 원본: Product `decisions/adr/0003-locked-entry-banner-root.md`, git_blob `e9c6df8ed348093b14a8671de6117d27563be31b`
- 원문 전체 사본은 `context/TASK-0a.md` 1절이다(같은 blob). 이 task 가 채우는 것: `lib/nav.ts`(`isLockedSource`·`parsePricingSource`), `lib/analytics.ts` 의 `preregister_submitted` 매개변수 `source`, `components/locked-features.tsx`, `components/menu-cost-screen.tsx` 의 잠금 묶음과 `locked_feature_viewed`, `components/pricing-screen.tsx`(와 하위 `components/pricing/`), `components/screen-hosts.tsx` 의 가격 안내 host.
- ADR-0002 6절(이 task 가 따르는 `nav.ts`·`AnalyticsEvent` 원문)은 `.planning/epics/menu-cost-ratio-calculator-i2/context/TASK-0a.md` 1절(ADR-0002 git_blob `f7de7f13eabb82b3405fdf27e97861703b063f11`)이다. `preregister_submitted` 의 매개변수는 ADR-0002 6절대로 `{ plan: Plan; source: PricingSource }` 가 된다.

## 2. ADR-0003 2절(이 task 해당 원문)

- 원본: 같은 파일, git_blob `e9c6df8ed348093b14a8671de6117d27563be31b`

> **잠금 버튼과 가격 안내(REQ-001~003, AC-001~004)**
>
> - 경계와 동작은 ADR-0002 2절 「잠금 버튼과 가격 안내 진입」·「판정용 보조 이벤트」·「동의」 그대로다. 그 6절 시그니처 가운데 아직 코드에 없는 것은 그 시그니처대로 만든다. 이 문서 6절은 이번 증분에서 달라지는 것만 적는다.
> - `LockedFeatures` 의 Key 는 `ux.menu_cost_ratio_calculator_i3.02.locked_group`·`locked_history`·`locked_print`·`locked_label`·`locked_badge`·`locked_note` 다. `PricingScreen` 의 진입 안내는 `ux.menu_cost_ratio_calculator_i3.03.locked_notice` 다. 코드에 `_i2` 잠금 Key 가 이미 있으면 `_i3` 로 바꾼다. 잠금 요소는 배포된 적이 없어 운영 중인 Key 를 깨지 않는다.
> - 이벤트 순서: 잠금 버튼을 누르면 `locked_feature_clicked { feature }` → 이동 → 가격 숫자를 그린 뒤 `pricing_viewed { source }` → 잠금 `source` 일 때만 `locked_pricing_viewed { source }`. 사전 등록이 성공하면 `preregister_submitted { plan, source }` → 잠금 `source` 일 때만 `locked_preregister_submitted { plan, source }`. `source` 가 `nav`·`limit_reached` 면 두 `locked_*` 는 보내지 않는다(AC-004). 두 이벤트 모두 이메일을 싣지 않는다.
> - `isLockedSource` 가 잠금 이벤트를 보낼지의 유일한 분기다. `PricingScreen` 이 받은 `props.source` 를 「다시 보내기」 성공 때도 그대로 쓴다.
> - 증분 1 TC-menu-cost-ratio-calculator-008 은 `preregister_submitted` 를 `{ plan: 'yearly', source: 'nav' }` 로 견준다(ADR-0002 2절 「증분 1 인수 시험에 미치는 영향」). 이 증분의 `PricingScreen` 변경으로 green 이 되어야 한다. 응답 타입에 필수 칸을 새로 더하는 변경은 이번 증분에 없다. 매개변수 칸은 모두 ADR-0002 가 정한 그대로다(design-engineer-03).

ADR-0002 2절 「잠금 버튼과 가격 안내 진입」·「판정용 보조 이벤트」·「동의」 원문 사본은 `.planning/epics/menu-cost-ratio-calculator-i2/context/TASK-2.md` 2절이다(같은 ADR-0002 blob). 요지: `PricingSource` 넷 밖의 값이나 없는 값은 `nav`. `MenuCostScreen` 은 저장소를 읽은 뒤 메뉴가 하나 이상이면 묶음을 그리고 미리 렌더된 HTML(메뉴 0개)에는 잠금 버튼이 없다. `locked_feature_viewed` 는 마운트된 동안 처음 그려졌을 때 한 번이고 메뉴를 더 저장하거나 편집기를 여닫아도 다시 보내지 않는다. 화면 이벤트(`locked_feature_viewed`·`pricing_viewed`·`locked_pricing_viewed`)는 `trackView`, 행동 이벤트(`locked_feature_clicked`·`preregister_submitted`·`locked_preregister_submitted`)는 `track` 으로 보낸다. Firestore 문서 칸(`email`·`plan`·`createdAt`)과 `firestore.rules` 는 바꾸지 않는다.

## 3. analytics-spec 이 task 의 이벤트(원문)

- 원본: Product `epics/menu-cost-ratio-calculator-i3/analytics-spec.md`, git_blob `ddfd762af9a8feff711521f6f5b61f151365fc20`

> ### EVT-menu-cost-ratio-calculator-i3-01 메뉴 원가 화면에서 잠금 버튼 둘을 봤다
> instruments: MET-menu-cost-ratio-calculator-i3-01; event-name: locked_feature_viewed; trigger-path: /app/; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `menu_count` = 그때 저장된 메뉴 수(1 이상 정수).
> 세는 시점: 저장된 메뉴가 하나 이상인 메뉴 원가 화면에서 잠금 버튼 묶음이 처음 그려졌을 때 화면 하나에 한 번. 같은 화면에서 메뉴를 더 저장하거나 편집기를 여닫아도 다시 보내지 않고 화면을 떠났다 돌아오면 다시 한 번 보낸다. 메뉴가 0개면 보내지 않는다. 동의 전이면 보류했다가 그 화면에서 「통계 허용」 을 누를 때 한 번 보낸다. MET-01 의 분모(노출 이벤트)다.
>
> ### EVT-menu-cost-ratio-calculator-i3-02 잠금 버튼으로 와서 가격 숫자를 봤다
> instruments: MET-menu-cost-ratio-calculator-i3-01, MET-menu-cost-ratio-calculator-i3-02; event-name: locked_pricing_viewed; trigger-path: /pricing/; trigger: flow; conversion: true; collects: ga4_cookie
>
> 매개변수: `source` = `history_locked` | `print_locked`.
> 세는 시점: EVT-05 를 잠금 `source` 로 보낼 때 바로 뒤에 한 번. `source` 가 nav·limit_reached 면 보내지 않는다. 보류 규칙은 EVT-05 와 같다. North Star(MET-01)의 분자이고 GA4 전환으로 표시한다(증분 2 에서 건 표시 그대로). MET-02 의 분모이기도 하다. 가격 안내 주소를 잠금 `source` 로 바로 연 경우(새로고침, 주소 공유)에도 난다.
>
> ### EVT-menu-cost-ratio-calculator-i3-03 잠금 버튼을 눌렀다
> instruments: MET-menu-cost-ratio-calculator-i3-01; event-name: locked_feature_clicked; trigger-path: /app/; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `feature` = `history`(「단가 변동 이력」) | `print`(「인쇄용 원가표」).
> 세는 시점: 잠금 버튼을 누른 순간 한 번, 가격 안내로 이동하기 전에. 동의 전에 누른 것은 세지 않는다. 어느 기능이 끄는지 보는 이벤트이고 MET-01 의 분자·분모로 세지 않는다(hypothesis N절, 판정을 바꾸지 않는다).
>
> ### EVT-menu-cost-ratio-calculator-i3-04 잠금 버튼으로 와서 사전 등록을 마쳤다
> instruments: MET-menu-cost-ratio-calculator-i3-02; event-name: locked_preregister_submitted; trigger-path: /pricing/; trigger: flow; conversion: false; collects: preregister_email
>
> 매개변수: `plan` = `monthly` | `yearly`, `source` = `history_locked` | `print_locked`. 이메일 값은 싣지 않는다.
> 세는 시점: EVT-06 을 잠금 `source` 로 보낼 때 바로 뒤에 한 번. `source` 가 nav·limit_reached 면 보내지 않는다. MET-02 의 분자다.
>
> ### EVT-menu-cost-ratio-calculator-i3-05 가격 안내 화면에서 가격 숫자를 봤다
> instruments: MET-menu-cost-ratio-calculator-i3-01; event-name: pricing_viewed; trigger-path: /pricing/; trigger: load; conversion: false; collects: ga4_cookie
>
> 매개변수: `source` = `nav` | `limit_reached` | `history_locked` | `print_locked`.
> 세는 시점: `/pricing/` 화면이 월·연 가격 숫자를 그린 뒤 화면 하나에 한 번. 동의 전이면 보류했다가 허용할 때 보낸다. `source` 가 잠금 값인 것이 MET-01 의 분자 집단이고 EVT-02 가 그 집단을 이름으로 센다. 스모크는 `/pricing/` 을 바로 열어 `source`=nav 로 한 번 일으킨다.
>
> ### EVT-menu-cost-ratio-calculator-i3-06 유료 기능 출시 알림 사전 등록을 마쳤다
> instruments: MET-menu-cost-ratio-calculator-i3-02; event-name: preregister_submitted; trigger-path: /pricing/; trigger: flow; conversion: true; collects: preregister_email
>
> 매개변수: `plan` = `monthly` | `yearly`, `source` = 그 화면의 EVT-05 가 실은 값 그대로. 이메일 값은 싣지 않는다(이메일은 Firestore `preregistrations` 에만 저장하고 그 문서에 `source` 는 넣지 않는다).
> 세는 시점: Firestore 쓰기가 성공해 「등록되었습니다.」 가 보인 뒤 한 번. 「다시 보내기」 로 성공해도 처음 진입의 `source` 를 싣는다. 형식 오류·연결 실패·서버 실패 때는 보내지 않는다. `source` 가 잠금 값인 것이 MET-02 의 분자 집단이고 EVT-04 가 그 집단을 이름으로 센다. 증분 1 에서 건 전환 표시를 그대로 둔다.

같은 문서 2절 동의 규칙 요지: 화면을 연 이벤트(EVT-01·02·05)는 동의 전이면 그 화면에서 이벤트 이름마다 한 건만 보류하고, 행동 이벤트(EVT-03·04·06)는 보류하지 않는다. 이 보류는 지금 `lib/analytics.ts` 의 `trackView` 가 이미 한다.

## 4. 이 task 의 TC

- 원본: Product `epics/menu-cost-ratio-calculator-i3/test-plan.md`, git_blob `82b9b18e240727eab07a507f79d1f9332399c5cd`
- TC-menu-cost-ratio-calculator-i3-001·002·003·004 원문은 `context/TASK-0d.md` 2절에, 회귀 보존 원문은 같은 문서 4절에 있다(같은 blob). 시험 파일은 `apps/web/test/acceptance/tc-i3-001`~`004.test.tsx` 이고 QA 소유(TASK-0d)다. 이 task 는 시험 파일과 `apps/web/vitest.config.ts` 를 고치지 않는다.
- 증분 1 TC-menu-cost-ratio-calculator-008(`apps/web/test/acceptance/tc-008.test.tsx`)은 `preregister_submitted` 를 `{ plan: 'yearly', source: 'nav' }` 로 견주며 지금 red 다. 이 task 가 `source` 를 실어 green 으로 만든다(테스트 계획 5절).

## 5. 지금 저장소의 관련 코드(2026-11-27 에픽 루트)

- `apps/web/lib/nav.ts`: 타입·`LOCKED_SOURCE`·`ROUTES.pricing(source)` 는 있다. `isLockedSource`(늘 false)·`parsePricingSource`(늘 'nav')가 스텁이다.
- `apps/web/lib/analytics.ts`: `AnalyticsEvent` 에 `locked_*` 넷이 있다. `preregister_submitted` 의 매개변수가 아직 `{ plan: Plan }` 이다.
- `apps/web/components/locked-features.tsx`: 빈 `<div />` 를 돌려주는 스텁이다.
- `apps/web/components/menu-cost-screen.tsx`: 메뉴가 0개면 `EmptyState`, 아니면 목표 원가율·목록·「메뉴 추가」 를 `AppShell` 안에 그린다. 잠금 묶음이 없다.
- `apps/web/components/pricing-screen.tsx`: `pricing_viewed` 만 `trackView` 로 보낸다. `PricingView` 에 `source` 를 넘기고 한도 안내는 그쪽이 그린다. `PreregisterForm` 은 `source` 를 받지 않고 `preregister_submitted` 를 `{ plan }` 으로 보낸다(`components/pricing/preregister-form.tsx`).
- `apps/web/components/screen-hosts.tsx`: `PricingHost` 가 `?source` 를 `limit_reached` 인지로만 가른다.
- `apps/web/lib/ux-keys.ts`: TASK-0a 가 `UX_I3` 를 값까지 썼다. 이 task 는 import 만 한다.
- 엔지니어 소유 단위 시험 `apps/web/lib/nav.test.ts`·`components/pricing-screen.test.tsx`·`components/menu-cost-screen.test.tsx`·`components/pricing-keys.test.ts`·`components/ux-keys.test.ts` 는 바뀐 동작에 맞춰 이 task 가 함께 고친다.
