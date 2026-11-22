import { readFileSync } from 'node:fs';
import { initializeApp } from 'firebase/app';
import {
  addDoc,
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  getDocs,
  getFirestore,
  serverTimestamp,
  updateDoc,
  type Firestore,
} from 'firebase/firestore/lite';
import { beforeAll, describe, expect, it } from 'vitest';
import { EMULATOR_PROJECT_ID, PREREGISTER_COLLECTION } from './preregister';

const rulesText = readFileSync(new URL('../../../firestore.rules', import.meta.url), 'utf8');
const rulesCode = rulesText
  .split('\n')
  .filter((line) => !line.trim().startsWith('//'))
  .join('\n');

function allowStatements(): Array<{ operations: string[]; condition: string }> {
  return [...rulesCode.matchAll(/allow\s+([a-z, ]+?)\s*:\s*if\s+([^;]+);/g)].map((match) => ({
    operations: match[1].split(',').map((operation) => operation.trim()),
    condition: match[2].replace(/\s+/g, ' ').trim(),
  }));
}

describe('firestore.rules 글', () => {
  it('create 만 조건부로 열고 나머지 연산은 모두 false 로 막는다', () => {
    const statements = allowStatements();
    const createStatements = statements.filter((statement) => statement.operations.includes('create'));

    expect(createStatements).toHaveLength(1);
    expect(createStatements[0].operations).toEqual(['create']);
    const others = statements.filter((statement) => !statement.operations.includes('create'));
    expect(others.length).toBeGreaterThan(0);
    for (const statement of others) expect(statement.condition).toBe('false');
  });

  it('create 조건이 키 셋·이메일 길이와 꼴·요금 주기·서버 시각을 모두 건다', () => {
    const create = allowStatements().find((statement) => statement.operations.includes('create'));

    expect(create?.condition).toContain(`keys().hasOnly(['email', 'plan', 'createdAt'])`);
    expect(create?.condition).toContain(`keys().hasAll(['email', 'plan', 'createdAt'])`);
    expect(create?.condition).toContain('email is string');
    expect(create?.condition).toContain('email.size() <= 254');
    expect(create?.condition).toContain('email.matches(');
    expect(create?.condition).toContain(`plan in ['monthly', 'yearly']`);
    expect(create?.condition).toContain('createdAt == request.time');
  });
});

// 규칙이 실제로 도는지는 에뮬레이터가 있어야 안다. emulators:exec 가 FIRESTORE_EMULATOR_HOST 를 넣는다.
const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;

async function expectDenied(work: Promise<unknown>): Promise<void> {
  await expect(work).rejects.toMatchObject({ code: 'permission-denied' });
}

describe.skipIf(!emulatorHost)('firestore.rules 에뮬레이터', () => {
  let db: Firestore;
  const validDocument = () => ({ email: 'owner@example.com', plan: 'monthly', createdAt: serverTimestamp() });

  beforeAll(() => {
    const host = emulatorHost ?? '';
    const colon = host.lastIndexOf(':');
    // 인수 시험(TC-008)과 같은 에뮬레이터에서 돌아도 문서 수가 섞이지 않게 projectId 를 따로 쓴다.
    const app = initializeApp({ projectId: `${EMULATOR_PROJECT_ID}-rules` }, 'rules-test');
    db = getFirestore(app);
    connectFirestoreEmulator(db, host.slice(0, colon).replace(/^\[|\]$/g, ''), Number(host.slice(colon + 1)));
  });

  it('올바른 키·이메일·요금 주기·서버 시각이면 문서를 만들 수 있다', async () => {
    const ref = await addDoc(collection(db, PREREGISTER_COLLECTION), validDocument());

    expect(ref.id).not.toBe('');
  });

  it('길이가 254자인 이메일은 만들 수 있고 255자는 거부한다', async () => {
    const at254 = `${'a'.repeat(249)}@b.co`;

    await addDoc(collection(db, PREREGISTER_COLLECTION), { ...validDocument(), email: at254 });
    await expectDenied(addDoc(collection(db, PREREGISTER_COLLECTION), { ...validDocument(), email: `a${at254}` }));
  });

  it('만든 문서를 고치려 하면 거부한다', async () => {
    const ref = await addDoc(collection(db, PREREGISTER_COLLECTION), validDocument());

    await expectDenied(updateDoc(ref, { plan: 'yearly' }));
  });

  it('만든 문서를 지우려 하면 거부한다', async () => {
    const ref = await addDoc(collection(db, PREREGISTER_COLLECTION), validDocument());

    await expectDenied(deleteDoc(ref));
  });

  it('등록 목록을 읽으려 하면 거부한다', async () => {
    await expectDenied(getDocs(collection(db, PREREGISTER_COLLECTION)));
  });

  it('요금 주기가 monthly·yearly 가 아니면 거부한다', async () => {
    await expectDenied(addDoc(collection(db, PREREGISTER_COLLECTION), { ...validDocument(), plan: 'weekly' }));
  });

  it('정해진 키 밖의 키가 하나라도 더 있으면 거부한다', async () => {
    await expectDenied(addDoc(collection(db, PREREGISTER_COLLECTION), { ...validDocument(), note: '추가' }));
  });

  it('이메일에 공백이 들어 있으면 거부한다', async () => {
    await expectDenied(addDoc(collection(db, PREREGISTER_COLLECTION), { ...validDocument(), email: 'a b@c.d' }));
  });

  it('등록 시각을 서버 시각 대신 클라이언트 시각으로 보내면 거부한다', async () => {
    await expectDenied(addDoc(collection(db, PREREGISTER_COLLECTION), { ...validDocument(), createdAt: new Date() }));
  });

  it('다른 컬렉션에는 올바른 문서라도 만들 수 없다', async () => {
    await expectDenied(addDoc(collection(db, 'others'), validDocument()));
  });
});
