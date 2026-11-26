import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

// V7 정적 검사. 동의 배너 아래 여백을 정하는 곳이 globals.css 의 body 규칙 하나뿐인지 소스를 글자로 읽어 본다.

function pathOf(relative: string): string {
  return fileURLToPath(new URL(relative, import.meta.url));
}

// app/ 과 components/ 아래 화면 소스(*.tsx, 시험 파일 제외)를 하위 폴더까지 모두 읽는다.
function screenSources(dir: string): Array<[string, string]> {
  const root = pathOf(dir);
  return readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.tsx') && !name.includes('.test.'))
    .map((name) => [join(dir, name), readFileSync(join(root, name), 'utf8')]);
}

const GLOBALS_CSS = readFileSync(pathOf('../app/globals.css'), 'utf8');
const SOURCES: Array<[string, string]> = [
  ...screenSources('../app/'),
  ...screenSources('./'),
  ['../app/globals.css', GLOBALS_CSS],
];

// 옛 여백 클래스 두 이름. V7 은 app·components 를 Grep 해 0건을 보므로 이 파일이 그 Grep 에 걸리지 않게 이름을 나눠 적는다.
const OLD_CLASSES = new RegExp(`\\b(?:${'pb-' + 'consent'}|${'max-w-' + 'shell'})\\b`);

describe('동의 배너 아래 여백을 정하는 곳', () => {
  test('app·components 의 화면 소스와 globals.css 어디에도 옛 여백 클래스 두 이름이 없다', () => {
    expect(SOURCES.length).toBeGreaterThan(10);
    const found = SOURCES.filter(([, text]) => OLD_CLASSES.test(text)).map(([file]) => file);
    expect(found).toEqual([]);
  });

  test('globals.css 에서 padding-bottom 속성을 적은 줄은 배너 높이 변수를 쓰는 한 줄뿐이다', () => {
    const lines = GLOBALS_CSS.split('\n').filter((line) => /^\s*padding-bottom\s*:/.test(line));
    expect(lines.map((line) => line.trim())).toEqual(['padding-bottom: var(--consent-banner-h, 0px);']);
  });
});
