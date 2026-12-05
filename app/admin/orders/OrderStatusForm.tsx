'use client';

import { useState } from 'react';

const STATUSES = ['pending', 'paid', 'packing', 'shipped', 'delivered', 'cancelled'] as const;

export function OrderStatusForm({ orderId, status }: { orderId: string; status: string }) {
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);

  async function onChange(next: string) {
    setBusy(true);
    setValue(next);
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    setBusy(false);
  }

  return (
    <select
      disabled={busy}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="mt-3 rounded border border-stone/30 bg-night px-2 py-1 text-xs"
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
