'use client';

import * as React from 'react';
import { IconExternalLink } from '@tabler/icons-react';
import { fetchBestOffer } from '@/app/actions/offers';
import { ThreeDCard } from '@/components/shared/three-d-card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { COLLECTIONS } from '@/lib/collections';
import { formatRon, formatUsd, timeAgo } from '@/lib/format';
import type { PortfolioAsset } from '@/lib/types';

type OfferState = { status: 'loading' } | { status: 'done'; ron: number | null };

export function AssetDialog({
  asset,
  ronUsd,
  onClose,
}: {
  asset: PortfolioAsset | null;
  ronUsd: number;
  onClose: () => void;
}) {
  const [offer, setOffer] = React.useState<OfferState>({ status: 'loading' });
  const headRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!asset) return;
    let current = true;
    setOffer({ status: 'loading' });
    fetchBestOffer(asset.collection, asset.tokenId)
      .then((ron) => current && setOffer({ status: 'done', ron }))
      .catch(() => current && setOffer({ status: 'done', ron: null }));
    return () => {
      current = false;
    };
  }, [asset]);

  const money = (ron: number | null, empty: string) =>
    ron === null ? (
      <span className="text-muted-foreground">{empty}</span>
    ) : (
      <>
        <span className="font-black">{formatRon(ron)} RON</span>{' '}
        <span className="text-sm text-muted-foreground">{formatUsd(ron * ronUsd)}</span>
      </>
    );

  return (
    <Dialog open={!!asset} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        // Start at the title, not at the last button, so the sheet opens at the top.
        initialFocus={headRef}
        className="max-h-[92dvh] w-[calc(100%-1.5rem)] gap-0 overflow-y-auto rounded-2xl border-2 border-outline bg-card p-0 text-card-foreground sm:max-w-3xl">
        {asset ? (
          <div className="grid gap-6 p-5 sm:grid-cols-[minmax(0,17rem)_1fr] sm:p-6">
            <div className="mx-auto w-full max-w-64 sm:max-w-none">
              <ThreeDCard image={asset.image} name={asset.name} />
            </div>

            <div ref={headRef} tabIndex={-1} className="min-w-0 outline-none">
              <DialogDescription className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                <span className="tier-dot" style={{ background: asset.tierColor }} />
                {COLLECTIONS[asset.collection].name}, {asset.tier}
              </DialogDescription>
              <DialogTitle className="display mt-1 pr-8 text-2xl leading-tight">
                {asset.name}
              </DialogTitle>

              <dl className="mt-5 divide-y divide-border border-y-2 border-outline">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-bold">Estimated value</dt>
                  <dd className="text-right">{money(asset.valueRon, 'Unknown')}</dd>
                </div>
                {asset.listedRon ? (
                  <div className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="font-bold">Listed for</dt>
                    <dd className="text-right">{money(asset.listedRon, '')}</dd>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-bold">Best offer</dt>
                  <dd className="text-right">
                    {offer.status === 'loading' ? (
                      <span className="text-muted-foreground">Checking offers</span>
                    ) : (
                      money(offer.ron, 'No offers right now')
                    )}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-bold">Last sold for</dt>
                  <dd className="text-right">{money(asset.lastSaleRon, 'No sale on record')}</dd>
                </div>
                {asset.acquiredAt ? (
                  <div className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="font-bold">In this wallet since</dt>
                    <dd className="text-right">{timeAgo(asset.acquiredAt)}</dd>
                  </div>
                ) : null}
              </dl>
              <p className="mt-2 text-sm text-muted-foreground">Valued at: {asset.valueBasis}</p>

              {asset.traits.length > 0 ? (
                <>
                  <h3 className="mt-5 font-black">Traits</h3>
                  <ul className="mt-2 grid grid-cols-2 gap-2">
                    {asset.traits.map((trait) => (
                      <li key={trait.key} className="rounded-xl border-2 border-border px-3 py-2">
                        <span className="block truncate text-sm text-muted-foreground">{trait.key}</span>
                        <span className="block truncate font-bold">{trait.value}</span>
                        {trait.percentage ? (
                          <span className="block text-sm text-muted-foreground">
                            {trait.percentage < 0.1 ? 'Under 0.1' : trait.percentage.toFixed(1)}% have this
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              <a
                href={asset.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-arena mt-6 w-full"
              >
                Open on Ronin Market
                <IconExternalLink className="size-4" />
              </a>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
