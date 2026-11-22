<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: menu-cost-ratio-calculator
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-menu-cost-ratio-calculator-006, REQ-menu-cost-ratio-calculator-007, UX-menu-cost-ratio-calculator-03]
tested-by: [TC-menu-cost-ratio-calculator-006, TC-menu-cost-ratio-calculator-007, TC-menu-cost-ratio-calculator-008]
decided-by: [ADR-0001, UXDR-0001]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator/brief.md
  - .planning/epics/menu-cost-ratio-calculator/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 가격 안내·사전 등록, 동의 배너, SEO 파일, 바닥 법적 링크(통합 흐름)

## 1. 목적

가격 안내와 사전 등록 화면(`/pricing/`), Firestore Lite 사전 등록 클라이언트와 보안 규칙, GA4 동의 배너와 레이아웃, 검색 노출 파일(메타·Open Graph·JSON-LD·sitemap·robots·llms.txt), 바닥 법적 링크를 채운다. Firebase Hosting 설정(`firebase.json`·`.firebaserc`)은 인프라 소유라 TASK-0c 가 진입 웨이브에서 만들었다. 모든 구현 task 에 기대는 마지막 통합 흐름 task 라 S6 가 배포 전에 거르는 검사(운영 빌드·seo_static·ui_lint)를 여기서 먼저 본다.

웹 venture 기본 task 셋(SEO 파일·지표 이벤트와 동의 배너·바닥 법적 링크)은 lite 의 task 상한(게이트 뺀 다섯) 때문에 이 task 하나로 묶었다. 지표 이벤트 보내기 라이브러리는 TASK-1 이 이미 채웠다.

- 연결되는 brief 능력 (Capability): 무료 한도 뒤 가격 안내(REQ-006 의 가격 안내 쪽), 가격 안내와 사전 등록(REQ-007), 검색 노출(PRD 5절), 쿠키 동의(analytics-spec 2절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사장이 유료 기능과 월·연 가격을 보고 이메일로 출시 알림을 신청한다. 통계 동의를 고를 수 있다. 검색 엔진이 `/app/`·`/pricing/` 를 읽는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/preregister.ts`(Firestore Lite `addDoc`, `isValidEmail`, `offline`·`server` 갈래, 10초 시간 제한, 운영은 `/__/firebase/init.json`), `apps/web/lib/preregister.test.ts`(단위 시험), `apps/web/lib/site.ts`
  - `apps/web/components/pricing-screen.tsx`(와 하위 `apps/web/components/pricing/`), `apps/web/components/consent-banner.tsx`
  - `apps/web/app/layout.tsx`(`ConsentBanner`, 배너가 떠 있는 동안 본문 아래 여백, 바닥 `/privacy/`·`/operator/` 링크, `metadataBase`)
  - `apps/web/app/pricing/page.tsx`(`?source` 읽기, 없거나 모르는 값은 `nav`), `apps/web/app/app/page.tsx`·`apps/web/app/app/ingredients/page.tsx` 의 `metadata`(제목·설명·Open Graph, 재료 단가표는 noindex), `/app/` 의 `SoftwareApplication` JSON-LD
  - `apps/web/app/sitemap.ts`(`/app/`·`/pricing/`), `apps/web/app/robots.ts`(Sitemap 줄, 검색 봇을 막지 않는다), `apps/web/app/llms.txt/route.ts`, Open Graph 이미지(`apps/web/app/opengraph-image.png` 같은 정적 파일)
  - `firestore.rules`(`preregistrations` create 만, 키 셋·email 꼴·plan 값·`createdAt == request.time`)
- 명시적 제외 (non-goals): `/privacy/`·`/operator/` 페이지 내용(S6 가 만든다. 운영자 정보 값을 적지 않는다), FAQPage JSON-LD(상류 확인 대기. INDEX N절), `/` 페이지(ADR 2절이 두지 않기로 했다), 결제. `firebase.json`·`.firebaserc`(인프라 소유. Hosting 절과 기본 프로젝트까지 TASK-0c 가 이미 만들었다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-1 의 화면과 라이브러리(TC-001~005 green 유지), `apps/web/test/` 아래 인수 시험과 `apps/web/vitest.config.ts`(QA 소유. 고치지 않는다), `firebase.json`·`.firebaserc`·`.github/workflows/ci.yml`(인프라 소유. 고치지 않는다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`analytics.ts`·`nav.ts`·`draft.ts`·`MenuCostScreen` 을 import 하고 TC-006·007 이 메뉴 원가 화면과 가격 안내를 함께 본다).
- 외부 자원·결정: ADR-0001 2절·6절(context/TASK-2.md 사본), 화면 명세 UX-03(brief 4.3절), analytics-spec EVT-01·02 와 2절.

## 4. 검증 기준

- [ ] V1: 인수 시험 TC-001~008 이 모두 green 이다. 명령 `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance"` 가 종료 코드 0 이다(TC-006·007 widget, TC-008 integration, TC-001~005 회귀).
- [ ] V2: 단위 시험(`cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`)이 green 이고 `isValidEmail` 이 `abc`·공백 든 값·255자 값을 거부하고 `owner@example.com` 을 받는다는 단언이 있다(unit).
- [ ] V3: `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npm ci && npx next build` 가 모두 종료 코드 0 이다. `apps/web/out/` 에 `sitemap.xml`·`robots.txt`·`llms.txt`·`app/index.html`·`pricing/index.html` 이 생긴다(static).
- [ ] V4: `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --json` 의 결과 코드가 `out/index.html` 이 없어서 나는 여섯(`title_missing`·`description_missing`·`og_missing`·`jsonld_missing`·`static_text_empty`·`legal_link_missing`, 모두 경로 `index.html`)과 `faq_missing` 밖에 없다. `sitemap_*`·`robots_*`·`llms_missing`·`page_*`(페이지별 title·description 중복과 H1 하나) 코드는 0건이다(static). 이 일곱의 처리는 INDEX N절 상류 확인 요청이다.
- [ ] V5: 빌드한 `apps/web/out/app/index.html` 과 `apps/web/out/pricing/index.html` 이 각각 비어 있지 않은 서로 다른 title·meta description, `og:title`·`og:description`·`og:image`, `href="/privacy/"` 와 `href="/operator/"` 링크를 담고, `out/app/index.html` 에 `application/ld+json`(`SoftwareApplication`)이 있으며 title 에 「메뉴 원가율 계산기」 가 든다. `out/app/ingredients/index.html` 에 `noindex` 가 있다. 확인은 Grep 으로 각 문자열을 찾은 결과다(static).
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. `web_shot.py` 로 `/app/`·`/pricing/` 를 375·1280 폭에서 찍어 두 폭 모두 가로 넘침이 없고 동의 배너가 「출시 알림 받기」 버튼을 가리지 않음을 PR 에 적는다(static).
- [ ] V7: `firestore.rules` 가 `preregistrations` 의 create 만 열고 read·update·delete 와 다른 컬렉션을 막는다. TC-008 이 에뮬레이터에 쓴 문서의 키가 `email`·`plan`·`createdAt` 셋이다(integration, TC-008 의 관측으로 확인).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- 사이트 주소는 빌드 때 `SDLC_SITE_URL`(S6 가 넣는다)을 먼저 읽고 없으면 `apps/web/.env.production` 의 `SITE_BASE_URL`(TASK-0a 가 `https://menu-wonga.web.app` 으로 둔다)을 읽는다. V 명령에 환경값 접두를 붙이지 않는다.
- 측정 ID(`NEXT_PUBLIC_GA4_MEASUREMENT_ID`)는 코드에 적지 않는다. 빌드에 없으면 gtag 스크립트를 싣지 않는다.
- 남은 위험: 운영 Firebase 프로젝트의 웹 앱 등록과 규칙 배포는 S6 몫이다(ADR N절). 이 task 의 시험은 에뮬레이터만 본다.
