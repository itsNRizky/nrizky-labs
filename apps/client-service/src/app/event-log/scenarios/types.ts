import type { ReactNode } from 'react';
import type { EventLogEvent } from '@/lib/api';

export interface SeedEvent {
  eventType: string;
  eventTimestamp: string;
  actor?: { type: string; id: string };
  resource?: { type: string; id: string };
  metadata?: Record<string, unknown>;
}

export interface GeneratedScenario {
  events: SeedEvent[];
  isSuspicious: (event: EventLogEvent) => boolean;
  narrativeTemplate: (events: EventLogEvent[]) => string;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  blogLink?: string;
  generateEvents: () => GeneratedScenario;
  successMessage: (event: EventLogEvent) => ReactNode;
  wrongGuessMessage: string;
}
