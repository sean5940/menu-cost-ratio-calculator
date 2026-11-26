import type { Ingredient } from '../../../lib/calc';
import { saveData, STORAGE_KEY } from '../../../lib/store';
import { beans, buildData, makeMenu, milk, recipeLine } from '../support/seed';

const syrup: Ingredient = { id: 'ing-syrup', name: '바닐라시럽', purchaseQty: 1000, unit: 'ml', purchasePrice: 12000 };

// 메모리 Storage 에 saveData 로 쓴 뒤 mcr.data.v1 문자열을 꺼낸다. 저장 꼴을 손으로 적지 않으려는 것이다.
export function storedDataString(): string {
  const map = new Map<string, string>();
  const storage: Storage = {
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
  const data = buildData({
    ingredients: [beans, milk, syrup],
    menus: [makeMenu('menu-vanilla-latte', '바닐라라테', 5000, [recipeLine(beans, 20, 0), recipeLine(milk, 200, 10), recipeLine(syrup, 20, 0)])],
    targetRatio: 30,
  });
  saveData(data, storage);
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) throw new Error('saveData 가 저장 문자열을 남기지 않았다(시험 준비 오류)');
  return raw;
}
