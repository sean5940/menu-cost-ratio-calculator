'use client';
import { useEffect, useRef, type JSX } from 'react';
import { trackView } from '../lib/analytics';
import { isLockedSource, ROUTES, type AppNavigator, type PricingSource } from '../lib/nav';
import type { PreregisterClient } from '../lib/preregister';
import { PreregisterForm } from './pricing/preregister-form';
import { PricingView } from './pricing/pricing-view';

// 가격 노출 지표는 이 화면의 effect 한 곳에서만 보낸다. 개발 모드 StrictMode 가 effect 를 두 번 돌려도 한 번만 보낸다.
export function PricingScreen(props: { source: PricingSource; navigator: AppNavigator; client?: PreregisterClient }): JSX.Element {
  const { source, navigator } = props;
  const viewed = useRef(false);

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    trackView({ name: 'pricing_viewed', params: { source } });
    if (isLockedSource(source)) trackView({ name: 'locked_pricing_viewed', params: { source } });
  }, [source]);

  // 검색에서 바로 들어와 앞 화면이 없으면 메뉴 원가로 간다.
  const close = (): void => {
    if (navigator.canGoBack()) navigator.back();
    else navigator.push(ROUTES.app);
  };

  return (
    <PricingView source={source} onClose={close}>
      <PreregisterForm source={source} navigator={navigator} client={props.client} />
    </PricingView>
  );
}

// 첫 HTML 은 하이드레이션 전이라 닫기와 보내기 버튼이 동작하지 않는다. 이 navigator 는 타입을 채우는 값이고 하이드레이션 뒤에는 PricingScreen 의 navigator 로 바뀐다.
const STATIC_NAVIGATOR: AppNavigator = {
  push: (href) => window.location.assign(href),
  back: () => window.history.back(),
  canGoBack: () => false,
};

// /pricing/ 첫 HTML 에 본문을 싣는 Suspense fallback. 지표를 보내지 않으며 ?source 를 모르므로 한도 안내는 없다.
export function PricingFallback(): JSX.Element {
  return (
    <PricingView source="nav" onClose={() => undefined}>
      <PreregisterForm source="nav" navigator={STATIC_NAVIGATOR} />
    </PricingView>
  );
}
