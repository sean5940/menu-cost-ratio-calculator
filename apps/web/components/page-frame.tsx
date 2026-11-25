import type { JSX } from 'react';

export function PageFrame(props: { children: React.ReactNode; as?: 'div' | 'header' | 'main' | 'nav' | 'footer' }): JSX.Element {
  const Tag = props.as ?? 'div';
  return <Tag>{props.children}</Tag>;
}
