'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { createEvent } from '@/lib/api';

const EVENT_TYPES = [
  'user.login',
  'user.signup',
  'order.created',
  'order.completed',
  'payment.processed',
];

const ACTORS = [
  { type: 'user', id: 'user-101' },
  { type: 'user', id: 'user-202' },
  { type: 'system', id: 'admin-1' },
];

const RESOURCES = [
  { type: 'order', id: 'order-5001' },
  { type: 'payment', id: 'pay-3001' },
];

export type ConnectorState = 'idle' | 'sending' | 'success';

interface CreateEventFormProps {
  onEventCreated: () => void;
  onConnectorStateChange?: (state: ConnectorState) => void;
}

export function CreateEventForm({
  onEventCreated,
  onConnectorStateChange,
}: CreateEventFormProps) {
  const [eventType, setEventType] = useState('');
  const [actorIndex, setActorIndex] = useState<string>('');
  const [resourceIndex, setResourceIndex] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    setLoading(true);
    onConnectorStateChange?.('sending');
    setError(null);

    const actor = actorIndex !== '' ? ACTORS[Number(actorIndex)] : undefined;
    const resource =
      resourceIndex !== '' ? RESOURCES[Number(resourceIndex)] : undefined;

    const result = await createEvent({
      eventType,
      service: 'labs-service',
      eventTimestamp: new Date().toISOString(),
      actor,
      resource,
      metadata: { source: 'playground' },
    });

    setLoading(false);

    if (result.error) {
      onConnectorStateChange?.('idle');
      setError(result.error.message);
      return;
    }

    onConnectorStateChange?.('success');
    setEventType('');
    setActorIndex('');
    setResourceIndex('');
    onEventCreated();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="font-heading text-[16px] font-semibold">Create Event</h3>

      <div className="space-y-2">
        <Label htmlFor="eventType" className="text-[12px]">
          Event Type
        </Label>
        <Select
          value={eventType}
          onValueChange={(v) => setEventType(v ?? '')}
          required
        >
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
        <Select
          value={actorIndex}
          onValueChange={(v) => setActorIndex(v ?? '')}
        >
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
        <Select
          value={resourceIndex}
          onValueChange={(v) => setResourceIndex(v ?? '')}
        >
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
        {loading ? 'Sending...' : 'Send Event'}
      </Button>
    </form>
  );
}
