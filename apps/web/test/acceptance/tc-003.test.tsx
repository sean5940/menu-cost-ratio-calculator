// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { IngredientsScreen } from '../../components/ingredients-screen';
import { MenuCostScreen } from '../../components/menu-cost-screen';
import { eventsOf, pressableOf, queryKey, requireKey, requireRow, rowOf, textOf, typeInto } from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';
import { beans, makeMenu, milk, recipeLine, seedConsent, seedData } from './support/seed';

function expectMenuRow(name: string, cost: string, ratio: string, margin: string): void {
  const row = rowOf('01.menu_row', '01.menu_name', name);
  expect(row, `메뉴 줄 ${name}`).not.toBeNull();
  const scope = row as HTMLElement;
  expect(textOf(queryKey('01.menu_cost', scope))).toBe(cost);
  expect(textOf(queryKey('01.menu_ratio', scope))).toBe(ratio);
  expect(textOf(queryKey('01.menu_margin', scope))).toBe(margin);
}

test('TC-menu-cost-ratio-calculator-003 원두 구매가를 36000원으로 고치면 원두를 쓰는 두 메뉴만 새 값이 된다', async () => {
  seedData({
    ingredients: [beans, milk],
    menus: [
      makeMenu('menu-latte', '카페라테', 4500, [recipeLine(beans, 20, 0), recipeLine(milk, 200, 10)]),
      makeMenu('menu-americano', '아메리카노', 3500, [recipeLine(beans, 20, 0)]),
      makeMenu('menu-warm-milk', '따뜻한 우유', 3000, [recipeLine(milk, 250, 0)]),
    ],
    targetRatio: 30,
  });
  seedConsent();
  const user = userEvent.setup();
  const nav = createFakeNavigator();

  const before = render(<MenuCostScreen navigator={nav} />);
  expectMenuRow('카페라테', '1,156원', '25.7%', '3,344원');
  expectMenuRow('아메리카노', '600원', '17.1%', '2,900원');
  expectMenuRow('따뜻한 우유', '625원', '20.8%', '2,375원');
  before.unmount();

  const ingredients = render(<IngredientsScreen navigator={nav} />);
  const beansRow = requireRow('02.ingredient_row', '02.row_name', '원두');
  await user.click(pressableOf(beansRow) as HTMLElement);
  await typeInto(user, requireKey('02.price_input'), '36000');
  await user.click(requireKey('02.ingredient_save'));

  const updatedRow = requireRow('02.ingredient_row', '02.row_name', '원두');
  expect(textOf(queryKey('02.row_price', updatedRow))).toBe('36,000원');
  expect(textOf(queryKey('02.row_unit_price', updatedRow))).toBe('36원/g');
  expect(textOf(queryKey('02.row_purchase', updatedRow))).toContain('1,000g');

  const updates = eventsOf('price_updated');
  expect(updates).toHaveLength(1);
  expect(updates[0].params).toMatchObject({ method: 'manual', item_count: 1 });
  expect(updates[0].params).toHaveProperty('days_since_first_save');
  const days = updates[0].params.days_since_first_save;
  expect(days === null || typeof days === 'number').toBe(true);
  ingredients.unmount();

  render(<MenuCostScreen navigator={nav} />);
  expectMenuRow('카페라테', '1,276원', '28.4%', '3,224원');
  expectMenuRow('아메리카노', '720원', '20.6%', '2,780원');
  expectMenuRow('따뜻한 우유', '625원', '20.8%', '2,375원');
});
