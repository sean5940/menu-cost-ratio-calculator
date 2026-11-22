import { vi } from 'vitest';

// TC-002 가 `next/navigation` 을 이 모듈로 바꾼다. 구현이 다른 export 를 쓰면 그때 더한다.
export const routerMock = {
  push: vi.fn<(href: string) => void>(),
  back: vi.fn<() => void>(),
  replace: vi.fn<(href: string) => void>(),
  prefetch: vi.fn<(href: string) => void>(),
  forward: vi.fn<() => void>(),
  refresh: vi.fn<() => void>(),
};

// 호출마다 새로 만들면 의존 배열이 흔들려 렌더가 되풀이되므로 모듈 상수로 둔다.
const emptySearchParams = new URLSearchParams();
const emptyParams = {};

export function useRouter() {
  return routerMock;
}

export function useSearchParams() {
  return emptySearchParams;
}

export function usePathname() {
  return '/app/';
}

export function useParams() {
  return emptyParams;
}
