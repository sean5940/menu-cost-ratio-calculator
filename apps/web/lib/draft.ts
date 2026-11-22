import type { Unit } from './calc';

export const MENU_DRAFT_KEY = 'mcr.draft.menu.v1';
export const INGREDIENT_DRAFT_KEY = 'mcr.draft.ingredient.v1';
export type MenuDraft = { menuId: string | null; name: string; price: string; lines: Array<{ ingredientId: string | null; qty: string; lossRate: string }> };
export type IngredientDraft = { ingredientId: string | null; name: string; purchaseQty: string; unit: Unit; purchasePrice: string };

// window 가 없거나 저장소 접근이 막힌 환경이면 접근 예외가 나므로 try 안에서 기본 저장소를 고른다.
export function loadDraft<T>(key: string, storage?: Storage): T | null {
  try {
    const raw = (storage ?? window.sessionStorage).getItem(key);
    return raw === null ? null : (JSON.parse(raw) as T | null);
  } catch {
    return null;
  }
}

export function saveDraft<T>(key: string, draft: T | null, storage?: Storage): void {
  try {
    const target = storage ?? window.sessionStorage;
    if (draft === null) target.removeItem(key);
    else target.setItem(key, JSON.stringify(draft));
  } catch {
    // 저장소가 가득 찼거나 막혀 있으면 초안을 남기지 못할 뿐 화면은 그대로 쓴다.
  }
}
