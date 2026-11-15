/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다 */

export type Unit = 'g' | 'ml' | 'ea';
export const UNIT_LABEL: Record<Unit, string> = { g: 'g', ml: 'ml', ea: '개' };
export type Ingredient = { id: string; name: string; purchaseQty: number; unit: Unit; purchasePrice: number };
export type RecipeLine = { ingredientId: string; qty: number; lossRate: number };
export type Menu = { id: string; name: string; price: number; lines: RecipeLine[] };
export type MenuCosting = { cost: number; ratio: number; margin: number; overTarget: boolean; suggestedPrice: number | null };

export function unitPrice(ingredient: Ingredient): number {
  return 0;
}

export function lineCost(line: RecipeLine, ingredient: Ingredient): number {
  return 0;
}

export function costMenu(menu: Menu, ingredients: Ingredient[], targetRatio: number): MenuCosting {
  return { cost: 0, ratio: 0, margin: 0, overTarget: false, suggestedPrice: null };
}

export function suggestedPrice(cost: number, targetRatio: number): number {
  return 0;
}
