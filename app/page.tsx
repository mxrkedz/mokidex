import Link from 'next/link';
import { HeroCards } from '@/components/home/hero-cards';
import { MarketTable } from '@/components/home/market-table';
import { Freshness } from '@/components/shared/freshness';
import { Sparkle } from '@/components/shared/item-image';
import { WalletForm } from '@/components/shared/wallet-form';
import { getAllCollectionStats, getRonPrice } from '@/lib/marketplace';

export const revalidate = 60;

const STEPS = [
  {
    title: 'Adopt a Moki',
    body: 'A Moki is a tanuki from the 8,888-strong Genesis collection. Owning one lets you train it and send it into Grand Arena as an AI athlete.',
    href: '/market?c=moki',
    cta: 'See Moki prices',
  },
  {
    title: 'Collect cards',
    body: 'The best-performing Mokis become Champion cards. You collect those, plus Scheme cards, from packs, booster boxes or other players.',
    href: '/market?c=cards',
    cta: 'See card prices',
  },
  {
    title: 'Back your champions',
    body: 'Mokis play their matches on their own, around the clock. You earn from how the champions you hold perform over a season.',
    href: '/guide#grand-arena',
    cta: 'How Grand Arena works',
  },
];

export default async function HomePage() {
  const [stats, price] = await Promise.all([getAllCollectionStats(), getRonPrice()]);
  const live = Object.values(stats).every((entry) => entry.live);
  const asOf = stats.moki.asOf;

  return (
    <>
      <section className="relative overflow-hidden border-b-2 border-outline bg-arena text-white">
        <Sparkle className="pointer-events-none absolute -right-10 -top-12 w-56 text-white/10 md:w-80" />
        <div className="shell grid items-center gap-10 py-10 md:grid-cols-[1.05fr_1fr] md:py-16">
          <div className="relative">
            <h1 className="display text-[2.1rem] sm:text-5xl lg:text-[3.4rem]">
              Every Moki, card and booster box, priced in one place.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/90">
              Mokidex follows the three Moku collections on Ronin: what they
              cost right now, what just sold, and what a wallet is worth. There
              is nothing to connect. Paste an address and look.
            </p>
            <WalletForm className="mt-7 max-w-xl" />
            <p className="mt-4">
              <Link href="/market" className="font-bold underline decoration-2 underline-offset-4">
                Or browse the market first
              </Link>
            </p>
          </div>
          <HeroCards stats={stats} ronUsd={price.data.usd} />
        </div>
      </section>

      <section className="shell pt-14" aria-labelledby="market-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 id="market-heading" className="display text-3xl">
            The market right now
          </h2>
          <Freshness live={live} asOf={asOf} />
        </div>
        <MarketTable stats={stats} ronUsd={price.data.usd} />
      </section>

      <section className="shell pt-16" aria-labelledby="start-heading">
        <h2 id="start-heading" className="display text-3xl">
          New to Moku? It goes in this order.
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Moku is a game studio on the Ronin network. Its flagship, Grand Arena,
          is a fantasy sports game where the athletes are AI-controlled Mokis.
        </p>
        <ol className="mt-7 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="panel flex flex-col p-5">
              <span className="display grid size-10 place-items-center rounded-full border-2 border-outline bg-star text-lg text-[#16131f]">
                {index + 1}
              </span>
              <h3 className="mt-4 text-xl font-black">{step.title}</h3>
              <p className="mt-2 flex-1 text-muted-foreground">{step.body}</p>
              <p className="mt-4">
                <Link href={step.href} className="link">
                  {step.cta}
                </Link>
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-8">
          <Link href="/guide" className="btn btn-arena">
            Read the beginner guide
          </Link>
        </p>
      </section>
    </>
  );
}
