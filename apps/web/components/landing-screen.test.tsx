// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test } from 'vitest';
import { allEvents, eventsOf } from '../test/acceptance/support/dom';
import { createFakeNavigator } from '../test/acceptance/support/fake-navigator';
import { queryAllI2, requireI2 } from '../test/acceptance/support/i2-dom';
import { beans, makeMenu, milk, recipeLine, seedConsent, seedData } from '../test/acceptance/support/seed';
import { LandingScreen } from './landing-screen';

describe('소개 화면을 그리면', () => {
  test('동의한 방문자가 리퍼러 없이 열면 landing_viewed 한 건만 나가고 page_view 는 나가지 않는다', () => {
    seedConsent();
    render(<LandingScreen navigator={createFakeNavigator()} referrer="" />);
    expect(allEvents().map((event) => event.name)).toEqual(['landing_viewed']);
    expect(eventsOf('page_view')).toHaveLength(0);
  });

  test('동의한 방문자가 검색 결과에서 오면 landing_viewed 바로 뒤에 landing_search_viewed 가 한 건 나간다', () => {
    seedConsent();
    render(<LandingScreen navigator={createFakeNavigator()} referrer="https://search.daum.net/search?q=원가율" />);
    expect(allEvents().map((event) => event.name)).toEqual(['landing_viewed', 'landing_search_viewed']);
  });

  test('저장된 메뉴가 있어도 메뉴가 없을 때와 같은 내용을 그리고 다른 화면으로 넘기지 않는다', () => {
    const emptyNav = createFakeNavigator();
    const { container: emptyContainer } = render(<LandingScreen navigator={emptyNav} referrer="" />);
    const withoutMenus = emptyContainer.innerHTML;
    cleanup();

    seedData({
      ingredients: [beans, milk],
      menus: [makeMenu('menu-latte', '카페라테', 4500, [recipeLine(beans, 20), recipeLine(milk, 200, 10)])],
    });
    const savedNav = createFakeNavigator();
    const { container: savedContainer } = render(<LandingScreen navigator={savedNav} referrer="" />);
    expect(savedContainer.innerHTML).toBe(withoutMenus);
    expect(savedNav.push).not.toHaveBeenCalled();
  });
});

describe('계산 시작을 누르면', () => {
  test('맨 위 계산 시작을 누르면 position top 클릭이 한 건 나가고 메뉴 원가 화면으로 간다', async () => {
    seedConsent();
    const user = userEvent.setup();
    const nav = createFakeNavigator();
    render(<LandingScreen navigator={nav} referrer="" />);
    await user.click(requireI2('01.cta_top'));
    expect(eventsOf('landing_cta_clicked').map((event) => event.params)).toEqual([{ position: 'top' }]);
    expect(nav.push.mock.calls).toEqual([['/app/']]);
  });

  test('맨 아래 계산 시작을 누르면 position bottom 클릭이 한 건 나가고 메뉴 원가 화면으로 간다', async () => {
    seedConsent();
    const user = userEvent.setup();
    const nav = createFakeNavigator();
    render(<LandingScreen navigator={nav} referrer="" />);
    await user.click(requireI2('01.cta_bottom'));
    expect(eventsOf('landing_cta_clicked').map((event) => event.params)).toEqual([{ position: 'bottom' }]);
    expect(nav.push.mock.calls).toEqual([['/app/']]);
  });

  test('동의 값이 없을 때 계산 시작을 누르면 클릭은 나가지 않고 메뉴 원가 화면으로는 간다', async () => {
    const user = userEvent.setup();
    const nav = createFakeNavigator();
    render(<LandingScreen navigator={nav} referrer="" />);
    await user.click(requireI2('01.cta_top'));
    expect(eventsOf('landing_cta_clicked')).toHaveLength(0);
    expect(nav.push.mock.calls).toEqual([['/app/']]);
  });

  test('Ctrl 키를 누른 채 계산 시작을 누르면 앱 안에서 이동하지 않는다', async () => {
    seedConsent();
    const user = userEvent.setup();
    const nav = createFakeNavigator();
    render(<LandingScreen navigator={nav} referrer="" />);
    await user.keyboard('{Control>}');
    await user.click(requireI2('01.cta_top'));
    await user.keyboard('{/Control}');
    expect(nav.push).not.toHaveBeenCalled();
  });
});

describe('바닥 링크', () => {
  test('소개 화면 바닥에 개인정보 처리방침과 운영자 정보 링크가 하나씩 있고 각자의 주소로 간다', () => {
    render(<LandingScreen navigator={createFakeNavigator()} referrer="" />);
    expect(queryAllI2('01.privacy_link').map((link) => link.getAttribute('href'))).toEqual(['/privacy/']);
    expect(queryAllI2('01.operator_link').map((link) => link.getAttribute('href'))).toEqual(['/operator/']);
  });
});
