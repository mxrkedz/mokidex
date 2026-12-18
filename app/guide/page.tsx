import type { Metadata } from 'next';
import Link from 'next/link';
import { formatDate, formatNumber } from '@/lib/format';
import { OFFICIAL_LINKS } from '@/lib/site';
import { CARD_RARITY_SUPPLY, CARD_TYPE_SUPPLY, SNAPSHOT_DATE } from '@/lib/snapshot';
import { CARD_MULTIPLIERS, CARD_RARITY_COLORS, FUR_COLORS, SPECIAL_FURS, isCardRarity } from '@/lib/traits';

export const metadata: Metadata = {
  title: 'Beginner guide to Moku, Mokis and Grand Arena',
  description:
    'What Moku is, what a Moki does, how Grand Arena works, and what the cards, rarities and currencies mean. Written for people who are new to all of it.',
};

const SECTIONS = [
  { id: 'moku', label: 'Moku in a minute' },
  { id: 'mokis', label: 'Mokis' },
  { id: 'grand-arena', label: 'Grand Arena' },
  { id: 'cards', label: 'Cards' },
  { id: 'seasons', label: 'Seasons' },
  { id: 'words', label: 'Words you will see' },
  { id: 'links', label: 'Links and sources' },
];

const STATS = [
  ['Speed', 'How fast a Moki moves on the ground and in the air.'],
  ['Strength', 'How fast it moves once it has powered up into Buff form.'],
  ['Defense', 'How fast it rides Wart, and how quickly it turns Buff.'],
  ['Dexterity', 'How fast it moves while carrying a Gacha Ball.'],
  ['Fortitude', 'How quickly it respawns and deposits Gacha Balls.'],
];

const GENERALISTS = [
  ['Forwards', 'Defense'],
  ['Anchors', 'Speed'],
  ['Centers', 'Dexterity'],
  ['Flankers', 'Fortitude'],
  ['Supports', 'Strength'],
];

const WORDS: [string, string][] = [
  ['Ronin', 'The blockchain all of this lives on. It was built for games, by Sky Mavis, the studio behind Axie Infinity.'],
  ['RON', 'Ronin\u2019s currency. Prices on Ronin Market, and on Mokidex, are in RON.'],
  ['Floor price', 'The cheapest price anything in a collection is listed for right now. It is the usual shorthand for what a collection costs.'],
  ['Fur', 'The trait that most affects a Moki\u2019s price. Spirit, Shadow, Gold and Rainbow are the premium furs.'],
  ['Champion', 'A Moki that has been picked to appear on Grand Arena cards. Its owner earns royalties when those cards are bought or traded.'],
  ['Scheme card', 'A strategy card. In Season 1 every lineup needed exactly one, and it rewarded a particular style of play.'],
  ['mXP', 'Moku XP. Season points you cannot trade. In Season 1 your share of the prize pool followed your share of mXP. It resets each season.'],
  ['Gems', 'Grand Arena\u2019s in-game currency for packs and contest entries. About 100 Gems to one US dollar.'],
  ['bRON', 'Bonded RON. A token backed one to one by RON that Grand Arena uses for packs, entry fees and gear.'],
];

const SOURCES = [
  ['Ronin: Grand Arena game page', 'https://www.roninchain.com/games/grand-arena'],
  ['Ronin blog: Grand Arena Preseason is live', 'https://blog.roninchain.com/p/mokus-grand-arena-preseason-is-live'],
  ['Ronin blog: Grand Arena Season 1 is live', 'https://blog.roninchain.com/p/grand-arena-season-1-is-live'],
  ['Ronin blog: Open your Grand Arena Booster Boxes', 'https://blog.roninchain.com/p/open-your-grand-arena-booster-boxes'],
  ['PlayToEarn: Moku rebuilds Grand Arena for Season 2', 'https://playtoearn.com/news/moku-rebuilds-grand-arena-for-season-2-with-tokenized-moki-shares'],
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 space-y-4">
      <h2 id={`${id}-heading`} className="display text-3xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function GuidePage() {
  return (
    <div className="shell pt-8">
      <header className="max-w-3xl">
        <h1 className="display text-4xl sm:text-5xl">A beginner guide to Moku</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Never heard of a Moki? Start here. Ten minutes of reading and the
          rest of this site will make sense.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
            {SECTIONS.map((section) => (
              <li key={section.id} className="shrink-0">
                <a
                  href={`#${section.id}`}
                  className="flex min-h-11 items-center whitespace-nowrap rounded-full border-2 border-outline bg-card px-4 font-bold hover:bg-secondary lg:min-h-10 lg:border-transparent lg:bg-transparent"
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="max-w-[44rem] space-y-14 text-[1.05rem]">
          <Section id="moku" title="Moku in a minute">
            <p>
              Moku is a game studio on the Ronin network. It started in 2021 as
              a community hub that helped Ronin players discover new games, and
              has since grown into a studio that makes its own.
            </p>
            <p>
              Its mascot is the Moki, a round, mischievous tanuki. Mokis show
              up across Moku&apos;s games, and 8,888 of them exist as
              collectibles you can own. Moku&apos;s biggest game is Grand
              Arena, where Mokis compete as athletes and people collect cards
              of the best ones.
            </p>
            <p className="panel p-4">
              <strong>Three things trade on the market</strong>, and Mokidex
              tracks all three: the Mokis themselves, the Grand Arena cards,
              and sealed booster boxes full of cards.
            </p>
          </Section>

          <Section id="mokis" title="Mokis">
            <p>
              The Moki Genesis collection has 8,888 Mokis. Each one is a unique
              mix of traits: fur, clothing, eyes, what it is holding and so on.
              A few hundred are still unhatched eggs.
            </p>
            <p>
              Owning a Moki is what lets you take part in Grand Arena as a
              trainer. You train it, pick its class, and it plays matches on
              its own. If your Moki performs well enough to become a Champion,
              it gets its own cards and you earn royalties from them.
            </p>
            <h3 className="pt-2 text-xl font-black">Why some Mokis cost more</h3>
            <p>
              Fur is the trait buyers look at first. Ten of the fourteen furs
              are everyday colours that trade near the floor price. Four are
              premium:
            </p>
            <ul className="flex flex-wrap gap-2">
              {SPECIAL_FURS.map((fur) => (
                <li
                  key={fur}
                  className="flex items-center gap-2 rounded-full border-2 border-outline bg-card px-3 py-1 font-bold"
                >
                  <span className="tier-dot" style={{ background: FUR_COLORS[fur] }} />
                  {fur}
                </li>
              ))}
            </ul>
            <p>
              There are also 27 one-of-a-kind Mokis, called 1 of 1s, that sit
              outside the fur system entirely.{' '}
              <Link className="link" href="/market?c=moki">
                See how many of each fur exist
              </Link>
              .
            </p>
          </Section>

          <Section id="grand-arena" title="Grand Arena">
            <p>
              Grand Arena is a fantasy sports game, except the athletes are not
              real people. They are Mokis, each controlled by its own AI. They
              play their matches automatically, all day and all night, with
              nobody holding a controller.
            </p>
            <p>
              Your part is the one a fantasy football manager plays: decide
              which athletes to back, then earn from how they actually perform.
            </p>

            <h3 className="pt-2 text-xl font-black">What a match looks like</h3>
            <p>
              The launch game mode is Moki Mayhem. Two teams of three Mokis are
              dropped into an arena, and three things are going on at once:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Gacha Balls.</strong> Balls appear around the arena.
                Carrying one back to base scores a point.
              </li>
              <li>
                <strong>Knockouts.</strong> A Moki that carries a ball to a
                Tori Gate turns into a Buff Moki and can knock opponents out.
                Each team has a limited number of respawns.
              </li>
              <li>
                <strong>Wart.</strong> A giant turtle. The teams play
                tug-of-war to pull him toward their side.
              </li>
            </ul>

            <h3 className="pt-2 text-xl font-black">The five stats</h3>
            <p>Training raises a Moki&apos;s stats, and each stat helps with a different job.</p>
            <dl className="panel divide-y divide-border">
              {STATS.map(([name, meaning]) => (
                <div key={name} className="grid gap-1 p-4 sm:grid-cols-[8rem_1fr]">
                  <dt className="font-black">{name}</dt>
                  <dd className="text-muted-foreground">{meaning}</dd>
                </div>
              ))}
            </dl>

            <h3 className="pt-2 text-xl font-black">The ten classes</h3>
            <p>
              A class gives stat bonuses and shapes how a Moki behaves in a
              match. Five are specialists that lead with one stat. Strikers
              lead with Dexterity and Sprinters with Speed, for example; the
              others are Grinders, Bruisers and Defenders.
            </p>
            <p>The other five are generalists, with bonuses to every stat but one:</p>
            <div className="panel overflow-hidden">
              <table className="w-full text-left">
                <thead className="border-b-2 border-outline bg-secondary text-sm">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-black">Generalist class</th>
                    <th scope="col" className="px-4 py-3 font-black">The one stat it skips</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {GENERALISTS.map(([name, skipped]) => (
                    <tr key={name}>
                      <th scope="row" className="px-4 py-3 font-bold">{name}</th>
                      <td className="px-4 py-3">{skipped}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="cards" title="Cards">
            <p>
              To enter Grand Arena contests you need cards, not a Moki. There
              are two main kinds:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Champion cards</strong> (the marketplace calls them
                Moki cards). Each one represents a Champion Moki. When that
                Moki does well in its matches, the card scores.
              </li>
              <li>
                <strong>Scheme cards.</strong> Strategy cards that reward a
                style of play, such as a team that wins by Gacha Balls.
              </li>
            </ul>

            <h3 className="pt-2 text-xl font-black">Rarity</h3>
            <p>
              The same Champion comes in four rarities. In Season 1 a rarer
              card multiplied the points its Champion earned:
            </p>
            <div className="panel overflow-hidden">
              <table className="w-full text-left">
                <thead className="border-b-2 border-outline bg-secondary text-sm">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-black">Rarity</th>
                    <th scope="col" className="px-4 py-3 text-right font-black">Score multiplier</th>
                    <th scope="col" className="px-4 py-3 text-right font-black">Cards in existence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {CARD_RARITY_SUPPLY.map((tier) =>
                    isCardRarity(tier.label) ? (
                      <tr key={tier.label}>
                        <th scope="row" className="px-4 py-3 font-bold">
                          <span className="flex items-center gap-2">
                            <span className="tier-dot" style={{ background: CARD_RARITY_COLORS[tier.label] }} />
                            {tier.label}
                          </span>
                        </th>
                        <td className="px-4 py-3 text-right font-bold">{CARD_MULTIPLIERS[tier.label]}</td>
                        <td className="px-4 py-3 text-right">{formatNumber(tier.count)}</td>
                      </tr>
                    ) : null
                  )}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted-foreground">
              Card counts read from Ronin Market on {formatDate(SNAPSHOT_DATE)}. Of all cards,{' '}
              {formatNumber(CARD_TYPE_SUPPLY[0].count)} are Champion cards and{' '}
              {formatNumber(CARD_TYPE_SUPPLY[1].count)} are Scheme cards.
            </p>

            <h3 className="pt-2 text-xl font-black">Where cards come from</h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Packs</strong> from the Grand Arena shop, five cards
                each. At the Season 1 launch a Standard Pack cost 300 Gems, a
                Scheme Pack 600 and a Lucky Pack 1,500.
              </li>
              <li>
                <strong>Booster boxes.</strong> A sealed box holds 30 Standard
                Packs, so 150 cards.{' '}
                <Link className="link" href="/market?c=boxes">
                  See box prices
                </Link>
                .
              </li>
              <li>
                <strong>Other players.</strong> Single cards trade on Ronin
                Market, many for less than one RON.{' '}
                <Link className="link" href="/market?c=cards">
                  See card prices
                </Link>
                .
              </li>
            </ul>
          </Section>

          <Section id="seasons" title="Seasons">
            <p>
              Grand Arena runs in seasons, and the rules have changed from one
              to the next. Here is how it has gone so far.
            </p>
            <ol className="space-y-4">
              <li className="panel p-4">
                <h3 className="text-lg font-black">Preseason, late 2025</h3>
                <p className="mt-1 text-muted-foreground">
                  Four weeks of training and Moki Mayhem for Moki owners. The
                  100 best-performing Mokis became the first Champions and got
                  their own cards.
                </p>
              </li>
              <li className="panel p-4">
                <h3 className="text-lg font-black">Season 1, February to May 2026</h3>
                <p className="mt-1 text-muted-foreground">
                  Daily fantasy contests with a guaranteed one million dollar
                  prize pool. You entered a lineup of four Champion cards and
                  one Scheme card. Everything you did earned mXP, and the prize
                  pool was split by each player&apos;s share of it.
                </p>
              </li>
              <li className="panel p-4">
                <h3 className="text-lg font-black">Season 2, from October 2026</h3>
                <p className="mt-1 text-muted-foreground">
                  Announced as a slower, hands-off format. Cards act as shares
                  in Champion Mokis, you build a portfolio instead of setting a
                  lineup every day, and rewards come from weekly pools. The
                  season was planned to run about four weeks.
                </p>
              </li>
            </ol>
            <p className="rounded-xl border-2 border-outline bg-star p-4 font-bold text-[#16131f]">
              Rules, prices and prize pools change. Before you spend anything,
              check what is live right now on Moku&apos;s own channels, linked
              below.
            </p>
          </Section>

          <Section id="words" title="Words you will see">
            <dl className="panel divide-y divide-border">
              {WORDS.map(([word, meaning]) => (
                <div key={word} className="grid gap-1 p-4 sm:grid-cols-[9rem_1fr]">
                  <dt className="font-black">{word}</dt>
                  <dd className="text-muted-foreground">{meaning}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="links" title="Links and sources">
            <p>The official places to play, ask questions and follow news:</p>
            <ul className="flex flex-wrap gap-3">
              {OFFICIAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a className="btn btn-sm" href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="pt-4">
              This guide was put together from the sources below and last
              checked on {formatDate(SNAPSHOT_DATE)}. Mokidex is a fan project,
              so treat Moku&apos;s own pages as the final word.
            </p>
            <ul className="list-disc space-y-1 pl-6">
              {SOURCES.map(([label, href]) => (
                <li key={href}>
                  <a className="link" href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        </article>
      </div>
    </div>
  );
}
