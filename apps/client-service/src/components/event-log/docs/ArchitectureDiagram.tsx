export function Overview() {
  return (
    <div className="space-y-4">
      <h2 className="font-heading text-[20px] font-semibold">Overview</h2>
      <div className="space-y-3 text-[14px] text-muted-foreground leading-relaxed">
        <p>
          I built this service after struggling to trace a bug at work — a
          coupon mysteriously attaching to an old purchase. We had application
          logs — the system was logging request details, errors, and timing. But
          when I needed to answer a business question (&ldquo;how did this
          coupon end up on this old purchase?&rdquo;), those logs couldn&apos;t
          give me a clear answer. Tracing the flow meant copying log strings and
          searching the codebase just to find where they were emitted.{' '}
          <em className="text-muted-foreground/70">
            (You can read the full investigation story{' '}
            <a
              href="https://nrizky.com/writings/i-didnt-understand-logging-until-a-bug-forced-me-to?ref=nrl"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              here
            </a>
            .)
          </em>
        </p>
        <p>
          That experience taught me that{' '}
          <strong className="text-foreground">application logs</strong> and{' '}
          <strong className="text-foreground">business event logs </strong>{' '}
          serve different purposes. Application logs track system behavior —
          request latency, errors, database health. They&apos;re built for
          engineers debugging infrastructure. Business event logs track domain
          actions — who did what, to what, and when. They&apos;re built for
          tracing flows across services.
        </p>
        <p>
          What I needed was the latter. A structured record that could answer
          &ldquo;show me every action that touched this purchase&rdquo; with a
          simple query. I learned that production systems often separate these
          concerns: application logs go to aggregation tools like Datadog or
          ELK, while business events get their own dedicated, structured store —
          making it possible to trace cross-service flows without digging
          through unstructured log strings.
        </p>
        <p>
          This Event Log Service is my implementation of that idea: a
          centralized event store with a consistent schema (service, event type,
          actor, resource, timestamp) that any service can write to. It&apos;s
          also part of a larger learning journey into building reliable,
          production-grade backend systems.
        </p>
      </div>
    </div>
  );
}
