export const SITE = {
  name: 'Mokidex',
  tagline: 'Market tracker for Moki Genesis and Grand Arena',
  description:
    'Floor prices, listings and live sales for Moki Genesis, Grand Arena Cards and Booster Boxes on Ronin. Paste a wallet address to see what a collection is worth.',
  author: '@mxrkedz',
  authorUrl: 'https://x.com/mxrkedz',
  repoUrl: 'https://github.com/mxrkedz/mokidex',
  supportAddress: '0x387aa341db18fc0b4e685ecbcbe0ad775f5c760b',
};

export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/market', label: 'Market' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/guide', label: 'Guide' },
] as const;

export const OFFICIAL_LINKS = [
  { label: 'Play Grand Arena', href: 'https://fantasy.grandarena.gg' },
  { label: 'Train your Moki', href: 'https://train.grandarena.gg' },
  { label: 'Moku on X', href: 'https://x.com/Moku_HQ' },
  { label: 'Moku Discord', href: 'https://discord.com/invite/moku' },
  { label: 'Grand Arena wiki', href: 'https://mokuhq.notion.site/grand-arena-wiki' },
  { label: 'Ronin Market', href: 'https://marketplace.roninchain.com' },
] as const;
