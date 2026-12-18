export type CollectionKey = 'moki' | 'cards' | 'boxes';

export interface CollectionStats {
  volumeRon: number;
  floorRon: number;
  supply: number;
  listed: number;
  owners: number;
}

/** Data plus where it came from, so the UI can say "live" or "snapshot". */
export interface Sourced<T> {
  data: T;
  live: boolean;
  /** ISO date of the reading. */
  asOf: string;
}

export interface Trait {
  key: string;
  value: string;
  /** How many items in the collection share this trait, when known. */
  count?: number;
  percentage?: number;
}

export interface Listing {
  collection: CollectionKey;
  tokenId: string;
  name: string;
  image: string | null;
  priceRon: number;
  tier: string;
  url: string;
}

/** One rarity tier (a fur, a card rarity) with what is listed in it. */
export interface TierMarket {
  label: string;
  color: string;
  listed: number;
  floorRon: number | null;
}

export type ActivityKind = 'sales' | 'listings' | 'offers' | 'transfers';

export interface ActivityItem {
  key: string;
  tokenId: string;
  name: string;
  image: string | null;
  priceRon: number;
  from: string;
  to: string;
  /** Unix seconds. */
  timestamp: number;
  txHash: string | null;
}

export type ActivityFeed = Record<ActivityKind, ActivityItem[]>;

/** One point on a time chart. `t` is Unix milliseconds. */
export interface PricePoint {
  t: number;
  v: number;
}

export interface SalePoint extends PricePoint {
  /** Name of the item that sold. */
  label: string;
}

export interface PortfolioAsset {
  id: string;
  collection: CollectionKey;
  tokenId: string;
  name: string;
  image: string | null;
  tier: string;
  tierColor: string;
  /** Estimated value in RON, from the floor of the item's tier. */
  valueRon: number;
  /** Plain-language note on which floor was used. */
  valueBasis: string;
  listedRon: number | null;
  lastSaleRon: number | null;
  /** Unix seconds, 0 when unknown. */
  acquiredAt: number;
  traits: Trait[];
  url: string;
}

export interface PortfolioGroup {
  count: number;
  valueRon: number;
}

export interface Portfolio {
  address: string;
  assets: PortfolioAsset[];
  groups: Record<CollectionKey, PortfolioGroup>;
  /** Cards owned per rarity. Counts every card, even ones not in `assets`. */
  cardTiers: { label: string; color: string; count: number; floorRon: number }[];
  /** True when the wallet holds more items than we loaded into `assets`. */
  truncated: boolean;
  ronUsd: number;
}
