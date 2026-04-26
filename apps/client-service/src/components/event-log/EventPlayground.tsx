'use client';

import { useState, useCallback } from 'react';
import { ScenarioPicker } from './ScenarioPicker';
import { EventFilters } from './EventFilters';
import { EventTable } from './EventTable';
import { NarrativeView } from './NarrativeView';
import { scenarios, defaultScenario } from '@/app/event-log/scenarios/registry';
import type { Scenario, GeneratedScenario } from '@/app/event-log/scenarios/types';
import { seedEvents, type EventLogEvent, type EventFilters as Filters } from '@/lib/api';

type PlaygroundState = 'idle' | 'seeding' | 'investigating' | 'solved' | 'wrong';

export function EventPlayground() {
  const [selected, setSelected] = useState<Scenario>(defaultScenario);
  const [playgroundState, setPlaygroundState] = useState<PlaygroundState>('idle');
  const [filters, setFilters] = useState<Filters>({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [generated, setGenerated] = useState<GeneratedScenario | null>(null);
  const [sessionService, setSessionService] = useState<string | null>(null);
  const [accusedEvent, setAccusedEvent] = useState<EventLogEvent | null>(null);
  const [currentEvents, setCurrentEvents] = useState<EventLogEvent[]>([]);

  const isInvestigating = playgroundState === 'investigating' ||
    playgroundState === 'solved' ||
    playgroundState === 'wrong';

  const handleStart = useCallback(async () => {
    setPlaygroundState('seeding');

    const result = selected.generateEvents();

    const seedResult = await seedEvents(selected.id, result.events);
    if (!seedResult.success || !seedResult.service) {
      setPlaygroundState('idle');
      return;
    }

    const service = seedResult.service;
    setGenerated(result);
    setSessionService(service);
    setFilters({ service });
    setRefreshKey((k) => k + 1);
    setAccusedEvent(null);
    setPlaygroundState('investigating');
  }, [selected]);

  const handleNewCase = useCallback(() => {
    setGenerated(null);
    setSessionService(null);
    setAccusedEvent(null);
    handleStart();
  }, [handleStart]);

  const handleStop = useCallback(() => {
    setPlaygroundState('idle');
    setGenerated(null);
    setSessionService(null);
    setAccusedEvent(null);
    setFilters({});
    setRefreshKey((k) => k + 1);
  }, []);

  const handleFiltersChange = useCallback(
    (next: Filters) => {
      if (sessionService) {
        next.service = sessionService;
      }
      setFilters(next);
      if (playgroundState === 'wrong') {
        setPlaygroundState('investigating');
      }
    },
    [sessionService, playgroundState]
  );

  const handleRowClick = useCallback(
    (event: EventLogEvent) => {
      if (!generated || playgroundState === 'solved') return;

      setAccusedEvent(event);
      if (generated.isSuspicious(event)) {
        setPlaygroundState('solved');
      } else {
        setPlaygroundState('wrong');
      }
    },
    [generated, playgroundState]
  );

  const handleTryAnother = useCallback(() => {
    const currentIndex = scenarios.findIndex((s) => s.id === selected.id);
    const nextIndex = (currentIndex + 1) % scenarios.length;
    setSelected(scenarios[nextIndex]);
    setPlaygroundState('idle');
    setGenerated(null);
    setSessionService(null);
    setAccusedEvent(null);
    setFilters({});
    setRefreshKey((k) => k + 1);
  }, [selected]);

  const narrativeText = generated?.narrativeTemplate(currentEvents) ?? '';

  return (
    <section className="w-full space-y-4">
      <ScenarioPicker
        scenarios={scenarios}
        selected={selected}
        onSelect={setSelected}
        onStart={handleStart}
        onNewCase={handleNewCase}
        onStop={handleStop}
        isInvestigating={isInvestigating}
        isSeeding={playgroundState === 'seeding'}
      />

      <div className="rounded-lg border bg-muted/30 overflow-hidden">
        <div className="border-b bg-muted/50 px-4 py-3.5">
          <span className="text-[12px] font-medium text-muted-foreground tracking-wide">
            Event Feed
          </span>
          <p className="mt-1 text-[13px] text-muted-foreground leading-relaxed">
            {isInvestigating
              ? 'Showing scenario events. Use the filters to narrow down and investigate.'
              : 'Live events from all services running on this platform. Pick a scenario above to start investigating.'}
          </p>
        </div>
        <div className="p-4 space-y-4">
          <EventFilters
            filters={filters}
            onChange={handleFiltersChange}
            serviceLocked={!!sessionService}
          />
          <EventTable
            filters={filters}
            refreshKey={refreshKey}
            onRowClick={isInvestigating ? handleRowClick : undefined}
            clickableRows={isInvestigating && playgroundState !== 'solved'}
            onEventsLoaded={setCurrentEvents}
          />
        </div>
      </div>

      <NarrativeView
        state={
          playgroundState === 'idle' || playgroundState === 'seeding'
            ? 'idle'
            : playgroundState === 'solved'
              ? 'correct'
              : playgroundState === 'wrong'
                ? 'wrong'
                : 'investigating'
        }
        narrative={narrativeText}
        successContent={
          accusedEvent ? selected.successMessage(accusedEvent) : undefined
        }
        wrongMessage={selected.wrongGuessMessage}
        blogLink={selected.blogLink}
        onTryAnother={handleTryAnother}
      />
    </section>
  );
}
