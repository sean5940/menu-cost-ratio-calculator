/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁. 구현하는 task 가 이 줄을 지운다 */

export type Plan = 'monthly' | 'yearly';
export const PREREGISTER_COLLECTION = 'preregistrations';
export const EMULATOR_PROJECT_ID = 'demo-menu-cost-ratio-calculator';

export function isValidEmail(email: string): boolean {
  return false;
}

export type PreregisterResult = { ok: true } | { ok: false; reason: 'offline' | 'server' };
export interface PreregisterClient { submit(email: string, plan: Plan): Promise<PreregisterResult> }

export function createFirestorePreregisterClient(options?: { emulatorHost?: string; timeoutMs?: number }): PreregisterClient {
  return {
    submit: async () => ({ ok: false, reason: 'server' }),
  };
}
