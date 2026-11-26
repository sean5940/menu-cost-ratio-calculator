'use client';
import { useEffect, useRef, type JSX, type MouseEvent } from 'react';
import { isSearchReferrer, track, trackView } from '../lib/analytics';
import { ROUTES, type AppNavigator } from '../lib/nav';
import { MenuRowSummary } from './menu-row-summary';
import { PageFrame } from './page-frame';

// 수정키를 누르거나 가운데 버튼으로 누른 클릭은 새 탭 열기라 브라우저에 맡긴다(app-shell.tsx 의 같은 판정).
function isPlainClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

const START_BUTTON =
  'inline-flex min-h-12 w-full items-center justify-center rounded-control bg-primary px-6 text-body font-bold text-on-primary break-keep wide:w-auto wide:min-w-50 wide:self-start';

const STEPS: Array<{ title: string; text: string }> = [
  { title: '재료 단가 넣기', text: '거래처에서 사는 재료의 구매량과 구매가를 넣습니다.' },
  { title: '메뉴 레시피 넣기', text: '메뉴마다 판매가와 재료별 사용량을 넣습니다.' },
  { title: '원가율과 맞춤 판매가 보기', text: '메뉴별 원가·원가율·마진과, 목표 원가율을 넘은 메뉴의 맞춤 판매가를 봅니다.' },
];

// 저장소를 읽지 않는다. 저장된 메뉴가 있어도 같은 내용을 그리고 /app/ 으로 넘기지 않는다.
// 계산 예시 숫자는 화면 명세 01 의 고정 문구라 계산하지 않는다.
export function LandingScreen(props: { navigator: AppNavigator; referrer?: string }): JSX.Element {
  const viewSent = useRef(false);

  useEffect(() => {
    if (viewSent.current) return;
    viewSent.current = true;
    trackView({ name: 'landing_viewed', params: {} });
    if (isSearchReferrer(props.referrer ?? document.referrer)) trackView({ name: 'landing_search_viewed', params: {} });
  }, [props.referrer]);

  const startClick =
    (position: 'top' | 'bottom') =>
    (event: MouseEvent<HTMLAnchorElement>): void => {
      if (!isPlainClick(event)) return;
      event.preventDefault();
      track({ name: 'landing_cta_clicked', params: { position } });
      props.navigator.push(ROUTES.app);
    };

  return (
    <>
      <header className="border-b border-hairline">
        <PageFrame className="flex h-13 items-center">
          <p data-ux-key="ux.menu_cost_ratio_calculator_i2.01.service_name" className="text-brand font-bold">
            메뉴 원가표
          </p>
        </PageFrame>
      </header>
      <PageFrame as="main" className="flex flex-col gap-10 pt-6 pb-8">
        <div className="grid grid-cols-1 gap-8 wide:grid-cols-12">
          <div className="flex flex-col gap-4 wide:col-span-7">
            <h1
              data-ux-key="ux.menu_cost_ratio_calculator_i2.01.headline"
              className="text-headline font-bold break-keep wide:text-headline-wide"
            >
              카페·식당 메뉴 원가율 계산기
            </h1>
            <p data-ux-key="ux.menu_cost_ratio_calculator_i2.01.summary" className="max-w-140 text-body break-keep">
              재료 단가표와 메뉴 레시피를 한 번 넣어 두면, 단가가 오를 때 그 재료만 고쳐도 모든 메뉴의 원가·원가율·마진이 다시
              계산됩니다.
            </p>
            <a
              href={ROUTES.app}
              data-ux-key="ux.menu_cost_ratio_calculator_i2.01.cta_top"
              onClick={startClick('top')}
              className={START_BUTTON}
            >
              계산 시작
            </a>
            <p data-ux-key="ux.menu_cost_ratio_calculator_i2.01.free_note" className="max-w-140 text-sm break-keep text-muted">
              가입 없이 바로 씁니다. 메뉴 10개까지 무료이고, 넣은 내용은 이 브라우저에만 저장됩니다.
            </p>
          </div>
          <section className="flex flex-col gap-3 wide:col-span-5">
            <h2 className="text-xl font-bold break-keep">계산 예시</h2>
            <div data-ux-key="ux.menu_cost_ratio_calculator_i2.01.example" className="rounded-group bg-surface">
              <div className="px-4 py-3">
                <MenuRowSummary
                  name="카페라테"
                  priceText="4,500원"
                  ratioText="25.7%"
                  costText="1,156원"
                  marginText="3,344원"
                  ratioKey="ux.menu_cost_ratio_calculator_i2.01.example_ratio"
                />
              </div>
              <p className="border-t border-hairline px-4 py-3 text-sm break-keep text-muted tabular-nums">
                원가 1,156원 ÷ 판매가 4,500원 = 원가율 25.7%
              </p>
            </div>
          </section>
        </div>
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-bold break-keep">쓰는 순서</h2>
          <ol
            data-ux-key="ux.menu_cost_ratio_calculator_i2.01.steps"
            className="grid grid-cols-1 divide-y divide-hairline rounded-group bg-surface wide:grid-cols-3 wide:divide-x wide:divide-y-0"
          >
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-3 px-4 py-3">
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-sm font-bold text-ink tabular-nums"
                >
                  {index + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <h3 data-ux-key="ux.menu_cost_ratio_calculator_i2.01.step_title" className="text-base font-bold break-keep">
                    {step.title}
                  </h3>
                  <p className="text-body break-keep text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </PageFrame>
      <PageFrame as="footer" className="flex flex-col gap-3 pb-4">
        <h2 className="text-xl font-bold break-keep">우리 가게 메뉴로 계산해 보세요</h2>
        <p className="text-body break-keep">재료 하나와 메뉴 하나만 넣어도 원가율이 바로 나옵니다.</p>
        <a
          href={ROUTES.app}
          data-ux-key="ux.menu_cost_ratio_calculator_i2.01.cta_bottom"
          onClick={startClick('bottom')}
          className={START_BUTTON}
        >
          계산 시작
        </a>
        {/* 아직 없는 /privacy/ 를 next/link 가 미리 불러오지 않게 평범한 a 로 둔다. 모양은 site-footer.tsx 와 같다 */}
        <nav aria-label="사이트 정보" className="flex gap-4 pt-5">
          <a
            href="/privacy/"
            data-ux-key="ux.menu_cost_ratio_calculator_i2.01.privacy_link"
            className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4"
          >
            개인정보 처리방침
          </a>
          <a
            href="/operator/"
            data-ux-key="ux.menu_cost_ratio_calculator_i2.01.operator_link"
            className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4"
          >
            운영자 정보
          </a>
        </nav>
      </PageFrame>
    </>
  );
}
