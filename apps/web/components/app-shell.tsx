'use client';
import type { JSX, MouseEvent, ReactNode } from 'react';
import { ROUTES, type AppNavigator } from '../lib/nav';
import { PageFrame } from './page-frame';

// ux-keys 정적 시험이 소스에서 Key 리터럴을 세므로 전체 값을 화면 번호별로 그대로 적는다.
// 탭 Key 는 지금 화면이 아닌 쪽 탭에만 있다.
const NAV_KEYS = {
  '01': {
    pricing: 'ux.menu_cost_ratio_calculator.01.nav_pricing',
    menusTab: undefined,
    ingredientsTab: 'ux.menu_cost_ratio_calculator.01.nav_ingredients',
  },
  '02': {
    pricing: 'ux.menu_cost_ratio_calculator.02.nav_pricing',
    menusTab: 'ux.menu_cost_ratio_calculator.02.nav_menus',
    ingredientsTab: undefined,
  },
} as const;

// 새 탭 열기·가운데 클릭은 브라우저에 맡기고 일반 왼쪽 클릭만 앱 안 이동으로 바꾼다.
function isPlainClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

// 폭 960 이상에서는 탭이 늘어나지 않고 글자 폭에 좌우 여백만 둔다.
function tabClass(current: boolean): string {
  const base = 'flex flex-1 items-center justify-center border-b-2 text-body break-keep wide:flex-none wide:px-6';
  return current ? `${base} border-primary font-bold text-primary` : `${base} border-transparent font-semibold text-muted`;
}

// 머리줄·탭·본문이 같은 PageFrame 을 써서 왼쪽 기준선을 맞춘다.
// 폭 960 이상에서 aside 가 있으면 본문이 왼쪽(최대 680)과 오른쪽(320, 스크롤해도 위에 붙음) 두 단이 된다.
// aside 가 없으면 왼쪽 한 열만 최대 680 으로 둔다. 폭 960 미만에서 aside 는 왼쪽 열 아래에 온다.
export function AppShell(props: {
  screen: '01' | '02';
  navigator: AppNavigator;
  children: ReactNode;
  aside?: ReactNode;
}): JSX.Element {
  const keys = NAV_KEYS[props.screen];
  const onMenus = props.screen === '01';

  const follow = (event: MouseEvent<HTMLAnchorElement>, href: string | null): void => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    if (href !== null) props.navigator.push(href);
  };

  return (
    <div className="flex min-h-dvh w-full flex-col pb-consent">
      <header className="border-b border-hairline">
        <PageFrame className="flex h-13 items-center justify-between">
          <p className="text-brand font-bold">메뉴 원가표</p>
          <a
            href={ROUTES.pricing('nav')}
            data-ux-key={keys.pricing}
            onClick={(event) => follow(event, ROUTES.pricing('nav'))}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4"
          >
            유료 기능
          </a>
        </PageFrame>
      </header>
      <PageFrame as="nav" className="flex h-11.5">
        <a
          href={ROUTES.app}
          data-ux-key={keys.menusTab}
          aria-current={onMenus ? 'page' : undefined}
          onClick={(event) => follow(event, onMenus ? null : ROUTES.app)}
          className={tabClass(onMenus)}
        >
          메뉴 원가
        </a>
        <a
          href={ROUTES.ingredients}
          data-ux-key={keys.ingredientsTab}
          aria-current={onMenus ? undefined : 'page'}
          onClick={(event) => follow(event, onMenus ? ROUTES.ingredients : null)}
          className={tabClass(!onMenus)}
        >
          재료 단가표
        </a>
      </PageFrame>
      <PageFrame
        as="main"
        className={`grid grid-cols-1 gap-3 py-4 wide:gap-4 ${
          props.aside === undefined ? 'wide:grid-cols-[minmax(0,680px)]' : 'wide:grid-cols-[minmax(0,680px)_320px]'
        }`}
      >
        <div className="flex min-w-0 flex-col gap-3">{props.children}</div>
        {props.aside === undefined ? null : <aside className="wide:sticky wide:top-4 wide:self-start">{props.aside}</aside>}
      </PageFrame>
    </div>
  );
}
