import type { Metadata } from 'next';
import type { JSX } from 'react';
import { ConsentBanner } from '../components/consent-banner';
import { siteUrl } from '../lib/site';
import './globals.css';

// new URL('') 은 예외를 던져서 주소가 비면 metadataBase 를 두지 않는다.
export const metadata: Metadata = {
  metadataBase: siteUrl() === '' ? undefined : new URL(siteUrl()),
};

export default function RootLayout(props: { children: React.ReactNode }): JSX.Element {
  return (
    <html lang="ko">
      <body>
        {props.children}
        {/* 아직 없는 /privacy/ 를 next/link 가 미리 불러오지 않게 평범한 a 로 둔다. 배너가 링크를 가리지 않게 pb-consent 를 준다. */}
        <footer className="pb-consent">
          <nav aria-label="사이트 정보" className="mx-auto flex w-full max-w-shell gap-4 px-4 py-2">
            <a href="/privacy/" className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4">
              개인정보 처리방침
            </a>
            <a href="/operator/" className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4">
              운영자 정보
            </a>
          </nav>
        </footer>
        <ConsentBanner />
      </body>
    </html>
  );
}
