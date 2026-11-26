<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: active
epic-key: menu-cost-ratio-calculator-i2
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# menu-cost-ratio-calculator-i2 — Task Index

## 1. 개요

증분 2 lite spec(AC 8개, 화면 3개)을 ADR-0002(첫 주소를 정적 소개 페이지로, 잠금 버튼은 기존 `/pricing/?source=` 진입으로, 레이아웃 AC 는 Hosting 에뮬레이터 + Chromium 인수 시험으로)와 UXDR-0002(소개 화면 구성, 잠금 버튼 한 벌, 넓은 폭 두 단, 동의 배너 여백)대로 증분 1 코드 위에 구현한다. 진입 웨이브는 스텁과 인수 시험용 스크립트(TASK-0a, 엔지니어), CI job CIC-0006 과 `firebase.json`(TASK-0c, 인프라), 브라우저 시험 환경과 인수 시험 TC-001~009(TASK-0d, QA)다. 구현은 소개 화면과 공통 바탕(TASK-1), 잠금 버튼·가격 안내 진입·넓은 폭 배치의 통합 흐름(TASK-2) 둘이다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync menu-cost-ratio-calculator-i2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify menu-cost-ratio-calculator-i2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0002 6절 인터페이스 스텁과 인수 시험용 스크립트·playwright 의존성 | todo | _N/A_ | 8 |
| [TASK-0c](./TASK-0c.md) | CI 인수 시험 job(CIC-0006)과 firebase.json 의 첫 주소 이동 삭제·Hosting 에뮬레이터 포트 | todo | TASK-0a | 8 |
| [TASK-0d](./TASK-0d.md) | 브라우저 시험 실행 환경(Chromium·Hosting 에뮬레이터)과 인수 시험 TC-001~009, 증분 1 TC-008 단언 수정 | todo | TASK-0a, TASK-0c | 8 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 소개 화면(/)과 검색·공유 머리 정보, 화면 이벤트 보류 규칙, 안쪽 틀과 동의 배너 여백 | todo | TASK-0m | 9 |
| [TASK-2](./TASK-2.md) | 잠금 버튼과 가격 안내 잠금 진입, 사전 등록 이벤트의 source, 세 화면의 넓은 폭 두 단(통합 흐름) | todo | TASK-0m, TASK-1 | 9 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0c
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
```

## N. Notes

### 구성 판단

- lite 상한: 게이트를 뺀 task 는 다섯(0a·0c·0d·1·2)이다. 인프라 소유 파일과 QA 소유 시험을 각 역할 task 로 둬야 해서 구현 task 는 둘만 남는다. 웹 venture 기본 task 셋(SEO 파일·지표 이벤트와 동의 배너·바닥 법적 링크)은 따로 세우지 않고 TASK-1(SEO 파일, 소개 화면 바닥 링크, 소개 쪽 이벤트, 동의 배너)과 TASK-2(잠금·가격 안내 쪽 이벤트)에 묶었다. 상류 REQ 가 있어(REQ-006·007) `derived` task 는 없다.
- 인수 시험을 TASK-0d(QA)가 모두 쓰는 까닭: lite 의 기본은 TASK-0a(엔지니어)가 스텁과 인수 시험을 함께 쓰는 것이다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/` 와 `apps/web/vitest.config.ts` 를 QA 소유로 둔다(증분 1 S4a findings `task_owns_check`, 증분 1 INDEX N절). 그래서 증분 1 과 같이 시험 실행 환경 task TASK-0d 가 브라우저 도우미와 TC-001~009 를 모두 쓰고 TASK-0b 를 따로 두지 않는다. 테스트 계획이 integration 층을 배정해 TASK-0d 의 존재 조건도 맞는다(plan-qa-05). 자동 TC 가 아홉이라 TASK-0p·0q 로 나누지 않는다.
- CI 가 이미 있는데 TASK-0c 를 둔 까닭: ADR-0002 가 `.github/workflows/ci.yml`(CIC-0006 job 추가, artifact 이름 변경)과 `firebase.json`(`/` 이동 삭제, Hosting 에뮬레이터 포트)을 고치게 했고 둘 다 `owns.infra.source` 다. 엔지니어 task 가 고치면 `foreign_owned` 로 막힌다. 그래서 인프라 task 로 두었고 번호는 진입 웨이브로 세는 TASK-0c 를 썼다.
- 진입 웨이브가 한 줄로 이어지는 까닭: `apps/web/lib/build-output.test.ts`(엔지니어 소유 단위 시험)가 `firebase.json` 의 301 규칙을 단언한다. TASK-0a 가 그 시험을 먼저 지워야 TASK-0c 의 게이트가 green 이다. TASK-0d 의 red-first 확인은 Hosting 에뮬레이터(포트 5005)와 `/` 이동 삭제가 있어야 연결 오류가 아닌 단언으로 red 가 되므로 TASK-0c 에 기댄다. 셋 모두 작다.
- 구현 task 가 나란히 서지 않는 까닭: TC-007(세 화면 가로 넘침)과 TC-008(세 화면 배너 겹침)이 소개·메뉴 원가(잠금 묶음)·가격 안내(진입 안내)를 한 시험에서 본다. 소개 화면 task 와 잠금 버튼 task 를 나란히 두면 어느 쪽도 그 TC 를 혼자 green 으로 만들지 못한다(plan-qa-07). 셋째 구현 task 로 떼면 lite 상한을 넘는다. 그래서 TASK-2 를 TASK-1 뒤의 통합 흐름 task 로 두었다. TASK-0m 뒤 사슬 길이는 둘이다. TASK-1 이 `lib/analytics.ts`·`PageFrame`·동의 배너·`globals.css` 를, TASK-2 가 `lib/nav.ts`·메뉴 원가·가격 안내·`app-shell` 을 맡아 영향 파일이 겹치는 곳은 `lib/analytics.ts` 의 타입 한 줄뿐이다.
- TC 배정: TC-001·002·006·009 는 소개 화면·머리 정보·동의 배너만으로 green 이 되어 TASK-1 에, TC-003·004·005·007·008 은 TASK-2 에 두었다. TC-004 는 잠금 버튼과 가격 안내를 함께 봐서 둘을 TASK-2 한 task 에 묶었다(테스트 계획 N절).
- 증분 1 TC-menu-cost-ratio-calculator-008: 테스트 계획 5절과 ADR-0002 2절이 그 시험의 단언을 `{ plan: 'yearly', source: 'nav' }` 로 고치라고 했다. 시험은 QA 소유라 TASK-0d 가 진입 웨이브에서 고치고(`authors`), `PricingScreen` 을 고치는 TASK-2 가 green 으로 되돌린다(`tested-by`). 그 사이(TASK-0d 머지부터 TASK-2 까지) 이 시험은 red 다. 필수 체크와 `gates` 는 인수 시험을 빼므로 막히지 않는다. 다른 에픽의 TC ID 를 이 에픽 task 의 `authors`·`tested-by` 에 적은 것은 sdlc-plan 의 「기존 인수 시험의 글을 고치는 QA task」 규칙을 따른 것이다. 추적 게이트가 다른 에픽 ID 를 받지 않으면 다음 반복에서 frontmatter 에서 빼고 본문에만 남긴다.
- `test:acceptance`·`build:acceptance`·`playwright:install` 스크립트: ADR 7절 CIC-0006 명령은 환경값 접두를 담는다. task V 는 접두 없는 명령만 써야 해서(plan-qa-12) 환경값을 `apps/web/package.json` 스크립트 안에 두었다(TASK-0a). CI workflow 에는 ADR 명령을 글자 그대로 적는다(TASK-0c).

### 드레인 설정(`ultra.config.json`)

- 작업 디렉토리 루트의 `ultra.config.json` 은 Source 루트 파일로 이어진 심볼릭 링크다. 있으므로 고치지 않았고, 이 세션은 링크 밖이라 내용을 읽지도 못했다. `gates` 는 ADR-0002 7절이 옮겨 적은 넷(`cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, 인수 시험을 뺀 단위 시험 명령, `cd apps/web && npm ci && npx next build`)이라고 보고 task V 를 썼다. 줄 순서는 모른다.
- 확인 요청(사람·허브 세션): ADR-0002 N절 「로컬 게이트 맞춤」 이 이 파일을 아래처럼 맞추라고 했다. S4a 세션과 TASK-0c 는 이 파일을 고치지 못한다. 맞추지 않으면 브라우저 TC(TC-001·006·007·008)가 Hosting 에뮬레이터 없이 돌아 task 검증과 S5 가 막힌다.
  - `tc_runners` 의 `wrap`: `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator`(지금은 `--only firestore` 일 것이다).
  - `tc_runners` 의 `prepare`: 루트 `npm ci`, `npm --prefix apps/web ci`, `npm --prefix apps/web run playwright:install`, `npm --prefix apps/web run build:acceptance`(Chromium 내려받기와 `SDLC_SITE_URL=http://127.0.0.1:5005`·`PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 빌드. 환경값은 스크립트 안에 있다).
  - 감싸는 시험 명령: `npm --prefix apps/web run test:acceptance --`(증분 1 과 같은 명령. 스크립트가 `PREREGISTER_EMULATOR_HOST`·`ACCEPTANCE_BASE_URL` 을 품는다).
  - `allowlist`: `Bash(npm --prefix apps/web run:*)`, `Bash(npm --prefix apps/web ci:*)`, `Bash(npx playwright install:*)`, TASK-0a 의 패키지 추가용 `Bash(npm --prefix apps/web install:*)`. `Bash(npx firebase-tools emulators:exec:*)` 는 이미 있다고 ADR 이 적었다.
  - `web_preview`: 화면 찍기(TASK-1 V8, TASK-2 V7)가 쓴다. 없으면 `{"command": ["npm", "--prefix", "apps/web", "run", "dev", "--", "--port", "{port}"]}` 를 둔다.
- `gates` 의 운영 빌드 줄이 단위 시험 줄보다 뒤에 있으면 새 worktree 의 첫 게이트에서는 `lib/build-output.test.ts` 가 건너뛰어진다(`out/` 이 없을 때 건너뛴다). 빌드 줄을 첫 줄로 두면 그 시험이 늘 돈다. 순서를 바꿀지는 위 확인 요청과 함께 본다.

### 열린 점

- 확인 요청(사람): Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 를 넣어야 S4b 앵커(anchored-by) 판정이 인수 시험을 찾는다(테스트 계획 4절·N절, ADR-0002 N절). S4a 세션은 Product 에 쓰지 못한다.
- 소유 경로: `owns` glob 을 이 세션은 읽지 못한다(입력 사본에 `pipeline.yaml` 이 없다). 증분 1 S4a findings 가 알린 경로(`apps/web/test/acceptance/`·`apps/web/vitest.config.ts` 는 QA, `firebase.json`·`.firebaserc` 는 인프라)와 증분 1 에서 `.github/workflows/ci.yml` 을 인프라 task 가 쓴 것을 따랐다. `apps/web/lib/*.test.ts`·`apps/web/components/*.test.tsx`(단위 시험)와 `apps/web/package.json`·`apps/web/public/`·`apps/web/scripts/` 는 증분 1 에서 엔지니어 task 가 썼거나 지적되지 않아 엔지니어 task 에 두었다. `apps/web/scripts/` 는 새 디렉토리라 게이트 `task_owns_check` 가 다르게 보면 다음 반복에서 옮긴다.
- 화면 시안 PNG 는 Source 에 없다(brief 3절은 blob 목록만 싣는다). 구현 워커는 brief 4절의 화면 명세·UXDR·DESIGN.md 글과 맥락 사본의 폭 규칙으로 배치를 맞춘다. 시안과 나란히 보는 일은 S5 화면 검토 몫이다.
- 증분 1 ADR-0001 의 「`/` 는 페이지를 두지 않고」 문장과 증분 1 S6 보정(`app/page.tsx` 가 `/app/` 을 다시 내보냄)은 ADR-0002 가 대체한다. TASK-1 이 `app/page.tsx` 를 소개 페이지로 바꾸고 `lib/build-output.test.ts` 의 옛 단언을 고친다.
- UXDR-0002 N절 「상류 확인 요청」(주 색을 다시 고를지)은 열린 채 S3 가 승인됐다. 문서의 선택 (가) 「지금 색을 그대로 둔다」 로 계획했다. 다른 답이면 DESIGN.md 와 시안이 바뀌어 S3 가 다시 돌고 이 계획의 TASK-1 색 토큰 항목도 다시 본다.
