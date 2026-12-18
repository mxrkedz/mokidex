'use client';

import * as React from 'react';

export interface ChartPoint {
  /** Unix milliseconds. */
  t: number;
  v: number;
  label?: string;
}

const HEIGHT = 220;
const BASE_PAD = { top: 12, right: 12, bottom: 26 };

/**
 * A small time chart: a line for continuous prices, dots for individual sales.
 * One series, one axis. Hover, touch or arrow keys read out the nearest point.
 */
export function TimeChart({
  points,
  domain,
  kind,
  color,
  formatValue,
  formatAxis = formatValue,
  describe,
  shortRange,
  log = false,
}: {
  points: ChartPoint[];
  domain: [number, number];
  kind: 'line' | 'dots';
  color: string;
  formatValue: (value: number) => string;
  /** Shorter format for axis labels. Defaults to `formatValue`. */
  formatAxis?: (value: number) => string;
  /** Log scale, for prices that span orders of magnitude. Values must be > 0. */
  log?: boolean;
  /** Accessible name, e.g. "RON price in US dollars, last 7 days". */
  describe: string;
  /** True for ranges of a day or less, where the axis shows clock times. */
  shortRange: boolean;
}) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  const [active, setActive] = React.useState<number | null>(null);

  React.useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => setActive(null), [points, domain]);

  // Work in log space when asked, so one scale function serves both modes.
  const scale = (v: number) => (log ? Math.log10(v) : v);
  const unscale = (s: number) => (log ? 10 ** s : s);
  const scaled = points.map((point) => scale(point.v));
  let lo = Math.min(...scaled);
  let hi = Math.max(...scaled);
  if (lo === hi) {
    const nudge = log ? 0.02 : Math.abs(lo) * 0.05 || 1;
    lo -= nudge;
    hi += nudge;
  }
  const margin = (hi - lo) * 0.1;
  lo = log ? lo - margin : Math.max(0, lo - margin);
  hi += margin;

  const ticks = [hi - margin, (lo + hi) / 2, lo + margin].map(unscale);
  // The left gutter grows to fit the longest axis label.
  const longest = Math.max(...ticks.map((tick) => formatAxis(tick).length));
  const PAD = { ...BASE_PAD, left: Math.max(44, longest * 7 + 14) };
  const innerW = Math.max(0, width - PAD.left - PAD.right);
  const innerH = HEIGHT - PAD.top - PAD.bottom;

  const x = (t: number) => PAD.left + ((t - domain[0]) / (domain[1] - domain[0])) * innerW;
  const y = (v: number) => PAD.top + (1 - (scale(v) - lo) / (hi - lo)) * innerH;

  const nearest = (clientX: number) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect || points.length === 0) return null;
    const px = clientX - rect.left;
    let best = 0;
    let bestDistance = Infinity;
    points.forEach((point, index) => {
      const distance = Math.abs(x(point.t) - px);
      if (distance < bestDistance) {
        best = index;
        bestDistance = distance;
      }
    });
    return best;
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (points.length === 0) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const step = event.key === 'ArrowLeft' ? -1 : 1;
      setActive((current) =>
        Math.min(points.length - 1, Math.max(0, (current ?? points.length - 1) + step))
      );
    } else if (event.key === 'Escape') {
      setActive(null);
    }
  };

  const formatTime = (t: number, long = false) => {
    const date = new Date(t);
    const day = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    if (long) return `${day}, ${time}`;
    return shortRange ? time : day;
  };

  const point = active === null ? null : points[active];
  const ready = width > 0 && points.length > 0;

  return (
    <div
      ref={wrapRef}
      role="group"
      aria-label={`${describe}. Use the left and right arrow keys to read values.`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onBlur={() => setActive(null)}
      className="relative touch-pan-y select-none rounded-lg"
      style={{ height: HEIGHT }}
    >
      {ready ? (
        <svg
          width={width}
          height={HEIGHT}
          aria-hidden="true"
          onPointerMove={(event) => setActive(nearest(event.clientX))}
          onPointerDown={(event) => setActive(nearest(event.clientX))}
          onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={width - PAD.right}
                y1={y(tick)}
                y2={y(tick)}
                stroke="var(--border)"
                strokeDasharray="3 4"
              />
              <text
                x={PAD.left - 8}
                y={y(tick)}
                dy="0.32em"
                textAnchor="end"
                fontSize="12"
                fill="var(--muted-foreground)"
              >
                {formatAxis(tick)}
              </text>
            </g>
          ))}
          <text x={PAD.left} y={HEIGHT - 6} fontSize="12" fill="var(--muted-foreground)">
            {formatTime(domain[0])}
          </text>
          <text
            x={width - PAD.right}
            y={HEIGHT - 6}
            textAnchor="end"
            fontSize="12"
            fill="var(--muted-foreground)"
          >
            Now
          </text>

          {point ? (
            <line
              x1={x(point.t)}
              x2={x(point.t)}
              y1={PAD.top}
              y2={PAD.top + innerH}
              stroke="var(--foreground)"
              strokeWidth="1"
            />
          ) : null}

          {kind === 'line' ? (
            <>
              <path
                d={points
                  .map((p, index) => `${index ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`)
                  .join('')}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle
                cx={x(points[points.length - 1].t)}
                cy={y(points[points.length - 1].v)}
                r="5"
                fill={color}
                stroke="var(--card)"
                strokeWidth="2"
              />
            </>
          ) : (
            points.map((p, index) => (
              <circle
                key={`${p.t}-${index}`}
                cx={x(p.t)}
                cy={y(p.v)}
                r="5"
                fill={color}
                stroke="var(--card)"
                strokeWidth="2"
              />
            ))
          )}

          {point ? (
            <circle
              cx={x(point.t)}
              cy={y(point.v)}
              r="7"
              fill={color}
              stroke="var(--outline)"
              strokeWidth="2"
            />
          ) : null}
          {/* Hit area: the whole plot, so the pointer only has to be closest. */}
          <rect x={PAD.left} y={0} width={innerW} height={HEIGHT} fill="transparent" />
        </svg>
      ) : null}

      {ready && point ? (
        <div
          className="pointer-events-none absolute top-0 z-10 w-max max-w-48 rounded-xl border-2 border-outline bg-card px-3 py-2 text-sm shadow-[0_3px_0_0_var(--outline)]"
          style={{
            left: Math.min(Math.max(x(point.t) - 72, 0), Math.max(0, width - 192)),
          }}
        >
          <p className="text-base font-black">{formatValue(point.v)}</p>
          {point.label ? <p className="truncate font-bold">{point.label}</p> : null}
          <p className="text-muted-foreground">{formatTime(point.t, true)}</p>
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {point
          ? `${formatValue(point.v)}${point.label ? `, ${point.label}` : ''}, ${formatTime(point.t, true)}`
          : ''}
      </p>
    </div>
  );
}
