'use client';
// 페이지는 metadata 를 내보내는 서버 컴포넌트라 훅을 부르지 못한다.
// 그래서 클라이언트 컴포넌트인 호스트에서 navigator 를 만들어 화면에 넘긴다.
import { useSearchParams } from 'next/navigation';
import type { JSX } from 'react';
import { useAppNavigator, type PricingSource } from '../lib/nav';
import { IngredientsScreen } from './ingredients-screen';
import { LandingScreen } from './landing-screen';
import { MenuCostScreen } from './menu-cost-screen';
import { PricingScreen } from './pricing-screen';

export function LandingHost(): JSX.Element {
  const navigator = useAppNavigator();
  return <LandingScreen navigator={navigator} />;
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
