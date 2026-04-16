const layers = [
  { label: "Browser", sub: "Playground form" },
  { label: "Client Service", sub: "API proxy (hides API key)" },
  { label: "Auth Middleware", sub: "API key hash validation" },
  { label: "Validation", sub: "Zod schema at HTTP boundary" },
  { label: "Service Layer", sub: "ULID generation, service-match check" },
  { label: "Repository", sub: "Stores structured event" },
  { label: "PostgreSQL", sub: "Persistent storage" },
];

export function HowItWorks() {
  return (
    <div className="space-y-4">
      <h2 className="font-heading text-[20px] font-semibold">How It Works</h2>
      <div className="space-y-3 text-[14px] text-muted-foreground leading-relaxed">
        <p>
          When you hit &ldquo;Send Event&rdquo; in the playground above,
          here&apos;s the journey that request takes:
        </p>
        <p>
          The form sends a POST request to this website&apos;s API route — not
          directly to the Event Log Service. The client-service acts as a proxy,
          attaching the API key server-side so it&apos;s never exposed to the
          browser. This is the same pattern you&apos;d see in any production
          frontend that talks to an authenticated backend.
        </p>
      </div>

      <div className="flex flex-col items-center gap-0 py-4">
        {layers.map((layer, i) => (
          <div key={layer.label} className="flex flex-col items-center">
            <div className="w-64 rounded-md border bg-card px-4 py-2.5 text-center">
              <p className="text-[13px] font-medium">{layer.label}</p>
              <p className="text-[11px] text-muted-foreground">{layer.sub}</p>
            </div>
            {i < layers.length - 1 && <div className="h-4 w-px bg-border" />}
          </div>
        ))}
      </div>

      <div className="space-y-3 text-[14px] text-muted-foreground leading-relaxed">
        <p>
          From there, the request reaches the Event Log Service, where it
          passes through several layers:
        </p>
        <p>
          <strong className="text-foreground">Authentication</strong> — The API
          key is validated by hashing it and matching against stored hashes.
          Plaintext keys are never stored in the database.
        </p>
        <p>
          <strong className="text-foreground">Validation</strong> — The request
          body is checked against a strict schema at the HTTP boundary. Fields
          like event type and service are required. Actor and resource are
          optional but validated as pairs — if you provide an actor type, you
          must also provide an actor ID.
        </p>
        <p>
          <strong className="text-foreground">Service Logic</strong> — A ULID is
          generated as the event ID. ULIDs are time-sortable, which means the
          most recent events naturally sort first — no need for a separate
          timestamp index. The service also checks that the service name in the
          payload matches the authenticated API key&apos;s service, preventing
          one service from writing events as another.
        </p>
        <p>
          <strong className="text-foreground">Storage</strong> — The event is
          stored with a consistent structure: service, event type, actor,
          resource, timestamp, and optional metadata. This structure is what
          makes the Event Feed queryable — you can filter by any of these fields
          and trace actions across services.
        </p>
        <p>
          The response flows back through the proxy to the browser, and the
          table refreshes to show the new event. When you use the filters or
          click &ldquo;Load more,&rdquo; the same proxy pattern applies — the
          GET request passes through with cursor-based pagination, which
          performs consistently regardless of how deep you page into the data.
        </p>
      </div>
    </div>
  );
}
