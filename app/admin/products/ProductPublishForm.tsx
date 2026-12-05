'use client';

import { useState } from 'react';

type Variant = { id: string; name: string; size: string | null; price: number; stock: number };

export function ProductPublishForm({
  productId,
  status,
  variants,
}: {
  productId: string;
  status: string;
  variants: Variant[];
}) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const primary = variants[0];

  async function publish() {
    if (!primary) return;
    setBusy(true);
    setMsg('');
    const price = Number(prompt('Price in INR (whole rupees)', String(primary.price / 100 || 2499)) || 0);
    const stock = Number(prompt('Stock for this colourway/size set', String(primary.stock || 10)) || 0);
    if (price <= 0) {
      setBusy(false);
      setMsg('Cancelled');
      return;
    }
    const paise = Math.round(price * 100);
    await Promise.all(
      variants
        .filter((v) => v.name === primary.name)
        .map((v) =>
          fetch(`/api/variants/${v.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ price: paise, stock, ready: true }),
          })
        )
    );
    await fetch(`/api/products/${productId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'available' }),
    });
    setBusy(false);
    setMsg('Published — refresh site cart');
    location.reload();
  }

  async function unpublish() {
    setBusy(true);
    await fetch(`/api/products/${productId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'coming-soon' }),
    });
    setBusy(false);
    location.reload();
  }

  return (
    <div className="flex flex-col gap-2">
      {status !== 'available' ? (
        <button disabled={busy} onClick={publish} className="rounded bg-signal px-3 py-1.5 text-xs font-semibold text-night">
          Make available
        </button>
      ) : (
        <button disabled={busy} onClick={unpublish} className="rounded border border-stone/40 px-3 py-1.5 text-xs">
          Set coming soon
        </button>
      )}
      {msg && <span className="text-xs text-stone">{msg}</span>}
    </div>
  );
}
