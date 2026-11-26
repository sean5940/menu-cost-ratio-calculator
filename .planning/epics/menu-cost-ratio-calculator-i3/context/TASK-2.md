# TASK-2 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. 화면 명세 01·02·03 의 상태별 명세(default·consent·bottom)와 UXDR-0002·0003·DESIGN.md 는 Source `brief.md` 4.1~4.7절에 있다.

## 1. ADR-0003 6절 시그니처

- 원본: Product `decisions/adr/0003-locked-entry-banner-root.md`, git_blob `e9c6df8ed348093b14a8671de6117d27563be31b`
- 원문 전체 사본은 `context/TASK-0a.md` 1절이다(같은 blob). 이 task 가 채우는 것: `lib/analytics.ts` 의 `isSearchReferrer`, `components/menu-row-summary.tsx` 의 `keys`·`overTarget`, `components/menu-cost-screen.tsx`(와 `components/menu-cost/menu-row.tsx`)의 메뉴 줄 교체와 폭 960 이상 오른쪽 단 sticky, `components/site-footer.tsx` 의 `footerOperatorKey`·`SiteFooter`, `app/layout.tsx`, `app/globals.css`.

## 2. ADR-0003 2절(이 task 해당 원문)

- 원본: 같은 파일, git_blob `e9c6df8ed348093b14a8671de6117d27563be31b`

> **배너 여백과 페이지 뼈대(REQ-004·005, AC-005~007, UXDR-0003)**
>
> - 화면 루트는 `app/layout.tsx` 의 `body` 다. 세 화면(과 `/app/ingredients/`)이 같은 루트를 쓴다. `globals.css` 가 `body` 를 `min-height: 100dvh; box-sizing: border-box; display: flex; flex-direction: column; padding-bottom: var(--consent-banner-h, 0px)` 로 두고, 본문 `main` 은 `flex: 1 0 auto` 다. 바닥 링크 줄은 루트의 마지막 자식이고 위 여백 8·아래 여백 16 을 스스로 갖는다.
> - `pb-consent` 류의 배너 여백(배너 높이 + 16)을 본문·화면 묶음·바닥 링크 줄에서 모두 뺀다. 배너 여백을 정하는 곳은 위 `body` 규칙 하나뿐이다. 그래서 맨 아래에서 「운영자 정보」 링크 아래 끝과 배너 위 끝 사이, 배너를 닫은 뒤 그 링크와 창 아래 끝 사이가 둘 다 바닥 링크 줄의 아래 여백이다(AC-007). 내용이 창보다 짧은 가격 안내도 `min-height` 로 바닥 링크 줄이 창 아래에 붙어 같다.
> - `html` 의 `scroll-padding-bottom: calc(var(--consent-banner-h, 0px) + 16px)` 는 ADR-0002 그대로 둔다. 키보드 포커스와 `scrollIntoView` 가 주 버튼을 배너 위 16 이상에 세워 AC-006 의 판정선(세로 겹침 1px 미만)을 넉넉히 지킨다.
> - `ConsentBanner` 는 `position: fixed; bottom: 0` 이고 루트 요소에 `data-consent-banner` 속성(값 없음)을 단다. 높이는 `ResizeObserver` 로 재서 `--consent-banner-h` 에 px 로 넣고 사라질 때 지운다(ADR-0002). 폭 375·높이 667 에서 높이 166 미만(UXDR-0002)인지는 AC-006 시험이 버튼이 창 안에 드는지로 함께 본다.
> - `SiteFooter` 는 `/app/`·`/app/ingredients/`·`/pricing/` 에서 그리고 `/` 에서는 그리지 않는다(증분 2 그대로). 「운영자 정보」 링크의 Key 는 경로로 고른다: `/app/` 은 `…i3.02.operator_link`, `/pricing/` 은 `…i3.03.operator_link`, 그 밖은 Key 없음. 소개 화면은 자기 바닥 링크(`…i2.01.operator_link`)를 그대로 쓰고 같은 여백 규칙(아래 16)을 따른다.
> - 폭 960 이상 두 단, 레시피 줄 격자, 안쪽 틀(`PageFrame`)은 ADR-0002 2절 「레이아웃과 동의 배너」 그대로다. `/app/` 의 오른쪽 단 잠금 묶음은 `position: sticky; top` 으로 위에 붙는다.
>
> **증분 2 발견의 처리**
>
> - 메뉴 줄: `MenuCostScreen` 의 접힌 메뉴 줄을 `MenuRowSummary` 로 그린다. 줄 머리 버튼(눌러 편집기를 펼침)은 메뉴 원가 화면만 감싼다. 증분 1 메뉴 줄 요소의 `data-ux-key` 값은 바꾸지 않는다. 그 값을 `MenuRowSummary` 의 `keys` 인자로 넘긴다(6절). 증분 1 인수 시험(TC-menu-cost-ratio-calculator-001~007)이 그대로 green 인 것이 보존의 증거다.
> - 검색 유입 판정 범위: 좁힌다. 지금은 `naver.com`·`daum.net` 의 모든 하위 도메인이 검색이라 `blog.naver.com`·`cafe.naver.com`·`cafe.daum.net` 처럼 9절 첫 100명 경로(커뮤니티)에서 온 방문이 검색으로 잡히고 `google.co.kr` 는 빠진다. ADR-0002 가 뜻한 「Organic Search 보다 좁게」 와 반대로 커뮤니티 유입을 부풀린다. 앞의 `www.`·`m.` 하나를 뗀 호스트가 `google.com`·`google.<국가 2자>`·`google.co.<국가 2자>`·`google.com.<국가 2자>`·`search.naver.com`·`search.daum.net`·`bing.com`·`search.yahoo.com`·`duckduckgo.com` 가운데 하나와 정확히 같을 때만 참이다. `utm_medium` 규칙은 그대로다. 함수 이름과 인자는 바뀌지 않는다. 증분 2 MET-04(`landing_search_viewed`)는 이 증분 배포일 전후로 뜻이 달라지므로 S6 배포 리포트에 배포일을 적고 S7 이 전후를 나눠 읽는다(N절).
> - `package-lock.json` 의 `"peer": true` 4건: 그대로 둔다. npm 이 의존 그래프에서 계산해 적는 표시이고 판과 integrity 가 같아 `npm ci` 와 빌드가 통과한다. 손으로 지우면 다음 `npm install` 이 다시 쓴다.
>
> **운영**
>
> - 실행 환경: ADR-0001 과 같다(최근 두 판의 Chrome·Safari·Samsung Internet, Firestore Spark 한도 안). `dvh` 를 못 쓰는 브라우저는 `min-height: 100vh` 를 앞에 두어 받는다.

3절 Negative 발췌:

> - `body` 를 flex 세로 줄로 바꾸면 `body` 바로 아래 요소의 바깥 여백 겹침(margin collapse)이 없어진다. 세 화면 위쪽 간격이 바뀌지 않는지 AC-005 시험의 화면 확인과 사람 시각 검토가 본다.

ADR-0002 2절 「레이아웃과 동의 배너」 원문과 화면 명세 i2-02·03 1절의 폭 규칙 사본은 `.planning/epics/menu-cost-ratio-calculator-i2/context/TASK-2.md` 2절이다(ADR-0002 git_blob `f7de7f13eabb82b3405fdf27e97861703b063f11`). 요지: 머리줄·탭·본문이 같은 안쪽 틀(`components/page-frame.tsx`, 최대 폭 1080, 좌우 여백 960 이상 32·그 아래 16)을 쓴다. 폭 960 이상에서 메뉴 원가는 왼쪽(최대 680) + 오른쪽(320, 잠금 묶음, 저장된 메뉴가 없으면 오른쪽 단 없음), 가격 안내는 왼쪽(진입 안내·제목·유료 기능 셋) + 오른쪽(400, 요금 주기·결제 안내·폼), 재료 단가표는 왼쪽(최대 680) 한 열이다. 레시피 줄은 `92px minmax(0,1fr) 80px 44px`(사이 8) 격자이고 입력란에 `min-width: 0` 을 둔다. 증분 1 의 「가운데 최대 폭 640 한 열」(`max-w-shell`)은 이 규칙으로 바꾼다.

## 3. 이 task 의 TC

- 원본: Product `epics/menu-cost-ratio-calculator-i3/test-plan.md`, git_blob `82b9b18e240727eab07a507f79d1f9332399c5cd`
- TC-menu-cost-ratio-calculator-i3-005·006·007 원문은 `context/TASK-0d.md` 2절에, 실행 환경과 회귀 보존 원문은 같은 문서 3·4절에 있다(같은 blob). 시험 파일은 `apps/web/test/acceptance/browser/tc-i3-005`~`007.test.ts` 이고 QA 소유(TASK-0d)다. 이 task 는 시험 파일과 `apps/web/vitest.config.ts` 를 고치지 않는다.
- 세 TC 는 TASK-1 의 잠금 묶음(`02.locked_group`·`locked_history`·`locked_print`)과 진입 안내(`03.locked_notice`)가 있어야 green 이 된다. 그래서 이 task 가 TASK-1 에 기댄다.

## 4. 배포 명세(원문)

- 원본: Product `epics/menu-cost-ratio-calculator-i3/release.json`, git_blob `c66286e3a7a1b0f73ff993ff36f3701acb733a50`

```json
{
  "template": "release/v1",
  "epic": "menu-cost-ratio-calculator-i3",
  "adr": "ADR-9001",
  "target": "firebase-hosting",
  "project": "menu-wonga-sean5940",
  "service_name": "메뉴 원가표",
  "site": "menu-wonga",
  "build": {"command": "cd apps/web && npm ci && npx next build", "output_dir": "apps/web/out", "cwd": "."},
  "smoke": [
    {"path": "/", "tc": "TC-menu-cost-ratio-calculator-i3-005", "expect_text": "카페·식당 메뉴 원가율 계산기"},
    {"path": "/app/", "tc": "TC-menu-cost-ratio-calculator-i3-005", "expect_text": "메뉴 원가율을 계산해 보세요"},
    {"path": "/pricing/", "tc": "TC-menu-cost-ratio-calculator-i3-002", "expect_text": "3,900원"}
  ],
  "domain": {"wanted": [], "purchase": false},
  "analytics": {"provider": "ga4", "measurement_env": "NEXT_PUBLIC_GA4_MEASUREMENT_ID"},
  "db_migrations": []
}
```

- 운영 빌드 명령 `cd apps/web && npm ci && npx next build` 는 `gates` 의 운영 빌드 줄(CIC-0004)과 같다. 산출물은 `apps/web/out`, 사이트 주소는 `https://menu-wonga.web.app`(Hosting 사이트 `menu-wonga`). seo_static 은 증분 2 와 같이 `--no-faq` 로 돈다(Product `pipeline.yaml` 의 `release.seo_faq` 가 false).
- 스모크 문구는 지금 화면에 있다. 이 task 는 그 문구(`/` 제목, `/app/` 빈 상태 제목, `/pricing/` 월 가격)를 바꾸지 않는다.

## 5. 지금 저장소의 관련 코드(2026-11-27 에픽 루트)

- `apps/web/app/globals.css`: `body` 에 `padding-bottom: calc(var(--consent-banner-h, 0px) + 16px)` 가 있고 `@utility pb-consent`(배너 높이만)가 있다. `html` 의 `scroll-padding-bottom` 은 ADR 값 그대로다.
- `apps/web/app/layout.tsx`: `body` 안에 `children`, `SiteFooter`, `ConsentBanner` 순서다.
- `apps/web/components/app-shell.tsx`·`apps/web/components/pricing/pricing-view.tsx`: 루트가 `mx-auto flex min-h-dvh w-full max-w-shell flex-col pb-consent` 다(가운데 640 한 열, 배너 여백이 `body` 와 두 번 잡힌다. 증분 2 발견 TASK-1).
- `apps/web/components/site-footer.tsx`: `/` 에서 null, 그 밖에서 `PageFrame className="flex gap-4 py-2"` 안에 링크 둘. Key 가 없다. `footerOperatorKey` 는 TASK-0a 의 스텁이다.
- `apps/web/components/landing-screen.tsx`: 머리줄·`main`·바닥(`PageFrame as="footer"`)을 그린다. 바닥 줄 아래 여백은 지금 `body` 의 +16 에 기대고 있다.
- `apps/web/components/consent-banner.tsx`: `data-consent-banner`, fixed bottom, 높이 변수 넣기·지우기가 이미 있다. 고칠 것이 없으면 고치지 않는다.
- `apps/web/components/menu-row-summary.tsx`: 소개 화면이 쓴다. TASK-0a 가 `keys`·`overTarget` 을 타입에만 더했다. `apps/web/components/menu-cost/menu-row.tsx` 는 같은 모양을 따로 그리며 증분 1 Key(`01.menu_row`·`menu_toggle`·`menu_name`·`menu_price`·`menu_ratio`·`over_target`·`menu_cost`·`menu_margin`·`suggested_price`)를 단다.
- `apps/web/lib/analytics.ts`: `isSearchReferrer` 가 `google.com`·`naver.com`·`daum.net`·`bing.com`·`yahoo.com`·`duckduckgo.com` 의 모든 하위 도메인을 검색으로 본다.
- 엔지니어 소유 단위 시험 `apps/web/lib/analytics.test.ts`·`components/site-footer.test.tsx`·`components/consent-banner.test.tsx`·`components/landing-screen.test.tsx`·`components/menu-cost-screen.test.tsx` 는 바뀐 동작에 맞춰 이 task 가 함께 고친다.
