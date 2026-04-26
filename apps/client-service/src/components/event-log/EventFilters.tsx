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
  'purchase.created',
  'purchase.completed',
  'payment.refunded',
  'voucher.attached',
  'password.reset',
  'customer.list.exported',
  'account.email.changed',
  'refund.requested',
  'refund.approved',
  'order.fulfilled',
  'order.delivered',
];

const SERVICES = ['labs-service', 'nrizky-service'];

interface EventFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  serviceLocked?: boolean;
}

export function EventFilters({
  filters,
  onChange,
  serviceLocked = false,
}: EventFiltersProps) {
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
    if (serviceLocked && filters.service) {
      onChange({ service: filters.service });
    } else {
      onChange({});
    }
  }

  const hasNonServiceFilters = Object.keys(filters).some(
    (k) => k !== 'service'
  );
  const hasFilters = serviceLocked ? hasNonServiceFilters : Object.keys(filters).length > 0;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1">
        <Label className="text-[11px] text-muted-foreground">Service</Label>
        {serviceLocked ? (
          <div className="flex h-8 w-36 items-center rounded-md border bg-muted/50 px-3 text-[12px] text-muted-foreground">
            Locked to scenario
          </div>
        ) : (
          <Select
            value={filters.service ?? 'all'}
            onValueChange={(v) => updateFilter('service', v)}
          >
            <SelectTrigger className="h-8 w-36 text-[12px]">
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
        )}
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

      <div className="space-y-1">
        <Label className="text-[11px] text-muted-foreground">Resource ID</Label>
        <Input
          value={filters.resourceId ?? ''}
          onChange={(e) => updateFilter('resourceId', e.target.value)}
          placeholder="e.g. purch-12345"
          className="h-8 w-32 text-[12px]"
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
