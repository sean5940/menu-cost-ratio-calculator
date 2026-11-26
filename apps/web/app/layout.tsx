import type { Metadata } from 'next';
import type { JSX } from 'react';
import { ConsentBanner } from '../components/consent-banner';
import { SiteFooter } from '../components/site-footer';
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
        <SiteFooter />
        <ConsentBanner />
      </body>
    </html>
  );
}
