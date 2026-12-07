'use client';

import { useState } from 'react';

const STATUSES = ['pending', 'paid', 'packing', 'shipped', 'delivered', 'cancelled'] as const;

export function OrderStatusForm({ orderId, status }: { orderId: string; status: string }) {
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onChange(next: string) {
    setBusy(true);
    setError('');
    const prev = value;
    setValue(next);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setValue(prev);
        setError(typeof data.error === 'string' ? data.error : 'Update failed');
      }
    } catch {
      setValue(prev);
      setError('Network error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-1">
      <label className="inline-flex items-center gap-2 text-xs text-stone">
        Update status
        <select
          disabled={busy}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="rounded border border-stone/30 bg-night px-2 py-1.5 text-xs text-paper"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      {error && <p className="text-xs text-signal">{error}</p>}
    </div>
  );
}
