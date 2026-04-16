export type ServiceStatus = "live" | "coming-soon";

export interface ServiceEntry {
  name: string;
  slug: string;
  description: string;
  status: ServiceStatus;
}

export const services: ServiceEntry[] = [
  {
    name: "Event Log",
    slug: "event-log",
    description: "Centralized event logging with cursor pagination and ULID-based ordering",
    status: "live",
  },
  {
    name: "Webhook Delivery",
    slug: "webhook-delivery",
    description: "Reliable webhook delivery with retries and dead letter queues",
    status: "coming-soon",
  },
  {
    name: "Rate Limiter",
    slug: "rate-limiter",
    description: "Distributed rate limiting with Redis",
    status: "coming-soon",
  },
  {
    name: "Idempotency Keys",
    slug: "idempotency-keys",
    description: "Request deduplication for safe retries",
    status: "coming-soon",
  },
  {
    name: "Feature Flags",
    slug: "feature-flags",
    description: "Runtime feature toggling with evaluation rules",
    status: "coming-soon",
  },
];
