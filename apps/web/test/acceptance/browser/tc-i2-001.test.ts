import type { Browser } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { baseSelector, i2Selector } from '../support/i2-dom';
import { type Box, boxOf, overlapArea, scrollToDocumentEnd, scrollToTop, visibilityOf } from './geometry';
import { countKey, describeAcceptance, launchChromium, openPage, pathOf } from './harness';

const SUMMARY_START = '재료 단가표와 메뉴 레시피를 한 번 넣어 두면';
// 설명만 TC 원문이 「으로 시작」 이라 앞부분을 견주고 나머지 셋은 글자 전체를 견준다
const FIRST_SCREEN: Array<{ short: string; text: string; prefix?: boolean }> = [
  { short: '01.service_name', text: '메뉴 원가표' },
  { short: '01.headline', text: '카페·식당 메뉴 원가율 계산기' },
  { short: '01.summary', text: SUMMARY_START, prefix: true },
  { short: '01.cta_top', text: '계산 시작' },
];

describeAcceptance('소개 화면 첫 화면', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchChromium();
  });

  afterAll(async () => {
    await browser?.close();
  });

  test('TC-menu-cost-ratio-calculator-i2-001 폭 375·높이 667 에서 첫 주소가 소개 화면으로 뜨고 첫 화면에 이름·설명·계산 시작이 보이며 계산 시작이 메뉴 원가 화면을 연다', async () => {
    const { page, response } = await openPage(browser, { path: '/', width: 375, height: 667 });

    // (1) 이동 없이 200, 경로는 그대로 /
    expect(response?.status()).toBe(200);
    expect(response?.request().redirectedFrom()).toBeNull();
    expect(new URL(page.url()).pathname).toBe('/');

    // (2) 스크롤 전에 이름·제목·설명·계산 시작이 창 안에 있다
    const firstScreenBoxes: Box[] = [];
    for (const { short, text, prefix } of FIRST_SCREEN) {
      const { count, box } = await boxOf(page, i2Selector(short));
      expect(count, `${short} 개수`).toBe(1);
      expect(box, `${short} 영역`).not.toBeNull();
      const placed = box as Box;
      expect(placed.top, `${short} 위 끝`).toBeGreaterThanOrEqual(0);
      expect(placed.bottom, `${short} 아래 끝`).toBeLessThanOrEqual(667);
      const shown = (await visibilityOf(page, i2Selector(short))).text;
      expect(prefix ? shown.slice(0, text.length) : shown, `${short} 글자`).toBe(text);
      firstScreenBoxes.push(placed);
    }

    // (3) 동의 배너가 떠 있고 넷 모두 배너와 겹치지 않는다
    expect(await countKey(page, '[data-consent-banner]'), '[data-consent-banner] 개수').toBe(1);
    const banner = await boxOf(page, '[data-consent-banner]');
    expect(banner.box, '[data-consent-banner] 영역').not.toBeNull();
    for (const [index, placed] of firstScreenBoxes.entries()) {
      expect(overlapArea(placed, banner.box as Box), `${FIRST_SCREEN[index].short} 와 배너가 겹친 넓이`).toBe(0);
    }

    // (4) 끝까지 내리면 단계 제목 셋, 예시, 아래쪽 계산 시작이 보인다
    await scrollToDocumentEnd(page);
    const stepTitles = (await page.locator(i2Selector('01.step_title')).allTextContents()).map((text) => text.trim());
    expect(stepTitles).toHaveLength(3);
    expect(stepTitles).toEqual(['재료 단가 넣기', '메뉴 레시피 넣기', '원가율과 맞춤 판매가 보기']);
    expect((await visibilityOf(page, i2Selector('01.example'))).text).toContain('카페라테');
    expect((await visibilityOf(page, i2Selector('01.example_ratio'))).text).toBe('25.7%');
    const bottom = await visibilityOf(page, i2Selector('01.cta_bottom'));
    expect(bottom.count).toBe(1);
    expect(bottom.display).not.toBe('none');
    expect(bottom.visibility).not.toBe('hidden');
    expect(bottom.width * bottom.height).toBeGreaterThan(0);
    expect(bottom.text).toBe('계산 시작');

    // (5) 맨 위로 돌아와 계산 시작을 누르면 메뉴 원가 화면이 열린다(개수는 (2)에서 이미 확인했다)
    await scrollToTop(page);
    await page.locator(i2Selector('01.cta_top')).first().click({ timeout: 3000 });
    expect(await pathOf(page, '/app/')).toBe('/app/');
    expect(await countKey(page, baseSelector('01.empty_add_ingredient')), '01.empty_add_ingredient 개수').toBe(1);
    const bodyText = await page.evaluate(() => document.body.innerText);
    expect(bodyText).toContain('메뉴 원가율을 계산해 보세요');
  });
});
