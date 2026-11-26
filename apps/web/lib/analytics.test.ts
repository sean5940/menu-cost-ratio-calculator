// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { allEvents } from '../test/acceptance/support/dom';
import { seedConsent } from '../test/acceptance/support/seed';

const saved = { name: 'menu_saved', params: { menu_count: 3, ingredient_count: 2 } } as const;
const appView = { name: 'page_view', params: { page_location: 'https://example.test/app/' } } as const;
const pricingView = { name: 'pricing_viewed', params: { source: 'nav' } } as const;

// 보류 이벤트와 gtag 설정 여부가 모듈 상태라 시험마다 모듈을 새로 불러온다.
async function loadAnalytics() {
  vi.resetModules();
  return import('./analytics');
}

function gtagScripts(): HTMLScriptElement[] {
  return Array.from(document.querySelectorAll<HTMLScriptElement>('script[src*="googletagmanager.com"]'));
}

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', '');
  Reflect.deleteProperty(window, 'gtag');
});

afterEach(() => {
  vi.unstubAllEnvs();
  gtagScripts().forEach((script) => script.remove());
});

describe('동의 값 읽기', () => {
  it('동의 값을 저장한 적이 없으면 null 이다', async () => {
    const { getConsent } = await loadAnalytics();

    expect(getConsent()).toBeNull();
  });

  it('저장된 값이 rejected 이면 rejected 를 돌려준다', async () => {
    seedConsent('rejected');
    const { getConsent } = await loadAnalytics();

    expect(getConsent()).toBe('rejected');
  });

  it('따옴표를 씌운 JSON 문자열은 동의 값으로 인정하지 않아 null 이다', async () => {
    window.localStorage.setItem('mcr.consent.v1', '"accepted"');
    const { getConsent } = await loadAnalytics();

    expect(getConsent()).toBeNull();
  });

  it('setConsent 로 저장한 값을 getConsent 가 다시 읽는다', async () => {
    const { getConsent, setConsent } = await loadAnalytics();

    setConsent('accepted');

    expect(getConsent()).toBe('accepted');
  });
});

describe('행동 이벤트 track', () => {
  it('동의 값이 없으면 이벤트를 dataLayer 에 쌓지 않는다', async () => {
    const { track } = await loadAnalytics();

    track(saved);

    expect(allEvents()).toEqual([]);
  });

  it('거절했으면 이벤트를 dataLayer 에 쌓지 않는다', async () => {
    seedConsent('rejected');
    const { track } = await loadAnalytics();

    track(saved);

    expect(allEvents()).toEqual([]);
  });

  it('허용했으면 이벤트 이름과 매개변수를 그대로 한 건 쌓는다', async () => {
    seedConsent('accepted');
    const { track } = await loadAnalytics();

    track(saved);

    expect(allEvents()).toEqual([{ name: 'menu_saved', params: { menu_count: 3, ingredient_count: 2 } }]);
  });

  it('동의 전에 부른 행동 이벤트는 보류되지 않아 나중에 허용해도 나오지 않는다', async () => {
    const { track, setConsent } = await loadAnalytics();

    track(saved);
    setConsent('accepted');

    expect(allEvents()).toEqual([]);
  });
});

describe('화면 이벤트 trackView', () => {
  it('동의 전에는 dataLayer 에 아무것도 쌓지 않는다', async () => {
    const { trackView } = await loadAnalytics();

    trackView(appView);

    expect(allEvents()).toEqual([]);
  });

  it('동의 전에 이름이 다른 이벤트 둘을 받으면 허용하는 순간 받은 순서대로 둘 다 보낸다', async () => {
    const { trackView, setConsent } = await loadAnalytics();

    trackView(appView);
    trackView(pricingView);
    setConsent('accepted');

    expect(allEvents()).toEqual([
      { name: 'page_view', params: { page_location: 'https://example.test/app/' } },
      { name: 'pricing_viewed', params: { source: 'nav' } },
    ]);
  });

  it('동의 전에 같은 이름을 두 번 받으면 허용하는 순간 마지막 값 한 건만 보낸다', async () => {
    const { trackView, setConsent } = await loadAnalytics();

    trackView({ name: 'pricing_viewed', params: { source: 'nav' } });
    trackView({ name: 'pricing_viewed', params: { source: 'history_locked' } });
    setConsent('accepted');

    expect(allEvents()).toEqual([{ name: 'pricing_viewed', params: { source: 'history_locked' } }]);
  });

  it('같은 이름을 다시 받으면 그 이름은 마지막으로 받은 차례에 보낸다', async () => {
    const { trackView, setConsent } = await loadAnalytics();

    trackView(appView);
    trackView(pricingView);
    trackView({ name: 'page_view', params: { page_location: 'https://example.test/app/?again' } });
    setConsent('accepted');

    expect(allEvents()).toEqual([
      { name: 'pricing_viewed', params: { source: 'nav' } },
      { name: 'page_view', params: { page_location: 'https://example.test/app/?again' } },
    ]);
  });

  it('보류한 이벤트는 한 번 보낸 뒤 비워져 다시 허용해도 되풀이해 보내지 않는다', async () => {
    const { trackView, setConsent } = await loadAnalytics();

    trackView(appView);
    setConsent('accepted');
    setConsent('accepted');

    expect(allEvents()).toHaveLength(1);
  });

  it('보류한 뒤 다른 화면으로 옮겨서 허용하면 앞 화면의 이벤트는 버린다', async () => {
    const { trackView, setConsent } = await loadAnalytics();
    const before = window.location.pathname;

    trackView(appView);
    window.history.pushState({}, '', '/app/ingredients/');
    setConsent('accepted');
    window.history.pushState({}, '', before);

    expect(allEvents()).toEqual([]);
  });

  it('보류한 채 거절하면 버려서 나중에 허용해도 나오지 않는다', async () => {
    const { trackView, setConsent } = await loadAnalytics();

    trackView(appView);
    setConsent('rejected');
    setConsent('accepted');

    expect(allEvents()).toEqual([]);
  });

  it('이미 거절한 브라우저에서는 보류하지 않아 나중에 허용해도 나오지 않는다', async () => {
    seedConsent('rejected');
    const { trackView, setConsent } = await loadAnalytics();

    trackView(appView);
    setConsent('accepted');

    expect(allEvents()).toEqual([]);
  });

  it('이미 허용한 브라우저에서는 바로 한 건 쌓는다', async () => {
    seedConsent('accepted');
    const { trackView } = await loadAnalytics();

    trackView(appView);

    expect(allEvents()).toEqual([{ name: 'page_view', params: { page_location: 'https://example.test/app/' } }]);
  });
});

describe('검색 유입 판정 isSearchReferrer', () => {
  const landing = 'https://menu-wonga.web.app/';

  it('리퍼러가 검색 결과 페이지 호스트나 구글 나라별 도메인이면 참이다', async () => {
    const { isSearchReferrer } = await loadAnalytics();
    const referrers = [
      'https://www.google.com/',
      'https://www.google.co.kr/',
      'https://google.de/',
      'https://www.google.com.au/',
      'https://search.naver.com/search.naver?query=x',
      'https://m.search.naver.com/',
      'https://search.daum.net/',
      'https://www.bing.com/',
      'https://search.yahoo.com/',
      'https://duckduckgo.com/',
    ];

    expect(referrers.map((referrer) => [referrer, isSearchReferrer(referrer, landing)])).toEqual(
      referrers.map((referrer) => [referrer, true]),
    );
  });

  it('리퍼러가 검색 회사의 블로그·카페·뉴스·첫 화면이면 거짓이다', async () => {
    const { isSearchReferrer } = await loadAnalytics();
    const referrers = [
      'https://blog.naver.com/x',
      'https://cafe.naver.com/x',
      'https://cafe.daum.net/x',
      'https://news.google.com/',
      'https://www.naver.com/',
    ];

    expect(referrers.map((referrer) => [referrer, isSearchReferrer(referrer, landing)])).toEqual(
      referrers.map((referrer) => [referrer, false]),
    );
  });

  it('리퍼러가 빈 문자열이거나 주소가 아니면 거짓이다', async () => {
    const { isSearchReferrer } = await loadAnalytics();

    expect([isSearchReferrer('', landing), isSearchReferrer('not a url', landing)]).toEqual([false, false]);
  });

  it('리퍼러가 검색 엔진이 아니면 도메인을 흉내 낸 호스트도 거짓이다', async () => {
    const { isSearchReferrer } = await loadAnalytics();

    expect([
      isSearchReferrer('https://example.com/', landing),
      isSearchReferrer('https://google.com.example.net/', landing),
      isSearchReferrer('https://notgoogle.com/', landing),
    ]).toEqual([false, false, false]);
  });

  it('리퍼러가 http 나 https 가 아닌 주소이면 검색 엔진 호스트여도 거짓이다', async () => {
    const { isSearchReferrer } = await loadAnalytics();

    expect(isSearchReferrer('ftp://www.google.com/', landing)).toBe(false);
  });

  it('소개 화면 주소의 utm_medium 이 cpc 이면 검색 엔진에서 와도 거짓이다', async () => {
    const { isSearchReferrer } = await loadAnalytics();

    expect(isSearchReferrer('https://www.google.com/', `${landing}?utm_medium=cpc`)).toBe(false);
  });

  it('소개 화면 주소의 utm_medium 이 organic 이면 참이다', async () => {
    const { isSearchReferrer } = await loadAnalytics();

    expect(isSearchReferrer('https://www.google.com/', `${landing}?utm_medium=organic`)).toBe(true);
  });

  it('소개 화면 주소를 읽을 수 없으면 utm_medium 이 없는 것으로 보아 참이다', async () => {
    const { isSearchReferrer } = await loadAnalytics();

    expect(isSearchReferrer('https://www.google.com/', 'not a url')).toBe(true);
  });

  it('소개 화면 주소를 주지 않으면 지금 창의 주소에서 utm_medium 을 읽는다', async () => {
    const { isSearchReferrer } = await loadAnalytics();
    const before = `${window.location.pathname}${window.location.search}`;

    window.history.pushState({}, '', '/?utm_medium=cpc');
    const paid = isSearchReferrer('https://www.google.com/');
    window.history.pushState({}, '', before);

    expect([paid, isSearchReferrer('https://www.google.com/')]).toEqual([false, true]);
  });
});

describe('gtag 준비', () => {
  it('측정 ID 가 없으면 허용해도 gtag 함수와 dataLayer 만 만들고 스크립트는 싣지 않는다', async () => {
    seedConsent('accepted');
    const { track } = await loadAnalytics();

    track(saved);

    expect(typeof window.gtag).toBe('function');
    expect(Array.isArray(window.dataLayer)).toBe(true);
    expect(gtagScripts()).toHaveLength(0);
  });

  it('측정 ID 가 있어도 동의 전에는 스크립트를 싣지 않는다', async () => {
    vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'G-TEST123');
    const { track, trackView } = await loadAnalytics();

    track(saved);
    trackView(appView);

    expect(gtagScripts()).toHaveLength(0);
    expect(window.dataLayer).toBeUndefined();
  });

  it('측정 ID 가 있고 허용했으면 page_view 자동 전송을 끈 설정과 스크립트를 한 번만 싣는다', async () => {
    vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'G-TEST123');
    seedConsent('accepted');
    const { track } = await loadAnalytics();

    track(saved);
    track(saved);

    const commands = (window.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>));
    expect(commands.filter((command) => command[0] === 'config')).toEqual([['config', 'G-TEST123', { send_page_view: false }]]);
    expect(gtagScripts().map((script) => script.src)).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-TEST123']);
  });
});
