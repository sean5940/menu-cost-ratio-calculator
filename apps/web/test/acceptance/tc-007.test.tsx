// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { ConsentBanner } from '../../components/consent-banner';
import { MenuCostScreen } from '../../components/menu-cost-screen';
import { PricingScreen } from '../../components/pricing-screen';
import {
  allEvents,
  consentButton,
  eventsOf,
  isChosen,
  queryKey,
  requireKey,
  resetBrowserState,
  textOf,
} from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';

test('TC-menu-cost-ratio-calculator-007 가격 안내에 유료 기능 셋·월 3,900원·연 39,000원과 사전 등록 폼이 보이고 동의 뒤에 가격 노출이 한 번 잡힌다', async () => {
  const user = userEvent.setup();
  const nav = createFakeNavigator();

  const menuScreen = render(<MenuCostScreen navigator={nav} />);
  await user.click(requireKey('01.nav_pricing'));
  expect(nav.push).toHaveBeenCalledTimes(1);
  expect(nav.push).toHaveBeenCalledWith('/pricing/?source=nav');
  menuScreen.unmount();

  const accepted = render(
    <>
      <PricingScreen source="nav" navigator={nav} />
      <ConsentBanner />
    </>,
  );
  expect(textOf(queryKey('03.feature_unlimited'))).toContain('메뉴 무제한');
  expect(textOf(queryKey('03.feature_history'))).toContain('단가 변동 이력');
  expect(textOf(queryKey('03.feature_print'))).toContain('인쇄용 원가표');
  expect(textOf(queryKey('03.price_monthly'))).toContain('3,900원');
  expect(textOf(queryKey('03.price_yearly'))).toContain('39,000원');

  const emailInput = requireKey('03.email_input') as HTMLInputElement;
  expect(Array.from(emailInput.labels ?? []).map((label) => textOf(label)).join(' ')).toContain('이메일');
  expect(isChosen(queryKey('03.plan_monthly'))).toBe(true);
  expect(queryKey('03.plan_yearly')).not.toBeNull();
  expect(textOf(document.body)).toContain('이메일은 출시 알림을 보내는 데만 씁니다.');
  const privacyLink = requireKey('03.privacy_link');
  expect(privacyLink.getAttribute('href')).toBe('/privacy/');
  expect(textOf(privacyLink)).toBe('개인정보 처리방침');
  expect(textOf(queryKey('03.preregister_submit'))).toBe('출시 알림 받기');
  expect(queryKey('03.limit_notice')).toBeNull();

  expect(allEvents()).toHaveLength(0);
  await user.click(consentButton('accept'));
  const viewed = eventsOf('pricing_viewed');
  expect(viewed).toHaveLength(1);
  expect(viewed[0].params).toEqual({ source: 'nav' });
  accepted.unmount();

  resetBrowserState();
  render(
    <>
      <PricingScreen source="nav" navigator={nav} />
      <ConsentBanner />
    </>,
  );
  await user.click(consentButton('reject'));
  expect(allEvents()).toHaveLength(0);
});
