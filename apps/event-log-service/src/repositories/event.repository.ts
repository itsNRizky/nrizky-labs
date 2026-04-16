import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../db/schema.js';
import { events } from '../db/schema.js';
import type { EventFilters } from '../lib/types.js';
import { and, desc, eq, gte, lt, lte } from 'drizzle-orm';

export class EventRepository {
  constructor(private db: NodePgDatabase<typeof schema>) {}

  async createEvent(data: typeof events.$inferInsert) {
    const [event] = await this.db.insert(events).values(data).returning();
    return event;
  }

  async getEvents(filters: EventFilters) {
    const conditions = [];
    const defaultLimit = filters.limit ?? 50;

    if (filters.service) conditions.push(eq(events.service, filters.service));
    if (filters.actorId) conditions.push(eq(events.actorId, filters.actorId));
    if (filters.eventType)
      conditions.push(eq(events.eventType, filters.eventType));
    if (filters.resourceId)
      conditions.push(eq(events.resourceId, filters.resourceId));
    if (filters.from) conditions.push(gte(events.eventTimestamp, filters.from));
    if (filters.to) conditions.push(lte(events.eventTimestamp, filters.to));
    if (filters.cursor) conditions.push(lt(events.eventId, filters.cursor));

    const eventsData = await this.db
      .select()
      .from(events)
      .where(and(...conditions))
      .orderBy(desc(events.eventId))
      .limit(defaultLimit + 1);

    const hasMore = eventsData.length > defaultLimit;
    if (hasMore) eventsData.pop();

    return {
      events: eventsData,
      nextCursor: hasMore
        ? eventsData[eventsData.length - 1].eventId
        : undefined,
    };
  }
}
