import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ThemeToggle } from '@/components/ThemeToggle';
import { EventPlayground } from '@/components/event-log/EventPlayground';
import { Overview } from '@/components/event-log/docs/ArchitectureDiagram';
import { HowItWorks } from '@/components/event-log/docs/TechStack';
import { DesignDecisions } from '@/components/event-log/docs/DesignDecisions';
import { ApiReference } from '@/components/event-log/docs/ApiReference';
import { PageViewTracker } from '@/components/PageViewTracker';

export const metadata = {
  title: 'Event Log',
};

export default function EventLogPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <PageViewTracker labSlug="event-log" />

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

        <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
          I built this service to capture business-critical actions as
          structured, queryable events. Below you can browse live events from
          services running on this platform, or try an investigation scenario to
          see how event logs help trace what happened.
        </p>
        <p className="mt-2 text-[13px] text-muted-foreground">
          I built this after an investigation that took most of a day.{' '}
          <a
            href="https://nrizky.com/writings/i-didnt-understand-logging-until-a-bug-forced-me-to?ref=nrl"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Read the story &rarr;
          </a>
        </p>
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
