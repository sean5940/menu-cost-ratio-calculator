import type { JSX, ReactNode } from 'react';
import { costMenu, type Ingredient, type Menu } from '../../lib/calc';
import { formatRatio, formatWon } from '../../lib/format';
import { MenuRowSummary } from '../menu-row-summary';

// 줄 머리 요약에 다는 증분 1 Key. ux-keys 정적 시험이 이 파일 소스에서 리터럴을 찾으므로 UX_I3 처럼 다른 파일 상수를 쓰지 않는다.
// 줄 Key(menu_row)는 머리 버튼까지 감싸야 해서 요약이 아니라 바깥 div 에 둔다.
const MENU_ROW_KEYS = {
  name: 'ux.menu_cost_ratio_calculator.01.menu_name',
  price: 'ux.menu_cost_ratio_calculator.01.menu_price',
  ratio: 'ux.menu_cost_ratio_calculator.01.menu_ratio',
  overTarget: 'ux.menu_cost_ratio_calculator.01.over_target',
  cost: 'ux.menu_cost_ratio_calculator.01.menu_cost',
  margin: 'ux.menu_cost_ratio_calculator.01.menu_margin',
};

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
          className="block w-full px-4 py-3 text-left focus-visible:-outline-offset-3"
        >
          <MenuRowSummary
            name={props.menu.name}
            priceText={formatWon(props.menu.price)}
            ratioText={formatRatio(costing.ratio)}
            costText={formatWon(costing.cost)}
            marginText={formatWon(costing.margin)}
            overTarget={costing.overTarget}
            keys={MENU_ROW_KEYS}
          />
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
