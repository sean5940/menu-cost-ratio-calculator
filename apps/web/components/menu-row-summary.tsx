import type { JSX } from 'react';

// 눌리지 않는 메뉴 한 줄. 모양은 components/menu-cost/menu-row.tsx 의 줄 머리 클래스를 그대로 옮겼다.
// 두 파일을 한 컴포넌트로 합치는 일은 TASK-2 가 한다. 그전까지 한쪽 클래스를 바꾸면 다른 쪽도 같이 바꾼다.
// 루트가 span 이라 button 안에도 놓을 수 있다.
export function MenuRowSummary(props: {
  name: string;
  priceText: string;
  ratioText: string;
  costText: string;
  marginText: string;
  ratioKey?: string;
  // 표시 요소마다 달 data-ux-key. ratio 가 있으면 ratioKey 보다 앞선다. 아직 그리기에 쓰지 않는다(TASK-2 가 채운다).
  keys?: { row?: string; name?: string; price?: string; ratio?: string; cost?: string; margin?: string };
  // 목표 초과 표시. 기본 false. 아직 그리기에 쓰지 않는다(TASK-2 가 채운다).
  overTarget?: boolean;
}): JSX.Element {
  return (
    <span className="flex w-full flex-col gap-2">
      <span className="flex w-full items-start justify-between gap-3">
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-base font-bold break-keep wrap-break-word">{props.name}</span>
          <span className="text-sm text-muted">
            판매가 <span className="text-ink tabular-nums">{props.priceText}</span>
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <span className="text-sm font-semibold text-muted">원가율</span>
          <span data-ux-key={props.ratioKey} className="text-2xl font-bold tabular-nums">
            {props.ratioText}
          </span>
        </span>
      </span>
      <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <span>
          원가 <span className="text-ink tabular-nums">{props.costText}</span>
        </span>
        <span>
          마진 <span className="text-ink tabular-nums">{props.marginText}</span>
        </span>
      </span>
    </span>
  );
}
