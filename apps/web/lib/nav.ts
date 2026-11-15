import { useRouter } from 'next/navigation';

export interface AppNavigator { push(href: string): void; back(): void; canGoBack(): boolean }
export const ROUTES: { app: '/app/'; ingredients: '/app/ingredients/'; pricing(source: PricingSource): string } = {
  app: '/app/',
  ingredients: '/app/ingredients/',
  pricing: (source) => `/pricing/?source=${source}`,
};
export type PricingSource = 'limit_reached' | 'nav';

export function useAppNavigator(): AppNavigator {
  const router = useRouter();
  return {
    push: (href) => router.push(href),
    back: () => router.back(),
    // 실제 판정은 화면을 구현하는 task 가 채운다.
    canGoBack: () => false,
  };
}
