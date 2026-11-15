/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다 */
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

export function loadData(storage?: Storage): AppData {
  return emptyData();
}

export function saveData(data: AppData, storage?: Storage): void {}

export function saveIngredient(data: AppData, input: IngredientInput): SaveResult {
  return { ok: false, reason: 'invalid', errors: {} };
}

export function saveMenu(data: AppData, input: MenuInput, now?: Date): SaveResult {
  return { ok: false, reason: 'invalid', errors: {} };
}

export function deleteIngredient(data: AppData, id: string): AppData {
  return data;
}

export function menusUsing(data: AppData, ingredientId: string): Menu[] {
  return [];
}

export function setTargetRatio(data: AppData, value: number): { ok: true; data: AppData } | { ok: false; error: string } {
  return { ok: false, error: '' };
}
