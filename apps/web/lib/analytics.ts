import type { LockedFeature, LockedSource, PricingSource } from './nav';
import type { Plan } from './preregister';

export const MEASUREMENT_ENV = 'NEXT_PUBLIC_GA4_MEASUREMENT_ID';
export const CONSENT_KEY = 'mcr.consent.v1';
export type Consent = 'accepted' | 'rejected' | null;
export type AnalyticsEvent =
  | { name: 'page_view'; params: { page_location: string } }
  | { name: 'pricing_viewed'; params: { source: PricingSource } }
  | { name: 'preregister_submitted'; params: { plan: Plan } }
  | { name: 'menu_saved'; params: { menu_count: number; ingredient_count: number } }
  | { name: 'price_updated'; params: { method: 'manual' | 'paste'; item_count: number; days_since_first_save: number | null } }
  | { name: 'menu_limit_reached'; params: { menu_count: number } }
  | { name: 'landing_viewed'; params: Record<string, never> }
  | { name: 'landing_search_viewed'; params: Record<string, never> }
  | { name: 'landing_cta_clicked'; params: { position: 'top' | 'bottom' } }
  | { name: 'locked_feature_viewed'; params: { menu_count: number } }
  | { name: 'locked_feature_clicked'; params: { feature: LockedFeature } }
  | { name: 'locked_pricing_viewed'; params: { source: LockedSource } }
  | { name: 'locked_preregister_submitted'; params: { plan: Plan; source: LockedSource } };
export type ViewEventName =
  | 'page_view'
  | 'pricing_viewed'
  | 'landing_viewed'
  | 'landing_search_viewed'
  | 'locked_feature_viewed'
  | 'locked_pricing_viewed';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// 동의 전에 열린 화면의 이벤트 한 건과 그 화면의 경로. 새 화면 이벤트가 오면 앞의 것은 버려진다.
// 경로를 함께 두는 까닭: 다른 화면으로 옮긴 뒤 허용하면 앞 화면의 이벤트는 버려야 한다.
let pending: { event: AnalyticsEvent; path: string } | null = null;
let gtagConfigured = false;

function currentPath(): string {
  return window.location.pathname;
}

// window 가 없거나 저장소 접근이 막힌 환경이면 접근 예외가 나므로 try 안에서 기본 저장소를 고른다.
export function getConsent(storage?: Storage): Consent {
  try {
    const value = (storage ?? window.localStorage).getItem(CONSENT_KEY);
    return value === 'accepted' || value === 'rejected' ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(value: 'accepted' | 'rejected', storage?: Storage): void {
  try {
    (storage ?? window.localStorage).setItem(CONSENT_KEY, value);
  } catch {
    // 값을 못 남겨도 이번 화면의 보류 이벤트는 아래에서 값에 맞게 처리한다.
  }
  const held = pending;
  pending = null;
  if (value === 'accepted' && held !== null && held.path === currentPath()) send(held.event);
}

export function track(event: AnalyticsEvent): void {
  if (getConsent() === 'accepted') send(event);
}

export function trackView(event: Extract<AnalyticsEvent, { name: ViewEventName }>): void {
  const consent = getConsent();
  if (consent === 'accepted') send(event);
  else if (consent === null) pending = { event, path: currentPath() };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다
export function isSearchReferrer(referrer: string, pageUrl?: string): boolean {
  return false;
}

function ensureGtag(): NonNullable<Window['gtag']> {
  window.dataLayer ??= [];
  window.gtag ??= function () {
    // gtag.js 는 배열이 아니라 arguments 객체만 명령으로 읽는다.
    // eslint-disable-next-line prefer-rest-params
    (window.dataLayer ??= []).push(arguments);
  };
  if (!gtagConfigured) {
    gtagConfigured = true;
    // 번들에 값이 박히려면 환경 변수 이름을 글자 그대로 적어야 한다.
    const measurementId = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;
    if (measurementId) {
      window.gtag('js', new Date());
      window.gtag('config', measurementId, { send_page_view: false });
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
    }
  }
  return window.gtag;
}

function send(event: AnalyticsEvent): void {
  ensureGtag()('event', event.name, event.params);
}
