// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test } from 'vitest';
import { loadData } from '../lib/store';
import {
  chooseOption,
  eventsOf,
  isDisabled,
  pasteInto,
  pressableOf,
  queryAllKeys,
  queryKey,
  requireKey,
  requireRow,
  textOf,
  typeInto,
} from '../test/acceptance/support/dom';
import { createFakeNavigator } from '../test/acceptance/support/fake-navigator';
import { beans, makeMenu, milk, recipeLine, seedConsent, seedData } from '../test/acceptance/support/seed';
import { IngredientsScreen } from './ingredients-screen';

function renderScreen(): void {
  render(<IngredientsScreen navigator={createFakeNavigator()} />);
}

async function openRow(user: ReturnType<typeof userEvent.setup>, name: string): Promise<void> {
  await user.click(pressableOf(requireRow('02.ingredient_row', '02.row_name', name)) as HTMLElement);
}

describe('재료 입력 묶음', () => {
  test('빈 입력으로 재료 저장을 누르면 세 입력란 아래에 오류 문구가 보이고 재료가 생기지 않는다', async () => {
    const user = userEvent.setup();
    renderScreen();

    await user.click(requireKey('02.ingredient_save'));

    expect(textOf(document.body)).toContain('재료 이름을 넣어 주세요.');
    expect(textOf(document.body)).toContain('구매량을 0보다 크게 넣어 주세요.');
    expect(textOf(document.body)).toContain('구매가를 0보다 크게 넣어 주세요.');
    expect(requireKey('02.name_input')).toHaveAttribute('aria-invalid', 'true');
    expect(loadData().ingredients).toHaveLength(0);
  });

  test('이름만 넣고 재료 저장을 누르면 구매량 입력란으로 포커스가 옮겨 간다', async () => {
    const user = userEvent.setup();
    renderScreen();

    await typeInto(user, requireKey('02.name_input'), '원두');
    await user.click(requireKey('02.ingredient_save'));

    expect(requireKey('02.qty_input')).toHaveFocus();
  });

  test('펼친 재료의 이름만 바꿔 저장하면 구매가 변경 이벤트를 보내지 않는다', async () => {
    seedData({ ingredients: [beans, milk] });
    seedConsent();
    const user = userEvent.setup();
    renderScreen();

    await openRow(user, '원두');
    await typeInto(user, requireKey('02.name_input'), '에스프레소 원두');
    await user.click(requireKey('02.ingredient_save'));

    expect(loadData().ingredients[0].name).toBe('에스프레소 원두');
    expect(eventsOf('price_updated')).toHaveLength(0);
  });
});

describe('재료 삭제 확인', () => {
  function seedBeansInTwoMenus(): void {
    seedData({
      ingredients: [beans, milk],
      menus: [
        makeMenu('menu-latte', '카페라테', 4500, [recipeLine(beans, 20, 0), recipeLine(milk, 200, 10)]),
        makeMenu('menu-americano', '아메리카노', 3500, [recipeLine(beans, 20, 0)]),
      ],
    });
  }

  test('쓰는 메뉴가 있는 재료에서 재료 삭제를 누르면 그 메뉴 이름을 보이고 재료는 아직 남는다', async () => {
    seedBeansInTwoMenus();
    const user = userEvent.setup();
    renderScreen();

    await openRow(user, '원두');
    await user.click(screen.getByRole('button', { name: '재료 삭제' }));

    expect(textOf(document.body)).toContain('이 재료를 쓰는 메뉴: 카페라테, 아메리카노');
    expect(loadData().ingredients.map((item) => item.name)).toEqual(['원두', '우유']);
  });

  test('그래도 삭제를 누르면 재료와 그 재료의 레시피 줄만 빠지고 메뉴는 남는다', async () => {
    seedBeansInTwoMenus();
    const user = userEvent.setup();
    renderScreen();

    await openRow(user, '원두');
    await user.click(screen.getByRole('button', { name: '재료 삭제' }));
    await user.click(screen.getByRole('button', { name: '그래도 삭제' }));

    const data = loadData();
    expect(data.ingredients.map((item) => item.name)).toEqual(['우유']);
    expect(data.menus.map((menu) => [menu.name, menu.lines.map((line) => line.ingredientId)])).toEqual([
      ['카페라테', ['ing-milk']],
      ['아메리카노', []],
    ]);
  });

  test('삭제 취소를 누르면 확인 안내가 닫히고 재료가 남는다', async () => {
    seedBeansInTwoMenus();
    const user = userEvent.setup();
    renderScreen();

    await openRow(user, '원두');
    await user.click(screen.getByRole('button', { name: '재료 삭제' }));
    await user.click(screen.getByRole('button', { name: '삭제 취소' }));

    expect(textOf(document.body)).not.toContain('이 재료를 쓰는 메뉴');
    expect(loadData().ingredients.map((item) => item.name)).toEqual(['원두', '우유']);
  });

  test('쓰는 메뉴가 없는 재료는 재료 삭제를 누르면 확인 없이 바로 사라진다', async () => {
    seedData({ ingredients: [beans, milk] });
    const user = userEvent.setup();
    renderScreen();

    await openRow(user, '우유');
    await user.click(screen.getByRole('button', { name: '재료 삭제' }));

    expect(queryAllKeys('02.ingredient_row').map((row) => textOf(queryKey('02.row_name', row)))).toEqual(['원두']);
    expect(loadData().ingredients.map((item) => item.name)).toEqual(['원두']);
  });
});

describe('거래명세서 붙여넣기', () => {
  test('맞는 재료가 없는 줄에서 재료를 고르면 그 줄에 지금 구매가와 바뀔 값이 보인다', async () => {
    seedData({ ingredients: [beans, milk] });
    const user = userEvent.setup();
    renderScreen();

    await pasteInto(user, requireKey('02.paste_input'), '설탕\t5000');
    await chooseOption(user, requireKey('02.preview_pick'), '우유');

    const row = requireKey('02.preview_row');
    expect(queryKey('02.preview_nomatch', row)).toBeNull();
    expect(textOf(queryKey('02.preview_before', row))).toBe('2,500원');
    expect(textOf(queryKey('02.preview_after', row))).toBe('5,000원');
  });

  test('건너뛰기를 누르면 그 줄에서 맞는 재료 없음 배지와 재료 고르기가 사라진다', async () => {
    seedData({ ingredients: [beans, milk] });
    const user = userEvent.setup();
    renderScreen();

    await pasteInto(user, requireKey('02.paste_input'), '원두\t36000\n설탕\t5000');
    const sugar = queryAllKeys('02.preview_row')[1];
    await user.click(requireKey('02.preview_skip', sugar));

    const rows = queryAllKeys('02.preview_row');
    expect(textOf(queryKey('02.preview_item', rows[1]))).toBe('설탕');
    expect(queryKey('02.preview_nomatch', rows[1])).toBeNull();
    expect(queryKey('02.preview_pick', rows[1])).toBeNull();
  });

  test('맞는 재료가 없는 줄만 붙여 넣으면 단가 적용이 비활성이고 재료를 고르면 활성이 된다', async () => {
    seedData({ ingredients: [beans, milk] });
    const user = userEvent.setup();
    renderScreen();

    await pasteInto(user, requireKey('02.paste_input'), '설탕\t5000');
    expect(isDisabled(requireKey('02.paste_apply'))).toBe(true);

    await chooseOption(user, requireKey('02.preview_pick'), '우유');
    expect(isDisabled(requireKey('02.paste_apply'))).toBe(false);
  });
});
