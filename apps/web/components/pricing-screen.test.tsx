// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi, type Mock } from 'vitest';
import type { PreregisterClient, PreregisterResult } from '../lib/preregister';
import { allEvents, eventsOf, eventually, queryKey, requireKey, textOf, typeInto, valueOf } from '../test/acceptance/support/dom';
import { createFakeNavigator } from '../test/acceptance/support/fake-navigator';
import { queryI3 } from '../test/acceptance/support/i3-dom';
import { seedConsent } from '../test/acceptance/support/seed';
import { PricingScreen } from './pricing-screen';

describe('한도 안내', () => {
  test('메뉴 한도에 막혀 가격 안내를 열면 맨 위에 한도 안내만 보이고 잠금 진입 안내는 없다', () => {
    render(<PricingScreen source="limit_reached" navigator={createFakeNavigator()} />);

    expect(queryKey('03.limit_notice')).not.toBeNull();
    expect(queryI3('03.locked_notice')).toBeNull();
  });

  test('유료 기능 링크로 가격 안내를 열면 한도 안내도 잠금 진입 안내도 없다', () => {
    render(<PricingScreen source="nav" navigator={createFakeNavigator()} />);

    expect(queryKey('03.limit_notice')).toBeNull();
    expect(queryI3('03.locked_notice')).toBeNull();
  });
});

describe('잠금 진입 안내', () => {
  test.each([
    {
      name: '단가 변동 이력',
      source: 'history_locked' as const,
      notice: '단가 변동 이력은 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.',
    },
    {
      name: '인쇄용 원가표',
      source: 'print_locked' as const,
      notice: '인쇄용 원가표는 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.',
    },
  ])('$name 잠금 링크로 가격 안내를 열면 맨 위에 그 기능의 준비 중 안내만 보이고 한도 안내는 없다', ({ source, notice }) => {
    render(<PricingScreen source={source} navigator={createFakeNavigator()} />);

    expect(textOf(queryI3('03.locked_notice'))).toBe(notice);
    expect(queryKey('03.limit_notice')).toBeNull();
  });
});

describe('가격 노출 이벤트', () => {
  test('인쇄용 원가표 잠금 링크로 열면 가격 노출 뒤에 잠금 가격 노출이 같은 진입 경로로 한 번씩 나간다', () => {
    seedConsent();
    render(<PricingScreen source="print_locked" navigator={createFakeNavigator()} />);

    const viewed = allEvents().filter((event) => event.name === 'pricing_viewed' || event.name === 'locked_pricing_viewed');
    expect(viewed.map((event) => [event.name, event.params])).toEqual([
      ['pricing_viewed', { source: 'print_locked' }],
      ['locked_pricing_viewed', { source: 'print_locked' }],
    ]);
  });

  test.each(['nav', 'limit_reached'] as const)('진입 경로가 %s 이면 가격 노출만 나가고 잠금 가격 노출은 없다', (source) => {
    seedConsent();
    render(<PricingScreen source={source} navigator={createFakeNavigator()} />);

    expect(eventsOf('pricing_viewed').map((event) => event.params)).toEqual([{ source }]);
    expect(eventsOf('locked_pricing_viewed')).toHaveLength(0);
  });
});

describe('닫기', () => {
  test('앱 안에서 넘어왔을 때 닫기를 누르면 앞 화면으로 돌아간다', async () => {
    const user = userEvent.setup();
    const nav = createFakeNavigator({ canGoBack: true });
    render(<PricingScreen source="nav" navigator={nav} />);

    await user.click(requireKey('03.close'));

    expect(nav.back).toHaveBeenCalledTimes(1);
    expect(nav.push).not.toHaveBeenCalled();
  });

  test('검색에서 바로 들어왔을 때 닫기를 누르면 메뉴 원가 화면으로 간다', async () => {
    const user = userEvent.setup();
    const nav = createFakeNavigator({ canGoBack: false });
    render(<PricingScreen source="nav" navigator={nav} />);

    await user.click(requireKey('03.close'));

    expect(nav.push).toHaveBeenCalledWith('/app/');
    expect(nav.back).not.toHaveBeenCalled();
  });
});

// 저장소 대신 넣는 클라이언트. 결과를 차례로 정해 두면 submit 이 그 순서대로 돌려준다.
function fakeClient(...results: PreregisterResult[]): { submit: Mock<PreregisterClient['submit']> } {
  const submit = vi.fn<PreregisterClient['submit']>();
  for (const result of results) submit.mockResolvedValueOnce(result);
  return { submit };
}

describe('사전 등록', () => {
  test('형식이 틀린 이메일로 출시 알림 받기를 누르면 보내지 않고 오류 문구를 띄운 채 입력란에 포커스를 둔다', async () => {
    const user = userEvent.setup();
    const client = fakeClient();
    render(<PricingScreen source="nav" navigator={createFakeNavigator()} client={client} />);

    await typeInto(user, requireKey('03.email_input'), 'abc');
    await user.click(requireKey('03.preregister_submit'));

    expect(client.submit).not.toHaveBeenCalled();
    expect(queryKey('03.email_error')).not.toBeNull();
    expect(document.activeElement).toBe(queryKey('03.email_input'));
  });

  test('연 구독을 골라 올바른 이메일을 보내면 그 주소와 연 구독으로 한 번 보낸다', async () => {
    const user = userEvent.setup();
    const client = fakeClient({ ok: true });
    render(<PricingScreen source="nav" navigator={createFakeNavigator()} client={client} />);

    await typeInto(user, requireKey('03.email_input'), 'owner@example.com');
    await user.click(requireKey('03.plan_yearly'));
    await user.click(requireKey('03.preregister_submit'));

    expect(client.submit).toHaveBeenCalledTimes(1);
    expect(client.submit).toHaveBeenCalledWith('owner@example.com', 'yearly');
  });

  test.each([
    { cause: '저장소가 거절해', reason: 'server' as const, message: '보내지 못했습니다. 잠시 뒤 다시 보내 주세요.' },
    { cause: '연결이 끊겨', reason: 'offline' as const, message: '연결이 끊겨 보내지 못했습니다. 입력한 이메일은 그대로 있습니다.' },
  ])('$cause 보내기에 실패하면 그 까닭에 맞는 문구와 다시 보내기 버튼이 보이고 이메일은 남는다', async ({ reason, message }) => {
    const user = userEvent.setup();
    render(<PricingScreen source="nav" navigator={createFakeNavigator()} client={fakeClient({ ok: false, reason })} />);

    await typeInto(user, requireKey('03.email_input'), 'cafe@example.com');
    await user.click(requireKey('03.preregister_submit'));

    await eventually(() => expect(textOf(queryKey('03.submit_failed'))).toBe(message));
    expect(textOf(queryKey('03.retry'))).toBe('다시 보내기');
    expect(valueOf(queryKey('03.email_input'))).toBe('cafe@example.com');
  });

  test('실패한 뒤 다시 보내기를 누르면 같은 이메일과 요금 주기로 다시 보내 등록 완료 문구가 보인다', async () => {
    const user = userEvent.setup();
    const client = fakeClient({ ok: false, reason: 'server' }, { ok: true });
    render(<PricingScreen source="nav" navigator={createFakeNavigator()} client={client} />);
    await typeInto(user, requireKey('03.email_input'), 'cafe@example.com');
    await user.click(requireKey('03.preregister_submit'));
    await eventually(() => expect(queryKey('03.retry')).not.toBeNull());

    await user.click(requireKey('03.retry'));

    await eventually(() => expect(textOf(queryKey('03.submit_done'))).toBe('등록되었습니다.'));
    expect(client.submit).toHaveBeenNthCalledWith(2, 'cafe@example.com', 'monthly');
  });

  test('보내는 중에 출시 알림 받기를 한 번 더 눌러도 저장소에는 한 번만 보낸다', async () => {
    const user = userEvent.setup();
    const client = { submit: vi.fn<PreregisterClient['submit']>(() => new Promise<PreregisterResult>(() => undefined)) };
    render(<PricingScreen source="nav" navigator={createFakeNavigator()} client={client} />);
    await typeInto(user, requireKey('03.email_input'), 'cafe@example.com');

    await user.click(requireKey('03.preregister_submit'));
    await user.click(requireKey('03.preregister_submit'));

    expect(client.submit).toHaveBeenCalledTimes(1);
  });
});

describe('사전 등록 이벤트의 진입 경로', () => {
  test('단가 변동 이력 잠금 링크로 와서 실패한 뒤 다시 보내기로 등록하면 두 등록 이벤트가 그 진입 경로를 싣고 한 번씩 나간다', async () => {
    seedConsent();
    const user = userEvent.setup();
    const client = fakeClient({ ok: false, reason: 'offline' }, { ok: true });
    render(<PricingScreen source="history_locked" navigator={createFakeNavigator()} client={client} />);
    await typeInto(user, requireKey('03.email_input'), 'cafe@example.com');
    await user.click(requireKey('03.preregister_submit'));
    await eventually(() => expect(queryKey('03.retry')).not.toBeNull());

    await user.click(requireKey('03.retry'));

    await eventually(() => expect(queryKey('03.submit_done')).not.toBeNull());
    const expected = [{ plan: 'monthly', source: 'history_locked' }];
    expect(eventsOf('preregister_submitted').map((event) => event.params)).toEqual(expected);
    expect(eventsOf('locked_preregister_submitted').map((event) => event.params)).toEqual(expected);
  });

  test('메뉴 한도에 막혀 와서 등록하면 등록 이벤트만 한도 진입 경로를 싣고 나간다', async () => {
    seedConsent();
    const user = userEvent.setup();
    render(<PricingScreen source="limit_reached" navigator={createFakeNavigator()} client={fakeClient({ ok: true })} />);
    await typeInto(user, requireKey('03.email_input'), 'cafe@example.com');

    await user.click(requireKey('03.preregister_submit'));

    await eventually(() => expect(queryKey('03.submit_done')).not.toBeNull());
    expect(eventsOf('preregister_submitted').map((event) => event.params)).toEqual([{ plan: 'monthly', source: 'limit_reached' }]);
    expect(eventsOf('locked_preregister_submitted')).toHaveLength(0);
  });
});
