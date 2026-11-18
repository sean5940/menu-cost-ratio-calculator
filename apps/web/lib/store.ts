import type { Ingredient, Menu, Unit } from './calc';

export const STORAGE_KEY = 'mcr.data.v1';
export const FREE_MENU_LIMIT = 10;
export const DEFAULT_TARGET_RATIO = 30;
export type AppData = { schemaVersion: 1; ingredients: Ingredient[]; menus: Menu[]; targetRatio: number; firstMenuSavedAt: string | null };
export type FieldErrors = Record<string, string>;
export type IngredientInput = { id?: string; name: string; purchaseQty: number; unit: Unit; purchasePrice: number };
export type MenuInput = { id?: string; name: string; price: number; lines: Array<{ ingredientId: string | null; qty: number; lossRate: number }> };
export type SaveResult =
  | { ok: true; data: AppData; id: string }
  | { ok: false; reason: 'invalid'; errors: FieldErrors }
  | { ok: false; reason: 'limit' };

export function emptyData(): AppData {
  return { schemaVersion: 1, ingredients: [], menus: [], targetRatio: DEFAULT_TARGET_RATIO, firstMenuSavedAt: null };
}

// 읽은 글이 비었거나 JSON 이 아니거나 스키마 버전이 다르면 빈 데이터로 시작한다
export function parseData(raw: string | null): AppData {
  if (!raw) return emptyData();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptyData();
  }
  if (typeof parsed !== 'object' || parsed === null) return emptyData();
  const value = parsed as Partial<AppData>;
  if (value.schemaVersion !== 1 || !Array.isArray(value.ingredients) || !Array.isArray(value.menus)) return emptyData();
  return {
    schemaVersion: 1,
    ingredients: value.ingredients,
    menus: value.menus,
    targetRatio: typeof value.targetRatio === 'number' ? value.targetRatio : DEFAULT_TARGET_RATIO,
    firstMenuSavedAt: typeof value.firstMenuSavedAt === 'string' ? value.firstMenuSavedAt : null,
  };
}

export function loadData(storage?: Storage): AppData {
  try {
    const target = storage ?? (typeof window === 'undefined' ? null : window.localStorage);
    return target ? parseData(target.getItem(STORAGE_KEY)) : emptyData();
  } catch {
    return emptyData();
  }
}

// 저장소가 막혔거나 가득 차 쓰기가 예외를 내면 삼킨다. 저장은 안 되고 화면은 그대로다
export function saveData(data: AppData, storage?: Storage): void {
  try {
    const target = storage ?? (typeof window === 'undefined' ? null : window.localStorage);
    target?.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 의도적으로 삼킨다
  }
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function saveIngredient(data: AppData, input: IngredientInput): SaveResult {
  const errors: FieldErrors = {};
  const name = input.name.trim();
  if (name === '') errors.name = '재료 이름을 넣어 주세요.';
  if (!(input.purchaseQty > 0)) errors.purchaseQty = '구매량을 0보다 크게 넣어 주세요.';
  if (!(input.purchasePrice > 0)) errors.purchasePrice = '구매가를 0보다 크게 넣어 주세요.';
  if (Object.keys(errors).length > 0) return { ok: false, reason: 'invalid', errors };

  const id = input.id ?? newId('ing');
  const saved: Ingredient = { id, name, purchaseQty: input.purchaseQty, unit: input.unit, purchasePrice: input.purchasePrice };
  const exists = data.ingredients.some((item) => item.id === id);
  const ingredients = exists ? data.ingredients.map((item) => (item.id === id ? saved : item)) : [...data.ingredients, saved];
  return { ok: true, data: { ...data, ingredients }, id };
}

// 검사 순서는 이름, 판매가, 줄별 로스율이다. 오류가 있으면 한도는 보지 않는다
export function saveMenu(data: AppData, input: MenuInput, now: Date = new Date()): SaveResult {
  const errors: FieldErrors = {};
  const name = input.name.trim();
  if (name === '') errors.name = '메뉴 이름을 넣어 주세요.';
  if (!(input.price >= 1)) errors.price = '판매가를 1원 이상으로 넣어 주세요.';
  input.lines.forEach((line, index) => {
    if (!(line.lossRate >= 0 && line.lossRate <= 90)) errors[`lines.${index}.lossRate`] = '로스율은 0%에서 90% 사이로 넣어 주세요.';
  });
  if (Object.keys(errors).length > 0) return { ok: false, reason: 'invalid', errors };

  if (input.id === undefined && data.menus.length >= FREE_MENU_LIMIT) return { ok: false, reason: 'limit' };

  // 재료를 안 고른 줄과 데이터에 없는 재료의 줄은 뺀다. 사용량이 음수이거나 숫자가 아니면 0 으로 읽는다
  const lines = input.lines.flatMap((line) =>
    line.ingredientId !== null && data.ingredients.some((item) => item.id === line.ingredientId)
      ? [{ ingredientId: line.ingredientId, qty: line.qty >= 0 ? line.qty : 0, lossRate: line.lossRate }]
      : [],
  );
  const id = input.id ?? newId('menu');
  const saved: Menu = { id, name, price: input.price, lines };
  const exists = data.menus.some((menu) => menu.id === id);
  const menus = exists ? data.menus.map((menu) => (menu.id === id ? saved : menu)) : [...data.menus, saved];
  return { ok: true, data: { ...data, menus, firstMenuSavedAt: data.firstMenuSavedAt ?? now.toISOString() }, id };
}

// id 가 같은데 구매가가 다른 재료의 수. 이름이나 구매량만 바뀐 재료와 새 재료는 세지 않는다
export function countPriceChanges(before: AppData, after: AppData): number {
  return after.ingredients.filter((next) => before.ingredients.some((prev) => prev.id === next.id && prev.purchasePrice !== next.purchasePrice)).length;
}

// 첫 메뉴 저장 뒤 지난 날 수. 메뉴를 저장한 적이 없으면 null
export function daysSinceFirstSave(data: AppData, now: Date): number | null {
  if (data.firstMenuSavedAt === null) return null;
  return Math.floor((now.getTime() - new Date(data.firstMenuSavedAt).getTime()) / 86400000);
}

// 재료를 지우면 그 재료를 쓰는 레시피 줄도 뺀다. 메뉴는 남는다
export function deleteIngredient(data: AppData, id: string): AppData {
  return {
    ...data,
    ingredients: data.ingredients.filter((item) => item.id !== id),
    menus: data.menus.map((menu) => ({ ...menu, lines: menu.lines.filter((line) => line.ingredientId !== id) })),
  };
}

export function menusUsing(data: AppData, ingredientId: string): Menu[] {
  return data.menus.filter((menu) => menu.lines.some((line) => line.ingredientId === ingredientId));
}

export function setTargetRatio(data: AppData, value: number): { ok: true; data: AppData } | { ok: false; error: string } {
  if (!(value >= 1 && value <= 99)) return { ok: false, error: '목표 원가율은 1%에서 99% 사이로 넣어 주세요.' };
  return { ok: true, data: { ...data, targetRatio: value } };
}
