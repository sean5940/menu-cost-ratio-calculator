# TASK-0c 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다.

## 1. ADR-0001 7절 CI 체크

- 원본: Product `decisions/adr/0001-static-web-local-storage.md`, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`

```text
## 7. CI 체크

명령은 저장소 루트에서 돈다. 워크플로 파일은 `.github/workflows/ci.yml` 이고 job name 앞머리에 CIC-ID 를 둔다.
필수 체크는 CIC-0001~0004 이고 인수 테스트 job(CIC-0005)은 비필수다. 시크릿은 쓰지 않는다(측정 ID 는 CI 빌드에서 비워 둔다).

### CIC-0001 eslint
checks: AC-menu-cost-ratio-calculator-001 ~ 008

- job: .github/workflows/ci.yml#lint
- 명령: `cd apps/web && npx eslint .`
- 필수: 예

### CIC-0002 타입 검사
checks: AC-menu-cost-ratio-calculator-001 ~ 008

- job: .github/workflows/ci.yml#typecheck
- 명령: `cd apps/web && npx tsc --noEmit`
- 필수: 예

### CIC-0003 단위 시험(인수 시험 제외)
checks: AC-menu-cost-ratio-calculator-002, 003, 004, 005

- job: .github/workflows/ci.yml#unit
- 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`
- 필수: 예. 인수 시험(`apps/web/test/acceptance/**`)은 `--exclude` 로 뺀다(acceptance 태그 제외와 같은 역할)

### CIC-0004 정적 빌드
checks: AC-menu-cost-ratio-calculator-007

- job: .github/workflows/ci.yml#build
- 명령: `cd apps/web && npx next build`
- 필수: 예. `apps/web/out/app/index.html`·`apps/web/out/pricing/index.html` 이 생겨야 한다

### CIC-0005 인수 시험(acceptance)
checks: AC-menu-cost-ratio-calculator-001 ~ 008

- job: .github/workflows/ci.yml#acceptance
- 명령: `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json"`
- 필수: 아니오. job id 에 acceptance 가 들어 필수 체크에서 빠진다
- 리포트: 실패해도 `apps/web/.vitest/ultra-acceptance-report.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`)
- 전제: Java 21(`.tool-versions` 의 `java zulu-21.54.109`). 테스트 계획의 자동 TC(widget·integration·golden)는 모두 `apps/web/test/acceptance/` 아래 vitest 시험으로 두어 이 명령 하나로 돈다. jsdom 이 필요한 시험은 파일 머리 `// @vitest-environment jsdom` 으로 고른다
```

checks 줄의 「001 ~ 008」 은 원문이 AC-001 부터 AC-008 까지 여덟 ID 를 모두 적은 것을 줄였다.

## 2. ADR-0001 N절 로컬 게이트 맞춤(발췌)

- 원본: 같은 파일, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`

> - 로컬 게이트 맞춤: S4a 가 만드는 `ultra.config.json` 의 `gates` 는 저장소 루트에서 `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`, `cd apps/web && npx next build` 넷이고 ...

## 3. Source 루트 `ultra.config.json` 의 gates(S4a 가 쓴 값)

```text
cd apps/web && npm ci --prefer-offline
cd apps/web && npx eslint .
cd apps/web && npx tsc --noEmit
cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json
cd apps/web && npm ci && npx next build
```

마지막 줄은 Product `epics/menu-cost-ratio-calculator/release.json`(git_blob `8bdb906cfa1c2dc5758bc9c5bfdae9d3f2ed66b6`)의 `build.command` 다. CI `build` job 의 명령은 ADR 7절 그대로 `cd apps/web && npx next build` 이고 앞 단계 `cd apps/web && npm ci` 가 설치를 맡는다.

## 4. 하네스 규칙(sdlc-plan TASK-0c 항목 요지)

- GitHub Actions 는 쓰지 않는다(ADR-0049). `on:` 에는 `workflow_dispatch` 만 둔다.
- `run:` 단계는 워커 머신(macOS)에서 그대로 돌 명령으로 쓴다. `uses:` 단계는 로컬 실행이 건너뛰므로 그 런타임 판은 `.tool-versions` 에 있다(Node LTS, `java zulu-21.54.109`, TASK-0a 가 썼다).

## 5. Firebase 설정의 원천(firebase.json·.firebaserc)

- 원본: Product `decisions/adr/0001-static-web-local-storage.md`, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`

> - (2절 저장소 배치) 저장소 루트에는 `firebase.json`·`.firebaserc`·`firestore.rules`·`.tool-versions`(Node LTS, `java zulu-21.54.109`)와 `firebase-tools` 만 devDependency 로 둔 루트 `package.json` 을 둔다.
> - (2절) `next.config.ts`: `output: 'export'`, `trailingSlash: true` … 빌드 산출물은 `apps/web/out` 이다.
> - (2절) `/` 는 페이지를 두지 않고 `firebase.json` hosting `redirects` 로 `/app/` 에 301 이동한다(PRD 5절).
> - (N절 S6 확인 요청) `firebase.json` 에 hosting(`public: apps/web/out`, `/` → `/app/` 301, `trailingSlash: true`)과 firestore(`rules: firestore.rules`)를 함께 두고 배포 때 규칙도 올린다.

- 원본: Product `epics/menu-cost-ratio-calculator/release.json`, git_blob `8bdb906cfa1c2dc5758bc9c5bfdae9d3f2ed66b6`

```text
"target": "firebase-hosting",
"project": "menu-wonga-sean5940",
"site": "menu-wonga",
"build": {"command": "cd apps/web && npm ci && npx next build", "output_dir": "apps/web/out", "cwd": "."}
```

- 에뮬레이터(references/infra/integrations.md 3절 요지): 인수 시험은 `firebase-tools emulators:exec --only firestore --project demo-<이름>` 으로 감싸야 돈다. 클라이언트 쪽 빌드 변수 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 맞도록 `emulators.firestore.port` 는 8080 이다. `firestore.rules` 는 TASK-0a 가 자리 규칙으로 만들고 TASK-2 가 채운다.
