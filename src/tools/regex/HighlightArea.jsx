import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { segments } from './lib/regex.js';

const TYPE = 'whitespace-pre-wrap p-3 font-mono text-data-md [overflow-wrap:anywhere]';

export function HighlightArea({ value, onChange, matches, className, ...props }) {
  const runs = useMemo(() => segments(value, matches), [value, matches]);

  return (
    <div
      className={cn(
        'rt-field grid max-h-[26rem] overflow-auto',
        className
      )}
    >
      <div
        aria-hidden="true"
        data-highlight=""
        className={cn(
          TYPE,
          'pointer-events-none col-start-1 row-start-1 text-transparent [@media(pointer:coarse)]:text-[16px]'
        )}
      >
        {runs.map((run, index) =>
          run.match === null ? (
            <React.Fragment key={index}>{run.text}</React.Fragment>
          ) : (
            <span
              key={index}
              data-match={run.match}
              className={cn('rounded-[2px]', run.match % 2 === 0 ? 'bg-primary/20' : 'bg-primary/40')}
            >
              {run.text}
            </span>
          )
        )}{' '}
      </div>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        className={cn(
          TYPE,
          'col-start-1 row-start-1 min-h-36 min-w-0 resize-none overflow-hidden bg-transparent outline-none'
        )}
        {...props}
      />
    </div>
  );
}
