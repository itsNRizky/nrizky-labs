'use client';

import { useEffect } from 'react';
import { createEvent } from '@/lib/api';

export function PageViewTracker({ labSlug }: { labSlug: string }) {
  useEffect(() => {
    createEvent({
      eventType: 'lab.viewed',
      service: 'client-service',
      eventTimestamp: new Date().toISOString(),
      resource: { type: 'lab', id: labSlug },
    }).catch(() => {}); // fire-and-forget, never breaks the page
  }, []);

  return null;
}
