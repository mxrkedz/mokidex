/**
 * Rarity tiers for the two things people price by tier:
 * a Moki's fur and a card's rarity. Colours are Mokidex's own chart colours.
 */

/** The four furs that trade at a premium, rarest first. */
export const SPECIAL_FURS = ['Spirit', 'Shadow', 'Gold', 'Rainbow'] as const;
export type SpecialFur = (typeof SPECIAL_FURS)[number];

export const STANDARD_FUR_LABEL = 'Standard furs';

export const FUR_COLORS: Record<string, string> = {
  Spirit: '#35c9dd',
  Shadow: '#7453e0',
  Gold: '#f2b100',
  Rainbow: '#f062b0',
  'Heavy Dark': '#3b3446',
  'Heavy Grey': '#7b8192',
  'Heavy Yellow': '#d49a1c',
  'Heavy Moca': '#8b6a52',
  'Light Grey': '#b4b9c6',
  'Light Dark': '#5f586b',
  'Heavy Brown': '#8a5527',
  'Light Moca': '#b9977a',
  'Light Yellow': '#efcb62',
  'Light Brown': '#c98848',
  [STANDARD_FUR_LABEL]: '#c98848',
  'Unhatched egg': '#9fd8b4',
  '1 of 1': '#e5484d',
};

export const CARD_RARITIES = ['Legendary', 'Epic', 'Rare', 'Basic'] as const;
export type CardRarity = (typeof CARD_RARITIES)[number];

export const CARD_RARITY_COLORS: Record<CardRarity, string> = {
  Legendary: '#f2b100',
  Epic: '#9b5de5',
  Rare: '#2a6bf2',
  Basic: '#8b93a7',
};

/** Season 1 scoring multiplier applied to a Champion card's points. */
export const CARD_MULTIPLIERS: Record<CardRarity, string> = {
  Basic: '1.0x',
  Rare: '1.25x',
  Epic: '1.5x',
  Legendary: '1.75x',
};

export const BOX_COLOR = '#2fcb73';

export function isSpecialFur(value: string): value is SpecialFur {
  return (SPECIAL_FURS as readonly string[]).includes(value);
}

export function isCardRarity(value: string): value is CardRarity {
  return (CARD_RARITIES as readonly string[]).includes(value);
}
