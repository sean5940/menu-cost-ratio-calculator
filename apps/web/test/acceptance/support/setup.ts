import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach } from 'vitest';
import { resetBrowserState } from './dom';

// node 환경 단위 시험에도 걸리는 파일이라 window 가 없으면 아무것도 하지 않는다.
afterEach(async () => {
  if (typeof window === 'undefined') return;
  const { cleanup } = await import('@testing-library/react');
  cleanup();
});

beforeEach(() => {
  resetBrowserState();
});
