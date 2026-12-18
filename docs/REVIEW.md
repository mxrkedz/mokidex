# Review notes

A review of Mokidex as it stood at commit `6af91cc`, and what the redesign changed in response.

## What was good

- **Read-only by design.** No wallet connection; you paste an address. For a crypto tool that is the right call, and the redesign keeps it and says so on the page.
- **Server-side data fetching.** Marketplace calls ran in server actions, so nothing about the API was exposed to the browser.
- **Fur-aware valuation.** Valuing a Gold Moki at the Gold floor instead of the collection floor is smarter than most trackers.
- **Best-offer lookup** on each item, comparing trait offers with direct offers.
- **Loading and empty states** were thought about nearly everywhere.
- **Sensible stack**: current Next.js, React, Tailwind and shadcn/ui, organised by feature.
- **A clear "not affiliated" notice.**

## What needed work

### It looked like a template
- Default shadcn neutral greys with a stock blue. Nothing said "Moku".
- Three fonts loaded (Noto Sans, Geist, Geist Mono) and no clear type hierarchy.
- 10px uppercase labels throughout, hard to read on a phone.
- An app-style sidebar and no landing page, so a newcomer landed on a dashboard with no explanation of what a Moki is.

### It was fragile
- If the marketplace API failed, the dashboard crashed (`stats.volume.toLocaleString()` on `undefined`).
- If CoinGecko failed, every dollar value silently became $0.
- `any` types with ESLint switched off in three files.
- Requests imitate a browser to reach an undocumented API. Still true, but now isolated in one file with an escape hatch.

### It was slow to first paint
- Both pages were entirely client components that fetched in `useEffect`, so every visit started with skeletons and search engines saw nothing.

### Data and correctness
- Only two of the three Moku collections were covered. **Grand Arena Cards**, by far the largest (about 956,000 cards), was missing. Types such as `Scheme` and `Promo` and an unused "add card" modal showed it had been planned.
- "Common" fur lumped together ten different furs, about 320 unhatched eggs and the 27 1 of 1s.
- Card rarities in the code (Common, Rare, Epic...) did not match the real ones (Basic, Rare, Epic, Legendary).
- Activity times were formatted on the server, so they showed the server's time zone and went stale in the cache.
- Wallet addresses were not validated, and `ronin:` addresses were not accepted.
- The wallet lived in `localStorage` only, so a portfolio could not be linked or shared.

### Usability and accessibility
- Scrollbars were hidden globally.
- The page was a fixed-height shell with inner scrolling, which fights mobile browsers.
- The theme reset on every navigation and had to be passed into each dialog by hand.
- The nav had a "More Comming Soon" item that went nowhere, and the portfolio link used a close icon.

### Housekeeping
- About 700 lines of scaffold and mock data shipped unused (`component-example.tsx`, `example.tsx`, mock history, fake assets).
- Colour maps for rarities were defined four times with different values.
- The GraphQL helper was copied into three files.
- `next/image` accepted any remote host, which makes the image optimiser an open proxy.
- The logo was a 476 KB SVG wrapping a PNG.
- The README was one paragraph (and called the Moki a panda; it is a tanuki).

## What changed

| Area | Before | After |
| --- | --- | --- |
| Pages | Dashboard, Mokullection | Home, Market, Portfolio, Guide, About, plus 404, error and loading states |
| Navigation | Collapsing sidebar, dropdown on mobile | Top bar on desktop, bottom tab bar on phones |
| Rendering | Client components, fetch on mount | Server components with timed revalidation; the market page refreshes itself every minute |
| Collections | Moki Genesis, Booster Box | Those two plus Grand Arena Cards |
| Charts | None (unused mock data) | Sale-price dots and RON/USD line with 24h, 7d, 30d ranges |
| Failure mode | Crash or $0 | Dated snapshot with a visible "Snapshot" badge; per-section messages |
| Portfolio | `localStorage` only | `/portfolio?address=…`, shareable; saved wallets and names kept in the browser |
| Trait data | Fur only | Every trait, with how common it is |
| Theme | Per-page state | One toggle, remembered, follows the system by default |
| Data code | Three copies | `lib/marketplace.ts` |
| Types | `any` | Fully typed, ESLint and `tsc` clean |

### Visual direction

The look is taken from Moku's own art rather than a UI kit:

- **Arena blue** `#2a6bf2`, from the Grand Arena crest.
- **Moki orange** `#ff8a1f`, **leaf green** `#23b866`, **star gold** `#ffc91f`.
- **Ink** `#16131f` outlines on everything, like the line around every Moki.
- **Dela Gothic One** for headings (chunky, like the Grand Arena wordmark) and **Zen Maru Gothic** for text. Both are Japanese faces, a nod to the tanuki.
- Buttons press down like game buttons. The home page deals three "cards", one per collection, each showing its live floor.

## Check after deploying

These could not be exercised against the real marketplace API from the development sandbox, which blocks that host. They were tested against a local stand-in that returns the same shapes.

1. **Grand Arena Cards queries.** They reuse the query the project already ran for Mokis, with the cards contract and a `Rarity` filter. Confirm the card rarity floors and the per-rarity counts on a wallet that holds cards.
2. **`traitDistribution`** on tokens, used for "x% have this" in the item dialog.
3. **Sales history size.** The chart asks for 100 sales and falls back to 40 if the API refuses.
4. **Collection logos** load from `cdn.roninchain.com`. If one fails, a star placeholder shows instead.

## Not done

- Floor-price history. The API only reports the current floor, so this needs a scheduled job and a database.
- Per-Champion card floors. Cards are valued by rarity only.
- Ronin name (`.ron`) lookup.
- Automated tests.
