import { formatRon, formatUsd } from '@/lib/format';
import { cn } from '@/lib/utils';

/** A RON amount with its dollar value underneath or beside it. */
export function Ron({
  value,
  ronUsd,
  className,
  usdClassName,
  inline = false,
}: {
  value: number | null;
  ronUsd?: number;
  className?: string;
  usdClassName?: string;
  inline?: boolean;
}) {
  if (value === null) return <span className={className}>No priced listings</span>;
  return (
    <span className={cn(inline ? 'inline-flex items-baseline gap-2' : 'inline-flex flex-col', className)}>
      <span className="whitespace-nowrap">
        {formatRon(value)} <span className="text-[0.7em] font-bold opacity-70">RON</span>
      </span>
      {ronUsd ? (
        <span className={cn('text-sm font-medium text-muted-foreground', usdClassName)}>
          {formatUsd(value * ronUsd)}
        </span>
      ) : null}
    </span>
  );
}
