import { describe, expect, it } from 'vitest';
import { DEFAULT_TARGET_RATIO, FREE_MENU_LIMIT, STORAGE_KEY } from './store';

describe('store 상수', () => {
  it('저장 키는 mcr.data.v1, 무료 메뉴 한도는 10개, 기본 목표 원가율은 30%다', () => {
    expect(STORAGE_KEY).toBe('mcr.data.v1');
    expect(FREE_MENU_LIMIT).toBe(10);
    expect(DEFAULT_TARGET_RATIO).toBe(30);
  });
});
