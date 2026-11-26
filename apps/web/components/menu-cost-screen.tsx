'use client';
import { useEffect, useRef, type JSX } from 'react';
import { trackView } from '../lib/analytics';
import { MENU_DRAFT_KEY, type MenuDraft } from '../lib/draft';
import type { AppNavigator } from '../lib/nav';
import { useAppData, useDraft } from '../lib/use-storage';
import { AppShell } from './app-shell';
import { PlusIcon } from './icons';
import { LockedFeatures } from './locked-features';
import { EmptyState } from './menu-cost/empty-state';
import { MenuEditor, menuDraftOf, newMenuDraft } from './menu-cost/menu-editor';
import { MenuRow } from './menu-cost/menu-row';
import { TargetRatio } from './menu-cost/target-ratio';

// 편집기의 열림 상태는 곧 초안이다. 초안이 가리키는 메뉴 줄 아래(새 메뉴면 목록 끝이나 빈 상태)에 편집기를 하나만 연다.
export function MenuCostScreen(props: { navigator: AppNavigator }): JSX.Element {
  const { data, update } = useAppData();
  const [draft, setDraft] = useDraft<MenuDraft>(MENU_DRAFT_KEY);

  useEffect(() => {
    trackView({ name: 'page_view', params: { page_location: window.location.href } });
  }, []);

  // 잠금 묶음 노출 이벤트는 화면이 떠 있는 동안 한 번만 보낸다.
  // 서버 렌더와 하이드레이션 첫 렌더에서는 메뉴가 0개라서 저장소를 읽어 메뉴가 생긴 뒤에 보낸다.
  const lockedViewSent = useRef(false);
  const menuCount = data.menus.length;
  useEffect(() => {
    if (menuCount === 0 || lockedViewSent.current) return;
    lockedViewSent.current = true;
    trackView({ name: 'locked_feature_viewed', params: { menu_count: menuCount } });
  }, [menuCount]);

  const editor =
    draft === null ? null : (
      <MenuEditor
        key={draft.menuId ?? 'new'}
        data={data}
        draft={draft}
        setDraft={setDraft}
        update={update}
        navigator={props.navigator}
      />
    );
  const addingNew = draft !== null && draft.menuId === null;

  return (
    <AppShell screen="01" navigator={props.navigator}>
      {data.menus.length === 0 ? (
        <div className="flex flex-col gap-3 wide:max-w-170">
          <EmptyState
            hasIngredients={data.ingredients.length > 0}
            navigator={props.navigator}
            onAddMenu={() => setDraft(newMenuDraft())}
            editor={addingNew ? editor : null}
          />
        </div>
      ) : (
        // 폭 960 이상은 왼쪽 단(최대 680)에 목록, 오른쪽 단(320)에 잠금 묶음을 둔다. 좁은 폭은 한 열로 쌓인다.
        <div className="grid grid-cols-1 gap-3 wide:grid-cols-[minmax(0,42.5rem)_20rem] wide:items-start wide:gap-x-4">
          <div className="flex min-w-0 flex-col gap-3">
            <h1 className="sr-only">메뉴 원가</h1>
            <TargetRatio data={data} update={update} />
            <ul className="divide-y divide-hairline overflow-hidden rounded-group bg-surface">
              {data.menus.map((menu) => {
                const open = draft !== null && draft.menuId === menu.id;
                return (
                  <MenuRow
                    key={menu.id}
                    menu={menu}
                    ingredients={data.ingredients}
                    targetRatio={data.targetRatio}
                    open={open}
                    onToggle={() => setDraft(open ? null : menuDraftOf(menu))}
                  >
                    {open ? <div className="pb-4">{editor}</div> : null}
                  </MenuRow>
                );
              })}
              {addingNew ? <li className="py-4">{editor}</li> : null}
            </ul>
            {addingNew ? null : (
              <button
                type="button"
                data-ux-key="ux.menu_cost_ratio_calculator.01.menu_add"
                onClick={() => setDraft(newMenuDraft())}
                className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-control border border-line bg-surface px-4 text-body font-semibold text-primary"
              >
                <PlusIcon />
                메뉴 추가
              </button>
            )}
          </div>
          <div className="wide:sticky wide:top-4">
            <LockedFeatures navigator={props.navigator} />
          </div>
        </div>
      )}
    </AppShell>
  );
}
