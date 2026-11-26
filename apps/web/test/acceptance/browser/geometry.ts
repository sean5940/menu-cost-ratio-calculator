import type { Page } from 'playwright';
import { settle } from './harness';

export type Box = { top: number; bottom: number; left: number; right: number; width: number; height: number };

// 선택자에 맞는 요소의 개수와 첫 요소의 getBoundingClientRect 다. 요소가 없으면 box 는 null 이다.
export async function boxOf(page: Page, selector: string): Promise<{ count: number; box: Box | null }> {
  return page.evaluate((sel: string): { count: number; box: Box | null } => {
    const found = document.querySelectorAll(sel);
    const first = found.item(0);
    if (!first) return { count: found.length, box: null };
    const rect = first.getBoundingClientRect();
    return {
      count: found.length,
      box: { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, width: rect.width, height: rect.height },
    };
  }, selector);
}

// 숨김 여부와 글자를 읽는다. text 는 앞뒤 공백을 뗀 textContent 다.
export async function visibilityOf(
  page: Page,
  selector: string,
): Promise<{ count: number; display: string; visibility: string; width: number; height: number; text: string }> {
  return page.evaluate(
    (sel: string) => {
      const found = document.querySelectorAll(sel);
      const first = found.item(0);
      if (!first) return { count: found.length, display: '', visibility: '', width: 0, height: 0, text: '' };
      const style = window.getComputedStyle(first);
      const rect = first.getBoundingClientRect();
      return {
        count: found.length,
        display: style.display,
        visibility: style.visibility,
        width: rect.width,
        height: rect.height,
        text: (first.textContent ?? '').trim(),
      };
    },
    selector,
  );
}

// 두 영역이 겹친 넓이다. 닿기만 하거나 떨어져 있으면 0 이다.
export function overlapArea(a: Box, b: Box): number {
  const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return Math.max(0, width) * Math.max(0, height);
}

// 세로 겹침 길이다. 닿거나 떨어져 있으면 0 이다. 판정선은 호출한 시험이 1 미만으로 둔다.
export function verticalOverlap(a: Box, b: Box): number {
  return Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
}

export async function scrollExtent(page: Page): Promise<{ scrollWidth: number; innerWidth: number }> {
  return page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }));
}

export async function scrollToTop(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await settle(page);
}

export async function scrollToDocumentEnd(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await settle(page);
}

// 문서 끝으로 스크롤한 뒤 scrollY 가 두 번 읽어 같아질 때까지 기다린다. 시간이 다해도 던지지 않는다.
export async function scrollToEndSettled(page: Page, timeoutMs = 2000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let previous = Number.NaN;
  for (;;) {
    const current = await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
      return window.scrollY;
    });
    if (current === previous || Date.now() >= deadline) break;
    previous = current;
    await new Promise<void>((resolve) => setTimeout(resolve, 50));
  }
  await settle(page);
}

// 요소 아래 끝이 창 아래 끝에 붙게 스크롤한다. 요소가 없으면 아무것도 하지 않는다.
export async function scrollIntoViewEnd(page: Page, selector: string): Promise<void> {
  await page.evaluate((sel: string) => {
    document.querySelector(sel)?.scrollIntoView({ block: 'end', behavior: 'instant' });
  }, selector);
  await settle(page);
}
