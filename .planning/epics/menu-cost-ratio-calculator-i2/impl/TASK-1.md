<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-26
last-reviewed: 2026-11-26
status: draft
epic-key: menu-cost-ratio-calculator-i2
task-id: TASK-1
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i2/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 소개 화면(/)과 검색·공유 머리 정보, 화면 이벤트 보류 규칙, 안쪽 틀과 동의 배너 여백

## 판정 요약

- 만드는 것: 첫 주소 `/` 의 정적 소개 화면(화면 명세 01), 세 색인 페이지의 공유 그림·canonical·sitemap·llms 줄, 화면 이벤트 보류 규칙 `trackView`·`isSearchReferrer`, 안쪽 틀 `PageFrame`, 동의 배너의 `data-consent-banner`·같은 모양 버튼, DESIGN.md 에 맞춘 색 토큰과 배너 여백. batch 는 일곱 개다.
- 지금 판정할 것 (task V·brief·ADR 와 다르게 가는 곳):
  1. 계산 예시 줄의 컴포넌트 공유를 이 task 에서 하지 않는다. 원문은 brief 4.5절 부연 「메뉴 원가 화면의 메뉴 줄과 같은 컴포넌트」 와 ADR-0002 2절 「menu-row-summary 를 메뉴 원가 화면과 함께 쓴다」 다. task 2절이 `components/menu-cost/` 를 고치지 못하게 막았다. 그래서 `MenuRowSummary` 를 새 표시 전용 컴포넌트로 만들어 소개 화면만 쓰고, `menu-row.tsx` 의 클래스를 그대로 옮겨 모양을 맞춘다. `MenuRow` 가 이 컴포넌트를 쓰게 바꾸는 일은 TASK-2 로 넘긴다.
  2. 새 파일 `apps/web/components/site-footer.tsx` 를 더한다(task 2절 목록에 없다). `/` 에서 layout 의 바닥 링크와 소개 화면의 바닥 링크(Key `01.privacy_link`·`01.operator_link`)가 두 벌로 보이지 않게, layout 바닥 링크를 클라이언트 컴포넌트로 빼고 경로가 `/` 이면 그리지 않는다. task N절이 어느 쪽에 Key 를 달지 구현에 맡겼다.
  3. `app/app/page.tsx`·`app/pricing/page.tsx`·`app/llms.txt/route.ts` 는 고치지 않는다(task 2절 목록에 있다). 앞의 둘은 `pageMetadata` 가 이미 canonical 을 자기 경로로 두고 `OG_IMAGE_PATH` 만 바꾸면 PNG 가 따라온다. 셋째는 `llmsText()` 를 부를 뿐이라 줄은 `lib/site.ts` 에서 더한다. 결과는 V6 의 Grep 이 본다.
  4. `calc(var(--consent-banner-h, 0px) + 16px)` 는 task 문구 그대로 쓴다. task 의 「변수가 없으면 여백을 더하지 않는다」 는 배너 높이 몫을 뜻하는 것으로 읽는다. 변수가 없어도 16px 은 남는다.
  5. `trackView` 가 같은 이름을 두 번 받으면 마지막으로 받은 값 한 건만 두고, 보내는 순서는 마지막으로 받은 차례를 따른다. 증분 1 의 「마지막 한 건」 을 이름 단위로 옮긴 것이다. 원문(ADR-0002 6절)에 순서 규정이 없다.
  6. `isSearchReferrer` 의 검색 엔진 도메인은 ADR 원문 그대로 `google.com`·`naver.com`·`daum.net`·`bing.com`·`yahoo.com`·`duckduckgo.com` 과 그 하위 도메인만 본다. `google.co.kr` 같은 국가 도메인은 거짓이다. 이 해석은 ADR 에 없으므로 가정으로 둔다.
  7. 소개 화면의 상태 loading·empty·error·offline 은 brief 4.1절이 `na` 로 적었다. 추정한 상태는 없다.
- 남은 위험:
  - 배너 높이가 폭 375·높이 667 창에서 166 미만인지는 그려서 재야 안다(UXDR-0002 N절). batch 7 의 `web_shot.py` 가 본다. 안 맞으면 배너 세로 여백을 줄인다.
  - `primary-hover`·`primary-busy` 는 DESIGN.md 에 다크 값이 없다. 이 task 에서 쓰는 곳이 없어 `:root` 에만 둔다. 쓰는 task 가 다크 값을 정해야 한다.
  - `pb-consent` 유틸을 남기므로 TASK-2 가 `app-shell.tsx`·`pricing-view.tsx` 에서 빼기 전까지 `/app/`·`/pricing/` 는 body 여백과 겹쳐 배너가 있을 때 아래 여백이 두 번 잡힌다. 겹침 문제는 없고 빈 면만 늘어난다.
  - 같은 이유로 `/app/`·`/pricing/` 의 바닥 링크는 안쪽 틀(최대 1080)에 놓이고 본문은 아직 640 가운데 열이라 왼쪽 기준선이 어긋난다. TASK-2 가 풀어 준다.
  - 증분 1 배포 뒤 `/` 를 연 브라우저와 검색 엔진이 301 이동을 기억할 수 있다(ADR-0002 Risks). 코드로 풀 수 없다.
  - google 국가 도메인 리퍼러는 MET-04 에 잡히지 않아 적게 센다(위 6번).
  - V1·V2 의 인수 시험이 게이트 래퍼에서 도는지는 `ultra.config.json` 에 달렸고 이 worktree 에서 읽을 수 없다. 래퍼 출력으로 확인하고 안 돌았으면 6절에 not-run 으로 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 소개 화면은 라우트 `/` 다. 대안은 셋이다. (가) `/app/` 위에 모달·바텀시트로 얹기, (나) `/app/` 안의 요소로 두기, (다) 라우트 유지하고 `/app/` 으로 이동시키기. (가)(나)는 `out/index.html` 본문에 문구가 없어 검색 엔진이 소개를 읽지 못하고(REQ-006, TC-006), `/app/` 의 `page_view`(MET-02 분모)가 소개 노출과 섞인다. (다)는 `firebase.json` 의 `/` 이동을 지운 ADR-0002 2절 결정과 반대다. 시안 헤더 모양은 근거로 쓰지 않았다.
- A2: `LandingScreen` 은 저장소를 읽지 않는다. 저장된 메뉴가 있어도 같은 내용을 그리고 `/app/` 으로 넘기지 않는다(ADR-0002 2절, V3 (다)).
- A3: 소개 화면은 `page_view` 를 보내지 않는다. 보내는 것은 `landing_viewed`(`trackView`), 검색에서 왔으면 이어서 `landing_search_viewed`(`trackView`), 「계산 시작」 클릭의 `landing_cta_clicked`(`track`)뿐이다.
- A4: 계산 예시 숫자(4,500원·1,156원·25.7%·3,344원)는 고정 문구다. `costMenu` 를 부르지 않고 상수로 빼지도 않는다(task N절).
- A5: `LandingScreen` 은 `referrer` 를 받지 못하면 효과 안에서 `document.referrer` 를 읽는다(ADR-0002 6절 시그니처 주석). `LandingHost` 는 같은 값을 `useState` 초기값으로 한 번 읽어 넘긴다. 렌더 결과가 이 값에 기대지 않아 하이드레이션이 어긋나지 않는다.
- A6: 화면 명세 01 의 폭 규칙은 context/TASK-1.md 2절 말미 인용이 정본이다. 폭 960 이상은 두 단(7:5), 미만은 한 열이다. 폭 기준은 Tailwind 변형 `wide:`(`--breakpoint-wide: 60rem`)로 쓴다.
- A7: 제목 크기는 DESIGN.md Typography 의 28/700(줄 높이 1.35), 폭 960 이상 36/700 이다. 테마 토큰 `--text-headline`·`--text-headline-wide` 로 둔다.
- A8: `consent-banner.test.tsx` 의 변수 이름 `--consent-banner-h` 글자 단언은 ADR 계약 이름과 이미 같아 고칠 곳이 없다.
- A9: `og-image.png` 는 Chromium 으로 한 번 만들어 커밋한다. playwright 는 `apps/web/package.json` devDependencies(`^1.65.1`)와 `package-lock.json` 에 있다. `node_modules` 가 없으니 `npm --prefix apps/web ci` 뒤에 쓴다. Chromium 이 없으면 `npm --prefix apps/web run playwright:install` 을 먼저 돌린다.
- A10: 새 시험은 `apps/web/lib/`·`apps/web/components/` 옆에 둔다. `apps/web/test/` 는 QA 소유다(V9).

## 2. 영향 파일

신규 파일은 부모 디렉토리가 실재한다(`apps/web/scripts/` 만 새 디렉토리다). 수정·삭제 파일은 모두 Read·Glob 으로 실재를 확인했다. qmd 색인이 비어 있어(문서 0건) 출처는 `read` 로 적는다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/analytics.ts` | 수정 | `trackView` 를 이름마다 한 건 보류로 바꾸고 `isSearchReferrer` 를 채운다 | read |
| `apps/web/lib/analytics.test.ts` | 수정 | 「마지막 한 건」 단언을 새 규칙으로 바꾸고 `isSearchReferrer` 표를 더한다 | read |
| `apps/web/app/globals.css` | 수정 | 다크 canvas·error·hairline, primary-hover·busy 토큰, 제목 크기·`wide`·`frame` 토큰, body·html 여백 | read |
| `apps/web/components/page-frame.tsx` | 수정 | 스텁을 최대 폭 1080·좌우 여백 16/32 인 안쪽 틀로 채운다 | read |
| `apps/web/components/consent-banner.tsx` | 수정 | 루트 `data-consent-banner`, 같은 모양 버튼 둘, 안쪽 틀 | read |
| `apps/web/components/consent-banner.test.tsx` | 수정 | 루트 속성·버튼 클래스 같음·사라질 때 변수 지움을 단언한다 | read |
| `apps/web/app/layout.tsx` | 수정 | 바닥 링크를 `SiteFooter` 로 바꾸고 `pb-consent` 를 뺀다 | read |
| `apps/web/components/site-footer.tsx` | 신규 | 안쪽 틀을 쓰는 바닥 링크. batch 7 에서 `/` 이면 그리지 않게 한다 | read |
| `apps/web/components/site-footer.test.tsx` | 신규 | 경로가 `/` 일 때만 그리지 않는 조건부 렌더 단언 | read |
| `apps/web/scripts/make-og-image.mjs` | 신규 | Chromium 으로 HTML 을 1200x630 에 찍어 `public/og-image.png` 를 만든다 | read |
| `apps/web/package.json` | 수정 | 스크립트 `og:image` 한 줄 | read |
| `apps/web/public/og-image.png` | 신규 | 커밋하는 1200x630 공유 그림 | read |
| `apps/web/lib/og-image.test.ts` | 신규 | PNG 서명과 IHDR 가로 1200·세로 630 | read |
| `apps/web/public/og-image.svg` | 삭제 | PNG 로 대체. 참조는 `site.ts`·`build-output.test.ts` 둘뿐이고 batch 5 에서 같이 바꾼다 | read |
| `apps/web/lib/site.ts` | 수정 | `OG_IMAGE_PATH`, 소개 title·description 상수, `softwareApplicationLd(path)`, llms `/` 줄 | read |
| `apps/web/lib/site.test.ts` | 수정 | sitemap·llms·JSON-LD·공유 그림 경로 단언을 새 설계로 바꾼다 | read |
| `apps/web/app/sitemap.ts` | 수정 | `/`·`/app/`·`/pricing/` 세 주소 | read |
| `apps/web/lib/build-output.test.ts` | 수정 | 옛 설계(root canonical `/app/`·`og-image.svg`·sitemap 둘) 단언을 바꾼다. batch 5 와 6 에서 나눠 고친다 | read |
| `apps/web/components/menu-row-summary.tsx` | 수정 | 스텁을 표시 전용 메뉴 줄로 채운다 | read |
| `apps/web/components/landing-screen.tsx` | 수정 | 스텁을 화면 명세 01 전체로 채운다(batch 6 윗부분, batch 7 아랫부분) | read |
| `apps/web/components/landing-screen.test.tsx` | 신규 | V3 (다)와 화면 동작 판정 | read |
| `apps/web/components/screen-hosts.tsx` | 수정 | `LandingHost` 가 `document.referrer` 를 넘긴다 | read |
| `apps/web/app/page.tsx` | 수정 | `/app/` 재내보내기를 소개 페이지·metadata·JSON-LD 로 바꾼다 | read |

**손대지 말 것**:

- `apps/web/app/app/page.tsx`·`apps/web/app/pricing/page.tsx`·`apps/web/app/llms.txt/route.ts`: 위 판정 3번. `app/app/page.tsx` 는 `softwareApplicationLd()` 를 인자 없이 부르므로 기본값 `'/app/'` 로 호환된다. `/pricing/` 의 title·description 은 그대로다.
- `apps/web/components/app-shell.tsx`·`components/pricing/`·`components/menu-cost/`·`menu-cost-screen.tsx`·`pricing-screen.tsx`·`lib/nav.ts`: TASK-2 소유다. `pb-consent`·`max-w-shell` 를 쓰는 곳이라 `globals.css` 의 두 유틸과 `--container-shell` 은 지우지 않는다.
- `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/`: V9.
- 동의 배너의 문구·`data-sdlc-consent` 값, `/app/ingredients/` 의 noindex, `robots.ts`, 측정 ID 가 없으면 gtag 를 싣지 않는 동작.
- 증분 1 인수 시험 TC-001~007 이 보는 것(특히 TC-007 의 `pricing_viewed` 정확히 한 건).

## 3. Commit 로드맵

게이트 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i2` 하나다. batch 중간은 `--only <시험 파일>` 을 붙인다(경로는 저장소 루트 기준). 시험 파일이 없는 batch(2)는 `--only` 없이 전체 게이트를 돈다. 테스트 러너를 직접 부르지 않는다. 화면 파일을 바꾸는 batch 는 [화면] 으로 표시한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 화면 이벤트 보류 규칙과 검색 유입 판정 | `apps/web/lib/analytics.ts`, `apps/web/lib/analytics.test.ts` | `--only apps/web/lib/analytics.test.ts`. 새 단언은 판정 순서·경계값·null 빈값 |
| 2 | [화면] 색 토큰과 여백 변수 | `apps/web/app/globals.css` | 전체 게이트. 시험 파일이 없다. V7 의 hex 값 대조는 `ui_lint.py` 와 Grep |
| 3 | [화면] 안쪽 틀·동의 배너·바닥 링크 | `apps/web/components/page-frame.tsx`, `apps/web/components/consent-banner.tsx`, `apps/web/components/consent-banner.test.tsx`, `apps/web/app/layout.tsx`, `apps/web/components/site-footer.tsx` | `--only apps/web/components/consent-banner.test.tsx`. 새 단언은 화면 동작 판정 |
| 4 | 공유 그림 PNG | `apps/web/scripts/make-og-image.mjs`, `apps/web/package.json`, `apps/web/public/og-image.png`, `apps/web/lib/og-image.test.ts` | `--only apps/web/lib/og-image.test.ts` |
| 5 | 검색·공유 머리 정보 | `apps/web/lib/site.ts`, `apps/web/lib/site.test.ts`, `apps/web/app/sitemap.ts`, `apps/web/lib/build-output.test.ts`, `apps/web/public/og-image.svg`(삭제) | `--only apps/web/lib/site.test.ts`. 운영 빌드가 있으면 `build-output.test.ts` 도 `--only` 로 건다 |
| 6 | [화면] 소개 화면 윗부분과 `/` 연결 | `apps/web/components/menu-row-summary.tsx`, `apps/web/components/landing-screen.tsx`, `apps/web/app/page.tsx`, `apps/web/components/landing-screen.test.tsx`, `apps/web/lib/build-output.test.ts` | `--only apps/web/components/landing-screen.test.tsx`. 새 단언은 화면 동작 판정 |
| 7 | [화면] 소개 화면 아랫부분과 바닥 링크 | `apps/web/components/landing-screen.tsx`, `apps/web/components/screen-hosts.tsx`, `apps/web/components/site-footer.tsx`, `apps/web/components/landing-screen.test.tsx`, `apps/web/components/site-footer.test.tsx` | `--only apps/web/components/landing-screen.test.tsx` 와 `--only apps/web/components/site-footer.test.tsx`. 끝나면 전체 게이트를 `--only` 없이 한 번 돈다 |

### Batch 1 지침

- `analytics.ts` 의 보류 변수를 `Map<ViewEventName, { event; path }>` 로 바꾼다. 맨 위 주석도 「화면에 한 건」 에서 「이벤트 이름마다 한 건」 으로 고친다.
- `trackView`: 동의 `accepted` 면 바로 `send`. `null` 이면 (1) 경로가 지금과 다른 항목을 지우고 (2) 같은 이름을 지운 뒤 (3) 지금 경로로 넣는다. `rejected` 면 아무것도 하지 않는다.
- `setConsent`: 보류한 값을 모두 꺼내 Map 을 비운 뒤, `accepted` 이고 경로가 지금과 같은 것만 삽입 순서대로 `send` 한다. `rejected` 면 버린다.
- `isSearchReferrer(referrer, pageUrl?)`: `new URL(referrer)` 가 예외를 내거나 프로토콜이 `http:`·`https:` 가 아니면 거짓이다. 호스트를 소문자로 바꿔 `SEARCH_ENGINE_DOMAINS` 의 도메인과 같거나 `.도메인` 으로 끝나면 엔진이다. `google.com.example.net` 은 끝이 맞지 않아 거짓이다. `pageUrl` 기본은 `window.location.href`(window 가 없으면 빈 값)이고, 주소로 못 읽으면 `utm_medium` 이 없는 것으로 본다. `utm_medium` 이 있고 값이 `organic` 과 정확히 같지 않으면 거짓이다. 스텁의 `eslint-disable` 줄을 지운다.
- 시험(`analytics.test.ts`): 옛 「마지막 한 건만」 시험은 이름이 다른 둘이면 받은 순서대로 둘, 같은 이름 둘이면 마지막 값 한 건으로 바꾼다. 더하는 것: 거절하거나 경로가 바뀐 뒤 허용하면 보내지 않음(기존 시험 유지), `isSearchReferrer` 참 6종·거짓 4종(빈 문자열·`not a url`·`https://example.com/`·`https://google.com.example.net/`)·`pageUrl` 의 `utm_medium=cpc` 거짓·`organic` 참. 시험 이름은 기존처럼 한국어 문장이다.

### Batch 2 지침 (`globals.css`)

- `:root` 에 `--primary-hover: #08553D;`·`--primary-busy: #3F7F6A;` 를 더한다.
- 다크 블록: `--canvas: #111815;`(`rgb(17 24 21)` 와 그 위 주석을 지운다), `--error: #FFA89E;`, `--hairline: #2E3A34;`. 「error·hairline 은 다크 값이 없다」 주석을 지금 사실로 고친다. 색 표기를 바꿔 검사를 피하지 않는다(V7). `ui_lint.py` 는 DESIGN.md 를 저장소 안에서 못 찾으면 `~/Product/menu-cost-ratio-calculator/DESIGN.md` 를 쓴다. `#111815` 는 그 표에 있어 ai_tell_hex 에서 빠진다.
- `@theme inline` 에 `--color-primary-hover`·`--color-primary-busy` 를 더한다.
- `@theme` 에 `--text-headline: 1.75rem;`, `--text-headline--line-height: 1.35;`, `--text-headline-wide: 2.25rem;`, `--text-headline-wide--line-height: 1.35;`, `--breakpoint-wide: 60rem;`, `--container-frame: 67.5rem;` 를 더한다. `--container-shell` 은 둔다.
- `@layer base` 에 `html { scroll-padding-bottom: calc(var(--consent-banner-h, 0px) + 16px); }` 와 `body` 의 `padding-bottom: calc(var(--consent-banner-h, 0px) + 16px);` 를 더한다. `@utility pb-consent` 는 지우지 않는다.

### Batch 3 지침

- `page-frame.tsx`: props 에 `className?: string` 을 더한다(ADR 시그니처에 없는 추가 인자다). 루트 클래스는 `mx-auto w-full max-w-frame px-4 wide:px-8` 에 `className` 을 잇는다.
- `consent-banner.tsx`: 바깥 `div` 에 `data-consent-banner` 를 단다. 안쪽 `div` 는 `PageFrame` 으로 바꾸고 `flex flex-col gap-2 py-3` 를 `className` 으로 넘긴다. 버튼 둘은 같은 상수 `SECONDARY_BUTTON`(`min-h-11 flex-1 rounded-control border border-line bg-surface px-4 text-body font-semibold text-primary`)을 쓴다. `sm:flex-none`·`bg-primary` 를 뺀다. 문구·`data-sdlc-consent`·`role`·`aria-label` 은 그대로다.
- `consent-banner.test.tsx`: (1) 루트 `[data-consent-banner]` 가 하나이고 그 안에 두 버튼이 있다. (2) 두 버튼의 `className` 이 같다. (3) 「허용 안 함」 으로 사라져도 변수가 지워진다. 기존 변수 시험은 유지한다.
- `site-footer.tsx`: 서버 컴포넌트 호환으로 시작한다(`'use client'` 는 batch 7). `<footer><nav aria-label="사이트 정보"><PageFrame className="flex gap-4 py-2">…` 안에 지금 layout 의 두 `<a>`(문구·클래스 그대로)를 옮긴다. `layout.tsx` 는 인라인 바닥 링크를 `<SiteFooter />` 로 바꾸고 `pb-consent` 와 그 설명 주석을 지운다. 여백은 batch 2 의 body 여백이 맡는다.

### Batch 4 지침 (공유 그림)

- `scripts/make-og-image.mjs`: `import { chromium } from 'playwright'` 와 `node:url` 만 쓴다(전역 `process` 대신 `import process from 'node:process'`). 출력 경로는 `new URL('../public/og-image.png', import.meta.url)` 로 정해 호출 위치에 기대지 않는다.
- HTML 은 문자열 상수다. 색은 DESIGN.md 표의 값뿐이다: 바탕 `#F3F6F4`, 면 `#FFFFFF`, 글자 `#17201C`, 보조 글자 `#55615B`, 주색 `#0B6E4F`, 구분선 `#D5DCD8`. 그림자·그라디언트·`rgba` 를 쓰지 않는다. 서체는 DESIGN.md 가족(`'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', system-ui, sans-serif`)이다.
- 구성(화면 명세 01 default): 왼쪽에 서비스 이름 「메뉴 원가표」(주색)와 제목 「카페·식당 메뉴 원가율 계산기」(`word-break: keep-all`), 오른쪽에 surface 면 한 장. 면 안은 「카페라테」·「판매가 4,500원」·「원가율」 25.7%(큰 숫자)·「원가 1,156원」·「마진 3,344원」 이다. 문구는 brief 4.1절 표의 글자 그대로다.
- 찍기: `chromium.launch()` → `newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })` → `setContent` → `screenshot({ path, type: 'png' })` → `finally` 에서 `browser.close()`. 실패하면 메시지를 `console.error` 로 내고 `process.exitCode = 1` 이다.
- `package.json` 스크립트 한 줄: `"og:image": "node scripts/make-og-image.mjs"`.
- 워커 절차: `npm --prefix apps/web ci` → (Chromium 이 없으면 `npm --prefix apps/web run playwright:install`) → `npm --prefix apps/web run og:image` 로 PNG 를 만들어 커밋한다. 만든 PNG 는 Read 로 열어 글자가 잘리거나 깨지지 않았는지, 왼쪽 글·오른쪽 면 구성인지 본다.
- `og-image.test.ts`(node 환경): 파일 첫 8바이트가 PNG 서명이고, 16~19번째 바이트(빅 엔디언)가 1200, 20~23번째가 630 이다.

### Batch 5 지침

- `site.ts`: `OG_IMAGE_PATH = '/og-image.png'` 로 바꾸고 「PNG 를 두면 한 줄만 바꾼다」 주석을 지금 사실로 고친다. `LANDING_TITLE = '메뉴 원가표: 카페·식당 메뉴 원가율 계산기'`, `LANDING_DESCRIPTION`(brief 4.1절 표의 문서 description 글자 그대로)을 export 한다. `softwareApplicationLd(path = '/app/')` 로 바꾸고 `url: absoluteUrl(path)` 로 둔다. `llmsText()` 의 페이지 목록 맨 앞에 `- [메뉴 원가표 소개](${absoluteUrl('/')}): ${LANDING_DESCRIPTION}` 를 더한다.
- `sitemap.ts`: 배열을 `/`·`/app/`·`/pricing/` 순으로 한다.
- `site.test.ts`: sitemap 은 세 주소 순서로, 주소가 없으면 빈 배열(기존 유지). `pageMetadata` 의 `images` 시험에 `OG_IMAGE_PATH` 가 `/og-image.png` 인 단언을 더한다. JSON-LD 는 `softwareApplicationLd('/')` 의 `url` 이 `/` 로 끝나고 인자 없이 부르면 `/app/` 인 두 줄을 더한다. llms 는 세 페이지 줄이고 `[메뉴 원가표 소개](…/)` 를 담는다. 「두 페이지」 문구를 「세 페이지」 로 고친다.
- `build-output.test.ts`(이 batch 에서 고칠 것): `og-image.svg` 단언을 `.png` 로, 파일 목록에 `og-image.png` 가 있고 `og-image.svg` 가 없다는 단언을 더한다. sitemap 은 세 `<loc>`, llms 는 `/` 주소도 담는다. 첫 화면 시험은 이 batch 에서 `og:image` 의 확장자만 `.png` 로 바꾼다(canonical 은 batch 6 까지 `/app/` 다).
- `og-image.svg` 를 지운다.

### Batch 6 지침 (소개 화면 윗부분)

- `menu-row-summary.tsx`: 스텁 시그니처를 유지한다. 루트는 `span` 기반 `flex w-full flex-col gap-2` 라 button 안에도 놓을 수 있다. `menu-row.tsx` 의 줄 머리 마크업·클래스를 옮기되 Key 는 증분 1 것을 달지 않는다. 이름(`text-base font-bold`), 「판매가」 + `priceText`, 「원가율」 + `ratioText`(`text-2xl font-bold tabular-nums`, `ratioKey` 가 있으면 `data-ux-key`), 「원가」 + `costText`, 「마진」 + `marginText` 를 그린다. 목표 초과 배지와 맞춤 판매가 띠는 없다. 눌리지 않는다.
- `landing-screen.tsx`(윗부분): `'use client'`, 스텁의 `eslint-disable` 줄을 지운다. Key 는 전체 글자로 적는다(`ux.menu_cost_ratio_calculator_i2.01.<이름>`).
  - 효과: `useRef` 로 한 번만 보낸다. `trackView({ name: 'landing_viewed', params: {} })` 뒤에 `isSearchReferrer(props.referrer ?? document.referrer)` 가 참이면 `trackView({ name: 'landing_search_viewed', params: {} })` 를 보낸다. 저장소를 읽지 않고 `page_view` 를 보내지 않는다.
  - 머리줄: `header`(아래 hairline 선) 안 `PageFrame` 높이 `h-13`, `01.service_name` 「메뉴 원가표」. 링크·메뉴는 없다.
  - 본문: `PageFrame as="main"` 에 `pt-6 pb-8` 과 `wide:grid-cols-12` 격자. 왼쪽 `wide:col-span-7`: `h1`(`01.headline`, `text-headline wide:text-headline-wide font-bold break-keep`), 한 문장(`01.summary`, 최대 폭 560 `max-w-140`), 「계산 시작」(`01.cta_top`), 무료 범위(`01.free_note`). 오른쪽 `wide:col-span-5`: `h2` 「계산 예시」 와 `01.example` 묶음(`MenuRowSummary` 와 계산식 한 줄).
  - 「계산 시작」: `<a href="/app/">`(`next/link` 아님). 높이 `min-h-12`, 폭은 `w-full wide:w-auto wide:min-w-50`, `bg-primary text-on-primary`. `onClick`: 일반 왼쪽 클릭이 아니면(수정키·가운데 버튼) 브라우저에 맡기고 반환한다. 일반 클릭이면 `preventDefault()`, `track({ name: 'landing_cta_clicked', params: { position } })`, `props.navigator.push(ROUTES.app)` 순서다. 판정 함수는 `app-shell.tsx` 의 `isPlainClick` 과 같은 뜻으로 이 파일에 둔다(`app-shell.tsx` 는 고치지 않는다).
  - 예시 문구(고정): `MenuRowSummary` 에 「카페라테」·`4,500원`·`25.7%`(`ratioKey` = `ux.menu_cost_ratio_calculator_i2.01.example_ratio`)·`1,156원`·`3,344원`, 계산식 「원가 1,156원 ÷ 판매가 4,500원 = 원가율 25.7%」.
  - 쓰는 순서: `h2` 「쓰는 순서」 와 `ol`(`01.steps`) 한 장. 폭 960 이상 세 칸(`wide:grid-cols-3`), 미만 한 열. 칸마다 번호 원(surface 면·line 경계·ink 숫자)과 `01.step_title` + 설명 한 줄. 번호는 제목 요소 밖에 둬서 제목 글자가 이름과 정확히 같게 한다. 세 단계 문구는 brief 4.1절 표 그대로다.
  - 이 batch 에서는 마무리 묶음·`01.cta_bottom`·바닥 링크가 없다.
- `app/page.tsx`: `AppPage` 재내보내기를 지우고 `metadata = pageMetadata({ title: LANDING_TITLE, description: LANDING_DESCRIPTION, path: '/' })`, `app/app/page.tsx` 와 같은 방식의 JSON-LD `<script>`(`softwareApplicationLd('/')`), `<LandingHost />` 를 내보낸다.
- `build-output.test.ts`(이 batch 에서 고칠 것): 첫 화면 시험을 소개 설계로 바꾼다. title 이 `LANDING_TITLE` 과 같고, description 이 소개 문구이며 `/app/` 과 다르다. canonical 은 `${expectedBase}/` 이고 `og:image` 는 `.png`, `SoftwareApplication`·`계산 시작`·`카페라테`·`25.7%`·`쓰는 순서` 를 담는다. `메뉴 원가율을 계산해 보세요` 단언은 지운다. `/privacy/`·`/operator/` 링크 단언은 둔다.
- `landing-screen.test.tsx`(새 파일, jsdom): (1) 동의 accepted 로 그리면 `page_view` 가 없고 `landing_viewed` 가 한 건이다. (2) 저장소에 재료·메뉴가 있어도 없을 때와 `container.innerHTML` 이 같고 `navigator.push` 가 불리지 않는다. (3) `01.headline` 은 `h1` 하나이고 `01.step_title` 이 셋이며 글자가 차례로 세 단계 이름이다. (4) `01.example_ratio` 글자가 `25.7%` 이고 `01.example` 이 「카페라테」·`4,500원`·`1,156원`·`3,344원` 을 담는다. 공용 도우미는 `apps/web/test/acceptance/support/` 에서 읽기만 한다(`createFakeNavigator`·`requireI2`·`eventsOf`·`seedData`·`seedConsent`).

### Batch 7 지침 (소개 화면 아랫부분과 바닥 링크)

- `landing-screen.tsx`: `PageFrame as="footer"` 로 마무리 묶음을 더한다. `h2` 「우리 가게 메뉴로 계산해 보세요」, 한 줄 「재료 하나와 메뉴 하나만 넣어도 원가율이 바로 나옵니다.」, `01.cta_bottom` 「계산 시작」(`position` bottom, 맨 위 버튼과 같은 클래스·핸들러), 그 아래 `nav aria-label="사이트 정보"` 안에 `01.privacy_link`(`/privacy/`)·`01.operator_link`(`/operator/`) 두 `<a>` 를 둔다. 이름은 「개인정보 처리방침」·「운영자 정보」 이고 클래스는 layout 의 기존 링크와 같다. 마무리 묶음·바닥 링크는 왼쪽 기준선에 맞춘다(틀 안 왼쪽 정렬).
- `screen-hosts.tsx`: `LandingHost` 가 `useState(() => (typeof document === 'undefined' ? '' : document.referrer))` 로 읽은 값을 `referrer` 로 넘긴다.
- `site-footer.tsx`: 맨 위에 `'use client'`. `usePathname() === '/'` 이면 `null` 을 돌려준다. 그 밖의 경로는 batch 3 의 마크업 그대로다.
- `landing-screen.test.tsx` 에 더한다: (5) `01.cta_bottom` 을 누르면 `landing_cta_clicked` 가 `{ position: 'bottom' }` 한 건이고 `push('/app/')` 가 한 번이다. (6) 동의 값이 없을 때 눌러도 `push` 는 불리고 `landing_cta_clicked` 는 한 건도 없다. (7) Ctrl 키를 누른 클릭은 `push` 를 부르지 않는다. (8) `01.privacy_link`·`01.operator_link` 가 하나씩이고 `href` 가 `/privacy/`·`/operator/` 다.
- `site-footer.test.tsx`(새 파일, jsdom): `vi.mock('next/navigation')` 의 `usePathname` 을 `vi.hoisted` 변수로 바꿔 가며, `/` 에서는 링크가 없고 `/app/`·`/pricing/` 에서는 두 링크가 있다.
- 이 batch 끝에서 전체 게이트를 돌리고 V1~V9 를 대조한다. V8 의 `web_shot.py` 는 폭 375·1280 두 장을 찍어 PR 본문에 적는다.

## 4. 검증 매핑

`static` 은 `gate_verify.sh` 가 그 검사를 돌리면 래퍼 출력으로 대조한다. 래퍼가 안 돌리는 검사(`seo_static.py`·`ui_lint.py`·`web_shot.py`·`out/` Grep)는 task V 문구의 명령을 그대로 부르고, 권한 때문에 못 부르면 6절에 not-run 과 사유를 적는다. 브라우저 인수 시험은 `ACCEPTANCE_BASE_URL` 이 없으면 건너뛴다(통과가 아니라 not-run 이다).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 7 | widget | `tc-i2-002.test.tsx`(계산 시작 둘의 `href`·`push`·`position`)와 `tc-i2-009.test.tsx`(`landing_viewed`·`landing_search_viewed` 순서, 동의 전 보류, 거절 버림) | `npm --prefix apps/web run build:acceptance` 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 를 돌린 결과에서 TC-menu-cost-ratio-calculator-i2-001·002·006·009 가 green 이다(TC-002·009 widget, TC-001·006 integration). 같은 실행에서 TC-menu-cost-ratio-calculator-i2-003·004·005·007·008 과 증분 1 TC-menu-cost-ratio-calculator-008 은 TASK-2 몫이라 red 로 남고, 그래서 명령의 종료 코드는 0 이 아니다. |
| V1 | 7 | integration | `browser/tc-i2-001.test.ts`(첫 화면 넷이 배너와 안 겹침·단계 제목 셋·예시·아래 버튼·클릭 뒤 `/app/`)와 `browser/tc-i2-006.test.ts`(title·description·canonical·PNG 1200x630·sitemap `/`) | `npm --prefix apps/web run build:acceptance` 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 를 돌린 결과에서 TC-menu-cost-ratio-calculator-i2-001·002·006·009 가 green 이다(TC-002·009 widget, TC-001·006 integration). 같은 실행에서 TC-menu-cost-ratio-calculator-i2-003·004·005·007·008 과 증분 1 TC-menu-cost-ratio-calculator-008 은 TASK-2 몫이라 red 로 남고, 그래서 명령의 종료 코드는 0 이 아니다. |
| V2 | 7 | integration | 같은 실행에서 증분 1 `tc-001`~`tc-007.test.tsx` 가 green. 각 batch 끝의 전체 게이트에서도 회귀를 본다 | 같은 실행에서 증분 1 TC-menu-cost-ratio-calculator-001~007 이 모두 green 이다(회귀). |
| V3 | 6 | unit | (가)(나)는 batch 1 의 `analytics.test.ts`: 이름 다른 둘은 허용 때 받은 순서로 한 건씩, 같은 이름 둘은 한 건, 거절·경로 변경 뒤 허용은 0건, `isSearchReferrer` 참 6종·거짓 4종 이상·`utm_medium` `cpc` 거짓·`organic` 참. (다)는 batch 6 의 `landing-screen.test.tsx` (1)(2): `page_view` 0건·`landing_viewed` 1건, 저장소에 메뉴가 있어도 `innerHTML` 이 같음 | 단위 시험에 다음 단언이 있고 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다(unit). (가) `trackView` 가 동의 전에 이름이 다른 이벤트 둘을 받으면 허용 때 받은 순서대로 한 건씩 보내고, 같은 이름을 두 번 받으면 한 건만 보내며, 거절하거나 경로가 바뀐 뒤 허용하면 보내지 않는다. (나) `isSearchReferrer` 가 `https://www.google.com/`·`https://search.naver.com/…`·`https://search.daum.net/…`·`https://www.bing.com/…`·`https://search.yahoo.com/…`·`https://duckduckgo.com/` 에 참, 빈 문자열·주소가 아닌 글자·검색 엔진이 아닌 호스트·`google.com.example.net` 꼴에 거짓이고, `pageUrl` 의 `utm_medium` 이 `cpc` 면 거짓, `organic` 이면 참이다. (다) `LandingScreen` 이 `page_view` 를 보내지 않고 저장소(`mcr.data.v1`)에 메뉴가 있어도 같은 내용을 그린다. |
| V4 | 7 | static | 전체 게이트: `cd apps/web && npm ci && npx next build`, `npx eslint .`, `npx tsc --noEmit`. 빌드 뒤 `out/` 에 `index.html`·`og-image.png`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있고 `og-image.svg` 가 없음(`build-output.test.ts` 와 `ls`) | `cd apps/web && npm ci && npx next build`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit` 가 모두 종료 코드 0 이다. `apps/web/out/` 에 `index.html`·`og-image.png`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있고 `og-image.svg` 가 없다(static). |
| V5 | 7 | static | V4 운영 빌드에 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --no-faq` 를 돌려 0건 | V4 의 운영 빌드에 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --no-faq` 를 돌리면 찾은 것이 0건이다(바닥 법적 링크 `/privacy/`·`/operator/` 가 `index.html` 에 있고 세 색인 페이지의 title·description 이 서로 다르며 h1 이 하나씩이다, static). |
| V6 | 7 | static | `out/index.html`·`out/app/index.html`·`out/pricing/index.html`·`out/sitemap.xml` 을 Grep 으로 확인. 문자열은 V 문구 그대로 | V4 의 운영 빌드 `apps/web/out/index.html` 에서 Grep 으로 다음을 찾는다(static). `<title>메뉴 원가표: 카페·식당 메뉴 원가율 계산기</title>`, description 문구(context/TASK-0d.md 2절 TC-006 아래 줄), `rel="canonical" href="https://menu-wonga.web.app/"`, `og:image` 의 `https://menu-wonga.web.app/og-image.png`, `SoftwareApplication`, 본문의 「계산 시작」·「카페라테」·「25.7%」·「쓰는 순서」. `out/app/index.html` 의 canonical 은 `https://menu-wonga.web.app/app/`, `out/pricing/index.html` 의 canonical 은 `https://menu-wonga.web.app/pricing/` 이고 그 title·description 은 이 task 앞과 같다. `out/sitemap.xml` 에 `<loc>https://menu-wonga.web.app/</loc>` 이 있다. |
| V7 | 4 | static | batch 2 끝에서 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0 과 `globals.css` 의 `#111815`·`#FFA89E`·`#2E3A34`·`#08553D`·`#3F7F6A` Grep. batch 4 끝에서 `ui_lint.py` 를 다시 돌리고 `make-og-image.mjs` 의 hex 가 DESIGN.md 표 값뿐인지 Grep | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. `apps/web/app/globals.css` 의 색 값이 brief 4.6절 DESIGN.md 표의 hex 와 같고(다크 canvas 는 `#111815`, 다크 오류 `#FFA89E`, 다크 구분선 `#2E3A34`, `#08553D`, `#3F7F6A`) 색 표기를 바꿔 검사를 피한 줄이 없다. `apps/web/scripts/make-og-image.mjs` 의 색도 그 표의 값뿐이다(static). |
| V8 | 3 | unit | `consent-banner.test.tsx`: 루트 `data-consent-banner`, 두 버튼 `className` 같음, 떠 있는 동안 `--consent-banner-h` 가 `NNNpx`, 허용·거절로 사라지면 지워짐 | `ConsentBanner` 의 루트에 `data-consent-banner` 가 있고 버튼 둘의 클래스가 같은 보조 버튼 모양이며, 떠 있는 동안 `document.documentElement` 에 `--consent-banner-h` 가 px 로 들어가고 사라지면 지워진다(단위 시험 `consent-banner.test.tsx` 의 단언, unit). `web_shot.py` 로 `/` 를 폭 375·1280 에서 찍어 첫 화면에 이름·제목·한 문장·「계산 시작」 이 배너에 가리지 않고 보이는지, 폭 1280 에서 머리줄 이름과 제목의 왼쪽 기준선이 같고 두 단인지를 brief 4.1절 화면 명세 01 과 context/TASK-1.md 2절의 폭 규칙 문장과 견줘 PR 에 적는다(시안 PNG 는 Source 에 없다, static). |
| V8 | 7 | static | `web_shot.py` 로 `/` 를 폭 375·1280 에서 찍는다. 375 는 이름·제목·한 문장·「계산 시작」 이 배너 위에 보이고 배너 높이가 166 미만인지, 1280 은 머리줄 이름과 제목의 왼쪽 끝이 같고 두 단인지 PR 에 적는다 | `ConsentBanner` 의 루트에 `data-consent-banner` 가 있고 버튼 둘의 클래스가 같은 보조 버튼 모양이며, 떠 있는 동안 `document.documentElement` 에 `--consent-banner-h` 가 px 로 들어가고 사라지면 지워진다(단위 시험 `consent-banner.test.tsx` 의 단언, unit). `web_shot.py` 로 `/` 를 폭 375·1280 에서 찍어 첫 화면에 이름·제목·한 문장·「계산 시작」 이 배너에 가리지 않고 보이는지, 폭 1280 에서 머리줄 이름과 제목의 왼쪽 기준선이 같고 두 단인지를 brief 4.1절 화면 명세 01 과 context/TASK-1.md 2절의 폭 규칙 문장과 견줘 PR 에 적는다(시안 PNG 는 Source 에 없다, static). |
| V9 | 7 | static | `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과에 금지 경로가 없음. 이 문서의 영향 파일에 그 경로를 넣지 않았다 | `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과에 `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(static). |

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 수정의 영향 범위다. graphify skip 사유: graphify MCP 가 이 worktree 에서 연결 실패(`CONNECTION_CLOSED`)다. 대신 Grep 으로 호출자를 셌다. 대조군으로 `trackView` 를 같은 방법으로 셌고 실제 호출 두 곳이 나와 Grep 이 0 이 아닌 값을 내는 것을 확인했다.
  - `trackView`: 호출자 2곳(`menu-cost-screen.tsx`·`pricing-screen.tsx`). 시그니처가 같고 두 호출자는 이벤트 이름이 하나씩이라 결과가 같다.
  - `softwareApplicationLd`: 호출자 1곳(`app/app/page.tsx`). 인자 기본값 `'/app/'` 로 호환한다.
  - `pb-consent`·`max-w-shell`: 호출자 3곳 이하(`layout.tsx`·`app-shell.tsx`·`pricing-view.tsx`). 유틸을 지우지 않아 TASK-2 전까지 모양이 안 깨진다. batch 3 에서 `layout.tsx` 만 뺀다.
  - `OG_IMAGE_PATH`: `site.ts` 안과 시험뿐이다. `PageFrame`·`MenuRowSummary`·`LandingScreen` 은 호출자 없는 스텁이다.
- 리스크: `usePathname` 으로 바닥 링크를 숨기는 `SiteFooter` 가 정적 내보내기에서 각 페이지의 경로로 미리 그려지는지. 대응: batch 7 의 `out/index.html` Grep 으로 `/privacy/` 링크가 소개 화면의 것 하나뿐이고(`01.privacy_link`) `out/app/index.html` 에는 `SiteFooter` 의 링크가 있는지 확인한다. 어긋나면 `site-footer.tsx` 를 `useSyncExternalStore` 로 바꾸지 말고 판정 요약에 올려 오케스트레이터에 돌린다.
- 리스크: 배너 높이 166 미만. 대응: batch 7 의 `web_shot.py` 로 재고, 넘으면 배너 세로 여백(`py-3`·`gap-2`)부터 줄인다. 글자 크기는 줄이지 않는다.
- 리스크: `og-image.png` 의 한글이 Chromium 의 서체 대체로 달라 보일 수 있다. 대응: 만든 PNG 를 Read 로 열어 확인하고 두부 글자가 있으면 서체 가족 목록 앞쪽에 설치된 한글 서체를 둔다. 스크립트는 빌드·시험에서 부르지 않아 서버 환경에 영향이 없다.
- 리스크: 첫 화면 높이. 머리줄 52 + 위 여백 24 + 제목 두 줄 약 76 + 한 문장 약 120 + 버튼 48 이면 「계산 시작」 아래 끝이 약 350 이라 400 안쪽이다. 대응: TC-001 과 V8 이 잰다.
- 트레이드오프: 판정 요약 1번에서 `MenuRow` 와 `MenuRowSummary` 의 클래스를 복사했다. 한쪽만 고쳐지면 모양이 어긋난다. 대응: 두 파일 맨 위 주석이 서로를 가리키고 TASK-2 가 합친다.
- 트레이드오프: `trackView` 의 보류가 모듈 변수라 항목마다 경로를 들고 있다. 다른 경로의 항목은 새 이벤트가 올 때와 `setConsent` 에서 버린다(증분 1 과 같은 방식).

## 6. 자가검증 기록

<!-- 워커가 batch 를 끝낼 때마다 채운다. 비어 있으면 미실행으로 본다. `_N/A_` 로 채우지 않는다. -->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 (가)(나) 충족 · unit apps/web/lib/analytics.test.ts (`--only` 초록, 전체 게이트 GATE_VERIFY_RESULT=green). (다) 는 batch 6 몫. 이 batch 에 배정된 다른 V 없음 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 시그니처는 그대로(`trackView` 같음, `isSearchReferrer` 는 스텁과 같은 인자)라 Grep 으로 호출자만 셌다: `trackView` 호출 파일 2곳(menu-cost-screen.tsx·pricing-screen.tsx), `isSearchReferrer` 호출자 0곳(batch 6 에서 붙는다) | 같은 이름 덮어쓰기 삭제(순서 단언)·도메인 끝 비교의 점(.) 삭제·`organic` 허용 삭제 세 변이를 한 번에 넣어 `--only` 3건 red(`notgoogle.com` 거짓 단언, `utm_medium=organic` 참 단언 포함) → 복구 뒤 전체 게이트 green, `git diff --stat HEAD` 는 analytics.ts·analytics.test.ts 둘만 | - 테스트: apps/web/lib/analytics.test.ts ← V3 — 케이스 11개(추가·변경) / 경계값 5·단위 변환 0·판정 순서 3·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 11개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V7 (batch 2 몫) 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0(출력 없음, DESIGN.md 는 `~/Product/menu-cost-ratio-calculator/DESIGN.md` 에 있어 design_color_drift 가 돌았다)과 `globals.css` Grep: `#111815`·`#FFA89E`·`#2E3A34`·`#08553D`·`#3F7F6A` 각 1줄, `rgb(`·`hsl(`·`oklch(` 0줄. 전체 게이트 GATE_VERIFY_RESULT=green. `make-og-image.mjs` 대조는 batch 4 몫 | skip: CSS 토큰만 더하고 export 심볼을 바꾸지 않았다. `.planning/graphify-out/graph.json` 도 없다 | 안 돌림: 이 batch 에 시험 파일이 없다. V7 판별자는 ui_lint 와 Grep 이다 | - 테스트: 미작성 — CSS 색·여백 토큰 값만 바꿔 결함 종류 다섯에 드는 판정이 없다(디자인 상수는 「쓰지 않는 것」). V7 은 static 으로 본다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V8 unit 몫 충족 · unit apps/web/components/consent-banner.test.tsx (`--only` 초록, 전체 게이트 GATE_VERIFY_RESULT=green). 루트 `data-consent-banner`, 두 버튼 `className` 같음, 떠 있는 동안 `132px`, 허용·거절로 사라지면 지워짐. V8 의 `web_shot.py` 몫은 batch 7 | skip: `.planning/graphify-out/graph.json` 이 없다(`graphify explain` 이 graph file not found). `PageFrame` 에 선택 props `className` 을 더했다. Grep 호출자 2곳(consent-banner.tsx·site-footer.tsx, 둘 다 이번 batch 신규). 대조군 `ConsentBanner` 는 layout.tsx 와 시험에서 잡혀 Grep 이 0 이 아닌 값을 낸다 | 세 변이를 한 번에 넣었다: 루트 `data-consent-banner` 삭제, 「통계 허용」 을 옛 주 버튼 클래스로, 변수 지움을 동의 값 accepted 일 때만. `--only` 결과 새 시험 3건 red, 기존 7건 통과 → 복구 뒤 전체 게이트 green, `git diff --stat HEAD` 는 batch 2·3 파일 다섯(신규 site-footer.tsx 는 미추적)뿐 | - 테스트: apps/web/components/consent-banner.test.tsx ← V8 — 케이스 3개(추가) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V8·화면 동작 대응. 「허용 안 함」 쪽 변수 지움은 기존 「통계 허용」 시험이 못 잡는 변이(accepted 일 때만 지움)를 잡아 남겼다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V7 (batch 4 몫) 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0(출력 없음)과 `make-og-image.mjs` 의 hex Grep: `#F3F6F4`·`#17201C`·`#0B6E4F`·`#FFFFFF`·`#D5DCD8`·`#55615B` 여섯 값뿐이고 모두 DESIGN.md 표 값, `rgba`·그라디언트·그림자 0줄. PNG 는 Read 로 열어 canvas 바탕·왼쪽 이름과 제목(두 줄, 잘림 없음)·오른쪽 흰 면의 카페라테 예시를 확인했다. `--only apps/web/lib/og-image.test.ts` 초록, 전체 게이트 GATE_VERIFY_RESULT=green | skip: export 심볼을 바꾸지 않았다(신규 스크립트·시험·PNG). `.planning/graphify-out/graph.json` 도 없다 | 스크립트의 viewport 가로를 1100 으로 바꿔 PNG 를 다시 만든 뒤 `--only` 1건 red(`expected 1100 to be 1200`) → 1200 으로 복구해 PNG 를 다시 만들고 전체 게이트 green | - 테스트: apps/web/lib/og-image.test.ts ← V4 — 케이스 2개(추가) / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 서명과 크기는 서로 다른 결과라 나눴다. 서명 케이스는 파일이 PNG 가 아니면 잡히고 크기 케이스는 가로·세로 값이 틀리면 잡는다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V4 (공유 그림 몫)·V6 (sitemap·og:image·llms 몫) 충족 · unit apps/web/lib/site.test.ts(`--only` 초록)·static `build-output.test.ts`(전체 게이트의 운영 빌드 `https://menu-wonga.web.app` 로 돌아 초록). `out/sitemap.xml` Grep `<loc>` 세 줄(`/`·`/app/`·`/pricing/`), `out/index.html` 에 `og:image`·`SoftwareApplication` 있음. 전체 게이트 GATE_VERIFY_RESULT=green. `/` 의 title·description·canonical 단언과 본문 단언(`계산 시작` 등)은 batch 6 몫이라 이 batch 에서 넣지 않았다(첫 화면 시험은 `og:image` 확장자만 `.png` 로 바꿨다) | skip: `.planning/graphify-out/graph.json` 이 없다. 공용 심볼 변경은 `softwareApplicationLd` 에 기본값 있는 인자 `path = '/app/'` 추가뿐이라 호환된다(Grep 호출자 1곳 `app/app/page.tsx`, 인자 없이 부름). `OG_IMAGE_PATH` 값만 바뀌었다(호출자는 site.ts 안과 시험) | `OG_IMAGE_PATH` 를 `.svg` 로, JSON-LD url 을 `/app/` 고정으로, llms 소개 줄 삭제, sitemap 에서 `/` 삭제 네 변이를 한 번에 넣어 `--only` 5건 red(llms 소개 줄·llms 페이지 줄 수 3·sitemap 순서·JSON-LD `/`·공유 그림 경로) → 복구 뒤 전체 게이트 green | - 테스트: apps/web/lib/site.test.ts ← V6 — 케이스 5개(추가·변경) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0 (나머지 3개는 경로 값 고정과 목록 내용 단언)<br>- 테스트: apps/web/lib/build-output.test.ts ← V4·V6 — 케이스 6개(추가·변경: 파일 목록의 PNG 존재·SVG 없음·계산기와 가격 안내의 og:image `.png`·첫 화면의 og:image `.png`·sitemap 세 주소·llms 소개 줄) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 11개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V4·V6 대응. 결함 종류 합계가 케이스 수와 다른 것은 값 고정·목록 내용 단언이라 다섯 종류에 들지 않기 때문이다. 빌드 산출물 단언은 V4·V6 의 `out/` 확인을 시험으로 옮긴 것이라 남겼다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 (다) 충족 · unit apps/web/components/landing-screen.test.tsx (`--only` 초록, 전체 게이트 GATE_VERIFY_RESULT=green). `page_view` 0건·`landing_viewed` 1건, 저장소(`mcr.data.v1`)에 메뉴가 있어도 `innerHTML` 이 같고 `push` 0회. V6 의 `/` 몫(title·description·canonical `https://menu-wonga.web.app/`·`og:image` PNG·`SoftwareApplication`·「계산 시작」·「카페라테」·「25.7%」·「쓰는 순서」·`/privacy/`·`/operator/`)은 `build-output.test.ts` 가 운영 빌드로 돌아 초록이고 `out/index.html` Grep 으로도 하나씩 찾았다. 바닥 링크는 이 batch 에서 아직 layout 의 `SiteFooter` 것이다 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED)이고 `.planning/graphify-out/graph.json` 도 없다. `MenuRowSummary`·`LandingScreen` 은 스텁 시그니처를 그대로 채웠다(props 변경 없음). Grep 호출자: `LandingScreen` 1곳(screen-hosts.tsx), `MenuRowSummary` 1곳(landing-screen.tsx, 이번 batch) | 네 변이를 한 번에 넣었다: 효과에서 `page_view` 도 보냄, 검색 이벤트를 끔, 저장소에 데이터가 있으면 머리줄 글자를 바꿈, 「계산 시작」 의 `push` 목적지를 `/` 로. `--only` 결과 4건 모두 red → 복구 뒤 `--only` 초록과 전체 게이트 green | - 테스트: apps/web/components/landing-screen.test.tsx ← V3 (다)·V1 — 케이스 4개(추가) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 2<br>- 테스트: apps/web/lib/build-output.test.ts ← V6 — 케이스 1개(변경: 첫 화면 시험을 소개 설계로) / 다섯 종류 0 (빌드 산출물 글자 확인을 시험으로 옮긴 것)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 2개 삭제 — 구현 문서 (3)「h1 하나·단계 제목 셋」·(4)「예시 글자」 는 렌더 결과 단언이라 쓰지 않았다(test-conventions 「쓰지 않는 것」). 같은 글자는 인수 시험 TC-001 과 `build-output.test.ts` 가 보고 h1 개수는 V5 `seo_static.py` 가 본다. 이벤트 두 케이스는 V3 (다) 원문이 `page_view` 0건을 요구해 남겼다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V3·V8 화면 몫·V4·V5·V6·V7·V9 충족, V1·V2 는 워커 미실행 · unit landing-screen.test.tsx·site-footer.test.tsx(`--only` 초록, 전체 게이트 GATE_VERIFY_RESULT=green sha=260a4db 위 작업트리). static: `seo_static.py apps/web/out --base-url https://menu-wonga.web.app --no-faq` 결과 `errors=0 warnings=0`. `ui_lint.py apps/web` 종료 0. `out/` 에 index.html·og-image.png·sitemap.xml·robots.txt·llms.txt 있고 og-image.svg 없음. `out/index.html` Grep 으로 title·canonical `/`·og:image PNG·SoftwareApplication·계산 시작·카페라테·25.7%·쓰는 순서 찾음, `/privacy/` 링크는 소개 화면 것 하나. `out/app/index.html` canonical `/app/` 과 `SiteFooter` 의 `/privacy/` 링크 있음. `out/pricing/index.html` canonical `/pricing/`, title 「유료 기능과 가격 안내 \| 메뉴 원가표」 그대로. sitemap `<loc>` 셋. V9: `git diff --name-only` 에 금지 경로 0. V8 화면: `web_shot.py` 375·1280·375 다크 모두 HTTP 200·가로 넘침 없음·콘솔 0. 375 에서 이름·제목·한 문장·「계산 시작」 이 배너 위에 보이고 배너 높이는 약 137px(166 미만). 1280 에서 두 단이고 머리줄 이름과 제목의 왼쪽 끝이 같다. V1·V2(인수 시험)는 Hosting 에뮬레이터가 필요해 워커가 돌리지 않았다. 검증 단계의 tc_runners 가 돈다 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED)이고 graph.json 도 없다. `SiteFooter` 반환형이 `JSX.Element \| null` 로 바뀌었다(Grep 호출자 1곳 layout.tsx, JSX 로만 씀). `LandingHost` 시그니처 같음 | 두 변이를 한 번에 넣었다: `SiteFooter` 의 숨김 경로를 `/x` 로, 아래 「계산 시작」 의 position 을 top 으로. `--only` 결과 2건 red(`/` 에서 링크 둘이 그려짐, `position: 'bottom'` 기대) → 복구 뒤 전체 게이트 green | - 테스트: apps/web/components/landing-screen.test.tsx ← V1·V3 — 케이스 5개(추가: 위·아래 계산 시작 클릭, 동의 없을 때 클릭, Ctrl 클릭, 바닥 링크) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 3<br>- 테스트: apps/web/components/site-footer.test.tsx ← V5 — 케이스 3개(추가: `/`·`/app/`·`/pricing/`) / 화면 동작 3<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V 대응<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 근거: `context/TASK-1.md`(ADR-0002 사본, 화면 명세 01 폭 규칙), brief 4.1·4.5·4.6절, `context/TASK-0a.md`·`context/TASK-0d.md` 의 TC 원문. 원문과 다르면 원문이 정본이다.
- V1 과 V4~V6 은 빌드가 다르다. V1 은 `build:acceptance`(`http://127.0.0.1:5005`), V4~V6 은 운영 빌드(`https://menu-wonga.web.app`)다. 인수 시험용 빌드 뒤 단위 시험만 돌리면 `build-output.test.ts` 가 주소 불일치로 실패하니 운영 빌드부터 다시 돈다.
- V1 은 종료 코드로 판정하지 않는다. `apps/web/.vitest/ultra-acceptance-report.json` 에서 이 task 의 TC 넷과 증분 1 TC-001~007 결과를 본다.
- 측정 ID 는 코드에 적지 않는다. 예시 숫자는 상수로 빼지 않는다.
