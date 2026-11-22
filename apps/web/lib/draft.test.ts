import { describe, expect, it } from 'vitest';
import { MENU_DRAFT_KEY, loadDraft, saveDraft, type MenuDraft } from './draft';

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

// 읽기·쓰기가 모두 예외를 던지는 저장소(사생활 보호 모드·용량 초과를 흉내 낸다).
function brokenStorage(): Storage {
  const fail = () => {
    throw new Error('저장소를 쓸 수 없음');
  };
  return { length: 0, clear: fail, getItem: fail, key: fail, removeItem: fail, setItem: fail };
}

const menuDraft: MenuDraft = {
  menuId: null,
  name: '카페라테',
  price: '4,500',
  lines: [{ ingredientId: 'ing-beans', qty: '20', lossRate: '' }],
};

describe('초안 읽기', () => {
  it('저장한 초안이 없으면 null 을 돌려준다', () => {
    expect(loadDraft<MenuDraft>(MENU_DRAFT_KEY, memoryStorage())).toBeNull();
  });

  it('저장한 초안을 다시 읽으면 입력한 글자 그대로 돌아온다', () => {
    const storage = memoryStorage();
    saveDraft(MENU_DRAFT_KEY, menuDraft, storage);

    expect(loadDraft<MenuDraft>(MENU_DRAFT_KEY, storage)).toEqual(menuDraft);
  });

  it('저장된 값이 JSON 이 아니면 null 을 돌려준다', () => {
    const storage = memoryStorage();
    storage.setItem(MENU_DRAFT_KEY, '{깨진 값');

    expect(loadDraft<MenuDraft>(MENU_DRAFT_KEY, storage)).toBeNull();
  });

  it('저장소를 읽다 예외가 나면 null 을 돌려준다', () => {
    expect(loadDraft<MenuDraft>(MENU_DRAFT_KEY, brokenStorage())).toBeNull();
  });

  it('window 가 없는 환경에서 저장소를 안 넘겨도 null 을 돌려준다', () => {
    expect(loadDraft<MenuDraft>(MENU_DRAFT_KEY)).toBeNull();
  });
});

describe('초안 쓰기', () => {
  it('null 을 저장하면 그 키의 초안이 지워져 다시 읽어도 null 이다', () => {
    const storage = memoryStorage();
    saveDraft(MENU_DRAFT_KEY, menuDraft, storage);

    saveDraft(MENU_DRAFT_KEY, null, storage);

    expect(storage.getItem(MENU_DRAFT_KEY)).toBeNull();
    expect(loadDraft<MenuDraft>(MENU_DRAFT_KEY, storage)).toBeNull();
  });

  it('저장소를 쓰다 예외가 나도 예외를 밖으로 던지지 않는다', () => {
    expect(() => saveDraft(MENU_DRAFT_KEY, menuDraft, brokenStorage())).not.toThrow();
    expect(() => saveDraft(MENU_DRAFT_KEY, null, brokenStorage())).not.toThrow();
  });

  it('window 가 없는 환경에서 저장소를 안 넘겨도 예외를 던지지 않는다', () => {
    expect(() => saveDraft(MENU_DRAFT_KEY, menuDraft)).not.toThrow();
  });
});
