<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: menu-cost-ratio-calculator-i2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-menu-cost-ratio-calculator-i2-001, REQ-menu-cost-ratio-calculator-i2-002, REQ-menu-cost-ratio-calculator-i2-006, REQ-menu-cost-ratio-calculator-i2-007, UX-menu-cost-ratio-calculator-i2-01]
tested-by: [TC-menu-cost-ratio-calculator-i2-001, TC-menu-cost-ratio-calculator-i2-002, TC-menu-cost-ratio-calculator-i2-006, TC-menu-cost-ratio-calculator-i2-009]
decided-by: [ADR-0002, UXDR-0002]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i2/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 소개 화면(/)과 검색·공유 머리 정보, 화면 이벤트 보류 규칙, 안쪽 틀과 동의 배너 여백

## 1. 목적

첫 주소 `/` 를 정적 소개 화면으로 채운다(화면 명세 01). 검색·공유용 머리 정보(title·description·canonical·1200x630 PNG 공유 그림·sitemap·llms.txt·JSON-LD)를 맞추고, 소개 화면의 지표 이벤트 셋을 심는다. 뒤 task 가 함께 쓰는 바탕 셋도 여기서 채운다: 화면을 연 이벤트를 이름마다 한 건씩 보류하는 `trackView`, 안쪽 틀 `PageFrame`, 동의 배너의 `data-consent-banner`·높이 변수·본문 아래 여백, DESIGN.md 에 맞춘 색 토큰.

웹 venture 기본 task 가운데 SEO 파일과 소개 화면의 바닥 법적 링크, 소개 화면 쪽 지표 이벤트·동의가 이 task 에 묶였다(lite 의 task 상한. INDEX N절).

- 연결되는 brief 능력 (Capability): 첫 주소 소개 화면(REQ-001), 「계산 시작」 으로 메뉴 원가 화면 가기(REQ-002), 검색·공유 머리 정보(REQ-006), 동의 배너가 주 버튼을 가리지 않는 바탕(REQ-007 의 배너·틀 쪽).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 처음 온 사장이 `/` 에서 이 도구가 무엇인지 읽고 스크롤 없이 「계산 시작」 을 눌러 `/app/` 으로 간다. 검색 엔진과 공유 미리보기가 `/` 의 제목·설명·그림을 읽는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/landing-screen.tsx`(화면 명세 01 의 문구·Key 전부, 이벤트 `landing_viewed`·`landing_search_viewed`·`landing_cta_clicked`), `apps/web/components/menu-row-summary.tsx`(표시 전용 메뉴 줄. 소개 화면의 계산 예시가 쓴다), `apps/web/components/screen-hosts.tsx` 의 `LandingHost`(`document.referrer` 를 넘긴다)
  - `apps/web/app/page.tsx`(지금은 `/app/` 페이지를 다시 내보낸다. 소개 페이지와 자기 `metadata`·`SoftwareApplication` JSON-LD 로 바꾼다), `apps/web/app/app/page.tsx`·`apps/web/app/pricing/page.tsx` 의 `metadata`(canonical 자기 경로, `og:image` PNG. `/pricing/` 의 title·description 은 그대로), `apps/web/app/sitemap.ts`(`/`·`/app/`·`/pricing/`), `apps/web/app/llms.txt/route.ts`
  - `apps/web/lib/site.ts`(`OG_IMAGE_PATH` 를 `/og-image.png` 로, `/` 용 메타·JSON-LD·llms 줄), `apps/web/public/og-image.png`(1200x630), `apps/web/scripts/make-og-image.mjs`(그림을 다시 만드는 스크립트. 색은 DESIGN.md 값만 쓴다), `apps/web/public/og-image.svg` 삭제. 스크립트를 부르는 `apps/web/package.json` 스크립트 한 줄(`og:image`)
  - `apps/web/lib/analytics.ts`(`trackView`: 동의 전이면 이벤트 이름마다 한 건 보류, 허용하면 보류한 순서대로, 거절하거나 화면을 떠나면 버림. `isSearchReferrer`)
  - `apps/web/components/page-frame.tsx`(최대 폭 1080, 좌우 여백 폭 960 이상 32·그 아래 16), `apps/web/components/consent-banner.tsx`(루트 `data-consent-banner`, 같은 폭의 보조 버튼 둘, 안쪽 틀), `apps/web/app/layout.tsx`(바닥 링크와 배너가 안쪽 틀을 쓴다), `apps/web/app/globals.css`(`body` 의 `padding-bottom` 과 `html` 의 `scroll-padding-bottom` 을 `calc(var(--consent-banner-h, 0px) + 16px)` 로, 색 토큰을 DESIGN.md 표와 같게: dark-canvas·dark-error·dark-hairline·primary-hover·primary-busy 포함)
  - 함께 고치는 엔지니어 소유 단위 시험: `apps/web/lib/analytics.test.ts`, `apps/web/lib/site.test.ts`, `apps/web/lib/build-output.test.ts`, `apps/web/components/consent-banner.test.tsx`, 새 `apps/web/components/landing-screen.test.tsx`(context/TASK-1.md 6절)
- 명시적 제외 (non-goals): 잠금 버튼과 가격 안내 진입 안내·`preregister_submitted` 의 `source`(TASK-2). 메뉴 원가·재료 단가표·가격 안내 화면의 두 단 배치와 안쪽 틀 적용(TASK-2. 이 task 는 `app-shell.tsx`·`components/pricing/`·`components/menu-cost/`·`menu-cost-screen.tsx`·`pricing-screen.tsx`·`lib/nav.ts` 를 고치지 않는다). 소개 화면에서 `page_view` 보내기(보내지 않는다). FAQPage JSON-LD(`release.seo_faq` false). `/privacy/`·`/operator/` 페이지 내용(S6 가 만든다. 운영자 정보 값을 적지 않는다). 예시 숫자를 계산 코드로 내기(고정 문구다. `costMenu` 를 부르지 않는다). 인수 시험과 `apps/web/vitest.config.ts`(QA 소유), `firebase.json`·`.github/`(인프라 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 증분 1 인수 시험 TC-menu-cost-ratio-calculator-001~007(특히 TC-007: `PricingScreen` 에서 「통계 허용」 뒤 `pricing_viewed` 정확히 한 건), `/app/`·`/pricing/` 의 title·description 과 `/app/ingredients/` 의 noindex, `robots.txt`, 동의 배너의 문구와 `data-sdlc-consent` 값, 측정 ID 가 없으면 gtag 스크립트를 싣지 않는 동작.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브: 스텁, `firebase.json` 의 `/` 이동 삭제와 Hosting 에뮬레이터, 인수 시험).
- 외부 자원·결정: ADR-0002 2절·6절(context/TASK-1.md, context/TASK-0a.md 1절), 화면 명세 01 과 UXDR-0002·DESIGN.md(brief 4.1·4.5·4.6절), analytics-spec EVT-07·08·09 와 2절, release.json(context/TASK-1.md 5절).

## 4. 검증 기준

- [ ] V1: `npm --prefix apps/web run build:acceptance` 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 를 돌린 결과에서 TC-menu-cost-ratio-calculator-i2-001·002·006·009 가 green 이다(TC-002·009 widget, TC-001·006 integration). 같은 실행에서 TC-menu-cost-ratio-calculator-i2-003·004·005·007·008 과 증분 1 TC-menu-cost-ratio-calculator-008 은 TASK-2 몫이라 red 로 남고, 그래서 명령의 종료 코드는 0 이 아니다.
- [ ] V2: 같은 실행에서 증분 1 TC-menu-cost-ratio-calculator-001~007 이 모두 green 이다(회귀).
- [ ] V3: 단위 시험에 다음 단언이 있고 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다(unit). (가) `trackView` 가 동의 전에 이름이 다른 이벤트 둘을 받으면 허용 때 받은 순서대로 한 건씩 보내고, 같은 이름을 두 번 받으면 한 건만 보내며, 거절하거나 경로가 바뀐 뒤 허용하면 보내지 않는다. (나) `isSearchReferrer` 가 `https://www.google.com/`·`https://search.naver.com/…`·`https://search.daum.net/…`·`https://www.bing.com/…`·`https://search.yahoo.com/…`·`https://duckduckgo.com/` 에 참, 빈 문자열·주소가 아닌 글자·검색 엔진이 아닌 호스트·`google.com.example.net` 꼴에 거짓이고, `pageUrl` 의 `utm_medium` 이 `cpc` 면 거짓, `organic` 이면 참이다. (다) `LandingScreen` 이 `page_view` 를 보내지 않고 저장소(`mcr.data.v1`)에 메뉴가 있어도 같은 내용을 그린다.
- [ ] V4: `cd apps/web && npm ci && npx next build`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit` 가 모두 종료 코드 0 이다. `apps/web/out/` 에 `index.html`·`og-image.png`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있고 `og-image.svg` 가 없다(static).
- [ ] V5: V4 의 운영 빌드에 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --no-faq` 를 돌리면 찾은 것이 0건이다(바닥 법적 링크 `/privacy/`·`/operator/` 가 `index.html` 에 있고 세 색인 페이지의 title·description 이 서로 다르며 h1 이 하나씩이다, static).
- [ ] V6: V4 의 운영 빌드 `apps/web/out/index.html` 에서 Grep 으로 다음을 찾는다(static). `<title>메뉴 원가표: 카페·식당 메뉴 원가율 계산기</title>`, description 문구(context/TASK-0d.md 2절 TC-006 아래 줄), `rel="canonical" href="https://menu-wonga.web.app/"`, `og:image` 의 `https://menu-wonga.web.app/og-image.png`, `SoftwareApplication`, 본문의 「계산 시작」·「카페라테」·「25.7%」·「쓰는 순서」. `out/app/index.html` 의 canonical 은 `https://menu-wonga.web.app/app/`, `out/pricing/index.html` 의 canonical 은 `https://menu-wonga.web.app/pricing/` 이고 그 title·description 은 이 task 앞과 같다. `out/sitemap.xml` 에 `<loc>https://menu-wonga.web.app/</loc>` 이 있다.
- [ ] V7: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. `apps/web/app/globals.css` 의 색 값이 brief 4.6절 DESIGN.md 표의 hex 와 같고(다크 canvas 는 `#111815`, 다크 오류 `#FFA89E`, 다크 구분선 `#2E3A34`, `#08553D`, `#3F7F6A`) 색 표기를 바꿔 검사를 피한 줄이 없다. `apps/web/scripts/make-og-image.mjs` 의 색도 그 표의 값뿐이다(static).
- [ ] V8: `ConsentBanner` 의 루트에 `data-consent-banner` 가 있고 버튼 둘의 클래스가 같은 보조 버튼 모양이며, 떠 있는 동안 `document.documentElement` 에 `--consent-banner-h` 가 px 로 들어가고 사라지면 지워진다(단위 시험 `consent-banner.test.tsx` 의 단언, unit). `web_shot.py` 로 `/` 를 폭 375·1280 에서 찍어 첫 화면에 이름·제목·한 문장·「계산 시작」 이 배너에 가리지 않고 보이는지, 폭 1280 에서 머리줄 이름과 제목의 왼쪽 기준선이 같고 두 단인지를 brief 4.1절 화면 명세 01 과 context/TASK-1.md 2절의 폭 규칙 문장과 견줘 PR 에 적는다(시안 PNG 는 Source 에 없다, static).
- [ ] V9: `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과에 `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(static).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- V1 과 V4~V6 은 빌드가 다르다. V1 은 인수 시험용 빌드(`build:acceptance`, 주소 `http://127.0.0.1:5005`), V4~V6 은 운영 빌드(주소 `https://menu-wonga.web.app`)다. 인수 시험용 빌드 뒤에 단위 시험만 돌리면 `lib/build-output.test.ts` 가 주소 불일치로 실패하므로 게이트는 운영 빌드 줄부터 다시 돌린다.
- V1 의 명령 종료 코드로 판정하지 않는다. 리포트(`apps/web/.vitest/ultra-acceptance-report.json`)나 출력에서 이 task 의 TC 넷과 증분 1 TC-001~007 의 결과를 본다. TASK-2 가 끝나야 전체가 green 이다.
- 소개 화면의 바닥 링크 둘(Key `01.privacy_link`·`01.operator_link`)과 `app/layout.tsx` 의 바닥 링크가 `/` 에서 두 벌로 보이지 않게 한다. 어느 쪽에 Key 를 달지는 구현이 정하되 `out/index.html` 에 `/privacy`·`/operator` 링크가 있어야 한다(seo_static `legal_link_missing`).
- 공유 그림은 `npm --prefix apps/web run og:image` 로 다시 만들 수 있게 두고 만든 PNG 를 커밋한다. 빌드와 시험은 스크립트를 부르지 않는다.
- 측정 ID(`NEXT_PUBLIC_GA4_MEASUREMENT_ID`)는 코드에 적지 않는다.
- 예시 숫자(4,500원·1,156원·25.7%·3,344원)는 화면 명세 01 의 고정 문구다. 계산 코드의 상수로 두지 않는다.
- 남은 위험: 배너 높이가 폭 375·높이 667 창에서 166 미만인지는 그려서 재야 안다(UXDR-0002 N절). TC-001 이 첫 화면의 겹침을 재지만 높이 자체는 V8 의 화면 찍기로 본다.
- 남은 위험: 증분 1 배포 뒤 `/` 를 연 브라우저와 검색 엔진이 301 이동을 기억할 수 있다(ADR-0002 Risks). 코드로 풀 수 없다.
