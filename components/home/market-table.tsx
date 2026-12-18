import Link from 'next/link';
import { ItemImage } from '@/components/shared/item-image';
import { Ron } from '@/components/shared/ron';
import { COLLECTIONS, COLLECTION_KEYS } from '@/lib/collections';
import { formatCompact, formatNumber, formatPercent } from '@/lib/format';
import type { CollectionKey, CollectionStats, Sourced } from '@/lib/types';

/** All three collections side by side. A table on wide screens, cards on phones. */
export function MarketTable({
  stats,
  ronUsd,
}: {
  stats: Record<CollectionKey, Sourced<CollectionStats>>;
  ronUsd: number;
}) {
  return (
    <>
      <div className="panel hidden overflow-hidden md:block">
        <table className="w-full text-left">
          <thead className="border-b-2 border-outline bg-secondary text-sm">
            <tr>
              <th scope="col" className="px-5 py-3 font-black">Collection</th>
              <th scope="col" className="px-5 py-3 text-right font-black">Floor</th>
              <th scope="col" className="px-5 py-3 text-right font-black">For sale</th>
              <th scope="col" className="px-5 py-3 text-right font-black">Owners</th>
              <th scope="col" className="px-5 py-3 text-right font-black">All-time volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {COLLECTION_KEYS.map((key) => {
              const info = COLLECTIONS[key];
              const { data } = stats[key];
              return (
                <tr key={key} className="hover:bg-muted">
                  <th scope="row" className="px-5 py-4 font-bold">
                    <Link href={`/market?c=${key}`} className="flex items-center gap-3 hover:underline">
                      <ItemImage src={info.logo} alt="" className="size-12 rounded-xl border-2 border-outline" />
                      {info.name}
                    </Link>
                  </th>
                  <td className="px-5 py-4 text-right text-lg font-black">
                    <Ron value={data.floorRon} ronUsd={ronUsd} className="items-end" />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className="block font-bold">{formatNumber(data.listed)}</span>
                    <span className="text-sm text-muted-foreground">
                      {formatPercent(data.listed, data.supply)} of {formatCompact(data.supply)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right font-bold">{formatNumber(data.owners)}</td>
                  <td className="px-5 py-4 text-right font-bold">{formatCompact(data.volumeRon)} RON</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {COLLECTION_KEYS.map((key) => {
          const info = COLLECTIONS[key];
          const { data } = stats[key];
          return (
            <li key={key}>
              <Link href={`/market?c=${key}`} className="panel block p-4">
                <span className="flex items-center gap-3">
                  <ItemImage src={info.logo} alt="" className="size-12 rounded-xl border-2 border-outline" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-black">{info.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {formatNumber(data.listed)} for sale, {formatNumber(data.owners)} owners
                    </span>
                  </span>
                  <Ron value={data.floorRon} ronUsd={ronUsd} className="items-end text-lg font-black" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
