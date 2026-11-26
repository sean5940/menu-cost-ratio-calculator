import { expect } from 'vitest';

const I2_PREFIX = 'ux.menu_cost_ratio_calculator_i2.';
const BASE_PREFIX = 'ux.menu_cost_ratio_calculator.';

// 이 증분 Key 다. short 는 '01.cta_top' 꼴이다.
export function i2Selector(short: string): string {
  return `[data-ux-key="${I2_PREFIX}${short}"]`;
}

// 증분 1 Key 다. 브라우저 시험이 선택자 문자열로 쓴다.
export function baseSelector(short: string): string {
  return `[data-ux-key="${BASE_PREFIX}${short}"]`;
}

export function queryI2(short: string, root: ParentNode = document): HTMLElement | null {
  return root.querySelector<HTMLElement>(i2Selector(short));
}

export function queryAllI2(short: string, root: ParentNode = document): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(i2Selector(short)));
}

// 요소가 없으면 그 자리에서 AssertionError 로 멈춘다(null 을 눌러 TypeError 가 나지 않게).
export function requireI2(short: string, root: ParentNode = document): HTMLElement {
  const el = queryI2(short, root);
  expect(el, `UX Key i2 ${short}`).not.toBeNull();
  return el as HTMLElement;
}

// dataLayer 만 비운다. 저장소(동의 값 등)는 그대로 둔다.
export function clearDataLayer(): void {
  Reflect.deleteProperty(window, 'dataLayer');
}

// dataLayer 항목은 배열이거나 gtag 의 arguments 객체라 Array.from 으로 풀어 글자로 만든다.
export function dataLayerText(): string {
  const layer = (window as unknown as { dataLayer?: unknown }).dataLayer;
  if (!Array.isArray(layer)) return '[]';
  const entries = layer.map((entry: unknown) =>
    typeof entry === 'object' && entry !== null ? Array.from(entry as ArrayLike<unknown>) : entry,
  );
  return JSON.stringify(entries);
}
