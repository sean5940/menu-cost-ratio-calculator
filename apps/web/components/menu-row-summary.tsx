import type { JSX } from 'react';
import { WarningIcon } from './icons';

// 메뉴 한 줄의 요약. 소개 화면 예시 줄과 메뉴 원가 화면의 줄 머리 버튼 안이 같은 이 컴포넌트로 그린다.
// 루트가 span 이라 button 안에도 놓을 수 있다.
export function MenuRowSummary(props: {
  name: string;
  priceText: string;
  ratioText: string;
  costText: string;
  marginText: string;
  ratioKey?: string;
  // 표시 요소마다 달 data-ux-key. ratio 가 있으면 ratioKey 보다 앞선다. overTarget 은 목표 초과 배지에 단다.
  keys?: { row?: string; name?: string; price?: string; ratio?: string; cost?: string; margin?: string; overTarget?: string };
  // 목표 초과 표시. 기본 false. 참이면 원가율 아래에 「목표 초과」 배지를 그린다.
  overTarget?: boolean;
}): JSX.Element {
  const keys = props.keys;
  return (
    <span data-ux-key={keys?.row} className="flex w-full flex-col gap-2">
      <span className="flex w-full items-start justify-between gap-3">
        <span className="flex min-w-0 flex-col gap-1">
          <span data-ux-key={keys?.name} className="text-base font-bold break-keep wrap-break-word">
            {props.name}
          </span>
          <span className="text-sm text-muted">
            판매가{' '}
            <span data-ux-key={keys?.price} className="text-ink tabular-nums">
              {props.priceText}
            </span>
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <span className="text-sm font-semibold text-muted">원가율</span>
          <span data-ux-key={keys?.ratio ?? props.ratioKey} className="text-2xl font-bold tabular-nums">
            {props.ratioText}
          </span>
          {props.overTarget === true ? (
            <span
              data-ux-key={keys?.overTarget}
              className="inline-flex items-center gap-1 rounded-badge bg-warn-fill px-2 text-badge font-bold text-on-warn"
            >
              <WarningIcon />
              목표 초과
            </span>
          ) : null}
        </span>
      </span>
      <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <span>
          원가{' '}
          <span data-ux-key={keys?.cost} className="text-ink tabular-nums">
            {props.costText}
          </span>
        </span>
        <span>
          마진{' '}
          <span data-ux-key={keys?.margin} className="text-ink tabular-nums">
            {props.marginText}
          </span>
        </span>
      </span>
    </span>
  );
}
