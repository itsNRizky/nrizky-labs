export type EventFilters = {
  service?: string;
  eventType?: string;
  actorId?: string;
  resourceId?: string;
  from?: Date;
  to?: Date;
  limit?: number;
  cursor?: string;
};

export type CreateEventInput = {
  eventType: string;
  service: string;
  eventTimestamp: Date;
  requestId?: string;
  actorType?: string;
  actorId?: string;
  resourceType?: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
};
