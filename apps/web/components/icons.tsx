import type { JSX, ReactNode } from 'react';

// DESIGN.md 「Shapes」 의 선 아이콘 한 세트. 24 격자를 20px 로 줄여 그리므로 선 굵기 2.4 가 화면에서 2px 이 된다.
// 아이콘은 글자나 aria-label 옆에 붙는 장식이라 늘 aria-hidden 으로 숨긴다.
function LineIcon(props: { className?: string; children: ReactNode }): JSX.Element {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={props.className}
    >
      {props.children}
    </svg>
  );
}

export function WarningIcon(props: { className?: string }): JSX.Element {
  return (
    <LineIcon className={props.className}>
      <path d="M12 3 2 20h20L12 3z" />
      <path d="M12 10v4" />
      <path d="M12 17.5h.01" />
    </LineIcon>
  );
}

export function TrashIcon(props: { className?: string }): JSX.Element {
  return (
    <LineIcon className={props.className}>
      <path d="M4 7h16" />
      <path d="M9 7V4h6v3" />
      <path d="m6 7 1 13h10l1-13" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </LineIcon>
  );
}

export function ChevronDownIcon(props: { className?: string }): JSX.Element {
  return (
    <LineIcon className={props.className}>
      <path d="m6 9 6 6 6-6" />
    </LineIcon>
  );
}

export function PlusIcon(props: { className?: string }): JSX.Element {
  return (
    <LineIcon className={props.className}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </LineIcon>
  );
}

export function CloseIcon(props: { className?: string }): JSX.Element {
  return (
    <LineIcon className={props.className}>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </LineIcon>
  );
}

export function CheckIcon(props: { className?: string }): JSX.Element {
  return (
    <LineIcon className={props.className}>
      <path d="m5 12 5 5 9-10" />
    </LineIcon>
  );
}

export function LockIcon(props: { className?: string }): JSX.Element {
  return (
    <LineIcon className={props.className}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </LineIcon>
  );
}

// 돌리는 움직임은 쓰는 쪽이 className 으로 준다(animate-spin).
export function SpinnerIcon(props: { className?: string }): JSX.Element {
  return (
    <LineIcon className={props.className}>
      <path d="M21 12a9 9 0 1 1-6.2-8.56" />
    </LineIcon>
  );
}
