# Event Log Service

A centralized event logging service that captures and queries events from multiple backend services. Built with a layered architecture for clean separation of concerns.

## Stack

- **Runtime:** Node.js
- **Framework:** Hono
- **Database:** PostgreSQL
- **ORM:** Drizzle
- **Validation:** Zod
- **ID Strategy:** ULID (time-sortable)

## Architecture

```
Route -> Auth Middleware -> Validator -> Controller -> Service -> Repository -> DB
```

- **Auth Middleware** - Validates API key (SHA-256 hashed), attaches `serviceName` to context
- **Validator (Zod)** - Validates request shape, transforms data (e.g., nested actor/resource to flat columns)
- **Controller** - Thin HTTP layer, extracts validated data from context, returns responses
- **Service** - Business logic (ULID generation, service-match check)
- **Repository** - Database queries via Drizzle ORM

## API Contract

All endpoints (except `/health`) require the `X-API-KEY` header.

### `GET /health`

Health check endpoint. Probes the database connection.

**Response (200):**
```json
{
  "status": "healthy",
  "timestamp": "2026-03-29T12:00:00.000Z"
}
```

**Response (503):**
```json
{
  "status": "unhealthy",
  "timestamp": "2026-03-29T12:00:00.000Z"
}
```

### `POST /events`

Create a new event log entry. The `service` field in the payload must match the service associated with the API key.

**Headers:**
```
X-API-KEY: <raw-api-key>
```

**Request Body:**
```json
{
  "eventType": "user.login",
  "service": "auth-service",
  "eventTimestamp": "2026-03-29T12:00:00.000Z",
  "requestId": "req-abc-123",
  "actor": {
    "type": "user",
    "id": "user-456"
  },
  "resource": {
    "type": "session",
    "id": "session-789"
  },
  "metadata": {
    "ip": "192.168.1.1",
    "userAgent": "Mozilla/5.0"
  }
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `eventType` | string | Yes | Event type (e.g., `user.login`, `product.created`) |
| `service` | string | Yes | Source service name |
| `eventTimestamp` | ISO 8601 | Yes | When the event occurred in the source system |
| `requestId` | string | No | Idempotency/tracing key |
| `actor` | object | No | Who performed the action (must include both `type` and `id` if provided) |
| `resource` | object | No | What was acted upon (must include both `type` and `id` if provided) |
| `metadata` | object | No | Arbitrary key-value data |

**Response (201):**
```json
{
  "data": {
    "eventId": "01HXYZ...",
    "eventType": "user.login",
    "service": "auth-service",
    "eventTimestamp": "2026-03-29T12:00:00.000Z",
    "actorType": "user",
    "actorId": "user-456",
    "resourceType": "session",
    "resourceId": "session-789",
    "requestId": "req-abc-123",
    "metadata": { "ip": "192.168.1.1", "userAgent": "Mozilla/5.0" },
    "createdAt": "2026-03-29T12:00:01.000Z"
  }
}
```

### `GET /events`

Query events with optional filters. Supports cursor-based pagination.

**Headers:**
```
X-API-KEY: <raw-api-key>
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `service` | string | Filter by source service |
| `eventType` | string | Filter by event type |
| `actorId` | string | Filter by actor ID |
| `resourceId` | string | Filter by resource ID |
| `from` | ISO 8601 | Events after this timestamp |
| `to` | ISO 8601 | Events before this timestamp |
| `limit` | number (1-100) | Results per page (default: 50) |
| `cursor` | string | Cursor for next page |

**Response (200):**
```json
{
  "data": {
    "events": [
      {
        "eventId": "01HXYZ...",
        "eventType": "user.login",
        "service": "auth-service",
        "eventTimestamp": "2026-03-29T12:00:00.000Z",
        "actorType": "user",
        "actorId": "user-456",
        "resourceType": null,
        "resourceId": null,
        "requestId": null,
        "metadata": null,
        "createdAt": "2026-03-29T12:00:01.000Z"
      }
    ],
    "nextCursor": "01HXYW..."
  }
}
```

## Error Responses

All errors follow a consistent shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request",
    "details": [
      { "field": "eventType", "message": "eventType is required" }
    ]
  }
}
```

| Code | Status | Description |
|------|--------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request payload (includes `details` array) |
| `AUTH_ERROR` | 401 | Missing or invalid API key |
| `NOT_FOUND` | 404 | Resource not found |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

## Setup

```bash
# Install dependencies
npm install

# Run database migrations
npx drizzle-kit generate
npx drizzle-kit migrate

# Start dev server
npm run dev
# -> http://localhost:3000
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
