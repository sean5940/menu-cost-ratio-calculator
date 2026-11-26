import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { baseSelector, i2Selector } from '../support/i2-dom';
import { i3Selector } from '../support/i3-dom';
import { acceptanceBaseUrl, countKey, describeAcceptance, launchChromium, openPage } from './harness';
import {
  boxOf,
  scrollIntoViewEnd,
  scrollToDocumentEnd,
  verticalOverlap,
  type Box,
} from './geometry';
import { storedDataString } from './stored-data';

const WIDTH = 375;
const HEIGHT = 667;

const BANNER = '[data-consent-banner]';
const ACCEPT = `${BANNER} [data-sdlc-consent=accept]`;
const REJECT = `${BANNER} [data-sdlc-consent=reject]`;

type Target = { name: string; selector: string };

// 동의 버튼이 저장소를 바꾸므로 주소마다 새 컨텍스트로 연다.
const SCREENS: Array<{ path: string; targets: Target[] }> = [
  { path: '/', targets: [{ name: '01.cta_bottom', selector: i2Selector('01.cta_bottom') }] },
  {
    path: '/app/',
    targets: [
      { name: '02.locked_history', selector: i3Selector('02.locked_history') },
      { name: '02.locked_print', selector: i3Selector('02.locked_print') },
    ],
  },
  {
    path: '/pricing/?source=print_locked',
    targets: [{ name: '03.preregister_submit', selector: baseSelector('03.preregister_submit') }],
  },
];

// 대상 버튼과 배너의 영역을 읽는다. 둘 다 있다는 단언을 먼저 하고 나서 돌려준다.
async function measure(
  page: Page,
  target: Target,
  label: string,
): Promise<{ button: Box; banner: Box }> {
  const button = await boxOf(page, target.selector);
  expect(button.count, `${label}: ${target.name} 개수`).toBe(1);
  expect(button.box, `${label}: ${target.name} 영역`).not.toBeNull();
  const banner = await boxOf(page, BANNER);
  expect(banner.count, `${label}: 배너 개수`).toBe(1);
  expect(banner.box, `${label}: 배너 영역`).not.toBeNull();
  return { button: button.box as Box, banner: banner.box as Box };
}

function expectClearOfBanner(label: string, button: Box, banner: Box): void {
  const overlap = verticalOverlap(button, banner);
  const detail = `${label}: 버튼 ${JSON.stringify(button)} 배너 ${JSON.stringify(banner)} 겹침 ${overlap}`;
  expect(button.top, detail).toBeGreaterThanOrEqual(0);
  expect(button.bottom, detail).toBeLessThanOrEqual(HEIGHT);
  expect(overlap, detail).toBeLessThan(1);
}

describeAcceptance('TC-menu-cost-ratio-calculator-i3-006', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchChromium();
  });

  afterAll(async () => {
    await browser.close();
  });

  test(
    'TC-menu-cost-ratio-calculator-i3-006 동의 배너가 떠 있는 폭 375 창에서 세 화면의 주 버튼을 화면 안으로 스크롤해 오면 배너와 세로로 1px 이상 겹치지 않는다',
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
          // (1) 배너와 그 안의 두 버튼이 있다.
          const banners = await countKey(page, BANNER);
          expect(banners, `${where}: ${BANNER} 개수`).toBe(1);
          const accepts = await countKey(page, ACCEPT);
          expect(accepts, `${where}: 통계 허용 버튼 개수`).toBe(1);
          const rejects = await countKey(page, REJECT);
          expect(rejects, `${where}: 허용 안 함 버튼 개수`).toBe(1);

          // (2) 대상마다 두 방식으로 화면 안에 들여 배너와 견준다.
          for (const target of screen.targets) {
            const found = await countKey(page, target.selector);
            expect(found, `${where}: ${target.name} 개수`).toBe(1);

            const endLabel = `${where} ${target.name} scrollIntoView end`;
            await scrollIntoViewEnd(page, target.selector);
            const viaEnd = await measure(page, target, endLabel);
            expectClearOfBanner(endLabel, viaEnd.button, viaEnd.banner);

            const docLabel = `${where} ${target.name} 문서 끝 스크롤`;
            await scrollToDocumentEnd(page);
            const viaDoc = await measure(page, target, docLabel);
            // 문서 끝에서도 버튼이 창 밖이면 이 경우는 재지 않는다.
            if (viaDoc.button.top < 0 || viaDoc.button.bottom > HEIGHT) continue;
            expectClearOfBanner(docLabel, viaDoc.button, viaDoc.banner);
          }

          // (3) 통계 허용을 누르면 배너가 사라진다.
          await page.locator(ACCEPT).first().click({ timeout: 3000 });
          const after = await countKey(page, BANNER, (n) => n === 0);
          expect(after, `${where}: 통계 허용 뒤 ${BANNER} 개수`).toBe(0);
        } finally {
          await context.close();
        }
      }
    },
    90000,
  );
});
