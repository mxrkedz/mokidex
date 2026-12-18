import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyButton } from '@/components/shared/copy-button';
import { COLLECTIONS, COLLECTION_KEYS } from '@/lib/collections';
import { formatDate } from '@/lib/format';
import { SITE } from '@/lib/site';
import { SNAPSHOT_DATE } from '@/lib/snapshot';

export const metadata: Metadata = {
  title: 'About and data sources',
  description:
    'What Mokidex is, where its numbers come from, how it estimates the value of a wallet, and what it does not do.',
};

export default function AboutPage() {
  return (
    <div className="shell pt-8">
      <article className="max-w-[44rem] space-y-10 text-[1.05rem]">
        <header>
          <h1 className="display text-4xl sm:text-5xl">About Mokidex</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Mokidex is a fan-made tracker for the Moku collections on Ronin. It
            is built by{' '}
            <a className="link" href={SITE.authorUrl} target="_blank" rel="noopener noreferrer">
              {SITE.author}
            </a>{' '}
            and is not affiliated with or endorsed by Moku or Sky Mavis.
          </p>
        </header>

        <section className="space-y-4" aria-labelledby="why">
          <h2 id="why" className="display text-2xl">Why it exists</h2>
          <p>
            Ronin Market lists thousands of collections. If you only care about
            Mokis and Grand Arena, you end up flipping between three collection
            pages and doing the maths yourself. Mokidex puts those three side
            by side and adds the one thing a marketplace does not tell you:
            what everything in a wallet adds up to.
          </p>
        </section>

        <section className="space-y-4" aria-labelledby="data">
          <h2 id="data" className="display text-2xl">Where the numbers come from</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Prices, listings, owners and activity</strong> come from
              Ronin Market, the same data its own pages show. Mokidex refreshes
              them about once a minute.
            </li>
            <li>
              <strong>The dollar value of RON</strong> comes from CoinGecko.
            </li>
            <li>
              <strong>Supply breakdowns</strong> (how many Mokis have each fur,
              how many cards exist per rarity) are a dated reading from Ronin
              Market. The current one is from {formatDate(SNAPSHOT_DATE)}.
            </li>
          </ul>
          <p>
            When Ronin Market cannot be reached, Mokidex shows the last
            snapshot and labels it as one. A yellow &quot;Snapshot&quot; badge
            means the figures are not live.
          </p>
          <div className="panel overflow-x-auto">
            <table className="w-full text-left text-base">
              <thead className="border-b-2 border-outline bg-secondary text-sm">
                <tr>
                  <th scope="col" className="px-4 py-3 font-black">Collection</th>
                  <th scope="col" className="px-4 py-3 font-black">Contract on Ronin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {COLLECTION_KEYS.map((key) => (
                  <tr key={key}>
                    <th scope="row" className="px-4 py-3 font-bold whitespace-nowrap">
                      <a className="link" href={COLLECTIONS[key].marketUrl} target="_blank" rel="noopener noreferrer">
                        {COLLECTIONS[key].name}
                      </a>
                    </th>
                    <td className="px-4 py-3 text-sm break-all">{COLLECTIONS[key].address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4" aria-labelledby="values">
          <h2 id="values" className="display text-2xl">How a wallet is valued</h2>
          <p>
            Every item is valued at the cheapest price a similar item is listed
            for right now. That is an estimate of what it would cost to buy the
            same thing today, not a promise of what it would sell for.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Mokis</strong> with a Spirit, Shadow, Gold or Rainbow fur
              use the floor price of that fur. All other Mokis, and unhatched
              eggs, use the collection floor.
            </li>
            <li>
              <strong>1 of 1 Mokis</strong> have nothing comparable for sale,
              so they are counted at the collection floor. Treat that as a
              minimum.
            </li>
            <li>
              <strong>Cards</strong> use the floor price of their rarity.
              Individual Champions can be worth far more than their rarity
              floor, so card-heavy wallets are likely undervalued.
            </li>
            <li>
              <strong>Booster boxes</strong> use the box floor.
            </li>
          </ul>
          <p>
            Wallets with thousands of cards are counted in full, but only the
            first 100 cards are listed individually.
          </p>
        </section>

        <section className="space-y-4" aria-labelledby="privacy">
          <h2 id="privacy" className="display text-2xl">What Mokidex does not do</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>It never asks you to connect a wallet, sign a message or enter a seed phrase.</li>
            <li>It cannot buy, sell or move anything. Trades happen on Ronin Market.</li>
            <li>
              It has no accounts. Wallets you have viewed, and any names you
              give them, are stored in your own browser and nowhere else.
            </li>
            <li>It does not give financial advice. Floor prices move, sometimes a lot.</li>
          </ul>
        </section>

        <section className="space-y-4" aria-labelledby="support">
          <h2 id="support" className="display text-2xl">Support and feedback</h2>
          <p>
            Found a wrong number or want a feature? Message{' '}
            <a className="link" href={SITE.authorUrl} target="_blank" rel="noopener noreferrer">
              {SITE.author} on X
            </a>{' '}
            or open an issue on{' '}
            <a className="link" href={SITE.repoUrl} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            . If Mokidex is useful to you, tips to the Ronin address below help
            keep it updated.
          </p>
          <p className="break-all rounded-xl border-2 border-outline bg-card p-3 text-sm">{SITE.supportAddress}</p>
          <CopyButton value={SITE.supportAddress} label="Copy tip address" />
        </section>

        <p>
          <Link href="/guide" className="btn btn-arena">
            New to Moku? Read the guide
          </Link>
        </p>
      </article>
    </div>
  );
}
