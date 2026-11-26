import type { Metadata } from 'next';
import type { JSX } from 'react';
import { LandingHost } from '../components/screen-hosts';
import { LANDING_DESCRIPTION, LANDING_TITLE, pageMetadata, softwareApplicationLd } from '../lib/site';

// 첫 주소 / 는 소개 화면이다. 정적 내보내기 HTML 본문에 소개 문구가 모두 들어가 검색 엔진이 읽는다.
export const metadata: Metadata = pageMetadata({
  title: LANDING_TITLE,
  description: LANDING_DESCRIPTION,
  path: '/',
});

// script 안의 문자열이 태그를 닫지 못하게 < 를 유니코드 이스케이프로 바꾼다.
const jsonLd = JSON.stringify(softwareApplicationLd('/')).replace(/</g, '\\u003c');

export default function Page(): JSX.Element {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <LandingHost />
    </>
  );
}
