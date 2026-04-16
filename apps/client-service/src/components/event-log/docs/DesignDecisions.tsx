const decisions = [
  {
    title: "ULID over UUIDv4 for Event IDs",
    description:
      "ULIDs are time-sortable and lexicographically ordered. UUIDv4 is random, which means you'd need a separate timestamp column and index for ordering. With ULIDs, cursor pagination is just a string comparison — no extra index needed. Auto-increment was also an option, but it leaks information about volume and doesn't work well across distributed systems.",
  },
  {
    title: "Cursor Pagination over Offset",
    description:
      "Offset pagination degrades as you go deeper — OFFSET 10000 still scans 10,000 rows before returning results. Cursor pagination uses the ULID's ordering to pick up exactly where the last page left off, giving constant performance regardless of depth.",
  },
  {
    title: "Separating eventTimestamp from createdAt",
    description:
      "eventTimestamp is client-provided (when the event actually occurred), createdAt is server-generated (when it was recorded). In distributed systems, events can arrive out of order — a service might buffer events or retry after a failure. Without this separation, you'd lose the real timeline of what happened.",
  },
  {
    title: "SHA-256 Hashing for API Keys",
    description:
      "Plaintext keys are never stored in the database. On each request, the provided key is hashed and compared against the stored hash. If the database is compromised, the attacker gets hashes, not usable keys.",
  },
  {
    title: "Zod Validation at the HTTP Boundary",
    description:
      "Request validation happens in middleware, before reaching business logic. Internal types are plain TypeScript interfaces. I considered validating inside the service layer, but that would mix input parsing with business rules. Keeping Zod at the edge means the service layer can trust its inputs are already clean.",
  },
  {
    title: "Actor/Resource Pair Validation in Zod, Not the Database",
    description:
      "If you provide an actor type, you must also provide an actor ID. I enforced this in the validation schema rather than with database constraints. Database-level CHECK constraints would catch it too, but the error messages would be cryptic and the feedback loop slower. Validating early gives clear, actionable error responses.",
  },
];

export function DesignDecisions() {
  return (
    <div className="space-y-4">
      <h2 className="font-heading text-[20px] font-semibold">
        Design Decisions
      </h2>
      <div className="space-y-4">
        {decisions.map((decision) => (
          <div key={decision.title} className="space-y-1">
            <h3 className="text-[14px] font-medium">{decision.title}</h3>
            <p className="text-[13px] text-muted-foreground leading-relaxed">
              {decision.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
