'use client';
import { usePathname } from 'next/navigation';
import type { JSX } from 'react';
import { PageFrame } from './page-frame';

// '/app/' 과 '/pricing/' 의 「운영자 정보」 링크에 달 UX Key. 그 밖의 경로는 undefined 다.
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다
export function footerOperatorKey(pathname: string): string | undefined {
  return undefined;
}

// 소개 화면(/)은 자기 바닥에 같은 두 링크를 그려서, 여기서도 그리면 두 벌이 된다.
// 아직 없는 /privacy/ 를 next/link 가 미리 불러오지 않게 평범한 a 로 둔다.
export function SiteFooter(): JSX.Element | null {
  if (usePathname() === '/') return null;
  return (
    <footer>
      <nav aria-label="사이트 정보">
        <PageFrame className="flex gap-4 py-2">
          <a href="/privacy/" className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4">
            개인정보 처리방침
          </a>
          <a href="/operator/" className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4">
            운영자 정보
          </a>
        </PageFrame>
      </nav>
    </footer>
  );
}
