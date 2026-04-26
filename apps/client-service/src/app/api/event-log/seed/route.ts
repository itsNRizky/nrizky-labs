import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.EVENT_LOG_API_URL;
const API_KEY = process.env.EVENT_LOG_API_KEY;

interface SeedEvent {
  eventType: string;
  eventTimestamp: string;
  actor?: { type: string; id: string };
  resource?: { type: string; id: string };
  metadata?: Record<string, unknown>;
}

export async function POST(request: NextRequest) {
  if (!API_URL || !API_KEY) {
    return NextResponse.json(
      { error: { code: 'CONFIG_ERROR', message: 'Service not configured' } },
      { status: 503 },
    );
  }

  const body = await request.json();
  const { scenarioId, events } = body as {
    scenarioId: string;
    events: SeedEvent[];
  };

  if (!scenarioId || !Array.isArray(events) || events.length === 0) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'scenarioId and events are required' } },
      { status: 400 },
    );
  }

  // Generate session-namespaced service name server-side
  const sessionId = `s_${Math.random().toString(36).slice(2, 10)}`;
  const service = `playground-${scenarioId}-${sessionId}`;

  // Seed all events to the backend
  const results = await Promise.all(
    events.map((event: SeedEvent) =>
      fetch(`${API_URL}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': API_KEY,
        },
        body: JSON.stringify({ ...event, service }),
      }),
    ),
  );

  const allOk = results.every((r) => r.ok);
  if (!allOk) {
    return NextResponse.json(
      { error: { code: 'SEED_ERROR', message: 'Some events failed to seed' } },
      { status: 502 },
    );
  }

  return NextResponse.json({ service });
}
