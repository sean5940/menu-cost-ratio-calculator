import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

// V6 정적 검사. 화면 소스를 글자로 읽어 brief 4.1·4.2 의 UXKEY 와 화면 명세 문구가 빠지지 않았는지 본다.
// 화면 03(가격 안내)은 TASK-2 몫이라 넣지 않는다.

const KEY_PREFIX = 'ux.menu_cost_ratio_calculator.';

const UX_KEYS: string[] = [
  '01.nav_pricing',
  '01.nav_ingredients',
  '01.target_ratio',
  '01.menu_count',
  '01.menu_row',
  '01.menu_toggle',
  '01.menu_name',
  '01.menu_price',
  '01.menu_ratio',
  '01.menu_cost',
  '01.menu_margin',
  '01.over_target',
  '01.suggested_price',
  '01.name_input',
  '01.price_input',
  '01.line_ingredient',
  '01.line_qty',
  '01.line_loss',
  '01.line_remove',
  '01.line_add',
  '01.menu_cancel',
  '01.menu_save',
  '01.menu_add',
  '01.empty_add_ingredient',
  '01.empty_add_menu',
  '02.nav_pricing',
  '02.nav_menus',
  '02.ingredient_add',
  '02.ingredient_row',
  '02.row_name',
  '02.row_purchase',
  '02.row_price',
  '02.row_unit_price',
  '02.name_input',
  '02.qty_input',
  '02.unit_g',
  '02.unit_ml',
  '02.unit_ea',
  '02.price_input',
  '02.ingredient_save',
  '02.paste_input',
  '02.item_column',
  '02.amount_column',
  '02.preview_row',
  '02.preview_item',
  '02.preview_before',
  '02.preview_after',
  '02.preview_nomatch',
  '02.preview_pick',
  '02.preview_skip',
  '02.paste_cancel',
  '02.paste_apply',
].map((suffix) => `${KEY_PREFIX}${suffix}`);

// 소스 경로는 이 시험 파일 기준이다. 시험 파일(*.test.tsx)은 읽지 않는다.
function pathOf(relative: string): string {
  return fileURLToPath(new URL(relative, import.meta.url));
}

function readSource(relative: string): string {
  return readFileSync(pathOf(relative), 'utf8');
}

function sourcesIn(dir: string): string[] {
  return readdirSync(pathOf(`./${dir}/`))
    .filter((name) => name.endsWith('.tsx') && !name.includes('.test.'))
    .map((name) => join(dir, name));
}

const SCREEN_FILES = [
  'app-shell.tsx',
  'menu-cost-screen.tsx',
  'ingredients-screen.tsx',
  'menu-row-summary.tsx',
  ...sourcesIn('menu-cost'),
  ...sourcesIn('ingredients'),
];
const STORE_FILE = '../lib/store.ts';

const SOURCES = new Map<string, string>(
  [...SCREEN_FILES, STORE_FILE].map((relative) => [relative, readSource(relative)]),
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

type Phrase = { file: string; label: string; pattern: RegExp };

// 조합해서 보이는 문구는 소스에서 쪼갠 모양 그대로 본다.
const PHRASES: Phrase[] = [
  // 두 화면 공용 머리줄·탭
  { file: 'app-shell.tsx', label: '머리줄 이름 메뉴 원가표', pattern: shown('메뉴 원가표') },
  { file: 'app-shell.tsx', label: '가격 안내 링크 유료 기능', pattern: shown('유료 기능') },
  { file: 'app-shell.tsx', label: '탭 메뉴 원가', pattern: shown('메뉴 원가') },
  { file: 'app-shell.tsx', label: '탭 재료 단가표', pattern: shown('재료 단가표') },

  // 메뉴 원가 화면: 목표 원가율 줄
  { file: 'menu-cost/target-ratio.tsx', label: '목표 라벨 목표 원가율', pattern: shown('목표 원가율') },
  { file: 'menu-cost/target-ratio.tsx', label: '단위 %', pattern: shown('%') },
  { file: 'menu-cost/target-ratio.tsx', label: '메뉴 수 메뉴 N / 10개', pattern: /메뉴 \{[^}]+\} \/ \{[^}]+\}개/ },

  // 메뉴 원가 화면: 목록 줄
  // 줄 머리 안쪽 문구는 소개 화면과 같이 쓰는 menu-row-summary.tsx 에 있다
  { file: 'menu-row-summary.tsx', label: '판매가 라벨', pattern: /판매가\{' '\}/ },
  { file: 'menu-row-summary.tsx', label: '원가율 라벨', pattern: shown('원가율') },
  { file: 'menu-row-summary.tsx', label: '원가 라벨', pattern: /원가\{' '\}/ },
  { file: 'menu-row-summary.tsx', label: '마진 라벨', pattern: /마진\{' '\}/ },
  { file: 'menu-row-summary.tsx', label: '목표 초과 배지', pattern: shown('목표 초과') },
  { file: 'menu-cost/menu-row.tsx', label: '맞춤 판매가 라벨 목표 N%에 맞춘 판매가', pattern: /목표 \{[^}]+\}%에 맞춘 판매가/ },

  // 메뉴 원가 화면: 목록 아래 버튼
  { file: 'menu-cost-screen.tsx', label: '메뉴 추가 버튼', pattern: shown('메뉴 추가') },

  // 메뉴 원가 화면: 편집기
  { file: 'menu-cost/menu-editor.tsx', label: '편집기 라벨 메뉴 이름', pattern: shown('메뉴 이름') },
  { file: 'menu-cost/menu-editor.tsx', label: '편집기 라벨 판매가', pattern: shown('판매가') },
  { file: 'menu-cost/menu-editor.tsx', label: '판매가 단위 원', pattern: shown('원') },
  { file: 'menu-cost/menu-editor.tsx', label: '레시피 열 머리 레시피 재료', pattern: shown('레시피 재료') },
  { file: 'menu-cost/menu-editor.tsx', label: '레시피 열 머리 사용량', pattern: shown('사용량') },
  { file: 'menu-cost/menu-editor.tsx', label: '레시피 열 머리 로스율', pattern: shown('로스율') },
  { file: 'menu-cost/menu-editor.tsx', label: '로스율 단위 %', pattern: shown('%') },
  { file: 'menu-cost/menu-editor.tsx', label: '줄 추가 버튼', pattern: shown('줄 추가') },
  { file: 'menu-cost/menu-editor.tsx', label: '편집 취소 버튼', pattern: shown('취소') },
  { file: 'menu-cost/menu-editor.tsx', label: '저장 버튼 메뉴 저장', pattern: shown('메뉴 저장') },
  { file: 'menu-cost/menu-editor.tsx', label: '줄 삭제 버튼 이름 재료이름 줄 삭제', pattern: /aria-label=\{[^}]*`\$\{[^}]+\} 줄 삭제`/ },

  // 메뉴 원가 화면: 빈 상태
  { file: 'menu-cost/empty-state.tsx', label: '빈 상태 제목', pattern: shown('메뉴 원가율을 계산해 보세요') },
  {
    file: 'menu-cost/empty-state.tsx',
    label: '빈 상태 설명',
    pattern: shown('재료 단가표와 메뉴별 레시피를 한 번 넣어 두면 원가, 원가율, 마진을 늘 맞게 계산합니다. 넣은 내용은 이 브라우저에만 저장됩니다.'),
  },
  { file: 'menu-cost/empty-state.tsx', label: '1단계 안내', pattern: shown('재료 단가표에 재료와 구매가를 넣습니다.') },
  { file: 'menu-cost/empty-state.tsx', label: '1단계 버튼 재료 넣기', pattern: shown('재료 넣기') },
  { file: 'menu-cost/empty-state.tsx', label: '2단계 안내', pattern: shown('메뉴마다 판매가와 레시피를 넣습니다.') },
  { file: 'menu-cost/empty-state.tsx', label: '2단계 버튼 첫 메뉴 넣기', pattern: shown('첫 메뉴 넣기') },
  { file: 'menu-cost/empty-state.tsx', label: '2단계 비활성 안내', pattern: shown('재료를 하나 넣으면 열립니다.') },

  // 메뉴 원가 화면 입력 오류 세 가지와 목표 원가율 오류, 재료 오류 셋은 저장 규칙 파일에 있다
  { file: '../lib/store.ts', label: '입력 오류 메뉴 이름', pattern: shown('메뉴 이름을 넣어 주세요.') },
  { file: '../lib/store.ts', label: '입력 오류 판매가', pattern: shown('판매가를 1원 이상으로 넣어 주세요.') },
  { file: '../lib/store.ts', label: '입력 오류 로스율', pattern: shown('로스율은 0%에서 90% 사이로 넣어 주세요.') },
  { file: '../lib/store.ts', label: '입력 오류 목표 원가율', pattern: shown('목표 원가율은 1%에서 99% 사이로 넣어 주세요.') },
  { file: '../lib/store.ts', label: '입력 오류 재료 이름', pattern: shown('재료 이름을 넣어 주세요.') },
  { file: '../lib/store.ts', label: '입력 오류 구매량', pattern: shown('구매량을 0보다 크게 넣어 주세요.') },
  { file: '../lib/store.ts', label: '입력 오류 구매가', pattern: shown('구매가를 0보다 크게 넣어 주세요.') },

  // 재료 단가표 화면: 목록
  { file: 'ingredients-screen.tsx', label: '목록 머리 재료 N개', pattern: /재료 \{[^}]+\}개/ },
  { file: 'ingredients-screen.tsx', label: '재료 추가 버튼', pattern: shown('재료 추가') },
  {
    file: 'ingredients-screen.tsx',
    label: '구매 라벨 뒤에 구매량',
    pattern: /구매 <span data-ux-key="ux\.menu_cost_ratio_calculator\.02\.row_purchase"/,
  },
  {
    file: 'ingredients-screen.tsx',
    label: '구매량과 구매가 사이 쉼표',
    pattern: /<\/span>,\{' '\}\s*<span data-ux-key="ux\.menu_cost_ratio_calculator\.02\.row_price"/,
  },
  { file: 'ingredients-screen.tsx', label: '빈 상태 제목', pattern: shown('재료 단가부터 넣어 주세요') },
  { file: 'ingredients-screen.tsx', label: '빈 상태 설명', pattern: shown('거래처에서 사는 양과 값을 그대로 넣으면 단위당 단가를 계산합니다.') },

  // 재료 단가표 화면: 입력 묶음과 삭제 확인
  { file: 'ingredients/ingredient-editor.tsx', label: '입력 묶음 제목 새 재료', pattern: shown('새 재료') },
  { file: 'ingredients/ingredient-editor.tsx', label: '입력 라벨 재료 이름', pattern: shown('재료 이름') },
  { file: 'ingredients/ingredient-editor.tsx', label: '재료 이름 자리표시', pattern: shown('예: 원두') },
  { file: 'ingredients/ingredient-editor.tsx', label: '구매량 자리표시', pattern: shown('1000') },
  { file: 'ingredients/ingredient-editor.tsx', label: '구매가 자리표시', pattern: shown('30000') },
  { file: 'ingredients/ingredient-editor.tsx', label: '입력 라벨 구매량', pattern: shown('구매량') },
  { file: 'ingredients/ingredient-editor.tsx', label: '입력 라벨 단위', pattern: shown('단위') },
  { file: 'ingredients/ingredient-editor.tsx', label: '입력 라벨 구매가', pattern: shown('구매가') },
  { file: 'ingredients/ingredient-editor.tsx', label: '구매가 단위 원', pattern: shown('원') },
  { file: 'ingredients/ingredient-editor.tsx', label: '저장 버튼 재료 저장', pattern: shown('재료 저장') },
  { file: 'ingredients/ingredient-editor.tsx', label: '삭제 버튼 재료 삭제', pattern: shown('재료 삭제') },
  {
    file: 'ingredients/ingredient-editor.tsx',
    label: '삭제 확인 안내 이 재료를 쓰는 메뉴 목록',
    pattern: /이 재료를 쓰는 메뉴: \{[^}]*join\(', '\)\}/,
  },
  { file: 'ingredients/ingredient-editor.tsx', label: '삭제 확인 버튼 그래도 삭제', pattern: shown('그래도 삭제') },
  { file: 'ingredients/ingredient-editor.tsx', label: '삭제 확인 버튼 삭제 취소', pattern: shown('삭제 취소') },

  // 재료 단가표 화면: 거래명세서 붙여넣기
  { file: 'ingredients/paste-panel.tsx', label: '붙여넣기 제목', pattern: shown('거래명세서 붙여넣기') },
  { file: 'ingredients/paste-panel.tsx', label: '붙여넣기 설명', pattern: shown('표를 붙여 넣고 품목 열과 금액 열을 고르세요.') },
  { file: 'ingredients/paste-panel.tsx', label: '붙여넣기 칸 이름', pattern: shown('붙여 넣을 표') },
  { file: 'ingredients/paste-panel.tsx', label: '열 고르기 라벨 품목 열', pattern: shown('품목 열') },
  { file: 'ingredients/paste-panel.tsx', label: '열 고르기 라벨 금액 열', pattern: shown('금액 열') },
  { file: 'ingredients/paste-panel.tsx', label: '열 선택지 N열', pattern: /\{[^}]+ \+ 1\}열/ },
  { file: 'ingredients/paste-panel.tsx', label: '미리보기 머리 품목', pattern: shown('품목') },
  { file: 'ingredients/paste-panel.tsx', label: '미리보기 머리 지금', pattern: shown('지금') },
  { file: 'ingredients/paste-panel.tsx', label: '미리보기 머리 바뀔 값', pattern: shown('바뀔 값') },
  { file: 'ingredients/paste-panel.tsx', label: '맞지 않는 줄 배지', pattern: shown('맞는 재료 없음') },
  { file: 'ingredients/paste-panel.tsx', label: '맞지 않는 줄 버튼 재료 고르기', pattern: shown('재료 고르기') },
  { file: 'ingredients/paste-panel.tsx', label: '맞지 않는 줄 버튼 건너뛰기', pattern: shown('건너뛰기') },
  { file: 'ingredients/paste-panel.tsx', label: '적용 안내', pattern: shown('단가 적용을 누르기 전에는 단가표가 바뀌지 않습니다.') },
  { file: 'ingredients/paste-panel.tsx', label: '붙여넣기 취소 버튼', pattern: shown('붙여넣기 취소') },
  { file: 'ingredients/paste-panel.tsx', label: '적용 버튼 단가 적용', pattern: shown('단가 적용') },
];

const ALL_SOURCE = SCREEN_FILES.map(sourceOf).join('\n');

describe('화면 Key', () => {
  test.each(UX_KEYS)('화면 소스에 %s 키 리터럴이 있다', (key) => {
    const literal = new RegExp(`${escapeRegExp(key)}(?![A-Za-z0-9_])`);
    expect(ALL_SOURCE).toMatch(literal);
  });

  test('소스에 적힌 01·02 화면 Key 리터럴은 모두 명세 목록 안에 있다', () => {
    const found = ALL_SOURCE.match(/ux\.menu_cost_ratio_calculator\.0[12]\.[A-Za-z0-9_]*/g) ?? [];
    const outsiders = [...new Set(found)].filter((key) => !UX_KEYS.includes(key));
    expect(outsiders).toEqual([]);
  });
});

describe('화면 명세 문구', () => {
  test.each(PHRASES)('$file 에 $label 문구가 있다', ({ file, pattern }) => {
    expect(sourceOf(file)).toMatch(pattern);
  });
});

// 증분 3 화면 02 의 잠금 묶음. Key 상수와 문구가 모두 locked-features.tsx 한 파일에 있다.
const LOCKED_SOURCE_TEXT = readSource('locked-features.tsx');

const LOCKED_KEY_REFS = ['lockedGroup', 'lockedHistory', 'lockedPrint', 'lockedLabel', 'lockedBadge', 'lockedNote'].map(
  (name) => `UX_I3.${name}`,
);

const LOCKED_PHRASES: Array<{ label: string; pattern: RegExp }> = [
  { label: '잠금 버튼 단가 변동 이력', pattern: shown('단가 변동 이력') },
  { label: '잠금 버튼 인쇄용 원가표', pattern: shown('인쇄용 원가표') },
  { label: '배지 유료 예정', pattern: shown('유료 예정') },
  { label: '묶음 아래 안내', pattern: shown('아직 준비 중인 기능입니다. 누르면 가격과 출시 알림 신청을 봅니다.') },
  { label: '묶음 이름 유료 예정 기능', pattern: /aria-label="유료 예정 기능"/ },
];

describe('잠금 묶음 Key 와 문구', () => {
  test.each(LOCKED_KEY_REFS)('locked-features.tsx 가 %s 를 단다', (ref) => {
    expect(LOCKED_SOURCE_TEXT).toMatch(new RegExp(`${escapeRegExp(ref)}(?![A-Za-z0-9_])`));
  });

  test('locked-features.tsx 에 증분 2 잠금 Key 가 남아 있지 않다', () => {
    expect(LOCKED_SOURCE_TEXT).not.toMatch(/menu_cost_ratio_calculator_i2\.0[23]\.locked/);
  });

  test.each(LOCKED_PHRASES)('locked-features.tsx 에 $label 문구가 있다', ({ pattern }) => {
    expect(LOCKED_SOURCE_TEXT).toMatch(pattern);
  });
});
