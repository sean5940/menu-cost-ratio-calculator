'use client';
import { useId, useState, type JSX } from 'react';
import { track } from '../../lib/analytics';
import { formatWon } from '../../lib/format';
import { applyPreview, buildPreview, parsePastedTable, pickIngredient, skipRow, type PreviewRow } from '../../lib/paste';
import { daysSinceFirstSave, type AppData } from '../../lib/store';
import { inputClass, PRIMARY_BUTTON, secondaryButton } from './ingredient-editor';

// 줄 번호 → 고른 재료 id. null 은 건너뛰기다.
type Overrides = ReadonlyMap<number, string | null>;

function applyOverrides(rows: PreviewRow[], overrides: Overrides, data: AppData): PreviewRow[] {
  let result = rows;
  overrides.forEach((choice, index) => {
    if (choice === null) {
      result = skipRow(result, index);
      return;
    }
    const ingredient = data.ingredients.find((item) => item.id === choice);
    if (ingredient !== undefined) result = pickIngredient(result, index, ingredient);
  });
  return result;
}

function ColumnSelect(props: { label: string; uxKey: string; value: number; columnCount: number; onChange(value: number): void }): JSX.Element {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold text-muted">
        {props.label}
      </label>
      <select
        id={id}
        value={props.value}
        data-ux-key={props.uxKey}
        onChange={(event) => props.onChange(Number(event.target.value))}
        className={inputClass(false)}
      >
        {Array.from({ length: props.columnCount }, (_, column) => (
          <option key={column} value={column}>
            {column + 1}열
          </option>
        ))}
      </select>
    </div>
  );
}

// 거래명세서 붙여넣기 묶음. 「단가 적용」 을 누르기 전에는 저장된 데이터를 바꾸지 않는다.
export function PastePanel(props: { data: AppData; onDataChange(next: AppData): void }): JSX.Element {
  const { data } = props;
  const [text, setText] = useState('');
  const [itemColumn, setItemColumn] = useState(0);
  const [amountColumn, setAmountColumn] = useState(1);
  const [overrides, setOverrides] = useState<Overrides>(new Map());
  const descriptionId = useId();

  const table = parsePastedTable(text);
  const pasted = table.rows.length > 0;
  // 열이 하나뿐이면 금액 열도 1열로 보인다.
  const lastColumn = Math.max(table.columnCount - 1, 0);
  const item = Math.min(itemColumn, lastColumn);
  const amount = Math.min(amountColumn, lastColumn);
  const rows = applyOverrides(buildPreview(table, item, amount, data.ingredients), overrides, data);
  const canApply = rows.some((row) => row.match !== null && !row.skipped);

  // 붙여 넣은 글이 바뀌면 열과 줄마다 고른 값을 처음으로 돌린다. 빈 글로 부르면 묶음을 비운다.
  const restart = (next: string): void => {
    setText(next);
    setItemColumn(0);
    setAmountColumn(1);
    setOverrides(new Map());
  };

  const choose = (index: number, choice: string | null): void => setOverrides(new Map(overrides).set(index, choice));

  const apply = (): void => {
    const result = applyPreview(data, rows);
    props.onDataChange(result.data);
    if (result.changed > 0) {
      track({
        name: 'price_updated',
        params: { method: 'paste', item_count: result.changed, days_since_first_save: daysSinceFirstSave(data, new Date()) },
      });
    }
    restart('');
  };

  return (
    <section className="flex flex-col gap-3 rounded-group bg-surface p-4">
      <h2 className="text-base font-bold">거래명세서 붙여넣기</h2>
      <p id={descriptionId} className="text-body text-muted">
        표를 붙여 넣고 품목 열과 금액 열을 고르세요.
      </p>
      <textarea
        value={text}
        rows={4}
        aria-label="붙여 넣을 표"
        aria-describedby={descriptionId}
        data-ux-key="ux.menu_cost_ratio_calculator.02.paste_input"
        onChange={(event) => restart(event.target.value)}
        className="min-h-24 w-full rounded-control border border-line bg-surface p-3 text-base text-ink"
      />
      {pasted ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <ColumnSelect
              label="품목 열"
              uxKey="ux.menu_cost_ratio_calculator.02.item_column"
              value={item}
              columnCount={table.columnCount}
              onChange={(value) => {
                setItemColumn(value);
                setOverrides(new Map());
              }}
            />
            <ColumnSelect
              label="금액 열"
              uxKey="ux.menu_cost_ratio_calculator.02.amount_column"
              value={amount}
              columnCount={table.columnCount}
              onChange={(value) => {
                setAmountColumn(value);
                setOverrides(new Map());
              }}
            />
          </div>
          <table className="w-full table-fixed text-left text-body tabular-nums">
            <thead>
              <tr className="text-sm text-muted">
                <th scope="col" className="py-2 font-semibold">
                  품목
                </th>
                <th scope="col" className="py-2 font-semibold">
                  지금
                </th>
                <th scope="col" className="py-2 font-semibold">
                  바뀔 값
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.index} data-ux-key="ux.menu_cost_ratio_calculator.02.preview_row" className="border-t border-hairline align-top">
                  <td
                    data-ux-key="ux.menu_cost_ratio_calculator.02.preview_item"
                    className={`py-2 pr-2 break-words ${row.skipped ? 'text-muted line-through' : 'font-semibold text-ink'}`}
                  >
                    {row.item}
                  </td>
                  {row.match !== null ? (
                    <>
                      <td data-ux-key="ux.menu_cost_ratio_calculator.02.preview_before" className="py-2 pr-2 text-muted">
                        {formatWon(row.match.before)}
                      </td>
                      <td data-ux-key="ux.menu_cost_ratio_calculator.02.preview_after" className="py-2 font-bold text-ink">
                        {formatWon(row.amount)}
                      </td>
                    </>
                  ) : row.skipped ? (
                    <td colSpan={2} />
                  ) : (
                    <td colSpan={2} className="py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          data-ux-key="ux.menu_cost_ratio_calculator.02.preview_nomatch"
                          className="rounded-badge bg-warn-tint px-2 text-badge font-bold text-on-warn"
                        >
                          맞는 재료 없음
                        </span>
                        <select
                          value=""
                          aria-label={`${row.item} 재료 고르기`}
                          data-ux-key="ux.menu_cost_ratio_calculator.02.preview_pick"
                          onChange={(event) => {
                            if (event.target.value !== '') choose(row.index, event.target.value);
                          }}
                          className="min-h-11 min-w-0 rounded-control border border-line bg-surface px-2 text-body text-ink"
                        >
                          <option value="">재료 고르기</option>
                          {data.ingredients.map((ingredient) => (
                            <option key={ingredient.id} value={ingredient.id}>
                              {ingredient.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          data-ux-key="ux.menu_cost_ratio_calculator.02.preview_skip"
                          onClick={() => choose(row.index, null)}
                          className={secondaryButton('text-ink')}
                        >
                          건너뛰기
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm text-muted">단가 적용을 누르기 전에는 단가표가 바뀌지 않습니다.</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-ux-key="ux.menu_cost_ratio_calculator.02.paste_cancel"
              onClick={() => restart('')}
              className={secondaryButton('text-ink')}
            >
              붙여넣기 취소
            </button>
            <button
              type="button"
              data-ux-key="ux.menu_cost_ratio_calculator.02.paste_apply"
              disabled={!canApply}
              onClick={apply}
              className={PRIMARY_BUTTON}
            >
              단가 적용
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}
