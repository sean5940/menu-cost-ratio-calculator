import { useRouter } from 'next/navigation';
import { useMemo } from 'react';

export interface AppNavigator { push(href: string): void; back(): void; canGoBack(): boolean }
export const ROUTES: { app: '/app/'; ingredients: '/app/ingredients/'; pricing(source: PricingSource): string } = {
  app: '/app/',
  ingredients: '/app/ingredients/',
  pricing: (source) => `/pricing/?source=${source}`,
};
export type PricingSource = 'limit_reached' | 'nav';

export function useAppNavigator(): AppNavigator {
  const router = useRouter();
  // 화면이 navigator 를 effect 의존성에 넣어도 렌더마다 다시 돌지 않게 같은 객체를 돌려준다.
  return useMemo<AppNavigator>(
    () => ({
      push: (href) => router.push(href),
      back: () => router.back(),
      // 스텁. 뒤로 갈 곳이 있는지 판정은 화면을 구현하는 task 가 채운다.
      canGoBack: () => false,
    }),
    [router],
  );
}
