/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다 */
import type { PricingSource } from './nav';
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
  | { name: 'menu_limit_reached'; params: { menu_count: number } };

export function getConsent(storage?: Storage): Consent {
  return null;
}

export function setConsent(value: 'accepted' | 'rejected', storage?: Storage): void {}

export function track(event: AnalyticsEvent): void {}

export function trackView(event: Extract<AnalyticsEvent, { name: 'page_view' | 'pricing_viewed' }>): void {}
