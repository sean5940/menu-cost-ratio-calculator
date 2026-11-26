<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: draft
epic-key: menu-cost-ratio-calculator-i3
task-id: TASK-1
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i3/brief.md
  - .planning/epics/menu-cost-ratio-calculator-i3/tasks/TASK-1.md
  - .planning/epics/menu-cost-ratio-calculator-i3/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 잠금 버튼 둘과 가격 안내 잠금 진입, 가격 안내·사전 등록 이벤트의 source

## 판정 요약

- 만드는 것: 메뉴가 하나 이상인 메뉴 원가 화면 「메뉴 추가」 아래에 잠금 버튼 묶음(단가 변동 이력·인쇄용 원가표)을 그린다. 누르면 `locked_feature_clicked` 를 보내고 그 기능의 `source` 로 가격 안내를 연다. 가격 안내는 잠금 `source` 일 때 한도 안내 자리에 진입 안내를 그리고 `locked_pricing_viewed` 를 더 보낸다. 사전 등록 성공 이벤트에 `source` 를 싣고 잠금일 때 `locked_preregister_submitted` 를 더 보낸다. 화면을 바꾸는 UI task 다.
- 지금 판정할 것: task V·brief·ADR 과 다르게 가는 결정은 없다. 배치·문구·Key 는 brief 4.2·4.3·4.7절(UX 요지)과 같다. 폭 960 이상 오른쪽 단 배치는 TASK-2 몫이라 이번에는 좁은 폭 배치(「메뉴 추가」 아래 구분선 뒤 세로 쌓기)만 넣었다.
- 남은 위험: 폰에서 메뉴가 많으면 묶음이 화면 아래에 있어도 `locked_feature_viewed` 가 나간다(UXDR-0002 Negative, 설계가 받아들임).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 증분 2 TASK-2 브랜치(`feat/menu-cost-ratio-calculator-i2-TASK-2`, 미배포)가 같은 동작을 `_i2` Key 로 이미 구현해 두었다. ADR-0003 2절이 「`_i2` 잠금 Key 가 있으면 `_i3` 로 바꾼다」고 해서 그 코드를 읽어 옮기고 Key 리터럴을 `UX_I3` 상수로 바꿨다.
- A2: 화면 컴포넌트는 Key 를 리터럴이 아니라 `UX_I3.*` 상수로 단다(`lib/ux-keys.ts` 머리 주석). 그래서 Key 정적 시험(`ux-keys.test.ts`·`pricing-keys.test.ts`)은 리터럴 대신 `UX_I3.<이름>` 참조와 `_i2` 잠금 Key 0건을 본다.
- A3: 바꿀 코드 파일이 아홉이라 작은 변경 예외 대상은 아니다. 다만 옮겨 올 코드가 이미 있어 batch 하나로 끝나고 impl-plan·impl-worker subagent 를 띄우지 않고 워커 세션이 직접 썼다. 리뷰 단계는 건너뛰지 않았다.
- A4: 구현 문서는 하네스 출력 계약이라 함께 커밋한다. V6 금지 경로에 들지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/nav.ts` | 수정 | `isLockedSource`·`parsePricingSource` 구현 | read |
| `apps/web/lib/analytics.ts` | 수정 | `preregister_submitted` 에 `source` | read |
| `apps/web/components/icons.tsx` | 수정 | `LockIcon` | read |
| `apps/web/components/locked-features.tsx` | 수정 | 잠금 묶음 | read |
| `apps/web/components/menu-cost-screen.tsx` | 수정 | 묶음 배치와 `locked_feature_viewed` 한 번 | read |
| `apps/web/components/pricing-screen.tsx` | 수정 | `locked_pricing_viewed`, 폼에 `source` | read |
| `apps/web/components/pricing/pricing-view.tsx` | 수정 | 잠금 진입 안내 | read |
| `apps/web/components/pricing/preregister-form.tsx` | 수정 | `source` 받기와 두 등록 이벤트 | read |
| `apps/web/components/screen-hosts.tsx` | 수정 | `parsePricingSource` 로 `?source` 읽기 | read |
| 단위 시험 다섯(`lib/nav.test.ts`·`components/menu-cost-screen.test.tsx`·`pricing-screen.test.tsx`·`pricing-keys.test.ts`·`ux-keys.test.ts`) | 수정 | V3 단언 | read |

**손대지 말 것**: `apps/web/lib/ux-keys.ts`, `apps/web/test/`, `apps/web/vitest.config.ts`, `firestore.rules`, `firebase.json`, `.firebaserc`, `.github/`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 잠금 버튼 묶음과 가격 안내 잠금 진입, 등록 이벤트 source | 2절 전부 + 이 문서 | 게이트 래퍼 전체, 인수 시험(에뮬레이터) |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `build:acceptance` 뒤 에뮬레이터에서 `test:acceptance` | TC-i3-001~004·TC-008 passed, 건너뜀 0 |
| V2 | 1 | integration | 같은 실행 | 증분 1 001~007, 증분 2 001·002·006·009 passed |
| V3 | 1 | unit | 래퍼의 vitest 단위 | (가)~(마) 단언이 있는 시험이 passed |
| V4 | 1 | static | 래퍼의 eslint·tsc·next build | 종료 코드 0 |
| V5 | 1 | static | Grep `UX_I3.lockedHistory`·`UX_I3.lockedPrint`, `_i2` 잠금 Key | `locked-features.tsx` 한 파일, `_i2` 0건 |
| V6 | 1 | static | `git diff --name-only origin/epic/menu-cost-ratio-calculator-i3...HEAD` | 금지 경로 0건 |

## 5. 리스크·트레이드오프

- 하이드레이션: 미리 렌더된 `/app/` 은 메뉴 0개라 묶음이 없다. 노출 이벤트는 저장소를 읽어 메뉴 수가 0보다 커진 뒤 effect 에서 한 번만 보낸다(ref 표지).
- 「다시 보내기」 는 같은 `submit` 함수를 거쳐 `props.source` 를 그대로 싣는다.
- graphify MCP 가 이 세션에서 연결되지 않아 관계 조회를 못 했다. 바뀐 export 의 호출자는 tsc 전체 통과로 확인했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration 에뮬레이터 인수 시험 19건 가운데 TC-i3-001·002·003·004·TC-008 passed, pending 0<br>V2 충족 · integration 같은 실행에서 증분 1 001~007, 증분 2 001·002·006·009 passed. 실패 1건은 TC-i3-007(운영자 정보 링크 Key, TASK-2 몫)이라 판정에서 뺐다<br>V3 충족 · unit 래퍼 vitest 단위 통과<br>V4 충족 · static 래퍼 eslint·tsc·`npm ci && npx next build` 통과<br>V5 충족 · static `UX_I3.lockedHistory`·`UX_I3.lockedPrint` 가 `locked-features.tsx` 에만 있고 `_i2` 잠금 Key 0건<br>V6 충족 · static 금지 경로 0건 | skip: MCP 연결 끊김. tsc 전체 통과로 호출자 확인 | `isLockedSource` 를 늘 false 가 되게 Edit 로 바꾸자 `--only` 로 `pricing-screen.test.tsx`·`nav.test.ts` 가 red(6건 실패)였고 Edit 로 되돌렸다 | - 테스트: apps/web/lib/nav.test.ts ← V3(가)(나) — 케이스 16개 / 경계값 8(null·undefined·빈 문자열·모르는 값·대소문자·앞 공백)<br>- 테스트: apps/web/components/menu-cost-screen.test.tsx ← V3(다) — 케이스 4개 / 화면 동작 4<br>- 테스트: apps/web/components/pricing-screen.test.tsx ← V3(라)(마) — 케이스 9개 / 화면 동작 9<br>- 테스트: apps/web/components/ux-keys.test.ts ← V5 — 케이스 12개 / Key 참조 6·`_i2` 0건 1·문구 5<br>- 테스트: apps/web/components/pricing-keys.test.ts ← V5 — 케이스 4개 / Key 참조 1·`_i2` 0건 1·문구 2<br>- 테스트 이름: 제목 대조, 걸린 것 없음<br>- 주석 문체: 직역·의인화 0건 |

## N. Notes

- 뒤 task 인계(TASK-2): 폭 960 이상에서 묶음을 오른쪽 단(폭 320)에 붙이는 배치, `pricing-view.tsx` 의 두 단 틀.
