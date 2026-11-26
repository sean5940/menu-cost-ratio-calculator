<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: draft
epic-key: menu-cost-ratio-calculator-i3
task-id: TASK-0a
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i3/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i3/tasks/TASK-0a.md
  - .planning/epics/menu-cost-ratio-calculator-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0003 6절이 더한 Key 상수와 인터페이스 스텁

## 판정 요약

- 만드는 것: 증분 3 UX Key 상수 파일 `lib/ux-keys.ts` 를 값까지 쓰고 단위 시험을 붙인다. `footerOperatorKey` 를 늘 `undefined` 를 돌려주는 스텁으로 내보낸다. `MenuRowSummary` props 에 선택 인자 `keys`·`overTarget` 를 더한다. 렌더는 둘 다 그대로다. UI task 가 아니다.
- 지금 판정할 것: task V·brief·context 와 다르게 가는 결정은 없다. 하나만 눈으로 본다. V5 는 바뀐 파일이 네 코드 파일뿐이라고 적지만 이 구현 문서도 브랜치에 들어간다(A4).
- 남은 위험: 없음. 상수와 선택 인자만 더해 기존 호출자가 컴파일·렌더 그대로다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 task·context·brief 셋이다. 시그니처와 Key 값이 context 1·3절에 글자로 있다.
- A2: `UX_I3` 는 객체 리터럴에 `as const` 를 붙여 쓴다. 추론 타입이 context 1절의 리터럴 타입 객체와 같다.
- A3: 스텁 `footerOperatorKey` 의 쓰지 않는 매개변수는 task N절이 적은 eslint-disable 한 줄로 가린다. `SiteFooter` 는 아직 이 함수를 부르지 않는다.
- A4: 구현 문서 `.planning/epics/menu-cost-ratio-calculator-i3/impl/TASK-0a.md` 는 하네스 출력 계약이라 함께 커밋한다. V5 의 "네 파일뿐" 은 코드 경로를 뜻한다고 읽었다. 증분 2 TASK-0a 도 같은 꼴로 구현 문서를 커밋했다. 금지 경로(`apps/web/test/`·`vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/`)는 0건이다.
- A5: 바꿀 파일이 넷(시험 포함)이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 썼다. 시험 파일은 상수 파일의 짝이라 실질 변경은 셋으로 셌다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/ux-keys.ts` | 신규 | `UX_I3` 상수 아홉 | read |
| `apps/web/lib/ux-keys.test.ts` | 신규 | 아홉 값이 레지스트리와 같은지 단언 | read |
| `apps/web/components/site-footer.tsx` | 수정 | `footerOperatorKey` 스텁 export | read |
| `apps/web/components/menu-row-summary.tsx` | 수정 | props 에 `keys?`·`overTarget?` 추가 | read |

**손대지 말 것**: `apps/web/test/`, `apps/web/vitest.config.ts`, `firebase.json`, `.firebaserc`, `.github/`, `ultra.config.json`, `SiteFooter`·`MenuRowSummary` 렌더.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | Key 상수와 두 시그니처 스텁 | 2절 네 파일 + 이 문서 | 게이트 래퍼 한 번(next build·eslint·tsc·vitest 단위) |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 래퍼의 eslint·tsc 가 종료 코드 0 | eslint·tsc 종료 코드 0 |
| V2 | 1 | unit | 래퍼의 vitest 단위가 종료 코드 0 이고 `lib/ux-keys.test.ts` 두 시험이 리포트에 passed 로 있다 | 리포트 JSON 의 두 시험 status |
| V3 | 1 | static | 래퍼의 `npm ci && npx next build` 종료 코드 0 | 빌드 통과 |
| V4 | 1 | static | 세 파일 선언문을 context 1절과 대조. `UX_I3` 키 아홉과 값은 시험이 레지스트리 문자열과 대조 | export 이름·매개변수·반환 타입 |
| V5 | 1 | static | `git diff --name-only origin/epic/menu-cost-ratio-calculator-i3...HEAD` | 네 코드 파일과 이 문서뿐(A4) |

## 5. 리스크·트레이드오프

- 리스크: `MenuRowSummary` 타입에 선택 인자만 더해 소개 화면 호출자는 그대로 컴파일된다. tsc 전체 통과로 확인했다. graphify 는 이 세션에서 MCP 연결이 끊겨 쓰지 못했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 래퍼 eslint·tsc 통과<br>V2 충족 · unit 래퍼 vitest 단위 통과, 리포트에 `lib/ux-keys.test.ts` 두 시험 passed<br>V3 충족 · static 래퍼 `npm ci && npx next build` 통과<br>V4 충족 · static 선언문 대조(`UX_I3` 아홉 키, `footerOperatorKey(pathname: string): string \| undefined`, `keys?`·`overTarget?` 모양)<br>V5 충족 · static 바뀐 경로가 네 코드 파일과 이 문서뿐, 금지 경로 0건 | skip: MCP 연결 끊김. 새 export 와 선택 인자만 더해 기존 호출자 영향은 tsc 로 확인 | `locked_note` 값을 `locked_notes` 로 잠깐 바꾸자 `--only apps/web/lib/ux-keys.test.ts` 가 red(2건 실패)였고 Edit 로 되돌렸다 | - 테스트: apps/web/lib/ux-keys.test.ts ← V2·V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 상수 값을 고정하는 단언이다<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 뒤 task 인계: `footerOperatorKey` 구현과 `SiteFooter` 연결, `MenuRowSummary` 의 `keys`·`overTarget` 그리기(TASK-2). `UX_I3` 는 두 구현 task 가 import 만 한다.
