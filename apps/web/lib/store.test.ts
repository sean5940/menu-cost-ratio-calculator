import { describe, expect, it } from 'vitest';
import type { Ingredient, Menu } from './calc';
import {
  DEFAULT_TARGET_RATIO,
  FREE_MENU_LIMIT,
  STORAGE_KEY,
  deleteIngredient,
  emptyData,
  loadData,
  countPriceChanges,
  daysSinceFirstSave,
  menusUsing,
  saveData,
  saveIngredient,
  saveMenu,
  setTargetRatio,
  type AppData,
} from './store';

function memoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => [...map.keys()][index] ?? null,
    removeItem: (key) => void map.delete(key),
    setItem: (key, value) => void map.set(key, value),
  };
}

const beans: Ingredient = { id: 'ing-beans', name: '원두', purchaseQty: 1000, unit: 'g', purchasePrice: 30000 };
const milk: Ingredient = { id: 'ing-milk', name: '우유', purchaseQty: 1000, unit: 'ml', purchasePrice: 2500 };
const latte: Menu = {
  id: 'menu-latte',
  name: '카페라테',
  price: 4500,
  lines: [
    { ingredientId: beans.id, qty: 20, lossRate: 0 },
    { ingredientId: milk.id, qty: 200, lossRate: 10 },
  ],
};
const water: Menu = { id: 'menu-water', name: '물', price: 1000, lines: [{ ingredientId: milk.id, qty: 10, lossRate: 0 }] };

function dataWith(partial: Partial<AppData>): AppData {
  return { ...emptyData(), ...partial };
}

describe('store 상수', () => {
  it('저장 키는 mcr.data.v1, 무료 메뉴 한도는 10개, 기본 목표 원가율은 30%다', () => {
    expect(STORAGE_KEY).toBe('mcr.data.v1');
    expect(FREE_MENU_LIMIT).toBe(10);
    expect(DEFAULT_TARGET_RATIO).toBe(30);
  });
});

describe('loadData', () => {
  it('저장된 값이 없으면 빈 데이터로 시작한다', () => {
    expect(loadData(memoryStorage())).toEqual(emptyData());
  });

  it('저장된 글이 JSON 이 아니면 빈 데이터로 시작한다', () => {
    expect(loadData(memoryStorage({ [STORAGE_KEY]: '{깨진 글' }))).toEqual(emptyData());
  });

  it('스키마 버전이 1 이 아니면 빈 데이터로 시작한다', () => {
    const stored = JSON.stringify({ ...dataWith({ ingredients: [beans] }), schemaVersion: 2 });
    expect(loadData(memoryStorage({ [STORAGE_KEY]: stored }))).toEqual(emptyData());
  });

  it('재료 목록이 배열이 아니면 빈 데이터로 시작한다', () => {
    const stored = JSON.stringify({ ...emptyData(), ingredients: 'beans' });
    expect(loadData(memoryStorage({ [STORAGE_KEY]: stored }))).toEqual(emptyData());
  });

  it('목표 원가율이 숫자가 아니면 30 으로 두고 나머지 값은 살린다', () => {
    const stored = JSON.stringify({ ...dataWith({ ingredients: [beans] }), targetRatio: '30' });
    expect(loadData(memoryStorage({ [STORAGE_KEY]: stored }))).toEqual(dataWith({ ingredients: [beans], targetRatio: 30 }));
  });

  it('저장소를 읽다가 예외가 나면 빈 데이터로 시작한다', () => {
    const blocked = { ...memoryStorage(), getItem: () => { throw new Error('접근 거부'); } } as Storage;
    expect(loadData(blocked)).toEqual(emptyData());
  });

  it('브라우저가 아닌 환경에서 저장소를 안 넘기면 빈 데이터로 시작한다', () => {
    expect(loadData()).toEqual(emptyData());
  });
});

describe('saveData', () => {
  it('저장한 데이터를 loadData 가 그대로 읽는다', () => {
    const storage = memoryStorage();
    const data = dataWith({ ingredients: [beans, milk], menus: [latte], targetRatio: 35, firstMenuSavedAt: '2026-11-01T00:00:00.000Z' });
    saveData(data, storage);
    expect(loadData(storage)).toEqual(data);
  });

  it('저장소가 쓰기 예외를 내도 예외를 밖으로 내지 않는다', () => {
    const blocked = { ...memoryStorage(), setItem: () => { throw new Error('용량 초과'); } } as Storage;
    expect(() => saveData(emptyData(), blocked)).not.toThrow();
  });
});

describe('saveIngredient', () => {
  const valid = { name: '설탕', purchaseQty: 1000, unit: 'g' as const, purchasePrice: 2000 };

  it('이름이 공백뿐이면 이름 오류만 돌려주고 데이터는 만들지 않는다', () => {
    expect(saveIngredient(emptyData(), { ...valid, name: '   ' })).toEqual({
      ok: false,
      reason: 'invalid',
      errors: { name: '재료 이름을 넣어 주세요.' },
    });
  });

  it('구매량이 0 이거나 숫자가 아니면 구매량 오류를 돌려준다', () => {
    const zero = saveIngredient(emptyData(), { ...valid, purchaseQty: 0 });
    const notNumber = saveIngredient(emptyData(), { ...valid, purchaseQty: NaN });
    const expected = { ok: false, reason: 'invalid', errors: { purchaseQty: '구매량을 0보다 크게 넣어 주세요.' } };
    expect(zero).toEqual(expected);
    expect(notNumber).toEqual(expected);
  });

  it('구매가가 0 이하이면 구매가 오류를 돌려준다', () => {
    expect(saveIngredient(emptyData(), { ...valid, purchasePrice: -1 })).toEqual({
      ok: false,
      reason: 'invalid',
      errors: { purchasePrice: '구매가를 0보다 크게 넣어 주세요.' },
    });
  });

  it('오류가 세 가지 겹치면 세 필드 오류를 한꺼번에 돌려준다', () => {
    const result = saveIngredient(emptyData(), { name: '', purchaseQty: 0, unit: 'g', purchasePrice: 0 });
    expect(result.ok === false && result.reason === 'invalid' && Object.keys(result.errors).sort()).toEqual(['name', 'purchasePrice', 'purchaseQty']);
  });

  it('id 없이 저장하면 이름의 앞뒤 공백을 지우고 새 id 로 목록 끝에 더한다', () => {
    const result = saveIngredient(dataWith({ ingredients: [beans] }), { ...valid, name: ' 설탕 ' });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.ingredients).toHaveLength(2);
    expect(result.data.ingredients[0]).toEqual(beans);
    expect(result.data.ingredients[1]).toEqual({ ...valid, name: '설탕', id: result.id });
    expect(result.id).not.toBe('');
  });

  it('id 를 주고 저장하면 같은 재료를 제자리에서 고치고 개수는 그대로다', () => {
    const result = saveIngredient(dataWith({ ingredients: [beans, milk] }), { ...valid, id: beans.id, name: '원두', purchasePrice: 36000 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.id).toBe(beans.id);
    expect(result.data.ingredients).toEqual([{ ...beans, purchasePrice: 36000, purchaseQty: 1000 }, milk]);
  });

});

describe('saveMenu', () => {
  const base = dataWith({ ingredients: [beans, milk] });
  const now = new Date('2026-11-18T09:00:00.000Z');
  const input = { name: '카페라테', price: 4500, lines: [{ ingredientId: beans.id, qty: 20, lossRate: 0 }] };

  function tenMenus(): AppData {
    const menus = Array.from({ length: FREE_MENU_LIMIT }, (_, index) => ({ ...latte, id: `menu-${index}`, name: `메뉴 ${index}` }));
    return dataWith({ ingredients: [beans, milk], menus });
  }

  it('이름이 공백뿐이면 이름 오류만 돌려준다', () => {
    expect(saveMenu(base, { ...input, name: '  ' }, now)).toEqual({
      ok: false,
      reason: 'invalid',
      errors: { name: '메뉴 이름을 넣어 주세요.' },
    });
  });

  it('판매가가 1원 미만이거나 숫자가 아니면 판매가 오류를 돌려준다', () => {
    const expected = { ok: false, reason: 'invalid', errors: { price: '판매가를 1원 이상으로 넣어 주세요.' } };
    expect(saveMenu(base, { ...input, price: 0 }, now)).toEqual(expected);
    expect(saveMenu(base, { ...input, price: NaN }, now)).toEqual(expected);
  });

  it('판매가 1원은 저장한다', () => {
    expect(saveMenu(base, { ...input, price: 1 }, now).ok).toBe(true);
  });

  it('로스율 91 이면 그 줄 번호의 로스율 오류를 돌려주고 90 은 저장한다', () => {
    const lines = (lossRate: number) => [{ ingredientId: beans.id, qty: 20, lossRate }];
    expect(saveMenu(base, { ...input, lines: lines(91) }, now)).toEqual({
      ok: false,
      reason: 'invalid',
      errors: { 'lines.0.lossRate': '로스율은 0%에서 90% 사이로 넣어 주세요.' },
    });
    expect(saveMenu(base, { ...input, lines: lines(90) }, now).ok).toBe(true);
  });

  it('로스율이 음수이면 로스율 오류를 돌려주고 0 은 저장한다', () => {
    const lines = (lossRate: number) => [{ ingredientId: beans.id, qty: 20, lossRate }];
    expect(saveMenu(base, { ...input, lines: lines(-1) }, now).ok).toBe(false);
    expect(saveMenu(base, { ...input, lines: lines(0) }, now).ok).toBe(true);
  });

  it('오류 줄 번호는 재료 없는 줄을 빼기 전 편집기 줄 번호를 따른다', () => {
    const lines = [
      { ingredientId: null, qty: 0, lossRate: 0 },
      { ingredientId: beans.id, qty: 20, lossRate: 95 },
    ];
    const result = saveMenu(base, { ...input, lines }, now);
    expect(result.ok === false && result.reason === 'invalid' && Object.keys(result.errors)).toEqual(['lines.1.lossRate']);
  });

  it('재료를 안 고른 줄과 데이터에 없는 재료의 줄은 빼고 저장한다', () => {
    const lines = [
      { ingredientId: null, qty: 5, lossRate: 0 },
      { ingredientId: 'ing-ghost', qty: 5, lossRate: 0 },
      { ingredientId: milk.id, qty: 200, lossRate: 10 },
    ];
    const result = saveMenu(base, { ...input, lines }, now);
    expect(result.ok && result.data.menus[0].lines).toEqual([{ ingredientId: milk.id, qty: 200, lossRate: 10 }]);
  });

  it('사용량이 음수이거나 숫자가 아니면 0 으로 저장한다', () => {
    const lines = [
      { ingredientId: beans.id, qty: -3, lossRate: 0 },
      { ingredientId: milk.id, qty: NaN, lossRate: 0 },
    ];
    const result = saveMenu(base, { ...input, lines }, now);
    expect(result.ok && result.data.menus[0].lines.map((line) => line.qty)).toEqual([0, 0]);
  });

  it('id 없이 저장하면 이름 앞뒤 공백을 지운 메뉴를 새 id 로 더하고 첫 저장 시각을 now 로 채운다', () => {
    const result = saveMenu(base, { ...input, name: ' 카페라테 ' }, now);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.menus).toEqual([{ id: result.id, name: '카페라테', price: 4500, lines: input.lines }]);
    expect(result.data.firstMenuSavedAt).toBe('2026-11-18T09:00:00.000Z');
  });

  it('이미 첫 저장 시각이 있으면 다시 저장해도 그 시각을 유지한다', () => {
    const stored = dataWith({ ingredients: [beans], firstMenuSavedAt: '2026-11-01T00:00:00.000Z' });
    const result = saveMenu(stored, input, now);
    expect(result.ok && result.data.firstMenuSavedAt).toBe('2026-11-01T00:00:00.000Z');
  });

  it('메뉴가 10개인 상태에서 새 메뉴를 저장하면 limit 이고 넘긴 메뉴 10개는 그대로다', () => {
    const full = tenMenus();
    expect(saveMenu(full, input, now)).toEqual({ ok: false, reason: 'limit' });
    expect(full.menus).toHaveLength(10);
  });

  it('메뉴가 9개인 상태에서 새 메뉴를 저장하면 열 번째 메뉴로 저장한다', () => {
    const nine = tenMenus();
    const result = saveMenu({ ...nine, menus: nine.menus.slice(1) }, input, now);
    expect(result.ok && result.data.menus).toHaveLength(10);
  });

  it('메뉴가 10개인 상태에서도 기존 메뉴 수정은 한도와 상관없이 같은 자리에 저장한다', () => {
    const full = tenMenus();
    const result = saveMenu(full, { ...input, id: 'menu-3', name: '수정한 이름' }, now);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.menus).toHaveLength(10);
    expect(result.data.menus[3].name).toBe('수정한 이름');
    expect(result.data.menus[2].name).toBe('메뉴 2');
  });

  it('메뉴가 10개이고 입력에 오류도 있으면 한도가 아니라 입력 오류를 돌려준다', () => {
    const result = saveMenu(tenMenus(), { ...input, name: '' }, now);
    expect(result.ok === false && result.reason).toBe('invalid');
  });
});

describe('countPriceChanges', () => {
  const before = dataWith({ ingredients: [beans, milk] });

  it('구매가가 바뀐 재료만 센다', () => {
    const after = dataWith({ ingredients: [{ ...beans, purchasePrice: 36000 }, milk] });
    expect(countPriceChanges(before, after)).toBe(1);
  });

  it('이름이나 구매량만 바뀐 재료와 새로 더한 재료는 세지 않는다', () => {
    const after = dataWith({
      ingredients: [{ ...beans, name: '원두 A', purchaseQty: 500 }, milk, { id: 'ing-new', name: '설탕', purchaseQty: 1000, unit: 'g', purchasePrice: 2000 }],
    });
    expect(countPriceChanges(before, after)).toBe(0);
  });

  it('구매가가 바뀐 재료가 둘이면 둘로 센다', () => {
    const after = dataWith({ ingredients: [{ ...beans, purchasePrice: 31000 }, { ...milk, purchasePrice: 2600 }] });
    expect(countPriceChanges(before, after)).toBe(2);
  });
});

describe('daysSinceFirstSave', () => {
  const saved = dataWith({ firstMenuSavedAt: '2026-11-01T00:00:00.000Z' });

  it('메뉴를 저장한 적이 없으면 null 이다', () => {
    expect(daysSinceFirstSave(emptyData(), new Date('2026-11-18T00:00:00.000Z'))).toBeNull();
  });

  it('하루가 되기 1밀리초 전까지는 0 이고 정확히 하루 뒤에는 1 이다', () => {
    expect(daysSinceFirstSave(saved, new Date('2026-11-01T23:59:59.999Z'))).toBe(0);
    expect(daysSinceFirstSave(saved, new Date('2026-11-02T00:00:00.000Z'))).toBe(1);
  });

  it('17일 12시간이 지나면 내림해 17 이다', () => {
    expect(daysSinceFirstSave(saved, new Date('2026-11-18T12:00:00.000Z'))).toBe(17);
  });
});

describe('deleteIngredient·menusUsing', () => {
  const data = dataWith({ ingredients: [beans, milk], menus: [latte, water] });

  it('menusUsing 은 그 재료를 레시피에 쓰는 메뉴만 순서대로 돌려준다', () => {
    expect(menusUsing(data, beans.id).map((menu) => menu.name)).toEqual(['카페라테']);
    expect(menusUsing(data, milk.id).map((menu) => menu.name)).toEqual(['카페라테', '물']);
    expect(menusUsing(data, 'ing-none')).toEqual([]);
  });

  it('재료를 지우면 그 재료를 쓰는 레시피 줄도 빠지고 메뉴는 남는다', () => {
    const next = deleteIngredient(data, milk.id);
    expect(next.ingredients).toEqual([beans]);
    expect(next.menus).toEqual([{ ...latte, lines: [latte.lines[0]] }, { ...water, lines: [] }]);
  });
});

describe('setTargetRatio', () => {
  it('목표 원가율 1 과 99 는 저장하고 데이터의 목표만 바꾼다', () => {
    const base = dataWith({ ingredients: [beans] });
    expect(setTargetRatio(base, 1)).toEqual({ ok: true, data: { ...base, targetRatio: 1 } });
    expect(setTargetRatio(base, 99)).toEqual({ ok: true, data: { ...base, targetRatio: 99 } });
  });

  it('목표 원가율 0 과 100 과 숫자 아님은 오류 문구를 돌려준다', () => {
    const error = { ok: false, error: '목표 원가율은 1%에서 99% 사이로 넣어 주세요.' };
    expect(setTargetRatio(emptyData(), 0)).toEqual(error);
    expect(setTargetRatio(emptyData(), 100)).toEqual(error);
    expect(setTargetRatio(emptyData(), NaN)).toEqual(error);
  });
});
