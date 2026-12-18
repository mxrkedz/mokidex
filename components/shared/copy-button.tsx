'use client';

import * as React from 'react';
import { IconCheck, IconCopy } from '@tabler/icons-react';

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = React.useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button type="button" onClick={copy} className="btn btn-sm" aria-live="polite">
      {copied ? <IconCheck className="size-4" /> : <IconCopy className="size-4" />}
      {copied ? 'Copied' : label}
    </button>
  );
}
