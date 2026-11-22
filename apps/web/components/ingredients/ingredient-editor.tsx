'use client';
import { useId, useRef, useState, type FormEvent, type JSX, type RefObject } from 'react';
import { track } from '../../lib/analytics';
import { UNIT_LABEL, type Unit } from '../../lib/calc';
import type { IngredientDraft } from '../../lib/draft';
import { parseNumberInput } from '../../lib/format';
import {
  countPriceChanges,
  daysSinceFirstSave,
  deleteIngredient,
  menusUsing,
  saveIngredient,
  type AppData,
  type FieldErrors,
} from '../../lib/store';
import { TrashIcon } from '../icons';

const BUTTON = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-4 text-body font-semibold';
export const PRIMARY_BUTTON = `${BUTTON} bg-primary text-on-primary disabled:cursor-not-allowed disabled:bg-hairline disabled:text-muted`;

// 글자색 클래스를 하나만 넣어야 두 색 클래스가 겹쳐 CSS 순서로 색이 정해지는 일이 없다.
export function secondaryButton(text: 'text-primary' | 'text-ink' | 'text-error' = 'text-primary'): string {
  return `${BUTTON} border border-line bg-surface ${text}`;
}

export function inputClass(invalid: boolean): string {
  const base = 'min-h-11 w-full min-w-0 rounded-control border bg-surface px-3 text-base text-ink placeholder:text-muted';
  return `${base} ${invalid ? 'border-error' : 'border-line'}`;
}

// 저장에 실패하면 이 순서로 첫 오류 입력란에 포커스를 옮긴다.
const FIELDS = ['name', 'purchaseQty', 'purchasePrice'] as const;
type Field = (typeof FIELDS)[number];

const UNIT_OPTIONS: ReadonlyArray<{ unit: Unit; uxKey: string }> = [
  { unit: 'g', uxKey: 'ux.menu_cost_ratio_calculator.02.unit_g' },
  { unit: 'ml', uxKey: 'ux.menu_cost_ratio_calculator.02.unit_ml' },
  { unit: 'ea', uxKey: 'ux.menu_cost_ratio_calculator.02.unit_ea' },
];

// ref 를 props 묶음에서 따로 꺼내 받는다. 묶음째 읽으면 react-hooks/refs 규칙이 렌더 중 ref 접근으로 본다.
function TextField({
  label,
  uxKey,
  value,
  placeholder,
  inputMode,
  suffix,
  error,
  inputRef,
  onChange,
}: {
  label: string;
  uxKey: string;
  value: string;
  placeholder: string;
  inputMode?: 'text' | 'decimal' | 'numeric';
  suffix?: string;
  error: string | undefined;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange(value: string): void;
}): JSX.Element {
  const id = useId();
  const errorId = `${id}-error`;
  const invalid = error !== undefined;
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold text-muted">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          ref={inputRef}
          type="text"
          inputMode={inputMode ?? 'text'}
          value={value}
          placeholder={placeholder}
          data-ux-key={uxKey}
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass(invalid)} ${inputMode === undefined ? '' : 'tabular-nums'}`}
        />
        {suffix === undefined ? null : <span className="text-body text-ink">{suffix}</span>}
      </div>
      {invalid ? (
        <p id={errorId} className="text-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

// 재료 입력 묶음. 입력값은 초안(sessionStorage)에 바로 쓰고 오류와 삭제 확인만 이 묶음의 지역 상태로 둔다.
export function IngredientEditor(props: {
  data: AppData;
  draft: IngredientDraft;
  onDraftChange(next: IngredientDraft | null): void;
  onDataChange(next: AppData): void;
}): JSX.Element {
  const { data, draft } = props;
  const [errors, setErrors] = useState<FieldErrors>({});
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const unitLabelId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const qtyRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);

  const change = (patch: Partial<IngredientDraft>): void => props.onDraftChange({ ...draft, ...patch });

  const save = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const result = saveIngredient(data, {
      id: draft.ingredientId ?? undefined,
      name: draft.name,
      purchaseQty: parseNumberInput(draft.purchaseQty),
      unit: draft.unit,
      purchasePrice: parseNumberInput(draft.purchasePrice),
    });
    if (!result.ok) {
      if (result.reason === 'invalid') {
        setErrors(result.errors);
        const refs: Record<Field, RefObject<HTMLInputElement | null>> = { name: nameRef, purchaseQty: qtyRef, purchasePrice: priceRef };
        const first = FIELDS.find((field) => result.errors[field] !== undefined);
        if (first !== undefined) refs[first].current?.focus();
      }
      return;
    }
    props.onDataChange(result.data);
    props.onDraftChange(null);
    // 구매가가 바뀐 재료가 있을 때만 보낸다. 새 재료와 값 그대로 저장은 보내지 않는다.
    const changed = countPriceChanges(data, result.data);
    if (changed > 0) {
      track({
        name: 'price_updated',
        params: { method: 'manual', item_count: changed, days_since_first_save: daysSinceFirstSave(data, new Date()) },
      });
    }
  };

  const ingredientId = draft.ingredientId;
  const users = ingredientId === null ? [] : menusUsing(data, ingredientId);
  const remove = (): void => {
    if (ingredientId === null) return;
    props.onDataChange(deleteIngredient(data, ingredientId));
    props.onDraftChange(null);
  };

  return (
    <form onSubmit={save} className="flex flex-col gap-3">
      {ingredientId === null ? <h2 className="text-base font-bold">새 재료</h2> : null}
      <TextField
        label="재료 이름"
        uxKey="ux.menu_cost_ratio_calculator.02.name_input"
        value={draft.name}
        placeholder="예: 원두"
        error={errors.name}
        inputRef={nameRef}
        onChange={(value) => change({ name: value })}
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="구매량"
          uxKey="ux.menu_cost_ratio_calculator.02.qty_input"
          value={draft.purchaseQty}
          placeholder="1000"
          inputMode="decimal"
          error={errors.purchaseQty}
          inputRef={qtyRef}
          onChange={(value) => change({ purchaseQty: value })}
        />
        <div className="flex min-w-0 flex-col gap-1">
          <p id={unitLabelId} className="text-sm font-semibold text-muted">
            단위
          </p>
          <div role="group" aria-labelledby={unitLabelId} className="grid grid-cols-3">
            {UNIT_OPTIONS.map((option, index) => {
              const pressed = draft.unit === option.unit;
              const edge = index === 0 ? 'rounded-l-control' : index === UNIT_OPTIONS.length - 1 ? '-ml-px rounded-r-control' : '-ml-px';
              const tone = pressed ? 'z-10 border-primary bg-primary text-on-primary' : 'border-line bg-surface text-ink';
              return (
                <button
                  key={option.unit}
                  type="button"
                  data-ux-key={option.uxKey}
                  aria-pressed={pressed}
                  onClick={() => change({ unit: option.unit })}
                  className={`relative min-h-11 border text-body font-semibold focus-visible:z-20 ${edge} ${tone}`}
                >
                  {UNIT_LABEL[option.unit]}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <TextField
        label="구매가"
        uxKey="ux.menu_cost_ratio_calculator.02.price_input"
        value={draft.purchasePrice}
        placeholder="30000"
        inputMode="numeric"
        suffix="원"
        error={errors.purchasePrice}
        inputRef={priceRef}
        onChange={(value) => change({ purchasePrice: value })}
      />
      <button type="submit" data-ux-key="ux.menu_cost_ratio_calculator.02.ingredient_save" className={PRIMARY_BUTTON}>
        재료 저장
      </button>
      {ingredientId === null ? null : confirmingDelete ? (
        <div className="flex flex-col gap-2">
          <p className="text-body text-ink">이 재료를 쓰는 메뉴: {users.map((menu) => menu.name).join(', ')}</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={remove} className={secondaryButton('text-error')}>
              그래도 삭제
            </button>
            <button type="button" onClick={() => setConfirmingDelete(false)} className={secondaryButton('text-ink')}>
              삭제 취소
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => (users.length === 0 ? remove() : setConfirmingDelete(true))}
          className={secondaryButton('text-error')}
        >
          <TrashIcon />
          재료 삭제
        </button>
      )}
    </form>
  );
}
