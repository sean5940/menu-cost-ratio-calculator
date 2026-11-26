import type { MetadataRoute } from 'next';
import { absoluteUrl, siteBase } from '../lib/site';

export const dynamic = 'force-static';

// 주소가 비면 loc 를 만들 수 없어 빈 배열을 돌려준다. 빌드 뒤 seo_static 이 이를 잡는다.
export default function sitemap(): MetadataRoute.Sitemap {
  if (siteBase() === '') return [];
  return [{ url: absoluteUrl('/') }, { url: absoluteUrl('/app/') }, { url: absoluteUrl('/pricing/') }];
}
