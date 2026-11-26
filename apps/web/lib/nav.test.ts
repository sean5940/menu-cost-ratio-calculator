import { describe, expect, it, vi } from 'vitest';
import { createAppNavigator, isLockedSource, LOCKED_SOURCE, parsePricingSource, ROUTES, type PricingSource } from './nav';

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => Array.from(map.keys())[index] ?? null,
    removeItem: (key) => {
      map.delete(key);
    },
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

function brokenStorage(): Storage {
  const fail = () => {
    throw new Error('저장소를 쓸 수 없음');
  };
  return { length: 0, clear: fail, getItem: fail, key: fail, removeItem: fail, setItem: fail };
}

function fakeRouter() {
  return { push: vi.fn<(href: string) => void>(), back: vi.fn<() => void>() };
}

describe('앱 안에서 왔는지 판정', () => {
  it('앱 안에서 이동한 적이 없으면 canGoBack 은 false 다', () => {
    const navigator = createAppNavigator(fakeRouter(), memoryStorage());

    expect(navigator.canGoBack()).toBe(false);
  });

  it('앱 안에서 push 한 뒤에는 다른 화면이 새로 만든 navigator 도 canGoBack 이 true 다', () => {
    const storage = memoryStorage();
    createAppNavigator(fakeRouter(), storage).push(ROUTES.pricing('nav'));

    const nextScreen = createAppNavigator(fakeRouter(), storage);

    expect(nextScreen.canGoBack()).toBe(true);
  });

  it('저장소를 읽다 예외가 나면 canGoBack 은 false 다', () => {
    const navigator = createAppNavigator(fakeRouter(), brokenStorage());

    expect(navigator.canGoBack()).toBe(false);
  });
});

describe('경로와 잠금 source 상수', () => {
  it('잠금 기능마다 가격 안내로 보낼 source 가 정해져 있다', () => {
    expect(LOCKED_SOURCE).toEqual({ history: 'history_locked', print: 'print_locked' });
  });

  it('첫 화면 경로는 `/` 다', () => {
    expect(ROUTES.home).toBe('/');
  });

  it('잠금 source 로 가격 안내 경로를 만들면 source 가 쿼리에 실린다', () => {
    expect(ROUTES.pricing('history_locked')).toBe('/pricing/?source=history_locked');
  });
});

describe('가격 안내 source 읽기', () => {
  it.each<PricingSource>(['limit_reached', 'nav', 'history_locked', 'print_locked'])(
    '쿼리 값이 %s 이면 그대로 돌려준다',
    (source) => {
      expect(parsePricingSource(source)).toBe(source);
    },
  );

  it.each([null, undefined, '', 'unknown', 'Nav', 'HISTORY_LOCKED', 'Print_Locked', ' print_locked'])(
    '쿼리 값이 %j 처럼 없거나 모르는 값이면 nav 를 돌려준다',
    (value) => {
      expect(parsePricingSource(value)).toBe('nav');
    },
  );

  it.each<[PricingSource, boolean]>([
    ['limit_reached', false],
    ['nav', false],
    ['history_locked', true],
    ['print_locked', true],
  ])('source 가 %s 이면 잠금 진입인지 %s 다', (source, expected) => {
    expect(isLockedSource(source)).toBe(expected);
  });
});

describe('이동', () => {
  it('push 하면 받은 주소 그대로 라우터에 이동을 요청한다', () => {
    const router = fakeRouter();

    createAppNavigator(router, memoryStorage()).push(ROUTES.pricing('limit_reached'));

    expect(router.push).toHaveBeenCalledExactlyOnceWith('/pricing/?source=limit_reached');
  });

  it('표지를 저장소에 못 남겨도 push 는 라우터에 이동을 요청한다', () => {
    const router = fakeRouter();

    createAppNavigator(router, brokenStorage()).push(ROUTES.ingredients);

    expect(router.push).toHaveBeenCalledExactlyOnceWith('/app/ingredients/');
  });
});
