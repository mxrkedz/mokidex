'use client';

import * as React from 'react';
import { timeAgo } from '@/lib/format';

/** Relative time, worked out in the browser so cached pages stay truthful. */
export function TimeAgo({ timestamp }: { timestamp: number }) {
  const [label, setLabel] = React.useState('');

  React.useEffect(() => {
    const update = () => setLabel(timeAgo(timestamp));
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [timestamp]);

  if (!timestamp) return null;
  return (
    <time dateTime={new Date(timestamp * 1000).toISOString()} className="whitespace-nowrap">
      {label}
    </time>
  );
}
