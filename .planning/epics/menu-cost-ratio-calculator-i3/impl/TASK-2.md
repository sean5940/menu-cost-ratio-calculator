<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: draft
epic-key: menu-cost-ratio-calculator-i3
task-id: TASK-2
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i3/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i3/tasks/TASK-2.md
  - .planning/epics/menu-cost-ratio-calculator-i3/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 화면 루트 하나의 배너 여백과 바닥 링크 줄, 세 화면의 넓은 폭 두 단, 메뉴 줄 공용화와 검색 유입 판정(통합 흐름)

## 판정 요약

- 만드는 것: 배너 여백을 `body` 한 곳으로 모은다. 바닥 링크 줄이 위 8·아래 16 을 스스로 갖고 「운영자 정보」 에 화면별 Key 를 단다. 메뉴 원가·가격 안내·재료 단가표를 폭 960 이상 두 단으로 나눈다. 메뉴 줄을 `MenuRowSummary` 로 그린다. `isSearchReferrer` 범위를 좁힌다. 화면을 바꾸는 UI task 다.
- 지금 판정할 것:
  - `keys` 타입에 선택 필드 `overTarget` 을 하나 더한다. 원문: ADR-0003 6절 `keys?: { row?, name?, price?, ratio?, cost?, margin? }`(context/TASK-0a.md 1절). 까닭: 증분 1 Key `over_target` 은 요약 안 배지에 붙는데 여섯 필드에 자리가 없다. 선택 필드를 더하는 일이라 기존 호출은 그대로다.
  - 메뉴 줄 Key `menu_row` 는 `keys.row` 로 넘기지 않고 `MenuRow` 바깥 `div` 에 그대로 둔다. 원문: ADR-0003 2절 「그 값을 `MenuRowSummary` 의 `keys` 인자로 넘긴다」. 까닭: 인수 시험(TC-i3-005·007)이 `[menu_row] button` 으로 줄 안의 머리 버튼을 찾는다. 요약은 버튼 안에 놓이므로 `menu_row` 를 요약에 달면 버튼이 줄 밖이 된다. 나머지 일곱 Key(`menu_name`·`menu_price`·`menu_ratio`·`over_target`·`menu_cost`·`menu_margin`)는 `keys` 로 넘기고 `menu_toggle`·`suggested_price` 는 요약 밖이라 `MenuRow` 에 둔다.
- 남은 위험: 다크 모드와 키보드만으로 도는 흐름은 자동 TC 가 없다(V8 화면 찍기 때 한 번 본다). 레시피 줄 격자의 열 폭(92·1fr·80·44)이 폭 1280 에서 재료 칸을 좁게 만들 수 있다(A6). 높은 창에서 소개 화면의 마무리 묶음이 바닥으로 내려간다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 무인 자율 모드라 질문하지 않고 관습적 선택을 한다. 아래 가정이 틀리면 PR 리뷰에서 고친다.
- A2: 이 task 는 TASK-1 병합 뒤 에픽 루트에서 땄다. `LockedFeatures`·`isLockedSource`·`parsePricingSource`·`PricingView` 의 진입 안내는 이미 있다. 이 task 는 자리만 옮긴다.
- A3: 컨테이너 대안. 새 화면을 띄우는 task 가 아니다. 세 화면은 이미 라우트(`/`·`/app/`·`/pricing/`)이고 모달·바텀시트로 바꾸지 않는다. 잠금 묶음은 화면 안 요소로 둔다. 폭 960 이상 오른쪽 단은 같은 DOM 노드 하나를 CSS 로 옮긴다. 노드를 둘 그리면 `02.locked_group` 이 두 개가 되어 TC-i3-005(개수 1)가 깨진다.
- A4: V7 의 「`padding-bottom` 이 든 줄」 은 속성 이름이 정확히 `padding-bottom` 인 줄이다. `html` 의 `scroll-padding-bottom` 은 ADR-0003 2절이 그대로 두라는 별개 속성이다. 글자 그대로 Grep 하면 이 줄도 걸리므로 정규식 `^\s*padding-bottom\s*:` 로 센다. `globals.css` 주석에는 `padding-bottom` 이라는 낱말을 쓰지 않는다.
- A5: 두 단 사이 간격은 16 이다. 근거: 폭 1280 에서 안쪽 틀 안쪽 폭이 1080 - 64 = 1016 이고 680 + 16 + 320 = 1016 이다. 간격이 16 이라야 왼쪽 단이 명세의 680 에 닿는다. 가격 안내는 같은 간격에 오른쪽 400 이고 왼쪽은 남는 폭이다. 문서에 간격 값이 없어 도출한 값이다.
- A6: 레시피 줄 격자 `92px minmax(0,1fr) 80px 44px`(사이 8)는 DOM 순서대로 읽는다. 재료 고르기 92, 사용량 1fr(폭 375 에서 77), 로스율 80, 삭제 44 다. context 의 「사용량 칸이 77」 과 맞는 읽기다. 지금 코드는 격자가 아니라 flex 이므로 task 가 말한 「이미 그 꼴이면 고치지 않는다」 에 해당하지 않아 고친다. 폭 1280 에서 재료 칸이 좁아 보이면 PR 에 적고 열 순서는 사람이 정한다.
- A7: 폭 960 이상 오른쪽 단 잠금 묶음의 위 구분선과 위 여백은 뺀다(`wide:border-t-0 wide:pt-0`). 구분선은 「메뉴 추가」 아래에 묶음이 오는 폭 960 미만 규칙이다(brief 4.2·4.5).
- A8: Tailwind 칸 폭은 눈금(`max-w-170`=680, `w-80`=320, `w-100`=400)을 쓴다. 격자 열 목록만 임의 값(`grid-cols-[...]`)을 쓴다. 명세가 열 값을 정했고 눈금에 열 목록이 없다.
- A9: `ux-keys.test.ts` 와 신규 `banner-spacing.test.ts` 를 고친다. task 의 시험 목록에 이름이 없으나 「필요할 때만」 과 「바뀐 동작에 맞춰 함께 고친다」 에 든다. `ux-keys.test.ts` 는 메뉴 줄 문구를 `menu-row.tsx` 에서 찾는데 문구가 `menu-row-summary.tsx` 로 옮겨 가 그대로면 red 가 된다.
- A10: `app/layout.tsx` 는 고치지 않는다. 이미 `children`·`SiteFooter`·`ConsentBanner`(fixed) 순서이고 `body` 가 화면 루트다. 화면 컴포넌트는 `body` 바로 아래 조각(fragment)으로 `header`·`nav`·`main` 을 그려야 `main { flex: 1 0 auto }` 가 먹는다. 래퍼 `div` 를 두지 않는다.
- A11: 증분 1 Key 아홉은 `UX_I3` 상수가 아니라 리터럴로 둔다. `ux-keys.test.ts` 가 소스에서 리터럴을 센다. 증분 3 Key 만 상수다(`lib/ux-keys.ts` 머리 주석).
- A12: graphify MCP 가 연결되지 않아(CONNECTION_CLOSED) 관계 조회를 못 했고 qmd 색인도 문서 0건이다. Grep 과 Read 로 호출자를 직접 셌다(5절).

## 2. 영향 파일

모두 Read 로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/app/globals.css` | 수정 | `body` 를 ADR-0003 규칙으로, `main { flex: 1 0 auto }` 추가, `@utility pb-consent`·`--container-shell` 삭제 | read |
| `apps/web/components/app-shell.tsx` | 수정 | `pb-consent`·`max-w-shell`·`min-h-dvh` 제거, 머리줄·탭·본문을 `PageFrame` 로 | read |
| `apps/web/components/pricing/pricing-view.tsx` | 수정 | 같은 뼈대 변경과 폭 960 이상 두 단(왼쪽 + 오른쪽 400) | read |
| `apps/web/components/ingredients-screen.tsx` | 수정 | 본문을 왼쪽 단(최대 680) 한 열로 감싼다 | read |
| `apps/web/components/menu-cost-screen.tsx` | 수정 | 폭 960 이상 왼쪽 680 + 오른쪽 320 sticky 잠금 묶음 | read |
| `apps/web/components/locked-features.tsx` | 수정 | 위 구분선·위 여백을 폭 960 미만에만 둔다(className 한 줄) | read |
| `apps/web/components/menu-cost/menu-editor.tsx` | 수정 | 레시피 줄 격자 `92px minmax(0,1fr) 80px 44px`(머리줄과 각 줄) | read |
| `apps/web/components/menu-cost/menu-row.tsx` | 수정 | 줄 머리 버튼 안을 `MenuRowSummary` 로 교체 | read |
| `apps/web/components/menu-row-summary.tsx` | 수정 | `keys`·`overTarget` 을 그리기에 쓴다 | read |
| `apps/web/components/site-footer.tsx` | 수정 | `footerOperatorKey` 구현, 「운영자 정보」 `data-ux-key`, 위 8·아래 16 | read |
| `apps/web/components/landing-screen.tsx` | 수정 | 바닥 줄 아래 여백 16(`pb-4`). Key·문구는 그대로 | read |
| `apps/web/lib/analytics.ts` | 수정 | `isSearchReferrer` 호스트 판정 범위 축소 | read |
| `apps/web/components/site-footer.test.tsx` | 수정 | `footerOperatorKey` 와 링크 Key 단언 | read |
| `apps/web/components/menu-cost-screen.test.tsx` | 수정 | 메뉴 줄 Key 아홉 단언(V3 다) | read |
| `apps/web/components/ux-keys.test.ts` | 수정 | 메뉴 줄 문구 다섯의 대상 파일을 `menu-row-summary.tsx` 로 | read |
| `apps/web/lib/analytics.test.ts` | 수정 | 검색 유입 판정 단언을 새 범위로(V3 가) | read |
| `apps/web/components/banner-spacing.test.ts` | 신규 | 소스를 읽어 `pb-consent`·`max-w-shell` 0건과 `padding-bottom` 한 곳을 단언(V7) | read |

**손대지 말 것**: `apps/web/app/layout.tsx`(A10), `apps/web/components/consent-banner.tsx`(배너 문구·버튼·높이 재기), `apps/web/components/page-frame.tsx`, `apps/web/components/pricing-screen.tsx`, `apps/web/lib/ux-keys.ts`, `apps/web/lib/build-output.test.ts`(바뀐 구조에 걸리는 단언이 없다. 운영 빌드 뒤 깨지면 그때 고친다), `apps/web/test/`, `apps/web/vitest.config.ts`, `package-lock.json`, `apps/web/package-lock.json`, `firestore.rules`, `firebase.json`, `.firebaserc`, `.github/`. 재료 단가표의 붙여넣기 묶음은 오른쪽 단으로 옮기지 않는다. 증분 1·2 Key 값과 소개 화면 문구는 바꾸지 않는다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 바닥 링크 줄 위 8·아래 16 과 「운영자 정보」 화면별 Key | `site-footer.tsx`, `site-footer.test.tsx`, `landing-screen.tsx`, 이 문서 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i3 --only apps/web/components/site-footer.test.tsx --only apps/web/components/landing-screen.test.tsx` |
| 2 | 배너 여백을 `body` 한 곳으로 모으고 세 화면 뼈대를 `PageFrame`·`main` 으로 | `globals.css`, `app-shell.tsx`, `pricing/pricing-view.tsx`, `banner-spacing.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i3 --only apps/web/components/banner-spacing.test.ts --only apps/web/components/ingredients-screen.test.tsx --only apps/web/components/pricing-screen.test.tsx` |
| 3 | 메뉴 원가·재료 단가표 폭 960 이상 두 단과 레시피 줄 격자 | `menu-cost-screen.tsx`, `locked-features.tsx`, `ingredients-screen.tsx`, `menu-cost/menu-editor.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i3 --only apps/web/components/menu-cost-screen.test.tsx --only apps/web/components/ingredients-screen.test.tsx --only apps/web/components/ux-keys.test.ts` |
| 4 | 가격 안내 폭 960 이상 두 단(왼쪽 + 오른쪽 400) | `pricing/pricing-view.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i3 --only apps/web/components/pricing-screen.test.tsx --only apps/web/components/pricing-keys.test.ts` |
| 5 | 메뉴 줄 `MenuRowSummary` 공용화(`keys`·`overTarget`, 증분 1 Key 아홉 보존) | `menu-row-summary.tsx`, `menu-cost/menu-row.tsx`, `menu-cost-screen.test.tsx`, `ux-keys.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i3 --only apps/web/components/menu-cost-screen.test.tsx --only apps/web/components/ux-keys.test.ts --only apps/web/components/landing-screen.test.tsx` |
| 6 | `isSearchReferrer` 판정 범위 축소 | `lib/analytics.ts`, `lib/analytics.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i3 --only apps/web/lib/analytics.test.ts --only apps/web/components/landing-screen.test.tsx` |

경로는 앞 `apps/web/` 를 생략한 칸이 있다. 파일 경로는 2절이 정본이다. 마지막 batch 뒤 마무리 확인은 커밋 없이 아래를 돌린다. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator-i3`(`--only` 없이), `npm --prefix apps/web run build:acceptance` 뒤 에뮬레이터 인수 시험(V1·V2), V5·V6 스크립트, V8 화면 찍기, V9 diff.

### batch 상세

**Batch 1**

- `footerOperatorKey(pathname)`: 끝의 `/` 를 떼고(`pathname.replace(/\/+$/, '')`) `/app` 이면 `UX_I3.appOperatorLink`, `/pricing` 이면 `UX_I3.pricingOperatorLink`, 그 밖은 `undefined`. 스텁의 `eslint-disable` 주석을 지운다. `UX_I3` 는 `../lib/ux-keys` 에서 import 한다.
- `SiteFooter`: `const pathname = usePathname();` 를 먼저 읽고 `/` 면 `null`. 「운영자 정보」 `a` 에 `data-ux-key={footerOperatorKey(pathname)}`. 「개인정보 처리방침」 에는 Key 를 달지 않는다. `PageFrame` 의 `py-2` 를 `pt-2 pb-4` 로 바꾼다.
- `landing-screen.tsx`: 바닥 `PageFrame as="footer"` 의 className 에 `pb-4` 를 더한다. 링크 Key·문구·`nav` 의 `pt-5` 는 그대로다.
- 시험(경계값: 끝 `/` 유무): `footerOperatorKey` 를 `/app/`·`/app`·`/pricing/`·`/pricing`·`/app/ingredients/`·`/` 로 부른다. `SiteFooter` 를 `/app/`·`/pricing/`·`/app/ingredients/` 로 그려 「운영자 정보」 `data-ux-key` 와 「개인정보 처리방침」 의 Key 없음을 단언한다.
- 이 batch 만으로 아래 여백은 임시로 32 다(`body` 의 +16 이 batch 2 까지 남는다).

**Batch 2**

- `globals.css`: `@utility pb-consent` 와 그 주석, `--container-shell` 를 지운다. `body` 는 배경·글자색에 `min-height: 100vh; min-height: 100dvh; box-sizing: border-box; display: flex; flex-direction: column; padding-bottom: var(--consent-banner-h, 0px);` 를 둔다. `@layer base` 안에 `main { flex: 1 0 auto; }` 를 더한다. `html` 의 `scroll-padding-bottom` 줄은 그대로 두고 그 위 주석에서 「본문 아래를 비워」 설명을 스크롤 여백 설명으로 고친다. 주석에 `padding-bottom` 낱말을 쓰지 않는다(A4).
- `app-shell.tsx`: 루트 `div` 대신 조각을 돌려준다. 머리줄은 `<header className="border-b border-hairline"><PageFrame className="flex h-13 items-center justify-between">`, 탭은 `<PageFrame as="nav" className="flex h-11.5">`, 본문은 `<PageFrame as="main" className="flex flex-col gap-3 py-4">`. 링크 Key·문구·`follow` 로직은 그대로다.
- `pricing-view.tsx`: 같은 방식. `<header className="border-b border-hairline"><PageFrame className="flex h-13 items-center gap-1">`(닫기 버튼·「유료 기능」), 본문 `<PageFrame as="main" className="flex flex-col gap-3 py-4">`. 한도 안내·진입 안내·제목·기능 셋·`children` 은 그대로다. 두 단은 batch 4.
- `banner-spacing.test.ts`(노드 환경, 소스 읽기): `app/` 와 `components/` 의 `*.tsx`(시험 파일 제외)와 `app/globals.css` 에 `pb-consent`·`max-w-shell` 이 없다. `globals.css` 에서 `^\s*padding-bottom\s*:` 줄이 정확히 한 줄이고 그 값이 `var(--consent-banner-h, 0px)` 다.
- 이 batch 뒤 폭 1280 에서 본문이 한 열 전체 폭이다. 두 단은 batch 3·4 가 만든다.

**Batch 3**

- `menu-cost-screen.tsx`: 메뉴가 있을 때 `AppShell` 안에 `<div className="grid grid-cols-1 gap-3 wide:grid-cols-[minmax(0,42.5rem)_20rem] wide:items-start wide:gap-x-4">` 를 둔다. 첫 칸은 `<div className="flex min-w-0 flex-col gap-3">` 안에 `h1 sr-only`·`TargetRatio`·목록·「메뉴 추가」. 둘째 칸은 `<div className="wide:sticky wide:top-4"><LockedFeatures .../></div>`. 폭 960 미만은 한 열이라 「메뉴 추가」 아래 구분선 뒤에 쌓인다. 메뉴가 없으면 오른쪽 단이 없고 `EmptyState` 를 `<div className="flex flex-col gap-3 wide:max-w-170">` 로 감싼다. `locked_feature_viewed` effect 는 건드리지 않는다.
- `locked-features.tsx`: `section` className 의 `border-t border-hairline pt-4` 뒤에 `wide:border-t-0 wide:pt-0` 을 더한다.
- `ingredients-screen.tsx`: 빈 상태와 목록 두 분기 모두 `AppShell` 안쪽을 `<div className="flex flex-col gap-3 wide:max-w-170">` 로 감싼다. 붙여넣기 묶음은 그 안(왼쪽 단)에 그대로 둔다.
- `menu-editor.tsx`: 격자 상수 `RECIPE_GRID = 'grid grid-cols-[92px_minmax(0,1fr)_80px_44px] items-center gap-2'` 를 머리줄 `div` 와 각 줄 `div` 에 쓴다. 사용량·로스율 칸은 `flex min-w-0 items-center gap-1` 로 입력란과 단위를 묶고 지금의 `w-21`·`w-15`·`w-11`·`flex-1` 폭 클래스는 뺀다. 입력란 `min-w-0` 은 `controlClass` 에 이미 있다. Key·`aria-labelledby`·오류 문구 자리는 그대로다.
- 시험은 쓰지 않는다. 판정을 바꾸지 않고 CSS 배치만 바꾼다. 가로 넘침은 인수 시험 TC-i3-005 가 본다.

**Batch 4**

- `pricing-view.tsx`: `main` 을 `<PageFrame as="main" className="grid grid-cols-1 gap-3 py-4 wide:grid-cols-[minmax(0,1fr)_25rem] wide:items-start wide:gap-x-4">` 로 바꾼다. 첫 칸 `<div className="flex min-w-0 flex-col gap-3">` 에 한도 안내·진입 안내·제목·기능 셋, 둘째 칸 `<div className="min-w-0">` 에 `props.children`(요금 주기·결제 안내·폼). `children` 이 없으면 둘째 칸을 그리지 않는다. 오른쪽 단은 sticky 로 붙이지 않는다(명세 03 에 없다).

**Batch 5**

- `menu-row-summary.tsx`: 루트 `span` 에 `keys?.row`, 이름·판매가·원가·마진 `span` 에 `keys?.name`·`price`·`cost`·`margin`, 원가율 숫자에 `keys?.ratio ?? ratioKey`. 원가율 아래에 `overTarget === true` 일 때만 배지(`inline-flex items-center gap-1 rounded-badge bg-warn-fill px-2 text-badge font-bold text-on-warn`, `WarningIcon`, 글자 「목표 초과」, `data-ux-key={keys?.overTarget}`)를 그린다. 클래스는 지금 `menu-row.tsx` 와 같다. `keys` 타입에 `overTarget?: string` 을 더한다. 「TASK-2 가 채운다」 류 주석을 지운다.
- `menu-row.tsx`: 줄 머리 버튼 안을 `MenuRowSummary` 로 바꾼다. 버튼 className 은 `block w-full px-4 py-3 text-left focus-visible:-outline-offset-3`. `keys` 로 `menu_name`·`menu_price`·`menu_ratio`·`menu_cost`·`menu_margin`·`over_target` 리터럴을 넘긴다. 바깥 `div` 의 `menu_row`, 버튼의 `menu_toggle`, 맞춤 판매가 띠의 `suggested_price` 와 「목표 N%에 맞춘 판매가」 문구는 그대로 둔다. `WarningIcon` import 를 지운다.
- `menu-cost-screen.tsx` 는 `MenuRow` 를 그대로 부르므로 이 batch 에서 고치지 않는다.
- `ux-keys.test.ts`: `SCREEN_FILES` 에 `menu-row-summary.tsx` 를 더한다. 문구 다섯(판매가·원가율·원가·마진 라벨, 「목표 초과」 배지)의 `file` 을 `menu-row-summary.tsx` 로 바꾸고 패턴을 그 소스 모양(`판매가 <span`·`원가 <span`·`마진 <span`)에 맞춘다. 「맞춤 판매가 라벨」 은 `menu-row.tsx` 에 남는다.
- 시험(화면 동작 판정: 조건부 렌더): 목표 30% 에 원두 50g 메뉴(`바닐라라테`, 4,500원, 원가 1,500원)를 심고 `MenuCostScreen` 을 그린다. 그 줄 요소의 `data-ux-key` 가 `01.menu_row` 이고, 줄 안에서 `menu_toggle`(버튼)·`menu_name`(바닐라라테)·`menu_price`(4,500원)·`menu_ratio`(33.3%)·`over_target`(「목표 초과」 포함)·`menu_cost`(1,500원)·`menu_margin`(3,000원)·`suggested_price` 가 하나씩 있다. 목표 50% 로 바꾸면 `over_target`·`suggested_price` 가 사라진다(기존 시험이 이미 본다).

**Batch 6**

- `analytics.ts`: `SEARCH_ENGINE_DOMAINS` 와 `endsWith` 판정을 지운다. 호스트에서 앞의 `www.` 또는 `m.` 하나(`replace(/^(?:www|m)\./, '')`)를 뗀 값이 정확 목록(`google.com`·`search.naver.com`·`search.daum.net`·`bing.com`·`search.yahoo.com`·`duckduckgo.com`)에 있거나 정규식 `^google\.(?:[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$` 에 맞을 때만 검색 호스트다. 프로토콜 검사·`utm_medium` 규칙·잘못된 주소 처리는 그대로다.
- 시험(경계값): 참 열 곳 `https://www.google.com/`·`https://www.google.co.kr/`·`https://google.de/`·`https://www.google.com.au/`·`https://search.naver.com/search.naver?query=x`·`https://m.search.naver.com/`·`https://search.daum.net/`·`https://www.bing.com/`·`https://search.yahoo.com/`·`https://duckduckgo.com/`. 거짓 `https://blog.naver.com/x`·`https://cafe.naver.com/x`·`https://cafe.daum.net/x`·`https://news.google.com/`·`https://www.naver.com/`·빈 문자열·`not a url`. 흉내 호스트(`google.com.example.net`·`notgoogle.com`)·`ftp:` 거짓과 `utm_medium` 케이스 넷은 지금 시험을 유지한다. 기존 「여섯 곳의 도메인이나 하위 도메인」 케이스 제목은 새 범위에 맞게 고친다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 6 | integration | `npm --prefix apps/web run build:acceptance` 뒤 에뮬레이터에서 `test:acceptance`. TC-i3-005(넘침)·006(배너 겹침)·007(바닥 간격 A·B)이 지나가는 흐름 | `npm --prefix apps/web run build:acceptance` 뒤 `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 가 종료 코드 0 이다. TC-menu-cost-ratio-calculator-i3-005·006·007(integration)이 green 이고 건너뛴 시험이 없다. |
| V2 | 6 | integration | V1 과 같은 실행에서 TC-i3-001~004, 증분 1 001~008, 증분 2 i2-001·002·006·009 | 같은 실행에서 TC-menu-cost-ratio-calculator-i3-001~004, 증분 1 TC-menu-cost-ratio-calculator-001~008, 증분 2 TC-menu-cost-ratio-calculator-i2-001·002·006·009 가 모두 green 이다(회귀). |
| V3 | 6 | unit | `apps/web/lib/analytics.test.ts` 의 `isSearchReferrer` 참 열·거짓 일곱·`utm_medium` 케이스(batch 6). 래퍼의 vitest 전체가 종료 코드 0 | 단위 시험에 다음 단언이 있고 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다(unit). (가) `isSearchReferrer` 가 `https://www.google.com/`·`https://www.google.co.kr/`·`https://google.de/`·`https://www.google.com.au/`·`https://search.naver.com/search.naver?query=x`·`https://m.search.naver.com/`·`https://search.daum.net/`·`https://www.bing.com/`·`https://search.yahoo.com/`·`https://duckduckgo.com/` 에 참이고 `https://blog.naver.com/x`·`https://cafe.naver.com/x`·`https://cafe.daum.net/x`·`https://news.google.com/`·`https://www.naver.com/`·빈 문자열·잘못된 주소에 거짓이며 `utm_medium` 규칙이 그대로다. |
| V3 | 1 | unit | `apps/web/components/site-footer.test.tsx` 의 `footerOperatorKey` 여섯 경로(끝 `/` 유무 포함)와 `SiteFooter` 링크 `data-ux-key` | 단위 시험에 다음 단언이 있고 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다(unit). (나) `footerOperatorKey` 가 `/app/`·`/app` 에 `UX_I3.appOperatorLink`, `/pricing/`·`/pricing` 에 `UX_I3.pricingOperatorLink`, `/app/ingredients/`·`/` 에 `undefined` 를 돌려준다. |
| V3 | 5 | widget | `apps/web/components/menu-cost-screen.test.tsx` 에서 목표 초과 메뉴를 그리고 줄 요소와 그 안 요소의 `data-ux-key` 아홉을 단언 | 단위 시험에 다음 단언이 있고 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다(unit). (다) `MenuCostScreen` 의 메뉴 줄에 증분 1 Key 아홉(`01.menu_row`·`menu_toggle`·`menu_name`·`menu_price`·`menu_ratio`·`over_target`·`menu_cost`·`menu_margin`·`suggested_price`)이 지금 값 그대로 달린다. |
| V4 | 6 | static | 래퍼의 `npx eslint .`·`npx tsc --noEmit`·`npm ci && npx next build`(운영 빌드, `release.json` 의 `build.command` 와 같다) | `cd apps/web && npm ci && npx next build`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit` 가 모두 종료 코드 0 이다. 운영 빌드는 `release.json` 의 `build.command` 와 같은 명령이다(static). |
| V5 | 6 | static | `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --no-faq` 출력 0건(`legal_link_missing` 포함) | V4 의 운영 빌드에 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --no-faq` 를 돌리면 찾은 것이 0건이다. 바닥 법적 링크(`legal_link_missing`)도 0건이다(static). |
| V6 | 6 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(static). |
| V7 | 2 | static | Grep `pb-consent`·`max-w-shell` 을 `apps/web/app/`·`apps/web/components/` 에서, `^\s*padding-bottom\s*:` 를 `apps/web/app/globals.css` 에서(A4) | `apps/web/app/` 과 `apps/web/components/` 에서 Grep 으로 `pb-consent` 와 `max-w-shell` 을 찾으면 0건이다. `apps/web/app/globals.css` 에서 `padding-bottom` 이 든 줄은 `body` 규칙의 `var(--consent-banner-h, 0px)` 한 곳뿐이다(배너 여백을 정하는 곳이 하나다, static). |
| V7 | 2 | unit | `apps/web/components/banner-spacing.test.ts`: 소스를 읽어 두 낱말 0건, `padding-bottom` 속성 줄 한 개와 그 값 | `apps/web/app/` 과 `apps/web/components/` 에서 Grep 으로 `pb-consent` 와 `max-w-shell` 을 찾으면 0건이다. `apps/web/app/globals.css` 에서 `padding-bottom` 이 든 줄은 `body` 규칙의 `var(--consent-banner-h, 0px)` 한 곳뿐이다(배너 여백을 정하는 곳이 하나다, static). |
| V8 | 6 | static | `python3 ~/Source/ai-config/scripts/ultra/web_shot.py` 로 세 주소를 폭 375·1280 에서 찍는다(옵션은 스크립트 도움말을 먼저 본다). 메뉴는 `localStorage` `mcr.data.v1` 에 심고 `/pricing/?source=history_locked` 로 연다. 결과를 PR 에 적는다 | `web_shot.py` 로 `/`·`/app/`(메뉴가 있을 때)·`/pricing/?source=history_locked` 를 폭 375·1280 에서 찍어 PR 에 적는다(static). 볼 것: 두 폭 모두 가로 넘침이 없다. 폭 1280 에서 머리줄 이름과 본문의 왼쪽 기준선이 같고 메뉴 원가·가격 안내가 두 단이며 잠금 묶음이 오른쪽 단에 붙는다. 세 화면 위쪽 간격이 증분 2 와 같다. 동의 배너가 주 버튼을 가리지 않는다. 견주는 글은 brief 4.1~4.7절과 context/TASK-2.md 2절이다. |
| V8 | 6 | integration | TC-i3-005(폭 375·1280 `scrollWidth <= innerWidth`)와 TC-i3-006(폭 375 배너와 세로 겹침 1px 미만). V1 과 같은 실행 | `web_shot.py` 로 `/`·`/app/`(메뉴가 있을 때)·`/pricing/?source=history_locked` 를 폭 375·1280 에서 찍어 PR 에 적는다(static). 볼 것: 두 폭 모두 가로 넘침이 없다. 폭 1280 에서 머리줄 이름과 본문의 왼쪽 기준선이 같고 메뉴 원가·가격 안내가 두 단이며 잠금 묶음이 오른쪽 단에 붙는다. 세 화면 위쪽 간격이 증분 2 와 같다. 동의 배너가 주 버튼을 가리지 않는다. 견주는 글은 brief 4.1~4.7절과 context/TASK-2.md 2절이다. |
| V9 | 6 | static | `git diff --name-only epic/menu-cost-ratio-calculator-i3...HEAD` 에서 금지 경로 0건을 본다. 브랜치 이름이 에픽 루트와 다르면 `origin/epic/menu-cost-ratio-calculator-i3...HEAD` | `git diff --name-only epic/menu-cost-ratio-calculator-i3...HEAD` 결과에 `apps/web/test/`·`apps/web/vitest.config.ts`·`apps/web/lib/ux-keys.ts`·`package-lock.json`·`apps/web/package-lock.json`·`firestore.rules`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(static). |

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 fan-in. graphify skip 사유는 MCP 연결 끊김(A12)이다. Grep 으로 호출자를 셌다.

| 수정하는 export | 호출자(파일 수) | 대응 |
|---|---|---|
| `AppShell` | `menu-cost-screen.tsx`·`ingredients-screen.tsx`(2) | props 시그니처를 바꾸지 않는다. 안쪽 DOM 만 바뀐다 |
| `PricingView` | `pricing-screen.tsx` 의 `PricingScreen`·`PricingFallback`(1 파일, 호출 2) | props 시그니처 그대로. 첫 HTML 의 `h1` 은 하나로 둔다(`build-output.test.ts` 가 센다) |
| `MenuRowSummary` | `landing-screen.tsx`·`menu-cost/menu-row.tsx`(2) | 선택 인자만 더한다. 소개 화면 호출은 `keys`·`overTarget` 을 안 넘겨 HTML 이 그대로다(`landing-screen.test.tsx` 의 동일 HTML 단언이 지킨다) |
| `LockedFeatures` | `menu-cost-screen.tsx`(1) | className 만 바뀐다 |
| `footerOperatorKey`·`SiteFooter` | `app/layout.tsx`(1) + 시험 | 시그니처 그대로 |
| `isSearchReferrer` | `landing-screen.tsx`(1) + 시험 셋 | 시그니처 그대로. 반환만 좁아진다 |

  호출자가 모두 5 이하라 batch 분할 사유는 없다. 대조군: `AppShell` 은 두 파일에서 실제로 불려 같은 방식으로 센 결과가 0 이 아님을 확인했다.
- 리스크: `body` 를 flex 로 바꾸면 바깥 여백 겹침이 사라진다. 세 화면의 위쪽에는 수직 바깥 여백이 없다(Tailwind 기본 `margin: 0`). 위쪽 간격은 그대로여야 하고 V8 찍기와 TC-i2-001 이 본다. 대응: batch 2 뒤 두 폭에서 증분 2 와 견준다.
- 리스크: 소개 화면의 마무리 묶음(제목·둘째 「계산 시작」·바닥 링크)이 `footer` 한 요소라, 창이 높아 본문이 짧으면 `main` 이 늘어나 마무리 묶음이 창 바닥으로 내려간다. 대응: Key·문구를 바꾸지 말라는 task 범위 안에서 두고 V8 찍기로 모양을 본다. 어색하면 PR 에 적는다.
- 리스크: `dvh` 를 못 쓰는 브라우저는 `100vh` 로 받는다(task N절). 주소창이 접히는 폰에서 바닥 간격이 주소창 높이만큼 달라 보일 수 있다.
- 리스크: A6 열 폭 해석이 틀리면 레시피 줄 칸 폭이 어색하다. 대응: 인수 시험은 넘침만 보므로 V8 폭 1280 찍기로 편집기를 펼친 모습을 한 번 본다.
- 리스크: 검색 유입 판정 범위가 좁아지면 증분 2 MET-04 의 뜻이 배포일 전후로 갈린다. 대응: PR 본문에 「`isSearchReferrer` 판정 범위 변경」 한 줄을 적고 S6 이 배포일을 적는다.
- 리스크: 두 단 배치는 jsdom 이 CSS 를 계산하지 않아 단위 시험이 못 잡는다. 대응: 인수 시험 TC-i3-005(넘침)와 V8 찍기로만 본다. 폭 960~1079 에서는 안쪽 폭이 1032 보다 좁아 왼쪽 단이 680 보다 줄어든다(`minmax(0,…)` 가 받는다).
- 대응: 각 batch 는 자기 `--only` 시험만 돌리고, 마지막에 `--only` 없이 전체 게이트와 인수 시험을 돌린다. 인수 시험용 빌드(주소 `http://127.0.0.1:5005`) 뒤에는 운영 빌드부터 다시 돌려야 `build-output.test.ts` 가 주소 불일치로 깨지지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 (나) 충족 · unit `apps/web/components/site-footer.test.tsx`(`footerOperatorKey` 여섯 경로, `SiteFooter` 세 경로 링크 Key). 전체 게이트 `GATE_VERIFY_RESULT=green checks=4 sha=ae6d170 tree=a9b453d1` | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED). 5절 표대로 `footerOperatorKey`·`SiteFooter` 호출자는 `app/layout.tsx` 1곳과 시험, 시그니처는 그대로다 | (1) `footerOperatorKey` 본문을 옛 스텁(`return undefined`)으로 되돌리자 12건 중 6건 red(`/app/`·`/app`·`/pricing/`·`/pricing` 넷과 렌더 둘), 복구 뒤 green. (2) 「운영자 정보」 `a` 의 `data-ux-key` 를 빼자 렌더 시험 2건 red(`expected [ null, null ] to deeply equal [ null, …(1) ]`), 복구 뒤 green | 테스트: `apps/web/components/site-footer.test.tsx` ← V3 — 케이스 9개 / 경계값 6·화면 동작 3<br>테스트 이름: 제목 3개(`test.each` 둘과 describe 하나) 대조, 걸린 것 없음. 처음 쓴 렌더 제목이 결과 둘(운영자 정보 Key·처리방침 Key 없음)을 담아 두 링크 Key 배열 하나로 단언과 제목을 바꿨다<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V3 (나)·결함 종류 대응. 끝 `/` 유무 쌍은 경계값이라 반복이 아니다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V7 충족 · unit `apps/web/components/banner-spacing.test.ts`, static Grep(`apps/web/components`·`apps/web/app` 에서 `pb-consent\|max-w-shell` 0건, `globals.css` 의 `padding-bottom` 글자 일치 2줄 중 `^\s*padding-bottom\s*:` 은 95행 `var(--consent-banner-h, 0px)` 한 줄, 82행은 `scroll-padding-bottom`(A4)). 전체 게이트 `GATE_VERIFY_RESULT=green checks=4 sha=ae6d170 tree=4a6e9e40` | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED). 5절 표대로 `AppShell` 호출자 2파일(`menu-cost-screen.tsx`·`ingredients-screen.tsx`), `PricingView` 1파일(`pricing-screen.tsx`, 호출 2). props 시그니처는 그대로고 안쪽 DOM 만 바뀌었다 | (1) `app-shell.tsx` main 에 `pb-consent` 를, `globals.css` body 에 옛 값 `calc(var(--consent-banner-h, 0px) + 16px)` 을 되살리자 2건 모두 red(`expected [ 'app-shell.tsx' ] to deeply equal []`·`"padding-bottom: calc(var(--consent-banner-h, 0px) + 16px);"` 불일치), 복구 뒤 green. (2) 낱말을 나눠 적은 정규식으로 바꾼 뒤 `pb-consent` 만 되살려 다시 red 확인, 복구 뒤 green | 테스트: `apps/web/components/banner-spacing.test.ts` ← V7 — 케이스 2개 / 결함 종류 다섯 밖의 정적 검사 2(4절 매핑이 V7 에 unit 을 배정)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V7 대응. 훑은 파일 수가 0 이면 통과하는 구멍은 `SOURCES.length > 10` 단언으로 막았다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V8 일부(두 단 배치·레시피 줄 격자)는 CSS 배치라 단위 시험이 없다. 넘침은 V1 인수 시험 TC-i3-005 와 V8 찍기가 본다. 부분 게이트 `GATE_PARTIAL_RESULT=green checks=1 sha=e981b8c files=3`(menu-cost-screen·ingredients-screen·ux-keys 시험) | skip: graphify MCP 연결 끊김. `LockedFeatures` 호출자 1곳(`menu-cost-screen.tsx`), className 만 바뀌었다 | 해당 없음: 판정을 바꾸지 않는 배치 변경이라 새 시험이 없다 | 테스트: 없음(CSS 배치만 바꿨다. 기존 시험 green 유지) |
| 4 | V8 일부(가격 안내 두 단)는 CSS 배치라 단위 시험이 없다. 부분 게이트 `GATE_PARTIAL_RESULT=green checks=1 sha=fab3e9b files=2`(pricing-screen·pricing-keys 시험) | skip: graphify MCP 연결 끊김. `PricingView` 호출자 1파일(`pricing-screen.tsx`, 호출 2) 모두 `children` 으로 폼 하나를 넘겨 오른쪽 단 감싸기가 간격을 바꾸지 않는다 | 해당 없음: 배치 변경이라 새 시험이 없다 | 테스트: 없음(기존 시험 green 유지) |
| 5 | V3 (다) 충족 · widget `apps/web/components/menu-cost-screen.test.tsx`(목표 초과 메뉴 줄의 Key 아홉과 값). 부분 게이트 `GATE_PARTIAL_RESULT=green checks=1 sha=77b9d16 files=3`(menu-cost-screen·ux-keys·landing-screen 시험). 소개 화면은 `keys`·`overTarget` 을 넘기지 않아 `landing-screen.test.tsx` 의 HTML 단언이 그대로 green | skip: graphify MCP 연결 끊김. `MenuRowSummary` 호출자 2파일(`landing-screen.tsx`·`menu-cost/menu-row.tsx`), 선택 인자만 더했다 | `menu-row-summary.tsx` 판매가 `span` 의 `data-ux-key` 를 빼자 새 시험이 red(`"price": []`, 기존 판매가 고치기 시험도 함께 red), 복구 뒤 green | 테스트: `apps/web/components/menu-cost-screen.test.tsx` ← V3 — 케이스 1개 / 화면 동작(조건부 렌더) 1<br>테스트 이름: 제목 1개 대조, 결과 하나(Key 아홉이 달리고 값이 보인다)만 담았다<br>케이스 판단: 시나리오 1개 = 케이스 1개. Key 가 사라지는 쪽은 기존 「목표 원가율을 50 으로」 시험이 본다<br>`ux-keys.test.ts` 는 문구 다섯의 대상 파일만 `menu-row-summary.tsx` 로 옮겼다(새 케이스 없음)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 (가) 충족 · unit `apps/web/lib/analytics.test.ts`(참 열 곳, 거짓 다섯 곳, 빈 문자열·잘못된 주소, `utm_medium` 케이스 그대로). 부분 게이트 `GATE_PARTIAL_RESULT=green checks=1 sha=b8a2853 files=2`(analytics·landing-screen 시험) | skip: graphify MCP 연결 끊김. `isSearchReferrer` 호출자 `landing-screen.tsx` 1곳, 시그니처 그대로 | 판정을 옛 하위 도메인 전체 받기로 되돌리자 2건 red(구글 나라별 도메인 셋 거짓, 블로그·카페·뉴스·첫 화면 다섯 참), 복구 뒤 green | 테스트: `apps/web/lib/analytics.test.ts` ← V3 — 케이스 2개 고침·더함 / 경계값 2(참 목록·거짓 목록)<br>테스트 이름: 「여섯 곳의 도메인이나 하위 도메인」 제목을 새 범위에 맞게 바꿨고 새 거짓 케이스 제목 1개를 더했다<br>케이스 판단: 흉내 호스트·`ftp:`·`utm_medium` 케이스는 그대로 둔다<br>주석 문체: 직역·의인화·자리 0건 |

마무리 확인(커밋 없이 돌린 것):

- 전체 게이트: `GATE_VERIFY_RESULT=green checks=4 sha=b8a2853`(batch 6 작업트리 포함, 운영 빌드·eslint·tsc·vitest).
- V1·V2: `build:acceptance` 뒤 에뮬레이터 인수 시험 19 passed, pending 0, todo 0. 리포트에 TC-i3-001~007, 증분 1 001~008, 증분 2 i2-001·002·006·009 가 모두 들어 있다.
- V5: `seo_static.py` 결과 `RESULT tool=seo_static rc=0 errors=0 warnings=0`.
- V6: `ui_lint.py apps/web` 종료 코드 0(출력 없음).
- V7: Grep `pb-consent|max-w-shell` 이 `apps/web/app`·`apps/web/components` 에서 0건. `globals.css` 의 `padding-bottom` 속성 줄은 95행 하나다.
- V8: `web_shot.py` 로 `/`·`/app/`·`/pricing/?source=history_locked`·`/app/ingredients/` 를 375·1280·375 다크로 12장 찍었고 모두 넘침 없음·첫 스크롤 0·콘솔 오류 0(`WEB_SHOT_RESULT=ok shots=12`). 폭 1280 가격 안내가 두 단이고 머리줄 닫기 버튼과 본문 왼쪽 기준선이 같다. `web_shot.py` 에 저장소 심기 옵션이 없어 `/app/` 은 메뉴 없는 빈 상태로 찍혔다. 메뉴가 있을 때의 두 단과 잠금 묶음 자리는 눈으로 못 봤고 넘침은 인수 시험 TC-i3-005 가 두 폭에서 본다.
- V9: `git diff --name-only origin/epic/menu-cost-ratio-calculator-i3...HEAD` 에 금지 경로 0건.
- 키보드만으로 도는 흐름(Tab 으로 잠금 버튼 → 가격 안내 → 폼)은 자동 도구가 없어 확인하지 못했다.
- 리뷰 지적 반영: `MenuRowSummary` 의 라벨과 값을 `{' '}` 로 나눴더니 소개 화면 첫 HTML 에 `판매가<!-- --> <span` 처럼 주석 표지가 끼었다. 증분 2 소스 모양(`판매가 <span …>`)으로 되돌렸고 운영 빌드 `out/index.html` 에서 `판매가 <span`·`원가 <span`·`마진 <span` 을 확인했다. 그 뒤 전체 게이트 `GATE_VERIFY_RESULT=green checks=4 sha=4556c1b`, `seo_static` 0건, `ui_lint` 0.
- 리뷰 지적 중 남긴 것: 폭 1280·높이 900 에서 소개 화면 「쓰는 순서」 와 마무리 묶음 사이가 약 80px 벌어진다. ADR-0003 6절 `main { flex: 1 0 auto }` 때문이며 5절 리스크 그대로다. 레시피 줄 격자에서 재료 고르기 칸이 92 로 고정되는 것도 A6 그대로다. 둘 다 PR 에서 사람이 정한다.

## N. Notes

- PR 본문에 「`isSearchReferrer` 판정 범위 변경」 을 한 줄로 적는다. 변경일은 머지일이 아니라 배포일이다(ADR-0003 N절).
- PR 본문에 V8 화면 찍기 결과(폭 375·1280, 세 주소)와 다크 모드·Tab 키 흐름(잠금 버튼 → 가격 안내 → 폼)을 한 번 본 결과를 적는다.
- 구현 순서는 1, 2, 3, 4, 5, 6 이다. batch 3·4 는 batch 2 뼈대 위에서 두 단을 얹는다. batch 5 와 6 은 서로 독립이다.
- `app/layout.tsx` 는 이미 ADR 구조라 고치지 않는다. 「화면 루트는 `body`」 라는 사실은 `globals.css` 의 `body` 규칙 주석에 한 줄로 남긴다.
- 뒤 task 인계: 없다. 이 task 가 증분 3 의 마지막 구현 task 다.
