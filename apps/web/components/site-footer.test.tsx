// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { UX_I3 } from '../lib/ux-keys';
import { footerOperatorKey, SiteFooter } from './site-footer';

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

describe('운영자 정보 링크에 달 Key', () => {
  test.each([
    ['/app/', UX_I3.appOperatorLink],
    ['/app', UX_I3.appOperatorLink],
    ['/pricing/', UX_I3.pricingOperatorLink],
    ['/pricing', UX_I3.pricingOperatorLink],
    ['/app/ingredients/', undefined],
    ['/', undefined],
  ])('주소가 %s 이면 Key 는 %s 다', (pathname, key) => {
    expect(footerOperatorKey(pathname)).toBe(key);
  });

  test.each([
    ['/app/', UX_I3.appOperatorLink],
    ['/pricing/', UX_I3.pricingOperatorLink],
    ['/app/ingredients/', null],
  ])('%s 에서 바닥을 그리면 개인정보 처리방침·운영자 정보 링크의 Key 는 차례로 없음과 %s 다', (pathname, key) => {
    route.pathname = pathname;
    render(<SiteFooter />);
    const keys = Array.from(document.querySelectorAll('a')).map((link) => link.getAttribute('data-ux-key'));
    expect(keys).toEqual([null, key]);
  });
});
