// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { MenuCostScreen } from '../../components/menu-cost-screen';
import { queryKey, requireRow, textOf } from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';
import { beans, makeMenu, milk, recipeLine, seedData } from './support/seed';

test('TC-menu-cost-ratio-calculator-005 목표 30% 를 넘은 메뉴 줄에만 「목표 초과」 와 맞춤 판매가 5,000원이 보인다', () => {
  seedData({
    ingredients: [beans, milk],
    menus: [
      makeMenu('menu-vanilla', '바닐라라테', 4500, [recipeLine(beans, 50, 0)]),
      makeMenu('menu-latte', '카페라테', 4500, [recipeLine(beans, 20, 0), recipeLine(milk, 200, 10)]),
      makeMenu('menu-strong', '진한 라테', 4500, [recipeLine(beans, 45, 0)]),
    ],
    targetRatio: 30,
  });

  render(<MenuCostScreen navigator={createFakeNavigator()} />);

  const vanilla = requireRow('01.menu_row', '01.menu_name', '바닐라라테');
  expect(textOf(queryKey('01.menu_ratio', vanilla))).toBe('33.3%');
  expect(textOf(queryKey('01.over_target', vanilla))).toBe('목표 초과');
  expect(textOf(vanilla)).toContain('목표 30%에 맞춘 판매가');
  expect(textOf(queryKey('01.suggested_price', vanilla))).toBe('5,000원');

  const latte = requireRow('01.menu_row', '01.menu_name', '카페라테');
  expect(textOf(queryKey('01.menu_ratio', latte))).toBe('25.7%');
  expect(queryKey('01.over_target', latte)).toBeNull();
  expect(queryKey('01.suggested_price', latte)).toBeNull();

  const strong = requireRow('01.menu_row', '01.menu_name', '진한 라테');
  expect(textOf(queryKey('01.menu_ratio', strong))).toBe('30.0%');
  expect(queryKey('01.over_target', strong)).toBeNull();
  expect(queryKey('01.suggested_price', strong)).toBeNull();
});
