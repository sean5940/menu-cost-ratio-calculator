<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: menu-cost-ratio-calculator
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-menu-cost-ratio-calculator-001, REQ-menu-cost-ratio-calculator-002, REQ-menu-cost-ratio-calculator-003, REQ-menu-cost-ratio-calculator-004, REQ-menu-cost-ratio-calculator-005, REQ-menu-cost-ratio-calculator-006, UX-menu-cost-ratio-calculator-01, UX-menu-cost-ratio-calculator-02]
tested-by: [TC-menu-cost-ratio-calculator-001, TC-menu-cost-ratio-calculator-002, TC-menu-cost-ratio-calculator-003, TC-menu-cost-ratio-calculator-004, TC-menu-cost-ratio-calculator-005]
decided-by: [ADR-0001, UXDR-0001]
input-docs:
  - .planning/epics/menu-cost-ratio-calculator/brief.md
  - .planning/epics/menu-cost-ratio-calculator/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 메뉴 원가·재료 단가표 화면과 계산·저장·붙여넣기·지표 라이브러리

## 1. 목적

메뉴 원가(`/app/`)와 재료 단가표(`/app/ingredients/`) 두 화면과 그 밑의 계산·저장·초안·붙여넣기·이동·지표 라이브러리를 ADR-0001 2절 규칙과 6절 시그니처대로 채운다.

- 연결되는 brief 능력 (Capability): 재료 단가표 저장(REQ-001), 레시피 원가·원가율·마진 계산(REQ-002), 단가 변경 재계산(REQ-003), 거래명세서 붙여넣기(REQ-004), 목표 원가율 초과와 맞춤 판매가(REQ-005), 메뉴 10개 무료 한도의 저장 차단과 입력 보존(REQ-006 의 메뉴 화면 쪽).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사장이 재료와 메뉴를 넣으면 원가·원가율·마진을 보고, 단가를 고치거나 붙여 넣어 갱신하고, 목표를 넘은 메뉴의 맞춤 판매가를 본다. 11번째 메뉴 저장은 막히고 입력이 남은 채 가격 안내 주소로 이동한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/calc.ts`·`format.ts`·`store.ts`·`paste.ts`·`draft.ts`·`nav.ts`·`analytics.ts`(ADR 2절 계산 규칙·입력 규칙·편집 중 입력 보존·붙여넣기·「지표와 동의」 의 보내기 쪽. `setConsent`·보류 이벤트·gtag 스크립트 싣기 포함)
  - `apps/web/lib/calc.test.ts`·`format.test.ts`·`store.test.ts`·`paste.test.ts`·`draft.test.ts`·`analytics.test.ts`(단위 시험, CIC-0003)
  - `apps/web/components/menu-cost-screen.tsx`, `apps/web/components/ingredients-screen.tsx`(과 이 둘만 쓰는 하위 컴포넌트 `apps/web/components/menu-cost/`·`apps/web/components/ingredients/`)
  - `apps/web/app/app/page.tsx`·`apps/web/app/app/ingredients/page.tsx` 의 본문(`useAppNavigator` 를 넘기고 `/app/` 는 열 때마다 `trackView({ name: 'page_view', ... })`). 이 두 파일의 `metadata` 는 TASK-2 가 채운다
  - `apps/web/app/globals.css`(필요하면 DESIGN.md 토큰 보강)
- 명시적 제외 (non-goals): 가격 안내 화면·사전 등록·`firestore.rules`·동의 배너 컴포넌트·레이아웃·SEO 파일(TASK-2). 재료 삭제 확인은 화면 명세대로 만들지만 TC 가 없다. PRD 6절 다음 증분 항목.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `apps/web/test/` 아래 인수 시험과 `apps/web/vitest.config.ts`(QA 소유, TASK-0d. 고치지 않는다), `firebase.json`·`.firebaserc`·`.github/workflows/ci.yml`(인프라 소유, TASK-0c. 고치지 않는다).

## 3. 의존성

- 선행 task: TASK-0m.
- 외부 자원·결정: ADR-0001 2절·6절(context/TASK-1.md 사본), 화면 명세 UX-01·UX-02 와 DESIGN.md(brief 4절), analytics-spec EVT-03·04·05·06.

## 4. 검증 기준

- [ ] V1: 인수 시험 TC-001~005 가 green 이다. 명령 `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance"` 결과에서 `TC-menu-cost-ratio-calculator-001`~`005` 로 시작하는 시험이 모두 통과한다(widget).
- [ ] V2: 단위 시험(`cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`)이 green 이고 다음 값을 단언한다: `costMenu` 카페라테(원두 20g 0%, 우유 200ml 10%, 4500원) → cost 1156·ratio 25.7·margin 3344·overTarget false; 원가 1500·판매가 4500·목표 30 → ratio 33.3·overTarget true·suggestedPrice 5000; 원가 1350·판매가 4500·목표 30 → ratio 30·overTarget false; `formatUnitPrice` 30원/g·2.5원/ml; `saveMenu` 10개 상태의 새 메뉴 → `{ ok: false, reason: 'limit' }` 이고 데이터 그대로, 기존 메뉴 수정은 성공; 로스율 91 → `invalid` 와 화면 명세 오류 문구; `parsePastedTable` 탭·쉼표 갈래와 `buildPreview` 의 머리줄 제외·이름 맞춤·`match: null`(unit).
- [ ] V3: `track` 은 동의가 `accepted` 일 때만 `window.dataLayer` 에 `['event', 이름, 매개변수]` 를 쌓고, `trackView` 는 동의 전이면 한 건만 보류했다가 `setConsent('accepted')` 때 한 번 보내며 `rejected` 면 버린다. 이 셋을 단위 시험이 단언한다(unit).
- [ ] V4: `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npm ci && npx next build` 가 모두 종료 코드 0 이고 `apps/web/out/app/index.html` 본문에 빈 상태 제목 「메뉴 원가율을 계산해 보세요」 가 들어 있다(static).
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. `web_shot.py` 로 `/app/`·`/app/ingredients/` 를 375·1280 폭에서 찍어 두 폭 모두 가로 넘침이 없음을 PR 에 적는다(static).
- [ ] V6: 화면의 모든 Key 요소가 `data-ux-key` 에 brief 4.1·4.2 의 UXKEY 에서 `uxkey:` 를 뗀 값을 단다. 보이는 문구는 화면 명세 3절 문구 그대로다(static).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- REQ-006 은 이 task(저장 차단·초안 보존·가격 안내로 `push`)와 TASK-2(가격 안내의 한도 안내와 닫기)가 나눠 구현한다. 두 화면을 다 보는 TC-006 은 TASK-2 의 `tested-by` 에 둔다.
- `page_view` 는 `/app/` Page 에서 보낸다(TC-002 가 Page 를 렌더한다).
- 남은 위험: 시안 숫자(1,156원 등)를 코드 상수로 옮기지 않는다(DESIGN.md Do's and Don'ts). 단위 시험 안의 기대값은 예외다.
