import type { Metadata } from 'next';
import type { JSX } from 'react';
import { IngredientsHost } from '../../../components/screen-hosts';

export const metadata: Metadata = {
  robots: { index: false },
};

export default function Page(): JSX.Element {
  return <IngredientsHost />;
}
