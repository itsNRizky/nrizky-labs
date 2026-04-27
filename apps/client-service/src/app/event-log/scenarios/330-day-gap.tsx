import type { Scenario, SeedEvent, GeneratedScenario } from './types';
import type { EventLogEvent } from '@/lib/api';

function randomId(prefix: string): string {
  return `${prefix}-${Math.floor(Math.random() * 90000 + 10000)}`;
}

function randomAmount(): number {
  return Math.floor(Math.random() * 400000 + 50000);
}

function daysAgo(days: number, hoursOffset = 0, minutesOffset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(
    10 + hoursOffset,
    20 + minutesOffset,
    Math.floor(Math.random() * 59),
    0,
  );
  return d.toISOString();
}

function formatNarrativeDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const threeThirtyDayGap: Scenario = {
  id: '330-day-gap',
  title: 'The 330-Day Gap',
  description:
    "A voucher was attached to a customer's purchase 330 days after they made it — and 140 of those days were before the gacha feature even existed in our codebase. Trace what happened to this purchase, and figure out which event shouldn't be there.",
  blogLink:
    'https://nrizky.com/writings/i-didnt-understand-logging-until-a-bug-forced-me-to?ref=nrl',

  generateEvents(): GeneratedScenario {
    const targetPurchaseId = randomId('purch');
    const targetCustomerId = randomId('cust');
    const targetAmount = randomAmount();
    const webhookVoucherId = randomId('vch');

    const purchaseDay = 331;
    const targetEvents: SeedEvent[] = [
      {
        eventType: 'purchase.created',
        eventTimestamp: daysAgo(purchaseDay, 0, 0),
        actor: { type: 'customer', id: targetCustomerId },
        resource: { type: 'purchase', id: targetPurchaseId },
        metadata: {
          amount: targetAmount,
          currency: 'IDR',
          source: 'mobile-app',
        },
      },
      {
        eventType: 'payment.processed',
        eventTimestamp: daysAgo(purchaseDay, 0, 1),
        actor: { type: 'service', id: 'payment-gateway' },
        resource: { type: 'purchase', id: targetPurchaseId },
        metadata: { source: 'payment-service' },
      },
      {
        eventType: 'purchase.completed',
        eventTimestamp: daysAgo(purchaseDay, 0, 2),
        actor: { type: 'service', id: 'order-service' },
        resource: { type: 'purchase', id: targetPurchaseId },
        metadata: { source: 'order-service' },
      },
    ];

    const noiseCount = 2 + Math.floor(Math.random() * 3);
    const noiseEvents: SeedEvent[] = [];
    for (let i = 0; i < noiseCount; i++) {
      const day = 300 - i * 30;
      const custId = randomId('cust');
      const purchId = randomId('purch');
      const amount = randomAmount();
      noiseEvents.push(
        {
          eventType: 'purchase.created',
          eventTimestamp: daysAgo(day, 0, 0),
          actor: { type: 'customer', id: custId },
          resource: { type: 'purchase', id: purchId },
          metadata: { amount, currency: 'IDR', source: 'mobile-app' },
        },
        {
          eventType: 'payment.processed',
          eventTimestamp: daysAgo(day, 0, 1),
          actor: { type: 'service', id: 'payment-gateway' },
          resource: { type: 'purchase', id: purchId },
          metadata: { source: 'payment-service' },
        },
        {
          eventType: 'purchase.completed',
          eventTimestamp: daysAgo(day, 0, 2),
          actor: { type: 'service', id: 'order-service' },
          resource: { type: 'purchase', id: purchId },
          metadata: { source: 'order-service' },
        },
      );
    }

    const contextEvents: SeedEvent[] = [
      {
        eventType: 'product.viewed',
        eventTimestamp: daysAgo(320, 2, 15),
        actor: { type: 'customer', id: randomId('cust') },
        resource: { type: 'product', id: randomId('prod') },
        metadata: { source: 'mobile-app' },
      },
      {
        eventType: 'inventory.updated',
        eventTimestamp: daysAgo(250, 1, 30),
        actor: { type: 'service', id: 'inventory-service' },
        resource: { type: 'product', id: randomId('prod') },
        metadata: { source: 'inventory-service' },
      },
    ];

    const suspiciousEvent: SeedEvent = {
      eventType: 'voucher.attached',
      eventTimestamp: daysAgo(1, 4, 3),
      actor: { type: 'service', id: 'webhook-handler' },
      resource: { type: 'purchase', id: targetPurchaseId },
      metadata: {
        voucherId: webhookVoucherId,
        reason: 'promo-callback',
        source: 'webhook-handler',
      },
    };

    const allEvents = [
      ...targetEvents,
      ...noiseEvents,
      ...contextEvents,
      suspiciousEvent,
    ];

    return {
      events: allEvents,
      isSuspicious: (event: EventLogEvent) =>
        event.eventType === 'voucher.attached' &&
        event.resourceId === targetPurchaseId,
      narrativeTemplate: (events: EventLogEvent[]) => {
        const sorted = [...events].sort(
          (a, b) =>
            new Date(a.eventTimestamp).getTime() -
            new Date(b.eventTimestamp).getTime(),
        );

        if (sorted.length === 0) return 'No events match the current filters.';

        const parts: string[] = [];
        const byResource = new Map<string, EventLogEvent[]>();
        for (const e of sorted) {
          const key = e.resourceId ?? 'unknown';
          if (!byResource.has(key)) byResource.set(key, []);
          byResource.get(key)!.push(e);
        }

        const targetGroup = byResource.get(targetPurchaseId);
        if (targetGroup && targetGroup.length > 0) {
          const created = targetGroup.find(
            (e) => e.eventType === 'purchase.created',
          );
          const voucher = targetGroup.find(
            (e) => e.eventType === 'voucher.attached',
          );
          if (created) {
            const meta = created.metadata as Record<string, unknown> | null;
            const amount = meta?.amount
              ? Number(meta.amount).toLocaleString('id-ID')
              : '?';
            parts.push(
              `${created.actorId} created purchase #${targetPurchaseId} (Rp${amount}) on ${formatNarrativeDate(created.eventTimestamp)}.`,
            );
          }
          const payment = targetGroup.find(
            (e) => e.eventType === 'payment.processed',
          );
          if (payment) {
            parts.push(
              `${payment.actorId} processed the payment${created ? ' the same day' : ''}.`,
            );
          }
          const completed = targetGroup.find(
            (e) => e.eventType === 'purchase.completed',
          );
          if (completed) {
            parts.push(`${completed.actorId} marked it complete.`);
          }
          if (voucher && created) {
            const daysBetween = Math.round(
              (new Date(voucher.eventTimestamp).getTime() -
                new Date(created.eventTimestamp).getTime()) /
                (1000 * 60 * 60 * 24),
            );
            const vMeta = voucher.metadata as Record<string, unknown> | null;
            parts.push(
              `Then, ${daysBetween} days later on ${formatNarrativeDate(voucher.eventTimestamp)}, ${voucher.actorId} attached voucher ${vMeta?.voucherId ?? 'unknown'} to this purchase, citing "${vMeta?.reason ?? 'unknown'}".`,
            );
          } else if (voucher) {
            parts.push(
              `${voucher.actorId} attached a voucher to this purchase on ${formatNarrativeDate(voucher.eventTimestamp)}.`,
            );
          }
          return parts.join(' ');
        }

        const actors = new Set(sorted.map((e) => e.actorId).filter(Boolean));
        const resources = new Set(
          sorted.map((e) => e.resourceId).filter(Boolean),
        );
        const earliest = sorted[0];
        const latest = sorted[sorted.length - 1];
        const span = Math.round(
          (new Date(latest.eventTimestamp).getTime() -
            new Date(earliest.eventTimestamp).getTime()) /
            (1000 * 60 * 60 * 24),
        );

        parts.push(
          `Showing ${sorted.length} events across ${resources.size} resource${resources.size !== 1 ? 's' : ''}.`,
        );
        if (span > 1) {
          parts.push(
            `The timeline spans ${span} days, from ${formatNarrativeDate(earliest.eventTimestamp)} to ${formatNarrativeDate(latest.eventTimestamp)}.`,
          );
        }
        parts.push(
          `${actors.size} distinct actor${actors.size !== 1 ? 's' : ''}: ${[...actors].join(', ')}.`,
        );

        return parts.join(' ');
      },
    };
  },

  successMessage(event: EventLogEvent) {
    return (
      <>
        <p>
          The voucher was attached to purchase #{event.resourceId} by{' '}
          {event.actorId} on {formatNarrativeDate(event.eventTimestamp)}, 330
          days after the original purchase — and 140 days before the gacha
          feature was even deployed.
        </p>
        <p className="mt-2 text-[13px] italic opacity-80">
          In the real version of this story, this is where I&apos;d take what I
          have to a senior and ask: &ldquo;is something wrong with this webhook
          handler?&rdquo; Tracing the sequence is half the work — understanding
          what the sequence means is the other half.
        </p>
      </>
    );
  },

  wrongGuessMessage:
    "That event looks normal. Try filtering by resource ID to see the full timeline of a specific purchase — look for something that doesn't fit the timeline.",
};
