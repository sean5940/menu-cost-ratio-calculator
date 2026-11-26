# TASK-0d 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. 화면 문구·UX Key 는 Source `brief.md` 4절에, ADR-0002 6절 시그니처는 `context/TASK-0a.md` 1절에 있다(같은 blob `f7de7f13eabb82b3405fdf27e97861703b063f11`).

## 1. 테스트 계획 머리말과 1절(원문)

- 원본: Product `epics/menu-cost-ratio-calculator-i2/test-plan.md`, git_blob `648f702e10ea4bd96f18f80efbeabe9c147e4566`

> Key 줄임 표기: `01.cta_top` 처럼 화면 번호로 시작하는 Key 는 이 증분의 `ux.menu_cost_ratio_calculator_i2.01.cta_top` 이다. 「증분 1」 을 앞에 붙인 Key(증분 1 `03.email_input`)는 `ux.menu_cost_ratio_calculator.03.email_input` 이다. 요소는 `[data-ux-key="<uxkey: 를 뗀 값>"]` 으로 찾는다.

> - 모든 TC 는 자동 시험이다. device_manual 은 없다(design-engineer-14). 레이아웃(첫 화면 안에 보이는가, 가로 넘침, 배너와 버튼의 겹침)은 ADR-0002 이 정한 Chromium 인수 시험으로 재고, 문구·화면 이동·이벤트는 jsdom 렌더로 본다.
> - widget(TC-002·003·004·009): 화면 컴포넌트(`LandingScreen`·`MenuCostScreen`·`PricingScreen`·`ConsentBanner`)를 jsdom 에서 렌더한다. 화면 이동은 `AppNavigator` 가짜의 `push` 인자와 링크의 `href` 로 관측한다. 이벤트는 `window.dataLayer` 에 쌓인 `['event', <이름>, <매개변수>]` 를 이름으로 골라 센다.
> - integration·Firestore(TC-005): 증분 1 TC-008 과 같이 Firestore 에뮬레이터(`demo-menu-cost-ratio-calculator`)에 실제로 쓴다.
> - integration·브라우저(TC-001·006·007·008): `ACCEPTANCE_BASE_URL`(Hosting 에뮬레이터가 내보내는 `apps/web/out`)을 Chromium 으로 연다. 운영과 같은 `firebase.json` 을 거치므로 `/` 의 301 이동이 없어졌는지도 여기서 본다. 요소의 자리는 `getBoundingClientRect()`, 넘침은 `document.documentElement.scrollWidth` 와 `window.innerWidth` 로 잰다.
> - 지표 이벤트를 보는 TC 는 따로 적지 않으면 `localStorage` `mcr.consent.v1` 을 `accepted` 로 두고 시작한다. 전제의 데이터는 ADR-0001 6절 `saveData`(`localStorage` 키 `mcr.data.v1`)로 넣는다.
> - 브라우저 TC 는 이벤트를 관측하지 않는다. 빌드에 측정 ID 가 없을 때 브라우저 쪽 `dataLayer` 동작을 ADR 이 정하지 않아서다. 이벤트는 모두 jsdom TC 가 본다.
> - 순수 함수(`parsePricingSource`·`isSearchReferrer` 등)의 경계값 단위 시험은 S4b 워커가 CIC-0003 으로 따로 두고 이 계획의 TC 로 세지 않는다. 이 계획은 AC 의 관측에 필요한 만큼만 부른다.

## 2. 테스트 케이스(원문 전체)

- 원본: 같은 파일, git_blob `648f702e10ea4bd96f18f80efbeabe9c147e4566`

### TC-menu-cost-ratio-calculator-i2-001 폭 375·높이 667 에서 첫 주소가 소개 화면으로 뜨고 첫 화면에 이름·설명·계산 시작이 보이며 계산 시작이 메뉴 원가 화면을 연다
verifies: AC-menu-cost-ratio-calculator-i2-001, AC-menu-cost-ratio-calculator-i2-002; oracle: integration

> - 전제: Chromium 창 375x667. 브라우저 저장소가 비어 있다(처음 온 방문자라 동의 배너가 떠 있다).
> - 동작: `${ACCEPTANCE_BASE_URL}/` 를 연다. 스크롤하지 않고 첫 화면을 잰다. 문서 끝까지 스크롤한 뒤 아래쪽 요소를 본다. 맨 위로 돌아와 `01.cta_top` 을 누른다.
> - 관측 결과: 응답이 200 이고 이동(redirect)을 거치지 않았으며 주소의 경로가 `/` 그대로다. 스크롤 전에 `01.service_name` 「메뉴 원가표」, `01.headline` 「카페·식당 메뉴 원가율 계산기」, `01.summary`(「재료 단가표와 메뉴 레시피를 한 번 넣어 두면」 으로 시작), `01.cta_top` 「계산 시작」 넷의 영역이 모두 창 안(위 0 이상, 아래 667 이하)에 있고 `[data-consent-banner]` 의 영역과 겹치지 않는다. 끝까지 내리면 `01.step_title` 이 셋이고 글자가 차례로 「재료 단가 넣기」·「메뉴 레시피 넣기」·「원가율과 맞춤 판매가 보기」 이며, `01.example` 안에 「카페라테」 와 `01.example_ratio` 「25.7%」 가 있고, `01.cta_bottom` 「계산 시작」 이 보인다(`display`·`visibility` 로 숨지 않았고 영역 넓이가 0 이 아니다). `01.cta_top` 을 누르면 주소의 경로가 `/app/` 이 되고 증분 1 `01.empty_add_ingredient` 가 있는 메뉴 원가 화면(「메뉴 원가율을 계산해 보세요」)이 보인다.

### TC-menu-cost-ratio-calculator-i2-002 계산 시작 둘은 /app/ 으로 보내고 누른 자리를 position 으로 싣는다
verifies: AC-menu-cost-ratio-calculator-i2-002; oracle: widget; observes: EVT-menu-cost-ratio-calculator-i2-08

> - 전제: 동의 accepted. `AppNavigator` 가짜.
> - 동작: `LandingScreen` 을 렌더해 `01.cta_top` 을 누른다. 컴포넌트를 내리고 `dataLayer` 와 가짜를 비운 뒤 다시 렌더해 `01.cta_bottom` 을 누른다.
> - 관측 결과: 두 버튼 모두 글자가 「계산 시작」 이고 `href` 가 `/app/` 인 링크다. 맨 위 버튼을 누르면 navigator `push('/app/')` 가 한 번 불리고 `dataLayer` 에 `landing_cta_clicked` 가 `{ position: 'top' }` 으로 정확히 한 건 있다. 맨 아래 버튼을 누르면 `push('/app/')` 한 번과 `landing_cta_clicked` `{ position: 'bottom' }` 한 건이다. 실제 브라우저에서 주소가 `/app/` 으로 바뀌어 메뉴 원가 화면이 보이는 것은 TC-001 이 본다.

### TC-menu-cost-ratio-calculator-i2-003 저장된 메뉴가 있을 때만 잠금 버튼 둘이 자물쇠·「유료 예정」 과 함께 보이고 노출 이벤트가 menu_count 로 한 번 나간다
verifies: AC-menu-cost-ratio-calculator-i2-003; oracle: widget; observes: EVT-menu-cost-ratio-calculator-i2-01

> - 전제: (가) 재료 원두(1000 g, 30000원)·우유(1000 ml, 2500원), 메뉴 둘 「카페라테」 4500원(원두 20 g 0%, 우유 200 ml 10%)·「아메리카노」 3500원(원두 20 g 0%). (나) 같은 재료에 메뉴 0개. 둘 다 동의 accepted.
> - 동작: (가) 의 저장소로 `MenuCostScreen` 을 렌더한다. 컴포넌트를 내리고 저장소와 `dataLayer` 를 비운 뒤 (나) 의 저장소로 다시 렌더한다.
> - 관측 결과: (가) `02.locked_group` 이 하나이고 `aria-label` 이 「유료 예정 기능」 이다. 그 안에 `02.locked_history` 와 `02.locked_print` 가 하나씩 있고, 앞의 `02.locked_label` 은 「단가 변동 이력」, 뒤의 것은 「인쇄용 원가표」 다. 두 버튼 각각에 `02.locked_badge` 「유료 예정」 과 `aria-hidden="true"` 인 자물쇠 아이콘(svg)이 하나씩 있다. `02.locked_note` 에 「아직 준비 중인 기능입니다. 누르면 가격과 출시 알림 신청을 봅니다.」 가 보인다. 메뉴 줄(증분 1 `01.menu_row`)은 둘이고 잠금 버튼은 줄 안에 되풀이되지 않는다(`02.locked_history` 가 문서 전체에 하나). `dataLayer` 에 `locked_feature_viewed` 가 `{ menu_count: 2 }` 로 정확히 한 건 있다. (나) `02.locked_group`·`02.locked_history`·`02.locked_print` 가 없고 `locked_feature_viewed` 가 한 건도 없다.

### TC-menu-cost-ratio-calculator-i2-004 잠금 버튼을 누르면 그 버튼의 feature 가 나가고 같은 source 로 가격 안내가 열려 월 3,900원·연 39,000원과 사전 등록 폼이 보인다
verifies: AC-menu-cost-ratio-calculator-i2-004; oracle: widget; observes: EVT-menu-cost-ratio-calculator-i2-02, EVT-menu-cost-ratio-calculator-i2-03, EVT-menu-cost-ratio-calculator-i2-04

> - 전제: 재료 원두(1000 g, 30000원), 메뉴 하나 「아메리카노」 3500원(원두 20 g 0%). 동의 accepted. `AppNavigator` 가짜.
> - 동작: `MenuCostScreen` 을 렌더해 `02.locked_history` 를 누른다. `push` 가 받은 주소의 `source` 쿼리 값을 `parsePricingSource` 에 넘겨 나온 값으로 `PricingScreen` 을 렌더한다(`MenuCostScreen` 은 내린다). 모두 내리고 `dataLayer` 와 가짜를 비운 뒤 같은 순서를 `02.locked_print` 로 되풀이한다.
> - 관측 결과: 「단가 변동 이력」 — 버튼의 `href` 가 `/pricing/?source=history_locked` 이고 누르면 `locked_feature_clicked` 가 `{ feature: 'history' }` 로 한 건, navigator `push('/pricing/?source=history_locked')` 가 한 번이다. `parsePricingSource` 가 `'history_locked'` 를 돌려준다. 가격 안내에 증분 1 `03.price_monthly` 「3,900원」, `03.price_yearly` 「39,000원」, `03.email_input`, `03.preregister_submit` 「출시 알림 받기」 가 함께 보이고 `03.locked_notice` 에 「단가 변동 이력은 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.」 가 보이며 증분 1 `03.limit_notice` 는 없다. `dataLayer` 에 `pricing_viewed` 가 `{ source: 'history_locked' }` 로 정확히 한 건, 그 뒤에 `locked_pricing_viewed` 가 `{ source: 'history_locked' }` 로 정확히 한 건 있다. 이벤트 순서는 `locked_feature_clicked` → `pricing_viewed` → `locked_pricing_viewed` 다. 「인쇄용 원가표」 — 같은 관측이 `href`·`push` `/pricing/?source=print_locked`, `feature: 'print'`, `source: 'print_locked'`, 진입 안내 「인쇄용 원가표는 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.」 로 나온다.

### TC-menu-cost-ratio-calculator-i2-005 인쇄용 원가표 버튼으로 온 사전 등록은 source print_locked 와 plan yearly 를 싣고 이메일은 싣지 않는다
verifies: AC-menu-cost-ratio-calculator-i2-005; oracle: integration; observes: EVT-menu-cost-ratio-calculator-i2-05, EVT-menu-cost-ratio-calculator-i2-06

> - 전제: Firestore 에뮬레이터(projectId `demo-menu-cost-ratio-calculator`)의 `preregistrations` 가 비어 있다. 동의 accepted. `PricingScreen` 에 ADR-0001 6절 `createFirestorePreregisterClient({ emulatorHost })` 를 넘긴다.
> - 동작: (가) `PricingScreen` 을 `source: 'print_locked'` 로 렌더해 증분 1 `03.email_input` 에 「owner@example.com」 을 넣고 `03.plan_yearly` 를 고른 뒤 `03.preregister_submit` 을 누른다. (나) 컴포넌트를 내리고 `dataLayer` 를 비운 뒤 `source: 'nav'` 로 렌더해 「cafe@example.com」 과 처음 골라진 월 구독 그대로 보낸다.
> - 관측 결과: (가) 증분 1 `03.submit_done` 에 「등록되었습니다.」 가 보인다. `dataLayer` 에 `preregister_submitted` 가 `{ plan: 'yearly', source: 'print_locked' }` 로 정확히 한 건이고 그 뒤에 `locked_preregister_submitted` 가 `{ plan: 'yearly', source: 'print_locked' }` 로 정확히 한 건이다. 두 이벤트의 매개변수 키는 `plan`·`source` 둘뿐이고 `dataLayer` 를 문자열로 바꾼 것 어디에도 「owner@example.com」 이 없다. 에뮬레이터(규칙을 우회하는 관리자 읽기)에 문서가 한 건이고 키가 `email`·`plan`·`createdAt` 셋뿐이다(`source` 가 없다). (나) 「등록되었습니다.」 가 보이고 `preregister_submitted` 가 `{ plan: 'monthly', source: 'nav' }` 로 한 건이며 `locked_preregister_submitted` 는 한 건도 없다. 문서는 두 건이 된다.

### TC-menu-cost-ratio-calculator-i2-006 빌드된 첫 주소 문서 머리에 원가율 계산기 제목·설명, 자기 주소 canonical, 1200x630 PNG 공유 그림이 있고 sitemap 에 첫 주소가 있다
verifies: AC-menu-cost-ratio-calculator-i2-006; oracle: integration

> - 전제: `SDLC_SITE_URL` 을 `ACCEPTANCE_BASE_URL` 과 같은 값으로 빌드한 `apps/web/out` 을 Hosting 에뮬레이터가 내보낸다.
> - 동작: `${ACCEPTANCE_BASE_URL}/` 의 HTML 을 HTTP 로 받아(스크립트를 돌리지 않는다) 머리를 읽는다. `og:image` 가 가리키는 주소의 파일과 `${ACCEPTANCE_BASE_URL}/sitemap.xml` 을 받는다.
> - 관측 결과: `<title>` 이 「메뉴 원가표: 카페·식당 메뉴 원가율 계산기」 다. `meta[name=description]` 의 내용이 화면 명세 01 3절의 description 문구와 같고 「원가율 계산기」 를 담는다. `link[rel=canonical]` 의 `href` 가 `${ACCEPTANCE_BASE_URL}/` 다. `meta[property="og:image"]` 의 주소가 `.png` 로 끝나고 그 응답이 200 이며, 받은 바이트의 첫 8바이트가 PNG 서명(`89 50 4E 47 0D 0A 1A 0A`)이고 IHDR 의 가로(16~19번째 바이트, 빅 엔디언)가 1200, 세로(20~23번째)가 630 이다. `sitemap.xml` 에 `<loc>${ACCEPTANCE_BASE_URL}/</loc>` 가 있다.

화면 명세 01 3절의 description 문구: 「재료 단가표와 메뉴 레시피를 넣어 두면 메뉴별 원가, 원가율, 마진을 계산하는 무료 원가율 계산기입니다. 단가가 바뀌면 그 재료만 고치면 됩니다.」

### TC-menu-cost-ratio-calculator-i2-007 소개·메뉴 원가(레시피 줄 셋을 펼친 채)·가격 안내는 폭 375 와 1280 에서 가로로 넘치지 않는다
verifies: AC-menu-cost-ratio-calculator-i2-007; oracle: integration

> - 전제: 브라우저 `localStorage` `mcr.data.v1` 에 재료 셋(원두 1000 g 30000원, 우유 1000 ml 2500원, 바닐라시럽 1000 ml 12000원)과 메뉴 하나 「바닐라라테」 5000원(원두 20 g 0%, 우유 200 ml 10%, 바닐라시럽 20 ml 0%), 목표 원가율 30 이 들어 있다(넣는 법은 4절). 동의 값은 없다(배너가 떠 있다).
> - 동작: 창 폭 375(높이 667)와 1280(높이 800) 각각에서 세 주소를 연다. `/` 는 연 그대로 잰다. `/app/` 은 증분 1 `01.menu_row` 를 눌러 편집기를 펼친 뒤 잰다. `/pricing/?source=history_locked` 는 연 그대로 잰다.
> - 관측 결과: 재기 전에 화면이 맞는지 본다. `/` 에 `01.headline` 이, `/app/` 에 `02.locked_group` 과 펼친 편집기의 증분 1 `01.line_ingredient` 셋이, `/pricing/` 에 `03.locked_notice` 와 증분 1 `03.preregister_submit` 이 있다. 여섯 경우 모두 `document.documentElement.scrollWidth <= window.innerWidth` 다. 실패 메시지에 주소·폭·두 값을 싣는다.

### TC-menu-cost-ratio-calculator-i2-008 동의 배너가 떠 있는 폭 375 창에서 세 화면의 주 버튼을 화면 안으로 스크롤해 오면 배너와 겹치지 않는다
verifies: AC-menu-cost-ratio-calculator-i2-008; oracle: integration

> - 전제: Chromium 창 375x667. TC-007 과 같은 `mcr.data.v1`. 동의 값은 없다.
> - 동작: 주소마다 열어 `[data-consent-banner]` 가 떠 있는지 본 뒤 대상 버튼마다 두 가지로 화면 안에 들인다. 첫째는 그 요소에 `scrollIntoView({ block: 'end' })` 를 부르는 것, 둘째는 문서 끝까지 스크롤하는 것이다(둘째에서 버튼이 창 밖이면 그 경우는 재지 않는다). 대상은 `/` 의 `01.cta_bottom`, `/app/` 의 `02.locked_history`·`02.locked_print`, `/pricing/` 의 증분 1 `03.preregister_submit` 이다.
> - 관측 결과: 세 주소 모두 `[data-consent-banner]` 가 있고 그 안에 `[data-sdlc-consent=accept]`·`[data-sdlc-consent=reject]` 가 있다. 대상 넷 각각, 화면 안에 들인 뒤 버튼의 영역이 창 안(위 0 이상, 아래 667 이하)에 있고 배너의 영역과 겹치는 넓이가 0 이다(버튼의 아래 끝이 배너의 위 끝 이하). 「통계 허용」 을 누른 뒤에는 `[data-consent-banner]` 가 없다.

### TC-menu-cost-ratio-calculator-i2-009 소개 화면이 그려지면 landing_viewed 가 한 번 나가고 검색에서 왔으면 landing_search_viewed 가 뒤따르며 동의 전에는 아무것도 나가지 않는다
verifies: AC-menu-cost-ratio-calculator-i2-001; oracle: widget; observes: EVT-menu-cost-ratio-calculator-i2-07, EVT-menu-cost-ratio-calculator-i2-09

> - 전제: `AppNavigator` 가짜. 경우마다 저장소와 `dataLayer` 를 비우고 시작한다. jsdom 의 주소에는 `utm_medium` 이 없다.
> - 동작: (가) 동의 accepted 로 `LandingScreen` 을 `referrer: ''` 로 렌더한다. (나) 동의 accepted 로 `referrer: 'https://www.google.com/'` 로 렌더한다. (다) 동의 값 없이 `LandingScreen`(`referrer: 'https://search.naver.com/search.naver?query=원가율+계산기'`)과 `ConsentBanner` 를 함께 렌더하고 `[data-sdlc-consent=accept]` 를 누른다. (라) (다) 와 같이 렌더하고 `[data-sdlc-consent=reject]` 를 누른다.
> - 관측 결과: (가) `01.headline` 「카페·식당 메뉴 원가율 계산기」 가 보이고 `landing_viewed` 가 빈 매개변수로 정확히 한 건이다. `landing_search_viewed` 와 `page_view` 는 한 건도 없다. (나) `landing_viewed` 한 건 뒤에 `landing_search_viewed` 가 빈 매개변수로 한 건이고 매개변수에 리퍼러 주소가 없다. (다) 버튼을 누르기 전에는 `dataLayer` 에 이벤트가 없다. 「통계 허용」 을 누르면 `landing_viewed`, `landing_search_viewed` 가 이 순서로 한 건씩 생긴다. (라) 「허용 안 함」 을 누른 뒤에도 이벤트가 한 건도 없다.

## 3. 테스트 계획 4절 실행 환경(원문)

- 원본: 같은 파일, git_blob `648f702e10ea4bd96f18f80efbeabe9c147e4566`

> - 테스트 루트: `apps/web/test/acceptance/`(jsdom TC-002·003·004·005·009, 파일 머리 `// @vitest-environment jsdom`)와 `apps/web/test/acceptance/browser/`(TC-001·006·007·008, node 환경에서 `playwright` 의 `chromium.launch()`). 테스트 이름은 `test('TC-menu-cost-ratio-calculator-i2-NNN <시나리오>', ...)` 꼴로 TC-ID 를 앞머리에 둔다.
> - 명령: ADR-0002 7절 CIC-0006 과 같다. 앞 단계 `cd apps/web && npm ci && npx playwright install chromium && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:5005 npx next build`, 본 명령 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 ACCEPTANCE_BASE_URL=http://127.0.0.1:5005 npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json"`.
> - 브라우저 시험은 `ACCEPTANCE_BASE_URL` 이 없으면 건너뛴다(`describe.skipIf`). 건너뛴 TC 는 통과가 아니라 not-run 이다.
> - 도구 판: Java 21(`.tool-versions` 의 `java zulu-21.54.109`), Node 는 `.tool-versions` 의 nodejs 22.19.0, Chromium 은 `playwright` 가 고정한 판, `firebase-tools` 판은 `deploy_env.FIREBASE_TOOLS_PIN`. 기기 시험은 없다.
> - jsdom 시험은 시험마다 `localStorage`·`sessionStorage`·`window.dataLayer` 를 비운다. TC-005 는 시작 전에 에뮬레이터 데이터를 지운다(증분 1 TC-008 과 같은 REST `DELETE`).
> - 브라우저 시험은 TC 마다 새 브라우저 컨텍스트를 쓴다. 저장 데이터가 필요한 TC-007·008 은 시험 프로세스(node)에서 메모리 `Storage` 대역을 `globalThis.localStorage` 로 두고 `saveData` 를 불러 `mcr.data.v1` 문자열을 얻은 뒤 `context.addInitScript` 로 브라우저 `localStorage` 에 넣는다. 저장 꼴을 시험이 손으로 적지 않으려는 것이다.
> - 단언은 vitest 코어 매처로만 쓴다. 증분 1 발견(TASK-0d)대로 jest-dom 매처 실패는 red 판정에서 assertion 실패로 세지 않는다.
> - Product `pipeline.yaml` 의 `trace.test_roots` 는 지금 `["test/", "integration_test/"]` 다. 앵커가 `apps/web/test/acceptance/` 에 있으므로 N절 요청대로 맞춰야 한다.

이 계획의 V 명령은 위 CIC-0006 명령과 같은 일을 환경값 접두 없이 한다. 환경값은 `apps/web/package.json` 의 `test:acceptance`·`build:acceptance` 스크립트 안에 있다(`context/TASK-0a.md` 4절, TASK-0a 가 넣는다).

## 4. 테스트 계획 5절 회귀 보존(원문)

- 원본: 같은 파일, git_blob `648f702e10ea4bd96f18f80efbeabe9c147e4566`

> - 증분 1 의 인수 시험 TC-menu-cost-ratio-calculator-001~008 은 이 증분 뒤에도 green 이어야 한다. CIC-0006 명령이 `test/acceptance` 전체를 돌려 함께 본다. 증분 1 의 요구와 수용 기준이 그대로 살아 있어서다(spec 머리말).
> - 고칠 것(ADR-0002 2절 「증분 1 인수 시험에 미치는 영향」): 증분 1 TC-menu-cost-ratio-calculator-008 의 `preregister_submitted` 단언을 `{ plan: 'yearly' }` 에서 `{ plan: 'yearly', source: 'nav' }` 로 고친다. REQ-005 가 모든 진입에 `source` 를 싣게 해서 통째 비교가 깨진다. 그 TC 가 보는 나머지(형식 오류, 보내는 중, 문서 키 셋, 연결 끊김과 다시 보내기)는 그대로다. S4a 는 이 수정을 `PricingScreen` 구현 task 보다 앞이나 같은 묶음에 둔다.
> - 고칠 수 있는 것: 메뉴가 하나 이상이고 동의 accepted 인 `MenuCostScreen` 렌더(증분 1 TC-002·003·005·006)에는 `dataLayer` 에 `locked_feature_viewed` 가 한 건 더 쌓인다. `dataLayer` 전체를 통째로 견주거나 전체 길이를 세는 단언이 있으면 이름으로 골라 세게 고친다. 이름으로 고르는 단언은 그대로 둔다.
> - 증분 1 TC-007 은 `PricingScreen`(`source: 'nav'`)에서 「통계 허용」 뒤 `pricing_viewed` 가 정확히 한 건인지 본다. 보류가 이벤트 이름마다 한 건으로 바뀌어도 `nav` 진입은 `locked_pricing_viewed` 를 내지 않으므로 그대로 green 이어야 한다.
> - 단위 시험(CIC-0003)과 lint·타입·빌드(CIC-0001·0002·0004)는 명령이 바뀌지 않는다.

## 5. 테스트 계획 N절에서 시험 작성에 닿는 줄(원문 발췌)

- 원본: 같은 파일, git_blob `648f702e10ea4bd96f18f80efbeabe9c147e4566`

> - `baseline: green` 을 단 TC 는 없다. 아홉 모두 새 요소(`01.*`·`02.locked_*`·`03.locked_notice`·`[data-consent-banner]`)나 새 매개변수를 단언해 구현 전에는 red 다. TC-007 이 재기 전에 새 요소가 있는지 보는 것도 그래서다(지금의 `/` 는 `/app/` 으로 넘어가 넘침 단언만으로는 green 이 된다).
> - TC-001 은 처음 온 방문자 상태(배너가 떠 있다)로 잰다. AC-001 은 배너를 말하지 않지만 배너에 가린 버튼은 「보인다」 고 할 수 없어 겹치지 않는 것까지 본다. UXDR-0002 이 첫 「계산 시작」 의 아래 끝을 400 안쪽, 배너 높이를 166 미만으로 정해 667 높이에서 둘이 떨어진다.
> - TC-008 의 「화면 안으로 스크롤해 오면」 은 `scrollIntoView({ block: 'end' })`(버튼이 창 아래 끝에 붙는 가장 불리한 자리)와 문서 끝 스크롤 둘로 옮겼다. 창 높이는 AC 가 정하지 않아 UXDR-0002 이 배너 높이를 정한 667 을 썼다.
> - TC-007 의 가격 안내는 `source=history_locked` 로 연다. 이 증분이 그 화면에 더한 요소(진입 안내)가 그려진 채로 재려는 것이다.

## 6. 지금 저장소의 시험 도우미(2026-11-25 에픽 루트)

- `apps/web/test/acceptance/support/dom.ts`: `queryKey`·`requireKey` 등이 증분 1 접두(`ux.menu_cost_ratio_calculator.`)만 붙인다. 이 증분의 Key(`ux.menu_cost_ratio_calculator_i2.`)를 찾는 도우미가 없다. `allEvents`·`eventsOf` 는 `dataLayer` 를 이름으로 고른다.
- `apps/web/test/acceptance/support/seed.ts`: `seedData`·`seedConsent`·`beans`·`milk`. `firestore-emulator.ts`: 데이터 비우기와 관리자 읽기, 첫 `submit` 붙잡기. `fake-navigator.ts`: `AppNavigator` 가짜.
- 증분 1 시험 가운데 `allEvents()` 전체 길이를 세는 곳은 `tc-007.test.tsx` 뿐이고 그 시험은 `PricingScreen`(`source: 'nav'`)만 렌더한다. `tc-002`·`tc-003`·`tc-006` 은 `eventsOf(<이름>)` 으로 고른다.
- `apps/web/test/acceptance/tc-008.test.tsx` 77행: `expect(submitted[0].params).toEqual({ plan: 'yearly' });` 가 4절 「고칠 것」 의 단언이다.
