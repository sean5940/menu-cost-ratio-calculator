'use client';
/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다 */
import type { JSX } from 'react';
import type { AppNavigator, PricingSource } from '../lib/nav';
import type { PreregisterClient } from '../lib/preregister';

export function PricingScreen(props: { source: PricingSource; navigator: AppNavigator; client?: PreregisterClient }): JSX.Element {
  return <div />;
}
