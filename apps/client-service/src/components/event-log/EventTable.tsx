'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  getEvents,
  type EventLogEvent,
  type EventFilters as Filters,
} from '@/lib/api';

interface EventTableProps {
  filters: Filters;
  refreshKey: number;
  onRowClick?: (event: EventLogEvent) => void;
  clickableRows?: boolean;
  onEventsLoaded?: (events: EventLogEvent[]) => void;
}

export function EventTable({
  filters,
  refreshKey,
  onRowClick,
  clickableRows = false,
  onEventsLoaded,
}: EventTableProps) {
  const [events, setEvents] = useState<EventLogEvent[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const onEventsLoadedRef = useRef(onEventsLoaded);
  onEventsLoadedRef.current = onEventsLoaded;

  const fetchEvents = useCallback(
    async (cursor?: string) => {
      setLoading(true);
      const params: Filters = { ...filters, limit: '20' };
      if (cursor) params.cursor = cursor;

      const result = await getEvents(params);
      setLoading(false);

      if (result.error) return;

      if (cursor) {
        setEvents((prev) => {
          const next = [...prev, ...result.data.events];
          onEventsLoadedRef.current?.(next);
          return next;
        });
      } else {
        setEvents(result.data.events);
        onEventsLoadedRef.current?.(result.data.events);
      }
      setNextCursor(result.data.nextCursor);
    },
    [filters]
  );

  useEffect(() => {
    setNextCursor(undefined);
    setEvents([]);
    fetchEvents();
  }, [fetchEvents, refreshKey]);

  function formatTimestamp(iso: string) {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-[12px]">Event Type</TableHead>
              <TableHead className="text-[12px]">Service</TableHead>
              <TableHead className="text-[12px]">Actor</TableHead>
              <TableHead className="text-[12px]">Resource</TableHead>
              <TableHead className="text-[12px]">Timestamp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.length === 0 && !loading && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-[13px] text-muted-foreground py-8"
                >
                  No events found.
                </TableCell>
              </TableRow>
            )}
            {events.map((event) => (
              <TableRow
                key={event.eventId}
                className={
                  clickableRows
                    ? 'cursor-pointer hover:bg-muted/50 transition-colors'
                    : ''
                }
                onClick={() => {
                  if (clickableRows && onRowClick) onRowClick(event);
                }}
              >
                <TableCell className="text-[13px] font-mono">
                  {event.eventType}
                </TableCell>
                <TableCell className="text-[13px]">{event.service}</TableCell>
                <TableCell className="text-[13px] text-muted-foreground">
                  {event.actorId ?? '—'}
                </TableCell>
                <TableCell className="text-[13px] text-muted-foreground">
                  {event.resourceId ?? '—'}
                </TableCell>
                <TableCell className="text-[13px] text-muted-foreground whitespace-nowrap">
                  {formatTimestamp(event.eventTimestamp)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {loading && (
        <p className="text-[12px] text-muted-foreground">Loading...</p>
      )}

      {nextCursor && !loading && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchEvents(nextCursor)}
          className="text-[12px]"
        >
          Load more
        </Button>
      )}
    </div>
  );
}
