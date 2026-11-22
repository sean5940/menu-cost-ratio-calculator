import { describe, expect, it } from 'vitest';
import { costMenu, lineCost, suggestedPrice, unitPrice } from './calc';
import type { Ingredient, Menu } from './calc';

const beans: Ingredient = { id: 'beans', name: '원두', purchaseQty: 1000, unit: 'g', purchasePrice: 30000 };
const milk: Ingredient = { id: 'milk', name: '우유', purchaseQty: 1000, unit: 'ml', purchasePrice: 2500 };

// 원가가 정확히 cost 원인 메뉴를 만든다(1개 cost 원짜리 재료를 1개 쓴다)
function menuCosting(cost: number, price: number): { menu: Menu; ingredients: Ingredient[] } {
  const ingredient: Ingredient = { id: 'one', name: '재료', purchaseQty: 1, unit: 'ea', purchasePrice: cost };
  const menu: Menu = { id: 'm', name: '메뉴', price, lines: [{ ingredientId: 'one', qty: 1, lossRate: 0 }] };
  return { menu, ingredients: [ingredient] };
}

describe('costMenu', () => {
  it('원두 20g 과 로스율 10% 우유 200ml 로 4500원 메뉴를 계산하면 원가 1156원, 원가율 25.7%, 마진 3344원이고 목표 이내다', () => {
    const latte: Menu = {
      id: 'latte',
      name: '카페라테',
      price: 4500,
      lines: [
        { ingredientId: 'beans', qty: 20, lossRate: 0 },
        { ingredientId: 'milk', qty: 200, lossRate: 10 },
      ],
    };
    expect(costMenu(latte, [beans, milk], 30)).toEqual({
      cost: 1156,
      ratio: 25.7,
      margin: 3344,
      overTarget: false,
      suggestedPrice: null,
    });
  });

  it('원가 1500원, 판매가 4500원, 목표 30%이면 원가율 33.3%로 목표를 넘고 맞춤 판매가는 5000원이다', () => {
    const { menu, ingredients } = menuCosting(1500, 4500);
    const result = costMenu(menu, ingredients, 30);
    expect(result.ratio).toBe(33.3);
    expect(result.overTarget).toBe(true);
    expect(result.suggestedPrice).toBe(5000);
  });

  it('원가율이 목표와 정확히 같으면(원가 1350원, 판매가 4500원, 목표 30%) 목표를 넘지 않는다', () => {
    const { menu, ingredients } = menuCosting(1350, 4500);
    const result = costMenu(menu, ingredients, 30);
    expect(result.ratio).toBe(30);
    expect(result.overTarget).toBe(false);
    expect(result.suggestedPrice).toBeNull();
  });

  it('실제 원가율이 30.02%여도 화면에 보이는 30.0%로 판정해 목표를 넘지 않는다', () => {
    const { menu, ingredients } = menuCosting(1351, 4500);
    const result = costMenu(menu, ingredients, 30);
    expect(result.ratio).toBe(30);
    expect(result.overTarget).toBe(false);
  });

  it('원가율이 반올림해서 30.1%가 되면(원가 1355원) 목표를 넘는다', () => {
    const { menu, ingredients } = menuCosting(1355, 4500);
    const result = costMenu(menu, ingredients, 30);
    expect(result.ratio).toBe(30.1);
    expect(result.overTarget).toBe(true);
  });

  it('데이터에 없는 재료의 레시피 줄은 원가에서 뺀다', () => {
    const menu: Menu = {
      id: 'm',
      name: '메뉴',
      price: 4000,
      lines: [
        { ingredientId: 'beans', qty: 20, lossRate: 0 },
        { ingredientId: 'deleted', qty: 999, lossRate: 0 },
      ],
    };
    expect(costMenu(menu, [beans], 30).cost).toBe(600);
  });

  it('레시피 줄이 없으면 원가 0원, 마진은 판매가 그대로다', () => {
    const menu: Menu = { id: 'm', name: '메뉴', price: 4000, lines: [] };
    const result = costMenu(menu, [beans], 30);
    expect(result.cost).toBe(0);
    expect(result.margin).toBe(4000);
    expect(result.overTarget).toBe(false);
  });

  it('판매가가 0원이면 원가율은 0%이고 목표를 넘지 않는다', () => {
    const { menu, ingredients } = menuCosting(500, 0);
    const result = costMenu(menu, ingredients, 30);
    expect(result.ratio).toBe(0);
    expect(result.overTarget).toBe(false);
  });
});

describe('lineCost', () => {
  it('로스율 90%이면 사용량의 열 배만큼 원가가 든다', () => {
    const line = { ingredientId: 'beans', qty: 1, lossRate: 90 };
    expect(lineCost(line, beans)).toBeCloseTo(300, 6);
  });

  it('로스율 0%이면 사용량 곱하기 단위당 단가가 그대로 원가다', () => {
    const line = { ingredientId: 'beans', qty: 20, lossRate: 0 };
    expect(lineCost(line, beans)).toBe(600);
  });
});

describe('suggestedPrice', () => {
  it('원가를 목표 원가율로 나눈 값이 딱 떨어지면 그 100원 단위 값이다(원가 1350원, 목표 30% 이면 4500원)', () => {
    expect(suggestedPrice(1350, 30)).toBe(4500);
  });

  it('원가를 목표 원가율로 나눈 값에 소수가 남으면 100원 단위로 올린다(원가 1351원, 목표 30% 이면 4600원)', () => {
    expect(suggestedPrice(1351, 30)).toBe(4600);
  });
});

describe('unitPrice', () => {
  it('구매가를 구매량으로 나눈 단위당 단가를 돌려준다', () => {
    expect(unitPrice(beans)).toBe(30);
    expect(unitPrice(milk)).toBe(2.5);
  });
});
