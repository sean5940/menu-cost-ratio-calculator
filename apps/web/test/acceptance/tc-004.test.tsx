// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { IngredientsScreen } from '../../components/ingredients-screen';
import { loadData } from '../../lib/store';
import {
  chooseOption,
  eventsOf,
  pasteInto,
  queryAllKeys,
  queryKey,
  requireKey,
  requireRow,
  textOf,
  valueOf,
} from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';
import { beans, milk, seedConsent, seedData } from './support/seed';

function cell(ingredientName: string, key: string): string {
  return textOf(queryKey(key, requireRow('02.ingredient_row', '02.row_name', ingredientName)));
}

test('TC-menu-cost-ratio-calculator-004 붙여 넣은 세 줄은 미리보기를 거쳐 적용할 때만 원두·우유 구매가를 바꾼다', async () => {
  seedData({ ingredients: [beans, milk] });
  seedConsent();
  const user = userEvent.setup();

  render(<IngredientsScreen navigator={createFakeNavigator()} />);
  await pasteInto(user, requireKey('02.paste_input'), '원두\t36000\n우유\t2700\n설탕\t5000');
  expect(valueOf(queryKey('02.item_column'))).toBe('1열');
  expect(valueOf(queryKey('02.amount_column'))).toBe('2열');
  await chooseOption(user, requireKey('02.item_column'), '1열');
  await chooseOption(user, requireKey('02.amount_column'), '2열');

  const previews = queryAllKeys('02.preview_row');
  expect(previews).toHaveLength(3);
  expect(textOf(queryKey('02.preview_before', previews[0]))).toBe('30,000원');
  expect(textOf(queryKey('02.preview_after', previews[0]))).toBe('36,000원');
  expect(textOf(queryKey('02.preview_before', previews[1]))).toBe('2,500원');
  expect(textOf(queryKey('02.preview_after', previews[1]))).toBe('2,700원');
  expect(textOf(queryKey('02.preview_nomatch', previews[2]))).toBe('맞는 재료 없음');
  expect(queryKey('02.preview_pick', previews[2])).not.toBeNull();
  expect(queryKey('02.preview_skip', previews[2])).not.toBeNull();

  expect(cell('원두', '02.row_price')).toBe('30,000원');
  expect(cell('우유', '02.row_price')).toBe('2,500원');
  expect(loadData().ingredients.map((ingredient) => ingredient.purchasePrice)).toEqual([30000, 2500]);

  await user.click(requireKey('02.paste_apply'));
  expect(cell('원두', '02.row_price')).toBe('36,000원');
  expect(cell('원두', '02.row_unit_price')).toBe('36원/g');
  expect(cell('우유', '02.row_price')).toBe('2,700원');
  expect(cell('우유', '02.row_unit_price')).toBe('2.7원/ml');
  expect(cell('원두', '02.row_purchase')).toContain('1,000g');
  expect(cell('우유', '02.row_purchase')).toContain('1,000ml');
  expect(queryAllKeys('02.ingredient_row')).toHaveLength(2);
  expect(loadData().ingredients).toHaveLength(2);

  const updates = eventsOf('price_updated');
  expect(updates).toHaveLength(1);
  expect(updates[0].params).toMatchObject({ method: 'paste', item_count: 2 });
});
