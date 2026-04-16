import z from 'zod';

export const createEventSchema = z
  .object({
    eventType: z.string().min(1, { error: 'eventType is required' }),
    service: z.string().min(1, { error: 'service is required' }),
    eventTimestamp: z.iso.datetime().transform((s) => new Date(s)),
    actor: z
      .object({
        type: z.string(),
        id: z.string(),
      })
      .optional(),
    resource: z
      .object({
        type: z.string(),
        id: z.string(),
      })
      .optional(),
    requestId: z.string().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })
  .transform((data) => ({
    eventType: data.eventType,
    service: data.service,
    eventTimestamp: data.eventTimestamp,
    actorType: data.actor?.type,
    actorId: data.actor?.id,
    resourceType: data.resource?.type,
    resourceId: data.resource?.id,
    requestId: data.requestId,
    metadata: data.metadata,
  }));

export const getEventsSchema = z.object({
  service: z.string().optional(),
  eventType: z.string().optional(),
  actorId: z.string().optional(),
  resourceId: z.string().optional(),
  from: z.iso
    .datetime()
    .transform((s) => new Date(s))
    .optional(),
  to: z.iso
    .datetime()
    .transform((s) => new Date(s))
    .optional(),
  limit: z
    .string()
    .transform((s) => parseInt(s, 10))
    .pipe(z.number().min(1).max(100))
    .optional(),
  cursor: z.string().optional(),
});
