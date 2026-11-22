<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-23
last-reviewed: 2026-11-23
status: active
epic-key: menu-cost-ratio-calculator
task-id: TASK-2
input-docs:
  - .planning/epics/menu-cost-ratio-calculator/brief.md
  - .planning/epics/menu-cost-ratio-calculator/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 가격 안내·사전 등록, 동의 배너, SEO 파일, 바닥 법적 링크(통합 흐름)

## 판정 요약

- 만드는 것: 사전 등록 클라이언트(`lib/preregister.ts`)와 보안 규칙, 가격 안내 화면(`PricingScreen`)과 동의 배너(`ConsentBanner`), 레이아웃 바닥 법적 링크, 세 페이지의 메타·JSON-LD, sitemap·robots·llms.txt 를 채운다. 인수 시험 TC-006·007·008 을 green 으로 만든다. 9 batch 이고 화면 batch 는 5·6·7·8 이다.
- 지금 판정할 것(task V·brief·청사진과 다르게 가는 결정과 명세에 없어 기본값으로 정한 것. 무인이라 가장 관습적인 쪽으로 정했다):
  1. `/pricing/` 첫 HTML 에 본문을 싣는다. 지금 `page.tsx` 는 `<Suspense fallback={null}>` 아래에서 `useSearchParams` 를 부른다. 정적 내보내기에서 이 호출은 경계 안쪽을 클라이언트 렌더로 돌리므로 `out/pricing/index.html` 에 h1 이 0개가 된다. 그러면 V4 의 `page_h1_not_one` 이 나오고 ADR 2절(「HTML 본문에 글이 들어 있다」)도 어긴다. task 2절은 `page.tsx` 의 `?source` 읽기만 적었지만, fallback 에 효과 없는 같은 화면(`PricingFallback`)을 둔다. `screen-hosts.tsx`·`PricingHost` 는 고치지 않는다.
  2. Open Graph 이미지를 PNG 가 아니라 `apps/web/public/og-image.svg` 로 둔다. task 2절은 `opengraph-image.png` 같은 정적 파일을 말하지만 이 세션의 도구로는 PNG 바이너리를 쓸 수 없다. `next/og` 동적 이미지는 정적 내보내기에서 확장자 없는 파일이 나올 수 있어 배제했다. V5 는 `og:image` 태그 존재만 본다. 실제 공유 미리보기용 PNG 는 미결 사안으로 올린다.
  3. 바닥 링크 이름을 「개인정보 처리방침」(`/privacy/`)·「운영자 정보」(`/operator/`)로 한다. brief 4.3절에 바닥 링크 문구 표가 없다. 「운영자 정보」 는 내가 정했다.
  4. `/pricing/` 의 title·description 과 `/app/ingredients/` 의 title·description 은 명세에 없다. `/pricing/` 은 title 「유료 기능과 가격 안내 | 메뉴 원가표」, description 「메뉴 무제한, 단가 변동 이력, 인쇄용 원가표를 월 3,900원 또는 연 39,000원에 준비하고 있습니다. 지금은 결제하지 않고 이메일로 출시 알림을 받을 수 있습니다.」 다. `/app/ingredients/` 는 title 「재료 단가표 | 메뉴 원가표」, description 은 UX-02 빈 상태 설명(noindex)이다. `/app/` 값은 ADR 2절이 정했다.
  5. 이메일은 앞뒤 공백을 걷은 뒤 `isValidEmail` 로 본다(명세에 없음, 입력 편의). `isValidEmail` 자체는 공백 든 값을 거부한다.
  6. `/__/firebase/init.json` 을 못 읽을 때: `fetch` 가 던지면(네트워크 끊김) `offline`, 응답이 2xx 가 아니면 `server`. ADR 2절은 Firestore 오류 코드와 10초만 말한다. 10초 시간 제한은 설정 읽기와 쓰기를 합친 값이다.
  7. 가격 안내 닫기에서 앞 화면이 없으면(`canGoBack()` false) `navigator.push('/app/')` 로 간다. `AppNavigator` 에 `replace` 가 없다.
  8. `preregister_submitted` 는 상태를 done 으로 바꾸는 같은 동기 구간에서 보낸다. effect 로 미루면 TC-008 이 「등록되었습니다.」 를 본 직후 이벤트 수를 셀 때 아직 안 와 있을 수 있다.
  9. `SoftwareApplication` JSON-LD 의 `offers` 는 `price: "0"`, `priceCurrency: "KRW"` 로 둔다(10개까지 무료). `applicationCategory` 는 `BusinessApplication`, `operatingSystem` 은 `Web` 이다.
  10. task 2절 목록 밖 파일을 더한다: `lib/firestore-rules.test.ts`(V7 의 읽기·수정·삭제 차단 관측), `lib/site.test.ts`, `lib/build-output.test.ts`(빌드 뒤 `out/` 검사), `components/consent-banner.test.tsx`, `components/pricing-screen.test.tsx`, `components/pricing-keys.test.ts`(TASK-1 의 `ux-keys.test.ts` 가 「화면 03 은 TASK-2 몫」 이라고 비워 둔 자리), `public/og-image.svg`, `components/pricing/*`, `components/icons.tsx`.
- 남은 위험: (가) V4 는 `out/index.html` 이 없어 나는 여섯 코드와 `faq_missing` 일곱 건이 남는 것이 정상이다. 처리는 INDEX N절 상류 확인이다. (나) `/privacy/`·`/operator/` 페이지는 S6 가 만든다. 그 전에는 두 링크가 404 다. (다) V1 의 에뮬레이터 명령, V4 `seo_static`, V6 `ui_lint`·`web_shot` 은 메인 워커가 마지막에 직접 돌린다. (라) Firestore Lite 가 vitest(jsdom)에서 풀리는 번들 판과 에뮬레이터 호스트 문자열 모양은 돌려 봐야 안다(5절). (마) 바닥 링크는 화면 본문(`min-h-dvh`) 아래라 스크롤해야 보인다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 공유 미리보기용 Open Graph PNG(1200x630) | 디자이너 또는 사람 | `apps/web/public/og-image.png` 를 두고 `lib/site.ts` 의 `OG_IMAGE_PATH` 한 줄을 바꾼다. 그 전까지 `og:image` 는 SVG 를 가리켜 카카오톡·페이스북 미리보기에는 그림이 안 뜰 수 있다 |
| 바닥 링크 「운영자 정보」 와 가격 안내 title·description 문구 | S3 화면 명세 | 확정 문구를 명세에 더한다. 지금 값은 판정 요약 3·4번이다 |
| 운영 Firebase 웹 앱 등록과 `firestore.rules` 배포, `/privacy/`·`/operator/` 페이지 | S6 | ADR N절 몫이다. 이 task 시험은 에뮬레이터만 본다 |

## 1. 가정·전제

- A1: 컨테이너는 ADR-0001 2절의 라우트 `/pricing/` 다. 대안은 둘 다 배제한다. 모달·바텀시트는 정적 HTML 본문이 없어 색인(PRD 5절)이 안 되고 `?source` 로 바로 들어오는 경우를 못 받는다. 화면 안 요소(메뉴 원가 화면 안 패널)는 11번째 저장 뒤 초안을 둔 채 앞 화면으로 돌아가는 pop 과 맞지 않는다. UXDR-0001 의 「메뉴 원가 화면 위에 쌓는다」 는 `navigator.push`·`back` 으로 구현된다(TASK-1 이 이미 push 한다).
- A2: 화면 본문은 상태 전이만 `PreregisterForm` 안에 두고(`idle`·`invalid`·`sending`·`offline`·`server`·`done`), 머리줄·한도 안내·유료 기능 셋은 효과 없는 `PricingView` 로 뺀다. `PricingView` 와 `PreregisterForm` 은 마운트 때 지표를 보내지 않아서 `PricingFallback`(첫 HTML 용)에 써도 `pricing_viewed` 가 헛으로 나가지 않는다. 지표는 `PricingScreen` 의 effect 한 곳(`trackView`)뿐이다.
- A3: `pricing_viewed` 는 화면당 한 번이다. `useRef` 로 StrictMode 개발 중복 effect 를 막는다. 동의 전 보류와 「통계 허용」 뒤 한 번 전송은 TASK-1 의 `trackView`·`setConsent` 가 이미 한다(읽어서 확인했다).
- A4: 동의 배너는 서버 렌더에서 `null` 이다. 서버 스냅샷 `false`, 클라이언트 스냅샷 `getConsent() === null` 인 `useSyncExternalStore` 로 보인다. effect 안 `setState` 는 `eslint-config-next` 16 규칙이 막아서 쓰지 않는다. 저장소 쓰기가 막혀 값이 안 남아도 버튼을 누르면 `answered` 상태로 배너를 숨긴다.
- A5: 배너 높이는 `document.documentElement` 의 `--consent-banner-h` 에 넣는다(`globals.css` 의 `pb-consent` 유틸리티와 `AppShell` 이 이미 읽는다). `ResizeObserver` 가 없는 jsdom 에서는 처음 한 번만 잰다. 배너가 사라지면 변수를 지운다. 배너는 포커스를 가두지 않는다(`role="region"`, `aria-modal` 없음).
- A6: 요금 주기는 네이티브 `<input type="radio">` 둘이고 UX Key 는 input 자신에 단다(시험의 `isChosen` 이 `checked` 를 읽는다). 이메일은 `type="email"` + `<form noValidate>` 라서 브라우저 기본 검증이 보내기를 막지 않고 우리 오류 문구가 뜬다.
- A7: Firebase 는 `firebase/app`·`firebase/firestore/lite` 를 보내는 순간에만 동적 `import()` 한다(첫 HTML·번들 크기). `firebase` 13.3 은 `apps/web/package.json` 에 이미 있어 의존성을 더하지 않는다. 에뮬레이터 호스트는 옵션 `emulatorHost`, 없으면 번들에 박힌 `process.env.PREREGISTER_EMULATOR_HOST`(빈 문자열이면 없음)다(`next.config.ts` 가 이미 env 로 넣는다). 앱 이름은 고정 `preregister` 로 `getApps()` 에서 찾아 재사용해 중복 `initializeApp` 을 막는다.
- A8: `createdAt` 은 `serverTimestamp()` 다. 저장 문서 키는 `email`·`plan`·`createdAt` 셋뿐이다. 이메일 값은 지표에 싣지 않는다.
- A9: 바닥 링크는 서버 렌더 레이아웃의 `<footer>` 에 평범한 `<a>` 로 둔다(`next/link` 는 아직 없는 `/privacy/` 를 미리 불러오려 한다). 푸터에도 `pb-consent` 를 줘서 배너가 푸터를 가리지 않게 한다.
- A10: 새 아이콘(닫기·완료·돌아가는 아이콘)은 `icons.tsx` 의 `LineIcon` 한 세트에 더한다. 모두 `aria-hidden` 장식이다. 한도 안내와 연결 실패 줄은 황색 경고 색(DESIGN.md 가 목표 초과·맞춤 판매가·맞는 재료 없음에만 쓰라고 한 역할)을 쓰지 않는다. 한도 안내는 surface 면 + line 테두리, 실패 문구는 error 색 글자 + `WarningIcon` 이다.

## 2. 영향 파일

모두 worktree 에서 Read·Glob 으로 실재를 확인했다(신규 파일은 부모 디렉토리 실재를 확인했고 `apps/web/public/` 은 없으므로 batch 9 에서 만든다). 화면 파일(.tsx 컴포넌트·.css)을 바꾸는 batch 는 5·6·7·8 이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/preregister.ts` | 수정 | 스텁(`isValidEmail` 이 늘 false, `submit` 이 늘 `server`)을 ADR 2절로 채운다. 맨 윗줄 eslint-disable 을 지운다 | read |
| `apps/web/lib/preregister.test.ts` | 신규 | V2 `isValidEmail` 단언, 오류 분류, 10초 제한, 오프라인 분기 | read |
| `firestore.rules` | 수정 | 전부 거부에서 `preregistrations` create 만 연다 | read |
| `apps/web/lib/firestore-rules.test.ts` | 신규 | V7 규칙 글 검사 + 에뮬레이터가 있을 때 읽기·수정·삭제·다른 컬렉션·잘못된 payload 거부 관측 | read |
| `apps/web/lib/site.ts` | 수정 | 절대 주소·쪽별 `Metadata`·`SoftwareApplication` JSON-LD·llms 본문 도우미 | read |
| `apps/web/lib/site.test.ts` | 신규 | 주소 우선순위·빈 주소·끝 슬래시·메타 모양·설명 문장 어긋남 방지 | read |
| `apps/web/app/sitemap.ts` | 수정 | `/app/`·`/pricing/` loc(스텁은 빈 배열) | read |
| `apps/web/app/robots.ts` | 수정 | 검색 봇을 막지 않고 Sitemap 줄(스텁은 빈 규칙) | read |
| `apps/web/app/llms.txt/route.ts` | 수정 | llms.txt 본문(스텁은 빈 문자열) | read |
| `apps/web/components/consent-banner.tsx` | 수정 | 스텁(`null`)을 동의 띠로 채운다 | read |
| `apps/web/components/consent-banner.test.tsx` | 신규 | 조건부 렌더·선택 저장·높이 변수 | read |
| `apps/web/app/layout.tsx` | 수정 | 바닥 법적 링크 `<footer>`. `ConsentBanner`·`metadataBase` 는 이미 있어 그대로 둔다 | read |
| `apps/web/components/pricing/pricing-view.tsx` | 신규 | 효과 없는 면: 머리줄·닫기·한도 안내·제목·유료 기능 셋 | read |
| `apps/web/components/pricing-screen.tsx` | 수정 | 스텁(`<div />`)을 `PricingScreen`·`PricingFallback` 으로 채운다 | read |
| `apps/web/components/icons.tsx` | 수정 | `CloseIcon`·`CheckIcon`·`SpinnerIcon` 추가(기존 export 는 그대로) | read |
| `apps/web/components/pricing-screen.test.tsx` | 신규 | 한도 안내 조건부 렌더·닫기 갈래·형식 오류·서버 실패·재시도·fallback 무이벤트 | read |
| `apps/web/components/pricing/preregister-form.tsx` | 신규 | 요금 주기·이메일·보내기 상태·결제 안내·완료 | read |
| `apps/web/components/pricing-keys.test.ts` | 신규 | 화면 03 Key 17개와 명세 문구가 소스에 있는지 정적 확인 | read |
| `apps/web/app/pricing/page.tsx` | 수정 | `metadata`(쪽별 title·description·OG)와 Suspense fallback 을 `PricingFallback` 으로 | read |
| `apps/web/app/app/page.tsx` | 수정 | `metadata`(ADR 2절 제목·설명)와 `SoftwareApplication` JSON-LD | read |
| `apps/web/app/app/ingredients/page.tsx` | 수정 | `metadata`(제목·설명·OG)에 기존 `noindex` 를 유지 | read |
| `apps/web/public/og-image.svg` | 신규 | Open Graph 이미지 자리(판정 요약 2번) | read |
| `apps/web/lib/build-output.test.ts` | 신규 | 빌드 뒤 `out/` 의 V3·V5 파일과 문자열 검사(`out/` 가 없으면 건너뜀) | read |

고치지 않고 읽기만 한 파일: `apps/web/components/screen-hosts.tsx`(`PricingHost` 가 이미 `?source` 를 읽고 `nav` 로 떨어뜨린다), `apps/web/lib/analytics.ts`·`nav.ts`·`format.ts`·`draft.ts`, `apps/web/components/app-shell.tsx`, `apps/web/app/globals.css`(`pb-consent`·색 토큰이 이미 있어 CSS 변경이 없다), `apps/web/next.config.ts`(`PREREGISTER_EMULATOR_HOST` env 가 이미 있다), `apps/web/package.json`(`firebase` 13.3 이 이미 있다).

**손대지 말 것**: `apps/web/test/**`(QA 소유, 지원 파일 `support/*` 포함)와 `apps/web/vitest.config.ts`, `firebase.json`·`.firebaserc`·`.github/**`(인프라 소유), `.planning` 의 task·brief·context 파일, TASK-1 의 화면(`menu-cost-screen.tsx`·`ingredients-screen.tsx`·`app-shell.tsx`·`menu-cost/*`·`ingredients/*`)과 `lib/*` 일곱 개(`analytics.ts`·`nav.ts`·`draft.ts` 포함), `ux-keys.test.ts`. 이 파일들을 고치면 검증이 scope_violation 으로 막는다.

## 3. Commit 로드맵

각 batch 는 1 책임이고 파일 4개 이하다. batch 가 끝날 때마다 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --only <시험 파일>` 로 그 batch 의 시험만 돌리고, 커밋 전 마지막 한 번은 `--only` 없이 `--base origin/epic/menu-cost-ratio-calculator` 로 전체를 돌린다(인수 시험 TC-008 과 V1 에뮬레이터 명령은 `--only` 로 못 돌려서 메인 워커가 따로 돌린다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 사전 등록 클라이언트와 이메일 검사 | `apps/web/lib/preregister.ts`, `apps/web/lib/preregister.test.ts` | `--only apps/web/lib/preregister.test.ts`. 새 판정(이메일 꼴·길이 경계, 오류 분류, 오프라인·시간 제한)의 테스트 파일이 같은 batch 에 있다 |
| 2 | 사전 등록 보안 규칙 | `firestore.rules`, `apps/web/lib/firestore-rules.test.ts` | `--only apps/web/lib/firestore-rules.test.ts`(규칙 글 검사만 돈다). 에뮬레이터 갈래는 메인 워커가 `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run lib/firestore-rules.test.ts"` 로 돌린다 |
| 3 | 주소·메타 도우미와 sitemap·robots | `apps/web/lib/site.ts`, `apps/web/lib/site.test.ts`, `apps/web/app/sitemap.ts`, `apps/web/app/robots.ts` | `--only apps/web/lib/site.test.ts`(빈 주소·끝 슬래시 경계 포함) |
| 4 | llms.txt | `apps/web/lib/site.ts`, `apps/web/lib/site.test.ts`, `apps/web/app/llms.txt/route.ts` | `--only apps/web/lib/site.test.ts` |
| 5 | 동의 배너와 바닥 법적 링크 [화면] | `apps/web/components/consent-banner.tsx`, `apps/web/components/consent-banner.test.tsx`, `apps/web/app/layout.tsx` | `--only apps/web/components/consent-banner.test.tsx`. 조건부 렌더(동의 값 없을 때만)를 새로 쓰므로 테스트 파일이 같은 batch 에 있다 |
| 6 | 가격 안내 화면 뼈대: 머리줄·닫기·한도 안내·유료 기능 셋·가격 노출 이벤트 [화면] | `apps/web/components/pricing/pricing-view.tsx`, `apps/web/components/pricing-screen.tsx`, `apps/web/components/icons.tsx`, `apps/web/components/pricing-screen.test.tsx` | `--only apps/web/components/pricing-screen.test.tsx --only apps/web/test/acceptance/tc-006.test.tsx` |
| 7 | 사전 등록 폼: 요금 주기·이메일·보내기 상태 [화면] | `apps/web/components/pricing/preregister-form.tsx`, `apps/web/components/pricing-screen.tsx`, `apps/web/components/icons.tsx`, `apps/web/components/pricing-screen.test.tsx` | `--only apps/web/components/pricing-screen.test.tsx --only apps/web/test/acceptance/tc-007.test.tsx`. TC-008 은 메인 워커가 V1 에뮬레이터 명령으로 돌린다. 화면 동작 판정(형식 오류·상태 전이)의 테스트가 같은 batch 에 있다 |
| 8 | 가격 안내 첫 HTML(Suspense fallback)과 쪽 메타, 화면 03 정적 시험 [화면: 첫 HTML] | `apps/web/app/pricing/page.tsx`, `apps/web/components/pricing-screen.tsx`, `apps/web/components/pricing-keys.test.ts` | `--only apps/web/components/pricing-keys.test.ts --only apps/web/components/pricing-screen.test.tsx` |
| 9 | `/app/`·재료 단가표 메타와 JSON-LD, OG 이미지, 빌드 산출물 검사 | `apps/web/app/app/page.tsx`, `apps/web/app/app/ingredients/page.tsx`, `apps/web/public/og-image.svg`, `apps/web/lib/build-output.test.ts` | 전체 게이트(빌드 → eslint → tsc → vitest 순이라 `build-output.test.ts` 가 `out/` 를 읽는다). 그 뒤 메인 워커가 V1·V4·V6 명령을 직접 돌린다 |

batch 설명(구현 요점):

- 1: `isValidEmail` 은 `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` 이고 길이 254 이하다. `createFirestorePreregisterClient` 의 `submit` 은 ① `navigator.onLine === false` 면 Firestore 를 부르지 않고 `offline` ② 설정을 읽어 `addDoc(collection(db, PREREGISTER_COLLECTION), { email, plan, createdAt: serverTimestamp() })` ③ 오류는 `classifyFailure`(`code === 'unavailable'` 이면 `offline`, 그 밖은 `server`)로 가른다. 10초(`timeoutMs`, 기본 10000)를 `Promise.race` 로 걸고 `clearTimeout` 한다. 에뮬레이터는 호스트 문자열의 마지막 `:` 로 호스트·포트를 나눠(대괄호 제거) `connectFirestoreEmulator(db, host, port)` 를 호스트당 한 번만 부른다(모듈 수준 캐시). 시험: `isValidEmail` 은 `abc`·`a b@c.d`·`@y.z`·`a@@b.c`·`x@y`·255자를 거부하고 `owner@example.com`·정확히 254자를 받는다. `classifyFailure` 는 `unavailable`→`offline`, `permission-denied`·일반 `Error`→`server`. `vi.stubGlobal` 로 `navigator.onLine` false→`offline`, 안 끝나는 `fetch` + `timeoutMs: 20`→`offline`, `fetch` 가 `TypeError`→`offline`, 404→`server`(운영 갈래라 Firestore 는 안 불린다).
- 2: 규칙은 `match /preregistrations/{id}` 에 `allow create` 만 두고 조건은 `keys().hasOnly(['email','plan','createdAt'])` + `hasAll` + `email is string` + `email.size() <= 254` + `email.matches('[^\\s@]+@[^\\s@]+\\.[^\\s@]+')` + `plan in ['monthly','yearly']` + `createdAt == request.time` 이다. 기존 전부 거부 규칙은 남긴다. 시험은 `readFileSync` 로 규칙 글을 읽어 `allow create` 가 하나이고 read·update·delete·write 를 여는 줄이 없음을 단언한다(항상 돈다). 에뮬레이터 갈래는 `describe.skipIf(!process.env.FIRESTORE_EMULATOR_HOST)` 안에서 Lite SDK 로 올바른 create 성공(양성 대조)과, 같은 문서 `updateDoc`·`deleteDoc`·`getDocs`, 잘못된 `plan`·여분 키·공백 든 이메일 create, 다른 컬렉션 create 가 모두 `permission-denied` 인지 본다.
- 3: `site.ts` 에 `siteBase()`(`siteUrl()` 에서 끝 슬래시를 뗀 값), `absoluteUrl(path)`, `OG_IMAGE_PATH = '/og-image.svg'`, `SITE_NAME = '메뉴 원가표'`, `APP_DESCRIPTION`(빈 상태 설명 문장), `pageMetadata({ title, description, path, index })`(title·description·`alternates.canonical`·`openGraph{ title, description, url, siteName, locale:'ko_KR', type:'website', images:[OG_IMAGE_PATH] }`, `index === false` 면 `robots:{ index:false }`), `softwareApplicationLd()` 를 둔다. 쪽별 `openGraph` 는 루트 값을 합치지 않고 통째로 덮으므로 모든 필드를 `pageMetadata` 가 채운다. 주소가 비면 `sitemap()` 은 빈 배열을 돌려주고(빌드는 V4 가 잡는다) `robots()` 는 `sitemap` 줄을 뺀다. `robots()` 는 `{ userAgent: '*', allow: '/' }` 와 `sitemap: ${siteBase()}/sitemap.xml` 이다. `sitemap()` 은 `${siteBase()}/app/`·`${siteBase()}/pricing/` 이고 `lastModified` 는 넣지 않는다. 시험은 `vi.stubEnv` 로 `SDLC_SITE_URL` 이 `SITE_BASE_URL` 을 이기는지, 둘 다 없을 때와 끝 슬래시, `index:false` 의 robots, `APP_DESCRIPTION` 이 `components/menu-cost/empty-state.tsx` 소스에 글자 그대로 있는지를 본다.
- 4: `llmsText()` 는 `# 메뉴 원가표`, `> 한 줄 소개`, `## 페이지` 아래 `- [메뉴 원가율 계산기](<base>/app/): 설명`·`- [가격 안내](<base>/pricing/): 설명` 이다. route 는 `export const dynamic = 'force-static'` 이고 `GET()` 이 그 본문을 `text/plain; charset=utf-8` 로 돌려준다. 시험은 `GET()` 본문에 두 주소가 든 것과 주소가 비어도 비지 않은 것(두 줄 다 소개 문장이 있다)을 본다.
- 5: 배너 문구·링크·버튼은 context 2절 원문 그대로다(`data-sdlc-consent="accept"`·`"reject"`). 띠는 `fixed inset-x-0 bottom-0`, 안쪽은 `mx-auto max-w-shell`, 버튼은 `min-h-11`, 「통계 허용」 은 primary 면, 「허용 안 함」 은 line 테두리 보조 버튼이다. 개인정보 처리방침 링크는 평범한 `<a href="/privacy/">` 다. 레이아웃은 `{children}` 와 `<ConsentBanner />` 사이에 `<footer>`(`pb-consent`, 안에 `nav aria-label` 과 링크 둘, 높이 44 이상)를 더한다. 시험: 값이 없을 때만 보인다(`accepted`·`rejected` 를 미리 넣으면 안 보인다), 허용을 누르면 `mcr.consent.v1` 이 `accepted` 로 남고 띠가 사라진다, 거절은 `rejected` 와 무이벤트, 보이는 동안 `--consent-banner-h` 가 설정되고 사라지면 지워진다, `aria-modal` 이 없다.
- 6: `PricingView` 는 `{ source, onClose, children }` 를 받는다. 머리줄(높이 52, 왼쪽 `CloseIcon` 버튼 `aria-label="닫기"` `data-ux-key=...03.close`, 이름 「유료 기능」은 `<p>`), 한도 안내(`source === 'limit_reached'` 일 때만, `...03.limit_notice`), `<h1>` 제목, 기능 셋 `<ul>`(각 `<li>` 에 `...03.feature_unlimited`·`feature_history`·`feature_print` 를 달고 이름은 굵게, 설명은 보조색)을 그린다. 바깥 래퍼는 `AppShell` 과 같은 `mx-auto flex min-h-dvh w-full max-w-shell flex-col pb-consent` 다. `PricingScreen` 은 `useAppNavigator` 가 아니라 props 의 `navigator` 를 쓴다. 닫기는 `navigator.canGoBack() ? navigator.back() : navigator.push(ROUTES.app)` 다. mount effect 에서 `trackView({ name: 'pricing_viewed', params: { source } })` 를 `useRef` 보호로 한 번만 부른다. 이 batch 에서는 폼 자리(`children`)가 비어 있다. 시험: `limit_notice` 는 `limit_reached` 일 때만, 닫기는 `canGoBack` true 면 `back`·false 면 `push('/app/')`, `pricing_viewed` 는 `source` 와 함께 한 건, `PricingView` 만 렌더하면 이벤트가 없다.
- 7: `PreregisterForm({ navigator, client? })` 는 요금 주기 라디오 둘(`<fieldset><legend>요금 주기</legend>`, 라벨에 「월 구독」+`<span data-ux-key=...03.price_monthly>3,900원</span>`, 「연 구독」+`...03.price_yearly` 39,000원, 숫자는 `formatWon`), 결제 안내 한 줄, 보이는 라벨 「이메일」 이 붙은 이메일 입력(`...03.email_input`, 자리표시 `name@example.com`), 수집 목적 한 줄과 `...03.privacy_link`, 보내기 버튼을 그린다. 버튼은 `idle`·`invalid`·`sending` 에서 `...03.preregister_submit`(`sending` 은 글자 「보내는 중」+`SpinnerIcon`, 버튼·이메일·라디오 `disabled`), 실패에서는 같은 자리에 `...03.retry`(「다시 보내기」)로 바뀐다. 오류 문구는 `...03.email_error`(입력란 아래, `aria-describedby`·`aria-invalid`, 테두리 error 색), 실패 문구는 `...03.submit_failed`(`role="alert"`, `WarningIcon`+문구만 담는다). 완료는 폼 자리에 `CheckIcon`+`...03.submit_done`(「등록되었습니다.」)+설명 한 줄+`...03.back_to_app` 링크(`href="/app/"`, 평범한 왼쪽 클릭만 `navigator.push`)다. 제출은 `value = email.trim()` → 틀리면 `invalid` + 입력란 `focus()`(핸들러 안에서) → 맞으면 `sending` → `client.submit(value, plan)` → 성공이면 `track({ name: 'preregister_submitted', params: { plan } })` 를 부른 같은 구간에서 `done`, 실패면 `offline`(연결 실패 문구)·`server`(서버 실패 문구). 입력을 고치면 `invalid` 는 `idle` 로 돌아온다. `PricingScreen` 은 `client ?? createFirestorePreregisterClient()` 를 `useMemo` 로 한 번 만들고(보낼 때까지 네트워크를 안 연다) 폼을 `PricingView` 의 `children` 으로 넣는다. 시험(`pricing-screen.test.tsx` 에 더한다): 형식 오류는 클라이언트를 안 부르고 포커스가 입력란에 간다, 공백 든 올바른 이메일은 걷어서 보낸다, 서버 실패 문구와 「다시 보내기」, 재시도 성공 시 `preregister_submitted` 한 건, `sending` 중 두 번 눌러도 한 번만 보낸다.
- 8: `PricingFallback` 은 `pricing-screen.tsx` 에서 `PricingView source="nav" onClose={noop}` 안에 `PreregisterForm navigator={정적 navigator}` 를 넣은 것이다(effect 없음). `page.tsx` 는 `<Suspense fallback={<PricingFallback />}>` 로 바꾸고 `export const metadata = pageMetadata({ title: '유료 기능과 가격 안내 | 메뉴 원가표', description: ..., path: '/pricing/' })` 를 둔다. `pricing-keys.test.ts` 는 `ux-keys.test.ts` 와 같은 방식으로 `pricing-view.tsx`·`preregister-form.tsx`·`pricing-screen.tsx` 소스에서 Key 17개 리터럴, 명세 문구(한도 안내·제목·기능 이름과 설명·요금 주기·결제 안내·이메일 라벨·자리표시·수집 목적·처리방침·버튼 셋·오류 문구 셋·완료 문구·돌아가기 링크)를 읽고, 03 Key 가 명세 목록 밖에 없는지도 본다. `PricingFallback` 을 마운트해도 `dataLayer` 에 이벤트가 없다는 단언은 batch 6 시험에 있다.
- 9: `app/app/page.tsx` 는 `metadata = pageMetadata({ title: '메뉴 원가율 계산기 | 메뉴 원가표', description: APP_DESCRIPTION, path: '/app/' })` 와 `<script type="application/ld+json">`(`softwareApplicationLd()` 를 `JSON.stringify` 한 뒤 `<` 문자를 유니코드 이스케이프로 바꿔 넣는다)을 `MenuCostHost` 앞에 둔다. 재료 단가표 `page.tsx` 는 `pageMetadata({ ..., index: false })` 로 `noindex` 를 유지한다. `og-image.svg` 는 1200x630 viewBox 에 DESIGN.md 팔레트 색(#F3F6F4 바탕, #0B6E4F 막대 몇 줄)만 쓴다. `build-output.test.ts` 는 `out/` 가 없으면 `describe.skipIf` 로 건너뛰고, 있으면 V3·V5 파일 존재와 문자열(title·description 이 두 페이지에서 비어 있지 않고 서로 다름, `og:title`·`og:description`·`og:image`, `href="/privacy/"`·`href="/operator/"`, `out/app/index.html` 의 `application/ld+json` 과 `SoftwareApplication`, title 의 「메뉴 원가율 계산기」, `out/app/ingredients/index.html` 의 `noindex`, `out/pricing/index.html` 의 `<h1` 한 개, `out/sitemap.xml` loc 가 `https://menu-wonga.web.app` 로 시작, `out/robots.txt` 의 `Sitemap:` 줄과 `Disallow: /` 없음, `out/llms.txt` 가 비지 않음)을 본다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 6 | widget | `test/acceptance/tc-006.test.tsx`: `source="limit_reached"` 로 `PricingScreen` 을 렌더하면 `03.limit_notice` 가 보이고 `pricing_viewed` 가 `{ source: 'limit_reached' }` 한 건이며 `03.close` 가 `navigator.back` 을 한 번 부른다 | 인수 시험 TC-001~008 이 모두 green 이다. 명령 `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance"` 가 종료 코드 0 이다(TC-006·007 widget, TC-008 integration, TC-001~005 회귀). |
| V1 | 7 | widget | `tc-007.test.tsx`: 유료 기능 셋·월 3,900원·연 39,000원·이메일 라벨·월 구독이 골라짐·처리방침 링크 `/privacy/`·「출시 알림 받기」, 동의 전 무이벤트, 「통계 허용」 뒤 `pricing_viewed` 정확히 한 건, 「허용 안 함」 은 무이벤트 | 인수 시험 TC-001~008 이 모두 green 이다. 명령 `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance"` 가 종료 코드 0 이다(TC-006·007 widget, TC-008 integration, TC-001~005 회귀). |
| V1 | 7 | integration | `tc-008.test.tsx`: 에뮬레이터에 실제 `createFirestorePreregisterClient({ emulatorHost })` 로 형식 오류·보내는 중·완료(문서 한 건)·연결 끊김·다시 보내기(문서 두 건). 메인 워커가 V1 명령으로 돌린다(`--only` 로는 에뮬레이터가 없다) | 인수 시험 TC-001~008 이 모두 green 이다. 명령 `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance"` 가 종료 코드 0 이다(TC-006·007 widget, TC-008 integration, TC-001~005 회귀). |
| V1 | 9 | widget | TC-001~005 회귀. batch 9 가 `app/app/page.tsx` 를 고치므로 그 Page 를 렌더하는 TC-002 를 특히 본다. V1 명령 전체를 메인 워커가 마지막에 직접 돌린다 | 인수 시험 TC-001~008 이 모두 green 이다. 명령 `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance"` 가 종료 코드 0 이다(TC-006·007 widget, TC-008 integration, TC-001~005 회귀). |
| V2 | 1 | unit | `lib/preregister.test.ts`: `isValidEmail` 이 `abc`·`a b@c.d`·255자를 거부하고 `owner@example.com`·254자를 받는다. 오류 분류·시간 제한·오프라인 분기. 같은 단위 명령에서 batch 2~8 의 시험 파일(`firestore-rules.test.ts` 규칙 글 검사, `site.test.ts`, `consent-banner.test.tsx`, `pricing-screen.test.tsx`, `pricing-keys.test.ts`)도 돈다 | 단위 시험(`cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`)이 green 이고 `isValidEmail` 이 `abc`·공백 든 값·255자 값을 거부하고 `owner@example.com` 을 받는다는 단언이 있다(unit). |
| V3 | 9 | static | `cd apps/web && npx eslint .`, `npx tsc --noEmit`, `npm ci && npx next build` 를 `gate_verify.sh` 가 순서대로 돌리고, `lib/build-output.test.ts` 가 `out/` 의 다섯 파일(`sitemap.xml`·`robots.txt`·`llms.txt`·`app/index.html`·`pricing/index.html`) 존재를 단언한다 | `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npm ci && npx next build` 가 모두 종료 코드 0 이다. `apps/web/out/` 에 `sitemap.xml`·`robots.txt`·`llms.txt`·`app/index.html`·`pricing/index.html` 이 생긴다(static). |
| V4 | 9 | static | 빌드 뒤 메인 워커가 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --json` 을 직접 돌려 결과 코드가 `index.html` 의 여섯 코드와 `faq_missing` 일곱뿐인지 센다. `sitemap_*`·`robots_*`·`llms_missing`·`page_*` 는 0건이어야 한다(batch 3·4·8 의 산출을 본다). `build-output.test.ts` 가 sitemap·robots·llms 일부를 gate 안에서 먼저 본다 | `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://menu-wonga.web.app --json` 의 결과 코드가 `out/index.html` 이 없어서 나는 여섯(`title_missing`·`description_missing`·`og_missing`·`jsonld_missing`·`static_text_empty`·`legal_link_missing`, 모두 경로 `index.html`)과 `faq_missing` 밖에 없다. `sitemap_*`·`robots_*`·`llms_missing`·`page_*`(페이지별 title·description 중복과 H1 하나) 코드는 0건이다(static). 이 일곱의 처리는 INDEX N절 상류 확인 요청이다. |
| V5 | 9 | static | `lib/build-output.test.ts`(gate 에서 빌드 뒤 vitest 가 돈다)가 `out/app/index.html`·`out/pricing/index.html`·`out/app/ingredients/index.html` 에서 각 문자열을 찾는다. 같은 문자열을 메인 워커가 Grep 으로 한 번 더 확인한다 | 빌드한 `apps/web/out/app/index.html` 과 `apps/web/out/pricing/index.html` 이 각각 비어 있지 않은 서로 다른 title·meta description, `og:title`·`og:description`·`og:image`, `href="/privacy/"` 와 `href="/operator/"` 링크를 담고, `out/app/index.html` 에 `application/ld+json`(`SoftwareApplication`)이 있으며 title 에 「메뉴 원가율 계산기」 가 든다. `out/app/ingredients/index.html` 에 `noindex` 가 있다. 확인은 Grep 으로 각 문자열을 찾은 결과다(static). |
| V6 | 9 | static | 메인 워커가 마지막에 직접: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web`(종료 코드 0)과 `python3 ~/.ai-config/scripts/ultra/web_shot.py --out <디렉토리> /app/ /pricing/`(375·1280 폭 가로 넘침 없음, 배너가 「출시 알림 받기」 를 가리지 않음, 결과를 PR 에 적는다). 배너 높이 변수 시험은 batch 5 의 `consent-banner.test.tsx` 가 받는다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. `web_shot.py` 로 `/app/`·`/pricing/` 를 375·1280 폭에서 찍어 두 폭 모두 가로 넘침이 없고 동의 배너가 「출시 알림 받기」 버튼을 가리지 않음을 PR 에 적는다(static). |
| V7 | 2 | integration | `lib/firestore-rules.test.ts` 에뮬레이터 갈래를 메인 워커가 `emulators:exec` 로 돌린다. 올바른 create 성공(양성 대조), update·delete·read·다른 컬렉션·잘못된 plan·여분 키·공백 이메일은 `permission-denied` | `firestore.rules` 가 `preregistrations` 의 create 만 열고 read·update·delete 와 다른 컬렉션을 막는다. TC-008 이 에뮬레이터에 쓴 문서의 키가 `email`·`plan`·`createdAt` 셋이다(integration, TC-008 의 관측으로 확인). |
| V7 | 7 | integration | `tc-008.test.tsx` 의 `listPreregistrations` 가 문서 키를 `['createdAt','email','plan']` 로 단언한다(규칙의 `hasOnly`·`hasAll` 이 막은 결과를 batch 7 의 클라이언트 payload 가 맞춰야 통과한다) | `firestore.rules` 가 `preregistrations` 의 create 만 열고 read·update·delete 와 다른 컬렉션을 막는다. TC-008 이 에뮬레이터에 쓴 문서의 키가 `email`·`plan`·`createdAt` 셋이다(integration, TC-008 의 관측으로 확인). |

## 5. 리스크·트레이드오프

- 리스크 1(공용 심볼 fan-in): 고치는 공용 export 는 `icons.tsx` 의 아이콘 추가(기존 export 불변), `site.ts`(`siteUrl` 은 불변, export 추가), `preregister.ts`(스텁 시그니처 `Plan`·`PreregisterResult`·`PreregisterClient`·`createFirestorePreregisterClient`·`isValidEmail` 불변)다. 읽어서 확인한 호출처: `siteUrl` 은 `layout.tsx` 한 곳, `preregister.ts` 의 타입은 `analytics.ts`·`pricing-screen.tsx`·`test/acceptance/support/firestore-emulator.ts`·TC-008 이다. 모두 시그니처가 안 바뀌므로 caller 5 미만 기준으로 batch 분할이나 호환 전략이 따로 필요 없다. graphify skip 사유: graphify MCP 연결이 끊겨 호출하지 못했다. caller 수는 읽은 파일 기준이라 확정치가 아니다. 대조군 질의(호출되는 줄 아는 심볼)는 못 돌렸다. 위 호출처 0건 주장은 하지 않는다.
- 대응 1: 워커는 batch 1 에서 `isValidEmail`·`createFirestorePreregisterClient` 시그니처를 바꾸지 않고, `icons.tsx` 는 export 를 더하기만 한다. `tsc --noEmit` 이 호출처 깨짐을 잡는다.
- 리스크 2: Firestore Lite 가 vitest(jsdom)에서 어떤 번들로 풀리는지는 돌려 봐야 안다. 브라우저 조건이면 `fetch` 를, 노드 조건이면 `node:http` 계열을 쓸 수 있다. 대응: batch 7 에서 TC-008 이 첫 연결에 실패하면 `fetch` 가 있는지·`FIRESTORE_EMULATOR_HOST` 값 모양(`127.0.0.1:8080` 또는 `[::1]:8080`)부터 본다. 설정(`vitest.config.ts`)·시험은 고치지 않는다. 풀리지 않으면 멈추고 blocker 로 보고한다.
- 리스크 3: `/pricing/` fallback 은 하이드레이션 전에만 보인다. 첫 HTML 의 폼은 아직 눌러도 안 동작하다. 대응: 정상 SSR 페이지와 같은 한계이고, fallback 은 `?source=limit_reached` 로 들어와도 한도 안내를 안 그린다(하이드레이션 뒤 맞게 바뀐다). V5 는 `nav` 본문 기준이다.
- 리스크 4: Next 16 의 `metadata.openGraph` 는 쪽에서 선언하면 루트 값을 합치지 않고 덮는다. 대응: `pageMetadata` 가 모든 필드를 채우고 `site.test.ts` 가 모양을 단언한다. 빌드 뒤 `out/*.html` 에서 `og:image` 가 `https://menu-wonga.web.app/og-image.svg` 로 풀렸는지 Grep 으로 확인한다.
- 리스크 5: 동의 배너가 하이드레이션 불일치를 만들 수 있다. 대응: 서버 스냅샷 `false` 라서 첫 렌더는 `null` 로 같고, 하이드레이션 뒤에 보인다. 값이 `null` 인 첫 방문에서 배너가 한 번 뜬다.
- 리스크 6: 규칙 정규식의 백슬래시 이스케이프(`\\s`, `\\.`)가 에뮬레이터에서 기대대로 도는지는 돌려 봐야 안다. 대응: batch 2 의 에뮬레이터 시험이 공백 든 이메일 거부와 `owner@example.com` 통과(양성 대조)를 함께 본다. 어긋나면 클래스를 `[^ @]` 꼴로 풀어 쓴다.
- 리스크 7: 바닥 링크가 `AppShell` 의 `min-h-dvh` 아래라 스크롤해야 보인다. `AppShell` 은 TASK-1 소유라 고치지 않는다. 대응: V5 는 링크 존재만 보고, 첫 화면 노출은 PR 본문에 후속 판단으로 적는다.
- 리스크 8: TC-007 은 `render` 직후 `consentButton` 을 동기로 찾는다. jsdom 에서는 클라이언트 스냅샷이 바로 쓰여 배너가 이미 떠 있다. 대응: batch 5 시험이 렌더 직후 버튼 존재를 단언한다.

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
| 1 | V2 충족 · unit apps/web/lib/preregister.test.ts (gate_verify.sh --only, GATE_PARTIAL_RESULT=green). V1·V7 의 TC-008 은 클라이언트가 에뮬레이터에 쓰는 쪽이라 batch 7 폼이 붙은 뒤 메인이 돌린다(not-yet) | skip: 공용 심볼 시그니처 불변(`Plan`·`PreregisterResult`·`PreregisterClient`·`createFirestorePreregisterClient`·`isValidEmail`), 추가한 export 는 `classifyFailure` 하나. graphify MCP 연결이 끊겨 호출하지 못했다. 호출처는 읽은 파일 기준으로 analytics.ts·pricing-screen.tsx·test/acceptance 지원 파일이다 | `isValidEmail` 길이 상한을 `<=` 에서 `<` 로 바꾸자 254자 경계 시험이 red(GATE_PARTIAL_RESULT=red). 되돌린 뒤 green | - 테스트: apps/web/lib/preregister.test.ts ← V2 — 케이스 12개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0. 나머지 9개는 V2 가 요구한 이메일 꼴 거부 셋과 받아들임 하나, 오류 분류 둘, 제한 시간·네트워크 오류·404 분기 셋이라 다섯 종류에 직접 들지 않는다(판정 순서 1 = 오프라인이면 설정 요청보다 먼저 끊김, null 빈값 1 = 코드 없는 오류)<br>- 테스트 이름: 제목 12개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V2·결함 종류 대응. 형식 거부 셋(`abc`·공백·`x@y`)은 정규식의 서로 다른 조건이라 합치지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V7 규칙 쪽 충족 · integration apps/web/lib/firestore-rules.test.ts. 규칙 글 검사 2개는 gate_verify.sh --only 로 green, 에뮬레이터 갈래 10개는 `emulators:exec` 직접 실행에서 12개 모두 통과(양성 대조 create 성공, update·delete·read·잘못된 plan·여분 키·공백 이메일·클라이언트 시각·다른 컬렉션 거부). TC-008 이 문서 키 셋을 보는 V7 의 나머지 반쪽은 batch 7 몫이라 not-yet | skip: `firestore.rules` 는 export 심볼이 아니다 | `plan in` 목록에 `weekly` 를 넣자 규칙 글 검사가 red(GATE_PARTIAL_RESULT=red). 되돌린 뒤 green. 에뮬레이터 갈래의 red 는 돌리지 않았다 | - 테스트: apps/web/lib/firestore-rules.test.ts ← V7 — 케이스 12개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 나머지 11개는 규칙이 거부·허용하는 접근 판정(보안 규칙 글 2, 에뮬레이터 9)이라 다섯 종류에 직접 들지 않고 V7 이 요구한 관측이다<br>- 테스트 이름: 제목 12개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V7 대응. 거부 케이스 여덟은 규칙의 서로 다른 조건(plan·키 셋·이메일 꼴·서버 시각·컬렉션)과 연산(update·delete·read)을 각각 하나씩만 문다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족(batch 3 몫) · unit apps/web/lib/site.test.ts (gate_verify.sh --only, GATE_PARTIAL_RESULT=green). V4 의 `sitemap_*`·`robots_*` 0건 확인은 빌드 뒤 메인의 `seo_static.py` 몫이라 not-yet | skip: `siteUrl` 시그니처 불변, export 만 추가(`siteBase`·`absoluteUrl`·`OG_IMAGE_PATH`·`SITE_NAME`·`APP_DESCRIPTION`·`pageMetadata`·`softwareApplicationLd`·`llmsText`). graphify MCP 연결이 끊겨 호출하지 못했다. 기존 호출처는 읽은 파일 기준으로 `layout.tsx` 한 곳이다 | `siteBase` 의 끝 슬래시 제거를 지우자 끝 슬래시·llms 주소 시험 3개가 red(GATE_PARTIAL_RESULT=red). 되돌린 뒤 green | - 테스트: apps/web/lib/site.test.ts ← V2 — 케이스 11개(batch 3 몫) / 경계값 1·단위 변환 0·판정 순서 2·null 빈값 2·화면 동작 0. 나머지 6개는 sitemap 주소 목록, robots 규칙, 쪽 메타 모양, 검색 제외 표시, 구조화 데이터, 안내 문장 소스 대조라 다섯 종류에 직접 들지 않고 task 2절의 메타·sitemap·robots 요구를 확인한다(경계값 1 = 끝 슬래시 여럿, 판정 순서 2 = SDLC_SITE_URL 우선과 SITE_BASE_URL 대체, null 빈값 2 = 주소 없을 때 경로만 남음·sitemap 빈 배열과 robots Sitemap 줄 생략)<br>- 테스트 이름: 제목 11개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V2 와 결함 종류 또는 task 요구에 대응. `index` 를 주는 쪽과 안 주는 쪽은 한 케이스 안의 양성 대조 짝이다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족(batch 4 몫) · unit apps/web/lib/site.test.ts (gate_verify.sh --only, GATE_PARTIAL_RESULT=green). V4 의 `llms_missing` 0건 확인은 빌드 뒤 메인의 `seo_static.py` 몫이라 not-yet | skip: batch 3 과 같다. 추가한 export 는 `llmsText` 하나이고 호출처는 `app/llms.txt/route.ts` 한 곳이다. graphify MCP 연결이 끊겨 호출하지 못했다 | batch 3 의 끝 슬래시 제거 삭제 변이에서 `GET()` 본문 주소 시험이 함께 red 였다. llms 본문 자체를 비우는 변이는 따로 돌리지 않았다 | - 테스트: apps/web/lib/site.test.ts ← V2 — 케이스 2개(batch 4 몫) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0. 나머지 1개는 `GET()` 응답에 두 쪽 주소 링크가 담기는 양성 확인이다<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 주소가 있을 때와 없을 때가 전제가 달라 나눈 채 둔다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | 4절에 batch 5 직속 V 행은 없다. V6(배너 높이 변수 몫) 일부 충족 · widget `apps/web/components/consent-banner.test.tsx`(보이면 `--consent-banner-h` 가 `132px`, 사라지면 빈 값). V6 의 ui_lint·web_shot 은 batch 9 뒤 메인 몫이라 not-yet. V1(TC-007 배너 단언) not-yet · `tc-007.test.tsx` 를 함께 돌렸고 39줄 `03.price_monthly` 단언에서 red 다. 가격 안내 폼이 batch 7 몫이라 배너 단언(54·67줄)까지 닿지 못했다. 같은 `consentButton` 도우미로 찾는 배너 버튼은 batch 시험이 green 으로 확인했다. 부분 게이트 `--only apps/web/components/consent-banner.test.tsx` 는 `GATE_PARTIAL_RESULT=green checks=1 sha=19380c3 files=1` | skip: export 시그니처 변경 없음(`ConsentBanner` 는 props 없는 그대로, 스텁 본문만 채움). graphify MCP 연결도 끊겨 있었다 | 두 번 돌렸다. ① `needsAnswer` 를 `getConsent() !== 'accepted'` 로 바꾸고 `removeProperty` 를 지움 → 「동의 값 rejected 가 이미 남아 있으면 배너가 뜨지 않는다」·「통계 허용을 눌러 배너가 사라지면 여백 변수가 지워진다」 red(2건). ② `setAnswered(true)` 를 지움(①의 `removeProperty` 삭제가 남은 채) → 허용·거절 두 시험과 여백 변수 시험 red(3건). 되돌린 뒤 green | 테스트: `apps/web/components/consent-banner.test.tsx` ← V1·V6 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 7<br>테스트 이름: 제목 6개 대조(`test.each` 하나 포함), 「이미 %s 로 골랐으면」 → 「동의 값 %s 가 이미 남아 있으면」<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응. 계획의 두 케이스는 쓰지 않았다 — 거절 뒤 무이벤트는 분석 이벤트 판정이라 대상 밖이고 TC-007 이 본다. `aria-modal` 없음은 렌더 결과 단언이라 결함 종류가 없다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1(batch 6 행) 충족 · widget `test/acceptance/tc-006.test.tsx` green(`gate_verify.sh --only` 로 `pricing-screen.test.tsx` 와 함께 돌렸다). 한도 안내·`pricing_viewed` 한 건·닫기의 `back` 한 번을 TC-006 이 본다 | skip: 기존 export 시그니처를 바꾸지 않았다(`PricingScreen` props 는 스텁 그대로, `icons.tsx` 는 `CloseIcon` 추가만). graphify MCP 도 연결이 끊겨 있었다 | 닫기를 늘 `back` 으로, 한도 안내를 늘 보이게 바꾸자 `pricing-screen.test.tsx` 의 「검색에서 바로 들어왔을 때…」·「유료 기능 링크로…한도 안내가 없다」 두 건이 red. 되돌린 뒤 green | 테스트: `apps/web/components/pricing-screen.test.tsx` ← V1 — 케이스 4개 / 화면 동작 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응. 계획이 적은 `pricing_viewed` 한 건·`PricingView` 무이벤트 단언은 test-conventions 「쓰지 않는 것」(분석 이벤트 확인)이라 쓰지 않았다. `pricing_viewed` 는 TC-006·007 이 본다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1(batch 7 widget 행) 충족 · widget `test/acceptance/tc-007.test.tsx` green(동의 배너 워커 산출과 함께 green). V1(batch 7 integration 행)·V7(batch 7 행) 미확인 · TC-008 은 계획 4절대로 메인 워커가 에뮬레이터 명령으로 돌린다. 이 batch 에서는 돌리지 않았다 | skip: 기존 export 시그니처 변경 없음(`CheckIcon`·`SpinnerIcon` 추가, `PreregisterForm` 신규). graphify MCP 연결 끊김 | 형식 검사 끄기·요금 주기를 `monthly` 로 고정·실패 문구 갈래 뒤집기를 함께 넣자 4건 red(형식 오류, 연 구독 전달, 실패 문구 두 줄). 보내는 중 `disabled` 끄기만 넣자 「보내는 중에…한 번만 보낸다」 red. 공백 걷기(`trim`) 끄기는 green 이었다: `type="email"` 입력은 브라우저가 앞뒤 공백을 걷어 값에 남지 않는다. 그래서 공백 주장 테스트를 요금 주기 전달 테스트로 바꿨다 | 테스트: `apps/web/components/pricing-screen.test.tsx` ← V1·V7 — 케이스 6개 / 화면 동작 6<br>테스트 이름: 제목 5개(each 2줄 포함 6케이스) 대조, 「앞뒤에 공백이 든 이메일을…공백을 걷은 주소」 → 「연 구독을 골라 올바른 이메일을 보내면 그 주소와 연 구독으로 한 번 보낸다」(역변이에서 공백 주장이 아무것도 물지 않았다), each 제목의 `$reason` 영문 값 → `$cause` 한국어 문구<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응. 계획의 「재시도 성공 시 `preregister_submitted` 한 건」 은 분석 이벤트 확인이라 「다시 보내기 뒤 등록 완료 문구와 같은 내용 재전송」 으로 바꿨다<br>모킹: 없음(가짜 클라이언트·가짜 navigator 둘, 상한 3 미만)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | 이 batch 에 매핑된 V 행 없음(4절). 산출(첫 HTML 의 h1·쪽 메타)은 batch 9 의 V4·V5 가 빌드 뒤 본다. 정적 시험 `pricing-keys.test.ts` green, `pricing-screen.test.tsx`·TC-006·TC-007 회귀 green(brief 검증 명령 한 번에 네 파일) | skip: `PricingFallback` 은 새 export 추가뿐이다. graphify MCP 연결 끊김 | 닫기 Key 를 `03.close_button` 으로, 완료 설명 문구를 「출시되면 이 이메일로 알려 드립니다.」 로 바꾸자 3건 red(Key 리터럴 없음, 명세 밖 Key, 완료 설명). 되돌린 뒤 green | 테스트: `apps/web/components/pricing-keys.test.ts` ← 화면 명세 UX-03 Key·문구(V1 TC-007 문구의 소스 쪽 확인) — 케이스 45개 / 화면 동작 0·정적 대조 45. 결함 종류 다섯에 들지 않는 정적 문구 대조로, 계획 판정 요약 10번이 TASK-1 `ux-keys.test.ts` 와 같은 방식으로 정했다<br>테스트 이름: 제목 3종(each 포함) 대조, 걸린 것 없음<br>케이스 판단: Key 17 + 명세 밖 Key 1 + 문구 27 = 45. 월·연 가격 글자는 `formatWon` 으로 찍어 소스에 없으므로 빼고 TC-007 에 맡겼다<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 회귀 · widget apps/web/test/acceptance/tc-002.test.tsx (gate_verify.sh --only, GATE_PARTIAL_RESULT=green. `app/app/page.tsx` 에 JSON-LD script 가 들어간 뒤에도 통과). V1 명령 전체는 메인이 마지막에 돈다(not-yet). V3·V5 static `lib/build-output.test.ts` 는 `--only` 로 돌렸으나 이 worktree 에 `out/` 가 없어 시험 8개가 모두 건너뛰어졌다(gate: 미실행 — 빌드는 전체 게이트에서만 돈다, satisfied: not-yet). V4·V6 는 메인의 `seo_static.py`·`ui_lint.py`·`web_shot.py` 몫이라 not-yet | skip: export 심볼 변경 없음. `app/app/page.tsx`·`ingredients/page.tsx` 의 `metadata`·`Page` 는 Next 가 읽는 규약 export 이고 호출처가 없다. graphify MCP 연결이 끊겨 호출하지 못했다 | 돌리지 않음: `out/` 가 없어 `build-output.test.ts` 의 단언이 한 번도 안 돈다. 전체 게이트에서 빌드 뒤 green 을 확인한 다음에야 red 변이가 의미가 있다 | - 테스트: apps/web/lib/build-output.test.ts ← V3·V5 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 빌드 산출물 파일·문자열 존재를 보는 static 확인이라 다섯 종류에 들지 않고 V3·V5 의 문자열 요구를 그대로 확인한다. `out/` 가 없으면 `describe.skipIf` 로 건너뛴다<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V3·V5 대응. 두 쪽 모두 같은 문자열을 보는 단언은 쪽마다 나누지 않고 반복문으로 묶었다(결과가 같은 한 시나리오)<br>- 주석 문체: 직역·의인화·자리 0건 |

### 마무리 확인과 리뷰 반영 (메인 워커, 2026-11-23)

- 구현은 batch 1·2 / 3·4·9 / 5 / 6·7·8 네 묶음을 워커 넷이 나란히 했고 커밋도 그 네 묶음으로 했다. `pricing-screen.tsx`·`icons.tsx` 가 batch 6~8 에 걸쳐 있어 batch 단위로 나누지 않았다.
- 전체 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/menu-cost-ratio-calculator` 가 `GATE_VERIFY_RESULT=green checks=4` 다. 빌드 뒤 `lib/build-output.test.ts` 가 `out/` 를 읽어 돌았다(V3·V5).
- V1: `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && npx vitest run test/acceptance"` 가 종료 코드 0, 시험 파일 8개 통과다.
- V4: `seo_static.py` 결과는 `index.html` 여섯 코드와 `faq_missing` 일곱 건뿐이다. `sitemap_*`·`robots_*`·`llms_missing`·`page_*` 는 0건이다.
- V5: `out/app/index.html`·`out/pricing/index.html`·`out/app/ingredients/index.html` 을 Grep 으로 확인했다. title·description 이 서로 다르고 `og:image` 는 `https://menu-wonga.web.app/og-image.svg` 다.
- V6: `ui_lint.py apps/web` 는 종료 코드 0 이다. `web_shot.py` 는 저장소에 playwright 가 없어 `WEB_SHOT_RESULT=fail shots=0` 으로 끝났다. 375·1280 폭 가로 넘침과 배너가 「출시 알림 받기」 를 가리지 않는지는 미확인이다. 의존성을 더하는 일은 이 task 범위 밖이다.
- V7: `lib/firestore-rules.test.ts` 를 에뮬레이터에서 돌려 12개가 통과했다(create 성공, 읽기·수정·삭제·다른 컬렉션·잘못된 payload 는 `permission-denied`).
- 리뷰(code-reviewer, 차단 없음) 반영:
  - 규칙 시험이 TC-008 과 같은 projectId 로 `preregistrations` 에 써서 한 에뮬레이터에서 함께 돌면 TC-008 건수 단언이 깨졌다(한 번 관측). 규칙 시험의 projectId 를 `-rules` 접미로 나눴다.
  - `siteUrl()` 이 빈 문자열 `SDLC_SITE_URL` 을 값으로 받던 것을 다음 값으로 내려가게 고치고 시험을 더했다(`lib/site.test.ts` 「SDLC_SITE_URL 이 빈 문자열이면 SITE_BASE_URL 을 쓴다」).
  - 이메일 형식 오류 문구에 `role="alert"` 를 달았다. `PricingFallback` 주석을 실제 동작에 맞췄다.
- 리뷰에서 고치지 않고 넘긴 것: 10초 시간 제한 뒤에도 쓰기가 늦게 끝나면 「다시 보내기」 로 같은 이메일 문서가 둘 생길 수 있다(ADR 2절 동작의 부작용). 배너가 떠 있는 동안 본문과 바닥 링크 사이에 배너 높이만큼 여백이 한 번 더 생긴다(`AppShell` 은 TASK-1 소유). 보내는 중 disabled 로 포커스가 body 로 빠진다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`. 이 세션은 스택 문서를 열지 않았고 ADR-0001 2절·brief 4.3~4.5절·TASK-1 코드 규칙(effect 안 `setState` 금지, `useSyncExternalStore`)을 따랐다. 워커는 batch 5~8 전에 `ui-quality.md` 를 읽는다.
- DESIGN.md(brief 4.5절) 대조: 색은 `globals.css` 토큰 클래스만 쓰고 `.tsx` 에 hex·`rgb(` 를 적지 않는다(`ui_lint` raw_color). 컨트롤 높이 `min-h-11`, 반경 `rounded-control`·`rounded-group`. 버튼 문구는 일어날 일을 말하고 「확인」 단독은 쓰지 않는다. 이모지는 쓰지 않는다. 3,900원·39,000원은 시안 예시가 아니라 요금 자체라 상수다.
- 착수 지점: 19380c3
