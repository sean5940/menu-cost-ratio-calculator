<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: menu-cost-ratio-calculator-i2
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-menu-cost-ratio-calculator-i2-003, REQ-menu-cost-ratio-calculator-i2-004, REQ-menu-cost-ratio-calculator-i2-005, REQ-menu-cost-ratio-calculator-i2-007, UX-menu-cost-ratio-calculator-i2-02, UX-menu-cost-ratio-calculator-i2-03]
tested-by: [TC-menu-cost-ratio-calculator-i2-003, TC-menu-cost-ratio-calculator-i2-004, TC-menu-cost-ratio-calculator-i2-005, TC-menu-cost-ratio-calculator-i2-007, TC-menu-cost-ratio-calculator-i2-008, TC-menu-cost-ratio-calculator-008]
decided-by: [ADR-0002, UXDR-0002]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 잠금 버튼과 가격 안내 잠금 진입, 사전 등록 이벤트의 source, 세 화면의 넓은 폭 두 단(통합 흐름)

## 1. 목적

메뉴 원가 화면에 「단가 변동 이력」·「인쇄용 원가표」 잠금 버튼 묶음을 두고(화면 명세 02), 누르면 그 버튼의 `source` 로 가격 안내를 열어 진입 안내를 보이며(화면 명세 03), 사전 등록 이벤트에 진입 경로를 싣는다. 메뉴 원가·재료 단가표·가격 안내가 TASK-1 의 안쪽 틀을 쓰게 하고 폭 960 이상에서 두 단으로 나눈다. 모든 구현 task 에 기대는 마지막 통합 흐름 task 라 S6 가 배포 전에 거르는 검사(운영 빌드·seo_static·ui_lint)와 세 화면에 걸친 TC(가로 넘침, 배너 겹침)를 여기서 본다.

웹 venture 기본 task 가운데 잠금·가격 안내 쪽 지표 이벤트가 이 task 에 묶였다(lite 의 task 상한. INDEX N절).

- 연결되는 brief 능력 (Capability): 잠금 버튼 둘 보이기(REQ-003), 잠금 버튼으로 가격 안내 열기(REQ-004), 사전 등록 이벤트에 진입 경로 싣기(REQ-005), 세 화면이 폭 375·1280 에서 넘치지 않고 배너가 주 버튼을 가리지 않기(REQ-007).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 메뉴를 하나라도 넣은 사장이 메뉴 원가 화면에서 유료 예정 기능 둘을 보고, 누르면 가격과 출시 알림 신청을 본다. 세 화면이 폰과 계산대 PC 에서 가로로 넘치지 않고 주 버튼이 동의 배너에 가리지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/nav.ts`(`isLockedSource`·`parsePricingSource` 구현)와 `apps/web/lib/nav.test.ts`
  - `apps/web/components/locked-features.tsx`(Key `02.locked_group`·`locked_history`·`locked_print`·`locked_label`·`locked_badge`·`locked_note`, 자물쇠 아이콘 `aria-hidden`, 이벤트 `locked_feature_clicked`), `apps/web/components/icons.tsx`(자물쇠 아이콘), `apps/web/components/menu-cost-screen.tsx`(메뉴가 하나 이상이면 「메뉴 추가」 아래에 묶음, `locked_feature_viewed` 를 마운트 동안 한 번), `apps/web/components/menu-cost/`(레시피 줄 격자 `92px minmax(0,1fr) 80px 44px` 와 입력란 `min-width: 0`)
  - `apps/web/components/pricing-screen.tsx`·`apps/web/components/pricing/`(진입 안내 `03.locked_notice`, `locked_pricing_viewed`, `preregister_submitted` 의 `source` 와 `locked_preregister_submitted`. `source` 를 `PreregisterForm` 까지 넘긴다), `apps/web/components/screen-hosts.tsx`(가격 안내 host 가 `parsePricingSource` 로 읽는다), `apps/web/lib/analytics.ts`(`preregister_submitted` 의 매개변수에 `source` 를 더하는 타입 한 줄만. `trackView`·`isSearchReferrer` 는 TASK-1 것을 그대로 쓴다)
  - `apps/web/components/app-shell.tsx`·`apps/web/components/pricing/pricing-view.tsx`·`apps/web/components/ingredients-screen.tsx`(머리줄·탭·본문이 `PageFrame` 을 쓴다. 폭 960 이상에서 메뉴 원가는 왼쪽 최대 680 + 오른쪽 320(잠금 묶음, 스크롤해도 붙어 보임), 가격 안내는 왼쪽 + 오른쪽 400, 재료 단가표는 왼쪽 최대 680 한 열), `apps/web/app/globals.css`(필요한 폭 토큰만. 색 토큰은 TASK-1 이 맞췄다)
  - 함께 고치는 엔지니어 소유 단위 시험: `apps/web/components/pricing-screen.test.tsx`·`menu-cost-screen.test.tsx`·`pricing-keys.test.ts`·`ux-keys.test.ts`
- 명시적 제외 (non-goals): 단가 변동 이력·인쇄 기능 자체(PRD 6절 다음 증분. 버튼은 가격 안내로 가는 링크일 뿐이다). 잠금 버튼을 메뉴 줄마다 두기. Firestore 문서에 `source` 넣기와 `firestore.rules` 변경. 재료 단가표의 거래명세서 붙여넣기 묶음을 오른쪽 단으로 옮기기(ADR-0002 가 하지 않기로 했다). 가격·요금 주기·폼의 성공·형식 오류·전송 실패 동작과 문구 변경. 메뉴 한도(10개)와 `source` limit_reached·nav 동작 변경. 탭 이동 방식과 재료 고르기 select 변경(ADR-0002 가 그대로 두기로 했다). 소개 화면과 `app/` 아래 페이지 메타(TASK-1). 인수 시험과 `apps/web/vitest.config.ts`(QA 소유), `firebase.json`·`.github/`(인프라 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-1 의 소개 화면·동의 배너·`trackView`(TC-menu-cost-ratio-calculator-i2-001·002·006·009 green 유지). 증분 1 인수 시험 TC-menu-cost-ratio-calculator-001~007(편집기·붙여넣기·한도 안내·가격 안내 닫기). `/pricing/` 첫 HTML 의 `PricingFallback`(지표를 보내지 않고 h1 이 하나). 증분 1 요소의 UX Key(바꾸지 않는다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`trackView` 의 이름별 보류, `PageFrame`, 동의 배너의 `data-consent-banner`·여백, 소개 화면을 import 하거나 그대로 쓴다. TC-007·008 이 소개 화면까지 세 화면을 한 시험에서 본다).
- 외부 자원·결정: ADR-0002 2절·6절(context/TASK-2.md, context/TASK-0a.md 1절), 화면 명세 02·03 과 UXDR-0002·DESIGN.md(brief 4.2·4.3·4.5·4.6절), analytics-spec EVT-01~06(context/TASK-2.md 3절).

## 4. 검증 기준

- [ ] V1: `npm --prefix apps/web run build:acceptance` 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 가 종료 코드 0 이다. TC-menu-cost-ratio-calculator-i2-003·004(widget), TC-menu-cost-ratio-calculator-i2-005·007·008(integration), 증분 1 TC-menu-cost-ratio-calculator-008(고친 단언 `{ plan: 'yearly', source: 'nav' }`)이 green 이고 건너뛴 시험이 없다.
- [ ] V2: 같은 실행에서 TASK-1 의 TC-menu-cost-ratio-calculator-i2-001·002·006·009 와 증분 1 TC-menu-cost-ratio-calculator-001~007 이 모두 green 이다(회귀).
- [ ] V3: 단위 시험에 다음 단언이 있고 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다(unit). (가) `parsePricingSource` 가 `limit_reached`·`nav`·`history_locked`·`print_locked` 를 그대로 돌려주고 `null`·`undefined`·빈 문자열·모르는 값·대소문자가 다른 값에 `nav` 를 돌려준다. (나) `isLockedSource` 가 잠금 둘에만 참이다. (다) `MenuCostScreen` 에서 메뉴를 하나 더 저장하거나 편집기를 여닫아도 `locked_feature_viewed` 가 다시 나가지 않는다. (라) `PricingScreen` 이 `source` limit_reached 면 한도 안내만, 잠금 값이면 진입 안내만, nav 면 둘 다 그리지 않는다.
- [ ] V4: `cd apps/web && npm ci && npx next build`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit` 가 모두 종료 코드 0 이다(static).
- [ ] V5: V4 의 운영 빌드에 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --no-faq` 를 돌리면 찾은 것이 0건이다(static).
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(static).
- [ ] V7: `web_shot.py` 로 `/`·`/app/`·`/pricing/?source=history_locked` 를 폭 375·1280 에서 찍어 PR 에 적는다(static). 볼 것: 두 폭 모두 가로 넘침이 없다. 폭 1280 에서 머리줄 이름과 본문의 왼쪽 기준선이 같고 메뉴 원가(메뉴가 있을 때)·가격 안내가 두 단이다. 잠금 버튼이 주 행동 색을 쓰지 않는다. 동의 배너가 주 버튼을 가리지 않는다. 견주는 글은 brief 4.2·4.3·4.5절과 context/TASK-2.md 2절의 폭 규칙이다.
- [ ] V8: `apps/web/components/` 에서 Grep 으로 `02.locked_history` 와 `02.locked_print` 를 찾으면 시험 파일을 빼고 `locked-features.tsx` 한 파일에만 있다(메뉴 줄마다 되풀이하지 않는다). `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과에 `firestore.rules` 가 없다(문서 칸과 규칙을 바꾸지 않는다. TC-005 가 문서 키 셋을 관측한다, static).
- [ ] V9: `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과에 `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(static).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- V1 은 인수 시험용 빌드(`build:acceptance`, 주소 `http://127.0.0.1:5005`), V4·V5 는 운영 빌드(주소 `https://menu-wonga.web.app`)다. 인수 시험용 빌드 뒤에 단위 시험만 돌리면 `lib/build-output.test.ts` 가 주소 불일치로 실패하므로 게이트는 운영 빌드 줄부터 다시 돌린다.
- 증분 1 TC-menu-cost-ratio-calculator-008 을 `tested-by` 에 둔 까닭: TASK-0d 가 그 시험의 단언을 `source: 'nav'` 로 고쳐 두었고 이 task 가 `preregister_submitted` 에 `source` 를 실어야 green 으로 돌아온다(ADR-0002 2절 「증분 1 인수 시험에 미치는 영향」).
- TC-004 는 `MenuCostScreen` 의 잠금 버튼, `parsePricingSource`, `PricingScreen` 의 진입 안내·보조 이벤트를 한 시험에서 본다. 그래서 셋을 이 task 하나에 묶었다(테스트 계획 N절 「S4a 에 알림」).
- 미리 렌더된 `/app/` HTML(메뉴 0개 빈 상태)에는 잠금 버튼이 없다. 저장소를 읽은 뒤에만 그린다(하이드레이션 어긋남을 피한다).
- 측정 ID 는 코드에 적지 않는다. 이메일 값은 어떤 이벤트에도 싣지 않는다.
- 남은 위험: 폰에서 메뉴가 많으면 잠금 묶음이 화면 아래로 밀린다. `locked_feature_viewed` 는 묶음이 그려졌을 때 나가서 실제로 본 사람보다 많이 센다(UXDR-0002 Negative). 설계가 받아들인 것이라 고치지 않는다.
- 남은 위험: 다크 모드와 키보드만으로 도는 흐름(Tab 으로 잠금 버튼 → 가격 안내 → 폼)은 자동 TC 가 없다. V7 의 화면 찍기 때 한 번 보고 PR 에 적는다.
