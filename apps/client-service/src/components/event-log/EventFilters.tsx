'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import type { EventFilters as Filters } from '@/lib/api';

const EVENT_TYPES = [
  'user.login',
  'user.signup',
  'order.created',
  'order.completed',
  'payment.processed',
  'page.viewed',
];

const SERVICES = ['labs-service', 'nrizky-service'];

interface EventFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export function EventFilters({ filters, onChange }: EventFiltersProps) {
  function updateFilter(key: keyof Filters, value: string | null) {
    const next = { ...filters };
    if (!value || value === 'all' || value === '') {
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
          value={filters.service ?? 'all'}
          onValueChange={(v) => updateFilter('service', v)}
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
          value={filters.eventType ?? 'all'}
          onValueChange={(v) => updateFilter('eventType', v)}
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
          value={filters.actorId ?? ''}
          onChange={(e) => updateFilter('actorId', e.target.value)}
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
