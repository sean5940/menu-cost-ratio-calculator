<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: active
epic-key: menu-cost-ratio-calculator-i3
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i3/brief.md
related: []
supersedes: null
superseded-by: null
---

# menu-cost-ratio-calculator-i3 — Task Index

## 1. 개요

증분 3 lite spec(AC 7개, 화면 3개)을 ADR-0003(증분 2 잠금 진입 설계를 이번 증분 Key 로 배포하고 동의 배너 여백을 화면 루트 한 곳으로 모은다)과 UXDR-0003 대로 증분 2 코드 위에 구현한다. 진입 웨이브는 Key 상수와 스텁(TASK-0a, 엔지니어), 인수 시험 TC-001~007 과 증분 2 미배포 시험 고쳐 쓰기(TASK-0d, QA)다. 구현은 must AC 넷을 끝내는 잠금 흐름(TASK-1)과 여백·뼈대·넓은 폭·증분 2 발견을 처리하는 통합 흐름(TASK-2) 둘이다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync menu-cost-ratio-calculator-i3     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify menu-cost-ratio-calculator-i3   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0003 6절이 더한 Key 상수와 인터페이스 스텁 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 TC-001~007 작성과 증분 2 미배포 인수 시험 고쳐 쓰기, CIC-0006 명령 글자 그대로 실행 | todo | TASK-0a | 7 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 잠금 버튼 둘과 가격 안내 잠금 진입, 가격 안내·사전 등록 이벤트의 source | todo | TASK-0m | 6 |
| [TASK-2](./TASK-2.md) | 화면 루트 하나의 배너 여백과 바닥 링크 줄, 세 화면의 넓은 폭 두 단, 메뉴 줄 공용화와 검색 유입 판정(통합 흐름) | todo | TASK-0m, TASK-1 | 9 |

## 3. 실행 순서

```
TASK-0a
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

- lite 상한: 게이트를 뺀 task 는 넷(0a·0d·1·2)이다. 구현 task 는 둘이다. 상류 REQ 가 모두 있어 `derived` task 는 없다.
- 인수 시험을 TASK-0d(QA)가 모두 쓰는 까닭: lite 의 기본은 TASK-0a(엔지니어)가 스텁과 인수 시험을 함께 쓰는 것이다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/` 와 `apps/web/vitest.config.ts` 를 QA 소유로 둔다(증분 1·2 S4a). 그래서 증분 1·2 와 같이 테스트 실행 환경 task TASK-0d 가 TC-001~007 을 모두 쓰고 TASK-0b 를 따로 두지 않는다. 테스트 계획이 integration 층을 배정해 TASK-0d 의 존재 조건도 맞는다(plan-qa-05). 자동 TC 가 일곱이라 TASK-0p·0q 로 나누지 않는다.
- TASK-0c 가 없는 까닭: CI(`.github/workflows/ci.yml`, 필수 CIC-0001~0004 와 비필수 CIC-0006)가 이미 있고 ADR-0003 7절이 CI 체크를 더하지도 바꾸지도 않는다. `firebase.json` 도 바꿀 것이 없다. 인프라 소유 파일을 고치는 task 가 없다.
- 진입 웨이브가 한 줄인 까닭: TASK-0d 가 TASK-0a 의 `lib/ux-keys.ts` 를 import 할 수 있고 plan-qa-03 이 인수 시험 task 가 스텁 task 에 기대라고 한다. TASK-0a 는 파일 넷만 건드려 작다.
- 구현 task 가 나란히 서지 않는 까닭: TC-005·006·007 은 소개·메뉴 원가(잠금 묶음)·가격 안내(진입 안내)를 한 시험에서 본다. 여백·뼈대 task 를 잠금 task 와 나란히 두면 그 셋을 혼자 green 으로 만들지 못한다(plan-qa-07, 테스트 계획 N절 「S4a 에 알림」). 그래서 TASK-2 를 모든 구현 task 에 기대는 통합 흐름 task 로 두었다. TASK-0m 뒤 사슬은 둘이다. 셋째 구현 task 로 떼면 lite 상한(구현 1~2)을 넘는다.
- 순서: ADR-0003 N절이 must 인 잠금 흐름(AC-001~004)을 should 인 여백·넘침(AC-005~007)보다 앞에 두라고 했다. 시간 상자 기한에 TASK-2 가 남아도 TASK-1 만으로 잠금 버튼을 배포할 수 있다.
- 영향 파일 겹침: TASK-1 과 TASK-2 가 함께 고치는 곳은 `components/menu-cost-screen.tsx`(TASK-1 이 잠금 묶음을 넣고 TASK-2 가 메뉴 줄 교체와 오른쪽 단 배치)와 `components/pricing/pricing-view.tsx`(TASK-1 이 진입 안내, TASK-2 가 두 단 틀)다. 이 겹침 때문에도 TASK-2 가 TASK-1 뒤에 온다. `lib/analytics.ts` 는 TASK-1 이 `preregister_submitted` 타입 한 줄, TASK-2 가 `isSearchReferrer` 를 고친다. 두 task 가 같이 쓰는 Key 상수는 TASK-0a 가 `lib/ux-keys.ts` 로 미리 만들었다.
- TC 배정: TC-001~004 는 TASK-1, TC-005~007 은 TASK-2 의 `tested-by` 다. 모두 TASK-0d 의 `authors` 다. 증분 1 TC-menu-cost-ratio-calculator-008 은 이미 `source: 'nav'` 를 단언하고 지금 red 라 시험을 고치지 않고 TASK-1 의 `tested-by` 에 두었다(테스트 계획 5절). 다른 에픽 TC ID 를 적은 것은 증분 2 계획과 같은 방식이다. 추적 게이트가 받지 않으면 다음 반복에서 frontmatter 에서 빼고 본문에만 남긴다.
- 증분 2 인수 시험 TC-menu-cost-ratio-calculator-i2-003·004·005·007·008: TASK-0d 가 이번 증분 TC 로 고쳐 쓰고 옛 파일을 지운다(ADR-0003 2절, 테스트 계획 4절). 남기면 배포되지 않은 `_i2` 잠금 Key 를 찾아 영영 fail 이다.
- 웹 venture 기본 task 셋: SEO 파일(sitemap·robots·llms·메타)과 바닥 법적 링크는 증분 1·2 에서 이미 들어왔다. 따로 세우지 않고 TASK-2 V5(seo_static 0건, `legal_link_missing` 포함)로 다시 확인한다. 지표 이벤트는 TASK-1(잠금·가격 안내 쪽 이벤트 여섯)에 묶었다. 동의 배너는 이미 있고 TASK-2 가 여백만 고친다.
- ADR-0003 2절 「CI job 명령을 글자 그대로 돌려 보기」: TASK-0d V1 이 CIC-0006 본 명령을 글자 그대로 돌린다. 앞 단계는 환경값 접두 조각이 허용 목록에 걸려 같은 값을 품은 패키지 스크립트(`playwright:install`·`build:acceptance`)로 돌리고 V3 에서 대조한다(plan-qa-12).

### 드레인 설정(`ultra.config.json`)

- 작업 디렉토리 루트의 `ultra.config.json` 은 Source 루트 파일로 이어진 심볼릭 링크다. 있으므로 고치지 않았고, 이 세션은 링크 밖이라 내용을 읽지 못했다. 입력 사본에 `settings/local-gates.json` 도 없다. `gates` 는 ADR-0003 7절이 옮겨 적은 넷(`cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, 인수 시험을 뺀 단위 시험 명령, `cd apps/web && npm ci && npx next build`)이라고 보고 task V 를 썼다. 운영 빌드 줄은 `release.json` 의 `build.command` 와 같다.
- 확인 요청(사람·허브 세션): ADR-0003 N절은 `gates` 와 `tc_runners` 를 ADR-0002 N절 그대로 두라고 했다. 증분 2 INDEX N절이 요청한 `tc_runners` 맞춤(`wrap` 을 `--only firestore,hosting` 으로, `prepare` 에 `playwright:install`·`build:acceptance`)과 `allowlist`(`Bash(npm --prefix apps/web run:*)`, `Bash(npm --prefix apps/web ci:*)`, `Bash(npx playwright install:*)`, `Bash(npx firebase-tools emulators:exec:*)`), `web_preview` 가 실제로 들어갔는지 본다. 빠졌으면 브라우저 TC(TC-005·006·007)가 Hosting 에뮬레이터 없이 돌아 task 검증과 S5 가 막힌다.
- 이 계획의 V 명령이 쓰는 접두: `npm ci`, `npm --prefix apps/web ci`·`run`, `npx firebase-tools emulators:exec`, `cd apps/web && npx eslint`·`npx tsc`·`npx vitest run`·`npm ci`, `python3 ~/.ai-config/scripts/sdlc/seo_static.py`, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py`, `python3 ~/.ai-config/scripts/ultra/web_shot.py`, `git diff`. 허용 목록이 이 접두를 받지 않으면 단계 루프 게이트 `ultra_config_check` 가 경고로 알린다.

### 열린 점

- 확인 요청(사람): Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 를 넣어야 S4b 앵커(anchored-by) 판정이 인수 시험을 찾는다(테스트 계획 4절·N절, 증분 1·2 에서도 같은 요청). S4a 세션은 Product 에 쓰지 못한다.
- 소유 경로: `owns` glob 을 이 세션은 읽지 못한다(입력 사본에 `pipeline.yaml` 이 없다). 증분 1·2 S4a 와 같이 `apps/web/test/acceptance/`·`apps/web/vitest.config.ts` 는 QA, `firebase.json`·`.firebaserc`·`.github/` 는 인프라, 그 밖의 `apps/web/` 아래(단위 시험 `lib/*.test.ts`·`components/*.test.tsx` 포함)는 엔지니어로 보고 나눴다.
- 화면 시안 PNG 는 Source 에 없다(brief 3절은 blob 목록만 싣는다). 구현 워커는 brief 4절의 화면 명세·UXDR·DESIGN.md 글과 맥락 사본의 폭 규칙으로 배치를 맞춘다. 시안과 나란히 보는 일은 S5 화면 검토 몫이다.
- UXDR-0002 N절 「상류 확인 요청」(주 색을 다시 고를지)은 열린 채다. UXDR-0003 N절대로 이번 증분에서 다시 고르지 않는다고 보고 계획했다.
