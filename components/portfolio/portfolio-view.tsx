'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IconCheck, IconPencil, IconRefresh, IconX } from '@tabler/icons-react';
import { AssetDialog } from '@/components/portfolio/asset-dialog';
import { rememberWallet } from '@/components/portfolio/saved-wallets';
import { CopyButton } from '@/components/shared/copy-button';
import { ItemImage } from '@/components/shared/item-image';
import { COLLECTIONS, COLLECTION_KEYS } from '@/lib/collections';
import { formatNumber, formatPercent, formatRon, formatUsd, plural, shortAddress } from '@/lib/format';
import type { CollectionKey, Portfolio, PortfolioAsset } from '@/lib/types';
import { cn } from '@/lib/utils';

const GROUP_COLORS: Record<CollectionKey, string> = {
  moki: 'var(--moki)',
  cards: 'var(--arena)',
  boxes: 'var(--leaf)',
};

const SORTS = {
  'value-desc': 'Highest value',
  'value-asc': 'Lowest value',
  recent: 'Newest in wallet',
  name: 'Name, A to Z',
} as const;
type Sort = keyof typeof SORTS;

const PAGE_SIZE = 24;

export function PortfolioView({ portfolio }: { portfolio: Portfolio }) {
  const router = useRouter();
  const [refreshing, startRefresh] = React.useTransition();
  const [filter, setFilter] = React.useState<CollectionKey | 'all'>('all');
  const [query, setQuery] = React.useState('');
  const [sort, setSort] = React.useState<Sort>('value-desc');
  const [shown, setShown] = React.useState(PAGE_SIZE);
  const [selected, setSelected] = React.useState<PortfolioAsset | null>(null);

  const [label, setLabel] = React.useState('');
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState('');

  React.useEffect(() => {
    setLabel(rememberWallet(portfolio.address).label);
  }, [portfolio.address]);

  const saveLabel = () => {
    const next = draft.trim().slice(0, 40);
    rememberWallet(portfolio.address, next);
    setLabel(next);
    setEditing(false);
  };

  const { groups, ronUsd } = portfolio;
  const totalRon = COLLECTION_KEYS.reduce((sum, key) => sum + groups[key].valueRon, 0);
  const totalItems = COLLECTION_KEYS.reduce((sum, key) => sum + groups[key].count, 0);

  const visible = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = portfolio.assets.filter(
      (asset) =>
        (filter === 'all' || asset.collection === filter) &&
        (!needle ||
          asset.name.toLowerCase().includes(needle) ||
          asset.tokenId.includes(needle) ||
          asset.tier.toLowerCase().includes(needle))
    );
    list.sort((a, b) => {
      if (sort === 'value-asc') return a.valueRon - b.valueRon;
      if (sort === 'recent') return b.acquiredAt - a.acquiredAt;
      if (sort === 'name') return a.name.localeCompare(b.name, 'en', { numeric: true });
      return b.valueRon - a.valueRon;
    });
    return list;
  }, [portfolio.assets, filter, query, sort]);

  React.useEffect(() => setShown(PAGE_SIZE), [filter, query, sort]);

  if (totalItems === 0) {
    return (
      <div className="panel p-6 sm:p-8">
        <h1 className="display text-3xl">Nothing from Moku in this wallet</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          {shortAddress(portfolio.address)} holds no Mokis, Grand Arena cards or
          booster boxes. Check that the address is right, or try another one.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/portfolio" className="btn btn-star">
            Try another wallet
          </Link>
          <Link href="/market" className="btn">
            Browse the market
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          {editing ? (
            <form
              className="flex flex-wrap items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                saveLabel();
              }}
            >
              <label htmlFor="wallet-label" className="sr-only">
                Name for this wallet
              </label>
              <input
                id="wallet-label"
                className="field max-w-xs"
                value={draft}
                maxLength={40}
                autoFocus
                placeholder="Name this wallet"
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => event.key === 'Escape' && setEditing(false)}
              />
              <button type="submit" className="btn btn-sm btn-star">
                <IconCheck className="size-4" /> Save name
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setEditing(false)}>
                <IconX className="size-4" /> Cancel
              </button>
            </form>
          ) : (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-lg font-black">{label || shortAddress(portfolio.address)}</span>
              {label ? <span className="text-muted-foreground">{shortAddress(portfolio.address)}</span> : null}
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-primary underline decoration-2 underline-offset-4"
                onClick={() => {
                  setDraft(label);
                  setEditing(true);
                }}
              >
                <IconPencil className="size-4" />
                {label ? 'Rename' : 'Name this wallet'}
              </button>
            </p>
          )}
          <h1 className="display mt-2 text-4xl sm:text-5xl">
            {formatRon(totalRon)} <span className="text-[0.5em]">RON</span>
          </h1>
          <p className="mt-1 text-lg text-muted-foreground">
            About {formatUsd(totalRon * ronUsd)} across {plural(totalItems, ['item', 'items'])}, valued at
            current floor prices.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn"
            disabled={refreshing}
            onClick={() => startRefresh(() => router.refresh())}
          >
            <IconRefresh className={cn('size-4', refreshing && 'animate-spin')} />
            {refreshing ? 'Refreshing' : 'Refresh'}
          </button>
          <CopyButton value={portfolio.address} label="Copy address" />
          <Link href="/portfolio" className="btn">
            Change wallet
          </Link>
        </div>
      </header>

      <section aria-label="Value by collection" className="panel overflow-hidden">
        <div className="flex h-5 border-b-2 border-outline bg-muted" aria-hidden="true">
          {COLLECTION_KEYS.map((key) =>
            groups[key].valueRon > 0 ? (
              <div
                key={key}
                style={{
                  width: `${(groups[key].valueRon / (totalRon || 1)) * 100}%`,
                  background: GROUP_COLORS[key],
                }}
                className="border-r-2 border-outline last:border-r-0"
              />
            ) : null
          )}
        </div>
        <dl className="grid divide-y-2 divide-border sm:grid-cols-3 sm:divide-x-2 sm:divide-y-0">
          {COLLECTION_KEYS.map((key) => (
            <div key={key} className="p-4">
              <dt className="flex items-center gap-2 font-bold">
                <span className="tier-dot" style={{ background: GROUP_COLORS[key] }} />
                {COLLECTIONS[key].name}
              </dt>
              <dd className="mt-1 text-xl font-black">
                {formatRon(groups[key].valueRon)} <span className="text-sm">RON</span>
              </dd>
              <dd className="text-sm text-muted-foreground">
                {plural(groups[key].count, COLLECTIONS[key].unit)}, {formatPercent(groups[key].valueRon, totalRon, 0)} of
                value
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {groups.cards.count > 0 && portfolio.cardTiers.some((tier) => tier.count > 0) ? (
        <section aria-labelledby="cards-heading" className="panel p-4 sm:p-5">
          <h2 id="cards-heading" className="text-lg font-black">
            Cards by rarity
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {portfolio.cardTiers.map((tier) => (
              <li key={tier.label} className="rounded-xl border-2 border-border p-3">
                <span className="flex items-center gap-2 font-bold">
                  <span className="tier-dot" style={{ background: tier.color }} />
                  {tier.label}
                </span>
                <span className="mt-1 block text-xl font-black">{formatNumber(tier.count)}</span>
                <span className="text-sm text-muted-foreground">
                  floor {formatRon(tier.floorRon)} RON each
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="items-heading" className="space-y-4">
        <h2 id="items-heading" className="display text-2xl">
          Items
        </h2>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="group" aria-label="Filter by collection">
            {(['all', ...COLLECTION_KEYS] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className={cn(
                  'min-h-11 whitespace-nowrap rounded-full border-2 border-outline px-4 font-bold',
                  filter === key ? 'bg-foreground text-background' : 'bg-card'
                )}
              >
                {key === 'all' ? `All (${formatNumber(totalItems)})` : `${COLLECTIONS[key].shortName} (${formatNumber(groups[key].count)})`}
              </button>
            ))}
          </div>
          <div className="flex flex-1 gap-3 lg:justify-end">
            <label className="sr-only" htmlFor="item-search">
              Search items
            </label>
            <input
              id="item-search"
              type="search"
              className="field min-w-0 flex-1 lg:max-w-64"
              placeholder="Search name, ID or tier"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <label className="sr-only" htmlFor="item-sort">
              Sort items
            </label>
            <select
              id="item-sort"
              className="field w-auto shrink-0 pr-8"
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
            >
              {Object.entries(SORTS).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </div>
        </div>

        {portfolio.truncated ? (
          <p className="rounded-xl border-2 border-outline bg-star px-4 py-3 font-bold text-[#16131f]">
            This wallet is too big to list in full. The totals above count
            everything; the list below has {formatNumber(portfolio.assets.length)} of its{' '}
            {formatNumber(totalItems)} items.
            {groups.cards.count > 100 ? ' Cards are limited to the first 100.' : ''}
          </p>
        ) : null}

        {visible.length === 0 ? (
          <div className="panel p-6 text-center">
            <p className="font-bold">No items match.</p>
            <button
              type="button"
              className="btn btn-sm mt-3"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
            >
              Clear search and filters
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visible.slice(0, shown).map((asset) => (
              <li key={asset.id}>
                <button
                  type="button"
                  onClick={() => setSelected(asset)}
                  className="panel block w-full overflow-hidden text-left transition-transform hover:-translate-y-1"
                >
                  <ItemImage
                    src={asset.image}
                    alt=""
                    className="aspect-square w-full border-b-2 border-outline"
                  />
                  <span className="block p-3">
                    <span className="block truncate font-bold">{asset.name}</span>
                    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <span className="tier-dot" style={{ background: asset.tierColor }} />
                      <span className="truncate">{asset.tier}</span>
                    </span>
                    <span className="mt-1 block font-black">
                      {formatRon(asset.valueRon)} <span className="text-xs">RON</span>
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {formatUsd(asset.valueRon * ronUsd)}
                      {asset.listedRon ? ', listed' : ''}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {visible.length > shown ? (
          <p className="pt-2 text-center">
            <button type="button" className="btn" onClick={() => setShown((count) => count + PAGE_SIZE)}>
              Show {Math.min(PAGE_SIZE, visible.length - shown)} more
            </button>
            <span className="mt-2 block text-sm text-muted-foreground">
              Showing {formatNumber(shown)} of {formatNumber(visible.length)}
            </span>
          </p>
        ) : null}
      </section>

      <AssetDialog asset={selected} ronUsd={ronUsd} onClose={() => setSelected(null)} />
    </div>
  );
}
