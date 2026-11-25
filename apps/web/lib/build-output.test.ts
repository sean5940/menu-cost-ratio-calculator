import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// 빌드(next build)가 만든 out/ 를 읽는다. 빌드 전에는 out/ 가 없어 시험을 건너뛴다.
const outDir = fileURLToPath(new URL('../out/', import.meta.url));
const hasBuild = existsSync(outDir);

// 게이트가 SDLC_SITE_URL 을 주면 그 주소로, 아니면 .env.production 의 주소로 빌드된다.
const expectedBase = (process.env.SDLC_SITE_URL ?? 'https://menu-wonga.web.app').replace(/\/+$/, '');

function readOut(relative: string): string {
  return readFileSync(`${outDir}${relative}`, 'utf8');
}

function titleOf(html: string): string {
  return /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '';
}

function descriptionOf(html: string): string {
  return /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '';
}

describe.skipIf(!hasBuild)('빌드 산출물(out/)', () => {
  it('계산기·가격 안내·재료 단가표 쪽과 sitemap·robots·llms 파일이 모두 만들어진다', () => {
    for (const file of [
      'sitemap.xml',
      'robots.txt',
      'llms.txt',
      'app/index.html',
      'pricing/index.html',
      'app/ingredients/index.html',
    ]) {
      expect(existsSync(`${outDir}${file}`), file).toBe(true);
    }
  });

  it('계산기와 가격 안내 쪽은 비어 있지 않고 서로 다른 title·description 을 가진다', () => {
    const app = readOut('app/index.html');
    const pricing = readOut('pricing/index.html');
    expect(titleOf(app)).not.toBe('');
    expect(titleOf(pricing)).not.toBe('');
    expect(titleOf(app)).not.toBe(titleOf(pricing));
    expect(descriptionOf(app)).not.toBe('');
    expect(descriptionOf(pricing)).not.toBe('');
    expect(descriptionOf(app)).not.toBe(descriptionOf(pricing));
    expect(titleOf(app)).toContain('메뉴 원가율 계산기');
  });

  it('계산기와 가격 안내 쪽에 공유 미리보기 항목과 바닥 법적 링크 둘이 들어 있다', () => {
    for (const file of ['app/index.html', 'pricing/index.html']) {
      const html = readOut(file);
      expect(html, file).toMatch(/<meta property="og:title" content="[^"]+"/);
      expect(html, file).toMatch(/<meta property="og:description" content="[^"]+"/);
      expect(html, file).toContain(`property="og:image" content="${expectedBase}/og-image.svg"`);
      expect(html, file).toContain('href="/privacy/"');
      expect(html, file).toContain('href="/operator/"');
    }
  });

  it('계산기 쪽에 SoftwareApplication 구조화 데이터가 들어 있다', () => {
    const html = readOut('app/index.html');
    expect(html).toContain('application/ld+json');
    expect(html).toContain('SoftwareApplication');
  });

  it('첫 화면 index.html 은 계산기 쪽과 같은 메타·구조화 데이터·법적 링크를 갖고 canonical 은 /app/ 다', () => {
    expect(existsSync(`${outDir}index.html`)).toBe(true);
    const root = readOut('index.html');
    const app = readOut('app/index.html');
    expect(titleOf(root)).toBe(titleOf(app));
    expect(titleOf(root)).toContain('메뉴 원가표');
    expect(descriptionOf(root)).toBe(descriptionOf(app));
    expect(root).toContain(`<link rel="canonical" href="${expectedBase}/app/"`);
    expect(root).toContain(`property="og:image" content="${expectedBase}/og-image.svg"`);
    expect(root).toContain('SoftwareApplication');
    expect(root).toContain('메뉴 원가율을 계산해 보세요');
    expect(root).toContain('href="/privacy/"');
    expect(root).toContain('href="/operator/"');
  });

  it('배포 설정은 `/` 를 /app/ 로 301 이동시키는 규칙을 그대로 가진다', () => {
    const firebase = JSON.parse(
      readFileSync(fileURLToPath(new URL('../../../firebase.json', import.meta.url)), 'utf8'),
    ) as { hosting: { redirects: { source: string; destination: string; type: number }[] } };
    expect(firebase.hosting.redirects).toContainEqual({ source: '/', destination: '/app/', type: 301 });
  });

  it('재료 단가표 쪽은 검색 제외 표시를 가진다', () => {
    expect(readOut('app/ingredients/index.html')).toContain('noindex');
  });

  it('가격 안내 쪽 첫 HTML 에 h1 이 하나 들어 있다', () => {
    const headings = readOut('pricing/index.html').match(/<h1[\s>]/g) ?? [];
    expect(headings).toHaveLength(1);
  });

  it('sitemap 은 두 쪽 주소를, robots 는 Sitemap 줄을 담고 전체 차단은 없다', () => {
    const sitemapXml = readOut('sitemap.xml');
    expect(sitemapXml).toContain(`<loc>${expectedBase}/app/</loc>`);
    expect(sitemapXml).toContain(`<loc>${expectedBase}/pricing/</loc>`);
    const robotsTxt = readOut('robots.txt');
    expect(robotsTxt).toContain(`Sitemap: ${expectedBase}/sitemap.xml`);
    expect(robotsTxt).not.toMatch(/^Disallow:\s*\/\s*$/m);
  });

  it('llms.txt 는 비어 있지 않고 두 쪽 주소를 담는다', () => {
    const llms = readOut('llms.txt');
    expect(llms.trim()).not.toBe('');
    expect(llms).toContain(`${expectedBase}/app/`);
    expect(llms).toContain(`${expectedBase}/pricing/`);
  });
});
