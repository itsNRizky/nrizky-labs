export interface EventLogEvent {
  eventId: string;
  eventType: string;
  service: string;
  eventTimestamp: string;
  actorType: string | null;
  actorId: string | null;
  resourceType: string | null;
  resourceId: string | null;
  requestId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface CreateEventPayload {
  eventType: string;
  service: string;
  eventTimestamp: string;
  actor?: { type: string; id: string };
  resource?: { type: string; id: string };
  metadata?: Record<string, unknown>;
}

export interface EventFilters {
  service?: string;
  eventType?: string;
  actorId?: string;
  resourceId?: string;
  from?: string;
  to?: string;
  limit?: string;
  cursor?: string;
}

export async function createEvent(payload: CreateEventPayload) {
  const res = await fetch("/api/event-log/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function seedEvents(
  scenarioId: string,
  events: Array<{
    eventType: string;
    eventTimestamp: string;
    actor?: { type: string; id: string };
    resource?: { type: string; id: string };
    metadata?: Record<string, unknown>;
  }>
): Promise<{ success: boolean; service?: string; error?: string }> {
  const res = await fetch("/api/event-log/seed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scenarioId, events }),
  });
  const data = await res.json();
  if (!res.ok) return { success: false, error: data.error?.message };
  return { success: true, service: data.service };
}

export async function getEvents(filters: EventFilters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const res = await fetch(`/api/event-log/events?${params.toString()}`);
  return res.json();
}

export async function getHealth() {
  const res = await fetch("/api/event-log/health");
  return res.json();
}
