import type { Scenario, SeedEvent, GeneratedScenario } from './types';
import type { EventLogEvent } from '@/lib/api';

function randomId(prefix: string): string {
  return `${prefix}-${Math.floor(Math.random() * 90000 + 10000)}`;
}

function hoursAgo(hours: number, minutesOffset = 0): string {
  const d = new Date();
  d.setHours(d.getHours() - hours, minutesOffset, Math.floor(Math.random() * 59), 0);
  return d.toISOString();
}

function formatNarrativeDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const adminReset: Scenario = {
  id: 'admin-reset',
  title: 'The Admin Reset',
  description:
    "An admin account's password was reset by support yesterday. This morning, someone using that account exported a customer list and changed the billing email on three accounts. Figure out which events happened after the password reset.",

  generateEvents(): GeneratedScenario {
    const adminId = randomId('admin');
    const supportAgentId = randomId('support');
    const customerIds = [randomId('acct'), randomId('acct'), randomId('acct')];

    const normalEvents: SeedEvent[] = [
      {
        eventType: 'user.login',
        eventTimestamp: hoursAgo(48, 10),
        actor: { type: 'admin', id: adminId },
        resource: { type: 'session', id: randomId('sess') },
      },
      {
        eventType: 'settings.updated',
        eventTimestamp: hoursAgo(47, 30),
        actor: { type: 'admin', id: adminId },
        resource: { type: 'settings', id: 'notification-prefs' },
      },
      {
        eventType: 'report.generated',
        eventTimestamp: hoursAgo(46, 0),
        actor: { type: 'admin', id: adminId },
        resource: { type: 'report', id: randomId('rpt') },
        metadata: { reportType: 'monthly-summary' },
      },
    ];

    const resetEvent: SeedEvent = {
      eventType: 'password.reset',
      eventTimestamp: hoursAgo(20, 0),
      actor: { type: 'support', id: supportAgentId },
      resource: { type: 'admin-account', id: adminId },
      metadata: { reason: 'user-request', channel: 'phone' },
    };

    const otherUserEvents: SeedEvent[] = [
      {
        eventType: 'user.login',
        eventTimestamp: hoursAgo(36, 15),
        actor: { type: 'admin', id: randomId('admin') },
        resource: { type: 'session', id: randomId('sess') },
      },
      {
        eventType: 'report.generated',
        eventTimestamp: hoursAgo(25, 45),
        actor: { type: 'admin', id: randomId('admin') },
        resource: { type: 'report', id: randomId('rpt') },
        metadata: { reportType: 'weekly-sales' },
      },
      {
        eventType: 'settings.updated',
        eventTimestamp: hoursAgo(15, 20),
        actor: { type: 'admin', id: randomId('admin') },
        resource: { type: 'settings', id: 'dashboard-layout' },
      },
      {
        eventType: 'user.login',
        eventTimestamp: hoursAgo(10, 5),
        actor: { type: 'admin', id: randomId('admin') },
        resource: { type: 'session', id: randomId('sess') },
      },
    ];

    const suspiciousEvents: SeedEvent[] = [
      {
        eventType: 'user.login',
        eventTimestamp: hoursAgo(4, 0),
        actor: { type: 'admin', id: adminId },
        resource: { type: 'session', id: randomId('sess') },
      },
      {
        eventType: 'customer.list.exported',
        eventTimestamp: hoursAgo(3, 45),
        actor: { type: 'admin', id: adminId },
        resource: { type: 'export', id: randomId('exp') },
        metadata: { format: 'csv', recordCount: 12847 },
      },
      {
        eventType: 'account.email.changed',
        eventTimestamp: hoursAgo(3, 30),
        actor: { type: 'admin', id: adminId },
        resource: { type: 'customer-account', id: customerIds[0] },
        metadata: { oldEmail: 'user1@company.com', newEmail: 'user1@external.com' },
      },
      {
        eventType: 'account.email.changed',
        eventTimestamp: hoursAgo(3, 15),
        actor: { type: 'admin', id: adminId },
        resource: { type: 'customer-account', id: customerIds[1] },
        metadata: { oldEmail: 'user2@company.com', newEmail: 'user2@external.com' },
      },
      {
        eventType: 'account.email.changed',
        eventTimestamp: hoursAgo(3, 0),
        actor: { type: 'admin', id: adminId },
        resource: { type: 'customer-account', id: customerIds[2] },
        metadata: { oldEmail: 'user3@company.com', newEmail: 'user3@external.com' },
      },
    ];

    const allEvents = [
      ...normalEvents,
      resetEvent,
      ...otherUserEvents,
      ...suspiciousEvents,
    ];

    const suspiciousEventTypes = new Set([
      'customer.list.exported',
      'account.email.changed',
    ]);

    return {
      events: allEvents,
      isSuspicious: (event: EventLogEvent) =>
        suspiciousEventTypes.has(event.eventType) &&
        event.actorId === adminId,
      narrativeTemplate: (events: EventLogEvent[]) => {
        const sorted = [...events].sort(
          (a, b) => new Date(a.eventTimestamp).getTime() - new Date(b.eventTimestamp).getTime()
        );

        if (sorted.length === 0) return 'No events match the current filters.';

        const parts: string[] = [];
        const adminEvents = sorted.filter((e) => e.actorId === adminId);
        const reset = sorted.find((e) => e.eventType === 'password.reset');

        if (adminEvents.length > 0 && adminEvents.length < sorted.length) {
          parts.push(`${adminEvents.length} of ${sorted.length} events involve ${adminId}.`);
        }

        if (reset) {
          parts.push(`${reset.actorId} reset the password for ${adminId} at ${formatNarrativeDate(reset.eventTimestamp)}.`);
          const afterReset = sorted.filter(
            (e) =>
              new Date(e.eventTimestamp).getTime() > new Date(reset.eventTimestamp).getTime() &&
              e.actorId === adminId
          );
          if (afterReset.length > 0) {
            const types = [...new Set(afterReset.map((e) => e.eventType))];
            parts.push(`After the reset, ${adminId} performed ${afterReset.length} action${afterReset.length !== 1 ? 's' : ''}: ${types.join(', ')}.`);
          }
        }

        if (!reset && adminEvents.length > 0) {
          const types = [...new Set(adminEvents.map((e) => e.eventType))];
          parts.push(`${adminId} performed ${adminEvents.length} action${adminEvents.length !== 1 ? 's' : ''}: ${types.join(', ')}.`);
        }

        if (adminEvents.length === 0) {
          const actors = new Set(sorted.map((e) => e.actorId).filter(Boolean));
          parts.push(`Showing ${sorted.length} events from ${actors.size} actor${actors.size !== 1 ? 's' : ''}: ${[...actors].join(', ')}.`);
        }

        return parts.join(' ');
      },
    };
  },

  successMessage(event: EventLogEvent) {
    return `${event.actorId} performed "${event.eventType}" after the password reset. In a real investigation, this pattern — export followed by email changes — would be escalated immediately.`;
  },

  wrongGuessMessage:
    "Not quite. Filter by the admin's actor ID to see their full activity, then look at what happened after the password reset.",
};
