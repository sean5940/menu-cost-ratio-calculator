# TASK-0d 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. UX Key 와 화면 문구는 Source `brief.md` 4절에 있다.

## 1. 테스트 계획 1절·4절(발췌)

- 원본: Product `epics/menu-cost-ratio-calculator/test-plan.md`, git_blob `6503dec0dea5a71fb4dc88c6ec47c616ff045c8d`

> - 모든 TC 는 자동 시험이다. device_manual 은 없다. 화면 문구·저장 결과·이벤트는 jsdom 렌더와 저장소·`window.dataLayer` 로 관측할 수 있다.
> - widget: 화면 컴포넌트(`MenuCostScreen`·`IngredientsScreen`·`PricingScreen`·`ConsentBanner`, 필요하면 `/app/` Page)를 jsdom 에서 렌더하고 UX Key(`[data-ux-key="..."]`, `uxkey:` 를 뗀 값)로 요소를 찾는다. 화면 이동은 ADR 6절의 `AppNavigator` 가짜로 관측하고(`push` 인자, `back` 호출), 새로고침과 화면 복귀는 컴포넌트를 내렸다가 같은 저장소로 다시 렌더해 흉내 낸다.
> - integration: 사전 등록(TC-008)만 Firestore 에뮬레이터(`demo-menu-cost-ratio-calculator`)에 실제로 쓴다. ADR 6절 `createFirestorePreregisterClient` 를 그대로 쓰고 결과는 에뮬레이터 문서로 본다.
> - 전제의 데이터는 ADR 6절 `saveData`(`localStorage` 키 `mcr.data.v1`)로 넣는다. 지표 이벤트를 보는 TC 는 따로 적지 않으면 `localStorage` `mcr.consent.v1` 을 `accepted` 로 두고 시작한다. 이벤트는 `window.dataLayer` 에 쌓인 `['event', <이름>, <매개변수>]` 로 본다(ADR-0001 2절).
> - 계산 숫자는 PRD N절 「계산 규칙」 으로 낸 값이다. 표시 꼴은 ADR-0001 2절 「표시」(`1,156원`, `25.7%`, `30원/g`)다.
>
> - 테스트 루트: `apps/web/test/acceptance/`(ADR-0001 7절 CIC-0005). 파일 머리 `// @vitest-environment jsdom` 으로 jsdom 을 고른다. 테스트 이름은 `test('TC-menu-cost-ratio-calculator-NNN <시나리오>', ...)` 꼴로 TC-ID 를 앞머리에 둔다.
> - 명령: `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 npx vitest run test/acceptance ..."`(CIC-0005 와 같다). Java 21(`.tool-versions` 의 `java zulu-21.54.109`), Node LTS, `firebase-tools` 판은 `deploy_env.FIREBASE_TOOLS_PIN`.
> - 시험마다 `localStorage`·`sessionStorage`·`window.dataLayer` 를 비우고, TC-008 은 시작 전에 에뮬레이터 데이터를 지운다(에뮬레이터 REST `DELETE /emulator/v1/projects/demo-menu-cost-ratio-calculator/databases/(default)/documents`).

전제 데이터는 스텁 `saveData` 가 아무것도 쓰지 않아도 서도록 `AppData` JSON(`schemaVersion: 1`)을 `localStorage.setItem('mcr.data.v1', ...)` 로 직접 넣는다. 같은 키·같은 모양이라 테스트 계획의 전제와 같다.

## 2. 테스트 계획 TC-001~008 원문

- 원본: 같은 파일, git_blob `6503dec0dea5a71fb4dc88c6ec47c616ff045c8d`. Key 줄임 표기 `01.empty_add_ingredient` 는 `data-ux-key="ux.menu_cost_ratio_calculator.01.empty_add_ingredient"` 다.

```text
### TC-menu-cost-ratio-calculator-001 빈 메뉴 원가에서 재료 단가표로 가 재료를 저장하면 단위당 단가가 보이고 다시 열어도 남는다
verifies: AC-menu-cost-ratio-calculator-001; oracle: widget

- 전제: 저장소가 비어 있다(재료 0, 메뉴 0).
- 동작: `MenuCostScreen` 을 렌더하고 `01.empty_add_ingredient` 를 누른다. `IngredientsScreen` 을 렌더해 `02.name_input` 「원두」, `02.qty_input` 1000, `02.unit_g`, `02.price_input` 30000 을 넣고 `02.ingredient_save` 를 누른다. 컴포넌트를 내리고 같은 `localStorage` 로 `IngredientsScreen` 을 다시 렌더한다.
- 관측 결과: 처음 화면에 「메뉴 원가율을 계산해 보세요」 가 보이고 `01.empty_add_menu` 가 비활성이며 「재료를 하나 넣으면 열립니다.」 가 보인다. 「재료 넣기」 를 누르면 navigator `push('/app/ingredients/')` 가 한 번 불린다. 저장 뒤 `02.ingredient_row` 가 하나이고 `02.row_name` 「원두」, `02.row_purchase` 에 「1,000g」, `02.row_price` 「30,000원」, `02.row_unit_price` 「30원/g」 이 보인다. 다시 렌더한 뒤에도 같은 줄 하나가 같은 값으로 보이고 `loadData()` 의 `ingredients` 가 한 건이다.

### TC-menu-cost-ratio-calculator-002 레시피를 저장하면 메뉴 줄에 원가 1,156원·원가율 25.7%·마진 3,344원이 보인다
verifies: AC-menu-cost-ratio-calculator-002; oracle: widget; observes: EVT-menu-cost-ratio-calculator-03, EVT-menu-cost-ratio-calculator-04

- 전제: 재료 「원두」(1000 g, 30000원)와 「우유」(1000 ml, 2500원), 메뉴 0개, 목표 원가율 30, 동의 accepted.
- 동작: `/app/` Page(`apps/web/app/app/page.tsx` 기본 내보내기, `next/navigation` 은 시험에서 가짜로 바꾼다)를 렌더한다. `01.empty_add_menu` 로 편집기를 열어 `01.name_input` 「카페라테」, `01.price_input` 4500, 첫 레시피 줄 `01.line_ingredient` 원두·`01.line_qty` 20·`01.line_loss` 0 을 넣고 `01.line_add` 로 둘째 줄을 더해 우유·200·10 을 넣은 뒤 `01.menu_save` 를 누른다.
- 관측 결과: 렌더 직후 `dataLayer` 에 `page_view`(매개변수 `page_location` 이 `/app/` 를 담는다)가 한 건 있다. 저장 뒤 `01.menu_row` 가 하나이고 `01.menu_name` 「카페라테」, `01.menu_price` 「4,500원」, `01.menu_cost` 「1,156원」, `01.menu_ratio` 「25.7%」, `01.menu_margin` 「3,344원」 이 보이며 `01.over_target`·`01.suggested_price` 는 없다. `01.menu_count` 에 「메뉴 1 / 10개」 가 보이고 편집기가 접혀 `01.menu_save` 가 없다. `dataLayer` 에 `menu_saved` 가 `{ menu_count: 1, ingredient_count: 2 }` 로 한 건 생긴다.

### TC-menu-cost-ratio-calculator-003 원두 구매가를 36000원으로 고치면 원두를 쓰는 두 메뉴만 새 값이 된다
verifies: AC-menu-cost-ratio-calculator-003; oracle: widget; observes: EVT-menu-cost-ratio-calculator-05

- 전제: 재료 원두(1000 g, 30000원)·우유(1000 ml, 2500원). 메뉴 셋: 「카페라테」 4500원(원두 20 g 0%, 우유 200 ml 10%), 「아메리카노」 3500원(원두 20 g 0%), 「따뜻한 우유」 3000원(우유 250 ml 0%). 목표 원가율 30, 동의 accepted. `MenuCostScreen` 을 먼저 렌더해 바뀌기 전 값(카페라테 1,156원·25.7%·3,344원, 아메리카노 600원·17.1%·2,900원, 따뜻한 우유 625원·20.8%·2,375원)을 확인한다.
- 동작: `IngredientsScreen` 을 렌더해 원두의 `02.ingredient_row` 를 눌러 펼치고 `02.price_input` 을 36000 으로 바꿔 `02.ingredient_save` 를 누른다. 컴포넌트를 내리고 `MenuCostScreen` 을 다시 렌더한다.
- 관측 결과: 재료 줄의 `02.row_price` 「36,000원」, `02.row_unit_price` 「36원/g」, `02.row_purchase` 「1,000g」(구매량 그대로). `dataLayer` 에 `price_updated` 가 `method: 'manual'`, `item_count: 1` 로 한 건 생기고 `days_since_first_save` 는 숫자나 null 이다. 메뉴 화면에서 카페라테는 「1,276원」·「28.4%」·「3,224원」, 아메리카노는 「720원」·「20.6%」·「2,780원」 이고 따뜻한 우유는 「625원」·「20.8%」·「2,375원」 그대로다.

### TC-menu-cost-ratio-calculator-004 붙여 넣은 세 줄은 미리보기를 거쳐 적용할 때만 원두·우유 구매가를 바꾼다
verifies: AC-menu-cost-ratio-calculator-004; oracle: widget; observes: EVT-menu-cost-ratio-calculator-05

- 전제: 재료 원두(1000 g, 30000원)·우유(1000 ml, 2500원)만 있다. 동의 accepted.
- 동작: `IngredientsScreen` 을 렌더해 `02.paste_input` 에 `원두\t36000\n우유\t2700\n설탕\t5000` 을 넣는다. `02.item_column` 을 1열, `02.amount_column` 을 2열로 둔다(처음 값과 같은지도 본다). 적용 전에 재료 줄을 확인한 뒤 `02.paste_apply` 를 누른다.
- 관측 결과: `02.preview_row` 가 셋이다. 원두 줄은 `02.preview_before` 「30,000원」·`02.preview_after` 「36,000원」, 우유 줄은 「2,500원」·「2,700원」 이다. 설탕 줄에는 `02.preview_nomatch` 「맞는 재료 없음」 과 `02.preview_pick`·`02.preview_skip` 이 보인다. 적용 전에는 재료 줄의 구매가가 「30,000원」·「2,500원」 그대로이고 `loadData()` 도 그대로다. 적용 뒤 원두 「36,000원」(36원/g)·우유 「2,700원」(2.7원/ml)이고 두 구매량은 1,000 그대로이며 재료는 여전히 둘(설탕이 생기지 않는다)이다. `dataLayer` 에 `price_updated` 가 `method: 'paste'`, `item_count: 2` 로 한 건 생긴다.

### TC-menu-cost-ratio-calculator-005 목표 30% 를 넘은 메뉴 줄에만 「목표 초과」 와 맞춤 판매가 5,000원이 보인다
verifies: AC-menu-cost-ratio-calculator-005; oracle: widget

- 전제: 재료 원두(1000 g, 30000원)·우유(1000 ml, 2500원). 메뉴 셋: 「바닐라라테」 4500원(원두 50 g 0%, 원가 1500원), 「카페라테」 4500원(원두 20 g 0%, 우유 200 ml 10%, 원가 1156원), 「진한 라테」 4500원(원두 45 g 0%, 원가 1350원, 원가율 30.0%). 목표 원가율 30.
- 동작: `MenuCostScreen` 을 렌더한다.
- 관측 결과: 바닐라라테 줄에 `01.menu_ratio` 「33.3%」, `01.over_target` 「목표 초과」, 「목표 30%에 맞춘 판매가」 와 `01.suggested_price` 「5,000원」 이 보인다. 카페라테 줄(25.7%)과 진한 라테 줄(30.0%, 목표와 같음)에는 `01.over_target`·`01.suggested_price` 가 없다.

### TC-menu-cost-ratio-calculator-006 11번째 메뉴는 저장되지 않고 가격 안내로 가며 돌아오면 입력이 남는다
verifies: AC-menu-cost-ratio-calculator-006; oracle: widget; observes: EVT-menu-cost-ratio-calculator-06, EVT-menu-cost-ratio-calculator-01

- 전제: 재료 원두(1000 g, 30000원), 메뉴 10개(「메뉴 1」~「메뉴 10」, 각 3000원, 원두 10 g 0%). 동의 accepted. `sessionStorage` 는 비어 있다.
- 동작: `MenuCostScreen` 을 렌더해 `01.menu_add` 로 빈 편집기를 열고 `01.name_input` 「녹차라테」, `01.price_input` 5000, 레시피 원두·15·5 를 넣고 `01.menu_save` 를 누른다. 컴포넌트를 내리고 `PricingScreen` 을 `source: 'limit_reached'` 로 렌더해 `03.close` 를 누른다. `PricingScreen` 을 내리고 `MenuCostScreen` 을 다시 렌더한다.
- 관측 결과: 저장을 누른 뒤 `loadData().menus` 가 10개 그대로이고 `01.menu_count` 「메뉴 10 / 10개」 이며 navigator `push('/pricing/?source=limit_reached')` 가 한 번 불린다. `dataLayer` 에 `menu_limit_reached` 가 `{ menu_count: 10 }` 로 한 건 있고 `menu_saved` 는 없다. 가격 안내에 `03.limit_notice` 가 보이고 `pricing_viewed` 가 `{ source: 'limit_reached' }` 로 한 건 생긴다. 닫기는 앱 안에서 온 경우라 navigator `back()` 이 불린다. 다시 렌더한 메뉴 화면에 편집기가 열려 있고 `01.name_input` 「녹차라테」, `01.price_input` 5000, 레시피 줄 원두·15·5 가 그대로다.

### TC-menu-cost-ratio-calculator-007 가격 안내에 유료 기능 셋·월 3,900원·연 39,000원과 사전 등록 폼이 보이고 동의 뒤에 가격 노출이 한 번 잡힌다
verifies: AC-menu-cost-ratio-calculator-007; oracle: widget; observes: EVT-menu-cost-ratio-calculator-01

- 전제: 저장소가 비어 있고 동의가 아직 없다(`mcr.consent.v1` 없음).
- 동작: `MenuCostScreen` 을 렌더해 `01.nav_pricing` 을 누른다. `PricingScreen`(`source: 'nav'`)과 `ConsentBanner` 를 함께 렌더하고 `[data-sdlc-consent=accept]` 를 누른다. 저장소를 비우고 같은 둘을 다시 렌더해 이번에는 `[data-sdlc-consent=reject]` 를 누른다.
- 관측 결과: 「유료 기능」 을 누르면 navigator `push('/pricing/?source=nav')` 가 불린다. 가격 안내에 `03.feature_unlimited` 「메뉴 무제한」, `03.feature_history` 「단가 변동 이력」, `03.feature_print` 「인쇄용 원가표」, `03.price_monthly` 「3,900원」, `03.price_yearly` 「39,000원」 이 보이고, 같은 화면에 라벨 「이메일」 이 붙은 `03.email_input`, 골라진 `03.plan_monthly` 와 `03.plan_yearly`, 「이메일은 출시 알림을 보내는 데만 씁니다.」, `03.privacy_link`(href `/privacy/`, 「개인정보 처리방침」), `03.preregister_submit` 「출시 알림 받기」 가 있다. `03.limit_notice` 는 없다. 동의 전에는 `dataLayer` 에 이벤트가 없고 「통계 허용」 을 누르면 `pricing_viewed` 가 `{ source: 'nav' }` 로 정확히 한 건 생긴다. 「허용 안 함」 을 누른 렌더에서는 이벤트가 한 건도 생기지 않는다.

### TC-menu-cost-ratio-calculator-008 사전 등록은 성공·형식 오류·연결 끊김을 각각 알리고 성공만 저장소에 한 건 남긴다
verifies: AC-menu-cost-ratio-calculator-008; oracle: integration; observes: EVT-menu-cost-ratio-calculator-02

- 전제: Firestore 에뮬레이터(projectId `demo-menu-cost-ratio-calculator`)의 `preregistrations` 가 비어 있다. 동의 accepted. `PricingScreen`(`source: 'nav'`)에 `createFirestorePreregisterClient({ emulatorHost })` 를 감싼 클라이언트를 넘긴다. 감싸개는 첫 `submit` 응답을 시험이 풀 때까지 붙잡아 둔다.
- 동작: (가) `03.email_input` 「abc」 로 `03.preregister_submit` 을 누른다. (나) 「owner@example.com」 으로 바꾸고 `03.plan_yearly` 를 고른 뒤 보내고, 붙잡은 응답을 풀기 전에 버튼을 본 다음 푼다. (다) 화면을 새로 렌더해 `navigator.onLine` 을 false 로 두고 「cafe@example.com」 을 넣어 보낸다. 그 뒤 `navigator.onLine` 을 true 로 되돌리고 `03.retry` 를 누른다.
- 관측 결과: (가) `03.email_error` 에 「이메일 형식이 아닙니다. name@example.com 처럼 @ 뒤에 주소를 넣어 주세요.」 가 보이고 포커스가 `03.email_input` 에 있으며 에뮬레이터 문서 수는 0, `preregister_submitted` 는 없다. (나) 응답을 풀기 전 버튼 글자가 「보내는 중」 이고 버튼과 입력이 disabled 다. 푼 뒤 `03.submit_done` 「등록되었습니다.」 와 `03.back_to_app` 이 보이고 에뮬레이터(규칙을 우회하는 관리자 읽기)에 문서가 한 건이며 키가 `email`「owner@example.com」·`plan`「yearly」·`createdAt`(타임스탬프) 셋이다. `dataLayer` 에 `preregister_submitted` 가 `{ plan: 'yearly' }` 로 한 건이고 매개변수에 이메일이 없다. (다) `03.submit_failed` 에 「연결이 끊겨 보내지 못했습니다. 입력한 이메일은 그대로 있습니다.」 와 `03.retry` 「다시 보내기」 가 보이고 `03.email_input` 값이 「cafe@example.com」 그대로이며 문서 수는 여전히 한 건이고 이벤트가 늘지 않는다. 「다시 보내기」 뒤에는 「등록되었습니다.」 가 보이고 문서가 두 건이 된다.
```

## 3. ADR-0001 6절 시그니처

- 원본: Product `decisions/adr/0001-static-web-local-storage.md`, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`
- 원문 전체 사본은 같은 디렉토리 `context/TASK-0a.md` 1절이다(같은 blob). 시험이 쓰는 것: `lib/store.ts` 의 `STORAGE_KEY`·`AppData`·`loadData`, `lib/nav.ts` 의 `AppNavigator`·`PricingSource`, `lib/analytics.ts` 의 `CONSENT_KEY`, `lib/preregister.ts` 의 `createFirestorePreregisterClient`·`PreregisterClient`·`EMULATOR_PROJECT_ID`·`PREREGISTER_COLLECTION`, `components/` 네 화면, `app/app/page.tsx` 기본 내보내기.

## 4. ADR-0001 2절 「사전 등록」·「지표와 동의」(원문 발췌)

- 원본: 같은 파일, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`

> - 브라우저에서 `firebase/app` + `firebase/firestore/lite` 의 `addDoc` 으로 `preregistrations` 에 `{ email, plan, createdAt: serverTimestamp() }` 를 쓴다.
> - 보내기 전에 `isValidEmail`(공백 없는 `x@y.z` 꼴, 254자 이하)로 보고 틀리면 보내지 않는다. `navigator.onLine === false` 면 보내지 않고 `offline` 이다. 보낸 뒤 Firestore 오류 코드가 `unavailable` 이거나 10초 안에 응답이 없으면 `offline`, 그 밖의 오류는 `server` 다.
> - `firestore.rules`: `preregistrations` 는 create 만 허용한다. 키가 정확히 `email`·`plan`·`createdAt` 셋이고, `email` 은 254자 이하 문자열로 위와 같은 꼴, `plan` 은 `monthly`·`yearly`, `createdAt == request.time` 일 때만이다. read·update·delete 와 다른 컬렉션은 모두 막는다.
> - 동의 배너: 버튼 「통계 허용」(`data-sdlc-consent="accept"`)·「허용 안 함」(`data-sdlc-consent="reject"`).
> - 이벤트를 받는 쪽(시험)은 `window.dataLayer` 에 쌓인 `['event', <이름>, <매개변수>]` 로 관측한다. 동의하면 측정 ID 가 없어도 `dataLayer` 와 `gtag` 함수는 만든다.

## 5. ADR-0001 7절 CIC-0005(원문)

- 원본: 같은 파일, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`

> - 명령: `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json"`
> - 전제: Java 21(`.tool-versions` 의 `java zulu-21.54.109`). 테스트 계획의 자동 TC(widget·integration·golden)는 모두 `apps/web/test/acceptance/` 아래 vitest 시험으로 두어 이 명령 하나로 돈다. jsdom 이 필요한 시험은 파일 머리 `// @vitest-environment jsdom` 으로 고른다

하네스는 같은 시험을 `ultra.config.json` `tc_runners` 로 돈다(`npm --prefix apps/web run test:acceptance --` 를 `emulators:exec` 로 감싼다. 스크립트는 TASK-0a 가 넣었다).

## 6. 에뮬레이터 함정(references/infra/integrations.md 3절 요지)

- `firebase-tools` 15 는 Java 21 이상을 요구한다. 워커 머신 기본 Java 는 17 이라 저장소 `.tool-versions` 에 `java zulu-21.54.109` 를 적는다(asdf 에 설치돼 있다. TASK-0a 가 적었다).
- 에뮬레이터가 남기는 `firestore-debug.log` 는 `.gitignore` 에 있다(TASK-0a).
- `emulators:exec` 는 자식 프로세스에 `FIRESTORE_EMULATOR_HOST` 를 넣는다. 시험은 그 값을 먼저 읽고 없으면 `127.0.0.1:8080` 이다.
