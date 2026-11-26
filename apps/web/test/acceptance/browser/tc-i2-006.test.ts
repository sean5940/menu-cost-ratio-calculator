import { expect, test } from 'vitest';
import { acceptanceBaseUrl, describeAcceptance } from './harness';

const DESCRIPTION =
  '재료 단가표와 메뉴 레시피를 넣어 두면 메뉴별 원가, 원가율, 마진을 계산하는 무료 원가율 계산기입니다. 단가가 바뀌면 그 재료만 고치면 됩니다.';
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

// &amp; 는 다른 항목을 되돌린 뒤 마지막에 풀어야 &amp;quot; 같은 글자가 두 번 풀리지 않는다.
function decodeEntities(value: string): string {
  return value.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
}

// 태그 하나의 속성을 이름 순서와 상관없이 읽는다.
function attributesOf(tag: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  for (const match of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*"([^"]*)"/g)) {
    attributes[match[1].toLowerCase()] = decodeEntities(match[2]);
  }
  return attributes;
}

function tagsOf(html: string, name: string): Array<Record<string, string>> {
  return Array.from(html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))).map((match) => attributesOf(match[0]));
}

describeAcceptance('빌드된 첫 주소의 문서 머리', () => {
  test('TC-menu-cost-ratio-calculator-i2-006 빌드된 첫 주소 문서 머리에 원가율 계산기 제목·설명, 자기 주소 canonical, 1200x630 PNG 공유 그림이 있고 sitemap 에 첫 주소가 있다', async () => {
    const base = acceptanceBaseUrl();
    const html = await (await fetch(`${base}/`)).text();

    // (1) 제목
    const title = /<title[^>]*>([^<]*)<\/title>/i.exec(html);
    expect(title === null ? null : decodeEntities(title[1])).toBe('메뉴 원가표: 카페·식당 메뉴 원가율 계산기');

    // (2) 설명
    const description = tagsOf(html, 'meta').find((attributes) => attributes.name === 'description')?.content;
    expect(description).toBe(DESCRIPTION);
    expect(description?.includes('원가율 계산기')).toBe(true);

    // (3) 자기 주소 canonical
    const canonical = tagsOf(html, 'link').find((attributes) => attributes.rel === 'canonical')?.href;
    expect(canonical).toBe(`${base}/`);

    // (4) 공유 그림: 주소, 응답, PNG 서명, IHDR 가로세로
    const ogImage = tagsOf(html, 'meta').find((attributes) => attributes.property === 'og:image')?.content;
    expect(ogImage).toBeDefined();
    expect(ogImage?.endsWith('.png')).toBe(true);
    const imageResponse = await fetch(new URL(ogImage as string, `${base}/`));
    expect(imageResponse.status).toBe(200);
    const bytes = Buffer.from(await imageResponse.arrayBuffer());
    expect(Array.from(bytes.subarray(0, 8))).toEqual(PNG_SIGNATURE);
    expect(bytes.readUInt32BE(16)).toBe(1200);
    expect(bytes.readUInt32BE(20)).toBe(630);

    // (5) sitemap
    const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
    expect(sitemap).toContain(`<loc>${base}/</loc>`);
  });
});
