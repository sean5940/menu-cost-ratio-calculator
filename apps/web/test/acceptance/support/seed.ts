import type { Ingredient, Menu, RecipeLine } from '../../../lib/calc';
import type { AppData } from '../../../lib/store';

// 구현이 같은 상수를 틀리게 써도 시험이 함께 틀리지 않도록 키는 lib 에서 가져오지 않고 글자로 적는다.
const DATA_KEY = 'mcr.data.v1';
const CONSENT_KEY = 'mcr.consent.v1';
const FIRST_SAVED_AT = '2026-11-01T00:00:00.000Z';

export const beans: Ingredient = { id: 'ing-beans', name: '원두', purchaseQty: 1000, unit: 'g', purchasePrice: 30000 };
export const milk: Ingredient = { id: 'ing-milk', name: '우유', purchaseQty: 1000, unit: 'ml', purchasePrice: 2500 };

export function recipeLine(ingredient: Ingredient, qty: number, lossRate = 0): RecipeLine {
  return { ingredientId: ingredient.id, qty, lossRate };
}

export function makeMenu(id: string, name: string, price: number, lines: RecipeLine[]): Menu {
  return { id, name, price, lines };
}

// 메뉴가 있으면 첫 저장 시각도 채워, days_since_first_save 가 숫자로 나오는 쪽을 만든다.
export function buildData(partial: Partial<AppData> = {}): AppData {
  const menus = partial.menus ?? [];
  return {
    schemaVersion: 1,
    ingredients: [],
    targetRatio: 30,
    firstMenuSavedAt: menus.length > 0 ? FIRST_SAVED_AT : null,
    ...partial,
    menus,
  };
}

export function seedData(partial: Partial<AppData> = {}): void {
  window.localStorage.setItem(DATA_KEY, JSON.stringify(buildData(partial)));
}

// 동의 값은 JSON 이 아니라 평문 문자열로 넣는다.
export function seedConsent(value: 'accepted' | 'rejected' = 'accepted'): void {
  window.localStorage.setItem(CONSENT_KEY, value);
}
