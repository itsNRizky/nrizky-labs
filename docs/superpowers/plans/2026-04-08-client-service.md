# Client Service Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the labs.nrizky.com frontend — a Next.js app with shadcn, themed with the portfolio's design tokens, serving as a dashboard for backend service experiments.

**Architecture:** Next.js App Router with `src/` directory, shadcn components partially reskinned with portfolio design tokens (Fraunces + DM Sans fonts, warm palette). Next.js API routes proxy authenticated requests to backend services. Single-screen landing page + per-service pages with playground and documentation sections.

**Tech Stack:** Next.js (latest), React 19, Tailwind CSS v4, shadcn/ui, next-themes, TypeScript

---

## File Structure

```
apps/client-service/
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # Root layout (fonts, ThemeProvider)
│   │   ├── globals.css                   # shadcn vars + portfolio token overrides
│   │   ├── page.tsx                      # Landing page
│   │   ├── event-log/
│   │   │   └── page.tsx                  # Event Log service page
│   │   └── api/
│   │       └── event-log/
│   │           ├── events/route.ts       # Proxy: POST + GET /events
│   │           └── health/route.ts       # Proxy: GET /health
│   ├── components/
│   │   ├── landing/
│   │   │   ├── Hero.tsx                  # Centered hero text
│   │   │   ├── ServiceList.tsx           # Service names with status dots
│   │   │   └── Footer.tsx                # GitHub + portfolio links
│   │   ├── event-log/
│   │   │   ├── EventPlayground.tsx       # Responsive container (form + table)
│   │   │   ├── CreateEventForm.tsx       # Constrained POST form
│   │   │   ├── EventTable.tsx            # Filterable event table with pagination
│   │   │   ├── EventFilters.tsx          # Filter controls for GET
│   │   │   └── docs/
│   │   │       ├── ArchitectureDiagram.tsx
│   │   │       ├── DesignDecisions.tsx
│   │   │       ├── ApiReference.tsx
│   │   │       └── TechStack.tsx
│   │   ├── ui/                           # shadcn components (auto-generated)
│   │   └── ThemeToggle.tsx               # Dark/light mode toggle
│   ├── config/
│   │   └── services.ts                   # Service registry (name, slug, status)
│   └── lib/
│       ├── utils.ts                      # shadcn cn() utility
│       └── api.ts                        # Client-side fetch helpers for proxy
├── public/
├── next.config.ts
├── tailwind.config.ts                    # If needed beyond CSS config
├── components.json                       # shadcn config
├── tsconfig.json
├── package.json
├── Dockerfile
└── .env.local                            # EVENT_LOG_API_URL, EVENT_LOG_API_KEY
```

---

## Task 1: Project Scaffolding

**Files:**
- Create: `apps/client-service/` (via create-next-app)
- Modify: `package.json` (root — workspace already covers `apps/*`)

- [ ] **Step 1: Scaffold Next.js project**

```bash
cd /Users/nrizky-sera/Projects/NRizky/nrizky-labs
npx create-next-app@latest apps/client-service --typescript --tailwind --eslint --app --src-dir --turbopack --skip-install
```

When prompted:
- Would you like to use `src/` directory? **Yes**
- Would you like to use App Router? **Yes**
- Would you like to use Turbopack? **Yes**
- Would you like to customize import alias? **No** (keep default `@/`)

- [ ] **Step 2: Install dependencies from root**

```bash
cd /Users/nrizky-sera/Projects/NRizky/nrizky-labs
npm install
```

This installs client-service deps via the npm workspace.

- [ ] **Step 3: Verify the app runs**

```bash
npm run dev --workspace=apps/client-service
```

Expected: Next.js dev server starts on http://localhost:3000 (or next available port). Stop after verifying.

- [ ] **Step 4: Commit**

```bash
git add apps/client-service/ package-lock.json
git commit -m "feat(client-service): scaffold Next.js project"
```

---

## Task 2: shadcn Setup + Theme Configuration

**Files:**
- Create: `apps/client-service/components.json` (via shadcn init)
- Modify: `apps/client-service/src/app/globals.css`
- Create: `apps/client-service/src/lib/utils.ts`

- [ ] **Step 1: Initialize shadcn**

```bash
cd /Users/nrizky-sera/Projects/NRizky/nrizky-labs/apps/client-service
npx shadcn@latest init
```

When prompted:
- Style: **New York**
- Base color: **Stone** (closest to the warm palette)
- CSS variables: **Yes**

This creates `components.json`, `src/lib/utils.ts` (with `cn()`), and updates `globals.css` with shadcn CSS variables.

- [ ] **Step 2: Install next-themes**

```bash
cd /Users/nrizky-sera/Projects/NRizky/nrizky-labs
npm install next-themes --workspace=apps/client-service
```

- [ ] **Step 3: Override globals.css with portfolio tokens mapped to shadcn variables**

Replace the contents of `apps/client-service/src/app/globals.css` with:

```css
@import "tailwindcss";
@import "tw-animate/css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  /* Portfolio Font Families */
  --font-headline: "Fraunces", serif;
  --font-body: "DM Sans", sans-serif;

  /* Portfolio Font Sizes */
  --font-size-xs: 11px;
  --font-size-sm: 12px;
  --font-size-base: 14px;
  --font-size-md: 15px;
  --font-size-lg: 16px;
  --font-size-xl: 32px;

  /* Portfolio Line Heights */
  --line-height-headline: 1.45;
  --line-height-body: 1.75;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.6;

  /* shadcn required radius */
  --radius: 0.625rem;

  /* shadcn color tokens — light mode (portfolio warm palette) */
  --color-background: hsl(40 10% 98%);
  --color-foreground: hsl(0 0% 10%);
  --color-card: hsl(0 0% 100%);
  --color-card-foreground: hsl(0 0% 10%);
  --color-popover: hsl(0 0% 100%);
  --color-popover-foreground: hsl(0 0% 10%);
  --color-primary: hsl(30 7% 44%);
  --color-primary-foreground: hsl(0 0% 100%);
  --color-secondary: hsl(40 6% 96%);
  --color-secondary-foreground: hsl(0 0% 10%);
  --color-muted: hsl(40 6% 96%);
  --color-muted-foreground: hsl(0 0% 40%);
  --color-accent: hsl(40 6% 93%);
  --color-accent-foreground: hsl(0 0% 10%);
  --color-destructive: hsl(0 84% 60%);
  --color-destructive-foreground: hsl(0 0% 100%);
  --color-border: hsl(40 6% 90%);
  --color-input: hsl(40 6% 90%);
  --color-ring: hsl(30 7% 44%);

  /* Status colors */
  --color-status-live: hsl(142 71% 45%);
  --color-status-coming: hsl(48 96% 53%);
}

/* Dark mode overrides */
.dark {
  --color-background: hsl(30 5% 10%);
  --color-foreground: hsl(40 10% 90%);
  --color-card: hsl(30 5% 13%);
  --color-card-foreground: hsl(40 10% 90%);
  --color-popover: hsl(30 5% 13%);
  --color-popover-foreground: hsl(40 10% 90%);
  --color-primary: hsl(30 10% 60%);
  --color-primary-foreground: hsl(30 5% 10%);
  --color-secondary: hsl(30 5% 16%);
  --color-secondary-foreground: hsl(40 10% 90%);
  --color-muted: hsl(30 5% 16%);
  --color-muted-foreground: hsl(40 6% 60%);
  --color-accent: hsl(30 5% 18%);
  --color-accent-foreground: hsl(40 10% 90%);
  --color-destructive: hsl(0 62% 50%);
  --color-destructive-foreground: hsl(0 0% 100%);
  --color-border: hsl(30 5% 20%);
  --color-input: hsl(30 5% 20%);
  --color-ring: hsl(30 10% 60%);

  --color-status-live: hsl(142 71% 45%);
  --color-status-coming: hsl(48 96% 53%);
}

/* Base styles */
* {
  box-sizing: border-box;
}

body {
  font-family: var(--font-body);
}
```

Note: The HSL values above are conversions from the portfolio hex values:
- `#fafaf9` → `hsl(40 10% 98%)` (background)
- `#1a1a1a` → `hsl(0 0% 10%)` (foreground)
- `#7a7268` → `hsl(30 7% 44%)` (primary/accent — the taupe)
- `#e8e8e6` → `hsl(40 6% 90%)` (border)
- `#f5f5f4` → `hsl(40 6% 96%)` (muted/secondary)
- Dark mode uses warm dark grays (hsl with 30deg hue, low saturation) to keep warmth.

- [ ] **Step 4: Set up fonts and ThemeProvider in root layout**

Replace `apps/client-service/src/app/layout.tsx` with:

```tsx
import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Novian's Engineering Lab",
    template: "%s | NRizky Labs",
  },
  description:
    "Experiments in building scalable and reliable backend services.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${dmSans.variable} ${fraunces.variable} bg-background text-foreground font-[family-name:var(--font-dm-sans)] antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 5: Verify theme loads correctly**

```bash
npm run dev --workspace=apps/client-service
```

Expected: App runs with warm off-white background, DM Sans body text. No errors in console.

- [ ] **Step 6: Commit**

```bash
git add apps/client-service/
git commit -m "feat(client-service): configure shadcn with portfolio design tokens and dark mode"
```

---

## Task 3: Service Config + Landing Page

**Files:**
- Create: `apps/client-service/src/config/services.ts`
- Create: `apps/client-service/src/components/landing/Hero.tsx`
- Create: `apps/client-service/src/components/landing/ServiceList.tsx`
- Create: `apps/client-service/src/components/landing/Footer.tsx`
- Modify: `apps/client-service/src/app/page.tsx`

- [ ] **Step 1: Add shadcn button component (needed for theme toggle later)**

```bash
cd /Users/nrizky-sera/Projects/NRizky/nrizky-labs/apps/client-service
npx shadcn@latest add button
```

- [ ] **Step 2: Create service config**

Create `apps/client-service/src/config/services.ts`:

```ts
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
```

- [ ] **Step 3: Create Hero component**

Create `apps/client-service/src/components/landing/Hero.tsx`:

```tsx
export function Hero() {
  return (
    <div className="text-center">
      <h1 className="font-[family-name:var(--font-fraunces)] text-[32px] leading-[1.45] font-semibold tracking-tight">
        Novian&apos;s Engineering Lab
      </h1>
      <p className="mt-2 text-muted-foreground text-[14px]">
        Experiments in building scalable and reliable services
      </p>
    </div>
  );
}
```

- [ ] **Step 4: Create ServiceList component**

Create `apps/client-service/src/components/landing/ServiceList.tsx`:

```tsx
import Link from "next/link";
import { services } from "@/config/services";

export function ServiceList() {
  return (
    <ul className="w-full max-w-md space-y-3">
      {services.map((service) => (
        <li key={service.slug}>
          {service.status === "live" ? (
            <Link
              href={`/${service.slug}`}
              className="group flex items-center gap-3 transition-colors hover:text-primary"
            >
              <span className="text-[14px]">{service.name}</span>
              <span className="h-px flex-1 bg-border transition-colors group-hover:bg-primary/40" />
              <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                Live
                <span className="inline-block h-2 w-2 rounded-full bg-status-live" />
              </span>
            </Link>
          ) : (
            <div className="flex items-center gap-3 text-muted-foreground/50">
              <span className="text-[14px]">{service.name}</span>
              <span className="h-px flex-1 bg-border/50" />
              <span className="flex items-center gap-1.5 text-[12px]">
                Coming Soon
                <span className="inline-block h-2 w-2 rounded-full bg-status-coming" />
              </span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
```

- [ ] **Step 5: Create Footer component**

Create `apps/client-service/src/components/landing/Footer.tsx`:

```tsx
export function Footer() {
  return (
    <footer className="flex gap-4 text-[12px] text-muted-foreground">
      <a
        href="https://github.com/itsNRizky"
        target="_blank"
        rel="noopener noreferrer"
        className="transition-colors hover:text-foreground"
      >
        GitHub
      </a>
      <span className="text-border">·</span>
      <a
        href="https://nrizky.com"
        target="_blank"
        rel="noopener noreferrer"
        className="transition-colors hover:text-foreground"
      >
        Portfolio
      </a>
    </footer>
  );
}
```

- [ ] **Step 6: Create ThemeToggle component**

Create `apps/client-service/src/components/ThemeToggle.tsx`:

```tsx
"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-6 w-6" />;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="text-muted-foreground transition-colors hover:text-foreground text-[14px]"
      aria-label="Toggle theme"
    >
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}
```

- [ ] **Step 7: Build the landing page**

Replace `apps/client-service/src/app/page.tsx` with:

```tsx
import { Hero } from "@/components/landing/Hero";
import { ServiceList } from "@/components/landing/ServiceList";
import { Footer } from "@/components/landing/Footer";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Home() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-10 px-6">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>
      <Hero />
      <ServiceList />
      <Footer />
    </main>
  );
}
```

- [ ] **Step 8: Verify landing page**

```bash
npm run dev --workspace=apps/client-service
```

Expected: Single-screen centered layout. "Novian's Engineering Lab" in Fraunces, service list with lines and status dots, footer with GitHub/Portfolio links. Theme toggle works. "Event Log" is a clickable link, others are dimmed.

- [ ] **Step 9: Commit**

```bash
git add apps/client-service/src/
git commit -m "feat(client-service): add landing page with service list and theme toggle"
```

---

## Task 4: API Proxy Routes

**Files:**
- Create: `apps/client-service/src/app/api/event-log/events/route.ts`
- Create: `apps/client-service/src/app/api/event-log/health/route.ts`
- Create: `apps/client-service/.env.local`

- [ ] **Step 1: Create .env.local with backend connection details**

Create `apps/client-service/.env.local`:

```
EVENT_LOG_API_URL=http://localhost:3000
EVENT_LOG_API_KEY=your-api-key-here
```

Note: On production, `EVENT_LOG_API_URL` points to the internal Docker network address (e.g., `http://event-log-service:3000`). The API key is the plaintext key whose SHA-256 hash is stored in the `api_keys` table.

- [ ] **Step 2: Create events proxy route (POST + GET)**

Create `apps/client-service/src/app/api/event-log/events/route.ts`:

```ts
import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.EVENT_LOG_API_URL;
const API_KEY = process.env.EVENT_LOG_API_KEY;

export async function POST(request: NextRequest) {
  if (!API_URL || !API_KEY) {
    return NextResponse.json(
      { error: { code: "CONFIG_ERROR", message: "Service not configured" } },
      { status: 503 }
    );
  }

  const body = await request.json();

  const response = await fetch(`${API_URL}/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY,
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}

export async function GET(request: NextRequest) {
  if (!API_URL || !API_KEY) {
    return NextResponse.json(
      { error: { code: "CONFIG_ERROR", message: "Service not configured" } },
      { status: 503 }
    );
  }

  const { searchParams } = request.nextUrl;
  const url = new URL("/events", API_URL);
  searchParams.forEach((value, key) => url.searchParams.set(key, value));

  const response = await fetch(url.toString(), {
    headers: { "X-API-KEY": API_KEY },
  });

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
```

- [ ] **Step 3: Create health proxy route**

Create `apps/client-service/src/app/api/event-log/health/route.ts`:

```ts
import { NextResponse } from "next/server";

const API_URL = process.env.EVENT_LOG_API_URL;

export async function GET() {
  if (!API_URL) {
    return NextResponse.json(
      { status: "unhealthy", timestamp: new Date().toISOString() },
      { status: 503 }
    );
  }

  try {
    const response = await fetch(`${API_URL}/health`);
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { status: "unhealthy", timestamp: new Date().toISOString() },
      { status: 503 }
    );
  }
}
```

- [ ] **Step 4: Create client-side fetch helpers**

Create `apps/client-service/src/lib/api.ts`:

```ts
export interface EventLogEvent {
  eventId: string;
  eventType: string;
  service: string;
  eventTimestamp: string;
  actorType: string | null;
  actorId: string | null;
  resourceType: string | null;
  resourceId: string | null;
  requestId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface CreateEventPayload {
  eventType: string;
  service: string;
  eventTimestamp: string;
  actor?: { type: string; id: string };
  resource?: { type: string; id: string };
  metadata?: Record<string, unknown>;
}

export interface EventFilters {
  service?: string;
  eventType?: string;
  actorId?: string;
  resourceId?: string;
  from?: string;
  to?: string;
  limit?: string;
  cursor?: string;
}

export async function createEvent(payload: CreateEventPayload) {
  const res = await fetch("/api/event-log/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function getEvents(filters: EventFilters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const res = await fetch(`/api/event-log/events?${params.toString()}`);
  return res.json();
}

export async function getHealth() {
  const res = await fetch("/api/event-log/health");
  return res.json();
}
```

- [ ] **Step 5: Commit**

```bash
git add apps/client-service/src/app/api/ apps/client-service/src/lib/api.ts
git commit -m "feat(client-service): add API proxy routes for event-log-service"
```

Note: Do NOT commit `.env.local` — it contains the API key.

---

## Task 5: Event Log Page — Playground (Create Event Form)

**Files:**
- Create: `apps/client-service/src/app/event-log/page.tsx`
- Create: `apps/client-service/src/components/event-log/EventPlayground.tsx`
- Create: `apps/client-service/src/components/event-log/CreateEventForm.tsx`

- [ ] **Step 1: Add shadcn components needed for the form**

```bash
cd /Users/nrizky-sera/Projects/NRizky/nrizky-labs/apps/client-service
npx shadcn@latest add select input label badge separator
```

- [ ] **Step 2: Create CreateEventForm component**

Create `apps/client-service/src/components/event-log/CreateEventForm.tsx`:

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createEvent } from "@/lib/api";

const EVENT_TYPES = [
  "user.login",
  "user.signup",
  "order.created",
  "order.completed",
  "payment.processed",
  "page.viewed",
];

const ACTORS = [
  { type: "user", id: "user-101" },
  { type: "user", id: "user-202" },
  { type: "system", id: "admin-1" },
];

const RESOURCES = [
  { type: "order", id: "order-5001" },
  { type: "page", id: "/home" },
  { type: "payment", id: "pay-3001" },
];

interface CreateEventFormProps {
  onEventCreated: () => void;
}

export function CreateEventForm({ onEventCreated }: CreateEventFormProps) {
  const [eventType, setEventType] = useState("");
  const [actorIndex, setActorIndex] = useState<string>("");
  const [resourceIndex, setResourceIndex] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const actor = actorIndex !== "" ? ACTORS[Number(actorIndex)] : undefined;
    const resource =
      resourceIndex !== "" ? RESOURCES[Number(resourceIndex)] : undefined;

    const result = await createEvent({
      eventType,
      service: "labs-demo",
      eventTimestamp: new Date().toISOString(),
      actor,
      resource,
      metadata: { source: "playground" },
    });

    setLoading(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    setEventType("");
    setActorIndex("");
    setResourceIndex("");
    onEventCreated();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="font-[family-name:var(--font-fraunces)] text-[16px] font-semibold">
        Create Event
      </h3>

      <div className="space-y-2">
        <Label htmlFor="eventType" className="text-[12px]">
          Event Type
        </Label>
        <Select value={eventType} onValueChange={setEventType} required>
          <SelectTrigger id="eventType">
            <SelectValue placeholder="Select event type" />
          </SelectTrigger>
          <SelectContent>
            {EVENT_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="actor" className="text-[12px]">
          Actor (optional)
        </Label>
        <Select value={actorIndex} onValueChange={setActorIndex}>
          <SelectTrigger id="actor">
            <SelectValue placeholder="Select actor" />
          </SelectTrigger>
          <SelectContent>
            {ACTORS.map((actor, i) => (
              <SelectItem key={i} value={String(i)}>
                {actor.type}:{actor.id}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="resource" className="text-[12px]">
          Resource (optional)
        </Label>
        <Select value={resourceIndex} onValueChange={setResourceIndex}>
          <SelectTrigger id="resource">
            <SelectValue placeholder="Select resource" />
          </SelectTrigger>
          <SelectContent>
            {RESOURCES.map((resource, i) => (
              <SelectItem key={i} value={String(i)}>
                {resource.type}:{resource.id}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-[12px]">Timestamp</Label>
        <Input value="Now (auto-generated)" disabled className="text-[13px]" />
      </div>

      {error && <p className="text-[12px] text-destructive">{error}</p>}

      <Button type="submit" disabled={!eventType || loading} className="w-full">
        {loading ? "Sending..." : "Send Event"}
      </Button>
    </form>
  );
}
```

- [ ] **Step 3: Create EventPlayground container**

Create `apps/client-service/src/components/event-log/EventPlayground.tsx`:

```tsx
"use client";

import { useState } from "react";
import { CreateEventForm } from "./CreateEventForm";
import { Separator } from "@/components/ui/separator";

export function EventPlayground() {
  const [refreshKey, setRefreshKey] = useState(0);

  function handleEventCreated() {
    setRefreshKey((prev) => prev + 1);
  }

  return (
    <section className="w-full">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="w-full lg:w-80 lg:shrink-0">
          <CreateEventForm onEventCreated={handleEventCreated} />
        </div>
        <Separator orientation="vertical" className="hidden lg:block" />
        <Separator orientation="horizontal" className="lg:hidden" />
        <div className="flex-1 min-w-0">
          <p className="text-muted-foreground text-[13px]">
            Event table coming next...
          </p>
          <p className="text-muted-foreground text-[12px]">
            Refresh key: {refreshKey}
          </p>
        </div>
      </div>
    </section>
  );
}
```

The `refreshKey` will be passed to EventTable (Task 6) to trigger re-fetching after a new event is created.

- [ ] **Step 4: Create the Event Log page**

Create `apps/client-service/src/app/event-log/page.tsx`:

```tsx
import { Badge } from "@/components/ui/badge";
import { EventPlayground } from "@/components/event-log/EventPlayground";

export const metadata = {
  title: "Event Log",
};

export default function EventLogPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-10">
        <h1 className="font-[family-name:var(--font-fraunces)] text-[24px] font-semibold">
          Event Log Service
        </h1>
        <p className="mt-1 text-muted-foreground text-[14px]">
          Centralized event logging with cursor pagination and ULID-based ordering
        </p>
        <div className="mt-3 flex gap-2">
          <Badge variant="secondary">Node.js</Badge>
          <Badge variant="secondary">Hono</Badge>
          <Badge variant="secondary">PostgreSQL</Badge>
          <Badge variant="secondary">Drizzle</Badge>
        </div>
      </div>

      <EventPlayground />

      {/* Documentation sections will be added in Task 7 */}
    </main>
  );
}
```

- [ ] **Step 5: Verify form renders**

```bash
npm run dev --workspace=apps/client-service
```

Navigate to `/event-log`. Expected: Page header with title, description, tech badges. Below it, the Create Event form on the left with dropdowns. Placeholder text on the right. Responsive — stacks on mobile.

- [ ] **Step 6: Commit**

```bash
git add apps/client-service/src/
git commit -m "feat(client-service): add event log page with create event form"
```

---

## Task 6: Event Log Page — Event Table with Filters

**Files:**
- Create: `apps/client-service/src/components/event-log/EventFilters.tsx`
- Create: `apps/client-service/src/components/event-log/EventTable.tsx`
- Modify: `apps/client-service/src/components/event-log/EventPlayground.tsx`

- [ ] **Step 1: Add shadcn table component**

```bash
cd /Users/nrizky-sera/Projects/NRizky/nrizky-labs/apps/client-service
npx shadcn@latest add table
```

- [ ] **Step 2: Create EventFilters component**

Create `apps/client-service/src/components/event-log/EventFilters.tsx`:

```tsx
"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { EventFilters as Filters } from "@/lib/api";

const EVENT_TYPES = [
  "user.login",
  "user.signup",
  "order.created",
  "order.completed",
  "payment.processed",
  "page.viewed",
];

const SERVICES = ["labs-demo", "portfolio"];

interface EventFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export function EventFilters({ filters, onChange }: EventFiltersProps) {
  function updateFilter(key: keyof Filters, value: string) {
    const next = { ...filters };
    if (value === "all" || value === "") {
      delete next[key];
    } else {
      next[key] = value;
    }
    onChange(next);
  }

  function clearFilters() {
    onChange({});
  }

  const hasFilters = Object.keys(filters).length > 0;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1">
        <Label className="text-[11px] text-muted-foreground">Service</Label>
        <Select
          value={filters.service ?? "all"}
          onValueChange={(v) => updateFilter("service", v)}
        >
          <SelectTrigger className="h-8 w-32 text-[12px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All services</SelectItem>
            {SERVICES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-[11px] text-muted-foreground">Event Type</Label>
        <Select
          value={filters.eventType ?? "all"}
          onValueChange={(v) => updateFilter("eventType", v)}
        >
          <SelectTrigger className="h-8 w-36 text-[12px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {EVENT_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-[11px] text-muted-foreground">Actor ID</Label>
        <Input
          value={filters.actorId ?? ""}
          onChange={(e) => updateFilter("actorId", e.target.value)}
          placeholder="e.g. user-101"
          className="h-8 w-28 text-[12px]"
        />
      </div>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="h-8 text-[12px]"
        >
          Clear
        </Button>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Create EventTable component**

Create `apps/client-service/src/components/event-log/EventTable.tsx`:

```tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { EventFilters } from "./EventFilters";
import {
  getEvents,
  type EventLogEvent,
  type EventFilters as Filters,
} from "@/lib/api";

interface EventTableProps {
  refreshKey: number;
}

export function EventTable({ refreshKey }: EventTableProps) {
  const [events, setEvents] = useState<EventLogEvent[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [latestEventId, setLatestEventId] = useState<string | null>(null);

  const fetchEvents = useCallback(
    async (cursor?: string) => {
      setLoading(true);
      const params: Filters = { ...filters, limit: "20" };
      if (cursor) params.cursor = cursor;

      const result = await getEvents(params);
      setLoading(false);

      if (result.error) return;

      if (cursor) {
        setEvents((prev) => [...prev, ...result.data.events]);
      } else {
        setEvents(result.data.events);
        if (result.data.events.length > 0) {
          setLatestEventId(result.data.events[0].eventId);
        }
      }
      setNextCursor(result.data.nextCursor);
    },
    [filters]
  );

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents, refreshKey]);

  function handleFiltersChange(next: Filters) {
    setFilters(next);
    setNextCursor(undefined);
    setEvents([]);
  }

  function formatTimestamp(iso: string) {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  return (
    <div className="space-y-4">
      <h3 className="font-[family-name:var(--font-fraunces)] text-[16px] font-semibold">
        Event Feed
      </h3>

      <EventFilters filters={filters} onChange={handleFiltersChange} />

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-[12px]">Event Type</TableHead>
              <TableHead className="text-[12px]">Service</TableHead>
              <TableHead className="text-[12px]">Actor</TableHead>
              <TableHead className="text-[12px]">Resource</TableHead>
              <TableHead className="text-[12px]">Timestamp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.length === 0 && !loading && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-[13px] text-muted-foreground py-8"
                >
                  No events yet. Create one using the form.
                </TableCell>
              </TableRow>
            )}
            {events.map((event) => (
              <TableRow
                key={event.eventId}
                className={
                  event.eventId === latestEventId
                    ? "bg-primary/5 animate-pulse"
                    : ""
                }
              >
                <TableCell className="text-[13px] font-mono">
                  {event.eventType}
                </TableCell>
                <TableCell className="text-[13px]">{event.service}</TableCell>
                <TableCell className="text-[13px] text-muted-foreground">
                  {event.actorType
                    ? `${event.actorType}:${event.actorId}`
                    : "—"}
                </TableCell>
                <TableCell className="text-[13px] text-muted-foreground">
                  {event.resourceType
                    ? `${event.resourceType}:${event.resourceId}`
                    : "—"}
                </TableCell>
                <TableCell className="text-[13px] text-muted-foreground whitespace-nowrap">
                  {formatTimestamp(event.eventTimestamp)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {loading && (
        <p className="text-[12px] text-muted-foreground">Loading...</p>
      )}

      {nextCursor && !loading && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchEvents(nextCursor)}
          className="text-[12px]"
        >
          Load more
        </Button>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Update EventPlayground to include EventTable**

Replace `apps/client-service/src/components/event-log/EventPlayground.tsx` with:

```tsx
"use client";

import { useState } from "react";
import { CreateEventForm } from "./CreateEventForm";
import { EventTable } from "./EventTable";
import { Separator } from "@/components/ui/separator";

export function EventPlayground() {
  const [refreshKey, setRefreshKey] = useState(0);

  function handleEventCreated() {
    setRefreshKey((prev) => prev + 1);
  }

  return (
    <section className="w-full">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="w-full lg:w-80 lg:shrink-0">
          <CreateEventForm onEventCreated={handleEventCreated} />
        </div>
        <Separator orientation="vertical" className="hidden lg:block" />
        <Separator orientation="horizontal" className="lg:hidden" />
        <div className="flex-1 min-w-0">
          <EventTable refreshKey={refreshKey} />
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Verify playground works end-to-end**

```bash
npm run dev --workspace=apps/client-service
```

Prerequisite: Event Log Service must be running on port 3000 (or whatever `EVENT_LOG_API_URL` points to), and `.env.local` must have a valid API key for the `labs-demo` service.

Navigate to `/event-log`. Expected: Form on left, event table on right (desktop). Select an event type, click "Send Event". Event appears in the table with a brief highlight animation. Filters work. "Load more" appears when there are >20 events. On mobile, form stacks above table.

- [ ] **Step 6: Commit**

```bash
git add apps/client-service/src/
git commit -m "feat(client-service): add event table with filters and cursor pagination"
```

---

## Task 7: Event Log Page — Documentation Sections

**Files:**
- Create: `apps/client-service/src/components/event-log/docs/ArchitectureDiagram.tsx`
- Create: `apps/client-service/src/components/event-log/docs/DesignDecisions.tsx`
- Create: `apps/client-service/src/components/event-log/docs/ApiReference.tsx`
- Create: `apps/client-service/src/components/event-log/docs/TechStack.tsx`
- Modify: `apps/client-service/src/app/event-log/page.tsx`

- [ ] **Step 1: Create ArchitectureDiagram component**

Create `apps/client-service/src/components/event-log/docs/ArchitectureDiagram.tsx`:

```tsx
const layers = [
  { label: "Route", sub: "Hono router" },
  { label: "Auth Middleware", sub: "API key validation" },
  { label: "Validate Middleware", sub: "Zod schema check" },
  { label: "Controller", sub: "HTTP handling" },
  { label: "Service", sub: "Business logic" },
  { label: "Repository", sub: "Database queries" },
  { label: "PostgreSQL", sub: "Drizzle ORM" },
];

export function ArchitectureDiagram() {
  return (
    <div className="space-y-4">
      <h2 className="font-[family-name:var(--font-fraunces)] text-[20px] font-semibold">
        Architecture
      </h2>
      <p className="text-[14px] text-muted-foreground leading-relaxed">
        The service follows a layered architecture. Each request flows
        through authentication and validation middleware before reaching the
        business logic.
      </p>
      <div className="flex flex-col items-center gap-0 py-4">
        {layers.map((layer, i) => (
          <div key={layer.label} className="flex flex-col items-center">
            <div className="w-56 rounded-md border bg-card px-4 py-2.5 text-center">
              <p className="text-[13px] font-medium">{layer.label}</p>
              <p className="text-[11px] text-muted-foreground">{layer.sub}</p>
            </div>
            {i < layers.length - 1 && (
              <div className="h-4 w-px bg-border" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create DesignDecisions component**

Create `apps/client-service/src/components/event-log/docs/DesignDecisions.tsx`:

```tsx
const decisions = [
  {
    title: "ULID for Event IDs",
    description:
      "ULIDs are time-sortable and lexicographically ordered. This makes cursor-based pagination trivial — we just compare strings. No need for a separate timestamp index for ordering.",
  },
  {
    title: "Cursor Pagination over Offset",
    description:
      "Offset pagination degrades as you go deeper (OFFSET 10000 still scans 10000 rows). Cursor pagination using ULID ordering gives constant O(1) performance at any depth.",
  },
  {
    title: "eventTimestamp vs createdAt",
    description:
      "eventTimestamp is client-provided (when the event actually occurred). createdAt is server-generated (when it was recorded). This distinction matters for distributed systems where events may arrive out of order.",
  },
  {
    title: "SHA-256 API Key Hashing",
    description:
      "API keys are hashed before storage. The plaintext key is never stored in the database. On each request, the provided key is hashed and compared against stored hashes.",
  },
  {
    title: "Zod at the HTTP Boundary",
    description:
      "Request validation happens in middleware using Zod schemas. Internal types are plain TypeScript interfaces. This keeps validation concerns at the edge and business logic clean.",
  },
  {
    title: "Actor/Resource Pair Validation",
    description:
      "Actor and resource fields are validated as all-or-nothing pairs at the Zod level (if you provide actor.type, you must provide actor.id). This is enforced in validation, not at the database level.",
  },
];

export function DesignDecisions() {
  return (
    <div className="space-y-4">
      <h2 className="font-[family-name:var(--font-fraunces)] text-[20px] font-semibold">
        Design Decisions
      </h2>
      <div className="space-y-4">
        {decisions.map((decision) => (
          <div key={decision.title} className="space-y-1">
            <h3 className="text-[14px] font-medium">{decision.title}</h3>
            <p className="text-[13px] text-muted-foreground leading-relaxed">
              {decision.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create ApiReference component**

Create `apps/client-service/src/components/event-log/docs/ApiReference.tsx`:

```tsx
export function ApiReference() {
  return (
    <div className="space-y-6">
      <h2 className="font-[family-name:var(--font-fraunces)] text-[20px] font-semibold">
        API Reference
      </h2>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-primary/10 px-2 py-0.5 text-[12px] font-mono font-medium text-primary">
              POST
            </span>
            <code className="text-[13px]">/events</code>
          </div>
          <p className="text-[13px] text-muted-foreground">
            Create a new event. Requires <code className="text-[12px] bg-muted px-1 rounded">X-API-KEY</code> header.
            The service name in the payload must match the authenticated key&apos;s service.
          </p>
          <pre className="rounded-md border bg-card p-4 text-[12px] font-mono overflow-x-auto">
{`{
  "eventType": "user.login",       // required
  "service": "my-service",         // required, must match API key
  "eventTimestamp": "2026-04-08T12:00:00Z",  // required, ISO 8601
  "actor": { "type": "user", "id": "user-101" },  // optional
  "resource": { "type": "order", "id": "order-5001" },  // optional
  "metadata": { "ip": "1.2.3.4" } // optional
}`}
          </pre>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-primary/10 px-2 py-0.5 text-[12px] font-mono font-medium text-primary">
              GET
            </span>
            <code className="text-[13px]">/events</code>
          </div>
          <p className="text-[13px] text-muted-foreground">
            Query events with optional filters. Supports cursor-based pagination.
          </p>
          <pre className="rounded-md border bg-card p-4 text-[12px] font-mono overflow-x-auto">
{`Query Parameters:
  service       - filter by service name
  eventType     - filter by event type
  actorId       - filter by actor ID
  resourceId    - filter by resource ID
  from          - ISO 8601 start time
  to            - ISO 8601 end time
  limit         - 1-100, default 50
  cursor        - ULID cursor for pagination

Response:
{
  "data": {
    "events": [...],
    "nextCursor": "01ARZ3NDEKTSV4RRFFQ69G5FAE"  // null if no more
  }
}`}
          </pre>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-primary/10 px-2 py-0.5 text-[12px] font-mono font-medium text-primary">
              GET
            </span>
            <code className="text-[13px]">/health</code>
          </div>
          <p className="text-[13px] text-muted-foreground">
            Health check. Returns 200 if the database is reachable, 503 otherwise.
          </p>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create TechStack component**

Create `apps/client-service/src/components/event-log/docs/TechStack.tsx`:

```tsx
const stack = [
  {
    name: "Hono",
    role: "Web framework",
    detail: "Lightweight, edge-first. Similar to Express but faster and type-safe.",
  },
  {
    name: "PostgreSQL",
    role: "Database",
    detail: "JSONB for metadata, composite indexes for filtered queries.",
  },
  {
    name: "Drizzle ORM",
    role: "Data access",
    detail: "Type-safe SQL builder. Schema defined in TypeScript, migrations auto-generated.",
  },
  {
    name: "Zod",
    role: "Validation",
    detail: "Runtime schema validation at the HTTP boundary. Transforms raw input to typed data.",
  },
  {
    name: "ULID",
    role: "ID generation",
    detail: "Time-sortable unique IDs. Enables cursor pagination by lexicographic comparison.",
  },
  {
    name: "Docker",
    role: "Deployment",
    detail: "Multi-stage build. Builder compiles TypeScript, runner has production deps only.",
  },
];

export function TechStack() {
  return (
    <div className="space-y-4">
      <h2 className="font-[family-name:var(--font-fraunces)] text-[20px] font-semibold">
        Tech Stack
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {stack.map((tech) => (
          <div key={tech.name} className="rounded-md border bg-card p-3">
            <p className="text-[13px] font-medium">{tech.name}</p>
            <p className="text-[12px] text-primary">{tech.role}</p>
            <p className="mt-1 text-[12px] text-muted-foreground leading-relaxed">
              {tech.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Update Event Log page to include documentation sections**

Replace `apps/client-service/src/app/event-log/page.tsx` with:

```tsx
import { Badge } from "@/components/ui/badge";
import { EventPlayground } from "@/components/event-log/EventPlayground";
import { ArchitectureDiagram } from "@/components/event-log/docs/ArchitectureDiagram";
import { DesignDecisions } from "@/components/event-log/docs/DesignDecisions";
import { ApiReference } from "@/components/event-log/docs/ApiReference";
import { TechStack } from "@/components/event-log/docs/TechStack";
import { Separator } from "@/components/ui/separator";

export const metadata = {
  title: "Event Log",
};

export default function EventLogPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-10">
        <h1 className="font-[family-name:var(--font-fraunces)] text-[24px] font-semibold">
          Event Log Service
        </h1>
        <p className="mt-1 text-muted-foreground text-[14px]">
          Centralized event logging with cursor pagination and ULID-based ordering
        </p>
        <div className="mt-3 flex gap-2">
          <Badge variant="secondary">Node.js</Badge>
          <Badge variant="secondary">Hono</Badge>
          <Badge variant="secondary">PostgreSQL</Badge>
          <Badge variant="secondary">Drizzle</Badge>
        </div>
      </div>

      <EventPlayground />

      <Separator className="my-16" />

      <div className="space-y-16">
        <ArchitectureDiagram />
        <DesignDecisions />
        <ApiReference />
        <TechStack />
      </div>
    </main>
  );
}
```

- [ ] **Step 6: Verify complete Event Log page**

```bash
npm run dev --workspace=apps/client-service
```

Navigate to `/event-log`. Expected: Title + badges → Playground (form + table) → Separator → Architecture diagram (vertical box flow) → Design Decisions → API Reference (with code blocks) → Tech Stack grid. All sections readable, properly spaced. Dark mode toggle works throughout.

- [ ] **Step 7: Commit**

```bash
git add apps/client-service/src/
git commit -m "feat(client-service): add documentation sections to event log page"
```

---

## Task 8: Navigation (Back to Home link)

**Files:**
- Modify: `apps/client-service/src/app/event-log/page.tsx`

- [ ] **Step 1: Add a back link and theme toggle to the event log page**

Add to the top of the `<main>` in `apps/client-service/src/app/event-log/page.tsx`, before the existing `<div className="mb-10">`:

```tsx
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
```

Add as first child inside `<main>`:

```tsx
<div className="mb-8 flex items-center justify-between">
  <Link
    href="/"
    className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
  >
    &larr; Home
  </Link>
  <ThemeToggle />
</div>
```

- [ ] **Step 2: Verify navigation**

Click "Event Log" on home page → lands on event log page. Click "← Home" → back to landing. Theme toggle visible on both pages.

- [ ] **Step 3: Commit**

```bash
git add apps/client-service/src/app/event-log/page.tsx
git commit -m "feat(client-service): add navigation between home and service pages"
```

---

## Task 9: Dockerfile + Docker Compose

**Files:**
- Create: `apps/client-service/Dockerfile`
- Modify: `docker-compose.yml`

- [ ] **Step 1: Create Dockerfile**

Create `apps/client-service/Dockerfile`:

```dockerfile
# ---- Stage 1: Builder ----
FROM node:22-alpine AS builder

WORKDIR /app

# 1. Copy root workspace files
COPY package.json package-lock.json ./

# 2. Copy service package.json
COPY apps/client-service/package.json ./apps/client-service/

# 3. Install all dependencies
RUN npm ci --workspace=apps/client-service

# 4. Copy service source
COPY apps/client-service/ ./apps/client-service/

# 5. Build Next.js
RUN npm run build --workspace=apps/client-service

# ---- Stage 2: Runner ----
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# 6. Copy standalone output
COPY --from=builder /app/apps/client-service/.next/standalone ./
COPY --from=builder /app/apps/client-service/.next/static ./apps/client-service/.next/static
COPY --from=builder /app/apps/client-service/public ./apps/client-service/public

EXPOSE 3000
CMD ["node", "apps/client-service/server.js"]
```

- [ ] **Step 2: Add standalone output to next.config.ts**

Ensure `apps/client-service/next.config.ts` includes:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
```

- [ ] **Step 3: Update docker-compose.yml**

Add the client-service entry to `/Users/nrizky-sera/Projects/NRizky/nrizky-labs/docker-compose.yml`:

```yaml
services:
  event-log-service:
    build:
      context: .
      dockerfile: apps/event-log-service/Dockerfile
    ports:
      - '3000:3000'
    env_file:
      - ./apps/event-log-service/.env
    networks:
      - db

  client-service:
    build:
      context: .
      dockerfile: apps/client-service/Dockerfile
    ports:
      - '3001:3000'
    env_file:
      - ./apps/client-service/.env
    networks:
      - db
    depends_on:
      - event-log-service

networks:
  db:
    external: true
```

Note: `client-service` uses port 3001 externally to avoid conflict with event-log-service. The `.env` file (not `.env.local`) is used in Docker — create `apps/client-service/.env` with:

```
EVENT_LOG_API_URL=http://event-log-service:3000
EVENT_LOG_API_KEY=<your-api-key>
```

- [ ] **Step 4: Add .env to .gitignore**

Ensure `apps/client-service/.env` and `apps/client-service/.env.local` are in `.gitignore`. Check root `.gitignore`:

```bash
echo "apps/client-service/.env" >> .gitignore
echo "apps/client-service/.env.local" >> .gitignore
```

- [ ] **Step 5: Verify Docker build**

```bash
cd /Users/nrizky-sera/Projects/NRizky/nrizky-labs
docker compose build client-service
```

Expected: Build completes successfully.

- [ ] **Step 6: Commit**

```bash
git add apps/client-service/Dockerfile apps/client-service/next.config.ts docker-compose.yml .gitignore
git commit -m "feat(client-service): add Dockerfile and docker-compose entry"
```

---

## Self-Review Checklist

- [x] **Spec coverage**: All decisions from the design interview are covered — shadcn + portfolio tokens, dark mode, flat routing, single-screen landing, constrained playground, API proxy, Docker.
- [x] **Placeholder scan**: No TBDs. All code blocks are complete.
- [x] **Type consistency**: `EventLogEvent`, `CreateEventPayload`, `EventFilters` types are defined once in `lib/api.ts` and used consistently in components.
- [x] **File paths**: All paths are explicit and relative to `apps/client-service/`.
- [x] **Missing pieces**: `.env.local` is documented but not committed (correct). shadcn components installed via CLI in the right tasks.
