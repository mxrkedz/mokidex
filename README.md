# Mokidex

A market tracker and portfolio viewer for the [Moku](https://x.com/Moku_HQ) collections on the Ronin network: **Moki Genesis**, **Grand Arena Cards** and **Grand Arena Booster Boxes**.

Mokidex puts the three collections side by side, shows what is selling, and adds up what any wallet is worth. You never connect a wallet. You paste an address and look.

> Mokidex is an independent fan project by [@mxrkedz](https://x.com/mxrkedz). It is not affiliated with or endorsed by Moku or Sky Mavis.

## What is in it

| Page | What it does |
| --- | --- |
| `/` | Landing page. Live floor for each collection, a wallet lookup, and a three-step intro for newcomers. |
| `/market` | One view per collection (`?c=moki`, `?c=cards`, `?c=boxes`): floor, listings, owners, volume, floor per fur or per card rarity, the cheapest listings, the latest sales, listings, offers and transfers, and price charts with 24h, 7d and 30d ranges. The page refreshes itself every minute while it is open. |
| `/portfolio` | Paste a Ronin address (`0x…` or `ronin:…`) to see its Mokis, cards and boxes with an estimated value. The address lives in the URL, so a portfolio can be bookmarked or shared. |
| `/guide` | A beginner guide to Moku, Mokis, Grand Arena, card rarities, seasons and the vocabulary. |
| `/about` | Data sources, how values are estimated, and what the site does not do. |

Other details:

- Light and dark themes. Follows the system setting until you pick one.
- Built for phones first: bottom tab bar, 44px touch targets, no horizontal scrolling.
- If Ronin Market cannot be reached, pages fall back to a dated snapshot and say so with a "Snapshot" badge. Nothing crashes and nothing stale is passed off as live.

## Run it locally

You need Node.js 20 or newer.

```bash
git clone https://github.com/mxrkedz/mokidex.git
cd mokidex
npm install
npm run dev
```

Open <http://localhost:3000>.

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint
npm run typecheck  # TypeScript, no emit
```

No environment variables are required. The optional ones are described in [`.env.example`](.env.example).

## Where the data comes from

| Data | Source | Refresh |
| --- | --- | --- |
| Floor, listings, owners, volume, activity, wallet contents, offers | The GraphQL API behind [Ronin Market](https://marketplace.roninchain.com) | About every 60 seconds (activity every 30, wallets on request) |
| RON price in US dollars | CoinGecko | Every 2 minutes |
| RON price history (30 days, hourly) | CoinGecko | Every 10 minutes |
| Sale-price chart | The latest 100 sales from Ronin Market | About every 60 seconds |
| Supply per fur and per card rarity | A dated reading of Ronin Market, kept in [`lib/snapshot.ts`](lib/snapshot.ts) | Updated by hand |

All requests are made on the server from [`lib/marketplace.ts`](lib/marketplace.ts). That one file holds every query, and every function in it returns `null` or a snapshot instead of throwing.

The marketplace API is not a documented public API. It can change or rate-limit without notice. If that happens, set `MARKETPLACE_GRAPHQL_URL` and `SKYMAVIS_API_KEY` to point Mokidex at a keyed gateway.

### The three collections

| Collection | Contract |
| --- | --- |
| Moki Genesis | `0x47b5a7c2e4f07772696bbf8c8c32fe2b9eabd550` |
| Grand Arena Cards | `0x9e8ed4ff354bd11602255b3d8e1ed13a1bb26b4b` |
| Grand Arena Booster Box | `0x3a3ea46230688a20ee45ec851dc81f76371f1235` |

### Charts

Charts appear only where a time series says something a single number cannot:

- **Sale prices** for Moki Genesis and Booster Boxes. Each dot is one sale. The axis switches to a log scale when a rare-fur sale would otherwise flatten the rest.
- **RON in US dollars**, because every dollar figure on the site moves with it.

Grand Arena Cards deliberately have no sale-price chart: the collection mixes four rarities and hundreds of Champions, so one line would mislead. Floor per rarity is shown instead. There is no floor-price history yet because the marketplace does not expose one; see "Ideas for later".

## How a wallet is valued

Every item is valued at the cheapest current listing for a comparable item. It is an estimate of replacement cost, not a sale price.

- **Mokis** with a Spirit, Shadow, Gold or Rainbow fur use that fur's floor. Other Mokis and unhatched eggs use the collection floor.
- **1 of 1 Mokis** fall back to the collection floor, flagged as a minimum.
- **Cards** use the floor of their rarity (Basic, Rare, Epic, Legendary). Every card in the wallet is counted, but only the first 100 are listed.
- **Booster boxes** use the box floor.

## Project layout

```
app/
  page.tsx            Landing page
  market/             Market view, one collection at a time
  portfolio/          Wallet lookup and portfolio
  guide/  about/      Static content pages
  actions/offers.ts   Server action: best offer for one token
  globals.css         Theme tokens and the few shared component classes
components/
  layout/             Header, footer, navigation, theme toggle
  home/  market/  portfolio/
  shared/             Pieces used on more than one page
  ui/                 shadcn/ui primitives (Base UI)
lib/
  marketplace.ts      All data fetching
  collections.ts      The three collections and their addresses
  traits.ts           Fur and rarity tiers, colours, multipliers
  snapshot.ts         Dated fallback figures and supply breakdowns
  format.ts           Number, currency, address and time formatting
  types.ts            Shared types
docs/REVIEW.md        Review notes behind the redesign
```

## Built with

Next.js 16 (App Router, server components), React 19, TypeScript, Tailwind CSS 4, Base UI through shadcn/ui, Tabler Icons and Framer Motion. Fonts are Dela Gothic One and Zen Maru Gothic, self-hosted through Fontsource.

## Updating the snapshot

When supply numbers drift, open the three collection pages on Ronin Market, expand the Fur, Egg Type, Rarity and Card Type filters, and copy the counts into `lib/snapshot.ts`. Change `SNAPSHOT_DATE` in the same edit so the site shows the right date.

## Ideas for later

- Floor price history. This needs Mokidex to record the floor on a schedule (a cron job writing to a small database), because the marketplace API only reports the current floor.
- Per-Champion card floors, so card-heavy wallets are valued more closely.
- Ronin name (`.ron`) lookup in the wallet form.
- Browse and filter all listings inside Mokidex instead of linking out.

## Support

If Mokidex is useful to you, tips to `0x387aa341db18fc0b4e685ecbcbe0ad775f5c760b` on Ronin help keep it updated. Bugs and requests are welcome as GitHub issues or on [X](https://x.com/mxrkedz).

Moki, Moku and Grand Arena are trademarks of their respective owners.
