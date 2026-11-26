import type { JSX, ReactNode } from 'react';
import { isLockedSource, type LockedSource, type PricingSource } from '../../lib/nav';
import { UX_I3 } from '../../lib/ux-keys';
import { CloseIcon, LockIcon } from '../icons';
import { PageFrame } from '../page-frame';

// pricing-keys 정적 시험이 소스에서 Key 리터럴과 문구를 찾으므로 둘 다 글자 그대로 적는다.
const FEATURES = [
  {
    key: 'ux.menu_cost_ratio_calculator.03.feature_unlimited',
    name: '메뉴 무제한',
    description: '메뉴 10개를 넘겨 저장합니다.',
  },
  {
    key: 'ux.menu_cost_ratio_calculator.03.feature_history',
    name: '단가 변동 이력',
    description: '재료 구매가가 언제 얼마로 바뀌었는지 봅니다.',
  },
  {
    key: 'ux.menu_cost_ratio_calculator.03.feature_print',
    name: '인쇄용 원가표',
    description: '메뉴별 원가표를 종이로 뽑아 직원과 나눕니다.',
  },
] as const;

// 잠금 링크로 들어왔을 때 한도 안내 자리에 두는 안내. 조사를 코드로 고르지 않고 기능마다 문장을 통째로 적는다.
const LOCKED_NOTICE: Record<LockedSource, string> = {
  history_locked: '단가 변동 이력은 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.',
  print_locked: '인쇄용 원가표는 아직 준비 중인 유료 기능입니다. 출시되면 알려 드리겠습니다.',
};

// 가격 안내의 머리줄·한도 안내·잠금 진입 안내·제목·유료 기능 셋을 그린다. 지표를 보내지 않아서 첫 HTML 용 화면에도 그대로 쓴다.
// 사전 등록 폼은 children 으로 받아 기능 셋 아래에 둔다.
export function PricingView(props: { source: PricingSource; onClose(): void; children?: ReactNode }): JSX.Element {
  return (
    <>
      <header className="border-b border-hairline">
        <PageFrame className="flex h-13 items-center gap-1">
          <button
            type="button"
            aria-label="닫기"
            data-ux-key="ux.menu_cost_ratio_calculator.03.close"
            onClick={props.onClose}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-control text-ink"
          >
            <CloseIcon />
          </button>
          <p className="text-brand font-bold">유료 기능</p>
        </PageFrame>
      </header>
      {/* 폭 960 이상은 왼쪽 단에 안내·기능 셋, 오른쪽 단(400)에 폼을 둔다. 좁은 폭은 한 열로 쌓인다. */}
      <PageFrame
        as="main"
        className="grid grid-cols-1 gap-3 py-4 wide:grid-cols-[minmax(0,1fr)_25rem] wide:items-start wide:gap-x-4"
      >
        <div className="flex min-w-0 flex-col gap-3">
          {props.source === 'limit_reached' ? (
            <p
              data-ux-key="ux.menu_cost_ratio_calculator.03.limit_notice"
              className="rounded-group border border-line bg-surface px-4 py-3 text-body break-keep"
            >
              무료로 저장할 수 있는 메뉴 10개를 다 썼습니다. 닫으면 입력하던 메뉴가 그대로 있습니다.
            </p>
          ) : null}
          {isLockedSource(props.source) ? (
            <p
              data-ux-key={UX_I3.pricingLockedNotice}
              className="flex items-start gap-2 rounded-group border border-line bg-surface px-4 py-3 text-body break-keep"
            >
              <LockIcon className="mt-0.5 shrink-0 text-muted" />
              {LOCKED_NOTICE[props.source]}
            </p>
          ) : null}
          <h1 className="text-xl font-bold break-keep wrap-break-word">메뉴가 많은 가게를 위한 유료 기능</h1>
          <ul className="divide-y divide-hairline overflow-hidden rounded-group bg-surface">
            {FEATURES.map((feature) => (
              <li key={feature.key} data-ux-key={feature.key} className="flex flex-col gap-1 px-4 py-3">
                <p className="text-base font-bold break-keep">{feature.name}</p>
                <p className="text-body text-muted break-keep">{feature.description}</p>
              </li>
            ))}
          </ul>
        </div>
        {props.children === undefined ? null : <div className="min-w-0">{props.children}</div>}
      </PageFrame>
    </>
  );
}
