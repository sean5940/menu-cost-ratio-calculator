# TASK-2 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. 화면 명세 02·03 의 상태별 명세·문구·UX Key 와 UXDR-0002·DESIGN.md 는 Source `brief.md` 4.2·4.3·4.5·4.6절에 있다.

## 1. ADR-0002 6절 시그니처

- 원본: Product `decisions/adr/0002-landing-page-locked-entry.md`, git_blob `f7de7f13eabb82b3405fdf27e97861703b063f11`
- 원문 전체 사본은 `context/TASK-0a.md` 1절이다(같은 blob). 이 task 가 채우는 것: `lib/nav.ts`(`isLockedSource`·`parsePricingSource`), `lib/analytics.ts` 의 `preregister_submitted` 매개변수 `source`, `components/locked-features.tsx`, `components/menu-cost-screen.tsx`, `components/pricing-screen.tsx`(와 하위 `components/pricing/`), `components/screen-hosts.tsx` 의 가격 안내 host.

## 2. ADR-0002 2절(이 task 해당 원문)

- 원본: 같은 파일, git_blob `f7de7f13eabb82b3405fdf27e97861703b063f11`

**잠금 버튼과 가격 안내 진입(REQ-003·004·005)**

> - `PricingSource` 를 `'limit_reached' | 'nav' | 'history_locked' | 'print_locked'` 로 넓힌다. `/pricing/` 페이지는 `?source` 를 `parsePricingSource` 로 읽고 넷 밖의 값이나 없는 값은 `nav` 다.
> - `MenuCostScreen` 은 저장소를 읽은 뒤(하이드레이션 뒤) 저장된 메뉴가 하나 이상이면 「메뉴 추가」 아래에 `LockedFeatures` 를 그린다. 0개면 그리지 않는다. 미리 렌더된 HTML(메뉴 0개 빈 상태)에는 잠금 버튼이 없다.
> - `locked_feature_viewed` 는 `MenuCostScreen` 이 마운트된 동안 잠금 묶음이 처음 그려졌을 때 한 번만 보낸다. `menu_count` 는 그때의 저장된 메뉴 수다. 같은 화면에서 메뉴를 더 저장하거나 편집기를 여닫아도 다시 보내지 않는다. 화면을 떠났다 돌아오면 다시 한 번 보낸다.
> - 잠금 버튼은 `href` 가 `ROUTES.pricing(source)` 인 링크다. 누르면 `locked_feature_clicked`(`feature` history·print)를 보낸 뒤 `navigator.push(ROUTES.pricing(LOCKED_SOURCE[feature]))` 를 부른다. 이력·인쇄 기능 자체는 만들지 않는다.
> - `PricingScreen` 은 `source` 가 잠금 값이면 맨 위에 진입 안내(`03.locked_notice`, 화면 명세 03 3절 문구)를 그린다. `limit_reached` 면 증분 1 의 한도 안내가 그 자리에 오고 `nav` 면 둘 다 없다.
> - `PricingScreen` 은 Firestore 쓰기가 성공한 뒤 `preregister_submitted` 를 `{ plan, source }` 로 보낸다. `source` 는 그 화면이 받은 `props.source` 이고 「다시 보내기」 로 성공해도 같은 값이다. Firestore 문서의 칸(`email`·`plan`·`createdAt`)과 `firestore.rules` 는 바꾸지 않는다. `source` 는 분석 이벤트에만 싣는다.

**판정용 보조 이벤트(이 task 는 둘)**

> - `locked_pricing_viewed`: `pricing_viewed` 를 `source` history_locked·print_locked 로 보낼 때 바로 뒤에 같은 `source` 로 보낸다(MET-01 분자, MET-02 분모).
> - `locked_preregister_submitted`: `preregister_submitted` 를 잠금 `source` 로 보낼 때 바로 뒤에 같은 `plan`·`source` 로 보낸다(MET-02 분자).

**동의**

> - 화면을 연 이벤트는 `trackView` 로 보낸다. 대상이 `page_view`·`pricing_viewed` 에 `landing_viewed`·`landing_search_viewed`·`locked_feature_viewed`·`locked_pricing_viewed` 를 더한 여섯이다. 동의가 아직 없으면 그 화면에서 이벤트 이름마다 한 건씩 보류하고(증분 1 은 화면에 한 건이었다) 그 화면에서 「통계 허용」 을 누르면 보류한 순서대로 한 번씩 보낸다. 거절하거나 화면을 떠나면 버린다.
> - 행동 이벤트(`landing_cta_clicked`·`locked_feature_clicked`·`preregister_submitted`·`locked_preregister_submitted`)는 보류하지 않는다.

(`trackView` 의 보류 규칙은 TASK-1 이 `lib/analytics.ts` 에 이미 채웠다. 이 task 는 그 함수를 부르기만 한다.)

**레이아웃과 동의 배너(REQ-007, UXDR-0002)**

> - 머리줄·탭·본문이 함께 쓰는 안쪽 틀(최대 폭 1080, 좌우 여백은 폭 960 이상 32, 그 아래 16)을 `components/page-frame.tsx` 하나로 둔다. 폭 960 이상에서 소개(7:5)·메뉴 원가(최대 680 + 320)·가격 안내(왼쪽 + 400)가 두 단이고 그 아래는 한 열이다. 값은 화면 명세 01·02·03 1절이다.
> - `/app/ingredients/` 는 이 증분의 화면 목록에 없다. 같은 머리줄·탭을 쓰므로 안쪽 틀만 적용하고 본문은 왼쪽 단(최대 680) 한 열로 둔다. 거래명세서 붙여넣기 묶음을 오른쪽 단으로 옮기는 일은 하지 않는다.
> - 레시피 줄은 화면 명세 02 대로 `92px minmax(0,1fr) 80px 44px` 격자이고 입력란에 `min-width: 0` 을 둔다.

(`PageFrame`·동의 배너·`globals.css` 토큰은 TASK-1 이 이미 채웠다. 이 task 는 메뉴 원가·재료 단가표·가격 안내가 그 틀을 쓰게 하고 두 단을 만든다.)

**증분 1 인수 시험에 미치는 영향**

> - `preregister_submitted` 의 매개변수에 `source` 가 필수 칸으로 더해진다(REQ-005 가 모든 진입에 싣게 했다). 증분 1 의 TC-menu-cost-ratio-calculator-008 은 이 이벤트를 `{ plan: 'yearly' }` 로 견주므로 통째 비교(`toEqual`)면 깨진다. 선택 칸으로 두어도 값이 실리면 같으므로 그 단언을 `{ plan: 'yearly', source: 'nav' }` 로 함께 고친다. S4a 가 이 수정을 `PricingScreen` 구현 task 보다 앞이나 같은 묶음의 QA task 로 둔다.
> - 메뉴가 하나 이상이고 동의가 accepted 인 `MenuCostScreen` 렌더(증분 1 TC-002·003·005·006)에는 `dataLayer` 에 `locked_feature_viewed` 가 한 건 더 쌓인다. 이름으로 골라 세는 단언은 그대로 통과한다. `dataLayer` 전체를 통째로 견주는 단언이 있으면 이름으로 고르게 고친다.
> - 6절의 다른 변경은 타입 합에 가지를 더하거나 선택 인자를 더하는 것이라 기존 호출과 반환 값이 그대로다.

(증분 1 TC-008 의 단언은 TASK-0d 가 진입 웨이브에서 이미 `{ plan: 'yearly', source: 'nav' }` 로 고쳤다. 그래서 이 task 전까지 그 시험은 red 이고 이 task 가 green 으로 만든다.)

화면 명세 02·03 1절의 폭 규칙(원문은 brief 에 없어 옮긴다. 원본 Product `epics/menu-cost-ratio-calculator-i2/ux/screens/UX-menu-cost-ratio-calculator-i2-02.md` git_blob `694ec6d5a1cd3ad99cf6652fec60248b8ba2f456`, `UX-menu-cost-ratio-calculator-i2-03.md` git_blob `a7e36fa9d669b0d9a240f1d9059f6bc7399caa13`):

> (02) 폭 1280: 머리줄·탭·본문이 같은 안쪽 틀(최대 폭 1080, 좌우 여백 32)을 써서 머리줄 이름과 본문의 왼쪽 기준선이 같다. 본문은 두 단이다. 왼쪽 단(최대 폭 680)에 목표 원가율 줄·메뉴 목록·편집기·「메뉴 추가」, 오른쪽 단(폭 320)의 남는 면에 잠금 버튼 묶음을 두고 스크롤해도 위에 붙어 보이게 한다. 저장된 메뉴가 없으면 오른쪽 단을 두지 않고 빈 상태 안내가 왼쪽 단(최대 폭 680)에 온다. 폭 960 미만은 그림처럼 한 열이고 잠금 버튼 묶음은 「메뉴 추가」 아래에 온다.
>
> (02) 폭 375: 편집기를 펼쳤을 때 레시피 줄의 열은 증분 1 그대로 `92px minmax(0,1fr) 80px 44px`(사이 8)이다. 본문 폭 343 에서 줄 안쪽이 317 이라 사용량 칸이 77 이 된다. 입력란은 `min-width: 0` 이라 재료 줄이 셋이어도 가로로 넘치지 않는다(AC-007).
>
> (03) 폭 1280: 머리줄과 본문이 같은 안쪽 틀(최대 폭 1080, 좌우 여백 32)을 써서 닫기 버튼·머리줄 이름과 본문의 왼쪽 기준선이 같다. 본문은 두 단이다. 왼쪽 단에 진입 안내·제목·유료 기능 셋, 오른쪽 단(폭 400)의 남는 면에 요금 주기·결제 안내·사전 등록 폼을 둔다. 폭 960 미만은 그림처럼 한 열이다.

## 3. analytics-spec 이 task 의 이벤트(원문)

- 원본: Product `epics/menu-cost-ratio-calculator-i2/analytics-spec.md`, git_blob `c588f2caccccbacd39207f7c9b2cf1ff8a0a8c4b`

> ### EVT-menu-cost-ratio-calculator-i2-01 메뉴 원가 화면에서 잠금 버튼 둘을 봤다
> instruments: MET-menu-cost-ratio-calculator-i2-01; event-name: locked_feature_viewed; trigger-path: /app/; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `menu_count` = 그때 저장된 메뉴 수(1 이상 정수).
> 세는 시점: 저장된 메뉴가 하나 이상인 메뉴 원가 화면에서 잠금 버튼 묶음이 처음 그려졌을 때 화면 하나에 한 번. 같은 화면에서 메뉴를 더 저장해도 다시 보내지 않는다. 메뉴가 0개면 보내지 않는다. 동의 전이면 보류했다가 그 화면에서 「통계 허용」 을 누를 때 한 번 보낸다. MET-01 의 분모(노출 이벤트)다.
>
> ### EVT-menu-cost-ratio-calculator-i2-02 가격 안내 화면에서 가격 숫자를 봤다
> instruments: MET-menu-cost-ratio-calculator-i2-01; event-name: pricing_viewed; trigger-path: /pricing/; trigger: load; conversion: false; collects: ga4_cookie
>
> 매개변수: `source` = `nav`(「유료 기능」 링크로 오거나 바로 들어옴) | `limit_reached`(11번째 메뉴 저장으로 옴) | `history_locked`(「단가 변동 이력」 버튼으로 옴) | `print_locked`(「인쇄용 원가표」 버튼으로 옴). 뒤 둘이 이 증분에서 더해진다.
> 세는 시점: 증분 1 과 같이 `/pricing/` 화면이 월·연 가격 숫자를 그린 뒤 화면 하나에 한 번. 동의 전이면 보류했다가 허용할 때 보낸다. `source` 가 잠금 값인 것이 MET-01 의 분자이고 그 집단은 EVT-03 이 이름으로 따로 센다. 스모크는 `/pricing/` 을 바로 열어 `source`=nav 로 한 번 일으킨다.
>
> ### EVT-menu-cost-ratio-calculator-i2-03 잠금 버튼으로 와서 가격 숫자를 봤다
> instruments: MET-menu-cost-ratio-calculator-i2-01, MET-menu-cost-ratio-calculator-i2-02; event-name: locked_pricing_viewed; trigger-path: /pricing/; trigger: flow; conversion: true; collects: ga4_cookie
>
> 매개변수: `source` = `history_locked` | `print_locked`.
> 세는 시점: EVT-02 를 잠금 `source` 로 보낼 때 바로 뒤에 한 번. `source` 가 nav·limit_reached 면 보내지 않는다. 보류 규칙은 EVT-02 와 같다. North Star(MET-01)의 분자이고 GA4 전환으로 표시한다. MET-02 의 분모이기도 하다.
>
> ### EVT-menu-cost-ratio-calculator-i2-04 잠금 버튼을 눌렀다
> instruments: MET-menu-cost-ratio-calculator-i2-01; event-name: locked_feature_clicked; trigger-path: /app/; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `feature` = `history`(「단가 변동 이력」) | `print`(「인쇄용 원가표」).
> 세는 시점: 잠금 버튼을 누른 순간 한 번, 가격 안내로 이동하기 전에. 어느 기능이 끄는지 보는 이벤트이고 MET-01 의 분자·분모로 세지 않는다.
>
> ### EVT-menu-cost-ratio-calculator-i2-05 유료 기능 출시 알림 사전 등록을 마쳤다
> instruments: MET-menu-cost-ratio-calculator-i2-02; event-name: preregister_submitted; trigger-path: /pricing/; trigger: flow; conversion: true; collects: preregister_email
>
> 매개변수: `plan` = `monthly` | `yearly`, `source` = 그 가격 안내 화면의 `pricing_viewed` 가 실은 값 그대로(nav·limit_reached·history_locked·print_locked). `source` 가 이 증분에서 더해진다. 이메일 값은 싣지 않는다(이메일은 Firestore `preregistrations` 에만 저장하고 그 문서에 `source` 는 넣지 않는다).
> 세는 시점: 증분 1 과 같이 Firestore 쓰기가 성공해 「등록되었습니다.」 가 보인 뒤 한 번. 「다시 보내기」 로 성공해도 처음 진입의 `source` 를 싣는다. 형식 오류·연결 실패·서버 실패 때는 보내지 않는다. `source` 가 잠금 값인 것이 MET-02 의 분자이고 그 집단은 EVT-06 이 이름으로 따로 센다. 증분 1 에서 건 전환 표시를 그대로 둔다.
>
> ### EVT-menu-cost-ratio-calculator-i2-06 잠금 버튼으로 와서 사전 등록을 마쳤다
> instruments: MET-menu-cost-ratio-calculator-i2-02; event-name: locked_preregister_submitted; trigger-path: /pricing/; trigger: flow; conversion: false; collects: preregister_email
>
> 매개변수: `plan` = `monthly` | `yearly`, `source` = `history_locked` | `print_locked`. 이메일 값은 싣지 않는다.
> 세는 시점: EVT-05 를 잠금 `source` 로 보낼 때 바로 뒤에 한 번. `source` 가 nav·limit_reached 면 보내지 않는다. MET-02 의 분자다.

## 4. 이 task 의 TC

- 원본: Product `epics/menu-cost-ratio-calculator-i2/test-plan.md`, git_blob `648f702e10ea4bd96f18f80efbeabe9c147e4566`
- TC-menu-cost-ratio-calculator-i2-003·004·005·007·008 원문은 `context/TASK-0d.md` 2절에, 증분 1 TC-menu-cost-ratio-calculator-008 의 고친 단언은 같은 문서 4절에 있다(같은 blob). 시험 파일은 `apps/web/test/acceptance/` 아래에 있고 QA 소유(TASK-0d)다. 이 task 는 시험 파일과 `apps/web/vitest.config.ts` 를 고치지 않는다.

## 5. 배포 명세

- 원본: Product `epics/menu-cost-ratio-calculator-i2/release.json`, git_blob `a92b5f3b9a6ebf12e3e62c1722f4bc85a7b849e1`
- 사본은 `context/TASK-1.md` 5절이다(같은 blob). 운영 빌드 명령은 `cd apps/web && npm ci && npx next build`, 산출물은 `apps/web/out`, 주소는 `https://menu-wonga.web.app` 이다. seo_static 은 `--no-faq` 로 돈다(Product `pipeline.yaml` 의 `release.seo_faq` 가 false).

## 6. 지금 저장소의 관련 코드(2026-11-25 에픽 루트)

- `apps/web/components/pricing-screen.tsx`: `PricingScreen` 이 `PricingView`(`components/pricing/pricing-view.tsx`)와 `PreregisterForm`(`components/pricing/preregister-form.tsx`)을 그린다. `preregister_submitted` 는 `PreregisterForm` 쪽에서 보낸다. `PricingFallback` 은 `/pricing/` 첫 HTML 용이고 지표를 보내지 않는다.
- `apps/web/components/screen-hosts.tsx`: `PricingHost` 가 `?source` 를 `limit_reached` 인지로만 가른다.
- `apps/web/components/menu-cost-screen.tsx`: 메뉴가 0개면 `EmptyState`, 아니면 목표 원가율·목록·「메뉴 추가」 를 `AppShell` 안에 그린다. `apps/web/components/app-shell.tsx` 와 `pricing-view.tsx` 가 지금 가운데 최대 폭 640(`max-w-shell`) 한 열이다.
- `apps/web/lib/nav.test.ts`·`apps/web/components/pricing-screen.test.tsx`·`menu-cost-screen.test.tsx`·`pricing-keys.test.ts`·`ux-keys.test.ts`: 엔지니어 소유 단위 시험이다. 바뀐 동작에 맞춰 이 task 가 함께 고친다.
