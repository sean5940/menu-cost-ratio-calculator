import { useId, useState, type FormEvent, type JSX } from 'react';
import { track } from '../../lib/analytics';
import { UNIT_LABEL, type Menu } from '../../lib/calc';
import type { MenuDraft } from '../../lib/draft';
import { parseNumberInput } from '../../lib/format';
import { ROUTES, type AppNavigator } from '../../lib/nav';
import { saveMenu, type AppData, type FieldErrors, type MenuInput } from '../../lib/store';
import { PlusIcon, TrashIcon } from '../icons';

type DraftLine = MenuDraft['lines'][number];

function emptyLine(): DraftLine {
  return { ingredientId: null, qty: '', lossRate: '0' };
}

export function newMenuDraft(): MenuDraft {
  return { menuId: null, name: '', price: '', lines: [emptyLine()] };
}

export function menuDraftOf(menu: Menu): MenuDraft {
  return {
    menuId: menu.id,
    name: menu.name,
    price: String(menu.price),
    lines: menu.lines.map((line) => ({ ingredientId: line.ingredientId, qty: String(line.qty), lossRate: String(line.lossRate) })),
  };
}

// 사용량과 로스율은 비워 두면 0 으로 읽는다. 판매가는 비우면 NaN 이 되어 저장 검사에서 오류가 난다.
function blankAsZero(text: string): number {
  return text.trim() === '' ? 0 : parseNumberInput(text);
}

function toMenuInput(draft: MenuDraft): MenuInput {
  return {
    id: draft.menuId ?? undefined,
    name: draft.name,
    price: parseNumberInput(draft.price),
    lines: draft.lines.map((line) => ({
      ingredientId: line.ingredientId,
      qty: blankAsZero(line.qty),
      lossRate: blankAsZero(line.lossRate),
    })),
  };
}

// 레시피 머리 줄과 각 줄이 같은 열(재료 92 / 사용량 남는 폭 / 로스율 80 / 삭제 44, 사이 8)을 쓴다.
// 사용량 칸이 minmax(0, 1fr) 라 폭 375 에서도 줄이 가로로 넘치지 않는다.
const LINE_GRID = 'grid grid-cols-[92px_minmax(0,1fr)_80px_44px] items-center gap-2';

function controlClass(invalid: boolean): string {
  return `min-h-11 w-full min-w-0 rounded-control border bg-surface px-2 text-base text-ink ${invalid ? 'border-error' : 'border-line'}`;
}

// 펼친 줄 아래(또는 목록 끝·빈 상태)에 놓이는 메뉴 편집기. 입력은 모두 초안에 바로 쓴다.
// 초안이 세션 저장소에 있어 가격 안내에 다녀오거나 탭을 오가도 같은 입력으로 다시 열린다.
export function MenuEditor(props: {
  data: AppData;
  draft: MenuDraft;
  setDraft(next: MenuDraft | null): void;
  update(next: AppData): void;
  navigator: AppNavigator;
}): JSX.Element {
  const baseId = useId();
  const [errors, setErrors] = useState<FieldErrors>({});
  const { data, draft, setDraft } = props;

  // 오류 키(name·price·lines.0.lossRate)와 입력란 id 를 같은 규칙으로 만들어 첫 오류로 포커스를 옮긴다.
  const fieldId = (key: string): string => `${baseId}-${key.replace(/\./g, '-')}`;
  const errorId = (key: string): string => `${fieldId(key)}-error`;
  const headId = (column: string): string => `${baseId}-head-${column}`;

  const setLine = (index: number, patch: Partial<DraftLine>): void => {
    setDraft({ ...draft, lines: draft.lines.map((line, i) => (i === index ? { ...line, ...patch } : line)) });
  };

  const save = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const result = saveMenu(data, toMenuInput(draft));
    if (result.ok) {
      const saved = result.data.menus.find((menu) => menu.id === result.id);
      props.update(result.data);
      setDraft(null);
      track({ name: 'menu_saved', params: { menu_count: result.data.menus.length, ingredient_count: saved?.lines.length ?? 0 } });
      return;
    }
    if (result.reason === 'limit') {
      // 초안은 지우지 않는다. 가격 안내를 닫고 돌아오면 같은 편집기가 그 입력으로 다시 열린다.
      setErrors({});
      track({ name: 'menu_limit_reached', params: { menu_count: data.menus.length } });
      props.navigator.push(ROUTES.pricing('limit_reached'));
      return;
    }
    setErrors(result.errors);
    const first = Object.keys(result.errors)[0];
    if (first !== undefined) document.getElementById(fieldId(first))?.focus();
  };

  return (
    <form onSubmit={save} className="flex flex-col gap-4 px-4">
      <div className="flex flex-col gap-1">
        <label htmlFor={fieldId('name')} className="text-sm font-semibold text-muted">
          메뉴 이름
        </label>
        <input
          id={fieldId('name')}
          data-ux-key="ux.menu_cost_ratio_calculator.01.name_input"
          type="text"
          autoComplete="off"
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          aria-invalid={errors.name !== undefined}
          aria-describedby={errors.name === undefined ? undefined : errorId('name')}
          className={controlClass(errors.name !== undefined)}
        />
        {errors.name === undefined ? null : (
          <p id={errorId('name')} className="text-sm text-error">
            {errors.name}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={fieldId('price')} className="text-sm font-semibold text-muted">
          판매가
        </label>
        <div className="flex items-center gap-2">
          <input
            id={fieldId('price')}
            data-ux-key="ux.menu_cost_ratio_calculator.01.price_input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={draft.price}
            onChange={(event) => setDraft({ ...draft, price: event.target.value })}
            aria-invalid={errors.price !== undefined}
            aria-describedby={errors.price === undefined ? undefined : errorId('price')}
            className={`${controlClass(errors.price !== undefined)} text-right tabular-nums`}
          />
          <span className="text-body text-muted">원</span>
        </div>
        {errors.price === undefined ? null : (
          <p id={errorId('price')} className="text-sm text-error">
            {errors.price}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className={`${LINE_GRID} text-sm font-semibold text-muted`}>
          <span id={headId('ingredient')} className="min-w-0">
            레시피 재료
          </span>
          <span id={headId('qty')} className="min-w-0">
            사용량
          </span>
          <span id={headId('loss')} className="min-w-0">
            로스율
          </span>
          <span aria-hidden="true" />
        </div>
        <ul className="flex flex-col gap-2">
          {draft.lines.map((line, index) => {
            const ingredient = data.ingredients.find((item) => item.id === line.ingredientId);
            const lossKey = `lines.${index}.lossRate`;
            const lossError = errors[lossKey];
            return (
              <li key={index} className="flex flex-col gap-1">
                <div className={LINE_GRID}>
                  <select
                    data-ux-key="ux.menu_cost_ratio_calculator.01.line_ingredient"
                    aria-labelledby={headId('ingredient')}
                    value={line.ingredientId ?? ''}
                    onChange={(event) => setLine(index, { ingredientId: event.target.value === '' ? null : event.target.value })}
                    className={controlClass(false)}
                  >
                    <option value="">재료 고르기</option>
                    {data.ingredients.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                  <span className="flex min-w-0 items-center gap-1">
                    <input
                      data-ux-key="ux.menu_cost_ratio_calculator.01.line_qty"
                      aria-labelledby={headId('qty')}
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={line.qty}
                      onChange={(event) => setLine(index, { qty: event.target.value })}
                      className={`${controlClass(false)} text-right tabular-nums`}
                    />
                    <span className="w-6 shrink-0 text-body text-muted">{ingredient === undefined ? '' : UNIT_LABEL[ingredient.unit]}</span>
                  </span>
                  <span className="flex min-w-0 items-center gap-1">
                    <input
                      id={fieldId(lossKey)}
                      data-ux-key="ux.menu_cost_ratio_calculator.01.line_loss"
                      aria-labelledby={headId('loss')}
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={line.lossRate}
                      onChange={(event) => setLine(index, { lossRate: event.target.value })}
                      aria-invalid={lossError !== undefined}
                      aria-describedby={lossError === undefined ? undefined : errorId(lossKey)}
                      className={`${controlClass(lossError !== undefined)} text-right tabular-nums`}
                    />
                    <span className="shrink-0 text-body text-muted">%</span>
                  </span>
                  <button
                    type="button"
                    data-ux-key="ux.menu_cost_ratio_calculator.01.line_remove"
                    aria-label={ingredient === undefined ? '레시피 줄 삭제' : `${ingredient.name} 줄 삭제`}
                    onClick={() => setDraft({ ...draft, lines: draft.lines.filter((_, i) => i !== index) })}
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-control text-muted"
                  >
                    <TrashIcon />
                  </button>
                </div>
                {lossError === undefined ? null : (
                  <p id={errorId(lossKey)} className="text-sm text-error">
                    {lossError}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          data-ux-key="ux.menu_cost_ratio_calculator.01.line_add"
          onClick={() => setDraft({ ...draft, lines: [...draft.lines, emptyLine()] })}
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-control px-2 text-body font-semibold text-primary"
        >
          <PlusIcon />
          줄 추가
        </button>
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          data-ux-key="ux.menu_cost_ratio_calculator.01.menu_cancel"
          onClick={() => setDraft(null)}
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-surface px-4 text-body font-semibold text-primary"
        >
          취소
        </button>
        <button
          type="submit"
          data-ux-key="ux.menu_cost_ratio_calculator.01.menu_save"
          className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-4 text-body font-semibold text-on-primary"
        >
          메뉴 저장
        </button>
      </div>
    </form>
  );
}
