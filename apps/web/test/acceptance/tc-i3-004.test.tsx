// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { PricingScreen } from '../../components/pricing-screen';
import { createFirestorePreregisterClient } from '../../lib/preregister';
import { eventually, eventsOf, queryKey, requireKey, textOf, typeInto } from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';
import { clearEmulatorData, emulatorHost, listPreregistrations } from './support/firestore-emulator';
import { clearDataLayer } from './support/i2-dom';
import { parseSourceSafely, queryI3 } from './support/i3-dom';
import { seedConsent } from './support/seed';

// 에뮬레이터 왕복을 기다리는 단언은 첫 연결 비용까지 들어 기본 1.5초보다 길게 기다린다.
const NETWORK_WAIT_MS = 8000;

beforeEach(async () => {
  await clearEmulatorData();
});

test(
  'TC-menu-cost-ratio-calculator-i3-004 머리 메뉴·한도 진입의 가격 안내 조회와 사전 등록에는 잠금 이벤트가 나가지 않는다',
  async () => {
    seedConsent();
    const user = userEvent.setup();
    const nav = createFakeNavigator();
    const client = createFirestorePreregisterClient({ emulatorHost: emulatorHost() });

    expect((await listPreregistrations()).count).toBe(0);

    // (가) 머리 메뉴(nav) 진입의 월 구독 등록
    const navScreen = render(<PricingScreen source={parseSourceSafely('nav')} navigator={nav} client={client} />);
    await typeInto(user, requireKey('03.email_input'), 'cafe@example.com');
    await user.click(requireKey('03.preregister_submit'));
    expect(queryI3('03.locked_notice')).toBeNull();
    await eventually(() => expect(textOf(queryKey('03.submit_done'))).toBe('등록되었습니다.'), NETWORK_WAIT_MS);

    const navViewed = eventsOf('pricing_viewed');
    expect(navViewed).toHaveLength(1);
    expect(navViewed[0].params).toEqual({ source: 'nav' });
    const navSubmitted = eventsOf('preregister_submitted');
    expect(navSubmitted).toHaveLength(1);
    expect(navSubmitted[0].params).toEqual({ plan: 'monthly', source: 'nav' });
    expect(eventsOf('locked_pricing_viewed')).toHaveLength(0);
    expect(eventsOf('locked_preregister_submitted')).toHaveLength(0);
    expect((await listPreregistrations()).count).toBe(1);
    navScreen.unmount();
    clearDataLayer();

    // (나) 한도 도달 진입은 렌더만 한다
    const limitScreen = render(<PricingScreen source="limit_reached" navigator={nav} client={client} />);
    const limitViewed = eventsOf('pricing_viewed');
    expect(limitViewed).toHaveLength(1);
    expect(limitViewed[0].params).toEqual({ source: 'limit_reached' });
    expect(eventsOf('locked_pricing_viewed')).toHaveLength(0);
    limitScreen.unmount();
    clearDataLayer();

    // (다) 대조: 잠금 버튼 진입은 같은 조회에서 잠금 이벤트가 나간다
    render(<PricingScreen source={parseSourceSafely('history_locked')} navigator={nav} client={client} />);
    const lockedPricingViewed = eventsOf('pricing_viewed');
    expect(lockedPricingViewed).toHaveLength(1);
    expect(lockedPricingViewed[0].params).toEqual({ source: 'history_locked' });
    const lockedViewed = eventsOf('locked_pricing_viewed');
    expect(lockedViewed).toHaveLength(1);
    expect(lockedViewed[0].params).toEqual({ source: 'history_locked' });
  },
  30000,
);
