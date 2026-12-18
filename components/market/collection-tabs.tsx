import Link from 'next/link';
import { ItemImage } from '@/components/shared/item-image';
import { COLLECTIONS, COLLECTION_KEYS } from '@/lib/collections';
import { formatRon } from '@/lib/format';
import type { CollectionKey, CollectionStats, Sourced } from '@/lib/types';
import { cn } from '@/lib/utils';

/** Switch between the three collections. Plain links, so each view has a URL. */
export function CollectionTabs({
  active,
  stats,
}: {
  active: CollectionKey;
  stats: Record<CollectionKey, Sourced<CollectionStats>>;
}) {
  return (
    <nav aria-label="Collections">
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {COLLECTION_KEYS.map((key) => {
          const info = COLLECTIONS[key];
          const selected = key === active;
          return (
            <li key={key}>
              <Link
                href={`/market?c=${key}`}
                scroll={false}
                aria-current={selected ? 'page' : undefined}
                className={cn(
                  'flex h-full items-center justify-center gap-3 rounded-2xl border-2 border-outline p-2.5 text-center transition-transform sm:justify-start sm:p-3 sm:text-left',
                  selected
                    ? 'bg-arena text-white shadow-[0_4px_0_0_var(--outline)]'
                    : 'bg-card hover:-translate-y-0.5'
                )}
              >
                <ItemImage src={info.logo} alt="" className="hidden size-11 shrink-0 rounded-xl border-2 border-outline sm:grid" />
                <span className="min-w-0">
                  <span className="block font-black leading-tight sm:hidden">{info.shortName}</span>
                  <span className="hidden truncate font-black sm:block">{info.name}</span>
                  <span className={cn('block text-xs sm:text-sm', selected ? 'text-white/85' : 'text-muted-foreground')}>
                    <span className="hidden sm:inline">Floor </span>
                    {formatRon(stats[key].data.floorRon)} RON
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
