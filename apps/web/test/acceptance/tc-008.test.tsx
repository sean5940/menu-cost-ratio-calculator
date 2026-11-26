// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { PricingScreen } from '../../components/pricing-screen';
import { createFirestorePreregisterClient } from '../../lib/preregister';
import {
  eventually,
  eventsOf,
  isDisabled,
  queryKey,
  requireKey,
  restoreOnLine,
  setOnLine,
  textOf,
  typeInto,
  valueOf,
} from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';
import { clearEmulatorData, emulatorHost, holdFirstSubmit, listPreregistrations } from './support/firestore-emulator';
import { seedConsent } from './support/seed';

// 에뮬레이터 왕복을 기다리는 단언은 첫 연결 비용까지 들어 기본 1.5초보다 길게 기다린다.
const NETWORK_WAIT_MS = 8000;

let held: ReturnType<typeof holdFirstSubmit> | null = null;

beforeEach(async () => {
  await clearEmulatorData();
});

afterEach(() => {
  restoreOnLine();
  held?.release();
});

test(
  'TC-menu-cost-ratio-calculator-008 사전 등록은 성공·형식 오류·연결 끊김을 각각 알리고 성공만 저장소에 한 건 남긴다',
  async () => {
    seedConsent();
    const user = userEvent.setup();
    const nav = createFakeNavigator();
    const hold = holdFirstSubmit(createFirestorePreregisterClient({ emulatorHost: emulatorHost() }));
    held = hold;

    expect((await listPreregistrations()).count).toBe(0);

    const screen = render(<PricingScreen source="nav" navigator={nav} client={hold.client} />);
    await typeInto(user, requireKey('03.email_input'), 'abc');
    await user.click(requireKey('03.preregister_submit'));
    expect(textOf(queryKey('03.email_error'))).toBe(
      '이메일 형식이 아닙니다. name@example.com 처럼 @ 뒤에 주소를 넣어 주세요.',
    );
    expect(document.activeElement).toBe(queryKey('03.email_input'));
    expect((await listPreregistrations()).count).toBe(0);
    expect(eventsOf('preregister_submitted')).toHaveLength(0);

    await typeInto(user, requireKey('03.email_input'), 'owner@example.com');
    await user.click(requireKey('03.plan_yearly'));
    await user.click(requireKey('03.preregister_submit'));
    await eventually(() => expect(textOf(queryKey('03.preregister_submit'))).toContain('보내는 중'));
    expect(isDisabled(queryKey('03.preregister_submit'))).toBe(true);
    expect(isDisabled(queryKey('03.email_input'))).toBe(true);
    expect(hold.submitCalls()).toBe(1);
    hold.release();

    await eventually(() => expect(textOf(queryKey('03.submit_done'))).toBe('등록되었습니다.'), NETWORK_WAIT_MS);
    expect(queryKey('03.back_to_app')).not.toBeNull();
    const stored = await listPreregistrations();
    expect(stored.count).toBe(1);
    expect([...stored.documents[0].keys].sort()).toEqual(['createdAt', 'email', 'plan']);
    expect(stored.documents[0].fields.email?.stringValue).toBe('owner@example.com');
    expect(stored.documents[0].fields.plan?.stringValue).toBe('yearly');
    expect(typeof stored.documents[0].fields.createdAt?.timestampValue).toBe('string');
    const submitted = eventsOf('preregister_submitted');
    expect(submitted).toHaveLength(1);
    expect(submitted[0].params).toEqual({ plan: 'yearly', source: 'nav' });
    expect(JSON.stringify(submitted[0].params)).not.toContain('owner@example.com');
    screen.unmount();

    render(<PricingScreen source="nav" navigator={nav} client={hold.client} />);
    setOnLine(false);
    await typeInto(user, requireKey('03.email_input'), 'cafe@example.com');
    await user.click(requireKey('03.preregister_submit'));
    await eventually(() =>
      expect(textOf(queryKey('03.submit_failed'))).toBe(
        '연결이 끊겨 보내지 못했습니다. 입력한 이메일은 그대로 있습니다.',
      ),
    );
    expect(textOf(queryKey('03.retry'))).toBe('다시 보내기');
    expect(valueOf(queryKey('03.email_input'))).toBe('cafe@example.com');
    expect((await listPreregistrations()).count).toBe(1);
    expect(eventsOf('preregister_submitted')).toHaveLength(1);

    setOnLine(true);
    await user.click(requireKey('03.retry'));
    await eventually(() => expect(textOf(queryKey('03.submit_done'))).toBe('등록되었습니다.'), NETWORK_WAIT_MS);
    await eventually(async () => expect((await listPreregistrations()).count).toBe(2), NETWORK_WAIT_MS);
  },
  30000,
);
