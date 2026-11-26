'use client';
// 페이지는 metadata 를 내보내는 서버 컴포넌트라 훅을 부르지 못한다.
// 그래서 클라이언트 컴포넌트인 호스트에서 navigator 를 만들어 화면에 넘긴다.
import { useSearchParams } from 'next/navigation';
import { useState, type JSX } from 'react';
import { useAppNavigator, type PricingSource } from '../lib/nav';
import { IngredientsScreen } from './ingredients-screen';
import { LandingScreen } from './landing-screen';
import { MenuCostScreen } from './menu-cost-screen';
import { PricingScreen } from './pricing-screen';

export function LandingHost(): JSX.Element {
  const navigator = useAppNavigator();
  // 서버 렌더에는 document 가 없어 빈 값이다. 그린 내용이 이 값에 기대지 않아 하이드레이션이 어긋나지 않는다.
  const [referrer] = useState(() => (typeof document === 'undefined' ? '' : document.referrer));
  return <LandingScreen navigator={navigator} referrer={referrer} />;
}

export function MenuCostHost(): JSX.Element {
  const navigator = useAppNavigator();
  return <MenuCostScreen navigator={navigator} />;
}

export function IngredientsHost(): JSX.Element {
  const navigator = useAppNavigator();
  return <IngredientsScreen navigator={navigator} />;
}

export function PricingHost(): JSX.Element {
  const navigator = useAppNavigator();
  // ?source 가 없거나 모르는 값이면 'nav' 로 본다.
  const source: PricingSource = useSearchParams().get('source') === 'limit_reached' ? 'limit_reached' : 'nav';
  return <PricingScreen source={source} navigator={navigator} />;
}
