import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

// 화면 03(가격 안내) 정적 검사. 화면 소스를 글자로 읽어 brief 4.3 의 UXKEY 와 보이는 문구가 빠지지 않았는지 본다.
// 월·연 가격(3,900원·39,000원)은 숫자를 서식으로 찍어 소스에 그 글자가 없으므로 인수 시험 TC-007 이 화면에서 본다.

const KEY_PREFIX = 'ux.menu_cost_ratio_calculator.';

const UX_KEYS: string[] = [
  '03.close',
  '03.limit_notice',
  '03.feature_unlimited',
  '03.feature_history',
  '03.feature_print',
  '03.plan_monthly',
  '03.price_monthly',
  '03.plan_yearly',
  '03.price_yearly',
  '03.email_input',
  '03.email_error',
  '03.privacy_link',
  '03.preregister_submit',
  '03.submit_failed',
  '03.retry',
  '03.submit_done',
  '03.back_to_app',
].map((suffix) => `${KEY_PREFIX}${suffix}`);

const VIEW = 'pricing/pricing-view.tsx';
const FORM = 'pricing/preregister-form.tsx';
const SCREEN_FILES = [VIEW, FORM, 'pricing-screen.tsx'];

// 소스 경로는 이 시험 파일 기준이다.
const SOURCES = new Map<string, string>(
  SCREEN_FILES.map((relative) => [relative, readFileSync(fileURLToPath(new URL(`./${relative}`, import.meta.url)), 'utf8')]),
);

function sourceOf(file: string): string {
  const text = SOURCES.get(file);
  if (text === undefined) throw new Error(`읽지 않은 소스입니다: ${file}`);
  return text;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// JSX 글자나 따옴표 안 문자열로 문구가 통째로 있는지 본다. 주석 속 문장에 걸리지 않게 앞뒤 경계를 둔다.
function shown(phrase: string): RegExp {
  return new RegExp(`[>"'\`]\\s*${escapeRegExp(phrase)}\\s*[<"'\`]`);
}

const PHRASES: Array<{ file: string; label: string; phrase: string }> = [
  { file: VIEW, label: '닫기 버튼 이름', phrase: '닫기' },
  { file: VIEW, label: '머리줄 이름', phrase: '유료 기능' },
  { file: VIEW, label: '한도 안내', phrase: '무료로 저장할 수 있는 메뉴 10개를 다 썼습니다. 닫으면 입력하던 메뉴가 그대로 있습니다.' },
  { file: VIEW, label: '제목', phrase: '메뉴가 많은 가게를 위한 유료 기능' },
  { file: VIEW, label: '기능 이름 메뉴 무제한', phrase: '메뉴 무제한' },
  { file: VIEW, label: '메뉴 무제한 설명', phrase: '메뉴 10개를 넘겨 저장합니다.' },
  { file: VIEW, label: '기능 이름 단가 변동 이력', phrase: '단가 변동 이력' },
  { file: VIEW, label: '단가 변동 이력 설명', phrase: '재료 구매가가 언제 얼마로 바뀌었는지 봅니다.' },
  { file: VIEW, label: '기능 이름 인쇄용 원가표', phrase: '인쇄용 원가표' },
  { file: VIEW, label: '인쇄용 원가표 설명', phrase: '메뉴별 원가표를 종이로 뽑아 직원과 나눕니다.' },
  { file: FORM, label: '요금 주기 머리', phrase: '요금 주기' },
  { file: FORM, label: '요금 주기 월 구독', phrase: '월 구독' },
  { file: FORM, label: '요금 주기 연 구독', phrase: '연 구독' },
  { file: FORM, label: '결제 안내', phrase: '지금은 결제하지 않습니다. 출시되면 고른 요금 주기로 알려 드립니다.' },
  { file: FORM, label: '이메일 라벨', phrase: '이메일' },
  { file: FORM, label: '이메일 자리표시', phrase: 'name@example.com' },
  { file: FORM, label: '수집 목적', phrase: '이메일은 출시 알림을 보내는 데만 씁니다.' },
  { file: FORM, label: '처리방침 링크', phrase: '개인정보 처리방침' },
  { file: FORM, label: '보내기 버튼', phrase: '출시 알림 받기' },
  { file: FORM, label: '보내는 중 버튼', phrase: '보내는 중' },
  { file: FORM, label: '형식 오류', phrase: '이메일 형식이 아닙니다. name@example.com 처럼 @ 뒤에 주소를 넣어 주세요.' },
  { file: FORM, label: '연결 실패', phrase: '연결이 끊겨 보내지 못했습니다. 입력한 이메일은 그대로 있습니다.' },
  { file: FORM, label: '서버 실패', phrase: '보내지 못했습니다. 잠시 뒤 다시 보내 주세요.' },
  { file: FORM, label: '다시 보내기 버튼', phrase: '다시 보내기' },
  { file: FORM, label: '완료', phrase: '등록되었습니다.' },
  { file: FORM, label: '완료 설명', phrase: '출시되면 이 이메일로 한 번 알려 드립니다.' },
  { file: FORM, label: '돌아가기 링크', phrase: '메뉴 원가로 돌아가기' },
];

const ALL_SOURCE = SCREEN_FILES.map(sourceOf).join('\n');

describe('화면 03 Key', () => {
  test.each(UX_KEYS)('가격 안내 소스에 %s 키 리터럴이 있다', (key) => {
    const literal = new RegExp(`${escapeRegExp(key)}(?![A-Za-z0-9_])`);
    expect(ALL_SOURCE).toMatch(literal);
  });

  test('가격 안내 소스에 적힌 03 화면 Key 리터럴은 모두 명세 목록 안에 있다', () => {
    const found = ALL_SOURCE.match(/ux\.menu_cost_ratio_calculator\.03\.[A-Za-z0-9_]*/g) ?? [];
    expect(found.length).toBeGreaterThan(0);
    const outsiders = [...new Set(found)].filter((key) => !UX_KEYS.includes(key));
    expect(outsiders).toEqual([]);
  });
});

describe('화면 03 명세 문구', () => {
  test.each(PHRASES)('$file 에 $label 문구가 있다', ({ file, phrase }) => {
    expect(sourceOf(file)).toMatch(shown(phrase));
  });
});

// 증분 3 화면 03 의 잠금 진입 안내. Key 상수와 두 문장이 모두 pricing-view.tsx 에 있다.
const LOCKED_NOTICE_PHRASES: Array<{ label: string; phrase: string }> = [
  { label: '단가 변동 이력 진입 안내', phrase: '단가 변동 이력은 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.' },
  { label: '인쇄용 원가표 진입 안내', phrase: '인쇄용 원가표는 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.' },
];

describe('잠금 진입 안내 Key 와 문구', () => {
  test('pricing-view.tsx 가 UX_I3.pricingLockedNotice 를 단다', () => {
    expect(sourceOf(VIEW)).toMatch(/UX_I3\.pricingLockedNotice(?![A-Za-z0-9_])/);
  });

  test('가격 안내 소스에 증분 2 잠금 진입 안내 Key 가 남아 있지 않다', () => {
    expect(ALL_SOURCE).not.toMatch(/menu_cost_ratio_calculator_i2\.03\.locked/);
  });

  test.each(LOCKED_NOTICE_PHRASES)('pricing-view.tsx 에 $label 문구가 있다', ({ phrase }) => {
    expect(sourceOf(VIEW)).toMatch(shown(phrase));
  });
});
