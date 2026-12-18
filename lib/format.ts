const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 2,
});
const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export function formatNumber(value: number) {
  return whole.format(value);
}

export function formatCompact(value: number) {
  return compact.format(value);
}

/** RON amounts: cents for small prices, whole numbers once they get big. */
export function formatRon(value: number) {
  if (!Number.isFinite(value)) return '0';
  const digits = value >= 10_000 ? 0 : 2;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatUsd(value: number) {
  if (!Number.isFinite(value)) return '$0';
  const digits = value >= 1000 ? 0 : 2;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatPercent(part: number, total: number, digits = 1) {
  if (!total) return '0%';
  return `${((part / total) * 100).toFixed(digits)}%`;
}

export function shortAddress(address: string) {
  if (address.length < 12) return address;
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function plural(count: number, [one, many]: [string, string]) {
  return `${formatNumber(count)} ${count === 1 ? one : many}`;
}

/**
 * Accepts `0x…` or `ronin:…` and returns a lowercase `0x` address,
 * or null when the input is not a Ronin address.
 */
export function normalizeAddress(input: string): string | null {
  const trimmed = input.trim().toLowerCase().replace(/^ronin:/, '0x');
  return /^0x[0-9a-f]{40}$/.test(trimmed) ? trimmed : null;
}

export function timeAgo(unixSeconds: number, now = Date.now()) {
  const seconds = Math.max(0, Math.floor(now / 1000 - unixSeconds));
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(unixSeconds * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
