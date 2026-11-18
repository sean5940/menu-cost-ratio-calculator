import type { JSX, ReactNode } from 'react';
import { costMenu, type Ingredient, type Menu } from '../../lib/calc';
import { formatRatio, formatWon } from '../../lib/format';
import { WarningIcon } from '../icons';

// 메뉴 한 줄. 줄 머리 버튼을 누르면 편집기를 열고 닫는다. 편집기는 줄 요소 밖 같은 li 안에 둔다.
// 값은 렌더마다 지금 재료 단가와 목표 원가율로 다시 계산한다.
export function MenuRow(props: {
  menu: Menu;
  ingredients: Ingredient[];
  targetRatio: number;
  open: boolean;
  onToggle(): void;
  children: ReactNode;
}): JSX.Element {
  const costing = costMenu(props.menu, props.ingredients, props.targetRatio);

  return (
    <li>
      <div data-ux-key="ux.menu_cost_ratio_calculator.01.menu_row">
        <button
          type="button"
          data-ux-key="ux.menu_cost_ratio_calculator.01.menu_toggle"
          aria-expanded={props.open}
          onClick={props.onToggle}
          className="flex w-full flex-col gap-2 px-4 py-3 text-left focus-visible:-outline-offset-3"
        >
          <span className="flex w-full items-start justify-between gap-3">
            <span className="flex min-w-0 flex-col gap-1">
              <span
                data-ux-key="ux.menu_cost_ratio_calculator.01.menu_name"
                className="text-base font-bold break-keep wrap-break-word"
              >
                {props.menu.name}
              </span>
              <span className="text-sm text-muted">
                판매가{' '}
                <span data-ux-key="ux.menu_cost_ratio_calculator.01.menu_price" className="text-ink tabular-nums">
                  {formatWon(props.menu.price)}
                </span>
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-sm font-semibold text-muted">원가율</span>
              <span data-ux-key="ux.menu_cost_ratio_calculator.01.menu_ratio" className="text-2xl font-bold tabular-nums">
                {formatRatio(costing.ratio)}
              </span>
              {costing.overTarget ? (
                <span
                  data-ux-key="ux.menu_cost_ratio_calculator.01.over_target"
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
              <span data-ux-key="ux.menu_cost_ratio_calculator.01.menu_cost" className="text-ink tabular-nums">
                {formatWon(costing.cost)}
              </span>
            </span>
            <span>
              마진{' '}
              <span data-ux-key="ux.menu_cost_ratio_calculator.01.menu_margin" className="text-ink tabular-nums">
                {formatWon(costing.margin)}
              </span>
            </span>
          </span>
        </button>
        {costing.overTarget && costing.suggestedPrice !== null ? (
          <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 bg-warn-tint px-4 py-2 text-body text-on-warn">
            <span>목표 {props.targetRatio}%에 맞춘 판매가</span>
            <span data-ux-key="ux.menu_cost_ratio_calculator.01.suggested_price" className="font-bold tabular-nums">
              {formatWon(costing.suggestedPrice)}
            </span>
          </p>
        ) : null}
      </div>
      {props.children}
    </li>
  );
}
