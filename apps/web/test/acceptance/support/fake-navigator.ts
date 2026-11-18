import { vi, type Mock } from 'vitest';

export type FakeNavigator = {
  push: Mock<(href: string) => void>;
  back: Mock<() => void>;
  canGoBack: Mock<() => boolean>;
};

// canGoBack 기본값은 true 다(앱 안에서 온 경우). 호출 횟수는 시험 전체 누적이다.
export function createFakeNavigator(options: { canGoBack?: boolean } = {}): FakeNavigator {
  const canGoBack = options.canGoBack ?? true;
  return {
    push: vi.fn<(href: string) => void>(),
    back: vi.fn<() => void>(),
    canGoBack: vi.fn<() => boolean>(() => canGoBack),
  };
}
