import type { Metadata } from 'next';
import type { JSX } from 'react';
import { MenuCostHost } from '../../components/screen-hosts';
import { APP_DESCRIPTION, pageMetadata, softwareApplicationLd } from '../../lib/site';

export const metadata: Metadata = pageMetadata({
  title: '메뉴 원가율 계산기 | 메뉴 원가표',
  description: APP_DESCRIPTION,
  path: '/app/',
});

// script 안의 문자열이 태그를 닫지 못하게 < 를 유니코드 이스케이프로 바꾼다.
const jsonLd = JSON.stringify(softwareApplicationLd()).replace(/</g, '\\u003c');

export default function Page(): JSX.Element {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <MenuCostHost />
    </>
  );
}
