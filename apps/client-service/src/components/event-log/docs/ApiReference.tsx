export function ApiReference() {
  return (
    <div className="space-y-6">
      <h2 className="font-heading text-[20px] font-semibold">
        API Reference
      </h2>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-primary/10 px-2 py-0.5 text-[12px] font-mono font-medium text-primary">
              POST
            </span>
            <code className="text-[13px]">/events</code>
          </div>
          <p className="text-[13px] text-muted-foreground">
            Create a new event. Requires <code className="text-[12px] bg-muted px-1 rounded">X-API-KEY</code> header.
            The service name in the payload must match the authenticated key&apos;s service.
          </p>
          <pre className="rounded-md border bg-card p-4 text-[12px] font-mono overflow-x-auto">
{`{
  "eventType": "user.login",       // required
  "service": "my-service",         // required, must match API key
  "eventTimestamp": "2026-04-08T12:00:00Z",  // required, ISO 8601
  "actor": { "type": "user", "id": "user-101" },  // optional
  "resource": { "type": "order", "id": "order-5001" },  // optional
  "metadata": { "ip": "1.2.3.4" } // optional
}`}
          </pre>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-primary/10 px-2 py-0.5 text-[12px] font-mono font-medium text-primary">
              GET
            </span>
            <code className="text-[13px]">/events</code>
          </div>
          <p className="text-[13px] text-muted-foreground">
            Query events with optional filters. Supports cursor-based pagination.
          </p>
          <pre className="rounded-md border bg-card p-4 text-[12px] font-mono overflow-x-auto">
{`Query Parameters:
  service       - filter by service name
  eventType     - filter by event type
  actorId       - filter by actor ID
  resourceId    - filter by resource ID
  from          - ISO 8601 start time
  to            - ISO 8601 end time
  limit         - 1-100, default 50
  cursor        - ULID cursor for pagination

Response:
{
  "data": {
    "events": [...],
    "nextCursor": "01ARZ3NDEKTSV4RRFFQ69G5FAE"  // null if no more
  }
}`}
          </pre>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-primary/10 px-2 py-0.5 text-[12px] font-mono font-medium text-primary">
              GET
            </span>
            <code className="text-[13px]">/health</code>
          </div>
          <p className="text-[13px] text-muted-foreground">
            Health check. Returns 200 if the database is reachable, 503 otherwise.
          </p>
        </div>
      </div>
    </div>
  );
}
