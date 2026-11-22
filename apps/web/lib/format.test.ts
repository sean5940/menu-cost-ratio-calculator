import { describe, expect, it } from 'vitest';
import type { Ingredient } from './calc';
import { formatPurchase, formatRatio, formatUnitPrice, formatWon, parseNumberInput } from './format';

function ingredient(purchaseQty: number, unit: Ingredient['unit'], purchasePrice: number): Ingredient {
  return { id: 'i', name: '재료', purchaseQty, unit, purchasePrice };
}

describe('formatWon', () => {
  it('천 단위 쉼표를 찍고 원을 붙인다', () => {
    expect(formatWon(1156)).toBe('1,156원');
  });

  it('0원은 0원으로, 음수는 앞에 마이너스를 붙여 보인다', () => {
    expect(formatWon(0)).toBe('0원');
    expect(formatWon(-1200)).toBe('-1,200원');
  });
});

describe('formatRatio', () => {
  it('소수 첫째 자리까지 보이고 딱 떨어지는 값도 .0 을 남긴다', () => {
    expect(formatRatio(25.7)).toBe('25.7%');
    expect(formatRatio(30)).toBe('30.0%');
  });
});

describe('formatUnitPrice', () => {
  it('단위당 단가가 정수면 소수점 없이 보인다(30원/g)', () => {
    expect(formatUnitPrice(ingredient(1000, 'g', 30000))).toBe('30원/g');
  });

  it('단위당 단가가 소수 첫째 자리까지 떨어지면 그대로 보인다(2.5원/ml)', () => {
    expect(formatUnitPrice(ingredient(1000, 'ml', 2500))).toBe('2.5원/ml');
  });

  it('단위당 단가가 길게 이어지면 소수 첫째 자리로 반올림한다(2.666원이면 2.7원)', () => {
    expect(formatUnitPrice(ingredient(1500, 'ml', 4000))).toBe('2.7원/ml');
  });

  it('개 단위는 개로 보이고 천 단위 단가에는 쉼표를 찍는다', () => {
    expect(formatUnitPrice(ingredient(1, 'ea', 1500))).toBe('1,500원/개');
  });
});

describe('formatPurchase', () => {
  it('구매량에 천 단위 쉼표와 단위를 붙인다', () => {
    expect(formatPurchase(ingredient(1000, 'g', 30000))).toBe('1,000g');
    expect(formatPurchase(ingredient(30, 'ea', 9000))).toBe('30개');
  });
});

describe('parseNumberInput', () => {
  it('빈 입력과 공백뿐인 입력은 NaN 이다', () => {
    expect(parseNumberInput('')).toBeNaN();
    expect(parseNumberInput('   ')).toBeNaN();
  });

  it('쉼표와 앞뒤 공백을 지우고 숫자로 읽는다', () => {
    expect(parseNumberInput(' 1,000 ')).toBe(1000);
    expect(parseNumberInput('2.5')).toBe(2.5);
  });

  it('숫자가 아닌 글자가 섞이면 NaN 이다', () => {
    expect(parseNumberInput('abc')).toBeNaN();
  });

  it('Infinity 처럼 유한하지 않은 값은 NaN 이다', () => {
    expect(parseNumberInput('Infinity')).toBeNaN();
    expect(parseNumberInput('1e400')).toBeNaN();
  });
});
