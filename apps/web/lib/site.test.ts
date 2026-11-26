import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from '../app/llms.txt/route';
import robots from '../app/robots';
import sitemap from '../app/sitemap';
import {
  APP_DESCRIPTION,
  OG_IMAGE_PATH,
  SITE_NAME,
  absoluteUrl,
  llmsText,
  pageMetadata,
  siteBase,
  siteUrl,
  softwareApplicationLd,
} from './site';

// 환경 변수 둘을 시험이 정한 값으로 고정한다. undefined 면 아예 없는 상태로 둔다.
function stubSite(sdlc: string | undefined, base: string | undefined): void {
  vi.stubEnv('SDLC_SITE_URL', sdlc);
  vi.stubEnv('SITE_BASE_URL', base);
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('사이트 주소 정하기', () => {
  it('SDLC_SITE_URL 과 SITE_BASE_URL 이 둘 다 있으면 SDLC_SITE_URL 을 쓴다', () => {
    stubSite('https://preview.example.test', 'https://prod.example.test');
    expect(siteUrl()).toBe('https://preview.example.test');
  });

  it('SDLC_SITE_URL 이 없으면 SITE_BASE_URL 을 쓴다', () => {
    stubSite(undefined, 'https://prod.example.test');
    expect(siteUrl()).toBe('https://prod.example.test');
  });

  it('SDLC_SITE_URL 이 빈 문자열이면 SITE_BASE_URL 을 쓴다', () => {
    stubSite('', 'https://prod.example.test');
    expect(siteUrl()).toBe('https://prod.example.test');
  });

  it('두 값이 모두 없으면 주소가 비고 경로가 그대로 남는다', () => {
    stubSite(undefined, undefined);
    expect(siteBase()).toBe('');
    expect(absoluteUrl('/app/')).toBe('/app/');
  });

  it('주소 끝의 슬래시는 떼고 경로를 이어 슬래시가 겹치지 않는다', () => {
    stubSite('https://prod.example.test///', undefined);
    expect(siteBase()).toBe('https://prod.example.test');
    expect(absoluteUrl('/pricing/')).toBe('https://prod.example.test/pricing/');
  });
});

describe('sitemap 과 robots', () => {
  it('주소가 있으면 소개·계산기·가격 안내 주소를 이 순서로 담는다', () => {
    stubSite(undefined, 'https://prod.example.test/');
    expect(sitemap().map((entry) => entry.url)).toEqual([
      'https://prod.example.test/',
      'https://prod.example.test/app/',
      'https://prod.example.test/pricing/',
    ]);
  });

  it('주소가 없으면 sitemap 이 비어 있고 robots 에 Sitemap 줄이 없다', () => {
    stubSite(undefined, undefined);
    expect(sitemap()).toEqual([]);
    expect(robots()).not.toHaveProperty('sitemap');
  });

  it('검색 봇 전체에 루트를 열어 두고 sitemap.xml 주소를 알려 준다', () => {
    stubSite(undefined, 'https://prod.example.test');
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: 'https://prod.example.test/sitemap.xml',
    });
  });
});

describe('pageMetadata', () => {
  it('쪽 이름·설명·대표 주소와 공유 미리보기 항목을 모두 채운다', () => {
    stubSite(undefined, 'https://prod.example.test');
    const metadata = pageMetadata({ title: '제목', description: '설명', path: '/pricing/' });
    expect(metadata.title).toBe('제목');
    expect(metadata.description).toBe('설명');
    expect(metadata.alternates).toEqual({ canonical: 'https://prod.example.test/pricing/' });
    expect(metadata.openGraph).toEqual({
      title: '제목',
      description: '설명',
      url: 'https://prod.example.test/pricing/',
      siteName: SITE_NAME,
      locale: 'ko_KR',
      type: 'website',
      images: [`https://prod.example.test${OG_IMAGE_PATH}`],
    });
  });

  it('공유 그림 경로는 PNG 파일을 가리킨다', () => {
    expect(OG_IMAGE_PATH).toBe('/og-image.png');
  });

  it('index 를 false 로 주면 검색 제외 표시가 붙고 안 주면 붙지 않는다', () => {
    stubSite(undefined, 'https://prod.example.test');
    const hidden = pageMetadata({ title: 't', description: 'd', path: '/app/ingredients/', index: false });
    const open = pageMetadata({ title: 't', description: 'd', path: '/app/' });
    expect(hidden.robots).toEqual({ index: false });
    expect(open.robots).toBeUndefined();
  });
});

describe('SoftwareApplication 구조화 데이터', () => {
  it('무료 웹 앱으로 적고 설명은 계산기 안내 문장과 같다', () => {
    stubSite(undefined, 'https://prod.example.test');
    const ld = softwareApplicationLd();
    expect(ld['@type']).toBe('SoftwareApplication');
    expect(ld.url).toBe('https://prod.example.test/app/');
    expect(ld.description).toBe(APP_DESCRIPTION);
    expect(ld.offers).toEqual({ '@type': 'Offer', price: '0', priceCurrency: 'KRW' });
  });

  it('경로를 주면 그 경로의 주소를 url 에 적는다', () => {
    stubSite(undefined, 'https://prod.example.test');
    expect(softwareApplicationLd('/').url).toBe('https://prod.example.test/');
  });
});

describe('화면 문구와 어긋남 방지', () => {
  it('APP_DESCRIPTION 이 메뉴 0개 안내 화면 소스에 글자 그대로 들어 있다', () => {
    const source = readFileSync(
      fileURLToPath(new URL('../components/menu-cost/empty-state.tsx', import.meta.url)),
      'utf8',
    );
    expect(source).toContain(APP_DESCRIPTION);
  });
});

describe('llms.txt', () => {
  it('세 페이지 주소를 링크로 담고 응답은 평문이다', async () => {
    stubSite(undefined, 'https://prod.example.test/');
    const response = GET();
    const body = await response.text();
    expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    expect(body).toContain('[메뉴 원가표 소개](https://prod.example.test/)');
    expect(body).toContain('[메뉴 원가율 계산기](https://prod.example.test/app/)');
    expect(body).toContain('[가격 안내](https://prod.example.test/pricing/)');
  });

  it('주소가 없어도 제목과 세 페이지의 소개 문장은 남는다', () => {
    stubSite(undefined, undefined);
    const lines = llmsText().split('\n');
    expect(lines[0]).toBe(`# ${SITE_NAME}`);
    const pageLines = lines.filter((line) => line.startsWith('- ['));
    expect(pageLines).toHaveLength(3);
    for (const line of pageLines) {
      expect(line.split('): ')[1]?.length ?? 0).toBeGreaterThan(0);
    }
  });
});
