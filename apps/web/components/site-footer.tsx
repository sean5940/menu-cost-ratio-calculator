'use client';
import { usePathname } from 'next/navigation';
import type { JSX } from 'react';
import { UX_I3 } from '../lib/ux-keys';
import { PageFrame } from './page-frame';

// '/app/' 과 '/pricing/' 의 「운영자 정보」 링크에 달 UX Key. 그 밖의 경로는 undefined 다.
export function footerOperatorKey(pathname: string): string | undefined {
  const path = pathname.replace(/\/+$/, '');
  if (path === '/app') return UX_I3.appOperatorLink;
  if (path === '/pricing') return UX_I3.pricingOperatorLink;
  return undefined;
}

// 소개 화면(/)은 자기 바닥에 같은 두 링크를 그려서, 여기서도 그리면 두 벌이 된다.
// 아직 없는 /privacy/ 를 next/link 가 미리 불러오지 않게 평범한 a 로 둔다.
export function SiteFooter(): JSX.Element | null {
  const pathname = usePathname();
  if (pathname === '/') return null;
  return (
    <footer>
      <nav aria-label="사이트 정보">
        <PageFrame className="flex gap-4 pt-2 pb-4">
          <a href="/privacy/" className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4">
            개인정보 처리방침
          </a>
          <a
            href="/operator/"
            data-ux-key={footerOperatorKey(pathname)}
            className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4"
          >
            운영자 정보
          </a>
        </PageFrame>
      </nav>
    </footer>
  );
}
