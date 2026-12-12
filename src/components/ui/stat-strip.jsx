import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * A ruled row of headline figures: the three or four values a result is
 * usually read for, set large in mono above the full table.
 *
 * It is a description list, so a screen reader hears "Usable hosts, 1,022"
 * rather than two unrelated strings. The row closes with the ink rule that
 * heads every section on the index.
 */
export function StatStrip({ className, compact = false, children, ...props }) {
  return (
    <dl
      data-compact={compact ? '' : undefined}
      className={cn(
        'group grid gap-x-8 border-b border-on-surface',
        compact
          ? 'grid-cols-[repeat(auto-fit,minmax(min(100%,170px),1fr))]'
          : 'grid-cols-1 min-[620px]:grid-cols-2 min-[1170px]:grid-cols-4',
        className
      )}
      {...props}
    >
      {children}
    </dl>
  );
}

export function Stat({ label, value, accent = false, className }) {
  return (
    <div className={cn('@container/stat flex min-w-0 flex-col gap-1 py-4', className)}>
      <dt className="text-body-sm text-on-surface-faint">{label}</dt>
      <dd
        className={cn(
          'min-w-0 [overflow-wrap:anywhere] font-mono text-data-lg @min-[240px]/stat:group-[:not([data-compact])]:text-headline-md',
          accent ? 'text-primary-text' : 'text-on-surface'
        )}
      >
        {value}
      </dd>
    </div>
  );
}
