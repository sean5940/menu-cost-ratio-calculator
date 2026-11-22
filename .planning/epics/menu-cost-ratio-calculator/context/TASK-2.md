# TASK-2 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. 화면 문구·UX Key 는 Source `brief.md` 4.3·4.4절에 있다.

## 1. ADR-0001 6절 시그니처

- 원본: Product `decisions/adr/0001-static-web-local-storage.md`, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`
- 원문 전체 사본은 `context/TASK-0a.md` 1절이다(같은 blob). 이 task 가 채우는 것: `lib/preregister.ts`·`lib/site.ts`, `components/pricing-screen.tsx`·`consent-banner.tsx`, `app/layout.tsx`, `app/pricing/page.tsx`, 세 페이지의 `metadata`, `app/sitemap.ts`·`app/robots.ts`·`app/llms.txt/route.ts`, `firestore.rules`.

## 2. ADR-0001 2절(이 task 해당 원문)

- 원본: 같은 파일, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`

**저장소 배치(hosting)**

> - 경로: `/app/`(메뉴 원가), `/app/ingredients/`(재료 단가표), `/pricing/`(가격 안내). `/` 는 페이지를 두지 않고 `firebase.json` hosting `redirects` 로 `/app/` 에 301 이동한다(PRD 5절). `/privacy/`·`/operator/` 는 앱이 빌드하지 않는다. S6 가 만든다.

**편집 중 입력 보존(가격 안내 쪽)**

> - 11번째 메뉴 저장이 `limit` 이면 초안을 남긴 채 `/pricing/?source=limit_reached` 로 이동한다. 가격 안내의 닫기는 앱 안에서 온 경우 `history.back()`, 바로 들어온 경우 `/app/` 로 간다.

**사전 등록(AC-007·008)**

> - 브라우저에서 `firebase/app` + `firebase/firestore/lite` 의 `addDoc` 으로 `preregistrations` 에 `{ email, plan, createdAt: serverTimestamp() }` 를 쓴다. Lite SDK 를 고른 까닭: 전체 SDK 는 오프라인 쓰기를 큐에 쌓고 실패를 돌려주지 않아 AC-008 의 「다시 보내기」 를 만들 수 없다.
> - 보내기 전에 `isValidEmail`(공백 없는 `x@y.z` 꼴, 254자 이하)로 보고 틀리면 보내지 않는다. `navigator.onLine === false` 면 보내지 않고 `offline` 이다. 보낸 뒤 Firestore 오류 코드가 `unavailable` 이거나 10초 안에 응답이 없으면 `offline`, 그 밖의 오류는 `server` 다.
> - Firebase 설정은 빌드에 넣지 않고 운영에서는 Firebase Hosting 예약 주소 `/__/firebase/init.json` 을 실행 때 읽는다. 빌드 변수 `PREREGISTER_EMULATOR_HOST`(예: `127.0.0.1:8080`)가 있으면 `next.config.ts` 의 `env` 로 번들에 넣고, 그때는 projectId `demo-menu-cost-ratio-calculator` 로 에뮬레이터에 붙는다.
> - `firestore.rules`: `preregistrations` 는 create 만 허용한다. 키가 정확히 `email`·`plan`·`createdAt` 셋이고, `email` 은 254자 이하 문자열로 위와 같은 꼴, `plan` 은 `monthly`·`yearly`, `createdAt == request.time` 일 때만이다. read·update·delete 와 다른 컬렉션은 모두 막는다.

**지표와 동의(배너 쪽)**

> - 동의 배너: 모든 화면 아래에 붙는 띠. 문구 「이용 통계를 내려고 Google 애널리틱스 쿠키를 씁니다. 허용하면 어느 화면을 봤는지와 저장 횟수만 보냅니다. 가게 단가와 레시피는 보내지 않습니다.」, 「개인정보 처리방침」 링크(`/privacy/`), 버튼 「통계 허용」(`data-sdlc-consent="accept"`)·「허용 안 함」(`data-sdlc-consent="reject"`). 배너가 떠 있는 동안 본문 아래 여백을 배너 높이만큼 둔다(UXDR-0001). 배너는 포커스를 가두지 않는다.
> - 화면을 연 이벤트(`page_view`·`pricing_viewed`)는 동의가 아직 없으면 그 화면에 한 건만 보류해 두고, 그 화면에서 「통계 허용」 을 누르면 그때 한 번 보낸다. 거절하거나 다른 화면으로 가면 버린다. 행동 이벤트는 보류하지 않는다.

**검색 노출**

> - 정적 내보내기라 `/app/`·`/pricing/` 의 HTML 본문에 글이 들어 있다. `/app/` 는 저장소를 읽기 전 상태(메뉴 0개 빈 상태: 제목 「메뉴 원가율을 계산해 보세요」 와 설명)로 미리 렌더된다.
> - 메타·Open Graph: 각 `page.tsx` 의 `metadata`. `/app/` 제목 「메뉴 원가율 계산기 | 메뉴 원가표」, 설명은 빈 상태 설명 문장과 같다(PRD 5절). `/pricing/` 도 색인한다. `/app/ingredients/` 는 `noindex`.
> - 주소가 박히는 산출물은 빌드 때 `SDLC_SITE_URL`(없으면 `SITE_BASE_URL`)을 읽는다: `app/sitemap.ts`(sitemap.xml, `/app/`·`/pricing/`), `app/robots.ts`(robots.txt), `app/llms.txt/route.ts`(llms.txt, `dynamic = 'force-static'`), canonical(`metadataBase`).
> - schema.org: `/app/` 에 `SoftwareApplication` JSON-LD 를 둔다. FAQPage JSON-LD 는 N절 「상류 확인 요청」 의 답을 따른다.

빈 상태 설명 문장(화면 명세 UX-01 3절): 「재료 단가표와 메뉴별 레시피를 한 번 넣어 두면 원가, 원가율, 마진을 늘 맞게 계산합니다. 넣은 내용은 이 브라우저에만 저장됩니다.」

## 3. analytics-spec 이 task 의 이벤트와 동의(원문)

- 원본: Product `epics/menu-cost-ratio-calculator/analytics-spec.md`, git_blob `ca4ed8a7817e7536a4e4a8cae398ed8325ffc0a9`

> EVT-01 `pricing_viewed`: 매개변수 `source` = `limit_reached`(11번째 메뉴 저장으로 옴) | `nav`(「유료 기능」 링크로 오거나 바로 들어옴). `/pricing/` 화면이 월·연 가격 숫자를 그린 뒤 화면 하나에 한 번. 동의 전이면 보류했다가 그 화면에서 「통계 허용」 을 누를 때 한 번 보낸다.
>
> EVT-02 `preregister_submitted`: 매개변수 `plan` = `monthly` | `yearly`. 이메일 값은 싣지 않는다. Firestore 쓰기가 성공해 「등록되었습니다.」 가 보인 뒤 한 번. 형식 오류·연결 실패·서버 실패 때는 보내지 않는다.
>
> 2절: 동의 전에는 어떤 이벤트도 보내지 않고 거절하면 끝까지 보내지 않는다. gtag 스크립트는 「통계 허용」 뒤에만 싣는다. 행동 이벤트(EVT-02·04·05·06)는 보류하지 않는다.

## 4. 이 task 의 TC

- 원본: Product `epics/menu-cost-ratio-calculator/test-plan.md`, git_blob `6503dec0dea5a71fb4dc88c6ec47c616ff045c8d`
- TC-006·007·008 원문은 `context/TASK-0d.md` 2절에 있다(같은 blob). 시험 파일은 `apps/web/test/acceptance/tc-006.test.tsx`·`tc-007.test.tsx`·`tc-008.test.tsx` 이고 QA 소유(TASK-0d)다. 이 task 는 시험 파일과 `apps/web/vitest.config.ts` 를 고치지 않는다.
- `firebase.json`(Hosting 절 포함)·`.firebaserc` 는 인프라 소유라 TASK-0c 가 이미 만들었다. 이 task 는 고치지 않는다.

## 5. 배포 명세

- 원본: Product `epics/menu-cost-ratio-calculator/release.json`, git_blob `8bdb906cfa1c2dc5758bc9c5bfdae9d3f2ed66b6`

```text
"target": "firebase-hosting",
"project": "menu-wonga-sean5940",
"service_name": "메뉴 원가표",
"site": "menu-wonga",
"build": {"command": "cd apps/web && npm ci && npx next build", "output_dir": "apps/web/out", "cwd": "."},
"smoke": [
  {"path": "/app/", "tc": "TC-menu-cost-ratio-calculator-001", "expect_text": "메뉴 원가율을 계산해 보세요"},
  {"path": "/pricing/", "tc": "TC-menu-cost-ratio-calculator-007", "expect_text": "3,900원"}
],
"analytics": {"provider": "ga4", "measurement_env": "NEXT_PUBLIC_GA4_MEASUREMENT_ID"}
```

- S6 는 첫 화면 title 에 `service_name`(「메뉴 원가표」)이 들었는지 본다. `/app/` 제목 「메뉴 원가율 계산기 | 메뉴 원가표」 가 그것을 담는다.
- seo_static 이 `--base-url https://menu-wonga.web.app` 으로 돌 때 sitemap loc 는 모두 그 주소로 시작해야 한다.
