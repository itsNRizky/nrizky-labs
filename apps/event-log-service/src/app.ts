import { Hono } from 'hono';

import { AppError, ValidationError } from './lib/error.js';
import { db } from './db/client.js';
import { sql } from 'drizzle-orm';
import { EventRepository } from './repositories/event.repository.js';
import { EventService } from './services/event.service.js';
import { EventController } from './controllers/event.controller.js';
import { validate } from './middlewares/validate.js';
import {
  createEventSchema,
  getEventsSchema,
} from './validators/event.validator.js';
import { ApiKeyRepository } from './repositories/apiKey.repository.js';
import { ApiKeyService } from './services/apiKey.service.js';
import { auth } from './middlewares/auth.js';

export const app = new Hono();
const eventRepository = new EventRepository(db);
const eventService = new EventService(eventRepository);
const eventController = new EventController(eventService);

const apiKeyRepository = new ApiKeyRepository(db);
const apiKeyService = new ApiKeyService(apiKeyRepository);

app.onError((err, c) => {
  if (err instanceof ValidationError) {
    return c.json(
      {
        error: {
          code: err.code,
          message: err.message,
          details: err.details,
        },
      },
      err.statusCode,
    );
  }
  if (err instanceof AppError) {
    return c.json(
      {
        error: {
          code: err.code,
          message: err.message,
        },
      },
      err.statusCode,
    );
  }

  console.error(err);
  return c.json(
    {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Unexpected error happened',
      },
    },
    500,
  );
});

app.get('/', (c) => {
  return c.text('Hello Hono!');
});

app.get('/health', async (c) => {
  try {
    await db.execute(sql`SELECT 1`);
    return c.json(
      {
        status: 'healthy',
        timestamp: new Date().toISOString(),
      },
      200,
    );
  } catch {
    return c.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
      },
      503,
    );
  }
});

app.post(
  '/events',
  auth(apiKeyService),
  validate('json', createEventSchema),
  (c) => eventController.createEvent(c),
);
app.get(
  '/events',
  auth(apiKeyService),
  validate('query', getEventsSchema),
  (c) => eventController.getEvents(c),
);
