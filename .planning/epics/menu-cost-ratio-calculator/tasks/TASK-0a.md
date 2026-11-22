<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: menu-cost-ratio-calculator
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0001]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator/brief.md
  - .planning/epics/menu-cost-ratio-calculator/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: Next.js 앱 뼈대와 ADR 6절 인터페이스 스텁

## 1. 목적

빈 저장소에 `apps/web` Next.js 앱 뼈대와 ADR-0001 6절 시그니처 스텁을 세운다. 인수 시험(TC-001~008)은 QA 소유 경로(`apps/web/test/`·`apps/web/vitest.config.ts`)라 이 task 가 쓰지 않고 TASK-0d(QA)가 이 스텁 대상으로 쓴다(INDEX N절).

- 연결되는 brief 능력 (Capability): 진입 웨이브. 뒤 구현 task 가 시그니처를 채우기만 하면 되고 QA 가 스텁만 보고 인수 시험을 쓸 수 있게 한다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. 게이트(eslint·tsc·단위 시험·정적 빌드)가 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/package.json`·`apps/web/package-lock.json`. 의존성: next·react·react-dom·typescript·tailwindcss·eslint·eslint-config-next·firebase, 시험용 devDependency vitest·@vitejs/plugin-react·jsdom·@testing-library/react·@testing-library/user-event·@testing-library/jest-dom(TASK-0d 가 package.json 을 고치지 않고 시험을 쓸 수 있게 여기서 모두 넣는다). 판은 지금 최신 안정판을 lock 으로 고정. 스크립트 `dev`(`next dev`)·`build`(`next build`)·`test:acceptance`(`vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json`)
  - `apps/web/next.config.ts`(`output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`, `env` 에 `PREREGISTER_EMULATOR_HOST`), `apps/web/tsconfig.json`(strict, include 는 `**/*.ts`·`**/*.tsx` 로 두어 QA 시험·설정 파일도 타입 검사에 든다), `apps/web/eslint.config.mjs`, `apps/web/postcss.config.mjs`, `apps/web/app/globals.css`(DESIGN.md 색 토큰을 테마 변수로. brief 4.5절)
  - `apps/web/lib/calc.ts`·`format.ts`·`store.ts`·`paste.ts`·`draft.ts`·`nav.ts`·`preregister.ts`·`analytics.ts`·`site.ts` 스텁(ADR 6절 시그니처 그대로. 상수는 ADR 값 그대로, 함수는 타입 기본값). `lib/` 안 import 는 상대 경로로 쓴다(vitest 설정 없이도 단위 시험이 돈다)
  - `apps/web/components/menu-cost-screen.tsx`·`ingredients-screen.tsx`·`pricing-screen.tsx`·`consent-banner.tsx` 스텁(빈 껍데기 요소를 돌려준다. `ConsentBanner` 는 null)
  - `apps/web/app/layout.tsx`(`<html lang="ko">`), `apps/web/app/app/page.tsx`, `apps/web/app/app/ingredients/page.tsx`, `apps/web/app/pricing/page.tsx`, `apps/web/app/sitemap.ts`, `apps/web/app/robots.ts`, `apps/web/app/llms.txt/route.ts`(`dynamic = 'force-static'`) 스텁
  - `apps/web/.env.production`(`SITE_BASE_URL=https://menu-wonga.web.app`. 비밀 값 아님. S6 는 `SDLC_SITE_URL` 로 덮는다)
  - `apps/web/lib/store.test.ts`: 단위 시험 하나(`STORAGE_KEY === 'mcr.data.v1'`, `FREE_MENU_LIMIT === 10`, `DEFAULT_TARGET_RATIO === 30`). 단위 시험 명령(CIC-0003)이 시험 파일 0개로 실패하지 않게 둔다
  - 저장소 루트: `package.json`(devDependency `firebase-tools` 하나. 판은 `deploy_env.FIREBASE_TOOLS_PIN`, 모르면 15.x 최신으로 두고 PR 에 적는다), `package-lock.json`, `firestore.rules`(모두 거부하는 자리 규칙. 실제 규칙은 TASK-2), `.tool-versions`(Node LTS, `java zulu-21.54.109`), `.gitignore`(`node_modules/`, `apps/web/.next/`, `apps/web/out/`, `apps/web/.vitest/`, `firestore-debug.log`)
- 명시적 제외 (non-goals): 계산·저장·화면 동작 구현(TASK-1·TASK-2). 인수 시험·`apps/web/vitest.config.ts`·`apps/web/test/` 아래 파일(QA 소유. TASK-0d). `firebase.json`·`.firebaserc`(인프라 소유. TASK-0c). CI workflow(TASK-0c). `ultra.config.json`(S4a 가 이미 썼다. 고치지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `README.md`, `.planning/`.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: ADR-0001 6절 시그니처와 2절 저장소 배치, 7절 명령(context/TASK-0a.md 사본), UX Key(brief 4절).

## 4. 검증 기준

- [ ] V1: `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 둘 다 종료 코드 0 이다(CIC-0001·0002, static).
- [ ] V2: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이고 `lib/store.test.ts` 가 실행 1건 이상이다. 이 명령은 CI 필수 체크 CIC-0003 과 `ultra.config.json` `gates` 넷째 줄과 같은 명령이고 인수 시험(`test/acceptance/**`)을 `--exclude` 로 뺀다. 그래서 진입 웨이브 동안 red 인 인수 시험이 필수 체크를 막지 않는다(lite, plan-infra-07, unit).
- [ ] V3: `cd apps/web && npm ci && npx next build` 가 종료 코드 0 이고 `apps/web/out/app/index.html`·`apps/web/out/app/ingredients/index.html`·`apps/web/out/pricing/index.html` 이 생긴다(CIC-0004, static).
- [ ] V4: `apps/web/package.json` 에 `test:acceptance` 스크립트가 2절 값 그대로 있고 devDependencies 에 vitest·@vitejs/plugin-react·jsdom·@testing-library/react·@testing-library/user-event·@testing-library/jest-dom 이 있다. 루트 `package.json` devDependencies 에 `firebase-tools` 가 있다(static).
- [ ] V5: `lib/*.ts` 와 `components/*.tsx` 의 export 이름·매개변수·반환 타입이 context/TASK-0a.md 1절 ADR 6절 사본과 같다. 상수 `STORAGE_KEY`·`FREE_MENU_LIMIT`·`DEFAULT_TARGET_RATIO`·`MENU_DRAFT_KEY`·`INGREDIENT_DRAFT_KEY`·`PREREGISTER_COLLECTION`·`EMULATOR_PROJECT_ID`·`MEASUREMENT_ENV`·`CONSENT_KEY`·`UNIT_LABEL`·`ROUTES` 는 ADR 값 그대로다(static).
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(static).
- [ ] V7: `git diff --name-only epic/menu-cost-ratio-calculator...HEAD` 결과에 `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(다른 역할 소유 경로를 쓰지 않는다, static).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- lite 경로의 기본은 TASK-0a 가 인수 시험을 함께 쓰는 것이다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/` 아래 시험과 `apps/web/vitest.config.ts` 를 QA 소유로 두어 엔지니어 task 가 쓰면 S4b 가 `foreign_owned` 로 막는다. 그래서 인수 시험은 TASK-0d 가 쓴다.
- 남은 위험: 스텁 `next build` 는 `/app/` 빈 화면이라 SEO 정적 검사(seo_static)를 이 task 에서 보지 않는다. TASK-2 가 본다.
