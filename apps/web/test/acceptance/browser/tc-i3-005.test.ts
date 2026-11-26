import type { Browser } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { baseSelector, i2Selector } from '../support/i2-dom';
import { i3Selector } from '../support/i3-dom';
import { acceptanceBaseUrl, countKey, describeAcceptance, launchChromium, openPage, pathOf, settle } from './harness';
import { scrollExtent } from './geometry';
import { storedDataString } from './stored-data';

// 폭마다 높이가 다르다. 바깥 반복이 폭, 안쪽 반복이 주소다.
const SIZES: Array<[number, number]> = [
  [375, 667],
  [1280, 800],
];
const PATHS = ['/', '/app/', '/pricing/?source=history_locked'];

// 줄 요소가 버튼이든 줄 안에 버튼이 있든 머리 버튼을 찾는다.
const ROW_KEY = baseSelector('01.menu_row');
const ROW_HEAD_BUTTON = `button${ROW_KEY}, ${ROW_KEY} button`;

describeAcceptance('TC-menu-cost-ratio-calculator-i3-005', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchChromium();
  });

  afterAll(async () => {
    await browser.close();
  });

  test(
    'TC-menu-cost-ratio-calculator-i3-005 소개·메뉴 원가(레시피 줄 셋을 펼친 채)·가격 안내는 폭 375 와 1280 에서 가로로 넘치지 않고 첫 주소는 이동 없이 응답한다',
    async () => {
      for (const [width, height] of SIZES) {
        for (const path of PATHS) {
          const label = `${acceptanceBaseUrl()}${path} 폭 ${width}`;
          const { context, page, response } = await openPage(browser, {
            path,
            width,
            height,
            storedData: storedDataString(),
          });
          try {
            // 넘침을 재기 전에 첫 주소의 응답과 이 증분이 더한 요소를 먼저 본다.
            if (path === '/') {
              expect(response?.status(), `${label}: 응답 상태`).toBe(200);
              const finalPath = await pathOf(page, '/');
              expect(finalPath, `${label}: 최종 경로`).toBe('/');
              const headline = await countKey(page, i2Selector('01.headline'));
              expect(headline, `${label}: 01.headline 개수`).toBe(1);
            } else if (path === '/app/') {
              const group = await countKey(page, i3Selector('02.locked_group'));
              expect(group, `${label}: 02.locked_group 개수`).toBe(1);

              const rowButtons = await countKey(page, ROW_HEAD_BUTTON);
              expect(rowButtons, `${label}: 메뉴 줄 머리 버튼 개수`).toBeGreaterThanOrEqual(1);
              await page.locator(ROW_HEAD_BUTTON).first().click({ timeout: 3000 });

              const lines = await countKey(page, baseSelector('01.line_ingredient'), (n) => n >= 3);
              expect(lines, `${label}: 펼친 뒤 01.line_ingredient 개수`).toBe(3);
            } else {
              const notice = await countKey(page, i3Selector('03.locked_notice'));
              expect(notice, `${label}: 03.locked_notice 개수`).toBe(1);
              const submit = await countKey(page, baseSelector('03.preregister_submit'));
              expect(submit, `${label}: 03.preregister_submit 개수`).toBe(1);
            }

            await settle(page);
            const { scrollWidth, innerWidth } = await scrollExtent(page);
            expect(
              scrollWidth <= innerWidth,
              `${label}: scrollWidth ${scrollWidth} innerWidth ${innerWidth}`,
            ).toBe(true);
          } finally {
            await context.close();
          }
        }
      }
    },
    90000,
  );
});
