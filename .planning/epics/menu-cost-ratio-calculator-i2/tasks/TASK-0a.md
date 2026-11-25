<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: menu-cost-ratio-calculator-i2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0002]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0002 6절 인터페이스 스텁과 인수 시험용 스크립트·playwright 의존성

## 1. 목적

증분 1 코드 위에 ADR-0002 6절이 더한 타입·상수·컴포넌트 스텁을 세운다. 인수 시험(TC-menu-cost-ratio-calculator-i2-001~009)은 QA 소유 경로(`apps/web/test/acceptance/`)라 이 task 가 쓰지 않고 TASK-0d(QA)가 이 스텁 대상으로 쓴다(INDEX N절). QA 가 `apps/web/package.json` 을 고치지 않고 브라우저 시험을 쓸 수 있게 `playwright` 의존성과 인수 시험용 스크립트를 여기서 넣는다.

- 연결되는 brief 능력 (Capability): 진입 웨이브. 뒤 구현 task 가 시그니처를 채우기만 하면 되고 QA 가 스텁만 보고 인수 시험을 쓸 수 있게 한다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 바뀌지 않는다. 게이트(eslint·tsc·단위 시험·정적 빌드)와 증분 1 인수 시험이 그대로 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/nav.ts`: `PricingSource` 를 넷으로 넓히고 `LockedSource`·`LockedFeature`·`LOCKED_SOURCE`·`ROUTES.home` 을 ADR 값 그대로 더한다. `isLockedSource` 는 `false`, `parsePricingSource` 는 `'nav'` 를 돌려주는 스텁이다. `apps/web/lib/nav.test.ts` 에 상수 단언(`LOCKED_SOURCE`, `ROUTES.home === '/'`, `ROUTES.pricing('history_locked') === '/pricing/?source=history_locked'`)을 더한다
  - `apps/web/lib/analytics.ts`: `AnalyticsEvent` 에 새 가지 일곱(`landing_viewed`·`landing_search_viewed`·`landing_cta_clicked`·`locked_feature_viewed`·`locked_feature_clicked`·`locked_pricing_viewed`·`locked_preregister_submitted`)과 `ViewEventName` 을 더하고 `trackView` 가 받는 타입만 넓힌다(보류 동작은 그대로). `isSearchReferrer` 는 `false` 를 돌려주는 스텁이다. `preregister_submitted` 의 `source` 칸은 더하지 않는다(지금 호출이 컴파일되지 않는다. TASK-2 가 구현과 함께 더한다)
  - `apps/web/lib/site.ts`: `OG_IMAGE_SIZE` 를 더한다. `OG_IMAGE_PATH` 는 바꾸지 않는다(PNG 파일은 TASK-1 이 만든다)
  - `apps/web/components/landing-screen.tsx`·`menu-row-summary.tsx`·`locked-features.tsx`·`page-frame.tsx`: 새 파일. ADR 시그니처 그대로이고 UX Key 가 없는 빈 요소 하나를 돌려준다(`PageFrame` 은 `as` 요소로 children 을 감싼다)
  - `apps/web/components/consent-banner.tsx`: 지금 있는 높이 변수 상수를 `CONSENT_BANNER_HEIGHT_VAR` 이름으로 내보낸다(값 `--consent-banner-h` 그대로). `apps/web/components/screen-hosts.tsx`: `LandingHost` 를 더한다
  - `apps/web/package.json`·`apps/web/package-lock.json`: devDependency `playwright`, 스크립트 `test:acceptance`(값을 바꾼다)·`build:acceptance`·`playwright:install`(context/TASK-0a.md 4절 값 그대로)
  - `apps/web/lib/build-output.test.ts`: 「배포 설정은 `/` 를 /app/ 로 301 이동시키는 규칙을 그대로 가진다」 시험 하나를 지운다. TASK-0c(인프라)가 Hosting 배포 설정에서 그 규칙을 지우면 이 단위 시험이 게이트를 막기 때문이다. 이 task 는 배포 설정 파일을 고치지 않고 이 단위 시험 파일만 고친다. 다른 시험은 그대로 둔다
- 명시적 제외 (non-goals): 화면·이벤트 동작 구현(TASK-1·TASK-2). `apps/web/app/` 아래 페이지·sitemap·llms 와 `apps/web/public/`(TASK-1). 인수 시험·`apps/web/vitest.config.ts`·`apps/web/test/` 아래 파일(QA 소유. TASK-0d). `firebase.json`·`.firebaserc`·`.github/`(인프라 소유. TASK-0c). `ultra.config.json`(Source 루트의 사람 관리 파일. 고치지 않는다). `.tool-versions`(Node 판은 ADR-0002 가 그대로 두기로 했다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 증분 1 화면과 라이브러리 전부(증분 1 인수 시험 TC-menu-cost-ratio-calculator-001~008 green 유지). `trackView` 의 지금 보류 동작과 `lib/analytics.test.ts`. `PricingSource` 를 넓힐 때 `components/pricing/` 과 `screen-hosts.tsx` 의 기존 분기(`limit_reached` 면 한도 안내, 아니면 없음)는 동작이 그대로여야 한다.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: ADR-0002 6절 시그니처와 7절 필수 체크 명령(context/TASK-0a.md 사본), 스텁과 뒤 task 의 구분(같은 문서 2절).

## 4. 검증 기준

- [ ] V1: `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 둘 다 종료 코드 0 이다(CIC-0001·0002, static).
- [ ] V2: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이다. 이 명령은 CI 필수 체크 CIC-0003 과 `ultra.config.json` `gates` 의 단위 시험 줄과 같은 명령이고 인수 시험(`test/acceptance/**`)을 `--exclude` 로 뺀다. 그래서 진입 웨이브 동안 red 인 인수 시험이 필수 체크를 막지 않는다(lite, plan-infra-07, unit).
- [ ] V3: `cd apps/web && npm ci && npx next build` 가 종료 코드 0 이고 `apps/web/out/index.html`·`apps/web/out/app/index.html`·`apps/web/out/pricing/index.html` 이 그대로 생긴다(CIC-0004, static).
- [ ] V4: `apps/web/package.json` 의 `scripts` 에 `test:acceptance`·`build:acceptance`·`playwright:install` 이 context/TASK-0a.md 4절 값 그대로 있고 `devDependencies` 에 `playwright` 가 있으며 `apps/web/package-lock.json` 에 `node_modules/playwright` 항목이 있다(Grep, static).
- [ ] V5: `lib/nav.ts`·`lib/analytics.ts`·`lib/site.ts` 와 새 컴포넌트 넷, `consent-banner.tsx`·`screen-hosts.tsx` 의 export 이름·매개변수·반환 타입이 context/TASK-0a.md 1절 사본과 같다. 다른 것은 같은 문서 2절 표가 뒤 task 로 넘긴 둘(`preregister_submitted` 의 `source`, `OG_IMAGE_PATH`)뿐이다. `LOCKED_SOURCE` 는 `{ history: 'history_locked', print: 'print_locked' }`, `OG_IMAGE_SIZE` 는 `{ width: 1200, height: 630 }` 이다(static).
- [ ] V6: `apps/web/lib/build-output.test.ts` 에 `redirects` 를 단언하는 시험이 없다(Grep 으로 그 파일에서 `redirects` 0건, static).
- [ ] V7: 증분 1 인수 시험이 그대로 green 이다. `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "npm --prefix apps/web run test:acceptance"` 가 종료 코드 0 이고 TC-menu-cost-ratio-calculator-001~008 여덟이 모두 통과한다(이 시점에는 브라우저 시험 파일이 아직 없다, integration·회귀).
- [ ] V8: `git diff --name-only epic/menu-cost-ratio-calculator-i2...HEAD` 결과에 `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(다른 역할 소유 경로를 쓰지 않는다, static).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- lite 경로의 기본은 TASK-0a 가 인수 시험을 함께 쓰는 것이다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/` 와 `apps/web/vitest.config.ts` 를 QA 소유로 둔다(증분 1 S4a findings). 엔지니어 task 가 쓰면 S4b 가 `foreign_owned` 로 막으므로 인수 시험은 TASK-0d 가 쓴다.
- `playwright` 는 브라우저 인수 시험(TASK-0d)과 공유 그림 만들기(TASK-1), 화면 찍기(`web_shot.py`)가 함께 쓴다. `@playwright/test` 러너는 들이지 않는다(ADR-0002: 러너는 vitest 하나).
- 남은 위험: 무인 워커의 패키지 추가(`npm --prefix apps/web install --save-dev playwright`)를 위험 명령 훅이 막을 수 있다. 막히면 값을 지어내지 말고 `needs_human` 으로 멈춘다. 사람이 그 한 줄을 돌려 `package.json`·`package-lock.json` 을 고친 뒤 잇는다.
- 남은 위험: `test:acceptance` 스크립트가 `ACCEPTANCE_BASE_URL` 을 늘 넣는다. 그래서 TASK-0d 뒤에는 이 스크립트를 Hosting 에뮬레이터 없이(`--only firestore`) 돌리면 브라우저 시험이 연결 실패로 red 다. 그때부터는 `--only firestore,hosting` 으로 감싸 돌린다.
