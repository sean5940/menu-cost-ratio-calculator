import type { Firestore } from 'firebase/firestore/lite';

export type Plan = 'monthly' | 'yearly';
export const PREREGISTER_COLLECTION = 'preregistrations';
export const EMULATOR_PROJECT_ID = 'demo-menu-cost-ratio-calculator';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX_LENGTH = 254;
const APP_NAME = 'preregister';
const DEFAULT_TIMEOUT_MS = 10000;
const WEB_CONFIG_PATH = '/__/firebase/init.json';

export function isValidEmail(email: string): boolean {
  return email.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(email);
}

export type PreregisterResult = { ok: true } | { ok: false; reason: 'offline' | 'server' };
export interface PreregisterClient { submit(email: string, plan: Plan): Promise<PreregisterResult> }

// Firestore 가 연결할 수 없다는 뜻으로 던지는 unavailable 만 연결 끊김으로 본다. 그 밖의 오류는 서버 쪽 실패다.
export function classifyFailure(error: unknown): 'offline' | 'server' {
  const code = typeof error === 'object' && error !== null ? (error as { code?: unknown }).code : undefined;
  return code === 'unavailable' ? 'offline' : 'server';
}

// 에뮬레이터는 호스트와 포트를 한 문자열로 받는다. IPv6 는 [::1]:8080 꼴이라 마지막 ':' 로 나누고 대괄호를 뗀다.
function splitHost(emulatorHost: string): { host: string; port: number } {
  const colon = emulatorHost.lastIndexOf(':');
  return {
    host: emulatorHost.slice(0, colon).replace(/^\[|\]$/g, ''),
    port: Number(emulatorHost.slice(colon + 1)),
  };
}

// 운영에서는 Firebase Hosting 이 내주는 설정을 읽는다. 못 읽은 이유가 연결이면 offline, 응답이 틀리면 server 로 가른다.
async function readWebConfig(): Promise<Record<string, string>> {
  let response: Response;
  try {
    response = await fetch(WEB_CONFIG_PATH);
  } catch {
    throw Object.assign(new Error('Firebase 설정을 받지 못했습니다'), { code: 'unavailable' });
  }
  if (!response.ok) throw new Error(`Firebase 설정 응답 ${response.status}`);
  return (await response.json()) as Record<string, string>;
}

const connectedHosts = new Set<string>();

async function openDatabase(emulatorHost: string): Promise<Firestore> {
  const [{ getApps, initializeApp }, { getFirestore, connectFirestoreEmulator }] = await Promise.all([
    import('firebase/app'),
    import('firebase/firestore/lite'),
  ]);
  let app = getApps().find((candidate) => candidate.name === APP_NAME);
  if (!app) {
    const options = emulatorHost ? { projectId: EMULATOR_PROJECT_ID } : await readWebConfig();
    app = initializeApp(options, APP_NAME);
  }
  const db = getFirestore(app);
  if (emulatorHost && !connectedHosts.has(emulatorHost)) {
    const { host, port } = splitHost(emulatorHost);
    connectFirestoreEmulator(db, host, port);
    connectedHosts.add(emulatorHost);
  }
  return db;
}

export function createFirestorePreregisterClient(options?: { emulatorHost?: string; timeoutMs?: number }): PreregisterClient {
  const emulatorHost = options?.emulatorHost ?? process.env.PREREGISTER_EMULATOR_HOST ?? '';
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  async function attempt(email: string, plan: Plan): Promise<PreregisterResult> {
    try {
      const db = await openDatabase(emulatorHost);
      const { addDoc, collection, serverTimestamp } = await import('firebase/firestore/lite');
      await addDoc(collection(db, PREREGISTER_COLLECTION), { email, plan, createdAt: serverTimestamp() });
      return { ok: true };
    } catch (error) {
      return { ok: false, reason: classifyFailure(error) };
    }
  }

  return {
    async submit(email, plan) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, reason: 'offline' };
      let timer: ReturnType<typeof setTimeout> | undefined;
      const timedOut = new Promise<PreregisterResult>((resolve) => {
        timer = setTimeout(() => resolve({ ok: false, reason: 'offline' }), timeoutMs);
      });
      try {
        return await Promise.race([attempt(email, plan), timedOut]);
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
