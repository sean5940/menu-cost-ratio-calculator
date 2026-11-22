import type { Metadata } from 'next';
import type { JSX } from 'react';
import { IngredientsHost } from '../../../components/screen-hosts';
import { pageMetadata } from '../../../lib/site';

// 재료 단가표는 검색에 노출하지 않는다.
export const metadata: Metadata = pageMetadata({
  title: '재료 단가표 | 메뉴 원가표',
  description: '거래처에서 사는 양과 값을 그대로 넣으면 단위당 단가를 계산합니다.',
  path: '/app/ingredients/',
  index: false,
});

export default function Page(): JSX.Element {
  return <IngredientsHost />;
}
