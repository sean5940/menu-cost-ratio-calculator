/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다 */
import type { Unit } from './calc';

export const MENU_DRAFT_KEY = 'mcr.draft.menu.v1';
export const INGREDIENT_DRAFT_KEY = 'mcr.draft.ingredient.v1';
export type MenuDraft = { menuId: string | null; name: string; price: string; lines: Array<{ ingredientId: string | null; qty: string; lossRate: string }> };
export type IngredientDraft = { ingredientId: string | null; name: string; purchaseQty: string; unit: Unit; purchasePrice: string };

export function loadDraft<T>(key: string, storage?: Storage): T | null {
  return null;
}

export function saveDraft<T>(key: string, draft: T | null, storage?: Storage): void {}
