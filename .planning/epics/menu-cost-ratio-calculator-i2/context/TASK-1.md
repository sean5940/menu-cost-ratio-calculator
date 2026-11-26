# TASK-1 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. 화면 명세 01 의 문구·UX Key·UXDR-0002·DESIGN.md 는 Source `brief.md` 4.1·4.5·4.6절에 있다.

## 1. ADR-0002 6절 시그니처

- 원본: Product `decisions/adr/0002-landing-page-locked-entry.md`, git_blob `f7de7f13eabb82b3405fdf27e97861703b063f11`
- 원문 전체 사본은 `context/TASK-0a.md` 1절이다(같은 blob). 이 task 가 채우는 것: `lib/analytics.ts`(`trackView` 보류 규칙, `isSearchReferrer`), `lib/site.ts`(`OG_IMAGE_PATH`), `components/landing-screen.tsx`·`menu-row-summary.tsx`·`page-frame.tsx`·`consent-banner.tsx`, `components/screen-hosts.tsx` 의 `LandingHost`, `app/page.tsx`, 세 색인 페이지의 `metadata`, `app/sitemap.ts`, `app/llms.txt/route.ts`, `public/og-image.png`, `scripts/make-og-image.mjs`.

## 2. ADR-0002 2절(이 task 해당 원문)

- 원본: 같은 파일, git_blob `f7de7f13eabb82b3405fdf27e97861703b063f11`

**소개 페이지(REQ-001·002·006)**

> - `apps/web/app/page.tsx` 를 새로 둔다. 서버 컴포넌트가 `metadata` 를 내보내고 `components/screen-hosts.tsx` 의 `LandingHost`(클라이언트)가 `useAppNavigator()` 와 `document.referrer` 를 `LandingScreen` 에 넘긴다. 증분 1 의 다른 페이지와 같은 구조다.
> - `LandingScreen` 은 브라우저 저장소를 읽지 않는다. 저장된 메뉴가 있어도 같은 내용을 그리고 `/app/` 으로 넘기지 않는다. 그래서 정적 내보내기의 `out/index.html` 본문에 화면 명세 01 의 문구가 모두 들어 있다(검색 엔진이 읽는 근거).
> - 계산 예시의 숫자(4,500원·1,156원·25.7%·3,344원)는 화면 명세 01 3절의 고정 문구다. `costMenu` 를 부르지 않고 계산 코드의 상수로도 두지 않는다. 메뉴 줄의 모양은 `components/menu-row-summary.tsx` 의 표시 전용 컴포넌트를 메뉴 원가 화면과 함께 쓴다.
> - 「계산 시작」 둘은 `href="/app/"` 인 링크다. 누르면 `landing_cta_clicked` 를 `position` top·bottom 으로 보낸 뒤 `navigator.push(ROUTES.app)` 를 부른다.
> - `firebase.json` hosting `redirects` 에서 `/` → `/app/` 를 지운다. `/app/`·`/app/ingredients/`·`/pricing/` 주소와 저장 키(`mcr.data.v1`·`mcr.consent.v1`·초안 키)는 바꾸지 않는다.
> - 머리 정보: `/` 의 title 「메뉴 원가표: 카페·식당 메뉴 원가율 계산기」 와 description 은 화면 명세 01 3절 문구 그대로다. 세 색인 페이지(`/`·`/app/`·`/pricing/`)는 `alternates.canonical` 을 자기 경로로 두고 `metadataBase`(= `siteUrl()`)가 전체 주소로 푼다. `/pricing/` 의 title·description 과 바닥 링크 이름은 증분 1 그대로 둔다(spec N절).
> - 공유 그림: `apps/web/public/og-image.png`(1200x630 PNG)를 커밋된 정적 파일로 두고 `lib/site.ts` 의 `OG_IMAGE_PATH` 를 `/og-image.png` 로 바꾼다. 세 페이지의 `og:image` 가 이 파일을 가리킨다. 그림은 화면 명세 01 default 절의 구성(canvas 바탕, 왼쪽 이름·제목, 오른쪽 계산 예시 한 줄)을 DESIGN.md 색으로 그린 HTML 을 Chromium 으로 1200x630 에 찍어 만든다. 빌드 때 만들지 않는다. 옛 `og-image.svg` 는 지운다.
> - 주소가 박히는 산출물은 지금처럼 빌드 때 `SDLC_SITE_URL`(없으면 `SITE_BASE_URL`)을 읽는다. `app/sitemap.ts` 에 `/` 를 더하고(`/`·`/app/`·`/pricing/`) `app/llms.txt/route.ts` 에 `/` 줄을 더한다. `/` 에 `SoftwareApplication` JSON-LD 를 둔다(`/app/` 것과 같은 내용에 `url` 만 `/`). robots.txt 는 그대로다. Product `pipeline.yaml` 의 `release.seo_faq` 가 false 라 FAQPage 는 내지 않는다.

(`firebase.json` 줄은 인프라 소유라 TASK-0c 가 이미 했다. 이 task 는 그 파일을 고치지 않는다.)

**판정용 보조 이벤트(이 task 는 `landing_search_viewed`)**

> - criteria.json 의 지표는 이벤트 이름만 받고 매개변수나 채널로 거르는 칸이 없다. 증분 1 이 `page_view` 를 `/app/` 에서만 보내 이름만으로 세게 한 것과 같은 방법으로, hypothesis 가 정한 이벤트와 같은 순간에 나는 보조 이벤트 셋을 더한다. hypothesis 가 정한 이벤트의 이름과 매개변수는 그대로 보낸다.
>   - `landing_search_viewed`: `landing_viewed` 를 보낼 때 `isSearchReferrer(referrer)` 가 참이면 바로 뒤에 보낸다(MET-04).
> - `isSearchReferrer` 는 리퍼러의 호스트가 검색 엔진(google·naver·daum·bing·yahoo·duckduckgo 의 도메인과 그 하위 도메인)일 때만 참이다. 주소에 `utm_medium` 이 있고 값이 `organic` 이 아니면 거짓이다. GA4 의 Organic Search 채널보다 좁다(앱 안 브라우저처럼 리퍼러가 지워진 검색 유입은 세지 않는다). S7 은 GA4 채널 그룹 값을 함께 읽어 견줄 수 있다.
> - `page_view` 는 지금처럼 `/app/` 에서만 보낸다. 소개 화면은 `page_view` 를 보내지 않는다. 증분 1 criteria 의 MET-02 분모가 부풀지 않게 하려는 것이다.

**동의(ADR-0001 「지표와 동의」 를 잇는다)**

> - 동의 전에는 GA4 를 부르지 않는다. gtag 스크립트도 「통계 허용」 뒤에만 싣고 거절하면 끝까지 보내지 않는다. 측정 ID 는 `release.json` 의 `analytics.measurement_env` 이름 `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 환경 변수로 빌드 때 받고 값을 코드에 적지 않는다.
> - 화면을 연 이벤트는 `trackView` 로 보낸다. 대상이 `page_view`·`pricing_viewed` 에 `landing_viewed`·`landing_search_viewed`·`locked_feature_viewed`·`locked_pricing_viewed` 를 더한 여섯이다. 동의가 아직 없으면 그 화면에서 이벤트 이름마다 한 건씩 보류하고(증분 1 은 화면에 한 건이었다) 그 화면에서 「통계 허용」 을 누르면 보류한 순서대로 한 번씩 보낸다. 거절하거나 화면을 떠나면 버린다.
> - 행동 이벤트(`landing_cta_clicked`·`locked_feature_clicked`·`preregister_submitted`·`locked_preregister_submitted`)는 보류하지 않는다.

**레이아웃과 동의 배너(REQ-007, UXDR-0002)**

> - 머리줄·탭·본문이 함께 쓰는 안쪽 틀(최대 폭 1080, 좌우 여백은 폭 960 이상 32, 그 아래 16)을 `components/page-frame.tsx` 하나로 둔다. 폭 960 이상에서 소개(7:5)·메뉴 원가(최대 680 + 320)·가격 안내(왼쪽 + 400)가 두 단이고 그 아래는 한 열이다. 값은 화면 명세 01·02·03 1절이다.
> - `/app/ingredients/` 는 이 증분의 화면 목록에 없다. 같은 머리줄·탭을 쓰므로 안쪽 틀만 적용하고 본문은 왼쪽 단(최대 680) 한 열로 둔다. 거래명세서 붙여넣기 묶음을 오른쪽 단으로 옮기는 일은 하지 않는다.
> - 레시피 줄은 화면 명세 02 대로 `92px minmax(0,1fr) 80px 44px` 격자이고 입력란에 `min-width: 0` 을 둔다.
> - `ConsentBanner` 는 떠 있는 동안 자기 높이를 `ResizeObserver` 로 재서 `document.documentElement` 의 CSS 변수 `--consent-banner-h` 에 px 로 넣고, 사라질 때 변수를 지운다. `globals.css` 가 `body` 의 `padding-bottom` 과 `html` 의 `scroll-padding-bottom` 을 `calc(var(--consent-banner-h, 0px) + 16px)` 로 둔다(변수가 없으면 여백을 더하지 않는다). 배너 루트에 `data-consent-banner` 속성을 단다. 버튼 둘은 같은 폭의 보조 버튼 모양이고 `data-sdlc-consent` 값과 문구는 그대로다.
> - 색은 DESIGN.md 색 역할 표의 값만 쓴다. `globals.css` 의 토큰을 표에 맞춰 고친다(다크 오류 색 dark-error, 다크 구분선 dark-hairline, primary-hover, primary-busy 포함).

이 절에서 이 task 가 하는 것은 `PageFrame` 구현, 소개 화면의 두 단, 동의 배너, `globals.css` 토큰이다. 메뉴 원가·가격 안내의 두 단과 `/app/ingredients/` 의 안쪽 틀, 레시피 줄 격자는 TASK-2 가 한다.

화면 명세 01 1절의 폭 규칙(원문은 brief 에 없어 옮긴다. 원본 Product `epics/menu-cost-ratio-calculator-i2/ux/screens/UX-menu-cost-ratio-calculator-i2-01.md`, git_blob `b67125cdadc5f4ef04791cc491bde103ea931a56`):

> 스크롤 전 첫 화면(폭 375·높이 667 기준)에 두는 것: 머리줄의 서비스 이름 「메뉴 원가표」, 제목, 무엇을 얻는지 한 문장, 주 행동 「계산 시작」, 무료 범위 한 줄. 그 바로 아래 계산 예시(카페라테 한 줄)가 이어져 같은 화면에 걸쳐 보인다. 첫 화면의 높이 합은 머리줄 52 + 위 여백 24 + 제목·문장·버튼 묶음 약 320 이라 「계산 시작」 버튼의 아래 끝이 400 안쪽에 온다.
>
> 폭 1280: 머리줄과 본문이 같은 안쪽 틀(최대 폭 1080, 좌우 여백 32)을 써서 머리줄 이름과 제목의 왼쪽 기준선이 같다. 본문 위쪽은 두 단이다. 왼쪽 단(7)에 제목(36/700)·한 문장(최대 폭 560)·「계산 시작」(폭은 글자에 맞추고 최소 200)·무료 범위, 오른쪽 단(5)의 남는 면에 계산 예시를 둔다. 그 아래 쓰는 순서는 틀 폭 전체를 쓰는 한 장을 세 칸으로 나누고, 맨 아래 「계산 시작」 과 바닥 링크는 왼쪽 기준선에 맞춘다. 폭 960 미만은 그림처럼 한 열이다.

## 3. analytics-spec 이 task 의 이벤트와 동의(원문)

- 원본: Product `epics/menu-cost-ratio-calculator-i2/analytics-spec.md`, git_blob `c588f2caccccbacd39207f7c9b2cf1ff8a0a8c4b`

> ### EVT-menu-cost-ratio-calculator-i2-07 소개 화면을 봤다
> instruments: MET-menu-cost-ratio-calculator-i2-03, MET-menu-cost-ratio-calculator-i2-04; event-name: landing_viewed; trigger-path: /; trigger: load; conversion: false; collects: ga4_cookie
>
> 매개변수: 없음.
> 세는 시점: 소개 화면 `/` 이 그려진 뒤 화면 하나에 한 번. 동의 전이면 보류했다가 그 화면에서 「통계 허용」 을 누를 때 한 번 보낸다. MET-03 의 분모(노출 이벤트)다. 소개 화면은 `page_view` 를 보내지 않는다(증분 1 MET-02 분모는 `/app/` 의 `page_view` 다).
>
> ### EVT-menu-cost-ratio-calculator-i2-08 소개 화면에서 계산 시작을 눌렀다
> instruments: MET-menu-cost-ratio-calculator-i2-03; event-name: landing_cta_clicked; trigger-path: /; trigger: click:[data-ux-key="ux.menu_cost_ratio_calculator_i2.01.cta_top"]; conversion: false; collects: ga4_cookie
>
> 매개변수: `position` = `top`(맨 위 버튼) | `bottom`(맨 아래 버튼).
> 세는 시점: 「계산 시작」 을 누른 순간 한 번, `/app/` 으로 이동하기 전에. 동의 전에 누른 것은 세지 않는다. MET-03 의 분자다. 스모크는 맨 위 버튼을 눌러 `position`=top 으로 한 번 일으킨다.
>
> ### EVT-menu-cost-ratio-calculator-i2-09 검색 결과에서 와서 소개 화면을 봤다
> instruments: MET-menu-cost-ratio-calculator-i2-04; event-name: landing_search_viewed; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: 없음. 리퍼러 주소는 싣지 않는다.
> 세는 시점: EVT-07 을 보낼 때 리퍼러의 호스트가 검색 엔진(google·naver·daum·bing·yahoo·duckduckgo)이고 주소의 `utm_medium` 이 없거나 `organic` 이면 바로 뒤에 한 번(`isSearchReferrer`, ADR-0002 6절). 보류 규칙은 EVT-07 과 같다. MET-04 를 이름만으로 세는 이벤트다. GA4 의 Organic Search 채널보다 좁게 센다.

2절 「동의 전에는 보내지 않는다」:

> - 배너는 증분 1 그대로 모든 화면 아래 띠다. 버튼 「통계 허용」 은 `data-sdlc-consent="accept"`, 「허용 안 함」 은 `data-sdlc-consent="reject"` 를 단다. 소개 화면에도 같은 배너가 뜬다.
> - gtag 스크립트는 「통계 허용」 뒤에만 싣는다. 동의 값은 브라우저 저장소 `mcr.consent.v1` 에 둔다.
> - 화면을 연 이벤트(EVT-01·02·03·07·09)는 동의가 정해지기 전이면 그 화면에서 이벤트 이름마다 한 건만 보류한다. 같은 화면에서 허용하면 보류한 순서대로 보내고 거절하거나 화면을 떠나면 버린다. 아직 보내지 않은 것이라 「동의 전 전송」 이 아니다.
> - 행동 이벤트(EVT-04·05·06·08)는 보류하지 않는다. 동의 전에 난 행동은 세지 않는다. 분모와 분자가 모두 동의한 사람만 세므로 비율은 동의한 사람 안에서의 비율이다(hypothesis 머리말).

## 4. 이 task 의 TC

- 원본: Product `epics/menu-cost-ratio-calculator-i2/test-plan.md`, git_blob `648f702e10ea4bd96f18f80efbeabe9c147e4566`
- TC-menu-cost-ratio-calculator-i2-001·002·006·009 원문은 `context/TASK-0d.md` 2절에 있다(같은 blob). 시험 파일은 `apps/web/test/acceptance/` 아래에 있고 QA 소유(TASK-0d)다. 이 task 는 시험 파일과 `apps/web/vitest.config.ts` 를 고치지 않는다.

## 5. 배포 명세

- 원본: Product `epics/menu-cost-ratio-calculator-i2/release.json`, git_blob `a92b5f3b9a6ebf12e3e62c1722f4bc85a7b849e1`

```text
"target": "firebase-hosting",
"project": "menu-wonga-sean5940",
"service_name": "메뉴 원가표",
"site": "menu-wonga",
"build": {"command": "cd apps/web && npm ci && npx next build", "output_dir": "apps/web/out", "cwd": "."},
"smoke": [
  {"path": "/", "tc": "TC-menu-cost-ratio-calculator-i2-001", "expect_text": "카페·식당 메뉴 원가율 계산기"},
  {"path": "/app/", "tc": "TC-menu-cost-ratio-calculator-i2-007", "expect_text": "메뉴 원가율을 계산해 보세요"},
  {"path": "/pricing/", "tc": "TC-menu-cost-ratio-calculator-i2-004", "expect_text": "3,900원"}
],
"analytics": {"provider": "ga4", "measurement_env": "NEXT_PUBLIC_GA4_MEASUREMENT_ID"}
```

- S6 는 첫 화면(`out/index.html`) title 에 `service_name`(「메뉴 원가표」)이 들었는지 본다. `/` 의 title 「메뉴 원가표: 카페·식당 메뉴 원가율 계산기」 가 그것을 담는다.
- 운영 빌드의 주소는 `apps/web/.env.production` 의 `SITE_BASE_URL`(`https://menu-wonga.web.app`)이다. seo_static 은 그 빌드에 `--base-url https://menu-wonga.web.app` 으로 돈다. Product `pipeline.yaml` 의 `release.seo_faq` 가 false 라 `--no-faq` 를 붙인다.

## 6. 지금 저장소에서 이 task 가 함께 고칠 단위 시험(2026-11-25 에픽 루트)

- `apps/web/lib/build-output.test.ts`: 「첫 화면 index.html 은 계산기 쪽과 같은 메타…canonical 은 /app/ 다」 와 `og-image.svg` 단언, 「sitemap 은 두 쪽 주소」 가 옛 설계를 단언한다. 이 시험은 `apps/web/out` 이 있을 때만 돈다.
- `apps/web/lib/analytics.test.ts`: 「새 화면 이벤트가 오면 앞의 것은 버려진다」 쪽 시험이 화면에 한 건 보류를 단언한다.
- `apps/web/lib/site.test.ts`: `OG_IMAGE_PATH` 와 `llmsText`·`softwareApplicationLd` 를 단언한다.
- `apps/web/components/consent-banner.test.tsx`: 높이 변수 이름을 글자로 적어 단언한다.
- `apps/web/app/page.tsx` 는 지금 `/app/` 페이지를 그대로 다시 내보낸다(증분 1 S6 보정, `.planning/epics/menu-cost-ratio-calculator/impl/S6-root-index.md`). 이 task 가 소개 페이지로 바꾼다.
- `apps/web/app/globals.css` 는 다크 canvas 를 `rgb(17 24 21)` 로 적고 다크 error·hairline 값이 없다. DESIGN.md(brief 4.6절)에 dark-canvas `#111815`·dark-error `#FFA89E`·dark-hairline `#2E3A34`·primary-hover `#08553D`·primary-busy `#3F7F6A` 가 적혀 있다.
