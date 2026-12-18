import 'server-only';

import { COLLECTIONS, COLLECTION_KEYS, tokenUrl } from './collections';
import {
  SNAPSHOT_DATE,
  SNAPSHOT_RON_USD,
  SNAPSHOT_STATS,
} from './snapshot';
import {
  BOX_COLOR,
  CARD_RARITIES,
  CARD_RARITY_COLORS,
  FUR_COLORS,
  SPECIAL_FURS,
  STANDARD_FUR_LABEL,
  isCardRarity,
  isSpecialFur,
} from './traits';
import type {
  ActivityFeed,
  ActivityItem,
  ActivityKind,
  CollectionKey,
  CollectionStats,
  Listing,
  Portfolio,
  PortfolioAsset,
  PricePoint,
  SalePoint,
  Sourced,
  TierMarket,
  Trait,
} from './types';

/**
 * Everything Mokidex knows about the market comes through this file.
 *
 * The data source is the GraphQL API behind marketplace.roninchain.com.
 * It is not a documented public API, so every call here is allowed to fail:
 * functions return null (or a dated snapshot) instead of throwing, and the
 * pages decide what to show.
 *
 * Set MARKETPLACE_GRAPHQL_URL and SKYMAVIS_API_KEY to use a keyed gateway.
 */
const ENDPOINT =
  process.env.MARKETPLACE_GRAPHQL_URL ??
  'https://marketplace-graphql.skymavis.com/graphql';
const API_KEY = process.env.SKYMAVIS_API_KEY;
const COINGECKO =
  process.env.COINGECKO_API_URL ?? 'https://api.coingecko.com/api/v3';
const COINGECKO_KEY = process.env.COINGECKO_API_KEY;
const coingeckoHeaders: Record<string, string> = COINGECKO_KEY
  ? { 'x-cg-demo-api-key': COINGECKO_KEY }
  : {};

const WEI = 1e18;
const TIMEOUT_MS = 8000;

/** Mokis and boxes are loaded in full up to this many; cards are sampled. */
const MAX_FULL_LOAD = 500;
const CARD_SAMPLE = 100;
const PAGE = 50;

// --- Queries ---------------------------------------------------------------

const TOKEN_DATA = /* GraphQL */ `
  query GetTokenData($tokenAddress: String) {
    tokenData(tokenAddress: $tokenAddress) {
      tokenAddress
      volumeAllTime
      totalOwners
      totalItems
      totalListing
      minPrice
    }
  }
`;

const TOKEN_LIST = /* GraphQL */ `
  query GetERC721TokensList(
    $tokenAddress: String
    $owner: String
    $auctionType: AuctionType
    $criteria: [SearchCriteria!]
    $from: Int!
    $size: Int!
    $sort: SortBy
    $rangeCriteria: [RangeSearchCriteria!]
    $includeLastSalePrice: Boolean!
    $includeReceivedTimestamp: Boolean!
  ) {
    erc721Tokens(
      tokenAddress: $tokenAddress
      owner: $owner
      auctionType: $auctionType
      criteria: $criteria
      from: $from
      size: $size
      sort: $sort
      rangeCriteria: $rangeCriteria
    ) {
      total
      results {
        tokenAddress
        tokenId
        name
        image
        cdnImage
        attributes
        order {
          currentPrice
        }
        traitDistribution {
          key
          value
          count
          percentage
        }
        lastSalePrice: price @include(if: $includeLastSalePrice)
        receivedTimestamp @include(if: $includeReceivedTimestamp)
      }
    }
  }
`;

/** Just enough to read a price. Used when scanning for a tier's floor. */
const TOKEN_PRICES = /* GraphQL */ `
  query GetERC721TokensList(
    $tokenAddress: String
    $auctionType: AuctionType
    $criteria: [SearchCriteria!]
    $from: Int!
    $size: Int!
    $sort: SortBy
  ) {
    erc721Tokens(
      tokenAddress: $tokenAddress
      auctionType: $auctionType
      criteria: $criteria
      from: $from
      size: $size
      sort: $sort
    ) {
      total
      results {
        tokenId
        order {
          currentPrice
        }
      }
    }
  }
`;

const ACTIVITIES = /* GraphQL */ `
  query GetCollectionActivities(
    $tokenAddress: String!
    $activityTypes: [ActivityType!]!
    $size: Int!
  ) {
    activities(
      tokenAddress: $tokenAddress
      activityTypes: $activityTypes
      size: $size
    ) {
      results {
        activityType
        id
        timestamp
        txHash
        metadata
        fromProfile {
          name
        }
        toProfile {
          name
        }
        asset {
          token {
            ... on Erc721 {
              erc721TokenId: tokenId
              erc721Name: name
              erc721Image: image
              erc721CdnImage: cdnImage
            }
            ... on Erc1155 {
              erc1155TokenId: tokenId
              erc1155Name: name
              erc1155Image: image
              erc1155CdnImage: cdnImage
            }
          }
        }
      }
    }
  }
`;

const TOP_OFFER = /* GraphQL */ `
  query GetERC721TopOffer($tokenAddress: String!, $tokenId: String!) {
    bestCollectionAndTraitOffersForNft(
      tokenAddress: $tokenAddress
      tokenId: $tokenId
    ) {
      id
      itemPrice
    }
    erc721Token(tokenAddress: $tokenAddress, tokenId: $tokenId) {
      highestOffer {
        id
        currentPrice
      }
    }
  }
`;

// --- Transport -------------------------------------------------------------

async function gql<T>(
  operationName: string,
  query: string,
  variables: Record<string, unknown>,
  revalidate: number | false = 60
): Promise<T | null> {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        // The marketplace API only answers requests that look like its own site.
        Origin: 'https://marketplace.roninchain.com',
        Referer: 'https://marketplace.roninchain.com/',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
        ...(API_KEY ? { 'X-API-KEY': API_KEY } : {}),
      },
      body: JSON.stringify({ operationName, query, variables }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...(revalidate === false
        ? { cache: 'no-store' as const }
        : { next: { revalidate } }),
    });
    if (!res.ok) {
      console.error(`[marketplace] ${operationName} answered ${res.status}`);
      return null;
    }
    const json = (await res.json()) as { data?: T; errors?: unknown[] };
    if (json.errors?.length) {
      console.error(`[marketplace] ${operationName} errors`, json.errors);
    }
    return json.data ?? null;
  } catch (error) {
    console.error(`[marketplace] ${operationName} failed`, error);
    return null;
  }
}

// --- Raw shapes and parsing ------------------------------------------------

interface RawToken {
  tokenAddress: string;
  tokenId: string;
  name: string | null;
  image: string | null;
  cdnImage: string | null;
  attributes: unknown;
  order: { currentPrice: string | null } | null;
  traitDistribution?: { key: string; value: string; count: number; percentage: number }[] | null;
  lastSalePrice?: string | null;
  receivedTimestamp?: string | number | null;
}

interface TokenListResponse {
  erc721Tokens: { total: number; results: RawToken[] } | null;
}

function fromWei(value: string | number | null | undefined): number {
  if (value === null || value === undefined || value === '') return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed / WEI : 0;
}

/** Attributes arrive either as `{ Fur: ["Gold"] }` or as a list of pairs. */
function parseTraits(token: RawToken): Trait[] {
  const raw = token.attributes;
  let traits: Trait[] = [];
  if (Array.isArray(raw)) {
    traits = raw
      .filter((item): item is { key: string; value: unknown } => !!item && typeof item === 'object' && 'key' in item)
      .map((item) => ({ key: String(item.key), value: String(item.value) }));
  } else if (raw && typeof raw === 'object') {
    traits = Object.entries(raw as Record<string, unknown>).map(([key, value]) => ({
      key,
      value: String(Array.isArray(value) ? value[0] : value),
    }));
  }
  const distribution = token.traitDistribution ?? [];
  return traits.map((trait) => {
    const match = distribution.find(
      (d) => d.key === trait.key && String(d.value) === trait.value
    );
    return match
      ? { ...trait, count: match.count, percentage: match.percentage }
      : trait;
  });
}

function traitValue(traits: Trait[], name: string): string | null {
  const wanted = name.toLowerCase().replace(/[\s_]/g, '');
  const hit = traits.find(
    (trait) => trait.key.toLowerCase().replace(/[\s_]/g, '') === wanted
  );
  return hit && hit.value && hit.value !== 'undefined' ? hit.value : null;
}

/** The pricing tier of a token: a fur for Mokis, a rarity for cards. */
function tierOf(key: CollectionKey, traits: Trait[]): { tier: string; color: string } {
  if (key === 'boxes') return { tier: 'Booster box', color: BOX_COLOR };

  if (key === 'cards') {
    const rarity = traitValue(traits, 'Rarity');
    if (rarity && isCardRarity(rarity)) {
      return { tier: rarity, color: CARD_RARITY_COLORS[rarity] };
    }
    return { tier: rarity ?? 'Card', color: CARD_RARITY_COLORS.Basic };
  }

  if (traitValue(traits, '1 of 1')) return { tier: '1 of 1', color: FUR_COLORS['1 of 1'] };
  const fur = traitValue(traits, 'Fur');
  if (fur) return { tier: fur, color: FUR_COLORS[fur] ?? FUR_COLORS[STANDARD_FUR_LABEL] };
  return { tier: 'Unhatched egg', color: FUR_COLORS['Unhatched egg'] };
}

function listVariables(overrides: Record<string, unknown>) {
  return {
    auctionType: 'All',
    criteria: [],
    from: 0,
    size: PAGE,
    sort: 'PriceAsc',
    rangeCriteria: [],
    includeLastSalePrice: false,
    includeReceivedTimestamp: false,
    ...overrides,
  };
}

function toListing(key: CollectionKey, token: RawToken): Listing {
  const traits = parseTraits(token);
  return {
    collection: key,
    tokenId: token.tokenId,
    name: token.name || `${COLLECTIONS[key].unit[0]} #${token.tokenId}`,
    image: token.cdnImage || token.image,
    priceRon: fromWei(token.order?.currentPrice),
    tier: tierOf(key, traits).tier,
    url: tokenUrl(key, token.tokenId),
  };
}

/** When this request was served. Charts use it as the right-hand edge, "now". */
export function requestTime() {
  return Date.now();
}

/**
 * Sorted "price, low to high", the marketplace puts listings it cannot sell
 * first: stale or locked ones, which come back without a price. Its own site
 * does the same. Legendary cards had more than seven of those ahead of the
 * real floor, and a page can also come back a row short. So never trust the
 * first row: take the first one that has a price.
 */
const SPARE_ROWS = 6;
/** Tier floors scan this many rows per request, for up to this many requests. */
const FLOOR_PAGE = 50;
const FLOOR_MAX_PAGES = 4;

interface Priced {
  order?: { currentPrice: string | null } | null;
}

function hasPrice<T extends Priced>(token: T | null | undefined): token is T {
  return !!token && fromWei(token.order?.currentPrice) > 0;
}

// --- RON price -------------------------------------------------------------

export async function getRonPrice(): Promise<Sourced<{ usd: number; change24h: number }>> {
  try {
    const res = await fetch(
      `${COINGECKO}/simple/price?ids=ronin&vs_currencies=usd&include_24hr_change=true`,
      {
        headers: coingeckoHeaders,
        next: { revalidate: 120 },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }
    );
    if (!res.ok) throw new Error(`CoinGecko answered ${res.status}`);
    const json = (await res.json()) as { ronin?: { usd?: number; usd_24h_change?: number } };
    const usd = json.ronin?.usd;
    if (!usd) throw new Error('CoinGecko sent no price');
    return {
      data: { usd, change24h: json.ronin?.usd_24h_change ?? 0 },
      live: true,
      asOf: new Date().toISOString(),
    };
  } catch (error) {
    console.error('[price] RON price unavailable', error);
    return {
      data: { usd: SNAPSHOT_RON_USD, change24h: 0 },
      live: false,
      asOf: SNAPSHOT_DATE,
    };
  }
}

/**
 * RON/USD for the last 30 days, hourly. One request covers every range the
 * charts offer; the browser slices it. Null when CoinGecko is unreachable.
 */
export async function getRonHistory(): Promise<PricePoint[] | null> {
  try {
    const res = await fetch(
      `${COINGECKO}/coins/ronin/market_chart?vs_currency=usd&days=30`,
      {
        headers: coingeckoHeaders,
        next: { revalidate: 600 },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }
    );
    if (!res.ok) throw new Error(`CoinGecko answered ${res.status}`);
    const json = (await res.json()) as { prices?: [number, number][] };
    const points = (json.prices ?? [])
      .filter((pair) => Array.isArray(pair) && pair[1] > 0)
      .map(([t, v]) => ({ t, v }));
    return points.length > 1 ? points : null;
  } catch (error) {
    console.error('[price] RON history unavailable', error);
    return null;
  }
}

// --- Collection stats ------------------------------------------------------

export async function getCollectionStats(
  key: CollectionKey
): Promise<Sourced<CollectionStats>> {
  const data = await gql<{
    tokenData: {
      volumeAllTime: number | string | null;
      totalOwners: number | null;
      totalItems: number | null;
      totalListing: number | null;
      minPrice: string | null;
    } | null;
  }>('GetTokenData', TOKEN_DATA, { tokenAddress: COLLECTIONS[key].address });

  const token = data?.tokenData;
  if (!token || !token.totalItems) {
    return { data: SNAPSHOT_STATS[key], live: false, asOf: SNAPSHOT_DATE };
  }
  return {
    data: {
      volumeRon: Number(token.volumeAllTime) || 0,
      floorRon: fromWei(token.minPrice),
      supply: token.totalItems,
      listed: token.totalListing ?? 0,
      owners: token.totalOwners ?? 0,
    },
    live: true,
    asOf: new Date().toISOString(),
  };
}

export async function getAllCollectionStats() {
  const entries = await Promise.all(
    COLLECTION_KEYS.map(async (key) => [key, await getCollectionStats(key)] as const)
  );
  return Object.fromEntries(entries) as Record<CollectionKey, Sourced<CollectionStats>>;
}

// --- Listings and tiers ----------------------------------------------------

/** The cheapest items for sale right now. Null when the API is unreachable. */
export async function getFloorListings(
  key: CollectionKey,
  size = 8
): Promise<Listing[] | null> {
  const data = await gql<TokenListResponse>(
    'GetERC721TokensList',
    TOKEN_LIST,
    listVariables({
      tokenAddress: COLLECTIONS[key].address,
      auctionType: 'Sale',
      size: size + SPARE_ROWS,
    })
  );
  if (!data?.erc721Tokens) return null;
  return data.erc721Tokens.results
    .filter(hasPrice)
    .slice(0, size)
    .map((token) => toListing(key, token));
}

async function tierFloor(key: CollectionKey, trait: string, value: string) {
  let listed: number | null = null;
  for (let page = 0; page < FLOOR_MAX_PAGES; page += 1) {
    const data = await gql<{
      erc721Tokens: { total: number; results: (Priced | null)[] } | null;
    }>('GetERC721TokensList', TOKEN_PRICES, {
      tokenAddress: COLLECTIONS[key].address,
      auctionType: 'Sale',
      criteria: [{ name: trait, values: [value] }],
      from: page * FLOOR_PAGE,
      size: FLOOR_PAGE,
      sort: 'PriceAsc',
    });
    if (!data?.erc721Tokens) break;
    const { total, results } = data.erc721Tokens;
    listed ??= total;
    const cheapest = results.find(hasPrice);
    if (cheapest) return { listed, floorRon: fromWei(cheapest.order?.currentPrice) };
    if (results.length === 0 || (page + 1) * FLOOR_PAGE >= total) break;
  }
  // Null means the request failed; a null floor means nothing priced was found.
  return listed === null ? null : { listed, floorRon: null };
}

/**
 * Listed count and floor for each pricing tier of a collection.
 * Mokis: the four premium furs plus everything else. Cards: the four rarities.
 */
export async function getTierMarket(
  key: CollectionKey,
  stats: CollectionStats
): Promise<TierMarket[] | null> {
  if (key === 'boxes') return [];

  if (key === 'cards') {
    const results = await Promise.all(
      CARD_RARITIES.map((rarity) => tierFloor('cards', 'Rarity', rarity))
    );
    if (results.every((result) => result === null)) return null;
    return CARD_RARITIES.map((rarity, index) => ({
      label: rarity,
      color: CARD_RARITY_COLORS[rarity],
      listed: results[index]?.listed ?? 0,
      floorRon: results[index]?.floorRon ?? null,
    }));
  }

  const results = await Promise.all(
    SPECIAL_FURS.map((fur) => tierFloor('moki', 'Fur', fur))
  );
  if (results.every((result) => result === null)) return null;
  const special = SPECIAL_FURS.map((fur, index) => ({
    label: fur as string,
    color: FUR_COLORS[fur],
    listed: results[index]?.listed ?? 0,
    floorRon: results[index]?.floorRon ?? null,
  }));
  const specialListed = special.reduce((sum, tier) => sum + tier.listed, 0);
  return [
    ...special,
    {
      label: STANDARD_FUR_LABEL,
      color: FUR_COLORS[STANDARD_FUR_LABEL],
      listed: Math.max(0, stats.listed - specialListed),
      // The collection floor is, in practice, the cheapest standard-fur Moki.
      floorRon: stats.floorRon || null,
    },
  ];
}

// --- Activity --------------------------------------------------------------

const ACTIVITY_TYPES: Record<ActivityKind, string> = {
  sales: 'Sale',
  listings: 'Listing',
  offers: 'Offer',
  transfers: 'Transfer',
};

interface RawActivity {
  activityType: string;
  id: string | null;
  timestamp: number | null;
  txHash: string | null;
  metadata: { price?: string; item_price?: string } | null;
  fromProfile: { name: string | null } | null;
  toProfile: { name: string | null } | null;
  asset: {
    token: {
      erc721TokenId?: string;
      erc721Name?: string;
      erc721Image?: string;
      erc721CdnImage?: string;
      erc1155TokenId?: string;
      erc1155Name?: string;
      erc1155Image?: string;
      erc1155CdnImage?: string;
    } | null;
  } | null;
}

function toActivity(item: RawActivity, index: number): ActivityItem {
  const token = item.asset?.token;
  const tokenId = token?.erc721TokenId ?? token?.erc1155TokenId ?? '';
  return {
    key: `${item.id ?? item.txHash ?? tokenId}-${item.timestamp ?? 0}-${index}`,
    tokenId,
    name: token?.erc721Name ?? token?.erc1155Name ?? 'Unknown item',
    image:
      token?.erc721CdnImage ??
      token?.erc721Image ??
      token?.erc1155CdnImage ??
      token?.erc1155Image ??
      null,
    priceRon: fromWei(item.metadata?.price ?? item.metadata?.item_price),
    from: item.fromProfile?.name ?? '',
    to: item.toProfile?.name ?? '',
    timestamp: item.timestamp ?? 0,
    txHash: item.txHash,
  };
}

/** Latest sales, listings, offers and transfers. Null when all four fail. */
export async function getActivity(key: CollectionKey): Promise<ActivityFeed | null> {
  const kinds = Object.keys(ACTIVITY_TYPES) as ActivityKind[];
  const results = await Promise.all(
    kinds.map((kind) =>
      gql<{ activities: { results: RawActivity[] } | null }>(
        'GetCollectionActivities',
        ACTIVITIES,
        {
          tokenAddress: COLLECTIONS[key].address,
          activityTypes: [ACTIVITY_TYPES[kind]],
          size: 12,
        },
        30
      )
    )
  );
  if (results.every((result) => !result?.activities)) return null;
  return Object.fromEntries(
    kinds.map((kind, index) => [
      kind,
      (results[index]?.activities?.results ?? []).map(toActivity),
    ])
  ) as ActivityFeed;
}

/** How many recent sales the price chart asks for. */
const SALES_WANTED = 100;

/**
 * The most recent sales of a collection, oldest first, for the price chart.
 * `capped` is true when the API returned as many as we asked for, which means
 * older sales exist that are not in the list.
 */
export async function getSalesHistory(
  key: CollectionKey
): Promise<{ sales: SalePoint[]; capped: boolean } | null> {
  // Ask for a long list first; some gateways cap page size, so retry smaller.
  for (const size of [SALES_WANTED, 40]) {
    const data = await gql<{ activities: { results: RawActivity[] } | null }>(
      'GetCollectionActivities',
      ACTIVITIES,
      { tokenAddress: COLLECTIONS[key].address, activityTypes: ['Sale'], size },
      60
    );
    const results = data?.activities?.results;
    if (!results) continue;
    const sales = results
      .map(toActivity)
      .filter((item) => item.timestamp > 0 && item.priceRon > 0)
      .map((item) => ({
        t: item.timestamp * 1000,
        v: item.priceRon,
        label: item.name,
      }))
      .sort((a, b) => a.t - b.t);
    return { sales, capped: results.length >= size };
  }
  return null;
}

// --- Offers ----------------------------------------------------------------

/** The best standing offer for one token, in RON, or null when there is none. */
export async function getBestOffer(
  key: CollectionKey,
  tokenId: string
): Promise<number | null> {
  const data = await gql<{
    bestCollectionAndTraitOffersForNft: { itemPrice: string | null } | null;
    erc721Token: { highestOffer: { currentPrice: string | null } | null } | null;
  }>(
    'GetERC721TopOffer',
    TOP_OFFER,
    { tokenAddress: COLLECTIONS[key].address, tokenId },
    false
  );
  if (!data) return null;
  const best = Math.max(
    fromWei(data.bestCollectionAndTraitOffersForNft?.itemPrice),
    fromWei(data.erc721Token?.highestOffer?.currentPrice)
  );
  return best > 0 ? best : null;
}

// --- Portfolio -------------------------------------------------------------

async function ownedTokens(key: CollectionKey, owner: string, limit: number) {
  const variables = listVariables({
    tokenAddress: COLLECTIONS[key].address,
    owner,
    includeLastSalePrice: true,
    includeReceivedTimestamp: true,
  });
  const first = await gql<TokenListResponse>('GetERC721TokensList', TOKEN_LIST, variables, false);
  if (!first?.erc721Tokens) return null;

  const total = first.erc721Tokens.total;
  const tokens = [...first.erc721Tokens.results];
  const target = Math.min(total, limit);
  const offsets: number[] = [];
  for (let from = PAGE; from < target; from += PAGE) offsets.push(from);

  const rest = await Promise.all(
    offsets.map((from) =>
      gql<TokenListResponse>('GetERC721TokensList', TOKEN_LIST, { ...variables, from }, false)
    )
  );
  for (const page of rest) tokens.push(...(page?.erc721Tokens?.results ?? []));
  return { total, tokens: tokens.slice(0, limit) };
}

async function ownedCount(key: CollectionKey, owner: string, trait: string, value: string) {
  const data = await gql<TokenListResponse>(
    'GetERC721TokensList',
    TOKEN_LIST,
    listVariables({
      tokenAddress: COLLECTIONS[key].address,
      owner,
      size: 0,
      criteria: [{ name: trait, values: [value] }],
    }),
    false
  );
  return data?.erc721Tokens?.total ?? 0;
}

/**
 * Everything a wallet holds across the three collections, with an estimated
 * value per item. Returns null when the marketplace cannot be reached at all.
 *
 * How items are valued:
 * - Mokis with a premium fur use that fur's floor; other Mokis and unhatched
 *   eggs use the collection floor.
 * - 1 of 1s have no comparable listings, so they fall back to the collection
 *   floor and say so.
 * - Cards use the floor of their rarity. Boxes use the box floor.
 */
export async function getPortfolio(address: string): Promise<Portfolio | null> {
  const [mokis, boxes, cards, price, mokiStats, boxStats, cardStats] = await Promise.all([
    ownedTokens('moki', address, MAX_FULL_LOAD),
    ownedTokens('boxes', address, MAX_FULL_LOAD),
    ownedTokens('cards', address, CARD_SAMPLE),
    getRonPrice(),
    getCollectionStats('moki'),
    getCollectionStats('boxes'),
    getCollectionStats('cards'),
  ]);
  if (!mokis && !boxes && !cards) return null;

  const hasCards = (cards?.total ?? 0) > 0;
  const hasSpecialFur = (mokis?.tokens ?? []).some((token) => {
    const fur = traitValue(parseTraits(token), 'Fur');
    return !!fur && isSpecialFur(fur);
  });

  const [furTiers, cardTiersMarket, cardCounts] = await Promise.all([
    hasSpecialFur ? getTierMarket('moki', mokiStats.data) : Promise.resolve(null),
    hasCards ? getTierMarket('cards', cardStats.data) : Promise.resolve(null),
    hasCards
      ? Promise.all(CARD_RARITIES.map((rarity) => ownedCount('cards', address, 'Rarity', rarity)))
      : Promise.resolve(CARD_RARITIES.map(() => 0)),
  ]);

  const furFloor = (fur: string) =>
    furTiers?.find((tier) => tier.label === fur)?.floorRon ?? null;
  const cardFloor = (rarity: string) =>
    cardTiersMarket?.find((tier) => tier.label === rarity)?.floorRon ?? cardStats.data.floorRon;

  const value = (key: CollectionKey, tier: string): { ron: number; basis: string } => {
    if (key === 'boxes') return { ron: boxStats.data.floorRon, basis: 'Booster box floor' };
    if (key === 'cards') {
      return isCardRarity(tier)
        ? { ron: cardFloor(tier), basis: `${tier} card floor` }
        : { ron: cardStats.data.floorRon, basis: 'Card collection floor' };
    }
    if (tier === '1 of 1') {
      return {
        ron: mokiStats.data.floorRon,
        basis: 'Collection floor. 1 of 1s have no comparable listings, so this is a minimum.',
      };
    }
    if (isSpecialFur(tier)) {
      const floor = furFloor(tier);
      if (floor) return { ron: floor, basis: `${tier} fur floor` };
    }
    return { ron: mokiStats.data.floorRon, basis: 'Collection floor' };
  };

  const toAsset = (key: CollectionKey) => (token: RawToken): PortfolioAsset => {
    const traits = parseTraits(token);
    const { tier, color } = tierOf(key, traits);
    const estimate = value(key, tier);
    return {
      id: `${key}-${token.tokenId}`,
      collection: key,
      tokenId: token.tokenId,
      name: token.name || `${COLLECTIONS[key].unit[0]} #${token.tokenId}`,
      image: token.cdnImage || token.image,
      tier,
      tierColor: color,
      valueRon: estimate.ron,
      valueBasis: estimate.basis,
      listedRon: fromWei(token.order?.currentPrice) || null,
      lastSaleRon: fromWei(token.lastSalePrice) || null,
      acquiredAt: Number(token.receivedTimestamp) || 0,
      traits,
      url: tokenUrl(key, token.tokenId),
    };
  };

  const mokiAssets = (mokis?.tokens ?? []).map(toAsset('moki'));
  const boxAssets = (boxes?.tokens ?? []).map(toAsset('boxes'));
  const cardAssets = (cards?.tokens ?? []).map(toAsset('cards'));

  const cardTiers = CARD_RARITIES.map((rarity, index) => ({
    label: rarity as string,
    color: CARD_RARITY_COLORS[rarity],
    count: cardCounts[index],
    floorRon: cardFloor(rarity),
  }));
  const countedCards = cardTiers.reduce((sum, tier) => sum + tier.count, 0);
  const cardsValue = countedCards
    ? cardTiers.reduce((sum, tier) => sum + tier.count * tier.floorRon, 0)
    : cardAssets.reduce((sum, asset) => sum + asset.valueRon, 0);

  const sum = (assets: PortfolioAsset[]) =>
    assets.reduce((total, asset) => total + asset.valueRon, 0);

  return {
    address,
    assets: [...mokiAssets, ...boxAssets, ...cardAssets],
    groups: {
      moki: { count: mokis?.total ?? 0, valueRon: sum(mokiAssets) },
      boxes: { count: boxes?.total ?? 0, valueRon: sum(boxAssets) },
      cards: { count: cards?.total ?? 0, valueRon: cardsValue },
    },
    cardTiers,
    truncated:
      (mokis?.total ?? 0) > mokiAssets.length ||
      (boxes?.total ?? 0) > boxAssets.length ||
      (cards?.total ?? 0) > cardAssets.length,
    ronUsd: price.data.usd,
  };
}
