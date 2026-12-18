'use client';

/* eslint-disable @next/next/no-img-element --
   Token art is served already-sized from the marketplace CDN, and its hosts
   are not known ahead of time. A plain <img> avoids running an open image
   proxy and lets a broken image fall back instead of breaking the page. */

import * as React from 'react';
import { cn } from '@/lib/utils';

export function ItemImage({
  src,
  alt,
  className,
  eager = false,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = React.useState(false);
  const ref = React.useRef<HTMLImageElement>(null);

  // An image can fail before React attaches onError, so check once on mount.
  React.useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn('grid place-items-center bg-secondary text-primary', className)}
      >
        <Sparkle className="w-1/3" />
      </div>
    );
  }

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn('bg-secondary object-cover', className)}
    />
  );
}

/** The four-point star from the Mokidex orb and the Grand Arena crest. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12Z" />
    </svg>
  );
}
