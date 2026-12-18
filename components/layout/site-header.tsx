import Image from 'next/image';
import Link from 'next/link';
import { getRonPrice } from '@/lib/marketplace';
import { HeaderNav } from './nav-links';
import { ThemeToggle } from './theme-toggle';

export async function SiteHeader() {
  const price = await getRonPrice();
  const change = price.data.change24h;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-outline bg-background">
      <div className="shell flex h-16 items-center gap-3">
        <Link href="/" className="flex items-center gap-2" aria-label="Mokidex home">
          <Image src="/mokidex-logo.png" alt="" width={40} height={40} priority />
          <span className="display text-xl">Mokidex</span>
        </Link>

        <div className="ml-4 flex-1">
          <HeaderNav />
        </div>

        <p
          className="flex items-center gap-2 rounded-full border-2 border-outline bg-card px-3 py-1.5 text-sm font-bold"
          title={price.live ? 'RON price from CoinGecko' : 'Last known RON price. The live price is unavailable.'}
        >
          <Image src="/Ronin_Mark_Blue.svg" alt="" width={18} height={18} />
          <span className="sr-only">RON price</span>
          <span>${price.data.usd.toFixed(4)}</span>
          {price.live && change !== 0 && (
            <span className={change > 0 ? 'text-leaf' : 'text-destructive'}>
              {change > 0 ? '+' : ''}
              {change.toFixed(1)}%
            </span>
          )}
        </p>
        <ThemeToggle />
      </div>
    </header>
  );
}
