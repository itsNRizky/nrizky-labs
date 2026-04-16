import type { Context } from 'hono';
import type { EventService } from '../services/event.service.js';
import type { CreateEventInput, EventFilters } from '../lib/types.js';

export class EventController {
  constructor(private eventService: EventService) {}

  async createEvent(c: Context) {
    const body = c.get('validatedData') as CreateEventInput;
    const serviceName = c.get('serviceName') as string;
    const event = await this.eventService.createEvent(body, serviceName);
    return c.json({ data: event }, 201);
  }

  async getEvents(c: Context) {
    const filters = c.get('validatedData') as EventFilters;
    const result = await this.eventService.getEvents(filters);
    return c.json({ data: result }, 200);
  }
}
