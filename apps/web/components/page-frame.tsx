import type { JSX } from 'react';

// 머리줄·본문·바닥이 같은 안쪽 틀(최대 폭 1080, 좌우 여백 16, 폭 960 이상 32)을 써서 왼쪽 기준선을 맞춘다.
const FRAME = 'mx-auto w-full max-w-frame px-4 wide:px-8';

export function PageFrame(props: {
  children: React.ReactNode;
  as?: 'div' | 'header' | 'main' | 'nav' | 'footer';
  className?: string;
}): JSX.Element {
  const Tag = props.as ?? 'div';
  return <Tag className={props.className === undefined ? FRAME : `${FRAME} ${props.className}`}>{props.children}</Tag>;
}
