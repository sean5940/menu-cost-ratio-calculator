// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { SiteFooter } from './site-footer';

const route = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('next/navigation', () => ({
  usePathname: () => route.pathname,
}));

function footerLinks(): Array<string | null> {
  return Array.from(document.querySelectorAll('a')).map((link) => link.getAttribute('href'));
}

describe('바닥 링크를 그릴지', () => {
  test('소개 화면 주소 / 에서는 바닥 링크를 그리지 않는다', () => {
    route.pathname = '/';
    render(<SiteFooter />);
    expect(footerLinks()).toEqual([]);
  });

  test.each(['/app/', '/pricing/'])('%s 에서는 개인정보 처리방침과 운영자 정보 링크를 그린다', (pathname) => {
    route.pathname = pathname;
    render(<SiteFooter />);
    expect(footerLinks()).toEqual(['/privacy/', '/operator/']);
  });
});
