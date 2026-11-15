import type { Metadata } from 'next';
import { Suspense, type JSX } from 'react';
import { PricingHost } from '../../components/screen-hosts';

export const metadata: Metadata = {};

// PricingHost 가 useSearchParams 를 불러서 정적 빌드에는 Suspense 경계가 있어야 한다.
export default function Page(): JSX.Element {
  return (
    <Suspense fallback={null}>
      <PricingHost />
    </Suspense>
  );
}
