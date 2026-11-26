// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { MenuCostScreen } from '../../components/menu-cost-screen';
import { PricingScreen } from '../../components/pricing-screen';
import { allEvents, eventsOf, queryKey, requireKey, textOf } from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';
import { clearDataLayer } from './support/i2-dom';
import { parseSourceSafely, requireI3 } from './support/i3-dom';
import { beans, makeMenu, recipeLine, seedConsent, seedData } from './support/seed';

const CASES = {
  history: {
    href: '/pricing/?source=history_locked',
    source: 'history_locked',
    notice: '단가 변동 이력은 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.',
  },
  print: {
    href: '/pricing/?source=print_locked',
    source: 'print_locked',
    notice: '인쇄용 원가표는 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.',
  },
} as const;

const FLOW_EVENTS = ['locked_feature_clicked', 'pricing_viewed', 'locked_pricing_viewed'];

// 메뉴 원가 화면에서 잠금 버튼을 누르고, 받은 주소의 source 로 가격 안내를 띄워 본다.
async function openFrom(feature: 'history' | 'print'): Promise<void> {
  const expected = CASES[feature];
  const user = userEvent.setup();
  const nav = createFakeNavigator();

  const menuScreen = render(<MenuCostScreen navigator={nav} />);
  const lockedButton = requireI3(`02.locked_${feature}`);
  expect(lockedButton.getAttribute('href')).toBe(expected.href);
  await user.click(lockedButton);
  expect(nav.push).toHaveBeenCalledTimes(1);
  expect(nav.push).toHaveBeenCalledWith(expected.href);
  const clicked = eventsOf('locked_feature_clicked');
  expect(clicked).toHaveLength(1);
  expect(clicked[0].params).toEqual({ feature });

  const pushed = nav.push.mock.calls[0][0];
  const source = parseSourceSafely(new URL(pushed, 'http://localhost').searchParams.get('source'));
  expect(source).toBe(expected.source);
  menuScreen.unmount();

  const pricing = render(<PricingScreen source={source} navigator={nav} />);
  expect(textOf(queryKey('03.price_monthly'))).toContain('3,900원');
  expect(textOf(queryKey('03.price_yearly'))).toContain('39,000원');
  requireKey('03.email_input');
  expect(textOf(queryKey('03.preregister_submit'))).toBe('출시 알림 받기');
  expect(textOf(requireI3('03.locked_notice'))).toBe(expected.notice);
  expect(queryKey('03.limit_notice')).toBeNull();

  const pricingViewed = eventsOf('pricing_viewed');
  expect(pricingViewed).toHaveLength(1);
  expect(pricingViewed[0].params).toEqual({ source: expected.source });
  const lockedViewed = eventsOf('locked_pricing_viewed');
  expect(lockedViewed).toHaveLength(1);
  expect(lockedViewed[0].params).toEqual({ source: expected.source });
  expect(allEvents().map((event) => event.name).filter((name) => FLOW_EVENTS.includes(name))).toEqual(FLOW_EVENTS);
  pricing.unmount();
}

test('TC-menu-cost-ratio-calculator-i3-002 잠금 버튼을 누르면 그 버튼의 feature 가 나가고 같은 source 로 가격 안내가 열려 월 3,900원·연 39,000원과 사전 등록 폼이 보인다', async () => {
  seedConsent();
  seedData({
    ingredients: [beans],
    menus: [makeMenu('menu-americano', '아메리카노', 3500, [recipeLine(beans, 20, 0)])],
    targetRatio: 30,
  });

  await openFrom('history');

  clearDataLayer();
  await openFrom('print');
});
