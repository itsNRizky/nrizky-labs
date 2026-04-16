import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { app } from '../app.js';
import { db } from '../db/client.js';
import { events, apiKeys } from '../db/schema.js';
import { createHash } from 'crypto';

const TEST_API_KEY = 'test-key-12345';
const TEST_KEY_HASH = createHash('sha256').update(TEST_API_KEY).digest('hex');

const TEST_DIFFERENT_API_KEY = 'test-key-1234567';
const TEST_DIFFERENT_KEY_HASH = createHash('sha256')
  .update(TEST_DIFFERENT_API_KEY)
  .digest('hex');

beforeAll(async () => {
  // Clean slate
  await db.delete(events);
  await db.delete(apiKeys);

  await db.insert(apiKeys).values([
    {
      id: 'test-key-id',
      serviceName: 'test-service',
      keyHash: TEST_KEY_HASH,
    },
    {
      id: 'test-key-id-1',
      serviceName: 'different-service',
      keyHash: TEST_DIFFERENT_KEY_HASH,
    },
  ]);
});

beforeEach(async () => {
  await db.delete(events);
});

afterAll(async () => {
  await db.delete(events);
  await db.delete(apiKeys);
});

describe('POST /events', () => {
  it('should return 401 when no API key provided', async () => {
    const res = await app.request('/events', {
      method: 'POST',
    });
    expect(res.status).toBe(401);
  });

  it('should return 401 if API key mismatch', async () => {
    const res = await app.request('/events', {
      method: 'POST',
      headers: {
        'X-API-KEY': TEST_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        eventType: 'test.test',
        service: 'wrong-service',
        eventTimestamp: '2026-03-31T12:00:00.000Z',
      }),
    });
    expect(res.status).toBe(401);
  });

  it('should return 400 if required fields missing', async () => {
    const res = await app.request('/events', {
      method: 'POST',
      headers: {
        'X-API-KEY': TEST_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service: 'test-service',
      }),
    });
    expect(res.status).toBe(400);
  });

  it('should return 201 if event is created successfully', async () => {
    const res = await app.request('/events', {
      method: 'POST',
      headers: {
        'X-API-KEY': TEST_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        eventType: 'test.test',
        service: 'test-service',
        eventTimestamp: '2026-03-31T12:00:00.000Z',
      }),
    });
    expect(res.status).toBe(201);
  });
});

describe('GET /events', () => {
  it('should return 401 when no API key provided', async () => {
    const res = await app.request('/events', {
      method: 'GET',
    });

    expect(res.status).toBe(401);
  });

  it('should return 200 and return events', async () => {
    // Seed an event for this specific test
    await app.request('/events', {
      method: 'POST',
      headers: {
        'X-API-KEY': TEST_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        eventType: 'test.test',
        service: 'test-service',
        eventTimestamp: '2026-03-31T12:00:00.000Z',
      }),
    });

    const res = await app.request('/events', {
      method: 'GET',
      headers: {
        'X-API-KEY': TEST_API_KEY,
        'Content-Type': 'application/json',
      },
    });

    const body = await res.json();
    expect(res.status).toBe(200);

    expect(body.data.events.length).toBe(1);
    expect(body.data.events[0].eventType).toBe('test.test');
    expect(body.data.events[0].service).toBe('test-service');
    expect(body.data.events[0].eventId).toBeDefined();
  });

  it('should return empty array when no events match', async () => {
    const res = await app.request('/events?service=wrong-service', {
      method: 'GET',
      headers: {
        'X-API-KEY': TEST_API_KEY,
        'Content-Type': 'application/json',
      },
    });
    const body = await res.json();

    expect(body.data.events.length).toBe(0);
  });

  it('should filter by service', async () => {
    // Seed events for two different services
    await app.request('/events', {
      method: 'POST',
      headers: {
        'X-API-KEY': TEST_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        eventType: 'test.test',
        service: 'test-service',
        eventTimestamp: '2026-03-31T12:00:00.000Z',
      }),
    });

    await app.request('/events', {
      method: 'POST',
      headers: {
        'X-API-KEY': TEST_DIFFERENT_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        eventType: 'test.test',
        service: 'different-service',
        eventTimestamp: '2026-03-31T12:00:00.000Z',
      }),
    });

    const res = await app.request('/events?service=different-service', {
      method: 'GET',
      headers: {
        'X-API-KEY': TEST_DIFFERENT_API_KEY,
        'Content-Type': 'application/json',
      },
    });

    const body = await res.json();
    expect(body.data.events.length).toBe(1);
    expect(body.data.events[0].service).toBe('different-service');
  });
});
