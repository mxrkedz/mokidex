import Link from 'next/link';
import { CopyButton } from '@/components/shared/copy-button';
import { shortAddress } from '@/lib/format';
import { NAV, OFFICIAL_LINKS, SITE } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t-2 border-outline bg-card pb-24 md:pb-0">
      <div className="shell grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm space-y-4">
          <p className="display text-2xl">Mokidex</p>
          <p className="text-muted-foreground">
            A fan-made tracker, built by{' '}
            <a className="link" href={SITE.authorUrl} target="_blank" rel="noopener noreferrer">
              {SITE.author}
            </a>
            . Not affiliated with or endorsed by Moku or Sky Mavis. Moki, Moku
            and Grand Arena belong to their owners.
          </p>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Tips keep the updates coming. Ronin address {shortAddress(SITE.supportAddress)}
            </p>
            <CopyButton value={SITE.supportAddress} label="Copy tip address" />
          </div>
        </div>

        <nav aria-label="Mokidex pages">
          <h2 className="mb-3 font-black">Mokidex</h2>
          <ul className="space-y-2">
            {[...NAV, { href: '/about', label: 'About and data sources' }].map((item) => (
              <li key={item.href}>
                <Link className="hover:underline" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a className="hover:underline" href={SITE.repoUrl} target="_blank" rel="noopener noreferrer">
                Source on GitHub
              </a>
            </li>
          </ul>
        </nav>

        <nav aria-label="Official Moku links">
          <h2 className="mb-3 font-black">Official Moku links</h2>
          <ul className="space-y-2">
            {OFFICIAL_LINKS.map((item) => (
              <li key={item.href}>
                <a className="hover:underline" href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
