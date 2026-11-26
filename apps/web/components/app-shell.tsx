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

function tabClass(current: boolean): string {
  const base = 'flex flex-1 items-center justify-center border-b-2 text-body break-keep';
  return current ? `${base} border-primary font-bold text-primary` : `${base} border-transparent font-semibold text-muted`;
}

export function AppShell(props: { screen: '01' | '02'; navigator: AppNavigator; children: ReactNode }): JSX.Element {
  const keys = NAV_KEYS[props.screen];
  const onMenus = props.screen === '01';

  const follow = (event: MouseEvent<HTMLAnchorElement>, href: string | null): void => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    if (href !== null) props.navigator.push(href);
  };

  return (
    <>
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
      <PageFrame as="main" className="flex flex-col gap-3 py-4">
        {props.children}
      </PageFrame>
    </>
  );
}
