import type { UserEvent } from '@testing-library/user-event';
import { expect } from 'vitest';

const KEY_PREFIX = 'ux.menu_cost_ratio_calculator.';

export type DataLayerEvent = { name: string; params: Record<string, unknown> };

// short 는 '01.menu_save' 꼴이다.
export function uxKey(short: string): string {
  return `[data-ux-key="${KEY_PREFIX}${short}"]`;
}

export function queryKey(short: string, root: ParentNode = document): HTMLElement | null {
  return root.querySelector<HTMLElement>(uxKey(short));
}

export function queryAllKeys(short: string, root: ParentNode = document): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(uxKey(short)));
}

// 요소가 없으면 그 자리에서 AssertionError 로 멈춘다(null 을 눌러 TypeError 가 나지 않게).
export function requireKey(short: string, root: ParentNode = document): HTMLElement {
  const el = queryKey(short, root);
  expect(el, `UX Key ${short}`).not.toBeNull();
  return el as HTMLElement;
}

// 같은 Key 가 되풀이되는 요소(레시피 줄 등)에서 index 번째를 찾고 없으면 AssertionError 로 멈춘다.
export function requireNth(short: string, index: number, root: ParentNode = document): HTMLElement {
  const el = queryAllKeys(short, root)[index] ?? null;
  expect(el, `UX Key ${short} ${index}번째`).not.toBeNull();
  return el as HTMLElement;
}

export function textOf(el: Element | null): string {
  return (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

// 이름이 같은 줄을 찾는다. 없으면 null.
export function rowOf(rowKey: string, nameKey: string, name: string, root: ParentNode = document): HTMLElement | null {
  return queryAllKeys(rowKey, root).find((row) => textOf(queryKey(nameKey, row)) === name) ?? null;
}

export function requireRow(rowKey: string, nameKey: string, name: string, root: ParentNode = document): HTMLElement {
  const row = rowOf(rowKey, nameKey, name, root);
  expect(row, `${rowKey} 줄 ${name}`).not.toBeNull();
  return row as HTMLElement;
}

// 동의 배너 버튼은 UX Key 가 아니라 data-sdlc-consent 로 찾는다.
export function consentButton(kind: 'accept' | 'reject'): HTMLElement {
  const el = document.querySelector<HTMLElement>(`[data-sdlc-consent="${kind}"]`);
  expect(el, `동의 버튼 ${kind}`).not.toBeNull();
  return el as HTMLElement;
}

export function valueOf(el: Element | null): string {
  if (el === null) return '';
  if (el instanceof HTMLSelectElement) return textOf(el.selectedOptions[0] ?? null);
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return el.value;
  const chosen = el.querySelector('[aria-pressed="true"], [aria-checked="true"], [aria-selected="true"]');
  if (chosen !== null) return textOf(chosen);
  const radio = el.querySelector<HTMLInputElement>('input:checked');
  if (radio !== null) return textOf(radio.labels?.[0] ?? radio.parentElement);
  return textOf(el);
}

export function isChosen(el: Element | null): boolean {
  if (el === null) return false;
  if (el instanceof HTMLInputElement && el.checked) return true;
  const marks = ['aria-checked', 'aria-pressed', 'aria-selected'];
  if (marks.some((mark) => el.getAttribute(mark) === 'true') || el.getAttribute('data-state') === 'checked') return true;
  return el.querySelector('input:checked, [aria-checked="true"], [aria-pressed="true"], [data-state="checked"]') !== null;
}

export function isDisabled(el: Element | null): boolean {
  if (el === null) return false;
  return el.matches(':disabled') || el.getAttribute('aria-disabled') === 'true';
}

// 키 요소가 button 이 아니면 그 안의 첫 button 을 누를 대상으로 본다.
export function pressableOf(el: HTMLElement | null): HTMLElement | null {
  if (el === null) return null;
  if (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') return el;
  return el.querySelector<HTMLElement>('button, [role="button"]') ?? el;
}

export async function typeInto(user: UserEvent, el: HTMLElement, text: string): Promise<void> {
  await user.clear(el);
  if (text !== '') await user.type(el, text);
}

// user.type 은 \t·\n 을 키 입력으로 읽을 수 있어 붙여넣기는 paste 로 넣는다.
export async function pasteInto(user: UserEvent, el: HTMLElement, text: string): Promise<void> {
  await user.click(el);
  await user.paste(text);
}

const OPTION_SELECTOR = 'option, [role="option"], [role="menuitem"], [role="radio"], [role="button"], button, label';

function findByLabel(scope: ParentNode, label: string, except: Element): HTMLElement | undefined {
  return Array.from(scope.querySelectorAll<HTMLElement>(OPTION_SELECTOR)).find(
    (candidate) => candidate !== except && textOf(candidate) === label,
  );
}

// select 면 선택지를 고르고, 아니면 키 요소 안에서 글자가 같은 항목을 누른다.
// 항목이 안 보이면 키 요소의 버튼을 눌러 펼친 뒤 그 둘레와 문서 안에서 찾는다.
export async function chooseOption(user: UserEvent, el: HTMLElement | null, label: string): Promise<void> {
  expect(el, `고를 요소 ${label}`).not.toBeNull();
  const target = el as HTMLElement;
  if (target instanceof HTMLSelectElement) {
    await user.selectOptions(target, label);
    return;
  }
  let found = findByLabel(target, label, target);
  if (found === undefined) {
    const opener = pressableOf(target);
    if (opener !== null) await user.click(opener);
    const scopes: ParentNode[] = [target, target.parentElement ?? document, document];
    for (const scope of scopes) {
      found = findByLabel(scope, label, target);
      if (found !== undefined) break;
    }
  }
  expect(found, `선택지 ${label}`).not.toBeUndefined();
  await user.click(found as HTMLElement);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// dataLayer 항목은 배열이거나 gtag 의 arguments 객체라 Array.from 으로 풀어 읽는다.
export function allEvents(): DataLayerEvent[] {
  const layer = (window as unknown as { dataLayer?: unknown }).dataLayer;
  if (!Array.isArray(layer)) return [];
  const events: DataLayerEvent[] = [];
  for (const entry of layer) {
    if (typeof entry !== 'object' || entry === null) continue;
    const tuple = Array.from(entry as ArrayLike<unknown>);
    if (tuple[0] !== 'event') continue;
    events.push({ name: String(tuple[1]), params: isRecord(tuple[2]) ? tuple[2] : {} });
  }
  return events;
}

export function eventsOf(name: string): DataLayerEvent[] {
  return allEvents().filter((event) => event.name === name);
}

export function resetBrowserState(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.clear();
  window.sessionStorage.clear();
  Reflect.deleteProperty(window, 'dataLayer');
}

export function setOnLine(value: boolean): void {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, get: () => value });
}

export function restoreOnLine(): void {
  Reflect.deleteProperty(window.navigator, 'onLine');
}

// waitFor 는 쓸 때 늦게 가져와 node 환경 단위 시험이 RTL 을 끌어오지 않게 한다.
export async function eventually(assertion: () => void | Promise<void>, timeoutMs = 1500): Promise<void> {
  const { waitFor } = await import('@testing-library/react');
  await waitFor(assertion, { timeout: timeoutMs, interval: 25 });
}
