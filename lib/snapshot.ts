import type { CollectionKey, CollectionStats } from './types';

/**
 * Figures read from Ronin Market on the date below.
 *
 * Two jobs:
 * 1. Supply breakdowns (how many Mokis have each fur, how many cards exist
 *    per rarity). These move slowly, so the site shows them as a dated reading.
 * 2. A fallback for headline stats when the marketplace API cannot be reached.
 *    The UI labels fallback numbers as a snapshot, never as live.
 */
export const SNAPSHOT_DATE = '2026-12-18';

export const SNAPSHOT_RON_USD = 0.0294;

export const SNAPSHOT_STATS: Record<CollectionKey, CollectionStats> = {
  moki: { volumeRon: 6_010_000, floorRon: 698.99, supply: 8_888, listed: 95, owners: 2_286 },
  cards: { volumeRon: 3_980_000, floorRon: 0.38, supply: 955_675, listed: 7_663, owners: 4_606 },
  boxes: { volumeRon: 2_380_000, floorRon: 796, supply: 1_087, listed: 3, owners: 192 },
};

/** Hatched Mokis by fur, rarest first. */
export const FUR_SUPPLY: { label: string; count: number }[] = [
  { label: 'Spirit', count: 120 },
  { label: 'Shadow', count: 128 },
  { label: 'Gold', count: 379 },
  { label: 'Heavy Dark', count: 397 },
  { label: 'Heavy Grey', count: 425 },
  { label: 'Heavy Yellow', count: 604 },
  { label: 'Heavy Moca', count: 609 },
  { label: 'Light Grey', count: 644 },
  { label: 'Light Dark', count: 651 },
  { label: 'Heavy Brown', count: 680 },
  { label: 'Light Moca', count: 848 },
  { label: 'Light Yellow', count: 857 },
  { label: 'Rainbow', count: 908 },
  { label: 'Light Brown', count: 1_290 },
];

/** Tokens with no fur: eggs that have not hatched, and hand-drawn 1 of 1s. */
export const EGG_SUPPLY = [
  { label: 'Common egg', count: 193 },
  { label: 'Lucky egg', count: 96 },
  { label: 'Divine egg', count: 32 },
];
export const ONE_OF_ONE_SUPPLY = 27;

export const CARD_RARITY_SUPPLY: { label: string; count: number }[] = [
  { label: 'Basic', count: 459_377 },
  { label: 'Rare', count: 369_784 },
  { label: 'Epic', count: 83_736 },
  { label: 'Legendary', count: 45_788 },
];

export const CARD_TYPE_SUPPLY: { label: string; count: number; note: string }[] = [
  { label: 'Moki', count: 866_816, note: 'Champion cards, one per featured Moki and rarity' },
  { label: 'Scheme', count: 91_844, note: 'Strategy cards that boost a lineup' },
  { label: 'Augment', count: 25, note: 'A small, newer card type' },
];

export const CARD_SERIES_COUNT = 136;
