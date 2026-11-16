// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { MenuCostScreen } from '../../components/menu-cost-screen';
import { PricingScreen } from '../../components/pricing-screen';
import { loadData } from '../../lib/store';
import {
  chooseOption,
  eventsOf,
  queryKey,
  requireKey,
  requireNth,
  textOf,
  typeInto,
  valueOf,
} from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';
import { beans, makeMenu, recipeLine, seedConsent, seedData } from './support/seed';

test('TC-menu-cost-ratio-calculator-006 11번째 메뉴는 저장되지 않고 가격 안내로 가며 돌아오면 입력이 남는다', async () => {
  const menus = Array.from({ length: 10 }, (_, index) =>
    makeMenu(`menu-${index + 1}`, `메뉴 ${index + 1}`, 3000, [recipeLine(beans, 10, 0)]),
  );
  seedData({ ingredients: [beans], menus });
  seedConsent();
  const user = userEvent.setup();
  const nav = createFakeNavigator();

  const menuScreen = render(<MenuCostScreen navigator={nav} />);
  await user.click(requireKey('01.menu_add'));
  await typeInto(user, requireKey('01.name_input'), '녹차라테');
  await typeInto(user, requireKey('01.price_input'), '5000');
  await chooseOption(user, requireNth('01.line_ingredient', 0), '원두');
  await typeInto(user, requireNth('01.line_qty', 0), '15');
  await typeInto(user, requireNth('01.line_loss', 0), '5');
  await user.click(requireKey('01.menu_save'));

  expect(loadData().menus).toHaveLength(10);
  expect(textOf(queryKey('01.menu_count'))).toBe('메뉴 10 / 10개');
  expect(nav.push).toHaveBeenCalledTimes(1);
  expect(nav.push).toHaveBeenCalledWith('/pricing/?source=limit_reached');

  const limitEvents = eventsOf('menu_limit_reached');
  expect(limitEvents).toHaveLength(1);
  expect(limitEvents[0].params).toEqual({ menu_count: 10 });
  expect(eventsOf('menu_saved')).toHaveLength(0);
  menuScreen.unmount();

  const pricing = render(<PricingScreen source="limit_reached" navigator={nav} />);
  requireKey('03.limit_notice');
  const viewed = eventsOf('pricing_viewed');
  expect(viewed).toHaveLength(1);
  expect(viewed[0].params).toEqual({ source: 'limit_reached' });
  await user.click(requireKey('03.close'));
  expect(nav.back).toHaveBeenCalledTimes(1);
  pricing.unmount();

  render(<MenuCostScreen navigator={nav} />);
  expect(valueOf(queryKey('01.name_input'))).toBe('녹차라테');
  expect(valueOf(queryKey('01.price_input'))).toBe('5000');
  expect(valueOf(requireNth('01.line_ingredient', 0))).toBe('원두');
  expect(valueOf(requireNth('01.line_qty', 0))).toBe('15');
  expect(valueOf(requireNth('01.line_loss', 0))).toBe('5');
});
