<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: menu-cost-ratio-calculator-i3
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0003]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i3/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0003 6절이 더한 Key 상수와 인터페이스 스텁

## 1. 목적

ADR-0003 6절이 새로 더한 심볼의 자리를 만든다. 이번 증분 UX Key 상수 파일(`lib/ux-keys.ts`)을 값까지 쓰고, `footerOperatorKey` 와 `MenuRowSummary` 의 새 선택 인자를 시그니처만 세운다. 두 구현 task(TASK-1·TASK-2)가 같은 상수 파일을 import 만 하고 고치지 않게 하려는 것이다. 인수 시험은 QA 소유 경로라 이 task 가 쓰지 않고 TASK-0d(QA)가 쓴다(INDEX N절).

- 연결되는 brief 능력 (Capability): 진입 웨이브. 뒤 구현 task 가 시그니처를 채우기만 하면 된다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 바뀌지 않는다. 게이트 넷이 그대로 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/ux-keys.ts`(새 파일): `UX_I3` 를 context/TASK-0a.md 1절 시그니처의 값 그대로 쓴다(리터럴 타입이 보이게 `as const`).
  - `apps/web/lib/ux-keys.test.ts`(새 파일): `UX_I3` 의 아홉 값이 context/TASK-0a.md 3절 레지스트리 값(`uxkey:` 를 뗀 값)과 같은지 단언한다.
  - `apps/web/components/site-footer.tsx`: `footerOperatorKey(pathname: string): string | undefined` 를 내보낸다. 스텁이라 늘 `undefined` 다. `SiteFooter` 의 렌더는 바꾸지 않는다.
  - `apps/web/components/menu-row-summary.tsx`: props 타입에 선택 인자 `keys?: { row?: string; name?: string; price?: string; ratio?: string; cost?: string; margin?: string }` 와 `overTarget?: boolean` 을 더한다. 렌더는 바꾸지 않는다.
- 명시적 제외 (non-goals): 잠금 버튼·가격 안내·이벤트 구현(TASK-1). 배너 여백·페이지 뼈대·검색 유입 판정·메뉴 줄 교체(TASK-2). 인수 시험·`apps/web/vitest.config.ts`·`apps/web/test/` 아래 파일(QA 소유, TASK-0d). `firebase.json`·`.firebaserc`·`.github/`(인프라 소유). `ultra.config.json`(Source 루트의 사람 관리 파일).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 소개 화면이 쓰는 `MenuRowSummary` 렌더(증분 2 TC-menu-cost-ratio-calculator-i2-002 green 유지). `SiteFooter` 의 지금 렌더(`components/site-footer.test.tsx` green 유지).

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: ADR-0003 6절 시그니처와 7절 명령, UX Key 레지스트리(context/TASK-0a.md 1·3·4절).

## 4. 검증 기준

- [ ] V1: `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 둘 다 종료 코드 0 이다(CIC-0001·0002, static).
- [ ] V2: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json` 가 종료 코드 0 이고 `lib/ux-keys.test.ts` 가 그 실행에 들어 통과한다. 이 명령은 CIC-0003·`gates` 의 단위 시험 줄과 같고 `--exclude` 로 인수 시험을 뺀다. 그래서 진입 웨이브 동안 red 인 인수 시험이 필수 체크를 막지 않는다(lite, plan-infra-07, unit).
- [ ] V3: `cd apps/web && npm ci && npx next build` 가 종료 코드 0 이다(CIC-0004, static).
- [ ] V4: `lib/ux-keys.ts`·`site-footer.tsx`·`menu-row-summary.tsx` 의 export 이름·매개변수·반환 타입이 context/TASK-0a.md 1절 사본과 같다. `UX_I3` 의 키는 아홉이고 값이 같은 문서 3절 레지스트리와 글자 그대로 같다(static).
- [ ] V5: `git diff --name-only epic/menu-cost-ratio-calculator-i3...HEAD` 결과가 위 2절의 네 파일뿐이다. `apps/web/test/`·`apps/web/vitest.config.ts`·`firebase.json`·`.firebaserc`·`.github/` 아래 경로가 없다(static).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`
- lite 경로의 기본은 TASK-0a 가 인수 시험을 함께 쓰는 것이다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/` 와 `apps/web/vitest.config.ts` 를 QA 소유로 둔다(증분 1·2 S4a). 엔지니어 task 가 쓰면 S4b 가 `foreign_owned` 로 막는다. 그래서 인수 시험은 TASK-0d 가 쓴다.
- 스텁 함수의 쓰지 않는 매개변수는 지금 저장소 관례대로 `// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다` 한 줄로 둔다.
