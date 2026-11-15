# TASK-0a 맥락 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 원문의 사본이다. 원문과 다르면 원문이 정본이다. UX Key 와 화면 문구는 Source `brief.md` 4절에 있다.

## 1. ADR-0001 6절 공개 API 시그니처(원문 전체)

- 원본: Product `decisions/adr/0001-static-web-local-storage.md`, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`

경로는 Source 저장소 기준이다. 화면 컴포넌트는 UX Key(`ux/keys.md`)를 해당 요소의 `data-ux-key` 속성에 `uxkey:` 를 뗀 값으로 단다. 목록 줄처럼 되풀이되는 요소는 줄마다 같은 Key 를 단다.
화면 컴포넌트는 `next/navigation` 을 직접 부르지 않는다. 페이지가 `useAppNavigator()` 로 만든 `AppNavigator` 를 넘기고 시험은 가짜를 넘긴다.
반환 타입은 시험이 통째로 견줄 수 있다. 이 에픽 뒤 칸을 더할 때는 선택 칸(`?`)으로 더한다.

```text
apps/web/lib/calc.ts
  export type Unit = 'g' | 'ml' | 'ea'
  export const UNIT_LABEL: Record<Unit, string>                       // { g: 'g', ml: 'ml', ea: '개' }
  export type Ingredient = { id: string; name: string; purchaseQty: number; unit: Unit; purchasePrice: number }
  export type RecipeLine = { ingredientId: string; qty: number; lossRate: number }   // lossRate 는 % 값(0~90)
  export type Menu = { id: string; name: string; price: number; lines: RecipeLine[] }
  export type MenuCosting = { cost: number; ratio: number; margin: number; overTarget: boolean; suggestedPrice: number | null }
  export function unitPrice(ingredient: Ingredient): number
  export function lineCost(line: RecipeLine, ingredient: Ingredient): number
  export function costMenu(menu: Menu, ingredients: Ingredient[], targetRatio: number): MenuCosting
  export function suggestedPrice(cost: number, targetRatio: number): number

apps/web/lib/format.ts
  export function formatWon(value: number): string                   // 1156 -> '1,156원'
  export function formatRatio(ratio: number): string                  // 25.7 -> '25.7%'
  export function formatUnitPrice(ingredient: Ingredient): string     // '30원/g', '2.5원/ml'
  export function formatPurchase(ingredient: Ingredient): string      // '1,000g'

apps/web/lib/store.ts
  export const STORAGE_KEY = 'mcr.data.v1'
  export const FREE_MENU_LIMIT = 10
  export const DEFAULT_TARGET_RATIO = 30
  export type AppData = { schemaVersion: 1; ingredients: Ingredient[]; menus: Menu[]; targetRatio: number; firstMenuSavedAt: string | null }
  export type FieldErrors = Record<string, string>                    // 키: 'name' | 'price' | 'purchaseQty' | 'purchasePrice' | `lines.${i}.lossRate`, 값: 화면 명세 오류 문구
  export type IngredientInput = { id?: string; name: string; purchaseQty: number; unit: Unit; purchasePrice: number }
  export type MenuInput = { id?: string; name: string; price: number; lines: Array<{ ingredientId: string | null; qty: number; lossRate: number }> }
  export type SaveResult =
    | { ok: true; data: AppData; id: string }
    | { ok: false; reason: 'invalid'; errors: FieldErrors }
    | { ok: false; reason: 'limit' }
  export function emptyData(): AppData
  export function loadData(storage?: Storage): AppData                // 기본 window.localStorage
  export function saveData(data: AppData, storage?: Storage): void
  export function saveIngredient(data: AppData, input: IngredientInput): SaveResult   // 'limit' 은 돌려주지 않는다
  export function saveMenu(data: AppData, input: MenuInput, now?: Date): SaveResult
  export function deleteIngredient(data: AppData, id: string): AppData
  export function menusUsing(data: AppData, ingredientId: string): Menu[]
  export function setTargetRatio(data: AppData, value: number): { ok: true; data: AppData } | { ok: false; error: string }

apps/web/lib/paste.ts
  export type PastedTable = { columnCount: number; rows: string[][] }
  export type PreviewRow = { index: number; item: string; amount: number; match: { ingredientId: string; before: number } | null; skipped: boolean }
  export function parsePastedTable(text: string): PastedTable
  export function buildPreview(table: PastedTable, itemColumn: number, amountColumn: number, ingredients: Ingredient[]): PreviewRow[]   // 열 번호는 0부터, 화면의 「1열」 이 0
  export function pickIngredient(rows: PreviewRow[], index: number, ingredient: Ingredient): PreviewRow[]
  export function skipRow(rows: PreviewRow[], index: number): PreviewRow[]
  export function applyPreview(data: AppData, rows: PreviewRow[]): { data: AppData; changed: number }   // changed: 구매가가 실제로 바뀐 재료 수

apps/web/lib/draft.ts
  export const MENU_DRAFT_KEY = 'mcr.draft.menu.v1'
  export const INGREDIENT_DRAFT_KEY = 'mcr.draft.ingredient.v1'
  export type MenuDraft = { menuId: string | null; name: string; price: string; lines: Array<{ ingredientId: string | null; qty: string; lossRate: string }> }
  export type IngredientDraft = { ingredientId: string | null; name: string; purchaseQty: string; unit: Unit; purchasePrice: string }
  export function loadDraft<T>(key: string, storage?: Storage): T | null      // 기본 window.sessionStorage
  export function saveDraft<T>(key: string, draft: T | null, storage?: Storage): void

apps/web/lib/nav.ts
  export interface AppNavigator { push(href: string): void; back(): void; canGoBack(): boolean }
  export const ROUTES: { app: '/app/'; ingredients: '/app/ingredients/'; pricing(source: PricingSource): string }   // pricing('nav') -> '/pricing/?source=nav'
  export type PricingSource = 'limit_reached' | 'nav'
  export function useAppNavigator(): AppNavigator

apps/web/lib/preregister.ts
  export type Plan = 'monthly' | 'yearly'
  export const PREREGISTER_COLLECTION = 'preregistrations'
  export const EMULATOR_PROJECT_ID = 'demo-menu-cost-ratio-calculator'
  export function isValidEmail(email: string): boolean
  export type PreregisterResult = { ok: true } | { ok: false; reason: 'offline' | 'server' }
  export interface PreregisterClient { submit(email: string, plan: Plan): Promise<PreregisterResult> }
  export function createFirestorePreregisterClient(options?: { emulatorHost?: string; timeoutMs?: number }): PreregisterClient   // emulatorHost 기본은 빌드 변수 PREREGISTER_EMULATOR_HOST

apps/web/lib/analytics.ts
  export const MEASUREMENT_ENV = 'NEXT_PUBLIC_GA4_MEASUREMENT_ID'
  export const CONSENT_KEY = 'mcr.consent.v1'
  export type Consent = 'accepted' | 'rejected' | null
  export type AnalyticsEvent =
    | { name: 'page_view'; params: { page_location: string } }
    | { name: 'pricing_viewed'; params: { source: PricingSource } }
    | { name: 'preregister_submitted'; params: { plan: Plan } }
    | { name: 'menu_saved'; params: { menu_count: number; ingredient_count: number } }
    | { name: 'price_updated'; params: { method: 'manual' | 'paste'; item_count: number; days_since_first_save: number | null } }
    | { name: 'menu_limit_reached'; params: { menu_count: number } }
  export function getConsent(storage?: Storage): Consent
  export function setConsent(value: 'accepted' | 'rejected', storage?: Storage): void   // accepted 면 보류한 화면 이벤트를 보낸다
  export function track(event: AnalyticsEvent): void                  // 동의가 accepted 일 때만 window.gtag('event', name, params)
  export function trackView(event: Extract<AnalyticsEvent, { name: 'page_view' | 'pricing_viewed' }>): void   // 동의 전이면 한 건 보류

apps/web/lib/site.ts
  export function siteUrl(): string                                   // SDLC_SITE_URL ?? SITE_BASE_URL ?? ''

apps/web/components/menu-cost-screen.tsx
  export function MenuCostScreen(props: { navigator: AppNavigator }): JSX.Element                       // UX-menu-cost-ratio-calculator-01, Key ux.menu_cost_ratio_calculator.01.*

apps/web/components/ingredients-screen.tsx
  export function IngredientsScreen(props: { navigator: AppNavigator }): JSX.Element                    // UX-menu-cost-ratio-calculator-02, Key ux.menu_cost_ratio_calculator.02.*

apps/web/components/pricing-screen.tsx
  export function PricingScreen(props: { source: PricingSource; navigator: AppNavigator; client?: PreregisterClient }): JSX.Element   // UX-menu-cost-ratio-calculator-03, Key ux.menu_cost_ratio_calculator.03.*. client 기본은 createFirestorePreregisterClient()

apps/web/components/consent-banner.tsx
  export function ConsentBanner(): JSX.Element | null                 // 동의가 정해졌으면 null. 버튼 [data-sdlc-consent=accept]·[data-sdlc-consent=reject]

apps/web/app/layout.tsx
  export default function RootLayout(props: { children: React.ReactNode }): JSX.Element   // <html lang="ko">, ConsentBanner
  export const metadata: Metadata                                     // metadataBase = siteUrl()

apps/web/app/app/page.tsx                 export default function Page(): JSX.Element; export const metadata: Metadata
apps/web/app/app/ingredients/page.tsx     export default function Page(): JSX.Element; export const metadata: Metadata   // robots noindex
apps/web/app/pricing/page.tsx             export default function Page(): JSX.Element; export const metadata: Metadata   // ?source 를 읽어 PricingScreen 에 넘긴다(없거나 모르는 값이면 'nav')
apps/web/app/sitemap.ts                   export default function sitemap(): MetadataRoute.Sitemap
apps/web/app/robots.ts                    export default function robots(): MetadataRoute.Robots
apps/web/app/llms.txt/route.ts            export const dynamic = 'force-static'; export function GET(): Response

firestore.rules
  match /preregistrations/{id} { allow create: if <키 셋·email 꼴·plan 값·createdAt == request.time>; allow read, update, delete: if false; }
```

## 2. ADR-0001 2절 「저장소 배치」(원문)

- 원본: 같은 파일, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`

> - 앱은 Source 저장소 `apps/web/` 아래 Next.js(App Router, TypeScript strict) + Tailwind + shadcn/ui 다. 버전은 S4a 시점 최신 안정판을 `package-lock.json` 으로 고정한다. 저장소 루트에는 `firebase.json`·`.firebaserc`·`firestore.rules`·`.tool-versions`(Node LTS, `java zulu-21.54.109`)와 `firebase-tools` 만 devDependency 로 둔 루트 `package.json` 을 둔다(firebase-tools 판은 `deploy_env.FIREBASE_TOOLS_PIN`).
> - `next.config.ts`: `output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`. 빌드 산출물은 `apps/web/out` 이다. 서버 렌더·API 라우트·미들웨어를 쓰지 않는다.
> - 경로: `/app/`(메뉴 원가), `/app/ingredients/`(재료 단가표), `/pricing/`(가격 안내). `/` 는 페이지를 두지 않고 `firebase.json` hosting `redirects` 로 `/app/` 에 301 이동한다(PRD 5절). `/privacy/`·`/operator/` 는 앱이 빌드하지 않는다. S6 가 만든다.

이 저장소에서 `firebase.json`·`.firebaserc` 는 인프라 소유라 TASK-0c 가 만든다. 이 task 는 `firestore.rules`·`.tool-versions`·루트 `package.json` 을 만든다.

## 3. ADR-0001 7절 CI 명령(발췌)

- 원본: 같은 파일, git_blob `3b7813cbe9d1beec966405286cf46263d4347f34`

- CIC-0001: `cd apps/web && npx eslint .`
- CIC-0002: `cd apps/web && npx tsc --noEmit`
- CIC-0003: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.vitest/ultra-test-report.json`(인수 시험 제외)
- CIC-0004: `cd apps/web && npx next build`
- CIC-0005(비필수): `npx firebase-tools emulators:exec --only firestore --project demo-menu-cost-ratio-calculator "cd apps/web && PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json"`. 전제 Java 21. 자동 TC 는 모두 `apps/web/test/acceptance/` 아래 vitest 시험이고 jsdom 은 파일 머리 `// @vitest-environment jsdom` 으로 고른다.

`apps/web/package.json` 의 `test:acceptance` 스크립트는 `vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.vitest/ultra-acceptance-report.json` 로 둔다(하네스 `tc_runners` 가 `npm --prefix apps/web run test:acceptance --` 로 부른다).

## 4. 인수 시험이 이 스텁에 기대는 것

인수 시험 TC-001~008 은 TASK-0d(QA)가 이 task 의 스텁 대상으로 쓴다(원문은 `context/TASK-0d.md` 2절). 시험은 jsdom 에서 `@testing-library/react`·`@testing-library/user-event`·`@testing-library/jest-dom` 으로 렌더하고 vitest 설정은 `@vitejs/plugin-react` 를 쓴다. 그래서 그 다섯과 `vitest`·`jsdom` 을 이 task 가 `apps/web/package.json` devDependencies 에 넣는다. 스텁 컴포넌트는 렌더해도 예외를 던지지 않고 빈 껍데기를 돌려준다. 그래야 시험이 import·렌더 오류가 아니라 assertion 으로 red 가 된다.
