import { useId, type JSX, type MouseEvent, type ReactNode } from 'react';
import { ROUTES, type AppNavigator } from '../../lib/nav';

// 새 탭 열기·가운데 클릭은 브라우저에 맡기고 일반 왼쪽 클릭만 앱 안 이동으로 바꾼다.
function isPlainClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

const PRIMARY_ACTION =
  'inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-4 text-body font-semibold text-on-primary disabled:cursor-not-allowed disabled:bg-hairline disabled:text-muted';
const SECONDARY_ACTION =
  'inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-surface px-4 text-body font-semibold text-primary';

// 메뉴가 0개일 때 목표 원가율 줄과 목록 대신 보이는 안내 묶음이다.
// 새 메뉴 편집기가 열려 있으면 2단계 버튼 대신 그 편집기를 묶음 아래에 둔다.
export function EmptyState(props: {
  hasIngredients: boolean;
  navigator: AppNavigator;
  onAddMenu(): void;
  editor: ReactNode;
}): JSX.Element {
  const hintId = useId();
  const editorOpen = props.editor !== null;

  const goIngredients = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    props.navigator.push(ROUTES.ingredients);
  };

  return (
    <section className="flex flex-col gap-4 rounded-group bg-surface py-4">
      <div className="flex flex-col gap-2 px-4">
        <h1 className="text-xl font-bold break-keep wrap-break-word">메뉴 원가율을 계산해 보세요</h1>
        <p className="text-body text-muted break-keep">
          재료 단가표와 메뉴별 레시피를 한 번 넣어 두면 원가, 원가율, 마진을 늘 맞게 계산합니다. 넣은 내용은 이 브라우저에만 저장됩니다.
        </p>
      </div>
      <ol className="flex flex-col gap-4 px-4">
        <li className="flex gap-3">
          <span aria-hidden="true" className="text-base font-bold text-primary tabular-nums">
            1
          </span>
          <div className="flex flex-1 flex-col items-start gap-2">
            <p className="text-body break-keep">재료 단가표에 재료와 구매가를 넣습니다.</p>
            <a
              href={ROUTES.ingredients}
              data-ux-key="ux.menu_cost_ratio_calculator.01.empty_add_ingredient"
              onClick={goIngredients}
              className={props.hasIngredients ? SECONDARY_ACTION : PRIMARY_ACTION}
            >
              재료 넣기
            </a>
          </div>
        </li>
        <li className="flex gap-3">
          <span aria-hidden="true" className="text-base font-bold text-primary tabular-nums">
            2
          </span>
          <div className="flex flex-1 flex-col items-start gap-2">
            <p className="text-body break-keep">메뉴마다 판매가와 레시피를 넣습니다.</p>
            {editorOpen ? null : (
              <>
                <button
                  type="button"
                  data-ux-key="ux.menu_cost_ratio_calculator.01.empty_add_menu"
                  disabled={!props.hasIngredients}
                  aria-describedby={props.hasIngredients ? undefined : hintId}
                  onClick={props.onAddMenu}
                  className={PRIMARY_ACTION}
                >
                  첫 메뉴 넣기
                </button>
                {props.hasIngredients ? null : (
                  <p id={hintId} className="text-sm text-muted">
                    재료를 하나 넣으면 열립니다.
                  </p>
                )}
              </>
            )}
          </div>
        </li>
      </ol>
      {props.editor}
    </section>
  );
}
