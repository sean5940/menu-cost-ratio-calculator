// @vitest-environment jsdom
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { LandingScreen } from '../../components/landing-screen';
import { eventsOf, textOf } from './support/dom';
import { createFakeNavigator } from './support/fake-navigator';
import { clearDataLayer, requireI2 } from './support/i2-dom';
import { seedConsent } from './support/seed';

test('TC-menu-cost-ratio-calculator-i2-002 계산 시작 둘은 /app/ 으로 보내고 누른 자리를 position 으로 싣는다', async () => {
  seedConsent();
  const user = userEvent.setup();
  const nav = createFakeNavigator();

  const top = render(<LandingScreen navigator={nav} referrer="" />);
  const topButton = requireI2('01.cta_top');
  expect(textOf(topButton)).toBe('계산 시작');
  expect(topButton.getAttribute('href')).toBe('/app/');
  await user.click(topButton);
  expect(nav.push).toHaveBeenCalledTimes(1);
  expect(nav.push).toHaveBeenCalledWith('/app/');
  const topClicks = eventsOf('landing_cta_clicked');
  expect(topClicks).toHaveLength(1);
  expect(topClicks[0].params).toEqual({ position: 'top' });
  top.unmount();

  clearDataLayer();
  nav.push.mockClear();

  render(<LandingScreen navigator={nav} referrer="" />);
  const bottomButton = requireI2('01.cta_bottom');
  expect(textOf(bottomButton)).toBe('계산 시작');
  expect(bottomButton.getAttribute('href')).toBe('/app/');
  await user.click(bottomButton);
  expect(nav.push).toHaveBeenCalledTimes(1);
  expect(nav.push).toHaveBeenCalledWith('/app/');
  const bottomClicks = eventsOf('landing_cta_clicked');
  expect(bottomClicks).toHaveLength(1);
  expect(bottomClicks[0].params).toEqual({ position: 'bottom' });
});
