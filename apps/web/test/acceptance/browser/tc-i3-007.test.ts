import type { Browser } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { baseSelector, i2Selector } from '../support/i2-dom';
import { i3Selector } from '../support/i3-dom';
import { acceptanceBaseUrl, countKey, describeAcceptance, launchChromium, openPage } from './harness';
import { boxOf, scrollToEndSettled, visibilityOf, type Box } from './geometry';
import { storedDataString } from './stored-data';

const WIDTH = 375;
const HEIGHT = 667;

const BANNER = '[data-consent-banner]';
const REJECT = `${BANNER} [data-sdlc-consent=reject]`;

// 줄 요소가 버튼이든 줄 안에 버튼이 있든 머리 버튼을 찾는다.
const ROW_KEY = baseSelector('01.menu_row');
const ROW_HEAD_BUTTON = `button${ROW_KEY}, ${ROW_KEY} button`;

const SCREENS: Array<{ path: string; linkKey: string; linkSelector: string; expandRow: boolean }> = [
  { path: '/', linkKey: '01.operator_link', linkSelector: i2Selector('01.operator_link'), expandRow: false },
  { path: '/app/', linkKey: '02.operator_link', linkSelector: i3Selector('02.operator_link'), expandRow: true },
  {
    path: '/pricing/?source=print_locked',
    linkKey: '03.operator_link',
    linkSelector: i3Selector('03.operator_link'),
    expandRow: false,
  },
];

describeAcceptance('TC-menu-cost-ratio-calculator-i3-007', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchChromium();
  });

  afterAll(async () => {
    await browser.close();
  });

  test(
    'TC-menu-cost-ratio-calculator-i3-007 폭 375 에서 맨 아래까지 내렸을 때 운영자 정보 링크 아래 간격이 배너가 있을 때와 닫은 뒤 1px 미만으로 같다',
    async () => {
      for (const screen of SCREENS) {
        const where = `${acceptanceBaseUrl()}${screen.path} 폭 ${WIDTH}`;
        const { context, page } = await openPage(browser, {
          path: screen.path,
          width: WIDTH,
          height: HEIGHT,
          storedData: storedDataString(),
        });
        try {
          if (screen.expandRow) {
            const rowButtons = await countKey(page, ROW_HEAD_BUTTON);
            expect(rowButtons, `${where}: 메뉴 줄 머리 버튼 개수`).toBeGreaterThanOrEqual(1);
            await page.locator(ROW_HEAD_BUTTON).first().click({ timeout: 3000 });
          }

          // (1) 링크가 하나이고 글자와 href 가 맞다.
          const found = await countKey(page, screen.linkSelector);
          expect(found, `${where}: ${screen.linkKey} 개수`).toBe(1);
          const info = await visibilityOf(page, screen.linkSelector);
          expect(info.text, `${where}: ${screen.linkKey} 글자`).toBe('운영자 정보');
          const href = await page.locator(screen.linkSelector).getAttribute('href', { timeout: 2000 });
          expect(href?.endsWith('/operator/'), `${where}: ${screen.linkKey} href ${href}`).toBe(true);

          // (2) 배너가 있을 때 맨 아래에서 간격 A 를 잰다.
          await scrollToEndSettled(page);
          const withBanner = await boxOf(page, BANNER);
          expect(withBanner.count, `${where}: 배너 개수`).toBe(1);
          expect(withBanner.box, `${where}: 배너 영역`).not.toBeNull();
          const linkBefore = await boxOf(page, screen.linkSelector);
          expect(linkBefore.box, `${where}: ${screen.linkKey} 영역(배너 있음)`).not.toBeNull();
          const gapA = (withBanner.box as Box).top - (linkBefore.box as Box).bottom;

          // (3) 허용 안 함을 눌러 배너를 닫고 맨 아래에서 간격 B 를 잰다.
          const rejects = await countKey(page, REJECT);
          expect(rejects, `${where}: 허용 안 함 버튼 개수`).toBe(1);
          await page.locator(REJECT).first().click({ timeout: 3000 });
          const after = await countKey(page, BANNER, (n) => n === 0);
          expect(after, `${where}: 닫은 뒤 ${BANNER} 개수`).toBe(0);
          await scrollToEndSettled(page);
          const linkAfter = await boxOf(page, screen.linkSelector);
          expect(linkAfter.box, `${where}: ${screen.linkKey} 영역(배너 닫음)`).not.toBeNull();
          const innerHeight = await page.evaluate(() => window.innerHeight);
          const gapB = innerHeight - (linkAfter.box as Box).bottom;

          // (4) 두 간격이 1px 미만으로 같고 (5) 링크가 배너 밑에 깔리지 않았다.
          expect(Math.abs(gapA - gapB) < 1, `${where}: A ${gapA} B ${gapB}`).toBe(true);
          expect(gapA, `${where}: A ${gapA} B ${gapB}`).toBeGreaterThan(0);
        } finally {
          await context.close();
        }
      }
    },
    90000,
  );
});
