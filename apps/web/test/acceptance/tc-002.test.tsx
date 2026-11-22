// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import Page from '../../app/app/page';
import {
  chooseOption,
  eventsOf,
  queryAllKeys,
  queryKey,
  requireKey,
  requireNth,
  textOf,
  typeInto,
} from './support/dom';
import { beans, milk, seedConsent, seedData } from './support/seed';

vi.mock('next/navigation', async () => await import('./support/next-navigation'));

test('TC-menu-cost-ratio-calculator-002 레시피를 저장하면 메뉴 줄에 원가 1,156원·원가율 25.7%·마진 3,344원이 보인다', async () => {
  seedData({ ingredients: [beans, milk], targetRatio: 30 });
  seedConsent();
  const user = userEvent.setup();
  // 구현이 usePathname 대신 location 을 읽어도 같은 경로가 나오게 주소를 /app/ 로 둔다.
  window.history.replaceState(null, '', '/app/');

  render(<Page />);
  const views = eventsOf('page_view');
  expect(views).toHaveLength(1);
  expect(String(views[0].params.page_location)).toContain('/app/');

  await user.click(requireKey('01.empty_add_menu'));
  await typeInto(user, requireKey('01.name_input'), '카페라테');
  await typeInto(user, requireKey('01.price_input'), '4500');
  await chooseOption(user, requireNth('01.line_ingredient', 0), '원두');
  await typeInto(user, requireNth('01.line_qty', 0), '20');
  await typeInto(user, requireNth('01.line_loss', 0), '0');
  await user.click(requireKey('01.line_add'));
  await chooseOption(user, requireNth('01.line_ingredient', 1), '우유');
  await typeInto(user, requireNth('01.line_qty', 1), '200');
  await typeInto(user, requireNth('01.line_loss', 1), '10');
  await user.click(requireKey('01.menu_save'));

  const rows = queryAllKeys('01.menu_row');
  expect(rows).toHaveLength(1);
  expect(textOf(queryKey('01.menu_name', rows[0]))).toBe('카페라테');
  expect(textOf(queryKey('01.menu_price', rows[0]))).toBe('4,500원');
  expect(textOf(queryKey('01.menu_cost', rows[0]))).toBe('1,156원');
  expect(textOf(queryKey('01.menu_ratio', rows[0]))).toBe('25.7%');
  expect(textOf(queryKey('01.menu_margin', rows[0]))).toBe('3,344원');
  expect(queryKey('01.over_target')).toBeNull();
  expect(queryKey('01.suggested_price')).toBeNull();

  expect(textOf(queryKey('01.menu_count'))).toBe('메뉴 1 / 10개');
  expect(queryKey('01.menu_save')).toBeNull();

  const saved = eventsOf('menu_saved');
  expect(saved).toHaveLength(1);
  expect(saved[0].params).toEqual({ menu_count: 1, ingredient_count: 2 });
});
