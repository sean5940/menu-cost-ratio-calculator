import { UNIT_LABEL, unitPrice } from './calc';
import type { Ingredient } from './calc';

const numberFormat = new Intl.NumberFormat('ko-KR');

export function formatWon(value: number): string {
  return `${numberFormat.format(value)}원`;
}

export function formatRatio(ratio: number): string {
  return `${ratio.toFixed(1)}%`;
}

export function formatUnitPrice(ingredient: Ingredient): string {
  // 소수 첫째 자리까지 반올림하고 `.0` 은 뗀다(30원/g, 2.5원/ml)
  const rounded = Math.round(unitPrice(ingredient) * 10) / 10;
  return `${numberFormat.format(rounded)}원/${UNIT_LABEL[ingredient.unit]}`;
}

export function formatPurchase(ingredient: Ingredient): string {
  return `${numberFormat.format(ingredient.purchaseQty)}${UNIT_LABEL[ingredient.unit]}`;
}

// 앞뒤 공백과 쉼표를 지운 뒤 읽는다. 빈 값과 숫자가 아닌 글자는 NaN 이다.
// Infinity 는 저장하면 JSON 에서 null 이 되므로 유한한 수만 받는다
export function parseNumberInput(text: string): number {
  const cleaned = text.replace(/,/g, '').trim();
  if (cleaned === '') return NaN;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : NaN;
}
