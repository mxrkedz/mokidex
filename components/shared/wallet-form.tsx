'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { IconSearch } from '@tabler/icons-react';
import { normalizeAddress } from '@/lib/format';
import { cn } from '@/lib/utils';

/**
 * Paste an address, land on its portfolio. Nothing is connected or signed:
 * the address just becomes part of the URL.
 */
export function WalletForm({
  defaultValue = '',
  className,
  buttonClassName = 'btn-star',
}: {
  defaultValue?: string;
  className?: string;
  buttonClassName?: string;
}) {
  const router = useRouter();
  const id = React.useId();
  const [value, setValue] = React.useState(defaultValue);
  const [error, setError] = React.useState('');
  const [pending, startTransition] = React.useTransition();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const address = normalizeAddress(value);
    if (!address) {
      setError(
        value.trim().endsWith('.ron')
          ? 'Ronin names (.ron) are not supported yet. Paste the address that starts with 0x or ronin:'
          : 'That is not a Ronin address. It should start with 0x or ronin: and be 42 characters long.'
      );
      return;
    }
    setError('');
    startTransition(() => router.push(`/portfolio?address=${address}`));
  };

  return (
    <form onSubmit={submit} className={cn('w-full', className)} noValidate>
      <label htmlFor={id} className="sr-only">
        Ronin wallet address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={id}
          className="field sm:flex-1"
          placeholder="Paste a Ronin address (0x… or ronin:…)"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          inputMode="text"
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <button type="submit" className={cn('btn', buttonClassName)} disabled={pending}>
          <IconSearch className="size-4" stroke={3} />
          {pending ? 'Loading wallet' : 'View portfolio'}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 rounded-xl border-2 border-outline bg-card px-3 py-2 text-sm font-bold text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  );
}
