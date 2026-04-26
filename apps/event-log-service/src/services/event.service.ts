import { ulid } from 'ulid';
import type { CreateEventInput, EventFilters } from '../lib/types.js';
import { EventRepository } from '../repositories/event.repository.js';
import { AuthError } from '../lib/error.js';

export class EventService {
  constructor(private eventRepository: EventRepository) {}

  async getEvents(filters: EventFilters) {
    return this.eventRepository.getEvents(filters);
  }

  async createEvent(input: CreateEventInput, authenticatedService: string) {
    const isPlayground = input.service.startsWith('playground-');
    if (input.service !== authenticatedService && !isPlayground) {
      throw new AuthError('API key does not belong to this service');
    }

    const eventId = ulid();
    return this.eventRepository.createEvent({
      eventId,
      ...input,
    });
  }
}
