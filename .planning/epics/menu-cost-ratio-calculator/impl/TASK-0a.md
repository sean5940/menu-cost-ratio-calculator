<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: draft
epic-key: menu-cost-ratio-calculator
task-id: TASK-0a
input-docs:
  - .planning/epics/menu-cost-ratio-calculator/brief.md
  - .planning/epics/menu-cost-ratio-calculator/tasks/TASK-0a.md
  - .planning/epics/menu-cost-ratio-calculator/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a Next.js 앱 뼈대와 ADR 6절 인터페이스 스텁

## 판정 요약

- 만드는 것: 빈 저장소에 `apps/web`(Next.js App Router, TS strict, Tailwind v4, `output: 'export'`) 뼈대와 ADR-0001 6절 시그니처 스텁을 세운다. 파일 35개가 모두 신규다(루트 5, 설정·의존성 8, lib 10, components 5, app 7). 사용자 기능은 없고 게이트(eslint·tsc·vitest·정적 빌드)가 green 이면 끝이다. 이 task 는 UI task 가 아니다. 화면이 없고 스텁 컴포넌트는 빈 껍데기라 UI 명세 표를 만들 대상이 없다. `data-ux-key` 도 달지 않는다(화면은 TASK-1·2).
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다. 승인 때 눈으로 볼 가정은 셋이다. A4(페이지가 훅을 못 부르므로 클라이언트 호스트 파일 1개 추가), A6(다크 error·hairline 값이 DESIGN.md 에 없어 라이트 값을 유지하고, dark-canvas 는 lint 거짓 양성 때문에 rgb 로 적는다), A2(판은 설치 시점 최신 안정판이고 firebase-tools 는 15.x 가정).
- 남은 위험: V5(시그니처 일치)는 CI 에 남는 영구 게이트가 없다. 인수 시험이 쓰이면 tsc 가 사용 시그니처를 이어서 본다. SEO 정적 검사는 TASK-2 몫이라 여기서 보지 않는다. `llms.txt` 가 `trailingSlash: true` 에서 어느 경로로 나오는지 미확인이다. 이 worktree 에 `ultra.config.json` 이 없다(메인 체크아웃에서 래퍼가 찾는다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 저장소에는 `README.md` 와 `.planning/` 뿐이다(Glob 확인, 앱 코드 0). `create-next-app` 은 쓰지 않는다. `README.md` 를 덮어쓰고(V7 금지 경로) 불필요한 파일(`public/*.svg`, 예제 페이지, `AGENTS.md`)을 만들기 때문이다. 파일을 손으로 쓰고 의존성만 `npm install` 로 받는다.
- A2: 의존성 판은 워커가 `npm install` 로 받은 그 시점 최신 안정판이다. `package-lock.json` 으로 고정하고 판 목록을 PR 본문에 적는다. `eslint` 는 `eslint-config-next` 의 peer 범위가 받는 최신 메이저로 둔다(peer 충돌이면 메이저를 낮추고 `--legacy-peer-deps` 는 쓰지 않는다). 루트 `firebase-tools` 는 `deploy_env.FIREBASE_TOOLS_PIN` 을 모르므로 15.x 최신으로 두고 PR 에 "핀 값 미확인, 15.x 가정"이라고 적는다.
- A3: `.tool-versions` 는 `nodejs <판>` 과 `java zulu-21.54.109` 두 줄이다. nodejs 판은 워커 환경 `node -v` 출력이다. 짝수 메이저(LTS 계열)가 아니면 PR 에 적는다. 루트와 `apps/web` 은 워크스페이스가 아니다. 루트 `package.json` 에는 `devDependencies.firebase-tools` 하나만 두고 `workspaces`·`scripts` 는 쓰지 않는다. lock 파일이 둘이라 Next 가 "multiple lockfiles" 경고를 낼 수 있다. 경고만이면 두고, 빌드를 막을 때만 `next.config.ts` 의 `turbopack.root` 를 apps/web 으로 고정한다(고정했다면 6절에 적는다).
- A4: 페이지(`app/**/page.tsx`)는 `export const metadata` 를 내보내므로 서버 컴포넌트여야 하고 `useAppNavigator()` 훅을 직접 부르지 못한다(스택 `conventions.md` 메타데이터 절: metadata 는 Server Component 에서만). 그래서 `'use client'` 호스트 파일 `components/screen-hosts.tsx` 를 하나 더한다. `MenuCostHost`·`IngredientsHost`·`PricingHost` 세 개를 내보내고 각자 `useAppNavigator()` 로 만든 navigator 를 화면에 넘긴다. 페이지는 호스트만 렌더한다. ADR 6절 시그니처에는 영향이 없다. 대안은 페이지를 클라이언트로 두고 metadata 를 layout 으로 옮기는 것인데 ADR 이 페이지별 metadata 를 정했으므로 배제한다.
- A5: `/pricing/` 의 `?source` 는 정적 export 에서 빌드 때 알 수 없다. `PricingHost` 가 `useSearchParams()` 로 읽고 `limit_reached` 가 아니면 `'nav'` 로 둔다. `useSearchParams` 를 부르는 컴포넌트는 `<Suspense>` 경계 안에 있어야 빌드가 안 깨지므로, `pricing/page.tsx` 가 `<Suspense fallback={null}><PricingHost /></Suspense>` 를 렌더한다. 스텁이어도 이 구조를 지킨다(TASK-2 가 PricingScreen 을 채울 때 빌드가 안 깨진다).
- A6: 색 토큰은 DESIGN.md 표(brief 4.5절) 값이다. 라이트 on-primary 는 표에 hex 가 없어 `#FFFFFF` 로 가정한다(primary `#0B6E4F` 위 흰색 대비를 상대 휘도로 계산하면 6.3:1 이라 표의 6.3:1 과 맞는다). 다크는 `@media (prefers-color-scheme: dark)` 에서 `dark-*` 값으로 덮는다(canvas·surface·ink·muted·primary·on-primary·line). DESIGN.md 에 다크 값이 없는 것은 셋이다. warn-fill·warn-tint·on-warn 은 "두 테마에서 같은 황색"이라 그대로 둔다. error 와 hairline 은 다크 값이 없어 라이트 값을 그대로 둔다. 이때 `#B3261E` 를 다크 면(`#1A231F`)에 얹으면 대비가 약 2.5:1 로 본문 기준 4.5 에 못 미친다. 값을 지어내지 않고 남은 위험과 Notes 에 올린다. 또 dark-canvas 는 16진수 표기가 `ui_lint.py` 의 `ai_tell_hex`(`#111111` 허용오차 8)에 걸린다. 같은 색을 `rgb(17 24 21)` 로 적고 설명 주석을 단다(주석 줄은 검사에서 빠진다).
- A7: 스텁 작성 규칙이다.
  - 선언문은 ADR 사본(context 1절)에서 글자 그대로 복사하고 본문만 채운다. 공백·줄바꿈만 다를 수 있다. 그래야 V5 대조가 부분 문자열 포함으로 끝난다.
  - 상수는 ADR 값 그대로다. `ROUTES.pricing` 은 `(source) => \`/pricing/?source=${source}\`` 로 ADR 예시(`'nav'` -> `'/pricing/?source=nav'`)와 맞춘다. `siteUrl()` 은 한 줄 값(`process.env.SDLC_SITE_URL ?? process.env.SITE_BASE_URL ?? ''`)이라 구현을 둔다. `emptyData()` 는 실제 빈 `AppData` 를 돌려준다.
  - 그 밖의 함수는 성공을 흉내 내지 않는 타입 기본값을 돌려준다. 성공 값을 돌리면 TASK-0d 인수 시험이 구현 없이 우연히 green 이 될 수 있다. 값은 `calc`: `unitPrice`·`lineCost`·`suggestedPrice` 는 0, `costMenu` 는 `{ cost: 0, ratio: 0, margin: 0, overTarget: false, suggestedPrice: null }`. `format`: 네 함수 모두 `''`. `store`: `loadData` 는 `emptyData()`, `saveData` 는 no-op, `saveIngredient`·`saveMenu` 는 `{ ok: false, reason: 'invalid', errors: {} }`, `deleteIngredient` 는 받은 `data`, `menusUsing` 은 `[]`, `setTargetRatio` 는 `{ ok: false, error: '' }`. `paste`: `parsePastedTable` 은 `{ columnCount: 0, rows: [] }`, `buildPreview` 는 `[]`, `pickIngredient`·`skipRow` 는 받은 `rows`, `applyPreview` 는 `{ data, changed: 0 }`. `draft`: `loadDraft` 는 null, `saveDraft` 는 no-op. `preregister`: `isValidEmail` 은 false, 클라이언트의 `submit` 은 `{ ok: false, reason: 'server' }`. `analytics`: `getConsent` 는 null, `setConsent`·`track`·`trackView` 는 no-op.
  - `useAppNavigator()` 는 `next/navigation` 의 `useRouter()` 로 감싼 최소 구현이다. `push`→`router.push`, `back`→`router.back`, `canGoBack`→`false`(실제 판정은 구현 task 가 채운다).
  - `lib/` 와 `components/` 안 import 는 상대 경로만 쓴다. 타입은 `import type` 으로 가져온다(`lib/*` 가 `next/navigation` 을 끌어오는 일을 `nav.ts` 로 한정한다). `app/` 도 상대 경로를 쓴다. TASK-0d 의 vitest 설정이 `@/` 별칭을 풀지 않아도 스텁이 import 되게 하려는 것이다. `tsconfig.json` 의 `paths` 는 create-next-app 기본값(`@/*`)을 두되 쓰지 않는다.
  - 매개변수를 안 쓰는 스텁 파일은 맨 위에 `/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다 */` 를 둔다. 이름을 `_data` 처럼 바꾸지 않아 V5 의 매개변수 이름이 ADR 과 같게 남고 lint 규칙 자체는 약해지지 않는다.
  - 컴포넌트 네 파일은 맨 위에 `'use client'` 를 둔다. 구현 task 가 훅을 쓸 때 깜빡하지 않게 한다. `MenuCostScreen`·`IngredientsScreen`·`PricingScreen` 은 `<div />` 를 돌려주고 `ConsentBanner` 는 `null` 이다. 반환 타입 `JSX.Element` 는 React 19 타입에 전역 `JSX` 가 없어 `import type { JSX } from 'react'` 를 더해서 ADR 글자 그대로 쓴다.
- A8: `output: 'export'` 라 서버 렌더·API 라우트·미들웨어는 없다. `next.config.ts` 는 ADR 2절 값(`output`, `trailingSlash: true`, `images.unoptimized: true`)과 `env: { PREREGISTER_EMULATOR_HOST: process.env.PREREGISTER_EMULATOR_HOST ?? '' }` 만 둔다. `sitemap.ts`·`robots.ts` 에는 `export const dynamic = 'force-static'` 을 더한다(ADR 6절 목록 밖 추가 export 이고 export 모드의 메타데이터 라우트가 정적임을 못 박는다). `llms.txt/route.ts` 는 ADR 대로 `dynamic = 'force-static'` 과 `GET()` 이다. `layout.tsx` 의 `metadataBase` 는 `siteUrl()` 이 빈 문자열이면 `undefined`, 아니면 `new URL(siteUrl())` 로 한다(`new URL('')` 이 던지기 때문이다).
- A9: `.gitignore` 는 task 목록(`node_modules/`, `apps/web/.next/`, `apps/web/out/`, `apps/web/.vitest/`, `firestore-debug.log`)에 `apps/web/next-env.d.ts` 와 `*.tsbuildinfo` 를 더한다(스택 `pitfalls.md` P28: 빌드가 고쳐 쓰는 파일이라 깨끗한 checkout 의 tsc 를 깨뜨릴 수 있다). `.env*` 는 무시하지 않는다(`.env.production` 을 커밋해야 한다). `tsc` 는 `next-env.d.ts` 없이도 통과한다(스텁이 전역 이미지·CSS 타입을 쓰지 않고, CSS 부수 효과 import 는 TS 가 검사하지 않는다).
- A10: shadcn/ui(ADR 2절)는 task 2절의 의존성 목록에 없다. 이 task 에서 설치하지 않고 `components.json`·`class-variance-authority`·`clsx`·`tailwind-merge` 도 만들지 않는다. 화면을 구현하는 task 가 필요한 컴포넌트와 함께 가져온다. `@testing-library/react` 의 peer 인 `@testing-library/dom` 은 V4 의 여섯 개에 더해 devDependencies 에 명시한다(스택 `conventions.md` 테스트 배치).
- A11: 이 task 에서 `next dev` 는 돌리지 않는다. 돌려서 `apps/web/AGENTS.md`·`CLAUDE.md` 가 생기면(스택 `pitfalls.md` P20) 커밋하지 않고 지운다.

## 2. 영향 파일

저장소가 비어 있어 아래는 모두 신규다. 실재 확인은 Glob 으로 한 것이다(`README.md`·`.planning/` 외 파일 없음). 신규 파일의 위치는 task 2절 추정 목록과 ADR 6절 경로를 따랐다. 출처 칸은 모두 `read`(task 명세·context 사본)다. qmd 인덱스가 0건이고 trace·seed 입력이 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `package.json` | 신규 | 루트. devDependencies `firebase-tools` 하나(V4) | read |
| `package-lock.json` | 신규 | 루트 lock | read |
| `.tool-versions` | 신규 | `nodejs`·`java zulu-21.54.109` | read |
| `.gitignore` | 신규 | 설치·빌드·시험 산출물 제외(A9) | read |
| `firestore.rules` | 신규 | 모두 거부하는 자리 규칙. 실제 규칙은 TASK-2 | read |
| `apps/web/package.json` | 신규 | 의존성·스크립트 `dev`·`build`·`test:acceptance`(V4) | read |
| `apps/web/package-lock.json` | 신규 | 판 고정(`npm ci` 의 전제, V3) | read |
| `apps/web/tsconfig.json` | 신규 | strict, include `**/*.ts`·`**/*.tsx` | read |
| `apps/web/next.config.ts` | 신규 | export 설정과 `env`(A8) | read |
| `apps/web/eslint.config.mjs` | 신규 | flat config, `eslint-config-next`(core-web-vitals·typescript) | read |
| `apps/web/postcss.config.mjs` | 신규 | `@tailwindcss/postcss` | read |
| `apps/web/.env.production` | 신규 | `SITE_BASE_URL=https://menu-wonga.web.app`(비밀 아님) | read |
| `apps/web/app/globals.css` | 신규 | 색 토큰 테마 변수와 다크 덮어쓰기(A6) | read |
| `apps/web/lib/calc.ts` | 신규 | ADR 6절 스텁(`UNIT_LABEL` 값 포함) | read |
| `apps/web/lib/format.ts` | 신규 | ADR 6절 스텁 | read |
| `apps/web/lib/store.ts` | 신규 | ADR 6절 스텁, 상수 셋과 `emptyData` 는 실제 값 | read |
| `apps/web/lib/paste.ts` | 신규 | ADR 6절 스텁 | read |
| `apps/web/lib/draft.ts` | 신규 | ADR 6절 스텁, 키 상수 둘 | read |
| `apps/web/lib/nav.ts` | 신규 | `AppNavigator`·`ROUTES`·`useAppNavigator` | read |
| `apps/web/lib/preregister.ts` | 신규 | `PREREGISTER_COLLECTION`·`EMULATOR_PROJECT_ID` 와 스텁 | read |
| `apps/web/lib/analytics.ts` | 신규 | `MEASUREMENT_ENV`·`CONSENT_KEY` 와 스텁 | read |
| `apps/web/lib/site.ts` | 신규 | `siteUrl()` | read |
| `apps/web/lib/store.test.ts` | 신규 | 상수 단언 시험 1개(V2, 시험 0건 방지) | read |
| `apps/web/components/menu-cost-screen.tsx` | 신규 | 빈 껍데기 스텁 | read |
| `apps/web/components/ingredients-screen.tsx` | 신규 | 빈 껍데기 스텁 | read |
| `apps/web/components/pricing-screen.tsx` | 신규 | 빈 껍데기 스텁 | read |
| `apps/web/components/consent-banner.tsx` | 신규 | `null` 스텁 | read |
| `apps/web/components/screen-hosts.tsx` | 신규 | `'use client'` 호스트 셋(A4·A5). ADR 목록 밖 추가 파일 | read |
| `apps/web/app/layout.tsx` | 신규 | `<html lang="ko">`, `ConsentBanner`, `metadata` | read |
| `apps/web/app/app/page.tsx` | 신규 | `/app/` 스텁 페이지 | read |
| `apps/web/app/app/ingredients/page.tsx` | 신규 | `/app/ingredients/` 스텁, `robots: { index: false }` | read |
| `apps/web/app/pricing/page.tsx` | 신규 | `/pricing/` 스텁, Suspense 경계(A5) | read |
| `apps/web/app/sitemap.ts` | 신규 | 빈 목록 `[]` 반환 | read |
| `apps/web/app/robots.ts` | 신규 | `{ rules: [] }` 반환 | read |
| `apps/web/app/llms.txt/route.ts` | 신규 | 빈 본문 `text/plain` 응답, `dynamic = 'force-static'` | read |

**손대지 말 것**: `README.md`, `.planning/`(이 문서 외), `ultra.config.json`, `apps/web/test/` 아래 전부, `apps/web/vitest.config.ts`, `firebase.json`, `.firebaserc`, `.github/`. 마지막 다섯은 다른 역할 소유라 V7 이 막는다.

## 3. Commit 로드맵

task 는 scaffold 라 파일 5개·200줄 기준을 지킬 수 없다(35개 신규 중 대부분이 1~15줄 스텁이고 lock 은 생성물이다). 책임으로 둘로 나눈다. 줄 수에 lock 파일은 세지 않는다. 스텁이 합쳐 200줄을 넘으면 `lib/` 단위로 더 나누지 않고 이 두 batch 를 유지한다(둘 다 한 책임: 1 은 "앱이 설치되고 타입·시험이 돈다", 2 는 "앱이 빌드되고 라우트가 나온다").

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 루트·앱 설정, 의존성, lib 스텁, 시험 1개 | `package.json`, `package-lock.json`, `.tool-versions`, `.gitignore`, `firestore.rules`, `apps/web/package.json`, `apps/web/package-lock.json`, `apps/web/tsconfig.json`, `apps/web/next.config.ts`, `apps/web/eslint.config.mjs`, `apps/web/postcss.config.mjs`, `apps/web/.env.production`, `apps/web/lib/calc.ts`, `apps/web/lib/format.ts`, `apps/web/lib/store.ts`, `apps/web/lib/paste.ts`, `apps/web/lib/draft.ts`, `apps/web/lib/nav.ts`, `apps/web/lib/preregister.ts`, `apps/web/lib/analytics.ts`, `apps/web/lib/site.ts`, `apps/web/lib/store.test.ts` | `app/` 이 아직 없어 래퍼의 `next build` 가 red 라서 래퍼를 돌리지 않는다. `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, V2 의 vitest 명령을 따로 돌린다. 시험 파일은 `lib/store.test.ts`(상수 셋 단언)다. 이 시험은 결함 종류 다섯 가운데 어느 것도 새로 쓰거나 고치지 않는다. 시험 0건으로 CIC-0003 이 실패하지 않게 task 가 요구한 한 건이다 |
| 2 | 컴포넌트 스텁, 앱 라우트, 색 토큰 | `apps/web/components/menu-cost-screen.tsx`, `apps/web/components/ingredients-screen.tsx`, `apps/web/components/pricing-screen.tsx`, `apps/web/components/consent-banner.tsx`, `apps/web/components/screen-hosts.tsx`, `apps/web/app/globals.css`, `apps/web/app/layout.tsx`, `apps/web/app/app/page.tsx`, `apps/web/app/app/ingredients/page.tsx`, `apps/web/app/pricing/page.tsx`, `apps/web/app/sitemap.ts`, `apps/web/app/robots.ts`, `apps/web/app/llms.txt/route.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator`(npm ci·eslint·tsc·vitest·next build). 이어서 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web`. 이어서 `apps/web/out/` 의 세 `index.html` 존재와 V7 의 `git diff` 확인. 새 판정 로직이 없어 시험 파일은 없다 |

**작업 순서(batch 1)**: 루트와 `apps/web` 에서 각각 `npm install` 로 의존성을 받고(루트: `npm install --save-dev firebase-tools@15`, 앱: 아래 목록) lock 을 만든다. `next`·`react`·`react-dom`·`firebase` 는 dependencies 다. `typescript`·`@types/node`·`@types/react`·`@types/react-dom`·`tailwindcss`·`@tailwindcss/postcss`·`eslint`·`eslint-config-next`·`vitest`·`@vitejs/plugin-react`·`jsdom`·`@testing-library/react`·`@testing-library/dom`·`@testing-library/user-event`·`@testing-library/jest-dom` 은 devDependencies 다. `scripts` 는 `dev`·`build`·`test:acceptance` 셋만 둔다. `test:acceptance` 값은 task 2절 문자열 그대로다.

**작업 순서(batch 2)**: `next build` 를 돌린 뒤 `git status` 로 `apps/web/tsconfig.json` 이 바뀌었는지 본다. 바뀌었으면(P28) Next 가 쓴 내용을 받아들여 커밋하고, 처음부터 그 내용으로 써 두는 것이 낫다(`jsx: react-jsx`, `include` 에 `next-env.d.ts`·`**/*.ts`·`**/*.tsx`·`.next/types/**/*.ts`·`.next/dev/types/**/*.ts`). 빌드 뒤 `out/` 에서 `llms.txt`·`sitemap.xml`·`robots.txt` 가 어느 경로로 나왔는지 확인해 6절에 적는다. 어긋나도 이 task 의 V 에는 없다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `cd apps/web && npx eslint .` 와 `npx tsc --noEmit` 를 lib·설정만 있는 상태에서 먼저 돌려 종료 코드 0 을 본다(이른 확인) | `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 둘 다 종료 코드 0 이다(CIC-0001·0002, static) |
| V1 | 2 | static | 래퍼가 도는 eslint·tsc 단계가 app·components 를 포함해 ok 이고 `GATE_VERIFY_RESULT=green` | `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 둘 다 종료 코드 0 이다(CIC-0001·0002, static) |
| V2 | 1 | unit | `lib/store.test.ts` 에서 `STORAGE_KEY === 'mcr.data.v1'`, `FREE_MENU_LIMIT === 10`, `DEFAULT_TARGET_RATIO === 30` 단언. V2 명령을 그대로 돌려 종료 코드 0 과 `.vitest/ultra-test-report.json` 의 실행 건수 1 이상을 본다. batch 2 래퍼의 `tests_run` 이 1 이상인지도 본다 | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이고 `lib/store.test.ts` 가 실행 1건 이상이다. 이 명령은 CI 필수 체크 CIC-0003 과 `ultra.config.json` `gates` 넷째 줄과 같은 명령이고 인수 시험(`test/acceptance/**`)을 `--exclude` 로 뺀다. 그래서 진입 웨이브 동안 red 인 인수 시험이 필수 체크를 막지 않는다(lite, plan-infra-07, unit) |
| V3 | 2 | static | 래퍼의 `npm ci`·`next build` 단계 ok. `apps/web/out/app/index.html`·`apps/web/out/app/ingredients/index.html`·`apps/web/out/pricing/index.html` 존재 확인(`/pricing/` 가 Suspense 경계로 빌드되는지 포함) | `cd apps/web && npm ci && npx next build` 가 종료 코드 0 이고 `apps/web/out/app/index.html`·`apps/web/out/app/ingredients/index.html`·`apps/web/out/pricing/index.html` 이 생긴다(CIC-0004, static) |
| V4 | 1 | static | 일회성 `node -e` 로 `apps/web/package.json` 의 `scripts['test:acceptance']` 가 task 2절 문자열과 같고 devDependencies 에 여섯 패키지가 있는지, 루트 `package.json` devDependencies 에 `firebase-tools` 가 있는지 대조한다(커밋하지 않는 점검) | `apps/web/package.json` 에 `test:acceptance` 스크립트가 2절 값 그대로 있고 devDependencies 에 vitest·@vitejs/plugin-react·jsdom·@testing-library/react·@testing-library/user-event·@testing-library/jest-dom 이 있다. 루트 `package.json` devDependencies 에 `firebase-tools` 가 있다(static) |
| V5 | 1 | static | lib 아홉 파일. `/tmp` 의 일회성 스크립트가 `context/TASK-0a.md` 1절 코드 블록에서 해당 파일의 `export` 선언문을 뽑아 공백을 한 칸으로 줄인 뒤 스텁 파일에 부분 문자열로 들어 있는지, 열한 상수의 값이 ADR 과 같은지 대조한다. 어긋난 선언 0건이어야 한다. `tsc` 통과와 함께 본다 | `lib/*.ts` 와 `components/*.tsx` 의 export 이름·매개변수·반환 타입이 context/TASK-0a.md 1절 ADR 6절 사본과 같다. 상수 `STORAGE_KEY`·`FREE_MENU_LIMIT`·`DEFAULT_TARGET_RATIO`·`MENU_DRAFT_KEY`·`INGREDIENT_DRAFT_KEY`·`PREREGISTER_COLLECTION`·`EMULATOR_PROJECT_ID`·`MEASUREMENT_ENV`·`CONSENT_KEY`·`UNIT_LABEL`·`ROUTES` 는 ADR 값 그대로다(static) |
| V5 | 2 | static | 같은 대조를 components 네 파일과 app 의 `layout`·세 `page`·`sitemap`·`robots`·`llms.txt/route` 에 적용한다. `screen-hosts.tsx` 는 ADR 목록 밖이라 대조에서 뺀다 | `lib/*.ts` 와 `components/*.tsx` 의 export 이름·매개변수·반환 타입이 context/TASK-0a.md 1절 ADR 6절 사본과 같다. 상수 `STORAGE_KEY`·`FREE_MENU_LIMIT`·`DEFAULT_TARGET_RATIO`·`MENU_DRAFT_KEY`·`INGREDIENT_DRAFT_KEY`·`PREREGISTER_COLLECTION`·`EMULATOR_PROJECT_ID`·`MEASUREMENT_ENV`·`CONSENT_KEY`·`UNIT_LABEL`·`ROUTES` 는 ADR 값 그대로다(static) |
| V6 | 2 | static | 저장소 루트에서 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0. `globals.css` 의 dark-canvas 를 rgb 로 적었는지가 관건이다(A6) | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(static) |
| V7 | 2 | static | `git diff --name-only epic/menu-cost-ratio-calculator...HEAD`(로컬 ref 가 없으면 `origin/epic/menu-cost-ratio-calculator`) 출력에 `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 로 시작하는 줄이 0건. `ultra.config.json`·`README.md` 도 0건인지 함께 본다. batch 1 커밋 뒤에도 한 번 돌린다 | `git diff --name-only epic/menu-cost-ratio-calculator...HEAD` 결과에 `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(다른 역할 소유 경로를 쓰지 않는다, static) |

## 5. 리스크·트레이드오프

- 리스크: 최신 안정판 조합이 어긋난다(예: eslint 최신 메이저가 `eslint-config-next` peer 밖, vitest 가 요구하는 Node 하한). 대응: A2 대로 peer 에 맞는 메이저로 낮추고 판 목록을 PR 에 적는다. `--legacy-peer-deps`·`--force` 는 쓰지 않는다. `npm ci` 가 lock 불일치로 실패하면 `npm install` 로 lock 을 다시 만든 뒤 `npm ci` 를 한 번 더 돌려 확인한다.
- 리스크: `npm install` 과 `next build` 는 네트워크가 필요하다(npm 레지스트리, Next 가 SWC 바이너리를 받는다). 대응: 막히면 임의로 우회하지 말고 BLOCK 으로 보고한다.
- 리스크: V5 에 영구 게이트가 없다. `tsc` 는 시그니처가 달라도 통과할 수 있다. 대응: batch 마다 일회성 대조 결과(어긋난 선언 0건)를 6절에 적고, 이후 인수 시험(TASK-0d)의 tsc 가 사용 시그니처를 이어서 본다. 이 task 가 `.test-d.ts` 를 새로 만들지 않는 이유는 task 2절 파일 목록 밖이기 때문이다.
- 리스크: `ui_lint.py` 의 거짓 양성이 `#111815` 외에도 있을 수 있다(ink `#17201C` 는 `#111111` 에서 G 차이 15 라 안전, canvas `#F3F6F4` 는 `#F4F1EA` 에서 B 차이 10 이라 안전하나 한도 8 에 가깝다). 대응: batch 2 에서 돌려 걸린 줄만 같은 방식(rgb 표기)으로 고치고 6절에 적는다. ui_lint 규칙 파일 자체는 고치지 않는다.
- 리스크: `trailingSlash: true` 에서 `llms.txt` 가 `out/llms.txt` 인지 `out/llms.txt/index.html` 인지 모른다. 대응: 빌드 뒤 확인해 6절에 적고 TASK-2 로 넘긴다(SEO 정적 검사는 이 task 에서 보지 않는다).
- 리스크: 이 worktree 에 `ultra.config.json` 이 없다. 래퍼는 cwd, worktree 루트, 메인 체크아웃 루트 순으로 찾는다. 메인 쪽에도 없으면 래퍼가 exit 2 로 끝난다. 대응: 그때는 설정 문제로 보고하고 CIC-0001~0004 를 하나씩 돌린 결과를 6절에 적는다. 파일을 만들거나 고치지 않는다(V7·task 제외 항목).
- 리스크: 스텁이 `useRouter()` 를 쓰는 `nav.ts` 를 시험이 import 하면 `next/navigation` 이 함께 로드된다. 대응: 훅은 호출할 때만 앱 라우터 문맥을 요구하므로 import 만으로는 던지지 않는다. 인수 시험은 가짜 navigator 를 넘긴다(context 1절).
- 트레이드오프: 호스트 파일(A4)은 ADR 목록 밖 파일 하나를 더하는 대가로 페이지별 metadata 와 정적 export 를 지킨다. 화면 task 가 호스트 안의 navigator 연결을 건드릴 일은 거의 없다.
- graphify skip 사유: 영향 파일이 신규 파일뿐(빈 저장소)이라 공용 심볼 fan-in 이 없고, graphify MCP 도 이 세션에서 연결에 실패했다(CONNECTION_CLOSED). brief 에 `ontology_domains` 가 없어 온톨로지 시드도 쓰지 않았다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static `gate_verify.sh` eslint·tsc 단계 ok (재조정: lib 만 있는 상태의 이른 eslint·tsc 직접 실행 → batch 2 끝 전체 래퍼, 오케스트레이터가 러너 직접 호출을 금지했다)<br>V2 충족 · unit `apps/web/lib/store.test.ts` (`--only` 부분 실행 `GATE_PARTIAL_RESULT=green`, 전체 래퍼 vitest 단계 ok, `.vitest/ultra-test-report.json` numTotalTests 1·numPassedTests 1)<br>V4 충족 · static Read·Grep 대조 (재조정: `node -e` → Read·Grep, 오케스트레이터가 `node -e` 를 금지했다). `test:acceptance` 값이 task 2절 문자열과 같고 devDependencies 에 여섯 패키지, 루트 devDependencies 에 `firebase-tools` ^15.36.0 이 있다<br>V5 충족 · static Grep `^export` 63줄을 context 1절과 줄마다 대조, 어긋난 선언 0건·열한 상수 값 일치 (재조정: `/tmp` 스크립트 → Grep 대조, 워크트리 밖 쓰기 금지)<br>V7 충족 · static `git diff --name-only origin/epic/menu-cost-ratio-calculator` 0줄, `git status --short -uall` 에 금지 경로 0건 | skip: 영향 파일이 모두 신규라 기존 caller 가 없고 graphify MCP 가 CONNECTION_CLOSED 다 | `FREE_MENU_LIMIT` 를 11 로 바꿔 `--only` 실행 → `GATE_PARTIAL_RESULT=red`(expected 11 to be 10), 되돌려 green | 테스트: `apps/web/lib/store.test.ts` ← V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (결함 종류 없음. task 가 시험 0건 실패를 막으려고 요구한 한 건이다)<br>테스트 이름: 제목 1개 대조, `30% 다` → `30%다`<br>케이스 판단: 시나리오 1개 = 케이스 1개, V2 대응. 결함 종류는 못 댄다(상수 되읽기라 「쓰지 않는 것」에 가깝고 Notes 에 이미 적혀 있다)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static `gate_verify.sh` eslint·tsc 단계 ok, `GATE_VERIFY_RESULT=green checks=5`<br>V2 충족 · unit 전체 래퍼 vitest 단계 ok, 실행 1건 (래퍼 `tests=unset` 은 설정에 `test_report` 키가 없어서다. 보고 파일에서 numTotalTests 1 을 직접 확인했다)<br>V3 충족 · static 래퍼 `npm ci`·`next build` 단계 ok, `out/app/index.html`·`out/app/ingredients/index.html`·`out/pricing/index.html` 존재(Glob)<br>V5 충족 · static Grep `^export` 로 components 넷·layout·세 page·sitemap·robots·llms.txt/route 를 context 1절과 대조, 어긋난 선언 0건. `screen-hosts.tsx` 와 sitemap·robots 의 `dynamic` 은 A4·A8 의 추가분이라 대조에서 뺐다<br>V6 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0<br>V7 충족 · static `git diff --name-only origin/epic/menu-cost-ratio-calculator` 0줄, `git status --short -uall` 에 `apps/web/test/`·`vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/`·`ultra.config.json`·`README.md` 0건 | skip: 영향 파일이 모두 신규라 기존 caller 가 없고 graphify MCP 가 CONNECTION_CLOSED 다 | V6 판별자: dark-canvas 를 `#111815` 로 바꿔 ui_lint 실행 → 종료 코드 1, `app/globals.css:24 ai_tell_hex`. `rgb(17 24 21)` 로 되돌려 종료 코드 0 | 테스트: 미작성 — 새 판정 로직이 없다. `PricingHost` 의 `?source` 폴백(null 빈값)은 TASK-0a V 에 대응하는 줄이 없어 TASK-2 몫으로 남긴다<br>테스트 이름: 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: `components/screen-hosts.tsx:3` 호스트를 주어로 세운 문장 → `클라이언트 컴포넌트인 호스트에서 ... 넘긴다`, `app/globals.css:20` 문서를 주어로 세운 문장 → `DESIGN.md 에 ... 적혀 있어` |

## N. Notes

- 설치된 판 목록, 래퍼가 돈 설정 경로, `llms.txt`·`sitemap.xml`·`robots.txt` 의 `out/` 경로, `tsconfig.json` 이 빌드로 바뀌었는지는 PR 본문에 적는다(A2·A3·A9).
- DESIGN.md 에 다크 error·hairline 값이 없다. 다크 면 위 error 글자 대비가 약 2.5:1 이라 화면 task 가 오류 문구를 그리기 전에 DESIGN.md 오너가 값을 정해야 한다. 정해지면 `globals.css` 다크 블록에 한 줄을 더하면 된다.
- `lib/store.test.ts` 는 상수를 되읽는 시험이라 `test-conventions.md` 의 "쓰지 않는 것"에 가깝다. task 가 시험 0건 실패를 막으려고 요구한 한 건이다. 구현 task 가 실제 판정 시험을 쓰면 이 파일에 합치거나 이 단언을 대체한다.
- 서체·간격·포커스 링은 이 task 가 `globals.css` 에 넣지 않는다(task 가 요구한 것은 색 토큰뿐이다). 화면 task 가 같은 파일에 더한다.
- 인수 시험(TASK-0d)이 쓸 `@testing-library/*`·`vitest`·`jsdom`·`@vitejs/plugin-react` 는 이 task 가 `apps/web/package.json` 에 넣어 두므로 TASK-0d 는 `package.json` 을 고치지 않는다.
