import { formatNumber, formatPercent } from '@/lib/format';

export interface TierBar {
  label: string;
  color: string;
  count: number;
  /** Optional headline figure on the right, e.g. a floor price. */
  detail?: React.ReactNode;
}

/**
 * Horizontal bars for "how much of the whole is each tier".
 * Bars scale to the largest tier so small tiers stay visible.
 */
export function TierBars({
  tiers,
  total,
  unit,
}: {
  tiers: TierBar[];
  total: number;
  unit: string;
}) {
  const max = Math.max(1, ...tiers.map((tier) => tier.count));
  return (
    <ul className="space-y-3">
      {tiers.map((tier) => (
        <li key={tier.label}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2 font-bold">
              <span className="tier-dot" style={{ background: tier.color }} />
              <span className="truncate">{tier.label}</span>
            </span>
            <span className="shrink-0 text-right">
              {tier.detail ?? (
                <span className="text-sm">
                  <span className="font-bold">{formatNumber(tier.count)}</span>{' '}
                  <span className="text-muted-foreground">
                    {unit} ({formatPercent(tier.count, total)})
                  </span>
                </span>
              )}
            </span>
          </div>
          <div className="mt-1.5 h-3 overflow-hidden rounded-full border-2 border-outline bg-muted">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(tier.count ? 2 : 0, (tier.count / max) * 100)}%`,
                background: tier.color,
              }}
            />
          </div>
          {tier.detail ? (
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="font-bold text-foreground">{formatNumber(tier.count)}</span> {unit} (
              {formatPercent(tier.count, total)})
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
