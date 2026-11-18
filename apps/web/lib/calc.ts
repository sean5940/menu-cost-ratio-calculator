export type Unit = 'g' | 'ml' | 'ea';
export const UNIT_LABEL: Record<Unit, string> = { g: 'g', ml: 'ml', ea: '개' };
export type Ingredient = { id: string; name: string; purchaseQty: number; unit: Unit; purchasePrice: number };
export type RecipeLine = { ingredientId: string; qty: number; lossRate: number };
export type Menu = { id: string; name: string; price: number; lines: RecipeLine[] };
export type MenuCosting = { cost: number; ratio: number; margin: number; overTarget: boolean; suggestedPrice: number | null };

export function unitPrice(ingredient: Ingredient): number {
  return ingredient.purchasePrice / ingredient.purchaseQty;
}

export function lineCost(line: RecipeLine, ingredient: Ingredient): number {
  return (line.qty / (1 - line.lossRate / 100)) * unitPrice(ingredient);
}

export function costMenu(menu: Menu, ingredients: Ingredient[], targetRatio: number): MenuCosting {
  let sum = 0;
  for (const line of menu.lines) {
    const ingredient = ingredients.find((item) => item.id === line.ingredientId);
    if (ingredient) sum += lineCost(line, ingredient);
  }
  const cost = Math.round(sum);
  // 원가율은 정수 쪽에서 반올림해 부동소수 오차를 줄인다. 판정도 화면에 보이는 반올림 값으로 한다
  const ratio = menu.price > 0 ? Math.round((cost * 1000) / menu.price) / 10 : 0;
  const overTarget = ratio > targetRatio;
  return {
    cost,
    ratio,
    margin: menu.price - cost,
    overTarget,
    suggestedPrice: overTarget ? suggestedPrice(cost, targetRatio) : null,
  };
}

export function suggestedPrice(cost: number, targetRatio: number): number {
  return Math.ceil(cost / targetRatio) * 100;
}
