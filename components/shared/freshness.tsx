import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

/** Says plainly whether numbers are live or a dated reading. */
export function Freshness({
  live,
  asOf,
  className,
}: {
  live: boolean;
  asOf: string;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-2 rounded-full border-2 border-outline px-3 py-1 text-sm font-bold',
        live ? 'bg-card' : 'bg-star text-[#16131f]',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-2.5 rounded-full border-2 border-outline', live ? 'bg-leaf' : 'bg-card')}
      />
      {live ? 'Live from Ronin Market' : `Snapshot from ${formatDate(asOf)}`}
    </p>
  );
}
