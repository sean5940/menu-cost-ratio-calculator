import type { MetadataRoute } from 'next';
import { absoluteUrl, siteBase } from '../lib/site';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const rules = { userAgent: '*', allow: '/' };
  if (siteBase() === '') return { rules };
  return { rules, sitemap: absoluteUrl('/sitemap.xml') };
}
