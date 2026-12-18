'use client';

import * as React from 'react';
import { TimeChart } from '@/components/shared/time-chart';
import { formatCompact, formatRon } from '@/lib/format';
import type { PricePoint, SalePoint } from '@/lib/types';
import { cn } from '@/lib/utils';

const HOUR = 3_600_000;
const RANGES = [
  { id: '24h', label: '24h', words: 'the last 24 hours', ms: 24 * HOUR },
  { id: '7d', label: '7d', words: 'the last 7 days', ms: 7 * 24 * HOUR },
  { id: '30d', label: '30d', words: 'the last 30 days', ms: 30 * 24 * HOUR },
] as const;
type RangeId = (typeof RANGES)[number]['id'];

const usd = (value: number) => `$${value.toFixed(4)}`;
const ron = (value: number) => `${formatRon(value)} RON`;
const ronAxis = (value: number) => (value >= 100 ? formatCompact(Math.round(value)) : formatRon(value));

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function when(t: number) {
  return new Date(t).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * The market page's charts. One range control scopes both, so the numbers
 * always describe the same window.
 *
 * `sales` is omitted for collections where a single price line would mislead
 * (cards span four rarities and hundreds of Champions).
 */
export function MarketCharts({
  collectionName,
  sales,
  salesCapped,
  ronHistory,
  renderedAt,
}: {
  collectionName: string;
  sales?: SalePoint[] | null;
  salesCapped?: boolean;
  ronHistory: PricePoint[] | null;
  /** Server time of this render, so server and browser agree on "now". */
  renderedAt: number;
}) {
  const [rangeId, setRangeId] = React.useState<RangeId>('7d');
  const range = RANGES.find((entry) => entry.id === rangeId)!;
  const domain: [number, number] = [renderedAt - range.ms, renderedAt];

  const showSales = sales !== undefined;
  const salesInRange = (sales ?? []).filter((point) => point.t >= domain[0]);
  const oldestLoaded = sales?.[0]?.t ?? 0;
  const salesCutOff = !!salesCapped && oldestLoaded > domain[0];
  // A Spirit Moki can sell for 70 times the floor. On a linear axis one such
  // sale flattens every other dot, so wide ranges switch to a log scale.
  const salePrices = salesInRange.map((point) => point.v);
  const salesLog = salePrices.length > 1 && Math.max(...salePrices) / Math.min(...salePrices) > 4;

  const ronInRange = (ronHistory ?? []).filter((point) => point.t >= domain[0]);
  const ronFirst = ronInRange[0]?.v;
  const ronLast = ronInRange[ronInRange.length - 1]?.v;
  const ronChange = ronFirst && ronLast ? ((ronLast - ronFirst) / ronFirst) * 100 : null;

  if (!showSales && !ronHistory) return null;

  return (
    <section aria-labelledby="charts-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="charts-heading" className="display text-2xl">
          Price history
        </h2>
        <div role="group" aria-label="Time range" className="flex rounded-full border-2 border-outline bg-card p-1">
          {RANGES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={rangeId === entry.id}
              aria-label={`Show ${entry.words}`}
              onClick={() => setRangeId(entry.id)}
              className={cn(
                'min-h-9 min-w-14 rounded-full px-3 text-sm font-bold',
                rangeId === entry.id ? 'bg-foreground text-background' : 'hover:bg-secondary'
              )}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>

      <div className={cn('grid items-start gap-6', showSales && ronHistory && 'lg:grid-cols-2')}>
        {showSales ? (
          <figure className="panel p-4 sm:p-5">
            <figcaption>
              <h3 className="font-black">{collectionName} sale prices</h3>
              {salesInRange.length > 0 ? (
                <p className="mt-1">
                  <span className="text-2xl font-black">{ron(median(salePrices))}</span>{' '}
                  <span className="text-muted-foreground">
                    median of {salesInRange.length} {salesInRange.length === 1 ? 'sale' : 'sales'} in {range.words}
                  </span>
                </p>
              ) : null}
            </figcaption>

            {sales === null ? (
              <p className="mt-4 text-muted-foreground">
                Sales could not be loaded from Ronin Market just now. This chart
                fills in on the next refresh.
              </p>
            ) : salesInRange.length === 0 ? (
              <p className="mt-4 text-muted-foreground">
                Nothing sold in {range.words}.
                {rangeId !== '30d' ? ' Pick a longer range to see earlier sales.' : ''}
              </p>
            ) : (
              <>
                <div className="mt-4">
                  <TimeChart
                    points={salesInRange}
                    domain={domain}
                    kind="dots"
                    color="var(--moki)"
                    formatValue={ron}
                    formatAxis={ronAxis}
                    log={salesLog}
                    shortRange={rangeId === '24h'}
                    describe={`${collectionName} sale prices in RON, ${range.words}. Each dot is one sale`}
                  />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Each dot is one sale.
                  {salesLog ? ' The axis is logarithmic so rare, expensive sales do not flatten the rest.' : ''}
                </p>
                {salesCutOff ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Only the latest {sales?.length} sales are loaded, so this
                    range starts at {when(oldestLoaded)}.
                  </p>
                ) : null}
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer font-bold text-primary">Show these sales as a table</summary>
                  <div className="mt-2 max-h-64 overflow-auto rounded-lg border-2 border-border">
                    <table className="w-full text-left">
                      <thead className="sticky top-0 bg-secondary">
                        <tr>
                          <th scope="col" className="px-3 py-2">Item</th>
                          <th scope="col" className="px-3 py-2 text-right">Price</th>
                          <th scope="col" className="px-3 py-2 text-right">When</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {[...salesInRange].reverse().map((sale, index) => (
                          <tr key={`${sale.t}-${index}`}>
                            <td className="px-3 py-2">{sale.label}</td>
                            <td className="px-3 py-2 text-right whitespace-nowrap">{ron(sale.v)}</td>
                            <td className="px-3 py-2 text-right whitespace-nowrap">{when(sale.t)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </>
            )}
          </figure>
        ) : null}

        {ronHistory ? (
          <figure className="panel p-4 sm:p-5">
            <figcaption>
              <h3 className="font-black">RON in US dollars</h3>
              {ronLast ? (
                <p className="mt-1">
                  <span className="text-2xl font-black">{usd(ronLast)}</span>{' '}
                  {ronChange !== null ? (
                    <span className="text-muted-foreground">
                      <span className={cn('font-bold', ronChange >= 0 ? 'text-leaf' : 'text-destructive')}>
                        {ronChange >= 0 ? 'up' : 'down'} {Math.abs(ronChange).toFixed(1)}%
                      </span>{' '}
                      over {range.words}
                    </span>
                  ) : null}
                </p>
              ) : null}
              <p className="mt-1 text-sm text-muted-foreground">
                Prices here are in RON, so this line moves every dollar figure on the site.
              </p>
            </figcaption>
            {ronInRange.length > 1 ? (
              <>
                <div className="mt-4">
                  <TimeChart
                    points={ronInRange}
                    domain={domain}
                    kind="line"
                    color="var(--primary)"
                    formatValue={usd}
                    shortRange={rangeId === '24h'}
                    describe={`RON price in US dollars, ${range.words}`}
                  />
                </div>
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer font-bold text-primary">Show this line as a table</summary>
                  <div className="mt-2 max-h-64 overflow-auto rounded-lg border-2 border-border">
                    <table className="w-full text-left">
                      <thead className="sticky top-0 bg-secondary">
                        <tr>
                          <th scope="col" className="px-3 py-2">When</th>
                          <th scope="col" className="px-3 py-2 text-right">RON price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {sample(ronInRange, 12).map((point) => (
                          <tr key={point.t}>
                            <td className="px-3 py-2">{when(point.t)}</td>
                            <td className="px-3 py-2 text-right">{usd(point.v)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </>
            ) : (
              <p className="mt-4 text-muted-foreground">No price history for {range.words} yet.</p>
            )}
          </figure>
        ) : null}
      </div>
    </section>
  );
}

/** Evenly spaced rows for the table view, always keeping the newest point. */
function sample<T>(points: T[], count: number): T[] {
  if (points.length <= count) return [...points].reverse();
  const step = (points.length - 1) / (count - 1);
  return Array.from({ length: count }, (_, index) => points[Math.round(index * step)]).reverse();
}
