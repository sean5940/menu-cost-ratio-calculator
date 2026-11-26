'use client';
import { useLayoutEffect, useRef, useState, useSyncExternalStore, type JSX } from 'react';
import { getConsent, setConsent } from '../lib/analytics';
import { PageFrame } from './page-frame';

// 본문 아래 여백(globals.css 의 body padding-bottom)은 이 변수 값을 쓴다. 배너 높이를 여기 넣는다.
export const CONSENT_BANNER_HEIGHT_VAR = '--consent-banner-h';

// DESIGN.md 「동의 배너」: 두 버튼은 같은 폭·같은 보조 버튼 모양이다.
const SECONDARY_BUTTON = 'min-h-11 flex-1 rounded-control border border-line bg-surface px-4 text-body font-semibold text-primary';

// storage 이벤트로는 다른 탭에서 고른 값만 받는다. 이 탭에서 누른 뒤에는 answered 상태로 숨긴다.
function subscribe(onChange: () => void): () => void {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

function needsAnswer(): boolean {
  return getConsent() === null;
}

// 서버 렌더와 하이드레이션 첫 렌더에서는 배너를 그리지 않아야 HTML 이 어긋나지 않는다.
function needsAnswerOnServer(): boolean {
  return false;
}

export function ConsentBanner(): JSX.Element | null {
  const unanswered = useSyncExternalStore(subscribe, needsAnswer, needsAnswerOnServer);
  // 저장소 쓰기가 막혀 값이 남지 않아도 누른 뒤에는 다시 묻지 않는다.
  const [answered, setAnswered] = useState(false);
  const visible = unanswered && !answered;
  const bannerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const banner = bannerRef.current;
    if (!visible || banner === null) return;
    const root = document.documentElement;
    const measure = (): void => root.style.setProperty(CONSENT_BANNER_HEIGHT_VAR, `${banner.offsetHeight}px`);
    measure();
    // jsdom 에는 ResizeObserver 가 없어서 그때는 처음 잰 높이만 쓴다.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(banner);
    return () => {
      observer?.disconnect();
      root.style.removeProperty(CONSENT_BANNER_HEIGHT_VAR);
    };
  }, [visible]);

  if (!visible) return null;

  const answer = (value: 'accepted' | 'rejected'): void => {
    setConsent(value);
    setAnswered(true);
  };

  return (
    <div
      ref={bannerRef}
      data-consent-banner
      role="region"
      aria-label="이용 통계 동의"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-hairline bg-surface"
    >
      <PageFrame className="flex flex-col gap-2 py-3">
        <p className="text-sm break-keep text-muted">
          이용 통계를 내려고 Google 애널리틱스 쿠키를 씁니다. 허용하면 어느 화면을 봤는지와 저장 횟수만 보냅니다. 가게
          단가와 레시피는 보내지 않습니다.{' '}
          <a href="/privacy/" className="font-semibold text-primary underline underline-offset-4">
            개인정보 처리방침
          </a>
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            data-sdlc-consent="accept"
            onClick={() => answer('accepted')}
            className={SECONDARY_BUTTON}
          >
            통계 허용
          </button>
          <button
            type="button"
            data-sdlc-consent="reject"
            onClick={() => answer('rejected')}
            className={SECONDARY_BUTTON}
          >
            허용 안 함
          </button>
        </div>
      </PageFrame>
    </div>
  );
}
