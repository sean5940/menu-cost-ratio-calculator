<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: menu-cost-ratio-calculator-i3
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-menu-cost-ratio-calculator-i3-001, REQ-menu-cost-ratio-calculator-i3-002, REQ-menu-cost-ratio-calculator-i3-003, UX-menu-cost-ratio-calculator-i3-02, UX-menu-cost-ratio-calculator-i3-03]
tested-by: [TC-menu-cost-ratio-calculator-i3-001, TC-menu-cost-ratio-calculator-i3-002, TC-menu-cost-ratio-calculator-i3-003, TC-menu-cost-ratio-calculator-i3-004, TC-menu-cost-ratio-calculator-008]
decided-by: [ADR-0003, UXDR-0003]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i3/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i3/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 잠금 버튼 둘과 가격 안내 잠금 진입, 가격 안내·사전 등록 이벤트의 source

## 1. 목적

메뉴가 하나 이상 저장된 메뉴 원가 화면에 「단가 변동 이력」·「인쇄용 원가표」 잠금 버튼 묶음을 두고(화면 명세 02), 누르면 그 버튼의 `source` 로 가격 안내를 열어 진입 안내를 보인다(화면 명세 03). 가격 안내 조회와 사전 등록 이벤트에 진입 경로를 싣고 잠금 진입일 때만 보조 이벤트를 보낸다. 이 증분의 must AC 넷(AC-001~004)이 모두 이 task 로 끝난다. 시간 상자 기한에 걸리지 않게 여백·넘침 task(TASK-2)보다 앞에 둔다(ADR-0003 N절).

웹 venture 기본 task 가운데 지표 이벤트(잠금·가격 안내 쪽)가 이 task 에 묶였다(lite 의 task 상한, INDEX N절).

- 연결되는 brief 능력 (Capability): 잠금 버튼 둘 보이기(REQ-001), 잠금 버튼으로 가격 안내 열기(REQ-002), 사전 등록 이벤트에 진입 경로 싣기(REQ-003).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 메뉴를 하나라도 넣은 사장이 메뉴 원가 화면에서 유료 예정 기능 둘을 보고, 누르면 그 기능이 아직 준비 중이라는 안내와 가격·출시 알림 신청을 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/nav.ts`: `isLockedSource`(잠금 둘에만 참)·`parsePricingSource`(넷은 그대로, 그 밖·없는 값은 `nav`) 구현. `apps/web/lib/nav.test.ts` 에 경계값 단언
  - `apps/web/lib/analytics.ts`: `preregister_submitted` 의 매개변수에 `source: PricingSource` 를 더하는 타입 한 줄만. `trackView`·`isSearchReferrer` 는 고치지 않는다
  - `apps/web/components/locked-features.tsx`: 묶음 `UX_I3.lockedGroup`(aria-label 「유료 예정 기능」), 링크 둘(`href` 는 `ROUTES.pricing(LOCKED_SOURCE[feature])`, 누르면 `track(locked_feature_clicked)` 뒤 `navigator.push`), 버튼마다 `lockedLabel`·`lockedBadge` 와 `aria-hidden` 자물쇠 아이콘, 아래 `lockedNote`. 모양은 DESIGN.md 「잠금 버튼」(brief 4.7절). `apps/web/components/icons.tsx` 에 자물쇠 아이콘
  - `apps/web/components/menu-cost-screen.tsx`: 메뉴가 하나 이상이면 「메뉴 추가」 아래 구분선 뒤에 `LockedFeatures`. 마운트된 동안 처음 그릴 때 `trackView(locked_feature_viewed { menu_count })` 한 번. 0개면 그리지도 보내지도 않는다. 폭 960 이상 오른쪽 단 배치는 TASK-2 가 한다
  - `apps/web/components/pricing-screen.tsx`·`apps/web/components/pricing/pricing-view.tsx`·`apps/web/components/pricing/preregister-form.tsx`: 진입 안내 `UX_I3.pricingLockedNotice`(화면 명세 03 문구, 한도 안내 자리), `pricing_viewed` 뒤 잠금일 때 `locked_pricing_viewed`, `PreregisterForm` 이 `source` 를 받아 `preregister_submitted { plan, source }` 뒤 잠금일 때 `locked_preregister_submitted { plan, source }`. 「다시 보내기」 성공도 같은 `source`
  - `apps/web/components/screen-hosts.tsx`: `PricingHost` 가 `parsePricingSource(useSearchParams().get('source'))` 로 읽는다
  - 함께 고치는 엔지니어 소유 단위 시험: `apps/web/components/pricing-screen.test.tsx`·`menu-cost-screen.test.tsx`·`pricing-keys.test.ts`·`ux-keys.test.ts`
- 명시적 제외 (non-goals): 단가 변동 이력·인쇄 기능 자체(spec 6절). 잠금 버튼을 메뉴 줄마다 두기. Firestore 문서 칸과 `firestore.rules` 변경. 가격·요금 주기·폼 동작과 문구 변경. 동의 배너 여백·페이지 뼈대·바닥 링크 Key·폭 960 이상 두 단·`isSearchReferrer`·메뉴 줄의 `MenuRowSummary` 교체(TASK-2). `lib/ux-keys.ts` 고치기(TASK-0a 가 값까지 썼다). 인수 시험과 `apps/web/vitest.config.ts`(QA 소유), `firebase.json`·`.github/`(인프라 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 증분 1 TC-menu-cost-ratio-calculator-001~007(편집기·붙여넣기·한도 안내·가격 안내 닫기)과 증분 2 TC-menu-cost-ratio-calculator-i2-001·002·006·009. `/pricing/` 첫 HTML 의 `PricingFallback`(지표를 보내지 않고 h1 이 하나). 증분 1 요소의 UX Key(바꾸지 않는다). 미리 렌더된 `/app/` HTML(메뉴 0개 빈 상태)에는 잠금 버튼이 없어야 한다(하이드레이션 어긋남을 피한다).

## 3. 의존성

- 선행 task: TASK-0m.
- 외부 자원·결정: ADR-0003 2절·6절과 ADR-0002 2절 사본(context/TASK-1.md, context/TASK-0a.md 1절), 화면 명세 02·03 과 UXDR-0002·0003·DESIGN.md(brief 4.2·4.3·4.5·4.6·4.7절), analytics-spec EVT-01~06(context/TASK-1.md 3절).

## 4. 검증 기준

- [ ] V1: `npm --prefix apps/web run build:acceptance` 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 를 돌리면 TC-menu-cost-ratio-calculator-i3-001·002(widget), TC-menu-cost-ratio-calculator-i3-003·004(integration), 증분 1 TC-menu-cost-ratio-calculator-008(integration)이 green 이고 건너뛴 시험이 없다.
- [ ] V2: 같은 실행에서 증분 1 TC-menu-cost-ratio-calculator-001~007 과 증분 2 TC-menu-cost-ratio-calculator-i2-001·002·006·009 가 모두 green 이다(회귀). TC-menu-cost-ratio-calculator-i3-005·006·007 의 결과는 이 task 의 판정에 넣지 않는다(TASK-2 몫).
- [ ] V3: 단위 시험에 다음 단언이 있고 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다(unit). (가) `parsePricingSource` 가 `limit_reached`·`nav`·`history_locked`·`print_locked` 를 그대로 돌려주고 `null`·`undefined`·빈 문자열·모르는 값·대소문자가 다른 값에 `nav` 를 돌려준다. (나) `isLockedSource` 가 잠금 둘에만 참이다. (다) `MenuCostScreen` 에서 메뉴를 하나 더 저장하거나 편집기를 여닫아도 `locked_feature_viewed` 가 다시 나가지 않는다. (라) `PricingScreen` 이 `source` limit_reached 면 한도 안내만, 잠금 값이면 진입 안내만, nav 면 둘 다 그리지 않는다. (마) 「다시 보내기」 로 성공해도 `preregister_submitted` 의 `source` 가 처음 값이다.
- [ ] V4: `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npm ci && npx next build` 가 모두 종료 코드 0 이다(static).
- [ ] V5: `apps/web/components/` 에서 시험 파일을 빼고 Grep 으로 `UX_I3.lockedHistory` 와 `UX_I3.lockedPrint` 를 찾으면 `locked-features.tsx` 한 파일에만 있다(메뉴 줄마다 되풀이하지 않는다). 같은 범위에서 `menu_cost_ratio_calculator_i2.02.locked` 와 `menu_cost_ratio_calculator_i2.03.locked` 가 0건이다(`_i2` 잠금 Key 를 남기지 않는다, static).
- [ ] V6: `git diff --name-only epic/menu-cost-ratio-calculator-i3...HEAD` 결과에 `firestore.rules`·`apps/web/lib/ux-keys.ts`·`apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(static).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- V1 은 인수 시험용 빌드(`build:acceptance`, 주소 `http://127.0.0.1:5005`), V4 는 운영 빌드다. 인수 시험용 빌드 뒤에 단위 시험만 돌리면 `lib/build-output.test.ts` 가 주소 불일치로 실패할 수 있으므로 게이트는 운영 빌드 줄부터 다시 돌린다.
- 증분 1 TC-menu-cost-ratio-calculator-008 을 `tested-by` 에 둔 까닭: 그 시험은 이미 `source: 'nav'` 를 단언하고 지금 red 다. 이 task 가 `preregister_submitted` 에 `source` 를 실어야 green 으로 돌아온다(테스트 계획 5절). 다른 에픽 TC ID 를 적은 것은 증분 2 계획과 같은 방식이다.
- TC-002 는 `MenuCostScreen` 의 잠금 버튼, `parsePricingSource`, `PricingScreen` 의 진입 안내·보조 이벤트를 한 시험에서 본다. 그래서 셋을 이 task 하나에 묶었다(테스트 계획 N절 「S4a 에 알림」).
- 측정 ID 는 코드에 적지 않는다. 이메일 값은 어떤 이벤트에도 싣지 않는다.
- 남은 위험: 폰에서 메뉴가 많으면 잠금 묶음이 화면 아래로 밀려 `locked_feature_viewed` 가 실제로 본 사람보다 많이 센다(UXDR-0002 Negative). 설계가 받아들인 것이라 고치지 않는다.
