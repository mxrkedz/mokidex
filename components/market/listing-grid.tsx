import { ItemImage } from '@/components/shared/item-image';
import { Ron } from '@/components/shared/ron';
import type { Listing } from '@/lib/types';

export function ListingGrid({
  listings,
  ronUsd,
  marketUrl,
}: {
  listings: Listing[] | null;
  ronUsd: number;
  marketUrl: string;
}) {
  if (!listings) {
    return (
      <p className="panel p-5 text-muted-foreground">
        Current listings could not be loaded from Ronin Market just now.{' '}
        <a className="link" href={marketUrl} target="_blank" rel="noopener noreferrer">
          Open the collection on Ronin Market
        </a>{' '}
        to see what is for sale.
      </p>
    );
  }
  if (listings.length === 0) {
    return <p className="panel p-5 text-muted-foreground">Nothing is listed for sale right now.</p>;
  }
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {listings.map((listing) => (
        <li key={listing.tokenId}>
          <a
            href={listing.url}
            target="_blank"
            rel="noopener noreferrer"
            className="panel block overflow-hidden transition-transform hover:-translate-y-1"
          >
            <ItemImage
              src={listing.image}
              alt=""
              className="aspect-square w-full border-b-2 border-outline"
            />
            <span className="block p-3">
              <span className="block truncate font-bold">{listing.name}</span>
              <span className="block truncate text-sm text-muted-foreground">{listing.tier}</span>
              <Ron value={listing.priceRon} ronUsd={ronUsd} inline className="mt-1 font-black" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
