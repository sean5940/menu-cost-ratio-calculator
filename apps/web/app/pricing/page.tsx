import type { Metadata } from 'next';
import { Suspense, type JSX } from 'react';
import { PricingFallback } from '../../components/pricing-screen';
import { PricingHost } from '../../components/screen-hosts';
import { pageMetadata } from '../../lib/site';

export const metadata: Metadata = pageMetadata({
  title: '유료 기능과 가격 안내 | 메뉴 원가표',
  description:
    '메뉴 무제한, 단가 변동 이력, 인쇄용 원가표를 월 3,900원 또는 연 39,000원에 준비하고 있습니다. 지금은 결제하지 않고 이메일로 출시 알림을 받을 수 있습니다.',
  path: '/pricing/',
});

// PricingHost 가 useSearchParams 를 불러서 정적 빌드에는 Suspense 경계가 있어야 한다.
// 경계 안쪽은 클라이언트에서 그려지므로 첫 HTML 에 본문이 들어가도록 fallback 에 같은 화면을 둔다.
export default function Page(): JSX.Element {
  return (
    <Suspense fallback={<PricingFallback />}>
      <PricingHost />
    </Suspense>
  );
}
