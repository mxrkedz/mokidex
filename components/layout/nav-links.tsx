'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconBook2,
  IconBuildingStore,
  IconHome,
  IconWallet,
} from '@tabler/icons-react';
import { NAV } from '@/lib/site';
import { cn } from '@/lib/utils';

const ICONS = {
  '/': IconHome,
  '/market': IconBuildingStore,
  '/portfolio': IconWallet,
  '/guide': IconBook2,
} as const;

function useActive() {
  const pathname = usePathname();
  return (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);
}

/** Desktop: text links in the header. */
export function HeaderNav() {
  const isActive = useActive();
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
      {NAV.filter((item) => item.href !== '/').map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? 'page' : undefined}
          className={cn(
            'rounded-full px-4 py-2 font-bold transition-colors',
            isActive(item.href)
              ? 'bg-foreground text-background'
              : 'hover:bg-secondary'
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** Phones: a tab bar within thumb reach. */
export function MobileTabBar() {
  const isActive = useActive();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-outline bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-4">
        {NAV.map((item) => {
          const Icon = ICONS[item.href];
          const active = isActive(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-bold',
                  active ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                <span
                  className={cn(
                    'grid h-7 w-12 place-items-center rounded-full',
                    active && 'bg-secondary'
                  )}
                >
                  <Icon className="size-5" stroke={2.2} />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
