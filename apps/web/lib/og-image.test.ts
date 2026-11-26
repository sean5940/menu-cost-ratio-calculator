import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const bytes = readFileSync(fileURLToPath(new URL('../public/og-image.png', import.meta.url)));

describe('공유 그림 PNG', () => {
  it('파일 첫 8바이트가 PNG 서명이다', () => {
    expect([...bytes.subarray(0, 8)]).toEqual(PNG_SIGNATURE);
  });

  it('가로 1200, 세로 630 이다', () => {
    expect(bytes.readUInt32BE(16)).toBe(1200);
    expect(bytes.readUInt32BE(20)).toBe(630);
  });
});
