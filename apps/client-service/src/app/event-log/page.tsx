import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ThemeToggle";
import { EventPlayground } from "@/components/event-log/EventPlayground";
import { Overview } from "@/components/event-log/docs/ArchitectureDiagram";
import { HowItWorks } from "@/components/event-log/docs/TechStack";
import { DesignDecisions } from "@/components/event-log/docs/DesignDecisions";
import { ApiReference } from "@/components/event-log/docs/ApiReference";

export const metadata = {
  title: "Event Log",
};

export default function EventLogPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <Link
          href="/"
          className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        >
          &larr; Home
        </Link>
        <ThemeToggle />
      </div>

      <div className="mb-10">
        <h1 className="font-heading text-[24px] font-semibold">
          Event Log Service
        </h1>
        <p className="mt-1 text-muted-foreground text-[14px]">
          Centralized event logging with cursor pagination and ULID-based
          ordering
        </p>
        <div className="mt-3 flex gap-2">
          <Badge variant="secondary">Node.js</Badge>
          <Badge variant="secondary">Hono</Badge>
          <Badge variant="secondary">PostgreSQL</Badge>
          <Badge variant="secondary">Drizzle</Badge>
        </div>
      </div>

      <EventPlayground />

      <Separator className="my-16" />

      <div className="space-y-16">
        <Overview />
        <HowItWorks />
        <DesignDecisions />
        <ApiReference />
      </div>
    </main>
  );
}
