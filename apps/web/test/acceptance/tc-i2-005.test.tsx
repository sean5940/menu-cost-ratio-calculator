// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { PricingScreen } from '../../components/pricing-screen';
import { createFirestorePreregisterClient } from '../../lib/preregister';
import { allEvents, eventually, eventsOf, queryKey, requireKey, textOf, typeInto } from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';
import { clearEmulatorData, emulatorHost, listPreregistrations } from './support/firestore-emulator';
import { clearDataLayer, dataLayerText } from './support/i2-dom';
import { seedConsent } from './support/seed';

// 에뮬레이터 왕복을 기다리는 단언은 첫 연결 비용까지 들어 기본 1.5초보다 길게 기다린다.
const NETWORK_WAIT_MS = 8000;

beforeEach(async () => {
  await clearEmulatorData();
});

test(
  'TC-menu-cost-ratio-calculator-i2-005 인쇄용 원가표 버튼으로 온 사전 등록은 source print_locked 와 plan yearly 를 싣고 이메일은 싣지 않는다',
  async () => {
    seedConsent();
    const user = userEvent.setup();
    const nav = createFakeNavigator();
    const client = createFirestorePreregisterClient({ emulatorHost: emulatorHost() });

    expect((await listPreregistrations()).count).toBe(0);

    // (가) 인쇄용 원가표 버튼으로 온 연 구독 등록
    const screen = render(<PricingScreen source="print_locked" navigator={nav} client={client} />);
    await typeInto(user, requireKey('03.email_input'), 'owner@example.com');
    await user.click(requireKey('03.plan_yearly'));
    await user.click(requireKey('03.preregister_submit'));
    await eventually(() => expect(textOf(queryKey('03.submit_done'))).toBe('등록되었습니다.'), NETWORK_WAIT_MS);

    const submitted = eventsOf('preregister_submitted');
    expect(submitted).toHaveLength(1);
    expect(submitted[0].params).toEqual({ plan: 'yearly', source: 'print_locked' });
    const lockedSubmitted = eventsOf('locked_preregister_submitted');
    expect(lockedSubmitted).toHaveLength(1);
    expect(lockedSubmitted[0].params).toEqual({ plan: 'yearly', source: 'print_locked' });
    const order = allEvents()
      .map((event) => event.name)
      .filter((name) => name === 'preregister_submitted' || name === 'locked_preregister_submitted');
    expect(order).toEqual(['preregister_submitted', 'locked_preregister_submitted']);
    expect(Object.keys(submitted[0].params).sort()).toEqual(['plan', 'source']);
    expect(Object.keys(lockedSubmitted[0].params).sort()).toEqual(['plan', 'source']);
    expect(dataLayerText()).not.toContain('owner@example.com');

    const afterYearly = await listPreregistrations();
    expect(afterYearly.count).toBe(1);
    expect([...afterYearly.documents[0].keys].sort()).toEqual(['createdAt', 'email', 'plan']);
    screen.unmount();
    clearDataLayer();

    // (나) 일반 진입(nav)의 월 구독 등록은 잠금 이벤트를 내지 않는다
    render(<PricingScreen source="nav" navigator={nav} client={client} />);
    await typeInto(user, requireKey('03.email_input'), 'cafe@example.com');
    await user.click(requireKey('03.preregister_submit'));
    await eventually(() => expect(textOf(queryKey('03.submit_done'))).toBe('등록되었습니다.'), NETWORK_WAIT_MS);

    const submittedNav = eventsOf('preregister_submitted');
    expect(submittedNav).toHaveLength(1);
    expect(submittedNav[0].params).toEqual({ plan: 'monthly', source: 'nav' });
    expect(eventsOf('locked_preregister_submitted')).toHaveLength(0);
    expect((await listPreregistrations()).count).toBe(2);
  },
  30000,
);
