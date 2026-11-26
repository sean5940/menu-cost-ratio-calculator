// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, test } from 'vitest';
import { loadData } from '../lib/store';
import {
  chooseOption,
  eventsOf,
  pressableOf,
  queryAllKeys,
  queryKey,
  requireKey,
  requireNth,
  requireRow,
  textOf,
  typeInto,
  valueOf,
} from '../test/acceptance/support/dom';
import { createFakeNavigator } from '../test/acceptance/support/fake-navigator';
import { beans, makeMenu, milk, recipeLine, seedConsent, seedData } from '../test/acceptance/support/seed';
import { MenuCostScreen } from './menu-cost-screen';

function seedTenMenus(): void {
  const menus = Array.from({ length: 10 }, (_, index) =>
    makeMenu(`menu-${index + 1}`, `메뉴 ${index + 1}`, 3000, [recipeLine(beans, 10, 0)]),
  );
  seedData({ ingredients: [beans], menus });
}

async function fillNewMenu(user: UserEvent): Promise<void> {
  await user.click(requireKey('01.menu_add'));
  await typeInto(user, requireKey('01.name_input'), '녹차라테');
  await typeInto(user, requireKey('01.price_input'), '5000');
  await chooseOption(user, requireNth('01.line_ingredient', 0), '원두');
  await typeInto(user, requireNth('01.line_qty', 0), '15');
  await typeInto(user, requireNth('01.line_loss', 0), '5');
}

describe('메뉴 저장', () => {
  test('메뉴가 10개일 때 새 메뉴를 저장하면 메뉴는 10개 그대로이고 한도 사유로 가격 안내를 연다', async () => {
    seedTenMenus();
    const user = userEvent.setup();
    const nav = createFakeNavigator();
    render(<MenuCostScreen navigator={nav} />);

    await fillNewMenu(user);
    await user.click(requireKey('01.menu_save'));

    expect(nav.push).toHaveBeenCalledTimes(1);
    expect(nav.push).toHaveBeenCalledWith('/pricing/?source=limit_reached');
    expect(loadData().menus).toHaveLength(10);
    expect(textOf(queryKey('01.menu_count'))).toBe('메뉴 10 / 10개');
  });

  test('메뉴가 10개일 때 기존 메뉴의 판매가를 고쳐 저장하면 가격 안내로 가지 않고 그 줄의 판매가가 바뀐다', async () => {
    seedTenMenus();
    const user = userEvent.setup();
    const nav = createFakeNavigator();
    render(<MenuCostScreen navigator={nav} />);

    await user.click(pressableOf(requireRow('01.menu_row', '01.menu_name', '메뉴 3')) as HTMLElement);
    await typeInto(user, requireKey('01.price_input'), '4000');
    await user.click(requireKey('01.menu_save'));

    expect(nav.push).not.toHaveBeenCalled();
    expect(textOf(queryKey('01.menu_price', requireRow('01.menu_row', '01.menu_name', '메뉴 3')))).toBe('4,000원');
    expect(loadData().menus).toHaveLength(10);
  });

  test('이름을 비우고 판매가 0·로스율 91 로 저장을 누르면 세 입력란 아래 오류 문구가 보이고 메뉴는 저장되지 않는다', async () => {
    seedData({ ingredients: [beans] });
    const user = userEvent.setup();
    render(<MenuCostScreen navigator={createFakeNavigator()} />);

    await user.click(requireKey('01.empty_add_menu'));
    await typeInto(user, requireKey('01.price_input'), '0');
    await chooseOption(user, requireNth('01.line_ingredient', 0), '원두');
    await typeInto(user, requireNth('01.line_qty', 0), '20');
    await typeInto(user, requireNth('01.line_loss', 0), '91');
    await user.click(requireKey('01.menu_save'));

    const body = textOf(document.body);
    expect(body).toContain('메뉴 이름을 넣어 주세요.');
    expect(body).toContain('판매가를 1원 이상으로 넣어 주세요.');
    expect(body).toContain('로스율은 0%에서 90% 사이로 넣어 주세요.');
    expect(requireNth('01.line_loss', 0)).toHaveAttribute('aria-invalid', 'true');
    expect(loadData().menus).toHaveLength(0);
  });

  test('사용량과 로스율 칸을 비우고 저장하면 오류 없이 둘 다 0 으로 저장된다', async () => {
    seedData({ ingredients: [beans] });
    const user = userEvent.setup();
    render(<MenuCostScreen navigator={createFakeNavigator()} />);

    await user.click(requireKey('01.empty_add_menu'));
    await typeInto(user, requireKey('01.name_input'), '물');
    await typeInto(user, requireKey('01.price_input'), '1000');
    await chooseOption(user, requireNth('01.line_ingredient', 0), '원두');
    await typeInto(user, requireNth('01.line_qty', 0), '');
    await typeInto(user, requireNth('01.line_loss', 0), '');
    await user.click(requireKey('01.menu_save'));

    expect(loadData().menus.map((menu) => menu.lines)).toEqual([[{ ingredientId: beans.id, qty: 0, lossRate: 0 }]]);
  });
});

describe('초안 복원', () => {
  test('한도에 막힌 뒤 화면을 다시 열면 새 메뉴 편집기가 막히기 전 입력 그대로 열려 있다', async () => {
    seedTenMenus();
    const user = userEvent.setup();
    const nav = createFakeNavigator();
    const first = render(<MenuCostScreen navigator={nav} />);
    await fillNewMenu(user);
    await user.click(requireKey('01.menu_save'));
    first.unmount();

    render(<MenuCostScreen navigator={nav} />);

    expect(valueOf(queryKey('01.name_input'))).toBe('녹차라테');
    expect(valueOf(queryKey('01.price_input'))).toBe('5000');
    expect(valueOf(requireNth('01.line_ingredient', 0))).toBe('원두');
    expect(valueOf(requireNth('01.line_qty', 0))).toBe('15');
    expect(valueOf(requireNth('01.line_loss', 0))).toBe('5');
  });
});

describe('잠금 기능 노출 이벤트', () => {
  function seedOneMenu(): void {
    seedConsent();
    seedData({ ingredients: [beans], menus: [makeMenu('menu-latte', '카페라테', 4500, [recipeLine(beans, 20, 0)])] });
  }

  test('메뉴가 하나 있는 화면에서 새 메뉴를 저장해도 잠금 기능 노출 이벤트는 한 건 그대로다', async () => {
    seedOneMenu();
    const user = userEvent.setup();
    render(<MenuCostScreen navigator={createFakeNavigator()} />);

    await fillNewMenu(user);
    await user.click(requireKey('01.menu_save'));

    expect(loadData().menus).toHaveLength(2);
    expect(eventsOf('locked_feature_viewed').map((event) => event.params)).toEqual([{ menu_count: 1 }]);
  });

  test('메뉴 줄의 편집기를 열었다가 취소로 닫아도 잠금 기능 노출 이벤트는 한 건 그대로다', async () => {
    seedOneMenu();
    const user = userEvent.setup();
    render(<MenuCostScreen navigator={createFakeNavigator()} />);

    await user.click(pressableOf(requireRow('01.menu_row', '01.menu_name', '카페라테')) as HTMLElement);
    await user.click(requireKey('01.menu_cancel'));

    expect(queryKey('01.name_input')).toBeNull();
    expect(eventsOf('locked_feature_viewed')).toHaveLength(1);
  });

  test('메뉴가 없는 화면에서 첫 메뉴를 저장하면 잠금 기능 노출 이벤트가 메뉴 수 1 로 한 건 나간다', async () => {
    seedConsent();
    seedData({ ingredients: [beans] });
    const user = userEvent.setup();
    render(<MenuCostScreen navigator={createFakeNavigator()} />);
    expect(eventsOf('locked_feature_viewed')).toHaveLength(0);

    await user.click(requireKey('01.empty_add_menu'));
    await typeInto(user, requireKey('01.name_input'), '아메리카노');
    await typeInto(user, requireKey('01.price_input'), '3500');
    await chooseOption(user, requireNth('01.line_ingredient', 0), '원두');
    await typeInto(user, requireNth('01.line_qty', 0), '20');
    await user.click(requireKey('01.menu_save'));

    expect(eventsOf('locked_feature_viewed').map((event) => event.params)).toEqual([{ menu_count: 1 }]);
  });

  test('화면을 닫았다가 다시 열면 잠금 기능 노출 이벤트가 한 건 더 나간다', () => {
    seedOneMenu();
    const nav = createFakeNavigator();
    render(<MenuCostScreen navigator={nav} />).unmount();

    render(<MenuCostScreen navigator={nav} />);

    expect(eventsOf('locked_feature_viewed')).toHaveLength(2);
  });
});

describe('목표 원가율', () => {
  function seedOverTargetMenu(): void {
    // 원두 50g 은 1,500원이라 4,500원 메뉴의 원가율이 33.3% 다.
    seedData({
      ingredients: [beans, milk],
      menus: [makeMenu('menu-vanilla', '바닐라라테', 4500, [recipeLine(beans, 50, 0)])],
      targetRatio: 30,
    });
  }

  test('목표 원가율에 0 을 넣으면 오류 문구가 보이고 목표 초과 띠는 앞 값 30% 로 남는다', async () => {
    seedOverTargetMenu();
    const user = userEvent.setup();
    render(<MenuCostScreen navigator={createFakeNavigator()} />);

    await typeInto(user, requireKey('01.target_ratio'), '0');

    expect(textOf(document.body)).toContain('목표 원가율은 1%에서 99% 사이로 넣어 주세요.');
    const row = requireRow('01.menu_row', '01.menu_name', '바닐라라테');
    expect(textOf(row)).toContain('목표 30%에 맞춘 판매가');
    expect(loadData().targetRatio).toBe(30);
  });

  test('목표를 넘는 메뉴 줄에 증분 1 Key 아홉이 하나씩 달리고 각 값이 보인다', () => {
    seedOverTargetMenu();
    render(<MenuCostScreen navigator={createFakeNavigator()} />);

    const row = requireRow('01.menu_row', '01.menu_name', '바닐라라테');
    const shownIn = (short: string): string[] => queryAllKeys(short, row).map(textOf);
    expect(row.getAttribute('data-ux-key')).toBe('ux.menu_cost_ratio_calculator.01.menu_row');
    expect(shownIn('01.menu_toggle')).toHaveLength(1);
    expect({
      name: shownIn('01.menu_name'),
      price: shownIn('01.menu_price'),
      ratio: shownIn('01.menu_ratio'),
      overTarget: shownIn('01.over_target'),
      cost: shownIn('01.menu_cost'),
      margin: shownIn('01.menu_margin'),
    }).toEqual({
      name: ['바닐라라테'],
      price: ['4,500원'],
      ratio: ['33.3%'],
      overTarget: ['목표 초과'],
      cost: ['1,500원'],
      margin: ['3,000원'],
    });
    expect(shownIn('01.suggested_price')).toHaveLength(1);
  });

  test('목표 원가율을 50 으로 바꾸면 그 줄의 목표 초과 배지와 맞춤 판매가가 사라진다', async () => {
    seedOverTargetMenu();
    const user = userEvent.setup();
    render(<MenuCostScreen navigator={createFakeNavigator()} />);
    expect(queryKey('01.over_target')).not.toBeNull();

    await typeInto(user, requireKey('01.target_ratio'), '50');

    expect(queryKey('01.over_target')).toBeNull();
    expect(queryKey('01.suggested_price')).toBeNull();
  });
});
