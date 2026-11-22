import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { classifyFailure, createFirestorePreregisterClient, isValidEmail } from './preregister';

describe('이메일 형식 검사', () => {
  it('이름@도메인.최상위 꼴이면 받아들인다', () => {
    expect(isValidEmail('owner@example.com')).toBe(true);
  });

  it('@ 가 없으면 거부한다', () => {
    expect(isValidEmail('abc')).toBe(false);
  });

  it('가운데에 공백이 들어 있으면 거부한다', () => {
    expect(isValidEmail('a b@c.d')).toBe(false);
  });

  it('@ 뒤에 점이 없으면 거부한다', () => {
    expect(isValidEmail('x@y')).toBe(false);
  });

  it('254자는 받아들이고 255자는 거부한다', () => {
    const at254 = `${'a'.repeat(254 - '@b.co'.length)}@b.co`;
    expect(at254).toHaveLength(254);
    expect(isValidEmail(at254)).toBe(true);
    expect(isValidEmail(`a${at254}`)).toBe(false);
  });
});

describe('보내기 실패 분류', () => {
  it('Firestore 가 unavailable 을 던지면 연결 끊김으로 분류한다', () => {
    expect(classifyFailure(Object.assign(new Error('끊김'), { code: 'unavailable' }))).toBe('offline');
  });

  it('권한 거부 같은 다른 코드는 서버 실패로 분류한다', () => {
    expect(classifyFailure(Object.assign(new Error('거부'), { code: 'permission-denied' }))).toBe('server');
  });

  it('코드가 없는 일반 오류는 서버 실패로 분류한다', () => {
    expect(classifyFailure(new Error('알 수 없음'))).toBe('server');
  });
});

describe('운영 경로에서 보내기', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubEnv('PREREGISTER_EMULATOR_HOST', '');
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('브라우저가 오프라인이면 설정도 받지 않고 연결 끊김을 돌려준다', async () => {
    vi.stubGlobal('navigator', { onLine: false });

    const result = await createFirestorePreregisterClient().submit('owner@example.com', 'monthly');

    expect(result).toEqual({ ok: false, reason: 'offline' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('설정 요청이 제한 시간 안에 끝나지 않으면 연결 끊김을 돌려준다', async () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => undefined));

    const result = await createFirestorePreregisterClient({ timeoutMs: 20 }).submit('owner@example.com', 'yearly');

    expect(result).toEqual({ ok: false, reason: 'offline' });
  });

  it('설정 요청이 네트워크 오류로 던져지면 연결 끊김을 돌려준다', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    const result = await createFirestorePreregisterClient().submit('owner@example.com', 'monthly');

    expect(result).toEqual({ ok: false, reason: 'offline' });
  });

  it('설정 요청이 404 로 응답하면 서버 실패를 돌려준다', async () => {
    fetchMock.mockResolvedValue(new Response('없음', { status: 404 }));

    const result = await createFirestorePreregisterClient().submit('owner@example.com', 'monthly');

    expect(result).toEqual({ ok: false, reason: 'server' });
  });
});
