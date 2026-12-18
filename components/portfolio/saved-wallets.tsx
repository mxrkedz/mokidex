'use client';

import * as React from 'react';
import Link from 'next/link';
import { normalizeAddress, shortAddress } from '@/lib/format';

const KEY = 'mokidex-wallets';
const MAX = 5;

export interface SavedWallet {
  address: string;
  label: string;
}

export function readWallets(): SavedWallet[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]') as SavedWallet[];
    const wallets = Array.isArray(saved) ? saved.filter((w) => normalizeAddress(w.address)) : [];
    // Bring over the single wallet that earlier versions of Mokidex stored.
    const legacy = normalizeAddress(localStorage.getItem('userWalletAddress') ?? '');
    if (legacy && !wallets.some((wallet) => wallet.address === legacy)) {
      wallets.push({ address: legacy, label: localStorage.getItem('userPortfolioName') ?? '' });
    }
    return wallets;
  } catch {
    return [];
  }
}

export function rememberWallet(address: string, label?: string) {
  try {
    const wallets = readWallets();
    const existing = wallets.find((wallet) => wallet.address === address);
    const next: SavedWallet = { address, label: label ?? existing?.label ?? '' };
    const rest = wallets.filter((wallet) => wallet.address !== address);
    localStorage.setItem(KEY, JSON.stringify([next, ...rest].slice(0, MAX)));
    localStorage.removeItem('userWalletAddress');
    localStorage.removeItem('userPortfolioName');
    return next;
  } catch {
    return { address, label: label ?? '' };
  }
}

function forgetWallet(address: string) {
  try {
    const rest = readWallets().filter((wallet) => wallet.address !== address);
    localStorage.setItem(KEY, JSON.stringify(rest));
    localStorage.removeItem('userWalletAddress');
    localStorage.removeItem('userPortfolioName');
    return rest;
  } catch {
    return [];
  }
}

/** Wallets viewed before on this device. Stored in the browser only. */
export function SavedWallets() {
  const [wallets, setWallets] = React.useState<SavedWallet[]>([]);

  React.useEffect(() => {
    setWallets(readWallets());
  }, []);

  if (wallets.length === 0) return null;

  return (
    <section aria-labelledby="saved-heading" className="mt-10">
      <h2 id="saved-heading" className="text-lg font-black">
        Wallets you viewed on this device
      </h2>
      <ul className="mt-3 space-y-2">
        {wallets.map((wallet) => (
          <li key={wallet.address} className="panel flex items-center gap-3 p-3">
            <Link href={`/portfolio?address=${wallet.address}`} className="min-w-0 flex-1 hover:underline">
              <span className="block truncate font-bold">
                {wallet.label || shortAddress(wallet.address)}
              </span>
              {wallet.label ? (
                <span className="text-sm text-muted-foreground">{shortAddress(wallet.address)}</span>
              ) : null}
            </Link>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setWallets(forgetWallet(wallet.address))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
