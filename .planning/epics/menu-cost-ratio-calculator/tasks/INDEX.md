<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: active
epic-key: menu-cost-ratio-calculator
input-docs:
  - .planning/epics/menu-cost-ratio-calculator/brief.md
related: []
supersedes: null
superseded-by: null
---

# menu-cost-ratio-calculator — Task Index

## 1. 개요

lite spec(AC 8개, 화면 3개)을 ADR-0001(Next.js 정적 내보내기 + Firebase Hosting, 가게 데이터는 브라우저 저장소, 사전 등록만 Firestore)과 UXDR-0001(목록 줄 펼침 편집, 탭 둘, 가격 안내 쌓기)대로 구현한다. 진입 웨이브는 앱 뼈대와 스텁(TASK-0a, 엔지니어), CI 골격과 Firebase 설정(TASK-0c, 인프라), 시험 실행 환경과 인수 시험 TC-001~008(TASK-0d, QA)이다. 구현은 메뉴 원가·재료 단가표(TASK-1)와 가격 안내·사전 등록·동의·SEO·법적 링크의 통합 흐름(TASK-2) 둘이다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync menu-cost-ratio-calculator     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify menu-cost-ratio-calculator   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | Next.js 앱 뼈대와 ADR 6절 인터페이스 스텁 | todo | _N/A_ | 7 |
| [TASK-0c](./TASK-0c.md) | CI 골격 workflow(CIC-0001~0005)와 Firebase 설정(firebase.json·.firebaserc) | todo | TASK-0a | 7 |
| [TASK-0d](./TASK-0d.md) | 시험 실행 환경(vitest·Firestore 에뮬레이터)과 인수 시험 TC-001~008 | todo | TASK-0a, TASK-0c | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 메뉴 원가·재료 단가표 화면과 계산·저장·붙여넣기·지표 라이브러리 | todo | TASK-0m | 6 |
| [TASK-2](./TASK-2.md) | 가격 안내·사전 등록, 동의 배너, SEO 파일, 바닥 법적 링크(통합 흐름) | todo | TASK-0m, TASK-1 | 7 |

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

- lite 상한: 게이트를 뺀 task 는 다섯(0a·0c·0d·1·2)이다. 저장소에 CI 가 없어 TASK-0c 가, 테스트 계획이 integration 층(TC-008)을 배정해 TASK-0d 가 필요하므로 구현 task 는 둘만 남는다. 웹 venture 기본 task 셋(SEO 파일·지표 이벤트와 동의 배너·바닥 법적 링크)은 TASK-2 에 묶었고 지표 보내기 라이브러리는 TASK-1 이 채운다.
- 인수 시험을 TASK-0d(QA)가 모두 쓰는 까닭: lite 의 기본은 TASK-0a(엔지니어)가 스텁과 인수 시험을 함께 쓰는 것이다. 그러나 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 인수 시험(`apps/web/test/acceptance/`)과 `apps/web/vitest.config.ts` 를 QA 소유로 둔다(S4a 1회차 findings, `task_owns_check`). 엔지니어 task 가 쓰면 S4b 가 `foreign_owned` 로 막으므로 시험 실행 환경 task TASK-0d 가 vitest 설정·공통 준비·에뮬레이터 도우미와 TC-001~008 을 모두 쓴다. TASK-0b 를 따로 두지 않아 lite 상한 다섯을 지킨다. TASK-0d 는 QA 소유이고 스텁 task TASK-0a 에 기대며 red-first 를 V 로 둔다(plan-qa-03·04). 자동 TC 가 여덟이라 TASK-0p·0q 로 나누지 않는다.
- 시험 의존성(vitest·@vitejs/plugin-react·jsdom·@testing-library 셋)과 `test:acceptance` 스크립트는 `apps/web/package.json` 이 엔지니어 몫이라 TASK-0a 가 넣는다. TASK-0d 는 package.json 을 고치지 않는다.
- `firebase.json`·`.firebaserc` 는 `owns.infra.source` 라 TASK-0c(인프라)가 CI workflow 와 함께 만든다. Hosting 절(`site`·`public`·`/` → `/app/` 301·`trailingSlash`)까지 ADR 2절·N절과 release.json 으로 값이 정해져 있어 진입 웨이브에서 한 번에 쓴다. TASK-2 는 두 파일을 고치지 않는다.
- 진입 웨이브가 한 줄로 이어지는 까닭: TASK-0c 는 드레인 게이트가 `cd apps/web && npm ci` 로 시작해 `apps/web` 가 있어야 하므로 TASK-0a 에 기댄다. TASK-0d 의 red-first 확인은 `emulators:exec` 로 돌고 그 명령은 `firebase.json` 이 있어야 뜨므로 TASK-0c 에 기댄다. 셋 모두 작아 사슬이 길어도 시간이 크게 늘지 않는다.
- 구현 task 가 나란히 서지 않는 까닭: TC-006(11번째 메뉴 → 가격 안내 → 닫고 돌아오기)과 TC-007(「유료 기능」 링크 → 가격 안내 + 동의 배너)이 메뉴 원가 화면과 가격 안내 화면을 한 시험에서 함께 본다. 두 task 를 나란히 두면 어느 task 도 그 TC 를 혼자 green 으로 만들지 못한다(plan-qa-07). 그래서 TASK-2 를 TASK-1 뒤의 통합 흐름 task 로 두었다. TASK-0m 뒤 사슬 길이는 둘이다.

### 드레인 설정(`ultra.config.json`)

- 1회차 세션이 작업 디렉토리 루트에 썼고 이번 반복은 고치지 않았다(있으면 읽기만 한다). `gates` 는 ADR 7절 필수 job 명령과 N절 로컬 게이트 명령이고 마지막 줄은 `release.json` 의 `build.command` 그대로다. 인수 시험은 빠져 있다.
- `test_report` 는 넣지 않았다. 그 키는 Flutter json 리포트 전용이다(sdlc-plan 처리 절차 3). vitest json 리포트는 단위 시험 명령이 그대로 쓴다.
- `tc_runners` 는 `scripts/sdlc/task_checks.py` 의 키 설명을 S4a 세션이 읽지 못해(입력 사본에 없다) 등록부 3절과 ADR 7절 CIC-0005 로 짐작해 적었다. 루트 `npm ci` 를 `prepare`, `emulators:exec` 를 `wrap`, `cwd` 는 저장소 루트, 시험 명령은 `npm --prefix apps/web run test:acceptance --`(스크립트는 TASK-0a 가 만든다)다. 키 이름이나 모양이 다르면 `ultra_config_check` 나 첫 task 검증에서 드러난다.
- `format` 은 비웠다. 승인된 설계에 포매터가 없다.

### 열린 점

- 확인 요청(사람): Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 를 넣어야 S4b 앵커(anchored-by) 판정이 인수 시험을 찾는다(테스트 계획 4절·N절). S4a 세션은 Product 에 쓰지 못한다.
- 상류 확인 요청 [S3]: ADR 2절은 `/` 페이지를 두지 않고 `firebase.json` 으로 `/app/` 에 301 이동한다. 그래서 정적 내보내기에 `out/index.html` 이 없고 S6 의 seo_static 이 index.html 기준 코드 여섯(`title_missing`·`description_missing`·`og_missing`·`jsonld_missing`·`static_text_empty`·`legal_link_missing`)을 낸다. 선택지: (가) `/` 에 `/app/` 과 같은 내용의 정적 페이지를 빌드하되 canonical 을 `/app/` 로 두고 Hosting 301 은 그대로 둔다(Hosting 은 리다이렉트를 정적 파일보다 먼저 처리해 사용자는 계속 이동된다), (나) S6 가 리다이렉트 대상 페이지를 index 대신 보게 한다. 답이 정해질 때까지 TASK-2 V4 는 이 여섯을 남은 코드로 허용한다.
- 상류 확인 요청 [S3]: ADR N절 「상류 확인 요청」 의 FAQPage 질문(화면에 자주 묻는 질문을 더할지, `release.seo_faq` 를 false 로 둘지)이 열린 채 S3 가 승인됐다. TASK-2 는 FAQPage 를 만들지 않고 V4 가 `faq_missing` 을 남은 코드로 허용한다. (가) 로 답하면 화면 명세가 바뀌므로 S3 가 다시 돌고 이 계획도 다시 돈다.
- 소유 경로: `owns` glob 을 이 세션은 읽지 못한다. 1회차 findings 가 알린 다섯 경로(`apps/web/test/acceptance/`·`apps/web/vitest.config.ts` 는 QA, `firebase.json`·`.firebaserc` 는 인프라)를 각 역할 task 로 옮겼다. 1회차 계획의 `apps/web/test/setup.ts` 는 지적되지 않아 QA 소유인지 알 수 없다. 그래서 공통 준비와 시험 도우미는 QA 소유로 확인된 `apps/web/test/acceptance/support/` 아래에 둔다. 루트 `package.json`·`firestore.rules`·`.tool-versions`·`.gitignore` 는 지적되지 않아 엔지니어 task 에 남겼다.
