'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import type { Scenario } from '@/app/event-log/scenarios/types';

interface ScenarioPickerProps {
  scenarios: Scenario[];
  selected: Scenario;
  onSelect: (scenario: Scenario) => void;
  onStart: () => void;
  onNewCase: () => void;
  onStop: () => void;
  isInvestigating: boolean;
  isSeeding: boolean;
}

export function ScenarioPicker({
  scenarios,
  selected,
  onSelect,
  onStart,
  onNewCase,
  onStop,
  isInvestigating,
  isSeeding,
}: ScenarioPickerProps) {
  if (isInvestigating) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-4 py-3">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-wide text-primary">
            Investigating
          </span>
          <span className="ml-2 text-[14px] font-semibold">
            {selected.title}
          </span>
          <span className="ml-2 text-[13px] text-muted-foreground">
            — {selected.description.split('.')[0]}.
          </span>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onNewCase} className="text-[12px]">
            New Case
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onStop}
            className="text-[12px] text-destructive hover:text-destructive"
          >
            Stop
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-muted/30 p-5">
      <div className="mb-3 flex items-start justify-between">
        <span className="text-[12px] font-medium uppercase tracking-wide text-muted-foreground">
          Investigation Scenario
        </span>
        <Select
          value={selected.id}
          onValueChange={(id) => {
            const s = scenarios.find((s) => s.id === id);
            if (s) onSelect(s);
          }}
        >
          <SelectTrigger className="h-8 w-48 text-[12px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {scenarios.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="mb-3 text-[14px] leading-relaxed text-foreground/80">
        {selected.description}
      </p>

      {selected.blogLink && (
        <p className="mb-4 text-[13px] text-muted-foreground">
          This actually happened at my workplace.{' '}
          <a
            href={selected.blogLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            The full story is here &rarr;
          </a>
        </p>
      )}

      <Button onClick={onStart} disabled={isSeeding} className="text-[14px]">
        {isSeeding ? 'Seeding events...' : 'Start Investigating'}
      </Button>
    </div>
  );
}
