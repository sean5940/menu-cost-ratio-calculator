import { describe, expect, it } from 'vitest';
import type { Ingredient } from './calc';
import { applyPreview, buildPreview, parsePastedTable, pickIngredient, skipRow } from './paste';
import type { PreviewRow } from './paste';
import type { AppData } from './store';

function ingredient(id: string, name: string, purchasePrice: number): Ingredient {
  return { id, name, purchaseQty: 1000, unit: 'g', purchasePrice };
}

function dataOf(ingredients: Ingredient[]): AppData {
  return { schemaVersion: 1, ingredients, menus: [], targetRatio: 30, firstMenuSavedAt: null };
}

const beans = ingredient('beans', '원두', 30000);
const milk = ingredient('milk', '우유', 2500);

describe('parsePastedTable', () => {
  it('탭이 하나라도 있으면 탭으로 나눠 천 단위 쉼표가 든 금액을 한 칸으로 읽는다', () => {
    const table = parsePastedTable('원두\t36,000\n우유\t2,800');
    expect(table.rows).toEqual([
      ['원두', '36,000'],
      ['우유', '2,800'],
    ]);
    expect(table.columnCount).toBe(2);
  });

  it('탭이 없으면 쉼표로 나눠 천 단위 쉼표가 든 금액도 쪼갠다', () => {
    const table = parsePastedTable('원두,36,000');
    expect(table.rows).toEqual([['원두', '36', '000']]);
    expect(table.columnCount).toBe(3);
  });

  it('줄 끝 캐리지 리턴과 공백뿐인 줄을 빼고 열 수는 가장 긴 줄로 센다', () => {
    const table = parsePastedTable('품목\t금액\r\n\r\n   \r\n원두\t36000\t비고\r\n');
    expect(table.rows).toEqual([
      ['품목', '금액'],
      ['원두', '36000', '비고'],
    ]);
    expect(table.columnCount).toBe(3);
  });

  it('빈 글을 붙이면 줄도 열도 없다', () => {
    expect(parsePastedTable('')).toEqual({ columnCount: 0, rows: [] });
  });
});

describe('buildPreview', () => {
  it('금액을 읽지 못한 머리줄과 칸이 모자란 줄은 빼고 남은 줄에 원래 줄 번호를 붙인다', () => {
    const table = parsePastedTable('품목\t금액\n원두\t36000\n메모만 있는 줄\n우유\t2800');
    const preview = buildPreview(table, 0, 1, [beans, milk]);
    expect(preview.map((row) => row.index)).toEqual([1, 3]);
  });

  it('금액은 쉼표와 원과 공백을 지우고 읽고 품목은 앞뒤 공백을 지운 이름이 재료 이름과 같을 때 맞춘다', () => {
    const table = parsePastedTable(' 원두 \t 36,000 원 ');
    expect(buildPreview(table, 0, 1, [beans, milk])).toEqual([
      { index: 0, item: '원두', amount: 36000, match: { ingredientId: 'beans', before: 30000 }, skipped: false },
    ]);
  });

  it('이름이 같은 재료가 여럿이면 목록의 첫 재료에 맞춘다', () => {
    const table = parsePastedTable('원두\t36000');
    const second = ingredient('beans-2', '원두', 50000);
    const preview = buildPreview(table, 0, 1, [beans, second]);
    expect(preview[0].match?.ingredientId).toBe('beans');
  });

  it('재료 이름과 정확히 같지 않은 품목은 match 가 null 이고 건너뛴 상태도 아니다', () => {
    const table = parsePastedTable('원두 200g\t36000');
    expect(buildPreview(table, 0, 1, [beans])).toEqual([
      { index: 0, item: '원두 200g', amount: 36000, match: null, skipped: false },
    ]);
  });

  it('금액이 0이거나 소수인 줄은 읽지 않는다', () => {
    const table = parsePastedTable('원두\t0\n우유\t12.5');
    expect(buildPreview(table, 0, 1, [beans, milk])).toEqual([]);
  });

  it('열 번호는 0부터이고 품목 열과 금액 열을 바꿔 지정할 수 있다', () => {
    const table = parsePastedTable('36000\t원두');
    const preview = buildPreview(table, 1, 0, [beans]);
    expect(preview[0]).toMatchObject({ item: '원두', amount: 36000 });
  });
});

describe('pickIngredient · skipRow', () => {
  const rows: PreviewRow[] = [
    { index: 1, item: '아라비카', amount: 36000, match: null, skipped: false },
    { index: 2, item: '우유', amount: 2800, match: { ingredientId: 'milk', before: 2500 }, skipped: false },
  ];

  it('맞는 재료가 없던 줄에 재료를 고르면 그 줄만 그 재료에 맞춘 줄이 된다', () => {
    const picked = pickIngredient(rows, 1, beans);
    expect(picked[0].match).toEqual({ ingredientId: 'beans', before: 30000 });
    expect(picked[0].skipped).toBe(false);
    expect(picked[1]).toBe(rows[1]);
  });

  it('줄을 건너뛰면 그 줄만 건너뜀으로 바뀌고 입력 줄 목록은 그대로다', () => {
    const skipped = skipRow(rows, 1);
    expect(skipped[0].skipped).toBe(true);
    expect(skipped[1].skipped).toBe(false);
    expect(rows[0].skipped).toBe(false);
  });

  it('건너뛴 줄에 재료를 고르면 건너뜀이 풀린다', () => {
    const picked = pickIngredient(skipRow(rows, 1), 1, beans);
    expect(picked[0].skipped).toBe(false);
  });
});

describe('applyPreview', () => {
  it('맞춘 줄의 금액을 구매가로 넣고 구매량은 그대로 두며 바뀐 재료 수를 센다', () => {
    const data = dataOf([beans, milk]);
    const rows: PreviewRow[] = [
      { index: 0, item: '원두', amount: 36000, match: { ingredientId: 'beans', before: 30000 }, skipped: false },
    ];
    const result = applyPreview(data, rows);
    expect(result.changed).toBe(1);
    expect(result.data.ingredients[0]).toEqual({ ...beans, purchasePrice: 36000 });
    expect(result.data.ingredients[1]).toEqual(milk);
    expect(data.ingredients[0].purchasePrice).toBe(30000);
  });

  it('건너뛴 줄과 맞는 재료가 없는 줄은 반영하지 않는다', () => {
    const data = dataOf([beans, milk]);
    const rows: PreviewRow[] = [
      { index: 0, item: '원두', amount: 36000, match: { ingredientId: 'beans', before: 30000 }, skipped: true },
      { index: 1, item: '두유', amount: 2900, match: null, skipped: false },
    ];
    const result = applyPreview(data, rows);
    expect(result.changed).toBe(0);
    expect(result.data.ingredients).toEqual([beans, milk]);
  });

  it('같은 재료에 맞춘 줄이 겹치면 뒤 줄의 금액이 이기고 재료는 한 번만 센다', () => {
    const data = dataOf([beans]);
    const rows: PreviewRow[] = [
      { index: 0, item: '원두', amount: 36000, match: { ingredientId: 'beans', before: 30000 }, skipped: false },
      { index: 1, item: '원두', amount: 38000, match: { ingredientId: 'beans', before: 30000 }, skipped: false },
    ];
    const result = applyPreview(data, rows);
    expect(result.data.ingredients[0].purchasePrice).toBe(38000);
    expect(result.changed).toBe(1);
  });

  it('금액이 지금 구매가와 같은 줄은 바뀐 재료 수에 세지 않는다', () => {
    const data = dataOf([beans, milk]);
    const rows: PreviewRow[] = [
      { index: 0, item: '원두', amount: 30000, match: { ingredientId: 'beans', before: 30000 }, skipped: false },
      { index: 1, item: '우유', amount: 2800, match: { ingredientId: 'milk', before: 2500 }, skipped: false },
    ];
    expect(applyPreview(data, rows).changed).toBe(1);
  });
});
