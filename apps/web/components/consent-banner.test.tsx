// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { CONSENT_KEY } from '../lib/analytics';
import { consentButton } from '../test/acceptance/support/dom';
import { ConsentBanner } from './consent-banner';

const HEIGHT_VAR = '--consent-banner-h';

function bannerOnScreen(): boolean {
  return document.querySelector('[data-sdlc-consent]') !== null;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('배너를 띄울지', () => {
  test('동의 값이 없으면 처음 그릴 때 배너가 뜬다', () => {
    render(<ConsentBanner />);
    expect(bannerOnScreen()).toBe(true);
  });

  test.each(['accepted', 'rejected'])('동의 값 %s 가 이미 남아 있으면 배너가 뜨지 않는다', (value) => {
    window.localStorage.setItem(CONSENT_KEY, value);
    render(<ConsentBanner />);
    expect(bannerOnScreen()).toBe(false);
  });
});

describe('배너 모양', () => {
  test('배너가 뜨면 표지가 달린 배너 하나 안에 두 버튼이 모두 있다', () => {
    render(<ConsentBanner />);
    const banners = document.querySelectorAll('[data-consent-banner]');
    expect(banners).toHaveLength(1);
    expect(banners[0]?.contains(consentButton('accept'))).toBe(true);
    expect(banners[0]?.contains(consentButton('reject'))).toBe(true);
  });

  test('배너가 뜨면 두 버튼이 같은 모양 클래스로 그려진다', () => {
    render(<ConsentBanner />);
    expect(consentButton('accept').className).toBe(consentButton('reject').className);
  });
});

describe('버튼을 누르면', () => {
  test('통계 허용을 누르면 accepted 가 남고 배너가 사라진다', async () => {
    const user = userEvent.setup();
    render(<ConsentBanner />);
    await user.click(consentButton('accept'));
    expect(window.localStorage.getItem(CONSENT_KEY)).toBe('accepted');
    expect(bannerOnScreen()).toBe(false);
  });

  test('허용 안 함을 누르면 rejected 가 남고 배너가 사라진다', async () => {
    const user = userEvent.setup();
    render(<ConsentBanner />);
    await user.click(consentButton('reject'));
    expect(window.localStorage.getItem(CONSENT_KEY)).toBe('rejected');
    expect(bannerOnScreen()).toBe(false);
  });
});

describe('본문 아래 여백', () => {
  test('배너가 뜨면 배너 높이가 여백 변수에 들어간다', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(132);
    render(<ConsentBanner />);
    expect(document.documentElement.style.getPropertyValue(HEIGHT_VAR)).toBe('132px');
  });

  test('통계 허용을 눌러 배너가 사라지면 여백 변수가 지워진다', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(132);
    const user = userEvent.setup();
    render(<ConsentBanner />);
    expect(document.documentElement.style.getPropertyValue(HEIGHT_VAR)).toBe('132px');
    await user.click(consentButton('accept'));
    expect(document.documentElement.style.getPropertyValue(HEIGHT_VAR)).toBe('');
  });

  test('허용 안 함을 눌러 배너가 사라지면 여백 변수가 지워진다', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(132);
    const user = userEvent.setup();
    render(<ConsentBanner />);
    expect(document.documentElement.style.getPropertyValue(HEIGHT_VAR)).toBe('132px');
    await user.click(consentButton('reject'));
    expect(document.documentElement.style.getPropertyValue(HEIGHT_VAR)).toBe('');
  });
});
