// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { ConsentBanner } from '../../components/consent-banner';
import { LandingScreen } from '../../components/landing-screen';
import { allEvents, consentButton, eventsOf, resetBrowserState, textOf } from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';
import { requireI2 } from './support/i2-dom';
import { seedConsent } from './support/seed';

const SEARCH_REFERRER = 'https://search.naver.com/search.naver?query=원가율+계산기';

// 소개 화면 이벤트 둘만 이름으로 골라 나온 순서대로 돌려준다.
function landingEventNames(): string[] {
  return allEvents()
    .map((event) => event.name)
    .filter((name) => name === 'landing_viewed' || name === 'landing_search_viewed');
}

test('TC-menu-cost-ratio-calculator-i2-009 소개 화면이 그려지면 landing_viewed 가 한 번 나가고 검색에서 왔으면 landing_search_viewed 가 뒤따르며 동의 전에는 아무것도 나가지 않는다', async () => {
  const user = userEvent.setup();
  const nav = createFakeNavigator();

  // (가) 동의 accepted, 리퍼러 없음
  resetBrowserState();
  seedConsent();
  const direct = render(<LandingScreen navigator={nav} referrer="" />);
  expect(textOf(requireI2('01.headline'))).toBe('카페·식당 메뉴 원가율 계산기');
  const directViewed = eventsOf('landing_viewed');
  expect(directViewed).toHaveLength(1);
  expect(directViewed[0].params).toEqual({});
  expect(eventsOf('landing_search_viewed')).toHaveLength(0);
  expect(eventsOf('page_view')).toHaveLength(0);
  direct.unmount();

  // (나) 동의 accepted, 구글 검색에서 옴
  resetBrowserState();
  seedConsent();
  const searched = render(<LandingScreen navigator={nav} referrer="https://www.google.com/" />);
  expect(landingEventNames()).toEqual(['landing_viewed', 'landing_search_viewed']);
  const searchViewed = eventsOf('landing_search_viewed');
  expect(searchViewed[0].params).toEqual({});
  expect(JSON.stringify(searchViewed[0].params)).not.toContain('google');
  searched.unmount();

  // (다) 동의 값 없음, 네이버 검색에서 옴, 통계 허용
  resetBrowserState();
  const accepted = render(
    <>
      <LandingScreen navigator={nav} referrer={SEARCH_REFERRER} />
      <ConsentBanner />
    </>,
  );
  expect(allEvents()).toHaveLength(0);
  await user.click(consentButton('accept'));
  expect(landingEventNames()).toEqual(['landing_viewed', 'landing_search_viewed']);
  accepted.unmount();

  // (라) 동의 값 없음, 네이버 검색에서 옴, 허용 안 함
  resetBrowserState();
  render(
    <>
      <LandingScreen navigator={nav} referrer={SEARCH_REFERRER} />
      <ConsentBanner />
    </>,
  );
  await user.click(consentButton('reject'));
  expect(allEvents()).toHaveLength(0);
});
