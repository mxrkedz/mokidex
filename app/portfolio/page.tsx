import type { Metadata } from 'next';
import Link from 'next/link';
import { PortfolioView } from '@/components/portfolio/portfolio-view';
import { SavedWallets } from '@/components/portfolio/saved-wallets';
import { WalletForm } from '@/components/shared/wallet-form';
import { normalizeAddress, shortAddress } from '@/lib/format';
import { getPortfolio } from '@/lib/marketplace';

export const metadata: Metadata = {
  title: 'Portfolio',
  description:
    'Paste a Ronin address to see the Mokis, Grand Arena cards and booster boxes it holds, valued at current floor prices.',
};

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ address?: string }>;
}) {
  const { address: raw } = await searchParams;

  if (!raw) {
    return (
      <div className="shell max-w-3xl pt-10">
        <h1 className="display text-4xl">What is a wallet worth?</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Paste any Ronin address to see its Mokis, Grand Arena cards and
          booster boxes, each valued at today&apos;s floor price.
        </p>
        <WalletForm className="mt-7" />
        <ul className="mt-6 space-y-2 text-muted-foreground">
          <li>
            <strong className="text-foreground">Read-only.</strong> Mokidex
            never asks you to connect a wallet or sign anything.
          </li>
          <li>
            <strong className="text-foreground">Shareable.</strong> The address
            goes in the page link, so you can bookmark or send it.
          </li>
          <li>
            <strong className="text-foreground">Any wallet.</strong> Yours, a
            friend&apos;s, or a top collector&apos;s. Wallet contents are public on Ronin.
          </li>
        </ul>
        <SavedWallets />
      </div>
    );
  }

  const address = normalizeAddress(raw);
  if (!address) {
    return (
      <div className="shell max-w-3xl pt-10">
        <h1 className="display text-4xl">That address does not look right</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          A Ronin address starts with 0x or ronin: followed by 40 letters and
          numbers. Paste it again below.
        </p>
        <WalletForm className="mt-7" defaultValue={raw} />
      </div>
    );
  }

  const portfolio = await getPortfolio(address);
  if (!portfolio) {
    return (
      <div className="shell max-w-3xl pt-10">
        <h1 className="display text-4xl">Ronin Market is not answering</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Mokidex could not load {shortAddress(address)} because the
          marketplace did not respond. Nothing is wrong with the address.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/portfolio?address=${address}`} className="btn btn-star" prefetch={false}>
            Try again
          </Link>
          <Link href="/market" className="btn">
            Browse the market instead
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="shell pt-8">
      <PortfolioView portfolio={portfolio} />
    </div>
  );
}
