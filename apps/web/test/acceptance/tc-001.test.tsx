// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { IngredientsScreen } from '../../components/ingredients-screen';
import { MenuCostScreen } from '../../components/menu-cost-screen';
import { loadData } from '../../lib/store';
import { isDisabled, queryAllKeys, queryKey, requireKey, textOf, typeInto } from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';

function expectBeansRow(): void {
  const rows = queryAllKeys('02.ingredient_row');
  expect(rows).toHaveLength(1);
  expect(textOf(queryKey('02.row_name', rows[0]))).toBe('원두');
  expect(textOf(queryKey('02.row_purchase', rows[0]))).toContain('1,000g');
  expect(textOf(queryKey('02.row_price', rows[0]))).toBe('30,000원');
  expect(textOf(queryKey('02.row_unit_price', rows[0]))).toBe('30원/g');
}

test('TC-menu-cost-ratio-calculator-001 빈 메뉴 원가에서 재료 단가표로 가 재료를 저장하면 단위당 단가가 보이고 다시 열어도 남는다', async () => {
  const user = userEvent.setup();
  const nav = createFakeNavigator();

  const menuScreen = render(<MenuCostScreen navigator={nav} />);
  expect(textOf(document.body)).toContain('메뉴 원가율을 계산해 보세요');
  expect(isDisabled(queryKey('01.empty_add_menu'))).toBe(true);
  expect(textOf(document.body)).toContain('재료를 하나 넣으면 열립니다.');
  await user.click(requireKey('01.empty_add_ingredient'));
  expect(nav.push).toHaveBeenCalledTimes(1);
  expect(nav.push).toHaveBeenCalledWith('/app/ingredients/');
  menuScreen.unmount();

  const firstVisit = render(<IngredientsScreen navigator={nav} />);
  await typeInto(user, requireKey('02.name_input'), '원두');
  await typeInto(user, requireKey('02.qty_input'), '1000');
  await user.click(requireKey('02.unit_g'));
  await typeInto(user, requireKey('02.price_input'), '30000');
  await user.click(requireKey('02.ingredient_save'));
  expectBeansRow();
  firstVisit.unmount();

  render(<IngredientsScreen navigator={nav} />);
  expectBeansRow();
  expect(loadData().ingredients).toHaveLength(1);
});
