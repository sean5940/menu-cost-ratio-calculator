export function siteUrl(): string {
  return process.env.SDLC_SITE_URL ?? process.env.SITE_BASE_URL ?? '';
}
