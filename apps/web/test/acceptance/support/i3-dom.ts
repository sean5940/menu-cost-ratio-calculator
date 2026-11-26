import { expect } from 'vitest';
import { parsePricingSource, type PricingSource } from '../../../lib/nav';

// 증분 3 Key 접두다. 값은 keys.md 그대로이고 lib 의 상수를 가져오지 않는다.
const I3_PREFIX = 'ux.menu_cost_ratio_calculator_i3.';

// short 는 '02.locked_group' 꼴이다. 브라우저 시험이 선택자 문자열로도 쓴다.
export function i3Selector(short: string): string {
  return `[data-ux-key="${I3_PREFIX}${short}"]`;
}

export function queryI3(short: string, root: ParentNode = document): HTMLElement | null {
  return root.querySelector<HTMLElement>(i3Selector(short));
}

export function queryAllI3(short: string, root: ParentNode = document): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(i3Selector(short)));
}

// 요소가 없으면 그 자리에서 AssertionError 로 멈춘다(null 을 눌러 TypeError 가 나지 않게).
export function requireI3(short: string, root: ParentNode = document): HTMLElement {
  const el = queryI3(short, root);
  expect(el, `UX Key i3 ${short}`).not.toBeNull();
  return el as HTMLElement;
}

// 아직 구현이 없으면 parsePricingSource 가 예외를 던질 수 있다.
// 그때는 'nav' 를 돌려줘 시험이 예외가 아니라 값 불일치(AssertionError)로 실패하게 한다.
export function parseSourceSafely(value: string | null): PricingSource {
  try {
    return parsePricingSource(value);
  } catch {
    return 'nav';
  }
}
