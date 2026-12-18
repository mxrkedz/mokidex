import Link from 'next/link';
import { ItemImage } from '@/components/shared/item-image';
import { COLLECTIONS, COLLECTION_KEYS } from '@/lib/collections';
import { formatNumber, formatRon, formatUsd } from '@/lib/format';
import type { CollectionKey, CollectionStats, Sourced } from '@/lib/types';

const DEAL: Record<CollectionKey, { tilt: string; lift: string; delay: string; label: string }> = {
  moki: { tilt: '-6deg', lift: '10px', delay: '80ms', label: 'Moki Genesis' },
  cards: { tilt: '0deg', lift: '-8px', delay: '180ms', label: 'Arena Cards' },
  boxes: { tilt: '6deg', lift: '10px', delay: '280ms', label: 'Booster Box' },
};

/**
 * The hero's hand of three cards: one per collection, each showing its floor.
 * Built like the trading cards the site is about.
 */
export function HeroCards({
  stats,
  ronUsd,
}: {
  stats: Record<CollectionKey, Sourced<CollectionStats>>;
  ronUsd: number;
}) {
  return (
    <ul className="grid grid-cols-3 gap-2 sm:gap-1 sm:px-2">
      {COLLECTION_KEYS.map((key) => {
        const info = COLLECTIONS[key];
        const { data } = stats[key];
        const deal = DEAL[key];
        return (
          <li
            key={key}
            className="deal sm:[&:nth-child(2)]:z-10"
            style={
              {
                '--tilt': deal.tilt,
                '--lift': deal.lift,
                '--delay': deal.delay,
              } as React.CSSProperties
            }
          >
            <Link
              href={`/market?c=${key}`}
              className="group block rounded-2xl border-[3px] border-outline bg-card p-2 text-card-foreground shadow-[0_6px_0_0_var(--outline)] transition-transform duration-150 hover:-translate-y-2 sm:p-3"
            >
              <p className="display truncate text-[0.7rem] sm:text-base">{deal.label}</p>
              <ItemImage
                src={info.logo}
                alt=""
                eager
                className="mt-2 aspect-square w-full rounded-xl border-2 border-outline"
              />
              <p className="mt-2 text-[0.7rem] font-bold text-muted-foreground sm:text-sm">Floor</p>
              <p className="display whitespace-nowrap text-sm leading-tight sm:text-lg lg:text-xl">
                {formatRon(data.floorRon)}
                <span className="font-sans text-[0.65em] font-black"> RON</span>
              </p>
              <p className="text-[0.7rem] text-muted-foreground sm:text-sm">
                {formatUsd(data.floorRon * ronUsd)}
              </p>
              <p className="mt-2 hidden border-t-2 border-dashed border-border pt-2 text-sm sm:block">
                <span className="font-bold">{formatNumber(data.listed)}</span> listed of{' '}
                {formatNumber(data.supply)}
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
