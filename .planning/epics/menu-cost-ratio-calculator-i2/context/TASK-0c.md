# TASK-0c 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다.

## 1. ADR-0002 7절 CI 체크(원문 전체)

- 원본: Product `decisions/adr/0002-landing-page-locked-entry.md`, git_blob `f7de7f13eabb82b3405fdf27e97861703b063f11`

> 명령은 저장소 루트에서 돈다. 워크플로 파일은 `.github/workflows/ci.yml` 이다.
> 필수 체크는 ADR-0001 7절의 CIC-0001~0004 그대로이고 이 증분은 그 명령을 바꾸지 않는다. CIC 번호는 프로젝트 누적이라 여기서 다시 정의하지 않는다. 그 넷의 명령은 입력 사본 `settings/local-gates.json` 의 `gates` 와 같다: `cd apps/web && npx eslint .`(CIC-0001), `cd apps/web && npx tsc --noEmit`(CIC-0002), `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`(CIC-0003), `cd apps/web && npm ci && npx next build`(CIC-0004. CI job 은 `npm ci` 를 앞 단계로 두고 로컬 게이트는 한 줄에 잇는다). 단위 시험 게이트는 `test/acceptance/**` 를 빼므로 새 브라우저 시험(`test/acceptance/browser/**`)도 필수 체크에 들지 않는다.
> 이 증분이 더하는 체크는 하나다. 시크릿은 쓰지 않는다(측정 ID 는 CI 빌드에서 비워 둔다).
>
> ### CIC-0006 인수 시험(acceptance, 브라우저 포함)
> checks: AC-menu-cost-ratio-calculator-i2-001, AC-menu-cost-ratio-calculator-i2-002, AC-menu-cost-ratio-calculator-i2-003, AC-menu-cost-ratio-calculator-i2-004, AC-menu-cost-ratio-calculator-i2-005, AC-menu-cost-ratio-calculator-i2-006, AC-menu-cost-ratio-calculator-i2-007, AC-menu-cost-ratio-calculator-i2-008
>
> - job: .github/workflows/ci.yml#acceptance-browser
> - 명령: `npx firebase-tools emulators:exec --only firestore,hosting --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 ACCEPTANCE_BASE_URL=http://127.0.0.1:5005 npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json"`
> - 앞 단계: `cd apps/web && npm ci && npx playwright install chromium && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 SDLC_SITE_URL=http://127.0.0.1:5005 npx next build`
> - 필수: 아니오. job id 에 acceptance 가 들어 필수 체크에서 빠진다
> - 리포트: 실패해도 `apps/web/.vitest/ultra-acceptance-report.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`). 이 job 이 증분 1 의 `acceptance` job(CIC-0005)이 도는 시험을 모두 포함하므로 `acceptance` job 의 artifact 이름은 `ultra-acceptance-report-jsdom` 으로 바꿔 겹치지 않게 한다
> - 범위: 테스트 계획의 자동 TC(widget·integration·golden)는 모두 `apps/web/test/acceptance/` 아래 vitest 시험으로 두어 이 명령 하나로 돈다. 증분 1 의 TC 도 같은 명령으로 돈다. 브라우저를 여는 시험은 `test/acceptance/browser/` 아래 두고 `ACCEPTANCE_BASE_URL` 이 없으면 건너뛴다
> - 전제: Java 21(`.tool-versions` 의 `java zulu-21.54.109`), Chromium(`npx playwright install chromium`)

## 2. ADR-0002 2절과 6절의 `firebase.json` 줄(원문 발췌)

- 원본: 같은 파일, git_blob `f7de7f13eabb82b3405fdf27e97861703b063f11`

2절 「소개 페이지」:

> - `firebase.json` hosting `redirects` 에서 `/` → `/app/` 를 지운다. `/app/`·`/app/ingredients/`·`/pricing/` 주소와 저장 키(`mcr.data.v1`·`mcr.consent.v1`·초안 키)는 바꾸지 않는다.

2절 「인수 시험 실행」:

> - Hosting 에뮬레이터는 `firebase.json` 을 그대로 읽어 `apps/web/out` 을 내보낸다. `/` 의 301 이동이 없어졌는지(AC-001 「주소가 `/` 그대로」)를 운영과 같은 설정으로 본다. 포트는 `firebase.json` `emulators.hosting.port` 5005 로 고정한다.

6절:

```text
firebase.json
  hosting.redirects: '/' -> '/app/' 301 을 지운다
  emulators.hosting.port: 5005
```

## 3. 지금 파일의 모습(2026-11-25 에픽 루트)

`firebase.json` 은 `firestore.rules`, `emulators.firestore.port` 8080, `emulators.ui.enabled` false, `emulators.singleProjectMode` true, `hosting`(`site` menu-wonga, `public` apps/web/out, `trailingSlash` true, `ignore`, `redirects` 에 `/` → `/app/` 301 한 건)을 담는다. 이 task 는 `redirects` 의 그 한 건을 지우고 `emulators.hosting.port` 5005 를 더하는 것만 한다.

`.github/workflows/ci.yml` 은 job 다섯(`lint`·`typecheck`·`unit`·`build`·`acceptance`)이고 `on:` 은 `workflow_dispatch` 뿐이다. `acceptance` job 의 artifact 이름은 지금 `ultra-acceptance-report` 다.
