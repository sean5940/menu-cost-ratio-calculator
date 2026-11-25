import { chromium, type Browser, type BrowserContext, type Page, type Response } from 'playwright';
import { describe } from 'vitest';

// 브라우저 저장소 키. 값은 stored-data.ts 가 saveData 로 만든 문자열만 넣는다.
const DATA_KEY = 'mcr.data.v1';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 끝의 '/' 를 뗀 인수 시험 주소다. 값이 없으면 빈 문자열이라 브라우저 시험은 건너뛴다.
export function acceptanceBaseUrl(): string {
  const raw = process.env.ACCEPTANCE_BASE_URL;
  return raw === undefined ? '' : raw.replace(/\/+$/, '');
}

export const describeAcceptance = describe.skipIf(acceptanceBaseUrl() === '');

// beforeAll 안에서만 부른다. 머리 밖에서 부르면 주소 없이 건너뛰는 환경에서도 Chromium 을 찾다가 깨진다.
export async function launchChromium(): Promise<Browser> {
  return chromium.launch();
}

// 하이드레이션과 첫 그리기가 끝난 것으로 본다. 다음 그리기 두 번을 기다린다.
export async function settle(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}

// 새 컨텍스트와 새 페이지로 연다. storedData 는 저장소에 값이 없을 때만 넣는다(재진입에서 사용자 상태를 지키려는 것이다).
export async function openPage(
  browser: Browser,
  options: { path: string; width: number; height: number; storedData?: string },
): Promise<{ context: BrowserContext; page: Page; response: Response | null }> {
  const context = await browser.newContext({ viewport: { width: options.width, height: options.height } });
  if (options.storedData !== undefined) {
    await context.addInitScript(
      (seed: { key: string; value: string }) => {
        if (window.localStorage.getItem(seed.key) === null) window.localStorage.setItem(seed.key, seed.value);
      },
      { key: DATA_KEY, value: options.storedData },
    );
  }
  const page = await context.newPage();
  const response = await page.goto(`${acceptanceBaseUrl()}${options.path}`, { waitUntil: 'networkidle' });
  await settle(page);
  return { context, page, response };
}

// 조건이 참이 되거나 시간이 다하면 그때의 개수를 돌려준다. 던지지 않아 호출한 시험이 expect 로 견준다.
export async function countKey(
  page: Page,
  selector: string,
  until: (n: number) => boolean = (n) => n > 0,
  timeoutMs = 2000,
): Promise<number> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const count = await page.locator(selector).count();
    if (until(count) || Date.now() >= deadline) return count;
    await sleep(50);
  }
}

// 경로가 expected 가 되거나 시간이 다하면 그때의 pathname 을 돌려준다. 던지지 않는다.
export async function pathOf(page: Page, expected: string, timeoutMs = 2000): Promise<string> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const pathname = new URL(page.url()).pathname;
    if (pathname === expected || Date.now() >= deadline) return pathname;
    await sleep(50);
  }
}
