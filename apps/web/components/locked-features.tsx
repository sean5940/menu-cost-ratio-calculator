'use client';
import type { JSX, MouseEvent } from 'react';
import { track } from '../lib/analytics';
import { LOCKED_SOURCE, ROUTES, type AppNavigator, type LockedFeature } from '../lib/nav';
import { LockIcon } from './icons';

// 수정키나 가운데 버튼으로 누르면 새 탭으로 여는 브라우저 기본 동작에 맡긴다.
function isPlainClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

const FEATURES: Array<{ feature: LockedFeature; key: string; name: string }> = [
  { feature: 'history', key: 'ux.menu_cost_ratio_calculator_i2.02.locked_history', name: '단가 변동 이력' },
  { feature: 'print', key: 'ux.menu_cost_ratio_calculator_i2.02.locked_print', name: '인쇄용 원가표' },
];

// 아직 없는 유료 기능 둘을 보조 면 링크로 보여 준다. 누르면 그 기능의 source 로 가격 안내를 연다.
export function LockedFeatures(props: { navigator: AppNavigator }): JSX.Element {
  const open =
    (feature: LockedFeature) =>
    (event: MouseEvent<HTMLAnchorElement>): void => {
      if (!isPlainClick(event)) return;
      event.preventDefault();
      track({ name: 'locked_feature_clicked', params: { feature } });
      props.navigator.push(ROUTES.pricing(LOCKED_SOURCE[feature]));
    };

  return (
    <section
      data-ux-key="ux.menu_cost_ratio_calculator_i2.02.locked_group"
      aria-label="유료 예정 기능"
      className="flex flex-col gap-3 border-t border-hairline pt-4 wide:border-t-0 wide:pt-0"
    >
      {FEATURES.map(({ feature, key, name }) => (
        <a
          key={feature}
          href={ROUTES.pricing(LOCKED_SOURCE[feature])}
          data-ux-key={key}
          onClick={open(feature)}
          className="flex min-h-12 items-center gap-3 rounded-control border border-line bg-surface px-4 text-body font-semibold text-ink"
        >
          <LockIcon className="shrink-0 text-muted" />
          <span data-ux-key="ux.menu_cost_ratio_calculator_i2.02.locked_label" className="min-w-0 flex-1 break-keep">
            {name}
          </span>
          <span
            data-ux-key="ux.menu_cost_ratio_calculator_i2.02.locked_badge"
            className="shrink-0 rounded-badge bg-canvas px-2 text-badge font-bold text-muted"
          >
            유료 예정
          </span>
        </a>
      ))}
      <p data-ux-key="ux.menu_cost_ratio_calculator_i2.02.locked_note" className="text-sm break-keep text-muted">
        아직 준비 중인 기능입니다. 누르면 가격과 출시 알림 신청을 봅니다.
      </p>
    </section>
  );
}
