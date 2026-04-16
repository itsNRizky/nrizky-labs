"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { EventFilters } from "./EventFilters";
import {
  getEvents,
  type EventLogEvent,
  type EventFilters as Filters,
} from "@/lib/api";

interface EventTableProps {
  refreshKey: number;
}

export function EventTable({ refreshKey }: EventTableProps) {
  const [events, setEvents] = useState<EventLogEvent[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [latestEventId, setLatestEventId] = useState<string | null>(null);

  const fetchEvents = useCallback(
    async (cursor?: string) => {
      setLoading(true);
      const params: Filters = { ...filters, limit: "20" };
      if (cursor) params.cursor = cursor;

      const result = await getEvents(params);
      setLoading(false);

      if (result.error) return;

      if (cursor) {
        setEvents((prev) => [...prev, ...result.data.events]);
      } else {
        setEvents(result.data.events);
        if (result.data.events.length > 0) {
          setLatestEventId(result.data.events[0].eventId);
        }
      }
      setNextCursor(result.data.nextCursor);
    },
    [filters]
  );

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents, refreshKey]);

  function handleFiltersChange(next: Filters) {
    setFilters(next);
    setNextCursor(undefined);
    setEvents([]);
  }

  function formatTimestamp(iso: string) {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  return (
    <div className="space-y-4">
      <h3 className="font-heading text-[16px] font-semibold">
        Event Feed
      </h3>

      <EventFilters filters={filters} onChange={handleFiltersChange} />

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
                  No events yet. Create one using the form.
                </TableCell>
              </TableRow>
            )}
            {events.map((event) => (
              <TableRow
                key={event.eventId}
                className={
                  event.eventId === latestEventId
                    ? "bg-primary/5 animate-pulse"
                    : ""
                }
              >
                <TableCell className="text-[13px] font-mono">
                  {event.eventType}
                </TableCell>
                <TableCell className="text-[13px]">{event.service}</TableCell>
                <TableCell className="text-[13px] text-muted-foreground">
                  {event.actorType
                    ? `${event.actorType}:${event.actorId}`
                    : "—"}
                </TableCell>
                <TableCell className="text-[13px] text-muted-foreground">
                  {event.resourceType
                    ? `${event.resourceType}:${event.resourceId}`
                    : "—"}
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
