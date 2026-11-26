import { useRouter } from 'next/navigation';
import { useMemo } from 'react';

export interface AppNavigator { push(href: string): void; back(): void; canGoBack(): boolean }
export const ROUTES: { home: '/'; app: '/app/'; ingredients: '/app/ingredients/'; pricing(source: PricingSource): string } = {
  home: '/',
  app: '/app/',
  ingredients: '/app/ingredients/',
  pricing: (source) => `/pricing/?source=${source}`,
};
export type PricingSource = 'limit_reached' | 'nav' | 'history_locked' | 'print_locked';
export type LockedSource = 'history_locked' | 'print_locked';
export type LockedFeature = 'history' | 'print';
export const LOCKED_SOURCE: Record<LockedFeature, LockedSource> = { history: 'history_locked', print: 'print_locked' };

const PRICING_SOURCES: readonly PricingSource[] = ['limit_reached', 'nav', 'history_locked', 'print_locked'];

export function isLockedSource(source: PricingSource): source is LockedSource {
  return source === 'history_locked' || source === 'print_locked';
}

// 넷 가운데 하나와 글자가 똑같을 때만 그 값을 쓰고, 없거나 모르는 값은 nav 로 본다.
export function parsePricingSource(value: string | null | undefined): PricingSource {
  return PRICING_SOURCES.find((source) => source === value) ?? 'nav';
}

const IN_APP_KEY = 'mcr.nav.inapp.v1';

// 앱 안에서 push 한 적이 있으면 표지를 남기고, 가격 안내에 바로 들어온 브라우저에는 표지가 없어 canGoBack 이 false 다.
export function createAppNavigator(router: { push(href: string): void; back(): void }, storage?: Storage): AppNavigator {
  return {
    push: (href) => {
      try {
        (storage ?? window.sessionStorage).setItem(IN_APP_KEY, '1');
      } catch {
        // 표지를 못 남기면 canGoBack 이 false 로 남을 뿐 이동은 그대로 한다.
      }
      router.push(href);
    },
    back: () => router.back(),
    canGoBack: () => {
      try {
        return (storage ?? window.sessionStorage).getItem(IN_APP_KEY) === '1';
      } catch {
        return false;
      }
    },
  };
}

export function useAppNavigator(): AppNavigator {
  const router = useRouter();
  // 화면이 navigator 를 effect 의존성에 넣어도 렌더마다 다시 돌지 않게 같은 객체를 돌려준다.
  return useMemo(() => createAppNavigator(router), [router]);
}
