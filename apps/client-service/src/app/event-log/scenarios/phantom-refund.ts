import type { Scenario, SeedEvent, GeneratedScenario } from './types';
import type { EventLogEvent } from '@/lib/api';

function randomId(prefix: string): string {
  return `${prefix}-${Math.floor(Math.random() * 90000 + 10000)}`;
}

function randomAmount(): number {
  return Math.floor(Math.random() * 800000 + 100000);
}

function daysAgo(days: number, hoursOffset = 0, minutesOffset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(9 + hoursOffset, minutesOffset, Math.floor(Math.random() * 59), 0);
  return d.toISOString();
}

function formatNarrativeDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const phantomRefund: Scenario = {
  id: 'phantom-refund',
  title: 'The Phantom Refund',
  description:
    "A refund was issued for an order, but it doesn't appear in our refund report. The finance team is asking where the money went. Trace the order to find out what triggered the refund — and what's missing that should have been recorded.",

  generateEvents(): GeneratedScenario {
    const targetOrderId = randomId('order');
    const targetCustomerId = randomId('cust');
    const targetAmount = randomAmount();
    const supportAgentId = randomId('support');

    const targetEvents: SeedEvent[] = [
      {
        eventType: 'order.created',
        eventTimestamp: daysAgo(12, 0, 0),
        actor: { type: 'customer', id: targetCustomerId },
        resource: { type: 'order', id: targetOrderId },
        metadata: { amount: targetAmount, currency: 'IDR' },
      },
      {
        eventType: 'payment.processed',
        eventTimestamp: daysAgo(12, 0, 5),
        actor: { type: 'service', id: 'payment-gateway' },
        resource: { type: 'order', id: targetOrderId },
        metadata: { amount: targetAmount },
      },
      {
        eventType: 'order.fulfilled',
        eventTimestamp: daysAgo(10, 2, 0),
        actor: { type: 'service', id: 'fulfillment-service' },
        resource: { type: 'order', id: targetOrderId },
      },
      {
        eventType: 'order.delivered',
        eventTimestamp: daysAgo(8, 4, 30),
        actor: { type: 'service', id: 'logistics-service' },
        resource: { type: 'order', id: targetOrderId },
      },
    ];

    const noiseCount = 2 + Math.floor(Math.random() * 3);
    const noiseEvents: SeedEvent[] = [];
    for (let i = 0; i < noiseCount; i++) {
      const day = 14 - i * 2;
      const orderId = randomId('order');
      const custId = randomId('cust');
      const amt = randomAmount();
      noiseEvents.push(
        {
          eventType: 'order.created',
          eventTimestamp: daysAgo(day, 0, 0),
          actor: { type: 'customer', id: custId },
          resource: { type: 'order', id: orderId },
          metadata: { amount: amt, currency: 'IDR' },
        },
        {
          eventType: 'payment.processed',
          eventTimestamp: daysAgo(day, 0, 5),
          actor: { type: 'service', id: 'payment-gateway' },
          resource: { type: 'order', id: orderId },
          metadata: { amount: amt },
        },
        {
          eventType: 'order.fulfilled',
          eventTimestamp: daysAgo(day - 2, 1, 0),
          actor: { type: 'service', id: 'fulfillment-service' },
          resource: { type: 'order', id: orderId },
        }
      );
    }

    const properRefundOrderId = noiseEvents.length > 0
      ? (noiseEvents[0].resource?.id ?? randomId('order'))
      : randomId('order');
    const supportContextEvents: SeedEvent[] = [
      {
        eventType: 'customer.contacted',
        eventTimestamp: daysAgo(5, 1, 0),
        actor: { type: 'support', id: supportAgentId },
        resource: { type: 'ticket', id: randomId('tkt') },
      },
      {
        eventType: 'refund.requested',
        eventTimestamp: daysAgo(5, 1, 15),
        actor: { type: 'support', id: supportAgentId },
        resource: { type: 'order', id: properRefundOrderId },
        metadata: { reason: 'defective-item' },
      },
      {
        eventType: 'refund.approved',
        eventTimestamp: daysAgo(5, 2, 0),
        actor: { type: 'admin', id: randomId('admin') },
        resource: { type: 'order', id: properRefundOrderId },
      },
      {
        eventType: 'payment.refunded',
        eventTimestamp: daysAgo(5, 2, 30),
        actor: { type: 'support', id: supportAgentId },
        resource: { type: 'order', id: properRefundOrderId },
      },
    ];

    const suspiciousEvent: SeedEvent = {
      eventType: 'payment.refunded',
      eventTimestamp: daysAgo(2, 3, 0),
      actor: { type: 'support', id: supportAgentId },
      resource: { type: 'order', id: targetOrderId },
      metadata: { amount: targetAmount },
    };

    const allEvents = [
      ...targetEvents,
      ...noiseEvents,
      ...supportContextEvents,
      suspiciousEvent,
    ];

    return {
      events: allEvents,
      isSuspicious: (event: EventLogEvent) =>
        event.eventType === 'payment.refunded' &&
        event.resourceId === targetOrderId,
      narrativeTemplate: (events: EventLogEvent[]) => {
        const sorted = [...events].sort(
          (a, b) => new Date(a.eventTimestamp).getTime() - new Date(b.eventTimestamp).getTime()
        );

        if (sorted.length === 0) return 'No events match the current filters.';

        const parts: string[] = [];

        const targetGroup = sorted.filter((e) => e.resourceId === targetOrderId);
        if (targetGroup.length > 0 && targetGroup.length < sorted.length + 1) {
          const created = targetGroup.find((e) => e.eventType === 'order.created');
          const fulfilled = targetGroup.find((e) => e.eventType === 'order.fulfilled');
          const delivered = targetGroup.find((e) => e.eventType === 'order.delivered');
          const refunded = targetGroup.find((e) => e.eventType === 'payment.refunded');
          const hasRefundRequest = targetGroup.some((e) => e.eventType === 'refund.requested');
          const hasRefundApproval = targetGroup.some((e) => e.eventType === 'refund.approved');

          if (created) {
            const meta = created.metadata as Record<string, unknown> | null;
            const amount = meta?.amount ? Number(meta.amount).toLocaleString('id-ID') : '?';
            parts.push(`${targetOrderId} was created on ${formatNarrativeDate(created.eventTimestamp)} for Rp${amount}.`);
          }
          if (fulfilled) {
            parts.push(`Fulfilled on ${formatNarrativeDate(fulfilled.eventTimestamp)}.`);
          }
          if (delivered) {
            parts.push(`Delivered on ${formatNarrativeDate(delivered.eventTimestamp)}.`);
          }
          if (refunded) {
            parts.push(`Then refunded on ${formatNarrativeDate(refunded.eventTimestamp)} by ${refunded.actorId}.`);
            if (!hasRefundRequest && !hasRefundApproval) {
              parts.push('No refund.requested or refund.approved event preceded this in the log.');
            }
          }
          return parts.join(' ');
        }

        const agentEvents = sorted.filter((e) => e.actorId === supportAgentId);
        if (agentEvents.length > 0 && agentEvents.length <= sorted.length) {
          parts.push(`${supportAgentId} performed ${agentEvents.length} action${agentEvents.length !== 1 ? 's' : ''}: ${[...new Set(agentEvents.map((e) => e.eventType))].join(', ')}.`);
          return parts.join(' ');
        }

        const resources = new Set(sorted.map((e) => e.resourceId).filter(Boolean));
        parts.push(`Showing ${sorted.length} events across ${resources.size} resource${resources.size !== 1 ? 's' : ''}.`);
        return parts.join(' ');
      },
    };
  },

  successMessage(event: EventLogEvent) {
    return `The refund was issued for ${event.resourceId} by ${event.actorId}, but there's no refund.requested or refund.approved event in the log. The normal refund process was bypassed — this is exactly the kind of process violation that event logs are built to catch.`;
  },

  wrongGuessMessage:
    "Not quite. Try filtering by the order's resource ID to see its full lifecycle.",
};
