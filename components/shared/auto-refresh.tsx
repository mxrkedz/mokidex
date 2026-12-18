'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';

/**
 * Re-fetches the current page's server data on a timer, so an open tab keeps
 * up with the market. Pauses while the tab is in the background.
 */
export function AutoRefresh({ seconds = 60 }: { seconds?: number }) {
  const router = useRouter();

  React.useEffect(() => {
    const tick = () => {
      if (document.visibilityState === 'visible') router.refresh();
    };
    const id = setInterval(tick, seconds * 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [router, seconds]);

  return null;
}
