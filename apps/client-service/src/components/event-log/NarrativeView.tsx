'use client';

import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

type NarrativeState = 'idle' | 'investigating' | 'correct' | 'wrong';

interface NarrativeViewProps {
  state: NarrativeState;
  narrative?: string;
  successContent?: ReactNode;
  wrongMessage?: string;
  blogLink?: string;
  onTryAnother?: () => void;
}

export function NarrativeView({
  state,
  narrative,
  successContent,
  wrongMessage,
  blogLink,
  onTryAnother,
}: NarrativeViewProps) {
  if (state === 'idle') {
    return (
      <div className="rounded-lg border border-dashed p-5 text-center text-[13px] text-muted-foreground">
        Start an investigation scenario to see a summary of your findings here.
      </div>
    );
  }

  if (state === 'correct') {
    return (
      <div className="rounded-lg border border-green-300 bg-green-50 p-5 dark:border-green-800 dark:bg-green-950/30">
        <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-green-700 dark:text-green-400">
          You traced it.
        </div>
        <div className="mb-4 text-[14px] leading-relaxed text-green-800 dark:text-green-300">
          {successContent}
        </div>
        <div className="flex items-center gap-3">
          {blogLink && (
            <>
              <a
                href={blogLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] text-primary hover:underline"
              >
                Read the full story &rarr;
              </a>
              <span className="text-muted-foreground/30">|</span>
            </>
          )}
          {onTryAnother && (
            <Button
              variant="outline"
              size="sm"
              onClick={onTryAnother}
              className="text-[12px] border-green-300 text-green-700 hover:text-green-800 dark:border-green-800 dark:text-green-400"
            >
              Try another scenario
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (state === 'wrong') {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950/30">
        <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-amber-700 dark:text-amber-400">
          Not quite
        </div>
        <p className="text-[14px] leading-relaxed text-amber-800 dark:text-amber-300">
          {wrongMessage}
        </p>
      </div>
    );
  }

  // investigating state
  return (
    <div className="rounded-lg border bg-muted/30 p-5">
      <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        Investigation Narrative
      </div>
      <p className="text-[14px] leading-relaxed text-foreground/80">
        {narrative}
      </p>
      <p className="mt-3 text-[13px] italic text-muted-foreground">
        Click on the event you think is suspicious.
      </p>
    </div>
  );
}
