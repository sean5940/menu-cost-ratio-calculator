import type { Plan, PreregisterClient, PreregisterResult } from '../../../lib/preregister';

const PROJECT_ID = 'demo-menu-cost-ratio-calculator';
const DEFAULT_HOST = '127.0.0.1:8080';
const DATABASE = `projects/${PROJECT_ID}/databases/(default)/documents`;

export type PreregistrationField = { stringValue?: string; timestampValue?: string };
export type PreregistrationDocument = { keys: string[]; fields: Record<string, PreregistrationField> };

// emulators:exec 가 FIRESTORE_EMULATOR_HOST 를 넣으므로 그 값을 먼저 읽는다.
export function emulatorHost(): string {
  return process.env.FIRESTORE_EMULATOR_HOST ?? process.env.PREREGISTER_EMULATOR_HOST ?? DEFAULT_HOST;
}

// 연결 실패와 비 2xx 응답은 던진다. 환경 오류를 단언 실패로 가리지 않기 위해서다.
export async function clearEmulatorData(): Promise<void> {
  const response = await fetch(`http://${emulatorHost()}/emulator/v1/${DATABASE}`, { method: 'DELETE' });
  if (!response.ok) throw new Error(`에뮬레이터 비우기 실패: HTTP ${response.status}`);
}

// Authorization: Bearer owner 는 보안 규칙을 우회하는 관리자 읽기다.
export async function listPreregistrations(): Promise<{ count: number; documents: PreregistrationDocument[] }> {
  const response = await fetch(`http://${emulatorHost()}/v1/${DATABASE}/preregistrations`, {
    headers: { Authorization: 'Bearer owner' },
  });
  if (!response.ok) throw new Error(`사전 등록 읽기 실패: HTTP ${response.status}`);
  const body = (await response.json()) as { documents?: Array<{ fields?: Record<string, PreregistrationField> }> };
  const documents = (body.documents ?? []).map((document) => {
    const fields = document.fields ?? {};
    return { keys: Object.keys(fields), fields };
  });
  return { count: documents.length, documents };
}

// 첫 submit 은 안쪽 submit 을 바로 시작하고 그 결과를 release() 까지 붙잡는다. 둘째 호출부터는 그대로 통과한다.
export function holdFirstSubmit(inner: PreregisterClient): {
  client: PreregisterClient;
  release: () => void;
  submitCalls: () => number;
} {
  let calls = 0;
  let open: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    open = resolve;
  });
  const client: PreregisterClient = {
    async submit(email: string, plan: Plan): Promise<PreregisterResult> {
      calls += 1;
      const isFirst = calls === 1;
      const pending = inner.submit(email, plan);
      // 붙잡힌 동안 안쪽이 거부돼도 unhandled rejection 이 나지 않게 미리 받아 둔다.
      pending.catch(() => undefined);
      if (isFirst) await gate;
      return pending;
    },
  };
  return { client, release: () => open(), submitCalls: () => calls };
}
