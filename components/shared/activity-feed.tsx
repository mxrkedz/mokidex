'use client';

import * as React from 'react';
import { ItemImage } from '@/components/shared/item-image';
import { TimeAgo } from '@/components/shared/time-ago';
import { formatRon, formatUsd } from '@/lib/format';
import type { ActivityFeed as Feed, ActivityKind } from '@/lib/types';
import { cn } from '@/lib/utils';

const KINDS: { kind: ActivityKind; label: string; empty: string }[] = [
  { kind: 'sales', label: 'Sales', empty: 'No sales yet.' },
  { kind: 'listings', label: 'Listings', empty: 'Nothing has been listed recently.' },
  { kind: 'offers', label: 'Offers', empty: 'No recent offers.' },
  { kind: 'transfers', label: 'Transfers', empty: 'No recent transfers.' },
];

export function ActivityFeed({
  feed,
  ronUsd,
  marketUrl,
}: {
  feed: Feed | null;
  ronUsd: number;
  marketUrl: string;
}) {
  const [kind, setKind] = React.useState<ActivityKind>('sales');
  const active = KINDS.find((entry) => entry.kind === kind)!;
  const items = feed?.[kind] ?? [];

  return (
    <section className="panel flex flex-col overflow-hidden" aria-labelledby="activity-heading">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
        <h2 id="activity-heading" className="display text-xl">
          Latest activity
        </h2>
        <div role="tablist" aria-label="Activity type" className="-mx-1 flex overflow-x-auto px-1">
          {KINDS.map((entry) => (
            <button
              key={entry.kind}
              role="tab"
              type="button"
              aria-selected={kind === entry.kind}
              onClick={() => setKind(entry.kind)}
              className={cn(
                'min-h-10 rounded-full px-3 text-sm font-bold whitespace-nowrap',
                kind === entry.kind ? 'bg-foreground text-background' : 'hover:bg-secondary'
              )}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>

      {!feed ? (
        <p className="border-t-2 border-outline p-5 text-muted-foreground">
          The activity feed could not be loaded from Ronin Market just now. You
          can{' '}
          <a className="link" href={marketUrl} target="_blank" rel="noopener noreferrer">
            see it on Ronin Market
          </a>{' '}
          or reload in a minute.
        </p>
      ) : items.length === 0 ? (
        <p className="border-t-2 border-outline p-5 text-muted-foreground">{active.empty}</p>
      ) : (
        <ol className="max-h-[30rem] divide-y divide-border overflow-y-auto border-t-2 border-outline">
          {items.map((item) => (
            <li key={item.key}>
              <a
                href={`${marketUrl}/${item.tokenId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3 hover:bg-muted sm:px-5"
              >
                <ItemImage
                  src={item.image}
                  alt=""
                  className="size-12 shrink-0 rounded-lg border-2 border-outline"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{item.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {kind === 'transfers'
                      ? `${item.from || 'Unknown'} to ${item.to || 'unknown'}`
                      : kind === 'offers'
                        ? `Offer from ${item.from || 'a collector'}`
                        : kind === 'sales'
                          ? `Bought by ${item.to || 'a collector'}`
                          : `Listed by ${item.from || 'a collector'}`}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  {kind !== 'transfers' && item.priceRon > 0 ? (
                    <span className="block font-bold">
                      {formatRon(item.priceRon)} RON
                      <span className="sr-only">, about {formatUsd(item.priceRon * ronUsd)}</span>
                    </span>
                  ) : null}
                  <span className="block text-sm text-muted-foreground">
                    <TimeAgo timestamp={item.timestamp} />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
