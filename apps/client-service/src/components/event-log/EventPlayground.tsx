'use client';

import { useState } from 'react';
import { CreateEventForm, type ConnectorState } from './CreateEventForm';
import { EventTable } from './EventTable';
import { ServiceConnector } from './ServiceConnector';

export function EventPlayground() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [connectorState, setConnectorState] = useState<ConnectorState>('idle');

  function handleEventCreated() {
    setRefreshKey((prev) => prev + 1);
  }

  function handleConnectorStateChange(state: ConnectorState) {
    setConnectorState(state);
  }

  function handleFormInteraction() {
    if (connectorState === 'success') {
      setConnectorState('idle');
    }
  }

  return (
    <section className="w-full rounded-lg border bg-muted/30 overflow-hidden">
      <div className="border-b bg-muted/50 px-4 py-3.5">
        <span className="text-[12px] font-medium text-muted-foreground tracking-wide">
          Playground
        </span>
        <div className="mt-2 space-y-1.5 text-[13px] text-muted-foreground leading-relaxed">
          <p>
            Send events to the live Event Log Service and see them appear in
            real-time. The form sends a{' '}
            <code className="text-[12px] bg-muted px-1 rounded">
              POST /events
            </code>{' '}
            request, and the table fetches with{' '}
            <code className="text-[12px] bg-muted px-1 rounded">
              GET /events
            </code>
            .
          </p>
          <p>
            The event feed also shows real traffic — every service in this labs
            log events here, from page views on{' '}
            <a
              href="https://nrizky.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              nrizky.com
            </a>{' '}
            to user actions on this site. As more services are added, their
            events will appear in the feed too. Use the service filter to
            separate playground events from real ones.
          </p>
        </div>
      </div>
      <div className="p-5">
        <div
          className="flex flex-col lg:flex-row"
          onFocus={handleFormInteraction}
          onClick={handleFormInteraction}
        >
          <div className="w-full lg:w-80 lg:shrink-0">
            <CreateEventForm
              onEventCreated={handleEventCreated}
              onConnectorStateChange={handleConnectorStateChange}
            />
          </div>
          <ServiceConnector state={connectorState} />
          <div className="flex-1 min-w-0">
            <EventTable refreshKey={refreshKey} />
          </div>
        </div>
      </div>
    </section>
  );
}
