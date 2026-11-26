// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { MenuCostScreen } from '../../components/menu-cost-screen';
import { eventsOf, queryAllKeys, resetBrowserState, textOf } from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';
import { queryAllI2 } from './support/i2-dom';
import { beans, makeMenu, milk, recipeLine, seedConsent, seedData } from './support/seed';

test('TC-menu-cost-ratio-calculator-i2-003 저장된 메뉴가 있을 때만 잠금 버튼 둘이 자물쇠·「유료 예정」 과 함께 보이고 노출 이벤트가 menu_count 로 한 번 나간다', () => {
  const nav = createFakeNavigator();

  // (가) 메뉴 둘
  seedConsent();
  seedData({
    ingredients: [beans, milk],
    menus: [
      makeMenu('menu-latte', '카페라테', 4500, [recipeLine(beans, 20, 0), recipeLine(milk, 200, 10)]),
      makeMenu('menu-americano', '아메리카노', 3500, [recipeLine(beans, 20, 0)]),
    ],
    targetRatio: 30,
  });
  const withMenus = render(<MenuCostScreen navigator={nav} />);

  const groups = queryAllI2('02.locked_group');
  expect(groups).toHaveLength(1);
  const group = groups[0];
  expect(group.getAttribute('aria-label')).toBe('유료 예정 기능');

  const historyButtons = queryAllI2('02.locked_history', group);
  const printButtons = queryAllI2('02.locked_print', group);
  expect(historyButtons).toHaveLength(1);
  expect(printButtons).toHaveLength(1);

  const labels = queryAllI2('02.locked_label', group);
  expect(labels).toHaveLength(2);
  expect(textOf(labels[0])).toBe('단가 변동 이력');
  expect(textOf(labels[1])).toBe('인쇄용 원가표');

  for (const button of [historyButtons[0], printButtons[0]]) {
    const badges = queryAllI2('02.locked_badge', button);
    expect(badges).toHaveLength(1);
    expect(textOf(badges[0])).toBe('유료 예정');
    expect(button.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(1);
  }

  const notes = queryAllI2('02.locked_note');
  expect(notes).toHaveLength(1);
  expect(textOf(notes[0])).toBe('아직 준비 중인 기능입니다. 누르면 가격과 출시 알림 신청을 봅니다.');

  expect(queryAllKeys('01.menu_row')).toHaveLength(2);
  expect(queryAllI2('02.locked_history')).toHaveLength(1);

  const viewed = eventsOf('locked_feature_viewed');
  expect(viewed).toHaveLength(1);
  expect(viewed[0].params).toEqual({ menu_count: 2 });
  withMenus.unmount();

  // (나) 메뉴 없음
  resetBrowserState();
  seedConsent();
  seedData({ ingredients: [beans, milk], menus: [], targetRatio: 30 });
  render(<MenuCostScreen navigator={nav} />);

  expect(queryAllI2('02.locked_group')).toHaveLength(0);
  expect(queryAllI2('02.locked_history')).toHaveLength(0);
  expect(queryAllI2('02.locked_print')).toHaveLength(0);
  expect(eventsOf('locked_feature_viewed')).toHaveLength(0);
});
