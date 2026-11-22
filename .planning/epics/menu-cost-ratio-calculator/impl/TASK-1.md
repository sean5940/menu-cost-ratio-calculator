<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: menu-cost-ratio-calculator
task-id: TASK-1
input-docs:
  - .planning/epics/menu-cost-ratio-calculator/brief.md
  - .planning/epics/menu-cost-ratio-calculator/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 메뉴 원가·재료 단가표 화면과 계산·저장·붙여넣기·지표 라이브러리

## 판정 요약

- 만드는 것: TASK-0a 가 시그니처만 둔 `lib/*.ts` 일곱 개와 두 화면(메뉴 원가, 재료 단가표)의 본문을 채워 인수 시험 TC-001~005 를 green 으로 만든다. 단위·화면 시험을 함께 쓴다. lib 6 batch 다음 화면 6 batch, 모두 12 batch 다.
- 지금 판정할 것(task V·brief·청사진과 다르게 가는 결정, 무인이라 가장 관습적인 쪽으로 정했다):
  1. `page_view` 위치. task 2절·N절은 「`/app/` Page 에서 보낸다」 고 한다. Page 는 `metadata` 를 내보내는 서버 컴포넌트라 effect 를 못 쓰고 호스트(`screen-hosts.tsx`)는 TASK-2 와 공유한다. 그래서 `MenuCostScreen` 마운트 때 보낸다. TC-002 는 Page 를 렌더하므로 결과가 같고 EVT-03 도 맞다. page.tsx·screen-hosts.tsx 는 고치지 않는다.
  2. 탭 이동을 `replace` 가 아니라 `push` 로 한다(UXDR-0001 부연). `AppNavigator`(ADR 6절)에 `replace` 가 없다.
  3. 「재료 고르기 버튼 + 펼침 목록」(brief 4.1·4.2)을 네이티브 `select` 로 만든다. 동작은 같고 접근성은 공짜다. 시험 도우미 `chooseOption` 이 select 를 지원한다.
  4. `localStorage` 쓰기 예외는 삼키고 안내 문구를 만들지 않는다(명세에 문구가 없다). 저장은 안 되고 화면도 그대로다.
  5. 재료 입력 묶음 닫기: 명세 문구 표에 「취소」 가 없다. 새 묶음은 「재료 추가」 를 다시 눌러, 펼친 줄은 줄 머리를 다시 눌러 닫는다.
  6. 붙여넣기에서 건너뛴 줄은 글자 없이 취소선·흐린 색으로만 표시한다(명세에 「건너뜀」 문구가 없다).
  7. `canGoBack()`(스텁 `false`)은 sessionStorage 표지로 판정한다. `push` 한 적이 있으면 앱 안에서 온 것이고 `/pricing/` 에 바로 들어오면 `false` 다.
  8. task 2절 목록 밖 시험 파일을 더한다: `lib/nav.test.ts`, `components/menu-cost-screen.test.tsx`, `components/ingredients-screen.test.tsx`, `components/ux-keys.test.ts`. REQ-006 메뉴 화면 쪽·재료 삭제 확인·V6 정적 검사를 받을 자리가 이 task 에 없어서다.
  9. ADR 6절 시그니처 위에 export 를 더한다(호환): `store.ts` 의 `parseData`·`countPriceChanges`·`daysSinceFirstSave`, `format.ts` 의 `parseNumberInput`, `nav.ts` 의 `createAppNavigator`, 신규 `lib/use-storage.ts`.
- 남은 위험: 측정 ID 는 `process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID` 리터럴로 읽어야 번들에 박힌다(5절). V5 `web_shot.py` 가로 넘침은 워커가 결과를 PR 본문에 적어야 닫힌다. 배너 높이만큼의 본문 아래 여백은 TASK-2 배너가 변수를 내줘야 닫힌다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 동의 배너가 떠 있는 동안 본문 아래 여백(UXDR-0001 마지막 부연) | TASK-2(배너·레이아웃) | 이 task 는 본문 래퍼에 `padding-bottom: var(--consent-banner-h, 0px)` 만 둔다. 배너가 이 CSS 변수에 자기 높이를 넣어야 여백이 생긴다. TASK-2 가 변수를 쓰는지 확인 |
| 저장소 쓰기 실패 때 사용자에게 보일 문구 | S3 화면 명세 | 명세에 문구가 없어 지금은 조용히 삼킨다. 필요하면 명세에 문구를 더한 뒤 후속 task |

## 1. 가정·전제

- A1: 컨테이너는 ADR-0001 라우트 둘(`/app/`, `/app/ingredients/`)이고 편집기는 줄 펼침이다. 모달·바텀시트·별도 라우트는 UXDR-0001 이 배제했다(목록 맥락을 둔 채 고치고 탭을 오가도 입력이 남아야 한다). 가격 안내는 TASK-2 라우트이고 이 task 는 `navigator.push` 로 보내기만 한다.
- A2: 편집기의 열림 상태가 곧 초안이다. sessionStorage 의 `mcr.draft.menu.v1`·`mcr.draft.ingredient.v1` 값이 있으면 열리고 입력마다 그 값을 고치며 저장·취소하면 지운다. 가격 안내에서 돌아오거나 탭을 오가도 같은 편집기가 열린다(AC-006). 한 번에 한 줄만 열린다는 규칙도 초안이 하나라는 데서 나온다.
- A3: 저장소는 `useSyncExternalStore` 로 읽는다(ADR 2절). 서버 스냅샷은 빈 데이터·초안 `null` 이라 정적 HTML 에 빈 상태 제목이 들어가고 하이드레이션 뒤 저장된 값으로 바뀐다. 스냅샷은 원문 문자열이 같으면 같은 객체를 돌려준다.
- A4: `eslint-config-next` 16 의 react-hooks 규칙이 effect 안 `setState` 를 막는다. 마운트 때 초안을 상태로 복사하지 않고 A2·A3 의 외부 저장소 구독으로 간다. effect 는 `page_view` 보내기 한 곳뿐이다.
- A5: 숫자 입력은 `type="text"` + `inputMode`, 초안은 문자열이다. 변환은 `parseNumberInput`(빈 값·비숫자는 `NaN`). 판매가·구매가·구매량·목표가 `NaN` 이면 검증 오류, 사용량·로스율이 빈 값이면 0.
- A6: `saveMenu` 는 재료를 안 고른 줄과 데이터에 없는 재료의 줄을 뺀다. 사용량이 음수·`NaN` 이면 0 으로 읽는다(ADR 에 없어 시험으로 고정). 오류 키 `lines.${i}.lossRate` 의 `i` 는 줄을 빼기 전 편집기 줄 번호다.
- A7: 새 재료·메뉴 id 는 `접두어-시각-난수` 꼴이다(`crypto.randomUUID` 에 기대지 않는다). 시험은 id 값이 아니라 개수·내용을 본다.
- A8: 미리보기 줄의 「고르기·건너뛰기」 결과는 화면의 `overrides` 상태(줄 번호 → 재료 id 또는 skip)에 두고 매 렌더 `buildPreview` 위에 `pickIngredient`·`skipRow` 로 덧씌운다. 붙여넣은 글·열이 바뀌면 비운다.
- A9: 재료 삭제는 그 재료의 레시피 줄도 뺀다. 메뉴 삭제는 명세에 없어 만들지 않는다. 시안 숫자(1,156원 등)는 코드 상수로 쓰지 않는다(단위 시험 기대값만 예외).

## 2. 영향 파일

모두 worktree 에서 Read·Glob 으로 실재를 확인했다(신규는 부모 디렉토리 실재 확인). 인수 시험 5개와 `test/acceptance/support/*` 는 읽기만 했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/calc.ts` | 수정 | 스텁을 ADR 2절 계산 규칙으로 채운다 | read |
| `apps/web/lib/calc.test.ts` | 신규 | V2 계산 단언(카페라테·목표 초과·경계) | read |
| `apps/web/lib/format.ts` | 수정 | 금액·원가율·단위당 단가·구매량 표시와 `parseNumberInput` | read |
| `apps/web/lib/format.test.ts` | 신규 | V2 `formatUnitPrice`·표시 형식 | read |
| `apps/web/lib/store.ts` | 수정 | 읽기·쓰기, 재료·메뉴 저장 규칙, 한도, 목표 원가율, 구매가 변경 수 | read |
| `apps/web/lib/store.test.ts` | 수정 | 기존 상수 시험에 저장 규칙 시험을 더한다 | read |
| `apps/web/lib/paste.ts` | 수정 | 표 읽기·미리보기·고르기·건너뛰기·적용 | read |
| `apps/web/lib/paste.test.ts` | 신규 | V2 `parsePastedTable`·`buildPreview` | read |
| `apps/web/lib/draft.ts` | 수정 | sessionStorage 초안 읽기·쓰기 | read |
| `apps/web/lib/draft.test.ts` | 신규 | 초안 왕복·깨진 값·저장소 예외 | read |
| `apps/web/lib/nav.ts` | 수정 | `canGoBack` 판정, 시험 가능한 `createAppNavigator` 추출 | read |
| `apps/web/lib/nav.test.ts` | 신규 | 앱 안에서 온 표지와 `canGoBack` | read |
| `apps/web/lib/analytics.ts` | 수정 | 동의 값·`track`·`trackView`·gtag 싣기 | read |
| `apps/web/lib/analytics.test.ts` | 신규 | V3 동의별 전송·보류 | read |
| `apps/web/lib/use-storage.ts` | 신규 | `useAppData`·`useDraft`(외부 저장소 구독 훅) | read |
| `apps/web/app/globals.css` | 수정 | 글자 크기·반경·글꼴·포커스 링·본문 래퍼 토큰 보강 | read |
| `apps/web/components/app-shell.tsx` | 신규 | 두 화면 공용 머리줄·탭·본문 래퍼(Key 는 화면 번호별 리터럴) | read |
| `apps/web/components/icons.tsx` | 신규 | 선 아이콘 20px(경고 삼각형·휴지통·펼침) | read |
| `apps/web/components/ingredients-screen.tsx` | 수정 | 재료 단가표 화면 본문 | read |
| `apps/web/components/ingredients/ingredient-editor.tsx` | 신규 | 재료 입력 묶음·삭제 확인 | read |
| `apps/web/components/ingredients/paste-panel.tsx` | 신규 | 거래명세서 붙여넣기 묶음 | read |
| `apps/web/components/ingredients-screen.test.tsx` | 신규 | 재료 오류·삭제 확인·붙여넣기 고르기·건너뛰기 | read |
| `apps/web/components/menu-cost-screen.tsx` | 수정 | 메뉴 원가 화면 본문, `page_view` | read |
| `apps/web/components/menu-cost/menu-row.tsx` | 신규 | 메뉴 줄·목표 초과 배지·맞춤 판매가 띠 | read |
| `apps/web/components/menu-cost/target-ratio.tsx` | 신규 | 목표 원가율 입력·메뉴 수 | read |
| `apps/web/components/menu-cost/empty-state.tsx` | 신규 | 빈 상태 안내 묶음 | read |
| `apps/web/components/menu-cost/menu-editor.tsx` | 신규 | 메뉴 편집기(레시피 줄·오류·저장·한도) | read |
| `apps/web/components/menu-cost-screen.test.tsx` | 신규 | 한도 차단·초안 복원·입력 오류·목표 원가율 오류 | read |
| `apps/web/components/ux-keys.test.ts` | 신규 | V6 Key·문구 정적 검사 | read |

고치지 않는 확인 파일: `apps/web/app/app/page.tsx`·`apps/web/app/app/ingredients/page.tsx`(Page 가 이미 호스트를 렌더하고 본문 변경이 필요 없다. `metadata` 는 TASK-2), `apps/web/components/screen-hosts.tsx`, `apps/web/package.json`(의존성은 이미 있고 더하지 않는다).

**손대지 말 것**: `apps/web/test/**` 와 `apps/web/vitest.config.ts`(QA 소유), `firebase.json`·`.firebaserc`·`.github/workflows/ci.yml`(인프라 소유). 가격 안내 화면·`lib/preregister.ts`·`consent-banner.tsx`·`layout.tsx`·SEO 파일·page `metadata`(TASK-2). 이 파일들을 고치면 검증이 scope_violation 으로 막는다.

## 3. Commit 로드맵

검증 명령은 모두 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator` 에 아래 `--only <시험 파일>` 을 붙인 것이다. lib 는 책임별로 단위 시험과 한 commit 이고 화면은 batch 7 부터 눈에 보인다. 각 batch 는 자기가 채운 파일 머리의 `eslint-disable ... 스텁` 줄을 지운다(batch 2 는 `saveMenu` 가 아직 스텁이라 그 줄을 batch 3 에서 지운다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 계산과 표시 | `lib/calc.ts`, `lib/format.ts`, `lib/calc.test.ts`, `lib/format.test.ts` | `--only lib/calc.test.ts`·`--only lib/format.test.ts`(경계값·단위 변환·판정 순서) |
| 2 | 저장소 읽기·쓰기, 목표 원가율, 재료 저장·삭제 | `lib/store.ts`, `lib/store.test.ts` | `--only lib/store.test.ts`(깨진 JSON·버전 불일치·빈 값·목표 1·99·0·100) |
| 3 | 메뉴 저장, 무료 한도, 구매가 변경 수 | `lib/store.ts`, `lib/store.test.ts` | `--only lib/store.test.ts`(한도 10·기존 메뉴 수정·로스율 0·90·91·빈 줄 제외) |
| 4 | 초안과 이동 | `lib/draft.ts`, `lib/draft.test.ts`, `lib/nav.ts`, `lib/nav.test.ts` | `--only lib/draft.test.ts`·`--only lib/nav.test.ts`(null 빈값·canGoBack 판정) |
| 5 | 거래명세서 붙여넣기 | `lib/paste.ts`, `lib/paste.test.ts` | `--only lib/paste.test.ts`(탭·쉼표 갈래·머리줄·이름 맞춤·`match: null`·적용) |
| 6 | 지표 | `lib/analytics.ts`, `lib/analytics.test.ts` | `--only lib/analytics.test.ts`(동의 전·후·거절, 보류 한 건, 행동 이벤트 비보류) |
| 7 | 공용 틀과 재료 목록 | `app/globals.css`, `lib/use-storage.ts`, `components/app-shell.tsx`, `components/ingredients-screen.tsx` | 시드한 재료 목록과 빈 상태가 보인다. `gate_verify.sh` 기준 4검사 green, `ui_lint.py apps/web` 0 |
| 8 | 재료 입력 묶음 | `components/ingredients/ingredient-editor.tsx`, `components/ingredients-screen.tsx`, `components/ingredients-screen.test.tsx` | `--only components/ingredients-screen.test.tsx`(입력 오류·삭제 확인·값 그대로 저장은 지표 없음). 인수 시험은 batch 10 에서 닫힌다 |
| 9 | 붙여넣기 묶음 | `components/ingredients/paste-panel.tsx`, `components/ingredients-screen.tsx`, `components/ingredients-screen.test.tsx` | `--only apps/web/test/acceptance/tc-004.test.tsx` 와 `--only components/ingredients-screen.test.tsx`(고르기·건너뛰기·적용 비활성) |
| 10 | 메뉴 목록·목표 원가율·빈 상태 | `components/menu-cost-screen.tsx`, `components/menu-cost/menu-row.tsx`, `components/menu-cost/target-ratio.tsx`, `components/menu-cost/empty-state.tsx`, `components/icons.tsx` | `--only apps/web/test/acceptance/tc-001.test.tsx`, `tc-003`, `tc-005`. `next build` 뒤 `apps/web/out/app/index.html` 에 빈 상태 제목 |
| 11 | 메뉴 편집기·저장·무료 한도 | `components/menu-cost/menu-editor.tsx`, `components/menu-cost-screen.tsx`, `components/menu-cost/empty-state.tsx`, `components/menu-cost-screen.test.tsx` | `--only apps/web/test/acceptance/tc-002.test.tsx`, `--only components/menu-cost-screen.test.tsx`(한도·초안 복원·오류) |
| 12 | Key·문구 정적 검사와 시각 보정 | `components/ux-keys.test.ts`, `app/globals.css`(보정 시 한정으로 화면 파일 `components/menu-cost-screen.tsx`, `components/ingredients-screen.tsx`, `components/menu-cost/*`, `components/ingredients/*`, `components/app-shell.tsx`) | `--only components/ux-keys.test.ts`, 전체 `gate_verify.sh`, 인수 시험 전체(V1 명령), `ui_lint.py`, `web_shot.py` 375·1280 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 9, 10, 11 | widget | V1 명령 중 `tc-004`(batch 9), `tc-001`·`tc-003`·`tc-005`(batch 10), `tc-002`(batch 11)가 `--only` 로 green. 12 에서 `TC-menu-cost-ratio-calculator-001`~`005` 전부 | 인수 시험 TC-001~005 가 green 이다. 명령 `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance"` 결과에서 `TC-menu-cost-ratio-calculator-001`~`005` 로 시작하는 시험이 모두 통과한다(widget). |
| V2 | 1, 2, 3, 5 | unit | batch 1: `calc.test.ts`·`format.test.ts` 의 값 단언. batch 3: `store.test.ts` 의 한도·로스율 91. batch 5: `paste.test.ts`. batch 2 는 같은 `store.test.ts` 의 저장소 규칙 | 단위 시험(`cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`)이 green 이고 다음 값을 단언한다: `costMenu` 카페라테(원두 20g 0%, 우유 200ml 10%, 4500원) → cost 1156·ratio 25.7·margin 3344·overTarget false; 원가 1500·판매가 4500·목표 30 → ratio 33.3·overTarget true·suggestedPrice 5000; 원가 1350·판매가 4500·목표 30 → ratio 30·overTarget false; `formatUnitPrice` 30원/g·2.5원/ml; `saveMenu` 10개 상태의 새 메뉴 → `{ ok: false, reason: 'limit' }` 이고 데이터 그대로, 기존 메뉴 수정은 성공; 로스율 91 → `invalid` 와 화면 명세 오류 문구; `parsePastedTable` 탭·쉼표 갈래와 `buildPreview` 의 머리줄 제외·이름 맞춤·`match: null`(unit). |
| V3 | 6 | unit | `analytics.test.ts`: 동의 없음·`rejected` 는 쌓지 않고 `accepted` 는 한 건. `trackView` 보류(두 번 부르면 마지막 것만)·허용 때 한 번·거절 때 버림 | `track` 은 동의가 `accepted` 일 때만 `window.dataLayer` 에 `['event', 이름, 매개변수]` 를 쌓고, `trackView` 는 동의 전이면 한 건만 보류했다가 `setConsent('accepted')` 때 한 번 보내며 `rejected` 면 버린다. 이 셋을 단위 시험이 단언한다(unit). |
| V4 | 10, 12 | static | `gate_verify.sh` 4검사(eslint·tsc·vitest·next build) 종료 0. batch 10·12 에서 `out/app/index.html` 에 빈 상태 제목이 있는지 확인 | `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npm ci && npx next build` 가 모두 종료 코드 0 이고 `apps/web/out/app/index.html` 본문에 빈 상태 제목 「메뉴 원가율을 계산해 보세요」 가 들어 있다(static). |
| V5 | 12 | static | `ui_lint.py apps/web` 종료 0(batch 7~11 마다 먼저). `web_shot.py` 375·1280 결과를 PR 본문에 적는다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. `web_shot.py` 로 `/app/`·`/app/ingredients/` 를 375·1280 폭에서 찍어 두 폭 모두 가로 넘침이 없음을 PR 에 적는다(static). |
| V6 | 12 | static | batch 7~11 이 Key 를 단다. batch 12 `ux-keys.test.ts` 가 소스를 읽어 UXKEY 전부와 명세 문구(예시 값 제외)가 있는지 센다 | 화면의 모든 Key 요소가 `data-ux-key` 에 brief 4.1·4.2 의 UXKEY 에서 `uxkey:` 를 뗀 값을 단다. 보이는 문구는 화면 명세 3절 문구 그대로다(static). |

## 5. 리스크·트레이드오프

- 리스크: 측정 ID 를 동적 키(`process.env[MEASUREMENT_ENV]`)로 읽으면 Next 가 번들에 값을 박지 않아 gtag 가 안 뜬다. 대응: `process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID` 리터럴로 읽는다. ID 가 비면 스크립트를 싣지 않고 `dataLayer`·`gtag` 함수만 만든다(시험이 이 갈래를 본다).
- 리스크: `getSnapshot` 이 호출마다 새 객체를 주면 무한 렌더, 서버 스냅샷과 첫 클라이언트 렌더가 다르면 하이드레이션 불일치. 대응: 원문 문자열을 캐시 키로 쓰고 서버 스냅샷은 빈 데이터·초안 `null` 상수로 고정한다. 인수 시험이 모두 렌더하므로 batch 7·10 에서 바로 드러난다.
- 리스크: 탭 이동이 `push` 라 히스토리가 쌓인다(판정 요약 2). 후속으로 `AppNavigator` 에 선택 칸 `replace?` 를 더하면 된다.
- 리스크: 쉼표 갈래는 「36,000」 같은 천 단위 금액을 쪼갠다. ADR 규칙(탭이 하나라도 있으면 탭, 없으면 쉼표)이라 따르고, 시험에 탭 갈래의 「36,000」 읽기와 쉼표 갈래 쪼개짐을 둘 다 고정한다.
- 리스크: `ui_lint` `raw_color` 가 `.tsx` 의 hex·`rgb(` 를 잡는다. 화면은 `bg-surface`·`text-ink`·`border-line`·`text-error`·`bg-warn-tint` 같은 토큰 클래스만 쓰고 임의 값(`p-[13px]`)은 `globals.css` 토큰으로 만든다. 경고는 글자·삼각 아이콘(`aria-hidden`)·색을 함께 쓰고 아이콘만 있는 버튼은 `aria-label` 을 단다.
- 공용 심볼 fan-in: graphify skip 사유: MCP 연결 실패(`CONNECTION_CLOSED`)이고 `.planning/graphify-out` 도 없다. 시그니처는 ADR 6절 그대로 두고 export 만 더한다. 현재 호출 파일은 Glob·Read 로 확인한 `screen-hosts.tsx`·`app/layout.tsx`(`ConsentBanner` 스텁)·`pricing-screen.tsx`(스텁)·인수 시험 8개뿐이다. TASK-2 가 이후 `trackView`·`setConsent`·`getConsent`·`canGoBack` 을 부르므로 ADR 6절 주석대로(`setConsent('accepted')` 는 보류 이벤트를 보낸다, `canGoBack` 은 앱 안에서 왔는지) 맞춘다.
- 트레이드오프: 한도 차단·초안 보존 시험을 인수 시험과 따로 둔다. TC-006 은 TASK-2 소유라 이 task 쪽 절반을 받을 자리가 필요해서다.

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
| 1 | V2 충족(calc·표시 부분) · unit apps/web/lib/calc.test.ts·format.test.ts. 카페라테 cost 1156·ratio 25.7·margin 3344·overTarget false, 1500/4500/30 → 33.3·true·5000, 1350 → 30 비초과, `formatUnitPrice` 30원/g·2.5원/ml 단언. 게이트 `gate_verify.sh --only` 3파일 `GATE_PARTIAL_RESULT=green` | skip: graphify MCP 연결 실패(CONNECTION_CLOSED)이고 `.planning/graphify-out` 없음. 시그니처는 ADR 6절 그대로이고 `format.ts` 에 `parseNumberInput` 만 export 를 더했다(기존 caller 변경 없음). caller 수는 판정 불가 | 판별자: `calc.ts` 의 `ratio > targetRatio` 를 `>=` 로 바꾸고 시험을 돌렸다. `--only calc.test.ts --only paste.test.ts` 합쳐 30케이스 중 9건 실패, 파일 2개 red(calc 는 1350 경계 케이스 등이 걸린다). Edit 로 되돌린 뒤 green 재확인, `git diff --stat HEAD` 로 복구 확인 | 테스트: apps/web/lib/calc.test.ts ← V2 — 케이스 13개 / 경계값 7·단위 변환 3·판정 순서 0·null 빈값 3·화면 동작 0<br>테스트: apps/web/lib/format.test.ts ← V2 — 케이스 11개 / 경계값 1·단위 변환 7·판정 순서 0·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 24개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 24개 = 케이스 24개, 모두 V·결함 종류 대응(같은 방향 3번 쌓기 없음: 원가율 30 경계는 1350·1351 비초과 두 건과 1355 초과 한 건)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 일부 충족 · unit apps/web/lib/store.test.ts (저장소 규칙 19건 green, 한도·로스율 91 은 batch 3 몫). gate_verify.sh --only 결과 GATE_PARTIAL_RESULT=green. 이 래퍼 부분 실행은 vitest 1검사만 돌아 eslint·tsc 는 메인의 전체 게이트에서 닫힌다 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED)이고 .planning/graphify-out 없음. 시그니처는 ADR 6절 그대로 두고 export 만 parseData 하나 더했다. 호출 파일은 Glob·Grep 으로 확인한 인수 시험 tc-001·004·006 의 loadData 와 seed.ts 의 AppData 타입, lib/paste.ts 의 AppData 타입 import 뿐 | 목표 원가율 상한 `<= 99` 를 `<= 100` 으로 임시 변경 → 「목표 원가율 0 과 100 과 숫자 아님은 오류 문구를 돌려준다」 1건 red(100 에서 ok: true 가 돌아옴). 복구 후 green, git diff --stat 확인 | 테스트: apps/web/lib/store.test.ts ← V2 — 새 케이스 19개 / 경계값 4·단위 변환 0·판정 순서 0·null 빈값 11·화면 동작 0 (나머지 4개는 종류 밖: 저장 후 읽기 왕복 1, 재료 제자리 수정 1, 재료 삭제 2. ADR 2절 저장 규칙의 유일한 관측점이라 남김)<br>테스트 이름: 제목 19개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 19개 = 케이스 19개, 종류 밖 4개는 V2 저장소 규칙 근거로 유지<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 의 store 부분 충족 · unit apps/web/lib/store.test.ts (한도 10 에서 새 메뉴는 limit·기존 메뉴 수정은 성공, 로스율 91 은 오류 문구 + 90 은 저장, 빈 줄 제외 모두 green). GATE_PARTIAL_RESULT=green. eslint·tsc 는 래퍼 부분 실행이 돌리지 않아 메인 전체 게이트에서 닫힌다 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED)이고 .planning/graphify-out 없음. saveMenu 는 스텁 시그니처 그대로(now 에 기본값만 더함)이고 export 는 countPriceChanges·daysSinceFirstSave 둘 추가. 현재 호출 파일은 Grep 으로 확인한 결과 store 의 saveMenu 를 부르는 코드가 아직 없다 | 한도 판정 `>= FREE_MENU_LIMIT` 을 `> FREE_MENU_LIMIT` 으로 임시 변경 → 「메뉴가 10개인 상태에서 새 메뉴를 저장하면 limit 이고 넘긴 메뉴 10개는 그대로다」 1건 red(ok: true 와 새 메뉴 id 가 돌아옴), 나머지 39건 green. 복구 후 green, git diff --stat 확인 | 테스트: apps/web/lib/store.test.ts ← V2 — 새 케이스 20개 / 경계값 6·단위 변환 2·판정 순서 2·null 빈값 7·화면 동작 0 (countPriceChanges 3개는 구매가 변경 수 값 자체의 단언이라 경계값·null 빈값으로 센 것이 아니라 합계 밖: 위 합계 17 + 3 = 20)<br>테스트 이름: 제목 20개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 20개 = 케이스 20개, 모두 V2 대응. 한도 9개 케이스는 임계 `>=` 한 쌍의 반대편이라 남김<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | 이 batch 에 매핑된 V 없음(검증 매핑 표에 batch 4 행 없음). V1 의 TC-002 초안 복원이 기대는 `loadDraft`·`saveDraft`·`canGoBack` 판정을 `unit lib/draft.test.ts`·`unit lib/nav.test.ts` 로 확인, 둘 다 green(`GATE_PARTIAL_RESULT=green`). 화면과 인수 시험은 batch 10·11 에서 닫힌다 | skip: export 시그니처를 바꾸지 않고 `createAppNavigator` 한 개만 더했다(`useAppNavigator` 시그니처 그대로). graphify MCP 도 연결 실패(`CONNECTION_CLOSED`)였다 | 돌렸다. `saveDraft` 의 `removeItem` 분기를 빼면 「null 을 저장하면 그 키의 초안이 지워져…」 red, `push` 의 표지 쓰기를 빼면 「앱 안에서 push 한 뒤에는 다른 화면이 새로 만든 navigator 도 canGoBack 이 true 다」 red(`expected false to be true`). 복구 뒤 green, `git diff --stat HEAD` 로 복구 확인 | - 테스트: `apps/web/lib/draft.test.ts` ← V1(TC-002 초안 복원 지원) — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 8·화면 동작 0<br>- 테스트: `apps/web/lib/nav.test.ts` ← V1(가격 안내 닫기 분기 지원) — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 2<br>- 테스트 이름: 제목 13개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응. 메뉴·재료 초안 키가 다르다는 시험은 상수 되읽기라 쓰지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 충족(붙여넣기 부분) · unit apps/web/lib/paste.test.ts. `parsePastedTable` 탭·쉼표 갈래, `buildPreview` 머리줄 제외·이름 맞춤·`match: null`, 고르기·건너뛰기·적용 단언. 게이트 `gate_verify.sh --only` 3파일 `GATE_PARTIAL_RESULT=green` | skip: graphify MCP 연결 실패(CONNECTION_CLOSED)이고 `.planning/graphify-out` 없음. 시그니처 변경·export 추가 없음(스텁 본문만 채움). caller 수는 판정 불가 | 판별자: `paste.ts` 의 구분자 판정 `text.includes('\t') ? '\t' : ','` 를 `','` 로 바꾸고 시험을 돌렸다. 위 batch 1 행의 같은 실행(30케이스 중 9건 실패, 파일 2개 red)에서 탭 갈래·머리줄·열 번호 시험이 실패했다. Edit 로 되돌린 뒤 green 재확인, `git diff --stat HEAD` 로 복구 확인 | 테스트: apps/web/lib/paste.test.ts ← V2 — 케이스 17개 / 경계값 2·단위 변환 2·판정 순서 4·null 빈값 5·화면 동작 4<br>테스트 이름: 제목 17개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 충족 · `unit apps/web/lib/analytics.test.ts`(동의 없음·`rejected` 는 쌓지 않고 `accepted` 는 한 건, `trackView` 는 동의 전 마지막 한 건만 보류해 `setConsent('accepted')` 때 한 번 보내며 `rejected` 면 버린다). `GATE_PARTIAL_RESULT=green`. 5절 측정 ID 리스크는 `process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID` 리터럴로 읽고 ID 가 비면 스크립트 없이 `dataLayer`·`gtag` 만 만드는 갈래를 시험이 본다 | skip: 기존 export 시그니처를 하나도 바꾸지 않고 스텁 본문만 채웠다(`Window` 전역 선언 추가). graphify MCP 도 연결 실패(`CONNECTION_CLOSED`)였다 | 돌렸다. `track` 의 동의 확인을 빼면 「동의 값이 없으면…」·「거절했으면…」·「동의 전에 부른 행동 이벤트는…」 등 red, `trackView` 가 거절도 보류하면 「이미 거절한 브라우저에서는 보류하지 않아…」 red, `setConsent` 가 보류를 비우지 않으면 「보류한 이벤트는 한 번 보낸 뒤 비워져…」 red(세 변이를 한 번에 넣어 총 9건 red, 같은 회차 draft·nav 변이 포함). 복구 뒤 green, `git diff --stat HEAD` 로 복구 확인 | - 테스트: `apps/web/lib/analytics.test.ts` ← V3 — 케이스 17개 / 경계값 0·단위 변환 0·판정 순서 12·null 빈값 5·화면 동작 0<br>- 테스트 이름: 제목 17개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V·결함 종류 대응. 이벤트를 보낼지 가르는 판정이라 「쓰지 않는 것」에 걸릴 수 있으나 V3 가 단위 시험을 명시해 둔 대상이다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | 공용 부분(globals.css·use-storage.ts·app-shell.tsx, batch 10 의 icons.tsx 앞당김)만 기록한다. 재료 목록(ingredients-screen.tsx)은 다음 워커 몫이라 이 행의 「시드한 재료 목록과 빈 상태」 확인은 아직 열려 있다. V4 일부 · static `gate_verify.sh --base origin/epic/menu-cost-ratio-calculator` 4검사(next build·eslint·tsc·vitest) `GATE_VERIFY_RESULT=green`. V5 선행 · static `ui_lint.py apps/web` 출력 없이 종료(위반 0). V6 선행: `01.nav_pricing`·`01.nav_ingredients`·`02.nav_pricing`·`02.nav_menus` 를 전체 리터럴로 app-shell.tsx 에 달았다(정적 시험은 batch 12). 빌드 CSS 에서 `h-11.5`·`h-13`·`max-w-shell`·`pb-consent`·`text-body`·`text-brand`·`:focus-visible` 규칙 생성을 확인했다. 화면 캡처는 아직 AppShell 을 렌더하는 화면이 없어 찍지 못했다(batch 12 `web_shot.py`)<br>재료 목록(ingredients-screen.tsx, batch 8·9 워커가 함께 채움): 재료 0개면 빈 상태 제목·설명, 있으면 「재료 N개」 와 `02.ingredient_row` 줄(줄 머리 버튼 안에 row_name·row_purchase·row_price·row_unit_price)을 단다. 시드한 목록은 widget `test/acceptance/tc-003.test.tsx`·`tc-004.test.tsx`, 빈 상태에서 저장해 생긴 목록은 `tc-001.test.tsx` 가 `--only` 로 green(`GATE_PARTIAL_RESULT=green`) | skip: 새 파일 셋의 새 export 만 더했고 기존 export 시그니처는 그대로다. graphify MCP 도 연결 실패(`CONNECTION_CLOSED`)였다. 현재 호출 파일 0(두 화면이 다음 batch 에서 쓴다) | 해당 없음: 이 batch 는 새 시험 파일이 없다. 판정 변경 없이 훅·틀·아이콘만 더했다 | 테스트: 미작성 — use-storage 의 캐시·알림은 결함 종류 다섯에 드는 새 판정이 없고(빈 원문 → 빈 데이터 판정은 batch 2 `parseData` 시험이 받는다), app-shell 의 탭·링크 이동 목적지(화면 동작)는 인수 시험 tc-007 의 `01.nav_pricing` → `/pricing/?source=nav` 단언이 받으며 이 batch 포함 파일에 시험 파일이 없다<br>테스트 이름: 제목 0개(시험 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | 검증 매핑 표에 batch 8 행은 없다. 재료 입력 묶음(오류 문구·첫 오류 포커스·삭제 확인·값 그대로 저장은 지표 없음)을 widget `components/ingredients-screen.test.tsx` 로 확인, `GATE_PARTIAL_RESULT=green`. V1 의 TC-001·TC-003 재료 쪽(빈 상태 저장, 줄 펼쳐 구매가 36000 저장 → `price_updated` manual 1건)도 `--only tc-001 --only tc-003` 으로 green(메뉴 화면이 같은 worktree 에 들어온 뒤 돌렸다. 앞 회차에는 메뉴 화면 스텁에서 멈춰 같은 흐름을 시험 파일 안 임시 탐침으로 돌려 green 을 본 뒤 지웠다). V5 선행 · static `ui_lint.py apps/web` 출력 없이 종료. V6 선행: 02 Key 가운데 이 batch 몫(ingredient_add·row 다섯·입력 넷·unit 셋·ingredient_save) 전체 리터럴. eslint·tsc 는 래퍼 부분 실행이 돌리지 않아 메인 전체 게이트에서 닫힌다. 화면 캡처 미실행: `web_shot.py` 가 대상 저장소에서 playwright 를 못 찾아 `WEB_SHOT_RESULT=fail shots=0` | skip: 새 파일의 새 export(`IngredientEditor`·`PRIMARY_BUTTON`·`secondaryButton`·`inputClass`)만 더했고 `IngredientsScreen` props 는 스텁 그대로다. graphify MCP 도 연결 실패(`CONNECTION_CLOSED`)였다. 새 export 호출 파일은 같은 batch 의 ingredients-screen.tsx·paste-panel.tsx 뿐 | 돌렸다. `if (changed > 0)` 를 `>= 0` 으로, 「재료 삭제」 의 `users.length === 0` 을 `>= 0`(늘 바로 삭제)으로 바꾸자 「이름만 바꿔 저장하면 구매가 변경 이벤트를 보내지 않는다」 red, 삭제 확인 세 건(이름 보임·그래도 삭제·삭제 취소) red. 첫 오류 포커스를 끄자 「이름만 넣고 재료 저장을 누르면 구매량 입력란으로 포커스가 옮겨 간다」 red. Edit 로 되돌린 뒤 green | 테스트: apps/web/components/ingredients-screen.test.tsx ← V1(TC-001·003 재료 쪽 지원, 판정 요약 8 의 재료 삭제 확인) — 이 batch 케이스 7개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 4<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응. 「값 그대로 저장은 지표 없음」 은 test-conventions 「쓰지 않는 것」 의 분석 이벤트 판정에 걸리지만 N절 batch 8 이 시험을 지정해 남겼고(구매가 변경 수 0 과 1 의 임계 `> 0`), 양성 짝은 tc-003 의 구매가 변경 → 1건이다<br>주석 문체: 직역·의인화·자리 0건(연결어미 뒤 쉼표 1건 ingredient-editor.tsx 「쓰고,」 를 고침) |
| 9 | V1 일부 충족 · widget `test/acceptance/tc-004.test.tsx` `--only` green(세 줄 미리보기, 적용 전 단가표 그대로, 적용 뒤 원두 36,000원·36원/g, 우유 2,700원·2.7원/ml, 구매량 그대로, `price_updated` paste item_count 2). 고르기·건너뛰기·적용 비활성은 widget `components/ingredients-screen.test.tsx` green. V5 선행 · static `ui_lint.py apps/web` 위반 0. V6 선행: 02 Key 가운데 붙여넣기 열둘(paste_input·item_column·amount_column·preview_row·preview_item·preview_before·preview_after·preview_nomatch·preview_pick·preview_skip·paste_cancel·paste_apply) 전체 리터럴, app-shell 둘 포함 02 Key 27개가 `components/**/*.tsx` 에 모두 있다(Grep 으로 셈). 화면 캡처 미실행(batch 8 행과 같은 사유) | skip: 새 파일 `PastePanel` export 하나만 더했다. 호출 파일은 ingredients-screen.tsx 뿐이다. graphify MCP 도 연결 실패(`CONNECTION_CLOSED`)였다 | 돌렸다. 적용 가능 판정을 `rows.length > 0` 으로 바꾸자 「맞는 재료가 없는 줄만 붙여 넣으면 단가 적용이 비활성이고…」 red(`expected false to be true`). 건너뛰기 처리를 빈 함수로 바꾸자 「건너뛰기를 누르면… 배지와 재료 고르기가 사라진다」 red, 적용에서 데이터 갱신을 빼자 tc-004 가 `expected '30,000원' to be '36,000원'` 으로 red. Edit 로 되돌린 뒤 green | 테스트: apps/web/components/ingredients-screen.test.tsx ← V1(TC-004 붙여넣기 지원) — 이 batch 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. N절의 「건너뛰기 뒤 적용에서 빠짐」 은 건너뛰기가 맞는 재료 없는 줄에만 있어 적용 결과로는 갈리지 않는다. 그래서 건너뛴 줄에서 배지·고르기가 사라지는 것을 단언했다<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V1 충족(메뉴 쪽) · widget `--only tc-005` green, `--only tc-001 --only tc-003` green(재료 화면도 다른 워커가 채워 두 시험 모두 끝까지 통과). V4 미실행: `next build` 뒤 `out/app/index.html` 의 빈 상태 제목 확인은 메인 지시로 전체 게이트를 돌리지 않아 못 했다. 지금 `out/app/index.html` 은 batch 7 때 빌드라 제목이 없다(Grep 0건). 서버 스냅샷이 빈 데이터·초안 `null` 이고 `MenuCostHost` 가 `useSearchParams` 를 쓰지 않아 정적 HTML 에 `EmptyState` 가 들어갈 것으로 보지만 확인 전이다. V5 선행 · static `ui_lint.py apps/web` 출력 없이 종료(위반 0). V6 선행: 01 Key 23개를 전체 리터럴로 달았다(app-shell 의 nav 둘과 합쳐 25개). 375·1280 캡처는 못 찍었다(래퍼 밖 명령 금지, batch 12 `web_shot.py`) | skip: 새 파일의 새 export 만 더했고 `MenuCostScreen` props 는 그대로다. graphify MCP 도 연결 실패(`CONNECTION_CLOSED`) | 판별자: `menu-row.tsx` 의 배지 조건 `costing.overTarget` 을 `true` 로 바꿨다. tc-005(카페라테 줄 `01.over_target` 가 null 이어야 함)·tc-002(같은 단언)·`menu-cost-screen.test.tsx` 「목표 원가율을 50 으로 바꾸면…」 red. batch 11 변이 둘과 한 회차에 돌려 9건 중 5건 red. Edit 로 되돌린 뒤 green 재확인 | 테스트: batch 11 행에 함께 적었다(목표 원가율 시험 2개가 이 batch 의 `target-ratio.tsx`·`menu-row.tsx` 판정을 본다)<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V1 충족(메뉴 저장 쪽) · widget `--only tc-002` green, `--only components/menu-cost-screen.test.tsx` green(7건). tc-006 은 메뉴 화면 쪽 단언(30~48줄: 메뉴 10개 유지·`메뉴 10 / 10개`·push 한 번·`menu_limit_reached` `{ menu_count: 10 }`·`menu_saved` 0건)을 지나 51줄 `03.limit_notice`(가격 안내 스텁, TASK-2)에서 멈춘다. tc-007 도 메뉴 쪽 25~27줄을 지나 36줄 가격 안내에서 멈춘다. eslint·tsc 는 부분 래퍼가 돌리지 않아 메인 전체 게이트에서 닫힌다 | skip: 새 파일 `menu-editor.tsx` 의 새 export(`MenuEditor`·`newMenuDraft`·`menuDraftOf`)뿐이고 기존 export 시그니처 변경 없음. graphify MCP 연결 실패(`CONNECTION_CLOSED`) | 1회차: limit 갈래에 `setDraft(null)` 추가, `blankAsZero` 를 `parseNumberInput` 으로 교체(+ batch 10 배지 변이) → 「한도에 막힌 뒤 화면을 다시 열면…」·「사용량과 로스율 칸을 비우고…」 포함 5건 red. 2회차: `toMenuInput` 의 `id` 를 늘 `undefined`, 판매가 오류 문구 숨김, 목표 원가율 오류 때도 저장 → 「기존 메뉴의 판매가를 고쳐…」·「이름을 비우고…」(판매가 문구 없음)·「목표 원가율에 0 을…」(띠가 `목표 0%` 로 바뀜) 3건 red. 두 회차 모두 Edit 로 되돌린 뒤 3파일 green 재확인 | 테스트: apps/web/components/menu-cost-screen.test.tsx ← V1(TC-002·TC-006 의 메뉴 화면 쪽과 AC-005 목표 원가율) — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 6<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응. N절 ①은 결과가 둘(가격 안내 이동, 다시 열면 입력 복원)이라 두 시험으로 나눴고 ④도 결과가 둘(오류·앞 값 유지, 50 에서 띠 사라짐)이라 나눴다. N절이 적은 `menu_limit_reached`·`menu_saved` 단언은 test-conventions 「쓰지 않는 것」(분석 이벤트 전송 확인)이라 넣지 않았다. 같은 단언은 tc-002·tc-006 에 있다. 축은 메뉴 저장·초안 복원·목표 원가율 셋이다<br>모킹: 대체 협력자는 가짜 navigator 하나(상한 안)<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | (ux-keys.test.ts 부분만 기록. 화면 보정·전체 게이트·V1 인수 시험 전체·`web_shot.py` 는 메인 몫) V6 충족 · static `apps/web/components/ux-keys.test.ts` 127건 green(Key 52, 목록 밖 Key 없음 1, 문구 74). 01 Key 25개와 02 Key 27개가 화면 소스에 전체 리터럴로 모두 있고 01·02 접두 리터럴 가운데 목록 밖은 0개. 명세 문구는 파일별로 확인했다(app-shell 4, 메뉴 화면 쪽 28, lib/store.ts 오류 문구 7, 재료 화면 쪽 35). 조합 문구는 소스가 쪼갠 모양대로 본다: 「메뉴 {n} / {n}개」·「목표 {n}%에 맞춘 판매가」·「재료 {n}개」·「구매 」 뒤 row_purchase·구매량과 구매가 사이 쉼표·「이 재료를 쓰는 메뉴: {목록 join}」·`aria-label` 의 `${재료 이름} 줄 삭제`·`{열 번호 + 1}열`. `GATE_PARTIAL_RESULT=green`. 부분 래퍼는 vitest 만 돌려 eslint·tsc 는 메인 전체 게이트에서 닫힌다. 빠진 Key·문구 없음(화면 소스 결함 0건). 단위 선택지 g·ml·개 글자는 lib/calc.ts 의 `UNIT_LABEL` 에서 오므로 이 시험은 unit Key 세 개만 본다 | skip: 새 시험 파일 하나만 더했고 export 가 없다. graphify MCP 도 연결 실패(`CONNECTION_CLOSED`)였다 | 돌렸다. (1) 시험 안 Key 목록에서 `01.menu_row` 를 빼 소스에만 있는 Key 를 만들자 「소스에 적힌 01·02 화면 Key 리터럴은 모두 명세 목록 안에 있다」 red(`01.menu_row` 가 목록 밖). (2) 판매가 오류 문구의 띄어쓰기를 틀리게(「넣어주세요」) 바꾸자 「lib/store.ts 에 입력 오류 판매가 문구가 있다」 red. 둘이 한 회차에 126건 중 2건 red. Edit 로 되돌린 뒤 127건 green 재확인 | 테스트: apps/web/components/ux-keys.test.ts ← V6 — 케이스 127개(Key 리터럴 52·목록 밖 Key 1·문구 74) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (모두 종류 밖: V6 이 명시한 소스 정적 대조이고 시안 대조가 못 보는 Key·문구 누락을 막는다)<br>테스트 이름: 제목 3개(`it.each` 두 개는 Key·문구마다 이름이 드러남) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 127개 = 케이스 127개, 모두 V6 대응. Key 와 문구마다 따로 둔 것은 실패 때 무엇이 빠졌는지 이름으로 바로 보이게 하려는 V6 지시이고, 서로 다른 값이라 같은 방향 반복이 아니다<br>주석 문체: 직역·의인화·자리 0건 |

마무리 확인(메인 세션, 2026-11-18):

- 전체 게이트: 화면 batch 뒤 첫 실행이 eslint `react-hooks/refs` 로 red 였다(`ingredients/ingredient-editor.tsx` 의 `TextField` 가 ref 가 든 props 묶음을 렌더 중에 읽음). props 를 풀어 받게 고친 뒤 `GATE_VERIFY_RESULT=green checks=4`. batch 12 뒤에도 green 이다.
- V1: `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance"` 에서 TC-001~005 통과. TC-006·007·008 은 가격 안내 화면(TASK-2 스텁)의 `03.*` Key 에서 red 다.
- V4: 빌드 뒤 `apps/web/out/app/index.html` 에 「메뉴 원가율을 계산해 보세요」 1건.
- V5: `ui_lint.py apps/web` 위반 0. 2026-11-18 에는 `web_shot.py` 가 `WEB_SHOT_RESULT=fail shots=0` 이었다(대상 저장소에 playwright 가 없었다). 2026-11-23 에 다시 재서 두 화면 모두 375·1280 폭에서 가로 넘침이 없다(아래 「검토 지적 재작업」). 키보드 순회는 미확인이다.
- 리뷰 반영(1회): 동의 전에 보류한 화면 이벤트가 다른 화면으로 옮긴 뒤 허용해도 나가던 것을 고쳤다(ADR 2절 「다른 화면으로 가면 버린다」). 보류할 때 경로를 함께 두고 허용 시점 경로와 다르면 버린다. `parseNumberInput` 은 유한한 수만 받게 했다. 테스트: `apps/web/lib/analytics.test.ts` 「보류한 뒤 다른 화면으로 옮겨서 허용하면 앞 화면의 이벤트는 버린다」, `apps/web/lib/format.test.ts` 「Infinity 처럼 유한하지 않은 값은 NaN 이다」. revert-to-red: 두 조건을 Edit 로 빼고 돌리니 30건 중 이 2건이 red(`expected Infinity to be NaN`, analytics.test.ts:135), 복구 뒤 전체 게이트 green.
- 리뷰에서 넘긴 것: `canGoBack` 표지가 한 번 서면 지워지지 않는 점(가격 안내 닫기는 TASK-2), 375 폭 레시피 줄 폭 확인(데이터가 있어야 열리는 화면이라 2026-11-23 측정에도 들지 않았다), 줄별 접근 이름·`nav` 이름·저장소 원소 모양 검증(제안 등급).
- `next dev` 가 만든 `apps/web/AGENTS.md` 는 이 task 범위 밖이라 커밋하지 않고 지웠다.

검토 지적 재작업(메인 세션, 2026-11-23):

- 지적 F-1(V5 의 두 폭 가로 넘침 확인이 실행되지 않았다)은 맞다. 코드는 바꾸지 않고 빠진 측정을 돌려 기록을 고쳤다.
- 측정 방법: `apps/web` 에서 `npm install --no-save playwright@1.55.0` 으로 playwright 를 임시로 받았다. `package.json`·`package-lock.json` 은 그대로다(`git status --short` 에 두 파일 없음). 브라우저는 이 기기 캐시의 chromium 1187 판을 썼다.
- 명령: `python3 ~/.ai-config/scripts/ultra/web_shot.py --out .shots/TASK-1 /app/ /app/ingredients/` → `WEB_SHOT_RESULT=ok shots=6`.

| 화면 | 폭 | HTTP | scrollWidth / innerWidth | scrollY | 콘솔 오류 | 판정 |
|---|---|---|---|---|---|---|
| `/app/` | 375 | 200 | 375 / 375 | 0 | 0 | 통과 |
| `/app/` | 1280 | 200 | 1280 / 1280 | 0 | 0 | 통과 |
| `/app/` | 375 다크 | 200 | 375 / 375 | 0 | 0 | 통과 |
| `/app/ingredients/` | 375 | 200 | 375 / 375 | 0 | 0 | 통과 |
| `/app/ingredients/` | 1280 | 200 | 1280 / 1280 | 0 | 0 | 통과 |
| `/app/ingredients/` | 375 다크 | 200 | 375 / 375 | 0 | 0 | 통과 |

- 잰 상태는 저장된 데이터가 없는 첫 방문 화면이다(`/app/` 빈 상태, `/app/ingredients/` 빈 상태와 새 재료 입력 묶음). 래퍼가 `localStorage` 를 채우지 못해 메뉴·재료가 있는 목록과 레시피 줄은 찍지 못했다.
- 그래서 375 폭 레시피 줄은 여전히 실측이 없다. 소스로는 `components/menu-cost/menu-editor.tsx` 167줄 재료 select 가 48줄 `w-full min-w-0` 을 쓰고 180·193줄 사용량·로스율 칸이 `w-21`·`w-15` `shrink-0` 이라 고정 폭 칸이 줄을 밀어내지 않는다. 이 항목은 V5 문구(두 경로의 두 폭) 밖이지만 미확인으로 남긴다.
- 찍은 여섯 장을 눈으로 봤다. 375 폭에서 머리줄·탭·빈 상태 안내·새 재료 입력 묶음이 잘리지 않고 다크에서 글자와 버튼이 읽힌다.
- `.shots/` 와 `next dev` 가 다시 만든 `apps/web/AGENTS.md` 는 커밋하지 않았다.

## N. Notes

착수 지점: 8bc60e3

batch 별 구현 지침. 워커는 해당 batch 의 항목만 읽는다. 문구는 모두 brief 4.1·4.2 의 「보이는 문구」 표 그대로 쓰고 새로 짓지 않는다. 아래 `01.`·`02.` 는 `data-ux-key` 값의 `ux.menu_cost_ratio_calculator.` 뒤 부분이다.

**batch 1 (calc·format)**
- `unitPrice = purchasePrice / purchaseQty`, `lineCost = qty / (1 - lossRate / 100) * unitPrice`.
- `costMenu`: 줄 원가 합을 `Math.round`(재료 id 를 못 찾는 줄은 뺀다, 줄이 없으면 0). ratio = `Math.round(cost * 1000 / price) / 10`(`price <= 0` 이면 0). `overTarget = ratio > targetRatio`(반올림한 값 기준). `suggestedPrice` 필드는 `overTarget` 일 때만 값, 아니면 `null`. 함수 `suggestedPrice = Math.ceil(cost / targetRatio) * 100`.
- `format.ts`: `Intl.NumberFormat('ko-KR')`. `formatRatio = toFixed(1) + '%'`(30 → `30.0%`). `formatUnitPrice` 는 단가를 소수 첫째 자리로 반올림하고 `.0` 을 떼며 단위는 `UNIT_LABEL`. `parseNumberInput` 은 앞뒤 공백·쉼표를 지우고 빈 값·비숫자는 `NaN`.
- calc 시험 경계: 1350 → 30.0(비초과), 1351 → 30.0(비초과, 표시값과 판정 일치), 1355 → 30.1(초과), 재료 없음, 로스율 0·90, 100원 올림(1500 → 5000). format 시험: 1156·0·음수, `30.0%`, 30원/g·2.5원/ml·2.7원/ml·개·천 단위 단가, `parseNumberInput` 빈 값·`1,000`·`abc`.

**batch 2·3 (store)**
- 파일 머리 `eslint-disable` 는 batch 3 에서 지운다. 추가 export: `parseData(raw: string | null): AppData`(빈 값·JSON 아님·`schemaVersion !== 1`·배열 아님은 `emptyData()`, `targetRatio` 가 숫자가 아니면 30), `countPriceChanges(before, after)`(id 가 같고 구매가가 다른 재료 수), `daysSinceFirstSave(data, now)`(`firstMenuSavedAt` 가 `null` 이면 `null`, 아니면 `Math.floor((now - 첫 저장) / 86400000)`).
- `loadData(storage?)`: `window` 가 없거나 접근이 예외면 `emptyData()`. `saveData` 는 예외를 삼킨다(판정 요약 4).
- 오류 문구는 brief 4.1·4.2 의 「입력 오류」 행 그대로(메뉴 이름·판매가·로스율·목표 원가율·재료 이름·구매량·구매가 일곱 가지). 검사는 `!(x >= 1)` 꼴로 써 `NaN` 이 통과하지 못하게 한다.
- `saveMenu(data, input, now = new Date())`: 검증 순서 name → price → 각 줄 lossRate(0~90). 오류가 있으면 `invalid` 로 끝내고 한도는 보지 않는다. 오류가 없고 `input.id` 가 없는데 `menus.length >= FREE_MENU_LIMIT` 이면 `{ ok: false, reason: 'limit' }`(데이터는 같은 객체). 저장하면 `firstMenuSavedAt ??= now.toISOString()`, 수정은 같은 자리에 덮어쓴다. 이름은 앞뒤 공백을 지운다. `saveIngredient` 도 같은 방식이고 `limit` 은 없다.
- 시험은 node 환경에서 메모리 `Storage` 를 넘긴다. 한도 시험은 시험 안에서 메뉴 10개를 만든다.

**batch 4 (draft·nav)**
- `loadDraft<T>`: 값이 없거나 JSON 이 아니면 `null`. `saveDraft`: `null` 이면 `removeItem`, 아니면 `JSON.stringify`. 저장소 예외는 삼킨다. 기본 저장소는 `window.sessionStorage`(`window` 가 없으면 아무것도 안 한다).
- `createAppNavigator(router: { push(h: string): void; back(): void }, storage?: Storage): AppNavigator` 를 내보내고 `useAppNavigator` 는 `useMemo` 로 이것을 감싼다(같은 객체를 돌려주는 기존 성질 유지). `push` 는 sessionStorage 키 `mcr.nav.inapp.v1` 에 `'1'` 을 쓰고 `router.push`. `canGoBack` 은 그 값이 `'1'` 인지(예외는 `false`).

**batch 5 (paste)**
- 탭이 하나라도 있으면 `\t`, 없으면 `,` 로 나눈다. 줄 끝 `\r`·공백뿐인 줄 제거, `columnCount` 는 가장 긴 줄, 칸은 trim 하지 않는다(`buildPreview` 가 한다), 열 번호는 0 부터.
- `buildPreview`: 금액은 쉼표·「원」·공백을 지운 뒤 `/^\d+$/` 이고 0 보다 클 때만 읽고 못 읽는 줄(머리줄·칸 모자란 줄)은 뺀다. `index` 는 `table.rows` 원래 줄 번호. 이름 맞춤은 trim 한 품목과 재료 이름이 정확히 같은 첫 재료. `skipped: false`.
- `applyPreview`: `match` 가 있고 `skipped` 가 아닌 줄만 순서대로 반영(같은 재료가 겹치면 뒤 줄이 이긴다). 구매량은 그대로, `changed` 는 최종 구매가가 처음과 다른 재료 수, 입력 `data` 는 바꾸지 않는다.

**batch 6 (analytics)**
- 전역 선언 `Window.dataLayer?: unknown[]`·`Window.gtag?`. `getConsent` 는 `mcr.consent.v1` 평문 `accepted`·`rejected` 만 인정, 나머지는 `null`.
- 모듈 상태 `pending`(보류 한 건). `trackView`: `accepted` 면 즉시, `rejected` 면 버림, `null` 이면 `pending` 을 덮어쓴다. `track`: `accepted` 일 때만 보내고 보류하지 않는다. `setConsent`: 값을 저장한 뒤 `accepted` 면 `pending` 을 보내고 비우며 `rejected` 면 버린다.
- 보내기 전 `ensureGtag()`: `window.dataLayer ??= []`, `window.gtag ??= function () { window.dataLayer.push(arguments) }`. 측정 ID 가 있을 때만 한 번 `gtag('js', new Date())`·`gtag('config', id, { send_page_view: false })` 와 gtag 스크립트 태그를 싣는다. 이벤트는 `window.gtag('event', name, params)`.
- 시험은 `// @vitest-environment jsdom` 과 `vi.resetModules()` 후 동적 import 로 모듈 상태를 초기화한다(시험 전용 export 없음).

**batch 7 (공용 틀·재료 목록)**
- `globals.css`: `@theme` 에 글꼴(시스템 한글 산세리프, 웹폰트 없음)·Tailwind 기본 단계에 없는 글자 크기 15·17·반경(배지 6·컨트롤 8·묶음 12)을 더한다. 전역 `:focus-visible { outline: 3px solid var(--primary); outline-offset: 2px }`, `prefers-reduced-motion` 에서 전환 제거. hex 는 이미 있는 변수만 참조한다.
- `use-storage.ts`: `useAppData(): { data; update(next) }`(`localStorage` 키 `mcr.data.v1`, 서버 스냅샷은 모듈 상수 `emptyData()`), `useDraft<T>(key): [T | null, (next: T | null) => void]`(sessionStorage, 서버 스냅샷 `null`). 원문 문자열이 같으면 캐시한 객체를 주고, 쓰면 구독자에게 알리며 `storage` 이벤트도 듣는다.
- `app-shell.tsx`: `AppShell({ screen: '01' | '02', navigator, children })`. 머리줄 52(「메뉴 원가표」, 오른쪽 「유료 기능」), 탭 46(「메뉴 원가」·「재료 단가표」, 지금 탭 `aria-current="page"`), 최대 폭 640 한 열, 본문 래퍼 `padding-bottom: var(--consent-banner-h, 0px)`. 링크·탭은 `<a href>` 이고 일반 왼쪽 클릭만 `preventDefault` 뒤 `navigator.push`(`ROUTES.pricing('nav')`·`ROUTES.ingredients`·`ROUTES.app`). Key 는 화면 번호별 리터럴 맵으로 달아 ux-keys 시험이 리터럴을 센다.
- `ingredients-screen.tsx`: 재료 0개면 빈 상태 제목·설명, 있으면 목록 머리 「재료 N개」(「재료 추가」 는 batch 8)·줄 `02.ingredient_row`. 줄 머리는 첫 `button`(`pressableOf` 가 누른다)이고 그 안에 `02.row_name`·`02.row_purchase`·`02.row_price`·`02.row_unit_price`(「구매 」 라벨은 키 밖, `02.row_purchase` 는 `1,000g` 만). 편집기는 줄 요소 밖 같은 `li` 안에 둔다.

**batch 8 (재료 입력 묶음)**
- 열림: 재료 0개면 항상 열려 있고(초안이 없으면 빈 값), 「재료 추가」(`02.ingredient_add`)는 빈 초안을 쓰며 한 번 더 누르면 지우고, 줄 머리는 그 재료의 초안을 쓰며 다시 누르면 지운다. 입력마다 `useDraft` 를 고친다.
- 입력: `02.name_input`·`02.qty_input`·세 칸 분할 `02.unit_g`·`02.unit_ml`·`02.unit_ea`(`aria-pressed`, 처음 g)·`02.price_input`(단위 「원」)·`02.ingredient_save`. 라벨·자리표시·「새 재료」 제목은 brief 4.2 그대로. 오류는 입력란 아래, 테두리 `border-error`, `aria-invalid`·`aria-describedby`. 저장 실패 시 첫 오류 입력으로 포커스.
- 저장 성공: 초안을 지우고 데이터 갱신. `countPriceChanges(before, after) > 0` 일 때만 `price_updated`(`method: 'manual'`, `item_count`, `days_since_first_save: daysSinceFirstSave(before, new Date())`). 새 재료·값 그대로 저장은 보내지 않는다.
- 삭제(펼친 재료에만): `menusUsing` 이 비어 있으면 바로 `deleteIngredient`, 있으면 같은 자리에 「이 재료를 쓰는 메뉴: 이름, 이름」·「그래도 삭제」·「삭제 취소」. 확인 상태는 편집기의 지역 상태이고 `key={ingredientId}` 로 줄이 바뀌면 초기화된다.
- 시험(`ingredients-screen.test.tsx`): 세 오류 문구, 삭제 확인(쓰는 메뉴 있음: 그래도 삭제 뒤 재료 사라지고 메뉴는 남고 레시피 줄만 빠짐, 삭제 취소 유지, 없음: 바로 삭제), 이름만 바꾼 저장은 `price_updated` 없음(`seedConsent()` 사용).

**batch 9 (붙여넣기 묶음)**
- 재료가 1개 이상일 때만 목록 아래에 보인다. `02.paste_input`(`textarea`, `aria-label` 「붙여 넣을 표」)·`02.item_column`·`02.amount_column`(둘 다 select, `1열`~`N열`, 처음 1열·2열, 열이 하나면 둘 다 1열). 글·열을 바꾸면 `overrides` 초기화(A8).
- 미리보기 줄 `02.preview_row` 안에 `02.preview_item`, 맞은 줄은 `02.preview_before`·`02.preview_after`(`formatWon`), 안 맞은 줄은 `02.preview_nomatch`(`bg-warn-tint` + `text-on-warn`)·`02.preview_pick`(select, 첫 선택지 「재료 고르기」)·`02.preview_skip`. `02.paste_cancel` 은 아무것도 안 바꾸고 비우고 `02.paste_apply` 는 맞춘 줄이 없으면 `disabled`. 제목·머리·안내 문구는 brief 4.2 그대로.
- 적용: `applyPreview` → 데이터 갱신 → `changed > 0` 이면 `price_updated`(`method: 'paste'`, `item_count: changed`, `days_since_first_save`) → 묶음 비움.
- 시험 추가: 안 맞은 줄 고르기 뒤 일반 줄, 건너뛰기 뒤 적용에서 빠짐, 맞은 줄이 없으면 적용 비활성.

**batch 10 (메뉴 목록·빈 상태)**
- `MenuCostScreen`: `AppShell screen="01"` 안. 마운트 effect 에서 `trackView({ name: 'page_view', params: { page_location: window.location.href } })` 한 번. 메뉴 0개면 `EmptyState`, 있으면 목표 원가율 줄·목록·`01.menu_add`.
- `EmptyState`: 제목·설명·번호 단 두 단계(문구는 brief 4.1 그대로, 설명이 meta description 과 같은 문장). 1단계 `01.empty_add_ingredient` 는 `<a>` 를 버튼 모양으로 두고 `navigator.push(ROUTES.ingredients)`, 2단계 `01.empty_add_menu` 는 `<button>` 이고 재료가 0개면 `disabled` 에 「재료를 하나 넣으면 열립니다.」 를 아래에 보인다.
- `target-ratio.tsx`: `01.target_ratio` 입력과 `01.menu_count`(요소 텍스트가 「메뉴 N / 10개」 하나뿐이어야 한다). `setTargetRatio` 가 `ok` 면 저장, 아니면 입력란 아래에 오류 문구를 보이고 앞 값을 쓴다. 입력 글자는 지역 상태(없으면 저장된 값)이고 포커스를 잃으면 저장된 값으로 되돌린다.
- `menu-row.tsx`: `li` > `01.menu_row`(줄 머리 `01.menu_toggle` 버튼 하나 + 띠). 버튼 안에 `01.menu_name`·`01.menu_price`·`01.menu_ratio`·`01.menu_cost`·`01.menu_margin`(키 요소는 값만, 라벨 「판매가」·「원가」·「마진」 은 밖). `overTarget` 이면 `01.over_target`(삼각 아이콘 `aria-hidden` + 「목표 초과」, 요소 텍스트는 정확히 그 글자)와 `bg-warn-tint` 띠의 「목표 {target}%에 맞춘 판매가」 + `01.suggested_price`. 아니면 둘 다 DOM 에 없다. 값은 매 렌더 `costMenu` 로 계산한다.
- 목록 한 장은 `surface` 면 하나에 `hairline` 구분(카드·그림자 없음). 이 batch 의 줄 머리는 편집기 없이 눌리기만 한다(batch 11 이 연다).

**batch 11 (메뉴 편집기)**
- 열림: `useDraft<MenuDraft>(MENU_DRAFT_KEY)`. 줄 머리는 그 메뉴의 초안(숫자는 문자열)을 쓰고 다시 누르면 지운다. `01.menu_add`·`01.empty_add_menu` 는 빈 초안(`menuId: null`, 레시피 줄 하나 `ingredientId: null`, 로스율 `'0'`)을 쓴다. 빈 상태에서 초안이 있으면 2단계 버튼 자리에 편집기를 두고, 새 메뉴 편집기가 열려 있으면 `01.menu_add` 를 숨긴다.
- 입력: `01.name_input`·`01.price_input`(단위 「원」), 열 머리 「레시피 재료」·「사용량」·「로스율」, 줄마다 `01.line_ingredient`(select, 첫 선택지 「재료 고르기」, 고르면 사용량 단위 글자가 바뀐다)·`01.line_qty`·`01.line_loss`(단위 「%」)·`01.line_remove`(`aria-label` `{재료 이름} 줄 삭제`, 안 골랐으면 「레시피 줄 삭제」). 그 밖 `01.line_add`·`01.menu_cancel`(초안을 지우고 접는다)·`01.menu_save`.
- 저장: `MenuInput` 으로 바꿔(A5) `saveMenu`. `invalid`: 필드별 오류를 입력란 아래·테두리에 보이고 첫 오류에 포커스(지표 없음). `limit`: `menu_limit_reached`(`menu_count: data.menus.length`) 뒤 초안을 두고 `navigator.push(ROUTES.pricing('limit_reached'))`. `ok`: 데이터 갱신·초안 삭제·`menu_saved`(`menu_count`: 저장 뒤 메뉴 수, `ingredient_count`: 저장된 메뉴의 레시피 줄 수).
- 시험(`menu-cost-screen.test.tsx`): ① 메뉴 10개 + 새 메뉴 저장 → `push('/pricing/?source=limit_reached')`·`menu_limit_reached` `{ menu_count: 10 }`·`loadData().menus` 10개 그대로·`mcr.draft.menu.v1` 에 입력이 남음·다시 렌더하면 같은 편집기와 입력값이 열림, ② 10개 상태에서 기존 메뉴 수정은 성공하고 `push` 없음, ③ 이름 비움·판매가 0·로스율 91 의 오류 문구와 `menu_saved` 없음, ④ 목표 원가율 0 → 오류 문구와 앞 값 유지, 50 으로 바꾸면 목표 초과 띠가 사라지고 「목표 50%」 로 바뀜.

**batch 12 (정적 검사·보정)**
- `ux-keys.test.ts`(node 환경, `fs` 로 `components/**/*.tsx` 읽기): 시험 안 목록에 brief 4.1 의 25개 키와 4.2 의 27개 키를 적고 각 키가 `ux.menu_cost_ratio_calculator.<키>` 리터럴로 소스에 있는지 센다. 문구는 예시 값이 아닌 라벨·버튼·오류·빈 상태·안내 문구가 소스에 있는지 센다(조합 문구 「목표 」 + 「%에 맞춘 판매가」 는 쪼갠 조각으로).
- 마무리: 전체 `gate_verify.sh`, V1 명령, `ui_lint.py apps/web`, `web_shot.py` 로 `/app/`·`/app/ingredients/` 를 375·1280 에서 찍고(빈 상태·시드 상태) `scrollWidth <= innerWidth` 결과와 brief 4.1·4.2 배치 대조를 PR 본문에 적는다. 어긋나면 이 batch 에서 `globals.css`·화면 파일을 고친다. 다크에서 황색 띠 글자 대비도 한 번 본다.

**UI 대조(brief 4.1·4.2 대비 다르게 간 곳)**: 판정 요약 2·3·5·6 네 곳뿐이다. 그 밖 배치·요소·Key 는 4.1·4.2 와 같다.
