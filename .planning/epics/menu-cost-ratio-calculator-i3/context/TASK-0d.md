# TASK-0d 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. ADR-0003 6절 시그니처는 `context/TASK-0a.md` 1절, UX Key 레지스트리는 같은 문서 3절이다.

## 1. 테스트 계획 머리말과 1절 범위·전략(원문)

- 원본: Product `epics/menu-cost-ratio-calculator-i3/test-plan.md`, git_blob `82b9b18e240727eab07a507f79d1f9332399c5cd`

> Key 줄임 표기: `02.locked_group` 처럼 화면 번호로 시작하는 Key 는 이 증분의 `ux.menu_cost_ratio_calculator_i3.02.locked_group` 이다. 「증분 2」 를 앞에 붙인 Key(증분 2 `01.cta_bottom`)는 `ux.menu_cost_ratio_calculator_i2.01.cta_bottom`, 「증분 1」 을 앞에 붙인 Key(증분 1 `03.email_input`)는 `ux.menu_cost_ratio_calculator.03.email_input` 이다. 요소는 `[data-ux-key="<uxkey: 를 뗀 값>"]` 으로 찾는다.

> - 모든 TC 는 자동 시험이다. device_manual 은 없다(design-engineer-14). 레이아웃(가로 넘침, 배너와 버튼의 세로 겹침, 바닥 여백)은 ADR-0002 가 정한 Chromium 인수 시험으로 재고, 문구·화면 이동·이벤트는 jsdom 렌더로 본다.
> - widget(TC-001·002): 화면 컴포넌트(`MenuCostScreen`·`PricingScreen`)를 jsdom 에서 렌더한다. 화면 이동은 `AppNavigator` 가짜의 `push` 인자와 링크의 `href` 로 관측한다. 이벤트는 `window.dataLayer` 에 쌓인 `['event', <이름>, <매개변수>]` 를 이름으로 골라 센다.
> - integration·Firestore(TC-003·004): 사전 등록을 Firestore 에뮬레이터(`demo-menu-cost-ratio-calculator`)에 실제로 쓴다. ADR-0001 6절 `createFirestorePreregisterClient({ emulatorHost })` 를 `PricingScreen` 의 `client` 로 넘긴다.
> - integration·브라우저(TC-005·006·007): `ACCEPTANCE_BASE_URL`(Hosting 에뮬레이터가 내보내는 `apps/web/out`)을 Chromium 으로 연다. 요소의 자리는 `getBoundingClientRect()`, 넘침은 `document.documentElement.scrollWidth` 와 `window.innerWidth` 로 잰다. 배너는 `[data-consent-banner]`, 배너 버튼은 `[data-sdlc-consent=accept|reject]` 로 찾는다(ADR-0003 6절).
> - 지표 이벤트를 보는 TC 는 따로 적지 않으면 `localStorage` `mcr.consent.v1` 을 `accepted` 로 두고 시작한다(spec 2절 머리말: 이벤트 관측 AC 는 동의한 상태가 전제다). 전제의 데이터는 ADR-0001 6절 `saveData`(`localStorage` 키 `mcr.data.v1`)로 넣는다.
> - 브라우저 TC 는 이벤트를 관측하지 않는다. 이벤트는 모두 jsdom TC 가 본다(증분 2 와 같다).
> - 이벤트가 나가지 않음을 보는 단언(TC-001 의 메뉴 0개, TC-004)은 같은 시험 안에서 나가야 할 때 실제로 나가는 대조 경우를 함께 둔다. 아무 이벤트도 보내지 않는 구현이 「나가지 않는다」 를 통과하지 못하게 하려는 것이다.
> - 순수 함수(`isSearchReferrer` 의 좁힌 판정 범위, `footerOperatorKey`, `parsePricingSource`, `isLockedSource`)의 경계값 단위 시험은 S4b 워커가 `test/acceptance` 밖에 두어 CIC-0003 으로 돌리고 이 계획의 TC 로 세지 않는다(ADR-0003 7절). 이 계획은 AC 관측에 필요한 만큼만 부른다.

## 2. TC 원문(2절 전체)

- 원본: 같은 파일, git_blob `82b9b18e240727eab07a507f79d1f9332399c5cd`

> ### TC-menu-cost-ratio-calculator-i3-001 저장된 메뉴가 있을 때만 잠금 버튼 둘이 자물쇠·「유료 예정」 과 함께 보이고 노출 이벤트가 menu_count 로 한 번 나간다
> verifies: AC-menu-cost-ratio-calculator-i3-001; oracle: widget; observes: EVT-menu-cost-ratio-calculator-i3-01
>
> - 전제: (가) 재료 원두(1000 g, 30000원)·우유(1000 ml, 2500원), 메뉴 둘 「카페라테」 4500원(원두 20 g 0%, 우유 200 ml 10%)·「아메리카노」 3500원(원두 20 g 0%). (나) 같은 재료에 메뉴 0개. 둘 다 동의 accepted. `AppNavigator` 가짜.
> - 동작: (가) 의 저장소로 `MenuCostScreen` 을 렌더한다. 컴포넌트를 내리고 저장소와 `dataLayer` 를 비운 뒤 (나) 의 저장소로 다시 렌더한다.
> - 관측 결과: (가) `02.locked_group` 이 하나이고 `aria-label` 이 「유료 예정 기능」 이다. 그 안에 `02.locked_history` 와 `02.locked_print` 가 하나씩 있고 앞의 `02.locked_label` 은 「단가 변동 이력」, 뒤의 것은 「인쇄용 원가표」 다. 두 버튼 각각에 `02.locked_badge` 「유료 예정」 과 `aria-hidden="true"` 인 자물쇠 아이콘(svg)이 하나씩 있다. `02.locked_note` 에 「아직 준비 중인 기능입니다. 누르면 가격과 출시 알림 신청을 봅니다.」 가 보인다. 메뉴 줄(증분 1 `01.menu_row`)은 둘이고 잠금 버튼은 줄 안에 되풀이되지 않는다(`02.locked_history` 가 문서 전체에 하나). `dataLayer` 에 `locked_feature_viewed` 가 `{ menu_count: 2 }` 로 정확히 한 건 있다. (나) `02.locked_group`·`02.locked_history`·`02.locked_print` 가 없고 `locked_feature_viewed` 가 한 건도 없다.
>
> ### TC-menu-cost-ratio-calculator-i3-002 잠금 버튼을 누르면 그 버튼의 feature 가 나가고 같은 source 로 가격 안내가 열려 월 3,900원·연 39,000원과 사전 등록 폼이 보인다
> verifies: AC-menu-cost-ratio-calculator-i3-002; oracle: widget; observes: EVT-menu-cost-ratio-calculator-i3-02, EVT-menu-cost-ratio-calculator-i3-03, EVT-menu-cost-ratio-calculator-i3-05
>
> - 전제: 재료 원두(1000 g, 30000원), 메뉴 하나 「아메리카노」 3500원(원두 20 g 0%). 동의 accepted. `AppNavigator` 가짜.
> - 동작: `MenuCostScreen` 을 렌더해 `02.locked_history` 를 누른다. `push` 가 받은 주소의 `source` 쿼리 값을 `parsePricingSource` 에 넘겨 나온 값으로 `PricingScreen` 을 렌더한다(`MenuCostScreen` 은 내린다). 모두 내리고 `dataLayer` 와 가짜를 비운 뒤 같은 순서를 `02.locked_print` 로 되풀이한다.
> - 관측 결과: 「단가 변동 이력」 — 버튼의 `href` 가 `/pricing/?source=history_locked` 이고 누르면 `locked_feature_clicked` 가 `{ feature: 'history' }` 로 한 건, navigator `push('/pricing/?source=history_locked')` 가 한 번이다. `parsePricingSource` 가 `'history_locked'` 를 돌려준다. 가격 안내에 증분 1 `03.price_monthly` 「3,900원」, `03.price_yearly` 「39,000원」, `03.email_input`, `03.preregister_submit` 「출시 알림 받기」 가 함께 보이고 `03.locked_notice` 에 「단가 변동 이력은 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.」 가 보이며 증분 1 `03.limit_notice` 는 없다. `dataLayer` 에 `pricing_viewed` 가 `{ source: 'history_locked' }` 로 정확히 한 건, `locked_pricing_viewed` 가 `{ source: 'history_locked' }` 로 정확히 한 건 있고 이벤트 순서는 `locked_feature_clicked` → `pricing_viewed` → `locked_pricing_viewed` 다(셋 사이에 다른 `locked_*`·`pricing_viewed` 가 없다). 「인쇄용 원가표」 — 같은 관측이 `href`·`push` `/pricing/?source=print_locked`, `feature: 'print'`, `source: 'print_locked'`, 진입 안내 「인쇄용 원가표는 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.」 로 나온다.
>
> ### TC-menu-cost-ratio-calculator-i3-003 인쇄용 원가표 버튼으로 온 사전 등록은 source print_locked 와 plan yearly 를 싣고 이메일은 싣지 않는다
> verifies: AC-menu-cost-ratio-calculator-i3-003; oracle: integration; observes: EVT-menu-cost-ratio-calculator-i3-04, EVT-menu-cost-ratio-calculator-i3-06
>
> - 전제: Firestore 에뮬레이터(projectId `demo-menu-cost-ratio-calculator`)의 `preregistrations` 가 비어 있다. 동의 accepted. `PricingScreen` 에 `createFirestorePreregisterClient({ emulatorHost })` 를 넘긴다.
> - 동작: `PricingScreen` 을 `source: parsePricingSource('print_locked')` 로 렌더해 증분 1 `03.email_input` 에 「owner@example.com」 을 넣고 `03.plan_yearly` 를 고른 뒤 `03.preregister_submit` 을 누른다.
> - 관측 결과: 증분 1 `03.submit_done` 에 「등록되었습니다.」 가 보인다. `dataLayer` 에 `preregister_submitted` 가 `{ plan: 'yearly', source: 'print_locked' }` 로 정확히 한 건이고 그 뒤에 `locked_preregister_submitted` 가 `{ plan: 'yearly', source: 'print_locked' }` 로 정확히 한 건이다(사이에 다른 사전 등록 이벤트가 없다). 두 이벤트의 매개변수 키는 `plan`·`source` 둘뿐이고 `dataLayer` 를 문자열로 바꾼 것 어디에도 「owner@example.com」 이 없다. 에뮬레이터(규칙을 우회하는 관리자 읽기)에 문서가 한 건이고 키가 `email`·`plan`·`createdAt` 셋뿐이다(`source` 가 없다, spec N절).
>
> ### TC-menu-cost-ratio-calculator-i3-004 머리 메뉴·한도 진입의 가격 안내 조회와 사전 등록에는 잠금 이벤트가 나가지 않는다
> verifies: AC-menu-cost-ratio-calculator-i3-004; oracle: integration; observes: EVT-menu-cost-ratio-calculator-i3-05, EVT-menu-cost-ratio-calculator-i3-06
>
> - 전제: TC-003 과 같다(에뮬레이터 `preregistrations` 비움, 동의 accepted, 에뮬레이터 클라이언트). 머리줄 「유료 기능」 링크가 여는 값은 `source=nav` 이다(증분 1·2 동작 그대로).
> - 동작: (가) `PricingScreen` 을 `source: parsePricingSource('nav')` 로 렌더해 증분 1 `03.email_input` 에 「cafe@example.com」 을 넣고 요금 주기를 처음 골라진 월 구독 그대로 둔 채 `03.preregister_submit` 을 누른다. (나) 컴포넌트를 내리고 `dataLayer` 를 비운 뒤 `source: 'limit_reached'` 로 렌더만 한다. (다) 대조: 다시 비우고 `source: 'history_locked'` 로 렌더만 한다.
> - 관측 결과: (가) `03.locked_notice` 가 없다. `pricing_viewed` 가 `{ source: 'nav' }` 로 정확히 한 건, 「등록되었습니다.」 가 보인 뒤 `preregister_submitted` 가 `{ plan: 'monthly', source: 'nav' }` 로 정확히 한 건이고 `locked_pricing_viewed`·`locked_preregister_submitted` 는 한 건도 없다. 에뮬레이터 문서가 한 건이다. (나) `pricing_viewed` 가 `{ source: 'limit_reached' }` 로 한 건이고 `locked_pricing_viewed` 는 없다. (다) `pricing_viewed` 와 `locked_pricing_viewed` 가 둘 다 `{ source: 'history_locked' }` 로 한 건씩 있다. 대조 경우가 있어서 이벤트를 하나도 보내지 않는 구현은 이 TC 를 통과하지 못한다.
>
> ### TC-menu-cost-ratio-calculator-i3-005 소개·메뉴 원가(레시피 줄 셋을 펼친 채)·가격 안내는 폭 375 와 1280 에서 가로로 넘치지 않고 첫 주소는 이동 없이 응답한다
> verifies: AC-menu-cost-ratio-calculator-i3-005; oracle: integration
>
> - 전제: 브라우저 `localStorage` `mcr.data.v1` 에 재료 셋(원두 1000 g 30000원, 우유 1000 ml 2500원, 바닐라시럽 1000 ml 12000원)과 메뉴 하나 「바닐라라테」 5000원(원두 20 g 0%, 우유 200 ml 10%, 바닐라시럽 20 ml 0%), 목표 원가율 30 이 들어 있다(넣는 법은 4절). 동의 값은 없다(배너가 떠 있다).
> - 동작: 창 폭 375(높이 667)와 1280(높이 800) 각각에서 세 주소를 연다. `/` 는 연 그대로 잰다. `/app/` 은 증분 1 `01.menu_row` 를 눌러 편집기를 펼친 뒤 잰다. `/pricing/?source=history_locked` 는 연 그대로 잰다.
> - 관측 결과: `/` 의 응답 상태가 200 이고 이동(redirect) 없이 최종 주소의 경로가 `/` 그대로다(증분 2 발견 TASK-0c). 재기 전에 화면이 맞는지 본다. `/` 에 증분 2 `01.headline` 이, `/app/` 에 `02.locked_group` 과 펼친 편집기의 증분 1 `01.line_ingredient` 셋이, `/pricing/` 에 `03.locked_notice` 와 증분 1 `03.preregister_submit` 이 있다. 여섯 경우 모두 `document.documentElement.scrollWidth <= window.innerWidth` 다. 실패 메시지에 주소·폭·두 값을 싣는다.
>
> ### TC-menu-cost-ratio-calculator-i3-006 동의 배너가 떠 있는 폭 375 창에서 세 화면의 주 버튼을 화면 안으로 스크롤해 오면 배너와 세로로 1px 이상 겹치지 않는다
> verifies: AC-menu-cost-ratio-calculator-i3-006; oracle: integration
>
> - 전제: Chromium 창 375x667. TC-005 와 같은 `mcr.data.v1`. 동의 값은 없다.
> - 동작: 주소(`/`, `/app/`, `/pricing/?source=print_locked`)마다 열어 `[data-consent-banner]` 가 떠 있는지 본 뒤 대상 버튼마다 두 가지로 화면 안에 들인다. 첫째는 그 요소에 `scrollIntoView({ block: 'end' })` 를 부르는 것, 둘째는 문서 끝까지 스크롤하는 것이다(둘째에서 버튼이 창 밖이면 그 경우는 재지 않는다). 대상은 `/` 의 증분 2 `01.cta_bottom`, `/app/` 의 `02.locked_history`·`02.locked_print`, `/pricing/` 의 증분 1 `03.preregister_submit` 이다.
> - 관측 결과: 세 주소 모두 `[data-consent-banner]` 가 있고 그 안에 `[data-sdlc-consent=accept]`·`[data-sdlc-consent=reject]` 가 있다. 대상 넷 각각, 화면 안에 들인 뒤 버튼의 영역이 창 안(위 0 이상, 아래 667 이하)에 있고 세로 겹침 길이 `max(0, min(버튼.bottom, 배너.bottom) − max(버튼.top, 배너.top))` 가 1 미만이다. 실패 메시지에 주소·대상 Key·들인 방법·겹침 값을 싣는다. 「통계 허용」 을 누른 뒤에는 `[data-consent-banner]` 가 없다.
>
> ### TC-menu-cost-ratio-calculator-i3-007 폭 375 에서 맨 아래까지 내렸을 때 운영자 정보 링크 아래 간격이 배너가 있을 때와 닫은 뒤 1px 미만으로 같다
> verifies: AC-menu-cost-ratio-calculator-i3-007; oracle: integration
>
> - 전제: Chromium 창 375x667. TC-005 와 같은 `mcr.data.v1`. 동의 값은 없다(배너가 떠 있다).
> - 동작: 주소마다 연다. `/app/` 은 증분 1 `01.menu_row` 를 눌러 편집기를 펼친다. 문서 끝까지 스크롤하고(`window.scrollTo(0, document.documentElement.scrollHeight)` 뒤 스크롤 위치가 멈출 때까지 기다린다) 간격 A = `배너.top − 링크.bottom` 을 잰다. `[data-sdlc-consent=reject]` 를 누르고 `[data-consent-banner]` 가 사라질 때까지 기다린 뒤 다시 문서 끝까지 스크롤해 간격 B = `window.innerHeight − 링크.bottom` 을 잰다. 링크는 `/` 의 증분 2 `01.operator_link`, `/app/` 의 `02.operator_link`, `/pricing/?source=print_locked` 의 `03.operator_link` 이다.
> - 관측 결과: 세 주소 모두 링크가 하나이고 글자가 「운영자 정보」 이며 `href` 가 `/operator/` 로 끝난다. 세 주소 모두 `|A − B| < 1` 이고 A 가 0 보다 크다(링크가 배너 밑에 깔리지 않았다). 실패 메시지에 주소·A·B 를 싣는다.

## 3. 실행 환경(테스트 계획 4절 원문)

- 원본: 같은 파일, git_blob `82b9b18e240727eab07a507f79d1f9332399c5cd`

> - 테스트 루트: `apps/web/test/acceptance/`(jsdom TC-001·002·003·004, 파일 머리 `// @vitest-environment jsdom`)와 `apps/web/test/acceptance/browser/`(TC-005·006·007, node 환경에서 `playwright` 의 `chromium.launch()`). 테스트 이름은 `test('TC-menu-cost-ratio-calculator-i3-NNN <시나리오>', ...)` 꼴로 TC-ID 를 앞머리에 둔다.
> - 명령: ADR-0003 7절(ADR-0002 의 CIC-0006)과 같다. 앞 단계 `cd apps/web && npm ci && npx playwright install chromium && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:5005 npx next build`, 본 명령 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 ACCEPTANCE_BASE_URL=http://127.0.0.1:5005 npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json"`.
> - 브라우저 시험은 `ACCEPTANCE_BASE_URL` 이 없으면 건너뛴다(`describe.skipIf`). 건너뛴 TC 는 통과가 아니라 not-run 이다.
> - 도구 판: Java 21(`.tool-versions` 의 `java zulu-21.54.109`), Node 는 `.tool-versions` 의 nodejs 22.19.0, Chromium 은 `playwright` 가 고정한 판, `firebase-tools` 판은 `deploy_env.FIREBASE_TOOLS_PIN`. 기기 시험은 없다.
> - jsdom 시험은 시험마다 `localStorage`·`sessionStorage`·`window.dataLayer` 를 비운다. TC-003·004 는 시작 전에 에뮬레이터 데이터를 지운다(증분 1 TC-008 과 같은 REST `DELETE`). 에뮬레이터가 있을 때 시험 파일을 차례로 도는 `vitest.config.ts` 설정(증분 2 발견 TASK-0d)은 그대로 둔다. TC-003·004 와 증분 1 TC-008 이 같은 컬렉션을 비우고 센다.
> - 브라우저 시험은 TC 마다 새 브라우저 컨텍스트를 쓴다. 저장 데이터는 시험 프로세스(node)에서 메모리 `Storage` 대역을 `globalThis.localStorage` 로 두고 `saveData` 를 불러 `mcr.data.v1` 문자열을 얻은 뒤 `context.addInitScript` 로 브라우저 `localStorage` 에 넣는다(증분 2 와 같다). 요소는 최대 2초 기다린 뒤 개수를 `expect` 로 견준다(증분 2 시험 도우미 그대로).
> - 단언은 vitest 코어 매처로만 쓴다. 증분 1 발견(TASK-0d)대로 jest-dom 매처 실패는 red 판정에서 assertion 실패로 세지 않는다.
> - 증분 2 인수 시험 고쳐 쓰기(ADR-0003 2절 「증분 2 발견의 처리」): TC-menu-cost-ratio-calculator-i2-003·004·005·007·008 의 시험 파일을 이 계획의 TC-001·002·003·005·006 으로 고쳐 쓴다(이름 앞머리 TC-ID, `_i3` Key, TC-006 의 1px 판정, TC-005 의 `/` 응답 확인). 증분 2 TC 이름은 남기지 않는다. 남기면 배포되지 않는 `_i2` 잠금 Key 를 찾아 영영 fail 이다. TC-004·007 은 새로 쓴다.

## 4. 회귀 보존(테스트 계획 5절 원문)

- 원본: 같은 파일, git_blob `82b9b18e240727eab07a507f79d1f9332399c5cd`

> - 증분 1 인수 시험 TC-menu-cost-ratio-calculator-001~008 과 증분 2 인수 시험 TC-menu-cost-ratio-calculator-i2-001·002·006·009 는 이 증분 뒤에도 green 이어야 한다. CIC-0006 명령이 `test/acceptance` 전체를 돌려 함께 본다. 앞 증분의 통과한 요구와 수용 기준이 그대로 살아 있어서다(spec 머리말).
> - 증분 1 TC-menu-cost-ratio-calculator-008 은 `preregister_submitted` 를 `{ plan: 'yearly', source: 'nav' }` 로 견주고 증분 2 시험 대상 커밋에서 fail 이었다(ADR-0003 1절). 이 증분의 `PricingScreen` 변경으로 green 이 되어야 한다. 시험은 고치지 않는다.
> - 메뉴 원가 화면의 메뉴 줄을 `MenuRowSummary` 로 바꿔도(ADR-0003 2절) 증분 1 메뉴 줄·편집기 Key 값이 그대로여야 한다. 증분 1 TC-001~007 이 그대로 green 인 것이 그 보존의 증거다.
> - 메뉴가 하나 이상이고 동의 accepted 인 `MenuCostScreen` 렌더(증분 1 TC-002·003·005·006)에는 `dataLayer` 에 `locked_feature_viewed` 가 한 건 더 쌓인다. 이름으로 골라 세는 단언은 그대로 둔다. `dataLayer` 전체를 통째로 견주거나 전체 길이를 세는 단언이 있으면 이름으로 골라 세게 고친다(증분 2 계획 5절과 같다).
> - 증분 2 TC-009 의 검색 리퍼러(`https://www.google.com/`, `https://search.naver.com/...`)는 ADR-0003 이 좁힌 판정 범위에서도 검색이라 그대로 green 이어야 한다. 증분 2 TC-001 은 처음 온 방문자의 첫 화면을 `[data-consent-banner]` 로 재므로 배너 속성과 루트 여백 변경 뒤에도 green 이어야 한다.
> - 단위 시험(CIC-0003)과 lint·타입·빌드(CIC-0001·0002·0004)는 명령이 바뀌지 않는다.

## 5. ADR-0003 의 해당 원문

- 원본: Product `decisions/adr/0003-locked-entry-banner-root.md`, git_blob `e9c6df8ed348093b14a8671de6117d27563be31b`

2절 「증분 2 발견의 처리」 발췌:

> - `/` 가 이동 없이 응답하는지: AC-005 의 브라우저 시험이 Hosting 에뮬레이터에서 `/` 를 열 때 응답 상태 200 과 최종 주소가 `/` 그대로인지를 함께 본다(N절 QA 요청).
> - 겹침 비교: AC-006 시험은 겹침 넓이 0 이 아니라 세로 겹침 길이 `max(0, min(버튼 아래, 배너 아래) − max(버튼 위, 배너 위))` 가 1 미만인지 본다(spec 이 1px 미만으로 적었다).
> - CI job 명령을 글자 그대로 돌려 보기: 7절 명령을 S4a 가 첫 task(시험 고쳐 쓰기)의 확인 항목으로 둔다. 증분 2 에서는 같은 값을 품은 npm 스크립트로만 돌렸다.
> - 증분 2 인수 시험 TC-menu-cost-ratio-calculator-i2-003·004·005·007·008: 그 파일을 이번 증분 TC 로 고쳐 쓴다(이름 앞머리 TC-ID, `_i3` Key, 1px 판정). 증분 2 TC 이름은 남기지 않는다. 남기면 배포되지 않은 `_i2` Key 를 찾아 영영 fail 이고, S5 가 다른 에픽 TC 의 fail 로 경고를 낸다. 증분 2 TC-001·002·006·009 는 그대로 둔다.

7절 발췌(비필수 CIC-0006):

> - 테스트 계획의 자동 TC(widget·integration·golden)는 모두 `apps/web/test/acceptance/` 아래 vitest 시험(브라우저 TC 는 `test/acceptance/browser/`)으로 둔다. ADR-0002 7절의 비필수 CIC-0006(job `.github/workflows/ci.yml#acceptance-browser`)이 이 디렉터리 전체를 돌리므로 이번 증분 TC 도 그 명령 하나로 돈다:
>   - 앞 단계: `cd apps/web && npm ci && npx playwright install chromium && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:5005 npx next build`
>   - 명령: `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 ACCEPTANCE_BASE_URL=http://127.0.0.1:5005 npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json"`
>   - 리포트: 실패해도 artifact `ultra-acceptance-report` 로 올린다(ADR-0002 그대로).

## 6. 지금 저장소의 시험 파일(2026-11-27 에픽 루트)

| 지금 파일 | 이 task 에서 |
|---|---|
| `apps/web/test/acceptance/tc-i2-003.test.tsx` | TC-i3-001 로 고쳐 쓴다(새 파일 `tc-i3-001.test.tsx`, 옛 파일 삭제) |
| `apps/web/test/acceptance/tc-i2-004.test.tsx` | TC-i3-002 로 고쳐 쓴다(`tc-i3-002.test.tsx`) |
| `apps/web/test/acceptance/tc-i2-005.test.tsx` | TC-i3-003 으로 고쳐 쓴다(`tc-i3-003.test.tsx`) |
| `apps/web/test/acceptance/browser/tc-i2-007.test.ts` | TC-i3-005 로 고쳐 쓴다(`browser/tc-i3-005.test.ts`) |
| `apps/web/test/acceptance/browser/tc-i2-008.test.ts` | TC-i3-006 으로 고쳐 쓴다(`browser/tc-i3-006.test.ts`) |
| 없음 | TC-i3-004(`tc-i3-004.test.tsx`), TC-i3-007(`browser/tc-i3-007.test.ts`)을 새로 쓴다 |
| `tc-001`~`tc-008`, `tc-i2-002`, `tc-i2-009`, `browser/tc-i2-001`, `browser/tc-i2-006` | 고치지 않는다(회귀) |
| `support/`·`browser/geometry.ts`·`harness.ts`·`stored-data.ts` | 필요하면 `_i3` Key 접두 도우미와 세로 겹침 길이 함수만 더한다. 기존 도우미 동작은 바꾸지 않는다 |
