import { Ron } from '@/components/shared/ron';
import { formatCompact, formatNumber, formatPercent, formatUsd } from '@/lib/format';
import type { CollectionStats } from '@/lib/types';

export function StatStrip({
  stats,
  ronUsd,
  creatorFee,
}: {
  stats: CollectionStats;
  ronUsd: number;
  creatorFee: string;
}) {
  const items: { label: string; value: React.ReactNode; note: string }[] = [
    {
      label: 'Floor price',
      value: <Ron value={stats.floorRon} />,
      note: formatUsd(stats.floorRon * ronUsd),
    },
    {
      label: 'For sale',
      value: formatNumber(stats.listed),
      note: `${formatPercent(stats.listed, stats.supply)} of supply`,
    },
    {
      label: 'Owners',
      value: formatNumber(stats.owners),
      note: `${formatPercent(stats.owners, stats.supply, stats.owners * 100 < stats.supply ? 1 : 0)} unique`,
    },
    { label: 'Supply', value: formatNumber(stats.supply), note: 'items in existence' },
    {
      label: 'All-time volume',
      value: `${formatCompact(stats.volumeRon)} RON`,
      note: formatUsd(stats.volumeRon * ronUsd),
    },
    { label: 'Creator fee', value: creatorFee, note: 'on each sale' },
  ];

  return (
    <dl className="panel grid grid-cols-2 overflow-hidden md:grid-cols-3 lg:grid-cols-6">
      {items.map((item) => (
        <div
          key={item.label}
          className="-mb-0.5 -mr-0.5 border-b-2 border-r-2 border-border p-4"
        >
          <dt className="text-sm font-bold text-muted-foreground">{item.label}</dt>
          <dd className="mt-1 text-xl font-black">{item.value}</dd>
          <dd className="text-sm text-muted-foreground">{item.note}</dd>
        </div>
      ))}
    </dl>
  );
}
