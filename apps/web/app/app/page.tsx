import type { Metadata } from 'next';
import type { JSX } from 'react';
import { MenuCostHost } from '../../components/screen-hosts';

export const metadata: Metadata = {};

export default function Page(): JSX.Element {
  return <MenuCostHost />;
}
