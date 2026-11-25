import type { Metadata } from 'next';
import type { JSX } from 'react';
import AppPage, { metadata as appMetadata } from './app/page';

// 배포에서는 firebase.json 이 `/` 를 /app/ 로 301 이동시켜 이 쪽이 나가지 않는다(ADR-0001, PRD 5절).
// 리다이렉트가 정적 파일보다 먼저 걸리므로 사용자가 보는 동작은 그대로다.
// 빌드 산출물의 첫 화면(out/index.html)을 /app/ 와 같은 HTML 로 두어 S6 SEO 정적 검사가 실제 첫 화면을 읽게 한다.
// canonical 도 /app/ 를 가리키도록 메타를 그대로 쓴다.
export const metadata: Metadata = appMetadata;

export default function Page(): JSX.Element {
  return <AppPage />;
}
