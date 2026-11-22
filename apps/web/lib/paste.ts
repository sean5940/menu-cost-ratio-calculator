import type { Ingredient } from './calc';
import type { AppData } from './store';

export type PastedTable = { columnCount: number; rows: string[][] };
export type PreviewRow = { index: number; item: string; amount: number; match: { ingredientId: string; before: number } | null; skipped: boolean };

export function parsePastedTable(text: string): PastedTable {
  const lines = text
    .split('\n')
    .map((line) => line.replace(/\r$/, ''))
    .filter((line) => line.trim() !== '');
  // 탭이 하나라도 있으면 탭으로, 없으면 쉼표로 나눈다
  const delimiter = text.includes('\t') ? '\t' : ',';
  const rows = lines.map((line) => line.split(delimiter));
  const columnCount = rows.reduce((max, row) => Math.max(max, row.length), 0);
  return { columnCount, rows };
}

// 금액 칸에서 쉼표·「원」·공백을 지운 뒤 양의 정수일 때만 읽는다. 못 읽으면 null
function readAmount(cell: string | undefined): number | null {
  const cleaned = (cell ?? '').replace(/[,\s원]/g, '');
  if (!/^\d+$/.test(cleaned)) return null;
  const amount = Number(cleaned);
  return amount > 0 ? amount : null;
}

export function buildPreview(table: PastedTable, itemColumn: number, amountColumn: number, ingredients: Ingredient[]): PreviewRow[] {
  const preview: PreviewRow[] = [];
  table.rows.forEach((row, index) => {
    const amount = readAmount(row[amountColumn]);
    if (amount === null) return;
    const item = (row[itemColumn] ?? '').trim();
    const found = ingredients.find((ingredient) => ingredient.name === item);
    preview.push({
      index,
      item,
      amount,
      match: found ? { ingredientId: found.id, before: found.purchasePrice } : null,
      skipped: false,
    });
  });
  return preview;
}

export function pickIngredient(rows: PreviewRow[], index: number, ingredient: Ingredient): PreviewRow[] {
  return rows.map((row) =>
    row.index === index ? { ...row, match: { ingredientId: ingredient.id, before: ingredient.purchasePrice }, skipped: false } : row,
  );
}

export function skipRow(rows: PreviewRow[], index: number): PreviewRow[] {
  return rows.map((row) => (row.index === index ? { ...row, skipped: true } : row));
}

export function applyPreview(data: AppData, rows: PreviewRow[]): { data: AppData; changed: number } {
  const ingredients = data.ingredients.map((ingredient) => ({ ...ingredient }));
  for (const row of rows) {
    if (!row.match || row.skipped) continue;
    const target = ingredients.find((ingredient) => ingredient.id === row.match?.ingredientId);
    if (target) target.purchasePrice = row.amount;
  }
  const changed = ingredients.filter((ingredient, i) => ingredient.purchasePrice !== data.ingredients[i].purchasePrice).length;
  return { data: { ...data, ingredients }, changed };
}
