'use client';
import type { JSX } from 'react';
import type { Ingredient } from '../lib/calc';
import { INGREDIENT_DRAFT_KEY, type IngredientDraft } from '../lib/draft';
import { formatPurchase, formatUnitPrice, formatWon } from '../lib/format';
import type { AppNavigator } from '../lib/nav';
import { useAppData, useDraft } from '../lib/use-storage';
import { AppShell } from './app-shell';
import { ChevronDownIcon, PlusIcon } from './icons';
import { IngredientEditor, secondaryButton } from './ingredients/ingredient-editor';
import { PastePanel } from './ingredients/paste-panel';

const NEW_DRAFT: IngredientDraft = { ingredientId: null, name: '', purchaseQty: '', unit: 'g', purchasePrice: '' };

function draftOf(ingredient: Ingredient): IngredientDraft {
  return {
    ingredientId: ingredient.id,
    name: ingredient.name,
    purchaseQty: String(ingredient.purchaseQty),
    unit: ingredient.unit,
    purchasePrice: String(ingredient.purchasePrice),
  };
}

// 열린 입력 묶음은 초안 하나로 정한다. 초안이 새 재료면 목록 위에, 기존 재료면 그 줄 아래에 열린다.
export function IngredientsScreen(props: { navigator: AppNavigator }): JSX.Element {
  const { data, update } = useAppData();
  const [draft, setDraft] = useDraft<IngredientDraft>(INGREDIENT_DRAFT_KEY);

  const editor = (current: IngredientDraft): JSX.Element => (
    <IngredientEditor key={current.ingredientId ?? 'new'} data={data} draft={current} onDraftChange={setDraft} onDataChange={update} />
  );

  if (data.ingredients.length === 0) {
    return (
      <AppShell screen="02" navigator={props.navigator}>
        <div className="flex flex-col gap-3 wide:max-w-170">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-bold">재료 단가부터 넣어 주세요</h1>
            <p className="text-body text-muted">거래처에서 사는 양과 값을 그대로 넣으면 단위당 단가를 계산합니다.</p>
          </div>
          <div className="rounded-group bg-surface p-4">{editor(draft ?? NEW_DRAFT)}</div>
        </div>
      </AppShell>
    );
  }

  const newDraft = draft !== null && draft.ingredientId === null ? draft : null;
  const addingNew = newDraft !== null;

  return (
    <AppShell screen="02" navigator={props.navigator}>
      <div className="flex flex-col gap-3 wide:max-w-170">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-base font-bold">재료 {data.ingredients.length}개</h1>
          <button
            type="button"
            data-ux-key="ux.menu_cost_ratio_calculator.02.ingredient_add"
            aria-expanded={addingNew}
            onClick={() => setDraft(addingNew ? null : NEW_DRAFT)}
            className={secondaryButton()}
          >
            <PlusIcon />
            재료 추가
          </button>
        </div>
        {newDraft !== null ? <div className="rounded-group bg-surface p-4">{editor(newDraft)}</div> : null}
        <ul className="flex flex-col divide-y divide-hairline rounded-group bg-surface">
          {data.ingredients.map((ingredient) => {
            const rowDraft = draft !== null && draft.ingredientId === ingredient.id ? draft : null;
            const open = rowDraft !== null;
            return (
              <li key={ingredient.id}>
                <div data-ux-key="ux.menu_cost_ratio_calculator.02.ingredient_row">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setDraft(open ? null : draftOf(ingredient))}
                    className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span data-ux-key="ux.menu_cost_ratio_calculator.02.row_name" className="text-base font-bold break-words text-ink">
                        {ingredient.name}
                      </span>
                      <span className="text-sm text-muted tabular-nums">
                        구매 <span data-ux-key="ux.menu_cost_ratio_calculator.02.row_purchase">{formatPurchase(ingredient)}</span>,{' '}
                        <span data-ux-key="ux.menu_cost_ratio_calculator.02.row_price">{formatWon(ingredient.purchasePrice)}</span>
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span data-ux-key="ux.menu_cost_ratio_calculator.02.row_unit_price" className="text-body font-semibold text-ink tabular-nums">
                        {formatUnitPrice(ingredient)}
                      </span>
                      <ChevronDownIcon className={open ? 'rotate-180 text-muted' : 'text-muted'} />
                    </span>
                  </button>
                </div>
                {rowDraft !== null ? <div className="border-t border-hairline px-4 py-4">{editor(rowDraft)}</div> : null}
              </li>
            );
          })}
        </ul>
        <PastePanel data={data} onDataChange={update} />
      </div>
    </AppShell>
  );
}
