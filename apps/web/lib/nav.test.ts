import { describe, expect, it, vi } from 'vitest';
import { createAppNavigator, ROUTES } from './nav';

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
