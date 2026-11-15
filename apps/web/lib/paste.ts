/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다 */
import type { Ingredient } from './calc';
import type { AppData } from './store';

export type PastedTable = { columnCount: number; rows: string[][] };
export type PreviewRow = { index: number; item: string; amount: number; match: { ingredientId: string; before: number } | null; skipped: boolean };

export function parsePastedTable(text: string): PastedTable {
  return { columnCount: 0, rows: [] };
}

export function buildPreview(table: PastedTable, itemColumn: number, amountColumn: number, ingredients: Ingredient[]): PreviewRow[] {
  return [];
}

export function pickIngredient(rows: PreviewRow[], index: number, ingredient: Ingredient): PreviewRow[] {
  return rows;
}

export function skipRow(rows: PreviewRow[], index: number): PreviewRow[] {
  return rows;
}

export function applyPreview(data: AppData, rows: PreviewRow[]): { data: AppData; changed: number } {
  return { data, changed: 0 };
}
