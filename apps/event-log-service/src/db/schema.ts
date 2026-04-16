import {
  pgTable,
  text,
  jsonb,
  timestamp,
  index,
  boolean,
} from 'drizzle-orm/pg-core';

export const events = pgTable(
  'events',
  {
    eventId: text('event_id').primaryKey(),
    requestId: text('request_id'),
    eventType: text('event_type').notNull(),
    service: text('service').notNull(),
    actorType: text('actor_type'),
    actorId: text('actor_id'),
    resourceType: text('resource_type'),
    resourceId: text('resource_id'),
    metadata: jsonb('metadata'),
    eventTimestamp: timestamp('event_timestamp', {
      withTimezone: true,
    }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_events_service').on(table.service),
    index('idx_events_event_type').on(table.eventType),
    index('idx_events_actor').on(table.actorType, table.actorId),
    index('idx_events_resource').on(table.resourceType, table.resourceId),
    index('idx_events_request').on(table.requestId),
    index('idx_events_timestamp').on(table.eventTimestamp),
  ],
);

export const apiKeys = pgTable(
  'api_keys',
  {
    id: text('id').primaryKey(),
    serviceName: text('service_name').notNull(),
    keyHash: text('key_hash').notNull(),
    isActive: boolean().default(true).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_api_keys_key_hash').on(table.keyHash),
    index('idx_api_keys_service_name').on(table.serviceName),
  ],
);
