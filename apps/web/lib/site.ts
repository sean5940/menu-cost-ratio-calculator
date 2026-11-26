import type { Metadata } from 'next';

export function siteUrl(): string {
  // 빈 문자열로 온 값도 없는 것으로 보고 다음 값을 읽는다.
  return process.env.SDLC_SITE_URL || process.env.SITE_BASE_URL || '';
}

export const SITE_NAME = '메뉴 원가표';

// 공유 미리보기 그림은 scripts/make-og-image.mjs 가 만든 PNG(1200x630)다.
export const OG_IMAGE_PATH = '/og-image.png';
export const OG_IMAGE_SIZE: { width: 1200; height: 630 } = { width: 1200, height: 630 };

// 메뉴가 0개일 때 화면에 보이는 설명 문장과 글자 그대로 같아야 한다(site.test.ts 가 소스와 대조한다).
export const APP_DESCRIPTION =
  '재료 단가표와 메뉴별 레시피를 한 번 넣어 두면 원가, 원가율, 마진을 늘 맞게 계산합니다. 넣은 내용은 이 브라우저에만 저장됩니다.';

export const LANDING_TITLE = '메뉴 원가표: 카페·식당 메뉴 원가율 계산기';
export const LANDING_DESCRIPTION =
  '재료 단가표와 메뉴 레시피를 넣어 두면 메뉴별 원가, 원가율, 마진을 계산하는 무료 원가율 계산기입니다. 단가가 바뀌면 그 재료만 고치면 됩니다.';

const SITE_TAGLINE = '재료 단가와 레시피로 메뉴별 원가, 원가율, 마진을 계산하는 무료 웹 도구입니다.';
const PRICING_LINE = '유료 기능 안내와 출시 알림 사전 등록입니다. 지금은 결제하지 않습니다.';

// 끝 슬래시를 떼서 경로와 이을 때 슬래시가 겹치지 않게 한다. 주소가 비면 빈 문자열이다.
export function siteBase(): string {
  return siteUrl().replace(/\/+$/, '');
}

export function absoluteUrl(path: string): string {
  return `${siteBase()}${path}`;
}

// 쪽에서 openGraph 를 선언하면 루트 값과 합쳐지지 않고 통째로 덮이므로 모든 필드를 여기서 채운다.
export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  index?: boolean;
}): Metadata {
  const url = absoluteUrl(input.path);
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: SITE_NAME,
      locale: 'ko_KR',
      type: 'website',
      images: [absoluteUrl(OG_IMAGE_PATH)],
    },
    ...(input.index === false ? { robots: { index: false } } : {}),
  };
}

export function softwareApplicationLd(path = '/app/'): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    description: APP_DESCRIPTION,
    url: absoluteUrl(path),
    inLanguage: 'ko',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
  };
}

export function llmsText(): string {
  return [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_TAGLINE}`,
    '',
    '## 페이지',
    '',
    `- [메뉴 원가표 소개](${absoluteUrl('/')}): ${LANDING_DESCRIPTION}`,
    `- [메뉴 원가율 계산기](${absoluteUrl('/app/')}): ${APP_DESCRIPTION}`,
    `- [가격 안내](${absoluteUrl('/pricing/')}): ${PRICING_LINE}`,
    '',
  ].join('\n');
}
