import { useCallback, useSyncExternalStore } from 'react';
import { loadDraft, saveDraft } from './draft';
import { emptyData, parseData, saveData, STORAGE_KEY, type AppData } from './store';

// 서버와 하이드레이션 첫 렌더가 같은 값을 보도록 서버 스냅샷은 모듈 상수로 고정한다.
const SERVER_DATA: AppData = emptyData();

const listeners = new Set<() => void>();

// 다른 탭이 쓴 값은 storage 이벤트로, 같은 탭이 쓴 값은 notify 로 구독자에게 알린다.
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function notify(): void {
  listeners.forEach((listener) => listener());
}

function readRaw(pick: () => Storage, key: string): string | null {
  try {
    return pick().getItem(key);
  } catch {
    return null;
  }
}

// 스냅샷은 매번 저장소 원문을 읽고, 원문 문자열이 같으면 앞서 만든 객체를 그대로 돌려준다.
// 같은 원문에 새 객체를 주면 useSyncExternalStore 가 렌더를 끝없이 되풀이한다.
let dataRaw: string | null = null;
let dataValue: AppData = SERVER_DATA;

function getDataSnapshot(): AppData {
  const raw = readRaw(() => window.localStorage, STORAGE_KEY);
  if (raw !== dataRaw) {
    dataRaw = raw;
    dataValue = parseData(raw);
  }
  return dataValue;
}

function getDataServerSnapshot(): AppData {
  return SERVER_DATA;
}

// 쓰기가 예외로 실패하면 원문이 그대로라 화면도 앞 값을 보인다.
function updateData(next: AppData): void {
  saveData(next);
  notify();
}

export function useAppData(): { data: AppData; update(next: AppData): void } {
  const data = useSyncExternalStore(subscribe, getDataSnapshot, getDataServerSnapshot);
  return { data, update: updateData };
}

const draftCache = new Map<string, { raw: string | null; value: unknown }>();

function getDraftSnapshot<T>(key: string): T | null {
  const raw = readRaw(() => window.sessionStorage, key);
  const cached = draftCache.get(key);
  if (cached !== undefined && cached.raw === raw) return cached.value as T | null;
  const value = loadDraft<T>(key);
  draftCache.set(key, { raw, value });
  return value;
}

function getDraftServerSnapshot(): null {
  return null;
}

export function useDraft<T>(key: string): [T | null, (next: T | null) => void] {
  const getSnapshot = useCallback(() => getDraftSnapshot<T>(key), [key]);
  const draft = useSyncExternalStore(subscribe, getSnapshot, getDraftServerSnapshot);
  const setDraft = useCallback(
    (next: T | null) => {
      saveDraft(key, next);
      notify();
    },
    [key],
  );
  return [draft, setDraft];
}
