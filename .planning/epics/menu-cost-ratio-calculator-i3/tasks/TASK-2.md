<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: menu-cost-ratio-calculator-i3
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-menu-cost-ratio-calculator-i3-004, REQ-menu-cost-ratio-calculator-i3-005, UX-menu-cost-ratio-calculator-i3-01, UX-menu-cost-ratio-calculator-i3-02, UX-menu-cost-ratio-calculator-i3-03]
tested-by: [TC-menu-cost-ratio-calculator-i3-005, TC-menu-cost-ratio-calculator-i3-006, TC-menu-cost-ratio-calculator-i3-007]
decided-by: [ADR-0003, UXDR-0003, UXDR-0002]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i3/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i3/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 화면 루트 하나의 배너 여백과 바닥 링크 줄, 세 화면의 넓은 폭 두 단, 메뉴 줄 공용화와 검색 유입 판정(통합 흐름)

## 1. 목적

동의 배너가 떠 있을 때 아래 여백을 화면 루트(`body`) 한 곳에서만 배너 높이만큼 늘리고, 바닥 링크 줄이 자기 아래 여백 16 을 갖게 해 AC-007 의 두 간격을 같게 한다(UXDR-0003). 세 화면이 폭 375·1280 에서 넘치지 않고 배너가 주 버튼을 가리지 않게 하며, 증분 2 에서 남은 넓은 폭 두 단 배치를 끝낸다. ADR-0003 이 받은 증분 2 발견 둘(메뉴 줄의 `MenuRowSummary` 공용화, 검색 유입 판정 범위)을 함께 처리한다. 모든 구현 task 에 기대는 마지막 통합 흐름 task 라 S6 가 배포 전에 거르는 검사(운영 빌드·seo_static·ui_lint)와 세 화면에 걸친 TC 를 여기서 본다.

웹 venture 기본 task 가운데 SEO 파일과 바닥 법적 링크는 앞 증분에서 이미 들어왔고 이 task 가 검사로 다시 확인한다(INDEX N절).

- 연결되는 brief 능력 (Capability): 세 화면이 좁은 폭과 넓은 폭에서 배너가 떠 있어도 주 버튼을 온전히 보이기(REQ-004), 배너가 떠 있을 때 아래 여백이 배너 높이만큼만 늘기(REQ-005).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사장이 폰과 계산대 PC 에서 소개·메뉴 원가·가격 안내를 가로 스크롤 없이 보고, 동의 배너가 떠 있어도 맨 아래 버튼과 바닥 링크를 가리지 않은 채 쓴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/app/globals.css`: `body` 를 ADR-0003 6절 규칙(`min-height: 100vh; min-height: 100dvh; box-sizing: border-box; display: flex; flex-direction: column; padding-bottom: var(--consent-banner-h, 0px)`)으로, `main { flex: 1 0 auto }` 를 더한다. `@utility pb-consent` 를 지운다. `html` 의 `scroll-padding-bottom` 은 그대로 둔다
  - `apps/web/app/layout.tsx`: `body` 가 화면 루트다. 마지막 흐름 자식이 `SiteFooter`, 그 뒤 `ConsentBanner`(fixed)
  - `apps/web/components/app-shell.tsx`·`apps/web/components/pricing/pricing-view.tsx`·`apps/web/components/ingredients-screen.tsx`: `pb-consent`·`max-w-shell`·자체 `min-h-dvh` 를 빼고 머리줄·탭·본문이 `PageFrame` 을 쓴다. 본문은 `main` 이다. 폭 960 이상에서 메뉴 원가는 왼쪽(최대 680) + 오른쪽(320, 잠금 묶음 `position: sticky; top`), 가격 안내는 왼쪽 + 오른쪽(400), 재료 단가표는 왼쪽(최대 680) 한 열
  - `apps/web/components/menu-cost-screen.tsx`·`apps/web/components/menu-cost/menu-row.tsx`·`apps/web/components/menu-row-summary.tsx`: 접힌 메뉴 줄을 `MenuRowSummary` 로 그린다(`keys` 로 증분 1 Key 를 넘기고 `overTarget` 으로 목표 초과 표시). 줄 머리 버튼은 메뉴 원가 화면만 감싼다. 폭 960 이상 오른쪽 단에 TASK-1 의 `LockedFeatures` 를 옮겨 둔다
  - `apps/web/components/menu-cost/menu-editor.tsx`(레시피 줄 격자 `92px minmax(0,1fr) 80px 44px`, 입력란 `min-width: 0`). 이미 그 꼴이면 고치지 않는다
  - `apps/web/components/site-footer.tsx`: `footerOperatorKey` 구현과 「운영자 정보」 의 `data-ux-key`, 바닥 링크 줄 위 여백 8·아래 여백 16
  - `apps/web/components/landing-screen.tsx`: 소개 화면 바닥 줄이 아래 여백 16 을 스스로 갖게 한다(Key 와 문구는 바꾸지 않는다)
  - `apps/web/lib/analytics.ts`: `isSearchReferrer` 의 판정 범위를 ADR-0003 6절대로 좁힌다(시그니처 그대로)
  - 함께 고치는 엔지니어 소유 단위 시험: `apps/web/lib/analytics.test.ts`·`components/site-footer.test.tsx`·`components/menu-cost-screen.test.tsx`·`components/landing-screen.test.tsx`·`components/consent-banner.test.tsx`(필요할 때만)
- 명시적 제외 (non-goals): 잠금 버튼·가격 안내 진입·이벤트 동작(TASK-1 이 끝냈다. 자리만 옮긴다). 동의 배너의 문구·버튼·높이 재기 변경. 재료 단가표의 붙여넣기 묶음을 오른쪽 단으로 옮기기. `package-lock.json` 의 `"peer": true` 4건 손대기(ADR-0003 이 그대로 두기로 했다). DESIGN.md 색 변경. 탭 이동 방식과 재료 고르기 select 변경. 스모크 문구 변경. 인수 시험과 `apps/web/vitest.config.ts`(QA 소유), `firebase.json`·`.github/`(인프라 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-1 의 잠금 흐름(TC-menu-cost-ratio-calculator-i3-001~004 green 유지). 증분 1 TC-menu-cost-ratio-calculator-001~008(메뉴 줄·편집기 Key 값 그대로). 증분 2 TC-menu-cost-ratio-calculator-i2-001(첫 화면을 `[data-consent-banner]` 로 잰다)·002(소개 화면의 `MenuRowSummary`)·006·009(검색 리퍼러 `https://www.google.com/`·`https://search.naver.com/...` 는 좁힌 범위에서도 검색). `body` 를 flex 로 바꿀 때 세 화면 위쪽 간격(바깥 여백 겹침이 사라진다, ADR-0003 Negative).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(잠금 묶음과 진입 안내가 있어야 TC-005·006·007 이 green 이 된다. `menu-cost-screen.tsx` 를 TASK-1 다음에 고친다).
- 외부 자원·결정: ADR-0003 2절·6절과 ADR-0002 레이아웃 사본(context/TASK-2.md, context/TASK-0a.md 1절), 화면 명세 01·02·03 과 UXDR-0002·0003·DESIGN.md(brief 4절), 배포 명세(context/TASK-2.md 4절).

## 4. 검증 기준

- [ ] V1: `npm --prefix apps/web run build:acceptance` 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 가 종료 코드 0 이다. TC-menu-cost-ratio-calculator-i3-005·006·007(integration)이 green 이고 건너뛴 시험이 없다.
- [ ] V2: 같은 실행에서 TC-menu-cost-ratio-calculator-i3-001~004, 증분 1 TC-menu-cost-ratio-calculator-001~008, 증분 2 TC-menu-cost-ratio-calculator-i2-001·002·006·009 가 모두 green 이다(회귀).
- [ ] V3: 단위 시험에 다음 단언이 있고 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다(unit). (가) `isSearchReferrer` 가 `https://www.google.com/`·`https://www.google.co.kr/`·`https://google.de/`·`https://www.google.com.au/`·`https://search.naver.com/search.naver?query=x`·`https://m.search.naver.com/`·`https://search.daum.net/`·`https://www.bing.com/`·`https://search.yahoo.com/`·`https://duckduckgo.com/` 에 참이고 `https://blog.naver.com/x`·`https://cafe.naver.com/x`·`https://cafe.daum.net/x`·`https://news.google.com/`·`https://www.naver.com/`·빈 문자열·잘못된 주소에 거짓이며 `utm_medium` 규칙이 그대로다. (나) `footerOperatorKey` 가 `/app/`·`/app` 에 `UX_I3.appOperatorLink`, `/pricing/`·`/pricing` 에 `UX_I3.pricingOperatorLink`, `/app/ingredients/`·`/` 에 `undefined` 를 돌려준다. (다) `MenuCostScreen` 의 메뉴 줄에 증분 1 Key 아홉(`01.menu_row`·`menu_toggle`·`menu_name`·`menu_price`·`menu_ratio`·`over_target`·`menu_cost`·`menu_margin`·`suggested_price`)이 지금 값 그대로 달린다.
- [ ] V4: `cd apps/web && npm ci && npx next build`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit` 가 모두 종료 코드 0 이다. 운영 빌드는 `release.json` 의 `build.command` 와 같은 명령이다(static).
- [ ] V5: V4 의 운영 빌드에 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --no-faq` 를 돌리면 찾은 것이 0건이다. 바닥 법적 링크(`legal_link_missing`)도 0건이다(static).
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(static).
- [ ] V7: `apps/web/app/` 과 `apps/web/components/` 에서 Grep 으로 `pb-consent` 와 `max-w-shell` 을 찾으면 0건이다. `apps/web/app/globals.css` 에서 `padding-bottom` 이 든 줄은 `body` 규칙의 `var(--consent-banner-h, 0px)` 한 곳뿐이다(배너 여백을 정하는 곳이 하나다, static).
- [ ] V8: `web_shot.py` 로 `/`·`/app/`(메뉴가 있을 때)·`/pricing/?source=history_locked` 를 폭 375·1280 에서 찍어 PR 에 적는다(static). 볼 것: 두 폭 모두 가로 넘침이 없다. 폭 1280 에서 머리줄 이름과 본문의 왼쪽 기준선이 같고 메뉴 원가·가격 안내가 두 단이며 잠금 묶음이 오른쪽 단에 붙는다. 세 화면 위쪽 간격이 증분 2 와 같다. 동의 배너가 주 버튼을 가리지 않는다. 견주는 글은 brief 4.1~4.7절과 context/TASK-2.md 2절이다.
- [ ] V9: `git diff --name-only epic/menu-cost-ratio-calculator-i3...HEAD` 결과에 `apps/web/test/`·`apps/web/vitest.config.ts`·`apps/web/lib/ux-keys.ts`·`package-lock.json`·`apps/web/package-lock.json`·`firestore.rules`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(static).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- V1 은 인수 시험용 빌드(`build:acceptance`, 주소 `http://127.0.0.1:5005`), V4·V5 는 운영 빌드(주소 `https://menu-wonga.web.app`)다. 인수 시험용 빌드 뒤에 단위 시험만 돌리면 `lib/build-output.test.ts` 가 주소 불일치로 실패할 수 있으므로 게이트는 운영 빌드 줄부터 다시 돌린다.
- 이 task 가 TASK-1 에 기대는 까닭: TC-005·006·007 은 소개·메뉴 원가(잠금 묶음)·가격 안내(진입 안내)를 한 시험에서 본다. 잠금 요소가 없으면 이 task 혼자 green 으로 만들 수 없다(테스트 계획 N절 「S4a 에 알림」, plan-qa-07).
- 검색 유입 판정 범위를 바꾼 날은 이 task 의 머지일이 아니라 배포일이다. S6 배포 리포트가 배포일을 적고 S7 이 증분 2 MET-04(`landing_search_viewed`)를 그날 전후로 나눠 읽는다(ADR-0003 N절). 이 task 는 PR 본문에 「`isSearchReferrer` 판정 범위 변경」 을 한 줄로 적는다.
- `apps/web/lib/build-output.test.ts` 는 운영 빌드 산출물을 본다. `body` 규칙이나 페이지 구조를 바꿔 그 단언이 깨지면 바뀐 동작에 맞춰 이 task 가 함께 고친다(엔지니어 소유 단위 시험).
- 남은 위험: 다크 모드와 키보드만으로 도는 흐름(Tab 으로 잠금 버튼 → 가격 안내 → 폼)은 자동 TC 가 없다. V8 의 화면 찍기 때 한 번 보고 PR 에 적는다.
- 남은 위험: `dvh` 를 못 쓰는 브라우저는 `min-height: 100vh` 로 받는다. 주소창이 접히는 폰 브라우저에서는 배너를 닫은 뒤 바닥 간격이 주소창 높이만큼 달라 보일 수 있다. 시험 창(Chromium)에서는 두 값이 같다.
