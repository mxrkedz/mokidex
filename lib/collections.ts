import type { CollectionKey } from './types';

export interface CollectionInfo {
  key: CollectionKey;
  name: string;
  shortName: string;
  /** What one item is called, for counts like "95 Mokis". */
  unit: [singular: string, plural: string];
  address: string;
  marketUrl: string;
  logo: string;
  creatorFee: string;
  blurb: string;
}

const market = (slug: string) =>
  `https://marketplace.roninchain.com/collections/${slug}`;
const logo = (address: string) =>
  `https://cdn.roninchain.com/ronin/2020/erc721/${address}/logo.png`;

const MOKI = '0x47b5a7c2e4f07772696bbf8c8c32fe2b9eabd550';
const CARDS = '0x9e8ed4ff354bd11602255b3d8e1ed13a1bb26b4b';
const BOXES = '0x3a3ea46230688a20ee45ec851dc81f76371f1235';

export const COLLECTIONS: Record<CollectionKey, CollectionInfo> = {
  moki: {
    key: 'moki',
    name: 'Moki Genesis',
    shortName: 'Mokis',
    unit: ['Moki', 'Mokis'],
    address: MOKI,
    marketUrl: market('moki-genesis'),
    logo: logo(MOKI),
    creatorFee: '5%',
    blurb:
      'The 8,888 tanuki at the centre of Moku. A Moki is your ticket into Grand Arena, where it trains and competes as an AI athlete.',
  },
  cards: {
    key: 'cards',
    name: 'Grand Arena Cards',
    shortName: 'Cards',
    unit: ['card', 'cards'],
    address: CARDS,
    marketUrl: market(CARDS),
    logo: logo(CARDS),
    creatorFee: '8%',
    blurb:
      'Champion Moki cards and Scheme cards. These are what you build Grand Arena lineups and portfolios from.',
  },
  boxes: {
    key: 'boxes',
    name: 'Grand Arena Booster Box',
    shortName: 'Booster boxes',
    unit: ['box', 'boxes'],
    address: BOXES,
    marketUrl: market('grandarena'),
    logo: logo(BOXES),
    creatorFee: '7%',
    blurb:
      'Sealed boxes from the launch sale. Each one holds 30 Standard Packs of 5 cards, so 150 cards per box.',
  },
};

export const COLLECTION_KEYS: CollectionKey[] = ['moki', 'cards', 'boxes'];

export function isCollectionKey(value: unknown): value is CollectionKey {
  return typeof value === 'string' && value in COLLECTIONS;
}

export function tokenUrl(key: CollectionKey, tokenId: string) {
  return `${COLLECTIONS[key].marketUrl}/${tokenId}`;
}
