import type { Metadata } from 'next';
import { IconExternalLink } from '@tabler/icons-react';
import { CollectionTabs } from '@/components/market/collection-tabs';
import { ListingGrid } from '@/components/market/listing-grid';
import { MarketCharts } from '@/components/market/market-charts';
import { StatStrip } from '@/components/market/stat-strip';
import { ActivityFeed } from '@/components/shared/activity-feed';
import { AutoRefresh } from '@/components/shared/auto-refresh';
import { Freshness } from '@/components/shared/freshness';
import { ItemImage } from '@/components/shared/item-image';
import { Ron } from '@/components/shared/ron';
import { TierBars } from '@/components/shared/tier-bars';
import { COLLECTIONS, isCollectionKey } from '@/lib/collections';
import { formatDate, formatNumber } from '@/lib/format';
import {
  getActivity,
  getAllCollectionStats,
  getFloorListings,
  getRonHistory,
  getRonPrice,
  getSalesHistory,
  getTierMarket,
  requestTime,
} from '@/lib/marketplace';
import {
  CARD_RARITY_SUPPLY,
  CARD_SERIES_COUNT,
  CARD_TYPE_SUPPLY,
  EGG_SUPPLY,
  FUR_SUPPLY,
  ONE_OF_ONE_SUPPLY,
  SNAPSHOT_DATE,
} from '@/lib/snapshot';
import { CARD_MULTIPLIERS, CARD_RARITY_COLORS, FUR_COLORS, isCardRarity } from '@/lib/traits';
import type { CollectionKey, TierMarket } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Market',
  description:
    'Floor price, listings, owners and latest sales for Moki Genesis, Grand Arena Cards and Booster Boxes on Ronin.',
};

export default async function MarketPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const { c } = await searchParams;
  const key: CollectionKey = isCollectionKey(c) ? c : 'moki';
  const info = COLLECTIONS[key];

  const [allStats, price] = await Promise.all([getAllCollectionStats(), getRonPrice()]);
  const stats = allStats[key];
  // Cards span four rarities and hundreds of Champions, so one sale-price
  // chart for the whole collection would mislead. Mokis and boxes get one.
  const chartSales = key !== 'cards';
  const [tiers, listings, activity, sales, ronHistory] = await Promise.all([
    getTierMarket(key, stats.data),
    getFloorListings(key),
    getActivity(key),
    chartSales ? getSalesHistory(key) : Promise.resolve(undefined),
    getRonHistory(),
  ]);
  const ronUsd = price.data.usd;

  return (
    <div className="shell space-y-8 pt-8">
      <AutoRefresh seconds={60} />
      <div>
        <h1 className="display text-4xl">Market</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Pick a collection to see what it costs, how much of it is for sale
          and what has changed hands lately.
        </p>
      </div>

      <CollectionTabs active={key} stats={allStats} />

      <section aria-labelledby="collection-heading" className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <ItemImage
            src={info.logo}
            alt=""
            eager
            className="size-20 shrink-0 rounded-2xl border-2 border-outline"
          />
          <div className="flex-1">
            <h2 id="collection-heading" className="display text-3xl">
              {info.name}
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">{info.blurb}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Freshness live={stats.live} asOf={stats.asOf} />
              <a className="btn btn-sm" href={info.marketUrl} target="_blank" rel="noopener noreferrer">
                Buy or sell on Ronin Market
                <IconExternalLink className="size-4" />
              </a>
            </div>
          </div>
        </div>
        <StatStrip stats={stats.data} ronUsd={ronUsd} creatorFee={info.creatorFee} />
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <TierPanel collection={key} tiers={tiers} listed={stats.data.listed} ronUsd={ronUsd} />
        <ActivityFeed feed={activity} ronUsd={ronUsd} marketUrl={info.marketUrl} />
      </div>

      <MarketCharts
        key={key}
        collectionName={info.name}
        sales={sales === undefined ? undefined : (sales?.sales ?? null)}
        salesCapped={sales?.capped}
        ronHistory={ronHistory}
        renderedAt={requestTime()}
      />

      <section aria-labelledby="listings-heading">
        <h2 id="listings-heading" className="display mb-4 text-2xl">
          Cheapest for sale
        </h2>
        <ListingGrid listings={listings} ronUsd={ronUsd} marketUrl={info.marketUrl} />
      </section>

      <SupplyPanel collection={key} />
    </div>
  );
}

function TierPanel({
  collection,
  tiers,
  listed,
  ronUsd,
}: {
  collection: CollectionKey;
  tiers: TierMarket[] | null;
  listed: number;
  ronUsd: number;
}) {
  if (collection === 'boxes') {
    return (
      <section className="panel p-5" aria-labelledby="tier-heading">
        <h2 id="tier-heading" className="display text-xl">
          What is in a box
        </h2>
        <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
          {[
            ['30', 'Standard Packs'],
            ['5', 'cards per pack'],
            ['150', 'cards in total'],
          ].map(([value, label]) => (
            <div key={label} className="rounded-xl border-2 border-outline bg-secondary p-3">
              <dd className="display text-2xl">{value}</dd>
              <dt className="text-sm font-bold text-muted-foreground">{label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-muted-foreground">
          Boxes trade sealed and can be opened for the cards inside, so the
          number of sealed boxes shrinks over time. Scheme cards are not
          included; those come from Scheme Packs in the Grand Arena shop.
        </p>
      </section>
    );
  }

  const title = collection === 'moki' ? 'Listings and floor by fur' : 'Listings and floor by rarity';
  return (
    <section className="panel p-5" aria-labelledby="tier-heading">
      <h2 id="tier-heading" className="display text-xl">
        {title}
      </h2>
      <p className="mt-1 mb-5 text-sm text-muted-foreground">
        {collection === 'moki'
          ? 'Four furs trade at a premium. Everything else is priced near the collection floor.'
          : 'Rarer cards score more in contests, so each rarity has its own floor.'}
      </p>
      {tiers ? (
        <TierBars
          unit="listed"
          total={listed}
          tiers={tiers.map((tier) => ({
            label:
              collection === 'cards' && isCardRarity(tier.label)
                ? `${tier.label} (${CARD_MULTIPLIERS[tier.label]} score)`
                : tier.label,
            color: tier.color,
            count: tier.listed,
            detail: <Ron value={tier.floorRon} ronUsd={ronUsd} inline className="font-black" />,
          }))}
        />
      ) : (
        <p className="text-muted-foreground">
          The per-tier breakdown could not be loaded from Ronin Market just
          now. Reload in a minute to try again.
        </p>
      )}
    </section>
  );
}

function SupplyPanel({ collection }: { collection: CollectionKey }) {
  if (collection === 'boxes') return null;

  if (collection === 'cards') {
    const total = CARD_RARITY_SUPPLY.reduce((sum, tier) => sum + tier.count, 0);
    return (
      <section aria-labelledby="supply-heading" className="grid gap-6 lg:grid-cols-2">
        <div className="panel p-5">
          <h2 id="supply-heading" className="display text-xl">
            How rare is each rarity
          </h2>
          <p className="mt-1 mb-5 text-sm text-muted-foreground">
            Cards in existence, as read on {formatDate(SNAPSHOT_DATE)}.
          </p>
          <TierBars
            unit="cards"
            total={total}
            tiers={CARD_RARITY_SUPPLY.map((tier) => ({
              label: tier.label,
              count: tier.count,
              color: isCardRarity(tier.label) ? CARD_RARITY_COLORS[tier.label] : '#8b93a7',
            }))}
          />
        </div>
        <div className="panel p-5">
          <h2 className="display text-xl">Card types</h2>
          <p className="mt-1 mb-4 text-sm text-muted-foreground">
            Spread across {CARD_SERIES_COUNT} series.
          </p>
          <ul className="divide-y divide-border">
            {CARD_TYPE_SUPPLY.map((type) => (
              <li key={type.label} className="flex items-baseline justify-between gap-4 py-3">
                <span>
                  <span className="block font-black">{type.label}</span>
                  <span className="text-sm text-muted-foreground">{type.note}</span>
                </span>
                <span className="shrink-0 text-lg font-black">{formatNumber(type.count)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  const eggs = EGG_SUPPLY.reduce((sum, egg) => sum + egg.count, 0);
  const tiers = [
    ...FUR_SUPPLY.map((fur) => ({
      label: fur.label,
      count: fur.count,
      color: FUR_COLORS[fur.label] ?? '#c98848',
    })),
    { label: 'Unhatched eggs', count: eggs, color: FUR_COLORS['Unhatched egg'] },
    { label: '1 of 1', count: ONE_OF_ONE_SUPPLY, color: FUR_COLORS['1 of 1'] },
  ];
  const half = Math.ceil(tiers.length / 2);
  return (
    <section aria-labelledby="supply-heading" className="panel p-5">
      <h2 id="supply-heading" className="display text-xl">
        All 8,888 Mokis by fur
      </h2>
      <p className="mt-1 mb-5 max-w-2xl text-sm text-muted-foreground">
        Rarest first, as read on {formatDate(SNAPSHOT_DATE)}. Eggs have no fur
        until they hatch, and the {ONE_OF_ONE_SUPPLY} 1 of 1s sit outside the fur
        system.
      </p>
      <div className="grid gap-x-10 gap-y-3 lg:grid-cols-2">
        <TierBars unit="Mokis" total={8888} tiers={tiers.slice(0, half)} />
        <TierBars unit="Mokis" total={8888} tiers={tiers.slice(half)} />
      </div>
    </section>
  );
}
