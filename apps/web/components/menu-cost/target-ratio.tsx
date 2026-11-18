import { useId, useState, type JSX } from 'react';
import { parseNumberInput } from '../../lib/format';
import { FREE_MENU_LIMIT, setTargetRatio, type AppData } from '../../lib/store';

// 목표 원가율 입력과 메뉴 수. 1~99 밖의 값은 저장하지 않고 오류 문구를 보이며 앞 값으로 계속 계산한다.
// 입력 중 글자는 지역 상태에 두고 포커스를 잃으면 저장된 값으로 되돌린다.
export function TargetRatio(props: { data: AppData; update(next: AppData): void }): JSX.Element {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const change = (value: string): void => {
    setText(value);
    const result = setTargetRatio(props.data, parseNumberInput(value));
    if (result.ok) {
      setError(null);
      props.update(result.data);
    } else {
      setError(result.error);
    }
  };

  const leave = (): void => {
    setText(null);
    setError(null);
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor={inputId} className="text-sm font-semibold text-muted break-keep">
            목표 원가율
          </label>
          <input
            id={inputId}
            data-ux-key="ux.menu_cost_ratio_calculator.01.target_ratio"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={text ?? String(props.data.targetRatio)}
            onChange={(event) => change(event.target.value)}
            onBlur={leave}
            aria-invalid={error !== null}
            aria-describedby={error === null ? undefined : errorId}
            className={`min-h-11 w-16 rounded-control border bg-surface px-2 text-right text-base text-ink tabular-nums ${error === null ? 'border-line' : 'border-error'}`}
          />
          <span className="text-body text-muted">%</span>
        </div>
        <p data-ux-key="ux.menu_cost_ratio_calculator.01.menu_count" className="text-sm text-muted tabular-nums">
          메뉴 {props.data.menus.length} / {FREE_MENU_LIMIT}개
        </p>
      </div>
      {error === null ? null : (
        <p id={errorId} className="text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
