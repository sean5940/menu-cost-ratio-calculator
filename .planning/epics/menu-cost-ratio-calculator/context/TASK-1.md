# TASK-1 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. 화면 문구·UX Key·DESIGN.md 는 Source `brief.md` 4.1·4.2·4.4·4.5절에 있다.

## 1. ADR-0001 6절 시그니처

- 원본: Product `decisions/adr/0001-static-web-local-storage.md`, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`
- 원문 전체 사본은 같은 디렉토리 `context/TASK-0a.md` 1절이다(같은 blob). 이 task 가 채우는 것: `lib/calc.ts`·`format.ts`·`store.ts`·`paste.ts`·`draft.ts`·`nav.ts`·`analytics.ts`, `components/menu-cost-screen.tsx`·`ingredients-screen.tsx`, `app/app/page.tsx`·`app/app/ingredients/page.tsx` 의 본문.

## 2. ADR-0001 2절(이 task 해당 원문)

- 원본: 같은 파일, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`

**가게 데이터(브라우저 저장소)**

> - `localStorage` 키 `mcr.data.v1` 에 JSON 한 덩어리 `AppData`(6절)를 둔다. 계산값(원가·원가율·마진)은 저장하지 않고 화면을 그릴 때마다 `costMenu` 로 다시 계산한다. 그래서 재료 구매가를 고치면 그 재료를 쓰는 메뉴만 값이 바뀐다(AC-003).
> - 읽은 값이 JSON 이 아니거나 `schemaVersion` 이 다르면 빈 데이터로 시작한다.
> - 서버로 보내지 않는다. 첫 로드 뒤에는 네트워크 없이 그대로 쓴다.

**계산 규칙(PRD N절 「계산 규칙」 을 코드로 옮긴 것)**

> - 단위당 단가 = 구매가 ÷ 구매량. 재료 원가 = 사용량 ÷ (1 − 로스율/100) × 단위당 단가.
> - 메뉴 원가 = 재료 원가 합을 `Math.round` 로 원 단위 반올림. 레시피 줄이 없으면 0원.
> - 원가율 = `Math.round(원가 × 1000 ÷ 판매가) ÷ 10`(소수 첫째 자리 반올림. 부동소수 오차를 줄이려고 정수 쪽에서 반올림한다).
> - 마진 = 판매가 − 메뉴 원가. 맞춤 판매가 = `Math.ceil(원가 ÷ 목표 원가율) × 100`(= 원가 ÷ (목표/100) 을 100원 단위로 올림).
> - 목표 초과는 반올림한 원가율이 목표 원가율보다 클 때다(화면에 보이는 값과 판정이 어긋나지 않게). 그때만 맞춤 판매가를 낸다.
> - 표시: 금액은 `Intl.NumberFormat('ko-KR')` + 「원」(1,156원), 원가율은 소수 한 자리 + 「%」(25.7%), 단위당 단가는 소수 한 자리까지 쓰고 `.0` 은 뗀다(30원/g, 2.5원/ml). 단위 `ea` 는 「개」 로 보인다.

**입력 규칙**

> - 메뉴 저장: 이름이 비면, 판매가가 1원 미만이면, 로스율이 0~90 밖이면 저장하지 않고 필드별 오류 문구(UX-menu-cost-ratio-calculator-01 3절 문구 그대로)를 돌려준다. 재료를 고르지 않은 레시피 줄은 저장할 때 뺀다.
> - 무료 한도: 저장된 메뉴가 10개(`FREE_MENU_LIMIT`)이고 새 메뉴(id 없음)를 저장하면 `{ ok: false, reason: 'limit' }` 를 돌려주고 데이터를 바꾸지 않는다. 기존 메뉴 수정은 한도와 상관없다.
> - 재료 저장: 이름이 비거나 구매량·구매가가 0 이하이면 오류. 재료 수에는 한도가 없다.
> - 재료 삭제: 그 재료를 쓰는 메뉴가 있으면 화면이 `menusUsing` 으로 이름을 보이고 확인을 받는다. 확인하면 재료를 지우고 그 재료를 쓰는 레시피 줄도 뺀다(메뉴는 남는다).
> - 목표 원가율: 1~99 밖이면 오류 문구를 돌려주고 앞 값을 그대로 쓴다. 기본 30.

**편집 중 입력 보존(AC-006, UXDR-0001)**

> - 펼친 편집기의 입력은 `sessionStorage` 키 `mcr.draft.menu.v1`(메뉴)·`mcr.draft.ingredient.v1`(재료)에 입력할 때마다 쓴다. 화면이 다시 열리면 이 값으로 같은 편집기를 펼친다. 저장·취소하면 지운다.
> - 11번째 메뉴 저장이 `limit` 이면 초안을 남긴 채 `/pricing/?source=limit_reached` 로 이동한다. 가격 안내의 닫기는 앱 안에서 온 경우 `history.back()`, 바로 들어온 경우 `/app/` 로 간다.

**거래명세서 붙여넣기(AC-004)**

> - 붙여 넣은 글에 탭이 하나라도 있으면 탭으로, 없으면 쉼표로 칸을 나눈다. 줄 끝 `\r` 과 빈 줄은 뺀다. 열 수는 가장 긴 줄 기준이다.
> - 금액 칸은 쉼표·「원」·공백을 지운 뒤 양의 정수일 때만 쓴다. 금액을 읽지 못한 줄(머리줄 「품목 금액」 같은)은 미리보기에서 뺀다.
> - 품목은 앞뒤 공백을 지우고 재료 이름과 정확히 같을 때만 자동으로 맞춘다. 같은 이름 재료가 여럿이면 목록의 첫 재료다. 맞지 않는 줄은 `match: null` 이고 화면이 「맞는 재료 없음」 과 고르기·건너뛰기를 보인다.
> - 적용 전에는 데이터를 바꾸지 않는다. 적용은 맞춘 줄(건너뛰지 않은 줄)의 금액을 그 재료 구매가로 넣고 구매량은 그대로 둔다.

**지표와 동의(보내기 쪽)**

> - 측정 ID 는 `release.json` 의 `analytics.measurement_env` 이름 `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 환경 변수로 빌드 때 받는다. 값을 코드에 적지 않는다. 비어 있으면 gtag 스크립트를 싣지 않는다.
> - **동의 전에는 GA4 를 부르지 않는다.** gtag 스크립트도 동의한 뒤에만 싣는다. 거절하면 그 브라우저에서 끝까지 보내지 않는다. 동의 값은 `localStorage` 키 `mcr.consent.v1`(`accepted`·`rejected`)에 둔다.
> - 화면을 연 이벤트(`page_view`·`pricing_viewed`)는 동의가 아직 없으면 그 화면에 한 건만 보류해 두고, 그 화면에서 「통계 허용」 을 누르면 그때 한 번 보낸다. 거절하거나 다른 화면으로 가면 버린다. 행동 이벤트는 보류하지 않는다.
> - gtag 는 `send_page_view: false` 로 설정하고 `page_view` 는 `/app/` 에서만 직접 보낸다.
> - 이벤트를 받는 쪽(시험)은 `window.dataLayer` 에 쌓인 `['event', <이름>, <매개변수>]` 로 관측한다. 동의하면 측정 ID 가 없어도 `dataLayer` 와 `gtag` 함수는 만든다.

**검색 노출(이 task 해당 부분)**

> - 정적 내보내기라 `/app/`·`/pricing/` 의 HTML 본문에 글이 들어 있다. `/app/` 는 저장소를 읽기 전 상태(메뉴 0개 빈 상태: 제목 「메뉴 원가율을 계산해 보세요」 와 설명)로 미리 렌더된다. 저장소는 `useSyncExternalStore` 로 읽어 하이드레이션 직후 저장된 목록으로 바뀐다.

## 3. analytics-spec 이 task 의 이벤트(원문 링크 줄과 세는 시점)

- 원본: Product `epics/menu-cost-ratio-calculator/analytics-spec.md`, git_blob `ca4ed8a7817e7536a4e4a8cae398ed8325ffc0a9`

> EVT-03 `page_view`: 매개변수 `page_location` = 지금 주소. `/app/` 화면을 열 때마다 한 번(탭으로 돌아올 때 포함). 동의 전이면 보류했다가 허용할 때 보낸다.
>
> EVT-04 `menu_saved`: 매개변수 `menu_count` = 저장 뒤 메뉴 수, `ingredient_count` = 그 메뉴의 레시피 줄 수(재료 수). 「메뉴 저장」 이 성공할 때마다(새 메뉴·수정 모두). 입력 오류나 한도로 막히면 보내지 않는다.
>
> EVT-05 `price_updated`: 매개변수 `method` = `manual`(재료 줄을 펼쳐 고침) | `paste`(거래명세서 붙여넣기 적용), `item_count` = 구매가가 실제로 바뀐 재료 수, `days_since_first_save` = 이 브라우저의 첫 메뉴 저장으로부터 지난 날 수(정수, 메뉴를 저장한 적 없으면 null). 저장·적용으로 구매가가 하나 이상 바뀐 때 한 번. 새 재료 저장과 값이 그대로인 저장은 보내지 않는다.
>
> EVT-06 `menu_limit_reached`: 매개변수 `menu_count` = 저장된 메뉴 수(10). 메뉴가 10개인 상태에서 새 메뉴 「메뉴 저장」 을 눌러 막힐 때마다.

## 4. 이 task 의 TC

- 원본: Product `epics/menu-cost-ratio-calculator/test-plan.md`, git_blob `6503dec0dea5a71fb4dc88c6ec47c616ff045c8d`
- TC-001~005 원문은 `context/TASK-0d.md` 2절(같은 blob)에 있다. 인수 시험 파일은 `apps/web/test/acceptance/tc-001.test.tsx`~`tc-005.test.tsx` 이고 QA 소유(TASK-0d)다. 이 task 는 시험 파일과 `apps/web/vitest.config.ts` 를 고치지 않는다.
- 숫자 확인(테스트 계획 N절): 원두 36원/g 이면 카페라테 720 + 555.6 = 1275.6 → 1,276원, 1276 ÷ 4500 = 28.4%; 아메리카노 720원, 720 ÷ 3500 = 20.6%(바뀌기 전 600 ÷ 3500 = 17.1%); 따뜻한 우유 250 × 2.5 = 625원, 625 ÷ 3000 = 20.8%; 진한 라테 45 × 30 = 1350원, 1350 ÷ 4500 = 30.0%.
